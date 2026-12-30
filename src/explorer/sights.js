// A sight: one thing worth seeing, with its story and three ways onward.
import { clamp } from '@/math';
import { measurePanel, NARROW_WINDOW, prefersReducedMotion } from '@/browser';
import { QUESTIONS, SIGHTS } from '@/content/sights';

const SEEN_KEY = 'roman-seen'; // kept in this browser only
const WAYS_ONWARD = 3;
const OPENING_COSMIC_RAY = 1; // the preview in data/build_sight_previews.py shows the same one

function loadSeenSights() {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY)).filter(sightId => Object.hasOwn(SIGHTS, sightId));
  } catch {
    return []; // first visit, or storage is blocked
  }
}

export function addSights(explorer) {
  const { sky } = explorer;
  explorer.update({ seenSights: loadSeenSights() });

  function markAsSeen(sightId) {
    const seenSights = [...new Set([...explorer.getState().seenSights, sightId])];
    explorer.update({ seenSights });
    try {
      localStorage.setItem(SEEN_KEY, JSON.stringify(seenSights));
    } catch {
      // Storage is blocked: progress lasts until the page closes.
    }
  }

  /** The object or position a sight points at. */
  explorer.locateSight = ({ place, hunt, atKnownTarget }) => {
    if (hunt === 'lens') return explorer.lensPosition;
    if (hunt) return explorer.hunts[hunt].search()[0];
    if (atKnownTarget) {
      const [x, y] = explorer.otherPlaces[place].target;
      return { x, y };
    }
    return { x: 2500, y: 2500 };
  };

  /** Where every sky sight is. Used to rebuild data/sight_positions.json, see the README. */
  explorer.sightPositions = () =>
    Object.fromEntries(
      Object.entries(SIGHTS)
        .filter(([, sight]) => !sight.stage)
        .map(([sightId, sight]) => {
          const { x, y } = explorer.locateSight(sight);
          return [sightId, { place: sight.place, x, y, viewWidth: sight.viewWidth }];
        }),
    );

  /**
   * Work out camera positions that put the sight in the part of the window no panel covers.
   * Returns a function from "how many Roman pixels should fit" to [x, y, zoom].
   */
  function cameraFor(sight, target) {
    const width = innerWidth;
    const height = innerHeight;
    const panel = measurePanel('sight-panel');
    const panelIsBeside = panel && width >= NARROW_WINDOW && panel.width < width * 0.62;
    const left = panelIsBeside ? panel.right : 0;
    const top = 60;
    let bottom = height;
    if (panelIsBeside) bottom = height - 40;
    else if (panel?.top > height * 0.3) bottom = panel.top;

    const showsWholeField = sight.viewWidth > 3000;
    return pixelsToFit => {
      let zoom = Math.min(width - left, bottom - top) / pixelsToFit;
      const x = target.x - ((left + width) / 2 - width / 2) / zoom;
      const y = target.y + ((top + bottom) / 2 - height / 2) / zoom;
      if (showsWholeField) return [x, y, zoom];
      // Fill the window, so no empty margin shows beside the picture.
      const { size } = sky.field;
      zoom = Math.max(zoom, width / size, height / size);
      const keepInside = (position, halfWindow) => Math.min(size - halfWindow, Math.max(halfWindow, position));
      return [keepInside(x, width / 2 / zoom), keepInside(y, height / 2 / zoom), zoom];
    };
  }

  /** Point the camera at a sight, starting wide if the sight asks for it. */
  function flyToSight(sight) {
    const target = explorer.locateSight(sight);
    const cameraAt = cameraFor(sight, target);
    if (sight.showRing && target.size) explorer.ringedObject = target;
    const goal = cameraAt(sight.viewWidth);
    if (!sight.startWidth || prefersReducedMotion()) return sky.flyTo(...goal, 1800);
    const action = explorer.latestAction;
    sky.setCamera(...cameraAt(sight.startWidth));
    setTimeout(() => explorer.isLatestAction(action) && sky.flyTo(...goal, 3200), 500);
  }

  /** Next along this question, then other questions through this sight, then something not seen yet. */
  explorer.findWaysOnward = (sightId, currentQuestion) => {
    const { seenSights } = explorer.getState();
    const ways = [];
    const used = new Set([sightId]);
    const add = (nextId, question) => {
      if (!nextId || used.has(nextId)) return;
      used.add(nextId);
      ways.push({ sightId: nextId, question });
    };
    const stopAfter = question => question.sights[question.sights.indexOf(sightId) + 1];

    if (currentQuestion) add(stopAfter(currentQuestion), currentQuestion);
    for (const question of QUESTIONS) {
      if (question === currentQuestion || !question.sights.includes(sightId)) continue;
      add(stopAfter(question) || question.sights[0], question);
      if (ways.length >= WAYS_ONWARD) break;
    }
    for (const question of QUESTIONS) {
      if (ways.length < WAYS_ONWARD)
        add(
          question.sights.find(id => !seenSights.includes(id) && !used.has(id)),
          question,
        );
    }
    for (const question of QUESTIONS) {
      if (ways.length < WAYS_ONWARD)
        add(
          question.sights.find(id => !used.has(id)),
          question,
        );
    }
    return ways.slice(0, WAYS_ONWARD);
  };

  /** Show a sight. Leave out `question` to keep following the current one, or pass null to follow none. */
  explorer.showSight = (sightId, question = explorer.getState().question) => {
    const sight = SIGHTS[sightId];
    markAsSeen(sightId);

    explorer.startAction();
    explorer.setWandering(false);
    explorer.selectObject(null);
    explorer.setView('sight');
    explorer.update({ sightId, question: question?.sights.includes(sightId) ? question : null });

    explorer.showStage(sight.stage ?? 'sky', { cosmicRay: sight.stage === 'detector' ? OPENING_COSMIC_RAY : null });
    if (!sight.stage) explorer.travelTo(sight.place, () => flyToSight(sight));
  };

  explorer.openSight = (sightId, question) => {
    explorer.showSight(sightId, question);
    explorer.pushUrl(sightId);
  };

  explorer.openSightInLab = () => explorer.openViewAndUrl(SIGHTS[explorer.getState().sightId].stage ?? 'lab');
}
