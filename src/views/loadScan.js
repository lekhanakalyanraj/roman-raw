// One real survey scan: 96 exposures, each made by 18 detectors at once.
import { loadJson } from '@/browser';

let loading = null;

/**
 * Downloaded once. Ready as soon as the list of exposures is: the pictures keep arriving after that.
 * Returns { exposures, contactSheets, getReadyCount, subscribe }.
 */
export function loadScan() {
  loading ??= load().catch(error => {
    loading = null; // so the next visit tries again
    throw error;
  });
  return loading;
}

async function load() {
  const exposures = (await loadJson('/data/scan.json')).map(readExposure);
  const subscribers = new Set();
  const hasArrived = exposures.map(() => false);
  let readyCount = 0; // how many can be shown, counting from the first without a gap

  const contactSheets = exposures.map((_, i) => {
    const image = new Image();
    image.src = `/data/scan/${String(i).padStart(2, '0')}.webp`;
    const markAsArrived = () => {
      hasArrived[i] = true;
      while (hasArrived[readyCount]) readyCount++;
      for (const notify of subscribers) notify();
    };
    image.decode().then(markAsArrived, markAsArrived); // a missing sheet is drawn as plain squares
    return image;
  });

  return {
    exposures,
    contactSheets,
    getReadyCount: () => readyCount,
    subscribe(notify) {
      subscribers.add(notify);
      return () => subscribers.delete(notify);
    },
  };
}

/** scan.json uses short names. Each detector's outline is four corners: [[ra, dec], ...]. */
function readExposure({ t, dets }) {
  return {
    startTime: t,
    pictureName: dets[0].n, // the archive's name for the first detector's picture
    outlines: dets.map(({ p }) => [0, 2, 4, 6].map(i => [p[i], p[i + 1]])),
  };
}
