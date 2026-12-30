// One real survey scan: 96 exposures, each made by 18 detectors at once.
import { loadJson } from '@/browser';

const LOADS_AT_ONCE = 6;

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

  const contactSheets = exposures.map(() => new Image());

  function markAsArrived(i) {
    hasArrived[i] = true;
    while (hasArrived[readyCount]) readyCount++;
    for (const notify of subscribers) notify();
  }

  // A few at a time, in order. Asked for all at once, they share the connection and the first one comes late.
  let next = 0;
  async function loadOneAfterAnother() {
    while (next < contactSheets.length) {
      const i = next++;
      contactSheets[i].fetchPriority = 'high'; // browsers put pictures outside the page last
      contactSheets[i].src = `/data/scan/${String(i).padStart(2, '0')}.webp`;
      await contactSheets[i].decode().catch(() => {}); // a missing sheet is drawn as plain squares
      markAsArrived(i);
    }
  }
  for (let i = 0; i < LOADS_AT_ONCE; i++) loadOneAfterAnother();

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
