import { DEGREES } from '@/math';

/**
 * Tile pixel to position on the sky (right ascension and declination, in degrees).
 * The archive's tiles are flat maps touching the sky at one point: a gnomonic projection.
 */
export function pixelToSky(x, y, projection) {
  const { ra, dec, cdelt: degreesPerPixel, crpix: referencePixel } = projection;
  const east = -(x - referencePixel[0]) * degreesPerPixel * DEGREES;
  const north = (y - referencePixel[1]) * degreesPerPixel * DEGREES;
  const distance = Math.hypot(east, north) || 1e-12;
  const angle = Math.atan(distance);
  const centreDec = dec * DEGREES;

  const pointDec = Math.asin(
    Math.cos(angle) * Math.sin(centreDec) + (north * Math.sin(angle) * Math.cos(centreDec)) / distance,
  );
  const raOffset = Math.atan2(
    east * Math.sin(angle),
    distance * Math.cos(centreDec) * Math.cos(angle) - north * Math.sin(centreDec) * Math.sin(angle),
  );
  return [ra + raOffset / DEGREES, pointDec / DEGREES];
}
