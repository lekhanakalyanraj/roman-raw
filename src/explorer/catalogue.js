// The archive's list of objects in the deep field, stored with short field names to keep the file small.

/** @typedef {ReturnType<typeof readObject>} SkyObject */

function readObject(compact) {
  return {
    x: compact.x, // position in full-resolution pixels
    y: compact.y,
    ra: compact.ra, // position on the sky, in degrees
    dec: compact.dec,
    size: compact.a, // half the long axis, in arcseconds
    stretch: compact.e, // 0 is round, close to 1 is a thin line
    angle: compact.pa, // degrees
    isExtended: compact.ext, // wider than a single point of light
    significance: compact.s, // how clearly it stands out from the noise
    warningFlags: compact.w,
    nearEdge: compact.edge,
    magnitudes: compact.m, // brightness per filter; lower numbers are brighter
    coveredFilters: compact.cov, // filters that fully saw this spot
    ownDetection: compact.f, // our own measurement where the archive lists nothing, in units of noise
  };
}

export const readCatalogue = compactObjects => compactObjects.map(readObject);

export const magnitude = (object, filter) => object.magnitudes?.[filter] ?? null;

/** No warnings, away from the edges, and seen by every filter. */
export const isWellMeasured = object => !object.nearEdge && !object.warningFlags && object.coveredFilters.length === 4;

/** How wide an object is, in full-resolution pixels. */
export const sizeInPixels = (object, arcsecondsPerPixel) => (object.size || 0.3) / arcsecondsPerPixel;

export function nearestObject(objects, { x, y }, maxDistance) {
  let nearest;
  let nearestDistance = maxDistance;
  for (const object of objects) {
    const distance = Math.hypot(object.x - x, object.y - y);
    if (distance < nearestDistance) {
      nearest = object;
      nearestDistance = distance;
    }
  }
  return nearest;
}
