export const DEGREES = Math.PI / 180;

export const clamp = (value, lowest, highest) => Math.min(highest, Math.max(lowest, value));

export function shuffle(items) {
  return items
    .map(item => [Math.random(), item])
    .sort((a, b) => a[0] - b[0])
    .map(([, item]) => item);
}
