// Draws the scan: real thumbnails placed where each detector pointed on the sky.
import { NARROW_WINDOW, prepareCanvas } from '@/browser';
import { DEGREES } from '@/math';

const CELL_SIZE = 120; // each contact sheet holds 18 small pictures of this size, 6 across
const CELLS_PER_ROW = 6;
const TOP_MARGIN = 60;
const BOTTOM_MARGIN = 170;
const FULL_MOON_DEGREES = 0.52;
const DEEP_FIELD_DEGREES = 0.0763;
const FULL_CIRCLE = Math.PI * 2;

const LIGHT = '#fff';
const SOFT = '#9a9a9a';
const HIGHLIGHT = '#ff5a1f';

/**
 * @param scan what loadScan() returns
 * @param findSpaceOnLeft returns the width in pixels that a story panel covers, or 0
 * @param deepFieldCentre [ra, dec] of the patch to mark
 */
export function createScanPainter(canvas, { exposures, contactSheets }, deepFieldCentre, findSpaceOnLeft) {
  let projection; // how sky positions map to the screen
  let deepFieldLabel; // the clickable area around the marked patch
  let paintedLayer; // every frame painted so far, kept so each step only adds one
  let paintedCount = 0;

  /** Fit the whole scan between the header and the controls. */
  function fitToWindow() {
    prepareCanvas(canvas);
    const { clientWidth, clientHeight } = canvas;
    let [lowRa, highRa, lowDec, highDec] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const { outlines } of exposures) {
      for (const [ra, dec] of outlines.flat()) {
        lowRa = Math.min(lowRa, ra);
        highRa = Math.max(highRa, ra);
        lowDec = Math.min(lowDec, dec);
        highDec = Math.max(highDec, dec);
      }
    }
    const availableHeight = clientHeight - TOP_MARGIN - BOTTOM_MARGIN;
    const spaceOnLeft = findSpaceOnLeft();
    const availableWidth = clientWidth - spaceOnLeft;
    projection = {
      centreRa: (lowRa + highRa) / 2,
      centreDec: (lowDec + highDec) / 2,
      centreX: spaceOnLeft + availableWidth / 2,
      centreY: TOP_MARGIN + availableHeight / 2,
      pixelsPerDegree: Math.min((availableWidth - 40) / (highRa - lowRa), availableHeight / (highDec - lowDec)),
    };
    paintedLayer = document.createElement('canvas');
    paintedLayer.width = canvas.width;
    paintedLayer.height = canvas.height;
    paintedCount = 0;
  }

  function skyToScreen([ra, dec]) {
    const { centreRa, centreDec, centreX, centreY, pixelsPerDegree } = projection;
    return [
      centreX - (ra - centreRa) * pixelsPerDegree * Math.cos(centreDec * DEGREES),
      centreY - (dec - centreDec) * pixelsPerDegree,
    ];
  }

  function traceOutline(context, outline) {
    context.beginPath();
    for (const corner of outline) context.lineTo(...skyToScreen(corner));
    context.closePath();
  }

  function paintExposure(context, exposureIndex) {
    const sheet = contactSheets[exposureIndex];
    const sheetIsReady = sheet?.complete && sheet.naturalWidth;
    exposures[exposureIndex].outlines.forEach((outline, detectorIndex) => {
      if (!sheetIsReady) {
        traceOutline(context, outline);
        context.fillStyle = 'rgba(181,171,208,.25)';
        context.fill();
        return;
      }
      // The archive lists corners as detector pixels (0,0), (0,N), (N,N), (N,0). The sheets are drawn with y up.
      const [origin, topLeft, , bottomRight] = outline.map(skyToScreen);
      context.save();
      context.transform(
        (bottomRight[0] - origin[0]) / CELL_SIZE,
        (bottomRight[1] - origin[1]) / CELL_SIZE,
        (origin[0] - topLeft[0]) / CELL_SIZE,
        (origin[1] - topLeft[1]) / CELL_SIZE,
        topLeft[0],
        topLeft[1],
      );
      const sheetX = (detectorIndex % CELLS_PER_ROW) * CELL_SIZE;
      const sheetY = Math.floor(detectorIndex / CELLS_PER_ROW) * CELL_SIZE;
      context.drawImage(sheet, sheetX, sheetY, CELL_SIZE, CELL_SIZE, 0, 0, CELL_SIZE, CELL_SIZE);
      context.restore();
    });
  }

  function paintUpTo(count, pixelScale) {
    const context = paintedLayer.getContext('2d');
    if (count < paintedCount) {
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, paintedLayer.width, paintedLayer.height);
      paintedCount = 0;
    }
    context.setTransform(pixelScale);
    for (; paintedCount < count; paintedCount++) paintExposure(context, paintedCount);
  }

  function drawDeepFieldMarker(context) {
    const [x, y] = skyToScreen(deepFieldCentre);
    const halfWidth = (DEEP_FIELD_DEGREES / 2) * projection.pixelsPerDegree;
    context.strokeStyle = context.fillStyle = LIGHT;
    context.lineWidth = 1.5;
    context.strokeRect(x - halfWidth, y - halfWidth, 2 * halfWidth, 2 * halfWidth);
    context.font = '500 12px "Spline Sans Mono Variable",monospace';
    context.textAlign = 'left';
    context.fillText('Open this patch', x + halfWidth + 6, y + 4);
    deepFieldLabel = {
      left: x - halfWidth - 6,
      top: y - halfWidth - 6,
      right: x + halfWidth + 110,
      bottom: y + halfWidth + 6,
    };
  }

  function drawFullMoon(context) {
    const { clientWidth } = canvas;
    const radius = (FULL_MOON_DEGREES / 2) * projection.pixelsPerDegree;
    const top = clientWidth < NARROW_WINDOW ? 66 : 24;
    context.beginPath();
    context.arc(clientWidth - radius - 24, top + radius, radius, 0, FULL_CIRCLE);
    context.strokeStyle = context.fillStyle = SOFT;
    context.lineWidth = 1;
    context.stroke();
    context.textAlign = 'center';
    const labelFitsInside = radius >= 34;
    context.fillText(
      'Full Moon',
      clientWidth - Math.max(radius, 30) - 24,
      labelFitsInside ? top + radius + 4 : top + 2 * radius + 16,
    );
  }

  /** Show the first `count` exposures, with the last one outlined. */
  function draw(count) {
    const context = prepareCanvas(canvas);
    if (canvas.width !== paintedLayer?.width || canvas.height !== paintedLayer.height) fitToWindow();
    paintUpTo(count, context.getTransform());
    context.drawImage(paintedLayer, 0, 0, canvas.clientWidth, canvas.clientHeight);
    for (const outline of exposures[count - 1].outlines) {
      traceOutline(context, outline);
      context.strokeStyle = HIGHLIGHT;
      context.lineWidth = 1.5;
      context.stroke();
    }
    drawDeepFieldMarker(context);
    drawFullMoon(context);
  }

  const isOverDeepField = (x, y) =>
    Boolean(deepFieldLabel) &&
    x > deepFieldLabel.left &&
    x < deepFieldLabel.right &&
    y > deepFieldLabel.top &&
    y < deepFieldLabel.bottom;

  return { draw, isOverDeepField };
}
