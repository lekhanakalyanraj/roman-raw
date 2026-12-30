// Wandering: an endless drift from one real object to the next.
import { clamp, shuffle } from '@/math';
import { prefersReducedMotion } from '@/browser';
import { sizeInPixels } from './catalogue';
import { DEEP_FIELD } from './places';

const TIME_PER_OBJECT = 10500;
const FLIGHT_TIME = 4200;
const DESCRIPTIONS = {
  biggest: 'One of the biggest galaxies in this patch',
  stretched: 'One of the most stretched shapes here',
  reddest: 'One of the reddest objects here',
  surprise: 'A random catalogued object',
};

export function addWandering(explorer) {
  let nextTimer;
  let upcoming = [];

  const chooseObjects = () =>
    shuffle(
      Object.entries(DESCRIPTIONS).flatMap(([huntId, description]) =>
        explorer.hunts[huntId]
          .search()
          .slice(0, 25)
          .map(object => ({ object, description })),
      ),
    );

  function visitNext() {
    explorer.travelTo(DEEP_FIELD, () => {
      if (!upcoming.length) upcoming = chooseObjects();
      const { object, description } = upcoming.pop();
      const zoom = clamp(60 / (sizeInPixels(object, explorer.deepField.pixscale) + 3), 1.6, 6);
      explorer.ringedObject = object;
      explorer.update({ wanderText: description });
      explorer.sky.flyTo(object.x, object.y, zoom, prefersReducedMotion() ? 0 : FLIGHT_TIME);
      nextTimer = setTimeout(visitNext, TIME_PER_OBJECT);
    });
  }

  explorer.setWandering = isWandering => {
    clearTimeout(nextTimer);
    const previousView = explorer.getState().view;
    explorer.update({ isWandering });
    if (!isWandering) return;
    if (previousView !== 'lab') {
      explorer.selectObject(null);
      explorer.setView('lab');
      explorer.showStage('sky');
      if (previousView === 'start' || previousView === 'sight') explorer.pushUrl('wander');
    }
    visitNext();
  };

  explorer.describeWanderObject = () => {
    const object = explorer.ringedObject;
    explorer.startAction();
    explorer.setWandering(false);
    explorer.selectObject(object);
  };
}
