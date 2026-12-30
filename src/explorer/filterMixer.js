// The lab's sliders: how strongly each filter shows, how much faint light is lifted, and how much noise is hidden.
import { clamp } from '@/math';
import { WIDE_FILTER } from '@/filters';
import { DEEP_FIELD, PLACES } from './places';

export const HIGHEST_GAIN = 2;
const COLOUR_GAIN = [1.08, 1, 1, 1];
// Equal light in every filter comes out as a slightly warm white, as in NASA's own pictures.
const COLOUR_MIX = [
  // red, green, blue for each slot
  [0.12, 0.3, 1],
  [0.12, 0.9, 0.2],
  [0.6, 0.6, 0.6],
  [1.17, 0.16, 0.06],
];

export function addFilterMixer(explorer) {
  const { sky } = explorer;

  function applyMix(filterGain, soloSlot) {
    sky.filterGain = filterGain;
    sky.redraw();
    explorer.update({ filterGain, soloSlot });
  }

  explorer.showAllInColour = () => {
    sky.filterColours = COLOUR_MIX;
    sky.wideFilterSetsBrightness = sky.slots[2] === WIDE_FILTER;
    applyMix(COLOUR_GAIN, null);
  };

  /** Show one filter in black and white. Asking again brings the colours back. */
  explorer.toggleOnlyFilter = slot => {
    if (explorer.getState().soloSlot === slot) return explorer.showAllInColour();
    sky.filterColours = Array(4).fill([1, 1, 1]);
    sky.wideFilterSetsBrightness = false;
    applyMix(
      [0, 1, 2, 3].map(other => (other === slot ? 1 : 0)),
      slot,
    );
  };

  explorer.setFilterGain = (slot, gain) => applyMix(sky.filterGain.with(slot, clamp(gain, 0, HIGHEST_GAIN)), null);

  /** Both sliders run from 0 to 100. */
  explorer.setTone = ({ faintLight, hideNoise }) => {
    sky.stretch = 10 ** (-1.6 + (faintLight / 100) * 2.6);
    sky.noiseCut = (hideNoise / 100) * 3;
    sky.redraw();
    explorer.update({ faintLight, hideNoise });
  };

  explorer.resetFilterMixer = tone => {
    explorer.showAllInColour();
    explorer.setTone(tone);
  };

  explorer.resetFilterMixer(PLACES[DEEP_FIELD]);
}
