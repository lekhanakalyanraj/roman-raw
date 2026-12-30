// Where the sky tiles are. They are nearly all of the site's size, so they can live in separate file storage:
// build with NEXT_PUBLIC_TILE_STORAGE=https://... and the site reads them from there. Without it, from the site itself.
// The folders inside are the same in both places. README.md explains how to switch.
const STORAGE = (process.env.NEXT_PUBLIC_TILE_STORAGE || '/data').replace(/\/$/, '');

/** The deep field's tiles are in the top folder, every other place's in its own. */
export const deepFieldTiles = `${STORAGE}/tiles/`;
export const placeTiles = placeId => `${STORAGE}/${placeId}/tiles/`;
