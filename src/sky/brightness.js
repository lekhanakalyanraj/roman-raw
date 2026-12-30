// How brightness is stored in the tile files. Must match data/tile_format.py and the shader.
//
//   stored = round(240 * asinh(brightness / (10 * noise)))
//
// Small steps near the noise, larger steps for bright objects, all in 16 bits.

export const NO_DATA = -32768;
const OVEREXPOSED_BELOW = -15000; // stored values under this are overexposed star centres (or no data)
const BAD_PIXEL_ABOVE = 15000; // single pixels that cannot be real sky, stored 20000 higher

/**
 * Stored value to brightness, in units of the filter's noise. Null where nothing was measured.
 * This is the archive's own value, bad pixels included.
 */
export function decodeBrightness(stored) {
  if (stored < OVEREXPOSED_BELOW) return null;
  return 10 * Math.sinh((stored > BAD_PIXEL_ABOVE ? stored - 20000 : stored) / 240);
}
