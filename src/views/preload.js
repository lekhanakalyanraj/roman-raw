// Starts loading a view's data as soon as someone points at its button, so it is ready when they click.
import { loadReadings } from './detectorReadings';
import { loadScan } from './loadScan';

const LOADERS = { scan: loadScan, detector: loadReadings };

/** A failure is ignored here: opening the view tries again, and shows the problem. */
const preload = view => LOADERS[view]?.().catch(() => {});

/** Put these on any button that opens a view. */
export const preloadOnPoint = view => ({ onPointerEnter: () => preload(view), onFocus: () => preload(view) });
