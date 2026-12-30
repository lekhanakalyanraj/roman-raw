// The explorer: everything the site can do, without knowing how the screens look.
//
//   explorer.getState()   what is showing right now. Components read it with useExplorerState().
//   explorer.<action>()   what the person can do. Components call these from their buttons.
//
// Each add…() function adds the actions for one part of the site. docs/ARCHITECTURE.md lists them.
import { DEEP_FIELD_FILTERS } from '@/filters';
import { SkyViewer } from '@/sky/SkyViewer';
import { deepFieldTiles } from '@/tileAddress';
import { readCatalogue } from './catalogue';
import { addColourWindow } from './colourWindow';
import { addFilterMixer } from './filterMixer';
import { addHunts } from './hunts';
import { addNavigation } from './navigation';
import { addPlaces, DEEP_FIELD } from './places';
import { addPointerControls } from './pointerControls';
import { addSights } from './sights';
import { addSkyOverlay } from './skyOverlay';
import { addStartScreen } from './startScreen';
import { addWandering } from './wandering';

const INITIAL_STATE = {
  view: 'start', // start, sight, lab, scan, detector or about: which panels show
  stage: 'sky', // sky, scan or detector: what fills the window behind them
  stageVisit: { number: 0, cosmicRay: null }, // a new number restarts the scan or detector view
  controlsHidden: false,

  placeId: DEEP_FIELD,
  isChangingPlace: false,
  selectedObject: null, // the object described on the card
  readout: '', // pixel values under the pointer
  showAllObjects: false,
  showRawPixels: false,

  filterGain: [0, 0, 0, 0],
  soloSlot: null, // the filter shown alone in black and white, if any
  faintLight: 0,
  hideNoise: 0,

  hunt: null, // { huntId, results, index }
  sightId: null,
  question: null, // the question being followed, if any
  seenSights: [],

  isWandering: false,
  wanderText: '',
};

export function createExplorer({ canvas, overlayCanvas, deepField, compactCatalogue, otherPlaces }) {
  let state = INITIAL_STATE;
  const subscribers = new Set();
  const listeners = new AbortController();
  const memory = new Map();

  const explorer = {
    getState: () => state,
    update(changes) {
      state = { ...state, ...changes };
      for (const notify of subscribers) notify();
    },
    subscribe(notify) {
      subscribers.add(notify);
      return () => subscribers.delete(notify);
    },

    /** What a screen was showing, so it can carry on from there next time. */
    remember: (screen, value) => void memory.set(screen, value),
    recall: screen => memory.get(screen) ?? null,

    deepField, // the patch of sky with a full object catalogue
    otherPlaces, // every other place in PLACES
    catalogue: readCatalogue(compactCatalogue),
    sky: new SkyViewer(canvas, deepField, DEEP_FIELD_FILTERS, deepFieldTiles),
    canvas,
    overlayCanvas,
    ringedObject: null, // the object with a ring around it, with or without a card

    // Every new action by the person gets a number. Delayed work checks that its action is
    // still the latest one, so an old camera flight never interrupts a new choice.
    latestAction: 0,
    startAction: () => ++explorer.latestAction,
    isLatestAction: action => action === explorer.latestAction,

    /** Describe an object on the card and ring it, or pass null to close the card. */
    selectObject(object) {
      explorer.ringedObject = object;
      explorer.update({ selectedObject: object });
      explorer.sky.redraw();
    },

    /** addEventListener that stops by itself when the explorer closes. */
    listen: (target, event, handler, options) =>
      target.addEventListener(event, handler, { ...options, signal: listeners.signal }),

    close() {
      explorer.startAction();
      explorer.setWandering(false);
      explorer.sky.close();
      listeners.abort();
    },
  };

  addPlaces(explorer);
  addFilterMixer(explorer);
  addHunts(explorer);
  addSkyOverlay(explorer);
  addPointerControls(explorer);
  addColourWindow(explorer);
  addSights(explorer);
  addStartScreen(explorer);
  addWandering(explorer);
  addNavigation(explorer);
  return explorer;
}
