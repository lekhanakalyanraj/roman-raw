// Drawn on top of the sky: rings around objects, the black hole's label and the scale bar.
import { DEGREES } from '@/math';
import { measurePanel, NARROW_WINDOW, prepareCanvas } from '@/browser';
import { sizeInPixels } from './catalogue';

const FULL_CIRCLE = Math.PI * 2;
const FONT = '"Spline Sans Mono Variable",monospace';
const LIGHT = '#fff';
const HIGHLIGHT = '#ff5a1f';
const SCALE_BAR_ARCSECONDS = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 30, 60, 120];

export function addSkyOverlay(explorer) {
  const { sky, deepField } = explorer;
  const canvas = explorer.overlayCanvas;
  const context = canvas.getContext('2d');
  let saveUrlTimer;

  function drawRing(object, colour, lineWidth) {
    const [x, y] = sky.pixelToScreen(object.x, object.y);
    const { clientWidth, clientHeight } = canvas;
    if (x < -99 || y < -99 || x > clientWidth + 99 || y > clientHeight + 99) return;
    const radius = Math.max(5, sizeInPixels(object, deepField.pixscale) * 3 * sky.zoom + 6);
    const stretch = Math.min(0.85, object.stretch || 0);
    context.beginPath();
    context.ellipse(x, y, radius, radius * (1 - stretch), -(object.angle || 0) * DEGREES, 0, FULL_CIRCLE);
    context.strokeStyle = colour;
    context.lineWidth = lineWidth;
    context.stroke();
  }

  function drawBlackHoleLabel() {
    const [x, y] = sky.pixelToScreen(...sky.field.target);
    context.strokeStyle = context.fillStyle = LIGHT;
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(x, y, 16, 0, FULL_CIRCLE);
    context.stroke();
    context.font = `500 13px ${FONT}`;
    context.textAlign = 'left';
    context.shadowColor = '#000';
    context.shadowBlur = 5;
    context.fillText('Sagittarius A*', x + 23, y + 5);
    context.shadowBlur = 0;
  }

  function drawScaleBar() {
    const arcsecondsPerPixel = deepField.pixscale;
    const ideal = (110 / sky.zoom) * arcsecondsPerPixel;
    const length = SCALE_BAR_ARCSECONDS.reduce((best, next) =>
      Math.abs(next - ideal) < Math.abs(best - ideal) ? next : best,
    );
    const lengthOnScreen = (length / arcsecondsPerPixel) * sky.zoom;
    const right = (measurePanel('side-column')?.left ?? canvas.clientWidth) - 20;
    const y = (measurePanel('site-footer')?.top ?? canvas.clientHeight) - 20;
    context.strokeStyle = context.fillStyle = LIGHT;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(right - lengthOnScreen, y);
    context.lineTo(right, y);
    context.stroke();
    context.font = `500 12px ${FONT}`;
    context.textAlign = 'right';
    const label = length >= 60 ? `${length / 60} arcminute${length > 60 ? 's' : ''}` : `${length} arcseconds`;
    context.fillText(label, right, y - 8);
  }

  /** Keep the lab's address up to date, so a copied link opens the same spot. */
  function saveCameraInUrl() {
    clearTimeout(saveUrlTimer);
    saveUrlTimer = setTimeout(() => {
      const { view, placeId } = explorer.getState();
      if (view !== 'lab') return;
      const camera = [sky.centreX.toFixed(0), sky.centreY.toFixed(0), sky.zoom.toFixed(3)];
      history.replaceState(null, '', `#${[placeId, ...camera].join(',')}`);
    }, 300);
  }

  sky.onDraw = () => {
    prepareCanvas(canvas);
    const { showAllObjects, placeId, view } = explorer.getState();
    if (showAllObjects) {
      for (const object of explorer.objectsHere()) drawRing(object, 'rgba(255,255,255,.45)', 1);
    }
    if (explorer.ringedObject && !explorer.ringedObject.title) drawRing(explorer.ringedObject, HIGHLIGHT, 2);
    if (placeId === 'centre') drawBlackHoleLabel();
    if (canvas.clientWidth >= NARROW_WINDOW && view !== 'start') drawScaleBar();
    saveCameraInUrl();
  };

  explorer.setShowAllObjects = showAllObjects => {
    explorer.update({ showAllObjects });
    sky.redraw();
  };

  explorer.setShowRawPixels = showRawPixels => {
    explorer.update({ showRawPixels });
    sky.showRawPixels = showRawPixels;
    sky.limitCamera();
  };
}
