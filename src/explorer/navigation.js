// Which screen is showing, and the web address.
//
//   view:  start, sight, lab, scan, detector or about. Decides which panels are visible.
//   stage: sky, scan or detector. Decides what fills the window behind the panels.
import { SIGHTS } from '@/content/sights';
import { PLACES } from './places';

export function addNavigation(explorer) {
  const { sky } = explorer;

  explorer.pushUrl = name => history.pushState(null, '', `#${name}`);

  /** The lab's address holds the camera, so a copied link opens the same spot. */
  explorer.labAddress = () => {
    const camera = [sky.centreX.toFixed(0), sky.centreY.toFixed(0), sky.zoom.toFixed(3)];
    return [explorer.getState().placeId, ...camera].join(',');
  };

  explorer.setView = view => {
    const isLeavingStart = explorer.getState().view === 'start' && view !== 'start';
    if (isLeavingStart) explorer.rememberStartScreen();
    explorer.update({ view });
    const canSwitchRawPixelsOff = view === 'lab'; // only the lab has the checkbox
    if (explorer.getState().showRawPixels && !canSwitchRawPixelsOff) explorer.setShowRawPixels(false);
  };
  explorer.toggleControls = () => explorer.update({ controlsHidden: !explorer.getState().controlsHidden });

  /** Choose what fills the window. `cosmicRay` is the one the detector view opens on, if any. */
  explorer.showStage = (stage, { cosmicRay = null } = {}) => {
    const { number } = explorer.getState().stageVisit;
    explorer.update({ stage, stageVisit: { number: number + 1, cosmicRay } });
    if (stage === 'sky') sky.redraw();
  };

  explorer.openView = view => {
    explorer.startAction();
    explorer.setView(view);
    explorer.setWandering(false);
    explorer.selectObject(null);
    if (view === 'start') return explorer.showStartScreen();
    explorer.showStage(view === 'scan' || view === 'detector' ? view : 'sky');
  };

  explorer.openViewAndUrl = view => {
    explorer.openView(view);
    explorer.pushUrl(view === 'lab' ? explorer.labAddress() : view);
  };

  /** Links: #orion opens a sight, #orion,1000,900,2.5 opens the lab at x, y, zoom. */
  explorer.showViewFromUrl = () => {
    const [name, ...rest] = location.hash.slice(1).split(',');
    const camera = rest.map(Number);
    if (Object.hasOwn(SIGHTS, name) && rest.length === 0) return explorer.showSight(name);
    if (Object.hasOwn(PLACES, name) && camera.length === 3 && camera.every(Number.isFinite)) {
      explorer.switchPlace(name);
      sky.setCamera(...camera);
      return explorer.openView('lab');
    }
    if (name === 'wander') return explorer.setWandering(true);
    if (['scan', 'detector', 'about'].includes(name)) return explorer.openView(name);
    explorer.openView('start');
  };

  history.scrollRestoration = 'manual'; // the start page puts you back itself
  explorer.listen(window, 'popstate', explorer.showViewFromUrl);
  explorer.listen(window, 'resize', () => sky.redraw());
  explorer.listen(window, 'keydown', event => {
    if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
    const { selectedObject, view } = explorer.getState();
    if (selectedObject) explorer.selectObject(null);
    else if (view !== 'start') explorer.openViewAndUrl('start');
  });
}
