// The raw detector's 15 readings of one exposure, taken while light was still arriving.
import { clamp } from '@/math';
import { fetchInt16 } from '@/sky/unpackInt16';

let loading = null;

/** Every reading, one after another. Downloaded once. */
export function loadReadings() {
  loading ??= fetchInt16('/data/ramp.bin').catch(error => {
    loading = null; // so the next visit tries again
    throw error;
  });
  return loading;
}

export const countAt = (counts, size, reading, x, y) => counts[reading * size * size + y * size + x];

/** Light gathered since the first reading or, with `onlyNewLight`, since the previous one. */
export function lightInReading(counts, size, reading, onlyNewLight) {
  const pixelCount = size * size;
  const light = new Float32Array(pixelCount);
  for (let i = 0; i < pixelCount; i++) {
    light[i] = counts[reading * pixelCount + i];
    if (onlyNewLight) light[i] -= counts[(reading - 1) * pixelCount + i];
  }
  return light;
}

/** The pixel near a cosmic ray that jumped the most in that reading. */
export function findStruckPixel(counts, size, { x, y, k: reading }) {
  let biggestJump = -Infinity;
  let struckPixel;
  for (let offsetY = -2; offsetY <= 2; offsetY++) {
    for (let offsetX = -2; offsetX <= 2; offsetX++) {
      const pixelX = clamp(Math.round(x) + offsetX, 0, size - 1);
      const pixelY = clamp(Math.round(y) + offsetY, 0, size - 1);
      const jump = countAt(counts, size, reading, pixelX, pixelY) - countAt(counts, size, reading - 1, pixelX, pixelY);
      if (jump > biggestJump) {
        biggestJump = jump;
        struckPixel = [pixelX, pixelY];
      }
    }
  }
  return struckPixel;
}
