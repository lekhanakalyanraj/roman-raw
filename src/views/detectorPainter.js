// Draws one reading of the raw detector, and the chart of one pixel filling up.
import { prepareCanvas } from '@/browser';

const FULL_CIRCLE = Math.PI * 2;
const INK = '#000';
const SOFT = '#9a9a9a';
const HIGHLIGHT = '#ff5a1f';

export function createDetectorPainter(canvas, size) {
  const picture = document.createElement('canvas'); // the reading at one dot per camera pixel
  picture.width = picture.height = size;

  function paintPicture(light) {
    const sorted = Float32Array.from(light).sort();
    const middle = sorted[sorted.length >> 1];
    const noise = Math.max(1, middle - sorted[Math.floor(sorted.length * 0.16)]);
    const context = picture.getContext('2d');
    const image = context.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const aboveSky = Math.max(0, (light[y * size + x] - middle) / noise + 1.2);
        const grey = Math.min(1, Math.asinh(aboveSky * 0.6) / Math.asinh(60)) * 255;
        const i = ((size - 1 - y) * size + x) * 4; // the detector counts rows from the bottom
        image.data[i] = grey;
        image.data[i + 1] = grey * 0.97;
        image.data[i + 2] = grey * 0.93 + 6;
        image.data[i + 3] = 255;
      }
    }
    context.putImageData(image, 0, 0);
  }

  /** @param light one number per pixel, see lightInReading() */
  function draw(light, [x, y]) {
    paintPicture(light);
    const context = prepareCanvas(canvas);
    const width = canvas.clientWidth; // the canvas is square, see tools.css
    context.imageSmoothingEnabled = false;
    context.drawImage(picture, 0, 0, width, width);

    const pixelWidth = width / size;
    context.strokeStyle = HIGHLIGHT;
    context.lineWidth = 2;
    context.beginPath();
    context.arc((x + 0.5) * pixelWidth, (size - y - 0.5) * pixelWidth, 11, 0, FULL_CIRCLE);
    context.stroke();
  }

  /** The detector pixel under a point on the canvas, or null. */
  function pixelAt(canvasX, canvasY) {
    const width = canvas.clientWidth;
    const x = Math.floor((canvasX * size) / width);
    const y = size - 1 - Math.floor((canvasY * size) / width);
    return x < 0 || y < 0 || x >= size || y >= size ? null : [x, y];
  }

  return { draw, pixelAt };
}

export function drawPixelChart(canvas, values, times, currentReading) {
  const context = canvas.getContext('2d');
  const highest = Math.max(10, ...values);
  const lowest = Math.min(0, ...values);
  const points = values.map((value, reading) => [
    5 + (times[reading] / times.at(-1)) * 506, // the first and last dots line up with the text around them
    250 - ((value - lowest) / (highest - lowest)) * 235,
  ]);

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = SOFT;
  context.lineWidth = 3;
  context.beginPath();
  for (const point of points) context.lineTo(...point);
  context.stroke();
  points.forEach(([x, y], reading) => {
    const isCurrent = reading === currentReading;
    context.fillStyle = isCurrent ? HIGHLIGHT : INK;
    context.beginPath();
    context.arc(x, y, isCurrent ? 9 : 5, 0, FULL_CIRCLE);
    context.fill();
  });
}
