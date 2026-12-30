// The places on the sky you can visit, and travelling between them.
import { DEEP_FIELD_FILTERS, WIDE_FILTER } from '@/filters';
import { nextFrame, prefersReducedMotion, wait } from '@/browser';
import { pixelToSky } from '@/sky/skyCoordinates';
import { deepFieldTiles, placeTiles } from '@/tileAddress';

export const DEEP_FIELD = 'patch';

/**
 * `faintLight` and `hideNoise` are the starting positions of the two tone sliders. If you change faintLight a lot,
 * change FAINT_LIGHT in data/build_sight_previews.py too.
 * `whiteBalance` (shortest wavelength first) is for places whose brightest light is stars, not galaxies: it makes
 * the typical galaxy white. Abell's numbers are measured from its own galaxies. The Cosmic Cliffs' are chosen by eye:
 * glowing gas floods the shortest wavelength there and hides the wall. Its story says so.
 */
export const PLACES = {
  [DEEP_FIELD]: { name: 'A patch of deep space', faintLight: 49, hideNoise: 24 },
  orion: { name: 'Orion Nebula', faintLight: 50, hideNoise: 0 },
  cliffs: { name: 'Cosmic Cliffs, Carina Nebula', faintLight: 45, hideNoise: 0, whiteBalance: [0.3, 1, 1.1] },
  centre: { name: 'Centre of the Milky Way', faintLight: 50, hideNoise: 0 },
  arches: { name: 'Arches cluster', faintLight: 50, hideNoise: 0 },
  m13: { name: 'Star cluster M13', faintLight: 50, hideNoise: 0 },
  ngc1916: { name: 'Star cluster NGC 1916', faintLight: 50, hideNoise: 0 },
  ngc300: { name: 'Spiral galaxy NGC 300', faintLight: 26, hideNoise: 0 },
  ngc1433: { name: 'Spiral galaxy NGC 1433', faintLight: 50, hideNoise: 0 },
  fornax: { name: 'Galaxy Fornax A', faintLight: 20, hideNoise: 0 },
  ngc1317: { name: 'Spiral galaxy NGC 1317', faintLight: 20, hideNoise: 0 },
  abell: { name: 'Galaxy cluster Abell 3128', faintLight: 42, hideNoise: 22, whiteBalance: [0.87, 1.05, 1.12] },
};

export function addPlaces(explorer) {
  const { sky } = explorer;
  explorer.pixelToSky = (x, y) => pixelToSky(x, y, sky.field.tangent);

  /** Objects you can tap in the current place. Only the deep field has a catalogue. */
  explorer.objectsHere = () => (explorer.getState().placeId === DEEP_FIELD ? explorer.catalogue : []);

  function showDeepField() {
    const { deepField } = explorer;
    sky.setField({
      field: deepField,
      tilePath: deepFieldTiles,
      slots: DEEP_FIELD_FILTERS,
      slotBalance: [1, 1, 1, 1],
      referenceNoise: deepField.bands.f129.sigma,
    });
  }

  /**
   * Three filters give the colour, shortest wavelength shown blue, balanced so the brightest 1% looks neutral.
   * If the place also has the wide filter, that one gives the brightness.
   */
  function showOtherPlace(placeId) {
    const field = explorer.otherPlaces[placeId];
    const [blue, green, red] = Object.keys(field.bands)
      .filter(filter => filter !== WIDE_FILTER)
      .sort();
    const wide = field.bands[WIDE_FILTER] ? WIDE_FILTER : null;
    const brightLevel = filter => field.bands[filter].p99;
    const whiteBalance = PLACES[placeId].whiteBalance ?? [1, 1, 1];
    const correction = filter => whiteBalance[[blue, green, red].indexOf(filter)] ?? 1; // none for the wide filter
    const balance = filter => (filter ? (brightLevel(green) / brightLevel(filter)) * correction(filter) : 0);
    sky.setField({
      field,
      tilePath: placeTiles(placeId),
      slots: [blue, green, wide, red],
      slotBalance: [blue, green, wide, red].map(balance),
      referenceNoise: field.isDeepField ? field.bands[green].sigma : brightLevel(green) / 60,
    });
  }

  /** Switch at once, without animation. */
  explorer.switchPlace = placeId => {
    if (placeId === explorer.getState().placeId) return;
    explorer.selectObject(null);
    if (placeId === DEEP_FIELD) showDeepField();
    else showOtherPlace(placeId);
    explorer.update({ placeId, hunt: null, readout: '' });
    explorer.resetFilterMixer(PLACES[placeId]);
    sky.showWholeField();
  };

  /** Pull back, fade out, switch place, fade in. `onArrival` then points the camera. */
  explorer.travelTo = async (placeId, onArrival) => {
    const action = explorer.startAction();
    if (placeId === explorer.getState().placeId) {
      await nextFrame();
      if (explorer.isLatestAction(action)) onArrival();
      return;
    }
    explorer.update({ isChangingPlace: true });
    if (!prefersReducedMotion()) {
      sky.flyTo(sky.centreX, sky.centreY, sky.zoom * 0.55, 420);
      await wait(420);
    } else {
      await nextFrame();
    }
    if (explorer.isLatestAction(action)) {
      explorer.switchPlace(placeId);
      onArrival();
      await wait(250);
    }
    explorer.update({ isChangingPlace: false });
  };

  explorer.visitPlace = placeId => explorer.travelTo(placeId, () => sky.showWholeField());
}
