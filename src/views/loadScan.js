// One real survey scan: 96 exposures, each made by 18 detectors at once.
import { loadJson } from '@/browser';

let loading = null;

/** Downloaded once. Returns { exposures, contactSheets }. */
export const loadScan = () => (loading ??= load());

async function load() {
  const exposures = (await loadJson('/data/scan.json')).map(readExposure);
  const contactSheets = exposures.map((_, i) => {
    const image = new Image();
    image.src = `/data/scan/${String(i).padStart(2, '0')}.webp`;
    return image;
  });
  await Promise.all(contactSheets.map(image => image.decode().catch(() => {}))); // a missing sheet is drawn as plain squares
  return { exposures, contactSheets };
}

/** scan.json uses short names. Each detector's outline is four corners: [[ra, dec], ...]. */
function readExposure({ t, dets }) {
  return {
    startTime: t,
    pictureName: dets[0].n, // the archive's name for the first detector's picture
    outlines: dets.map(({ p }) => [0, 2, 4, 6].map(i => [p[i], p[i + 1]])),
  };
}
