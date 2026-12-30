// Small helpers that need a browser. Call them from effects and event handlers, not while rendering.

/** Below this width, in screen pixels, panels stack instead of sitting side by side. The same as the first breakpoint in base.css. */
export const NARROW_WINDOW = 768;

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export const wait = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

/** Resolves once React has put the latest state on screen, so panels can be measured. */
export const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));

export async function loadJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url}. Follow "Rebuild the data" in the README, then reload.`);
  return response.json();
}

/** Where a panel is on screen, or null if it is not showing. */
export function measurePanel(id) {
  const box = document.getElementById(id)?.getBoundingClientRect();
  return box?.width ? box : null;
}

/**
 * Clear a canvas and match it to its size on screen, on sharp displays too.
 * Returns a drawing context that is measured in ordinary screen pixels.
 */
export function prepareCanvas(canvas) {
  const pixelRatio = Math.min(2, devicePixelRatio || 1);
  const width = Math.floor(canvas.clientWidth * pixelRatio);
  const height = Math.floor(canvas.clientHeight * pixelRatio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const context = canvas.getContext('2d');
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, width, height);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  return context;
}
