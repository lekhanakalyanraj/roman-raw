// Hunts: ready-made searches through the deep field's catalogue.
import { clamp, shuffle } from '@/math';
import { measurePanel, nextFrame, NARROW_WINDOW } from '@/browser';
import { isWellMeasured, magnitude, nearestObject, sizeInPixels } from './catalogue';

export function addHunts(explorer) {
  const { sky, deepField } = explorer;
  const wellMeasured = explorer.catalogue.filter(isWellMeasured);
  const [lensX, lensY] = deepField.target;
  explorer.lensPosition = { x: lensX, y: lensY };

  const rednessOf = object => magnitude(object, 'f106') - magnitude(object, 'f213');

  /** Each hunt's `search` returns objects, best first. */
  explorer.hunts = {
    surprise: {
      name: 'Surprise me',
      description: 'A random object the MAST archive’s software detected.',
      search: () => shuffle(wellMeasured.filter(object => object.isExtended && object.significance > 15)).slice(0, 200),
    },
    lens: {
      name: 'The bent-light ring',
      description: 'A group of four galaxies bends light from one far behind it into this arc.',
      search: () => [
        {
          ...nearestObject(explorer.objectsHere(), explorer.lensPosition, 40),
          ...explorer.lensPosition,
          zoom: 2,
          title: 'Gravitational lens HSC J0224−0336',
        },
      ],
    },
    reddest: {
      name: 'Reddest',
      description: 'Far brighter at 2.13 microns than at 1.06. Dust, age or distance can all do this.',
      search: () =>
        wellMeasured
          .filter(
            object =>
              magnitude(object, 'f106') &&
              magnitude(object, 'f213') &&
              object.significance > 10 &&
              magnitude(object, 'f213') < 24.5,
          )
          .sort((a, b) => rednessOf(b) - rednessOf(a))
          .slice(0, 40),
    },
    missingInBluest: {
      name: 'Missing in the bluest filter',
      description:
        'Listed in the other three filters, and our own check found no clear light at 1.06 microns. Some may be very distant, others are just faint or red.',
      search: () =>
        wellMeasured
          .filter(object => {
            const ownDetection = object.ownDetection.f106;
            const missing = magnitude(object, 'f106') === null && ownDetection != null && ownDetection < 2;
            return missing && ['f129', 'f146', 'f213'].every(filter => magnitude(object, filter));
          })
          .sort((a, b) => magnitude(a, 'f129') - magnitude(b, 'f129'))
          .slice(0, 40),
    },
    stretched: {
      name: 'Most stretched',
      description: 'The longest, thinnest shapes: edge-on galaxies, arcs, and the odd star spike.',
      search: () =>
        wellMeasured
          .filter(
            object => object.isExtended && object.significance > 20 && object.size > 0.35 && object.stretch != null,
          )
          .sort((a, b) => b.stretch - a.stretch)
          .slice(0, 40),
    },
    biggest: {
      name: 'Biggest galaxies',
      description: 'Extended objects ranked by measured size.',
      search: () =>
        wellMeasured
          .filter(object => object.isExtended && object.significance > 30)
          .sort((a, b) => b.size - a.size)
          .slice(0, 40),
    },
  };

  /** How far the middle of the uncovered sky is from the middle of the window, in screen pixels. */
  function offsetToUncoveredSky() {
    const huntPanel = measurePanel('hunt-panel');
    const sideColumn = measurePanel('side-column');
    if (innerWidth < NARROW_WINDOW) {
      const top = huntPanel?.bottom || 60;
      const bottom = sideColumn?.top || innerHeight;
      return [0, (top + bottom) / 2 - innerHeight / 2];
    }
    const left = huntPanel ? huntPanel.right : 0;
    const right = sideColumn ? sideColumn.left : innerWidth;
    return [(left + right) / 2 - innerWidth / 2, 0];
  }

  async function showResult(huntId, results, index) {
    explorer.update({ hunt: { huntId, results, index } });
    if (!results.length) return;
    const object = results[index];
    const action = explorer.startAction();
    explorer.selectObject(object);
    await nextFrame(); // the card takes up room, so wait for it to open
    if (!explorer.isLatestAction(action)) return;

    const zoom = object.zoom
      ? Math.min(object.zoom, innerWidth / 230)
      : clamp(70 / (sizeInPixels(object, deepField.pixscale) + 3), 3.2, 10);
    const [offsetX, offsetY] = offsetToUncoveredSky();
    sky.flyTo(object.x - offsetX / zoom, object.y + offsetY / zoom, zoom);
  }

  explorer.startHunt = huntId => showResult(huntId, explorer.hunts[huntId].search(), 0);

  /** Go `step` results forwards, or backwards if negative. */
  explorer.moveInHunt = step => {
    const { huntId, results, index } = explorer.getState().hunt;
    showResult(huntId, results, (index + step + results.length) % results.length);
  };
}
