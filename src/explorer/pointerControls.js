// Moving around the sky with a mouse, trackpad, touch screen or keyboard.
import { clamp } from '@/math';
import { prefersReducedMotion } from '@/browser';
import { FILTERS } from '@/filters';
import { nearestObject } from './catalogue';

const TAP_DISTANCE = 5; // moving less than this counts as a tap, in screen pixels
const FASTEST_GLIDE = 4; // screen pixels per millisecond

export function addPointerControls(explorer) {
  const { sky, canvas } = explorer;
  const pointers = new Map(); // fingers or mouse buttons that are down: id to [x, y]
  let distanceMoved = 0;
  let pinchDistance = 0;
  let flick = null; // recent speed of the drag

  /** The person has taken over: stop anything that moves by itself. */
  function takeControl() {
    explorer.startAction();
    explorer.setWandering(false);
  }

  function updateFlick(moveX, moveY, time) {
    if (!flick) {
      flick = { velocityX: 0, velocityY: 0, time };
      return;
    }
    const elapsed = Math.max(1, time - flick.time);
    const newShare = Math.min(1, elapsed / 40);
    flick = {
      velocityX: flick.velocityX * (1 - newShare) + (moveX / elapsed) * newShare,
      velocityY: flick.velocityY * (1 - newShare) + (moveY / elapsed) * newShare,
      time,
    };
  }

  function pinch() {
    const [first, second] = [...pointers.values()];
    const distance = Math.hypot(first[0] - second[0], first[1] - second[1]);
    if (pinchDistance) sky.zoomAt((first[0] + second[0]) / 2, (first[1] + second[1]) / 2, distance / pinchDistance);
    pinchDistance = distance;
    distanceMoved = Infinity; // a pinch is never a tap
  }

  function showReadout(screenX, screenY) {
    const [x, y] = sky.screenToPixel(screenX, screenY);
    const [ra, dec] = explorer.pixelToSky(x, y);
    const values = sky.brightnessAt(x, y);
    const lines = [`RA ${ra.toFixed(5)}  Dec ${dec.toFixed(5)}`];
    if (values) {
      sky.slots.forEach((filter, slot) => {
        if (filter)
          lines.push(`${FILTERS[filter].name} ${values[slot] === null ? 'no data' : values[slot].toFixed(3)}`);
      });
      lines.push('MJy/sr above the sky');
    } else {
      lines.push('Zoom in to read pixel values');
    }
    explorer.update({ readout: lines.join('\n') });
  }

  explorer.listen(canvas, 'pointerdown', event => {
    sky.stopMoving();
    takeControl();
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, [event.offsetX, event.offsetY]);
    if (pointers.size === 1) distanceMoved = 0;
    pinchDistance = 0;
    flick = null;
  });

  explorer.listen(canvas, 'pointermove', event => {
    const previous = pointers.get(event.pointerId);
    if (previous) {
      const moveX = event.offsetX - previous[0];
      const moveY = event.offsetY - previous[1];
      distanceMoved += Math.abs(moveX) + Math.abs(moveY);
      pointers.set(event.pointerId, [event.offsetX, event.offsetY]);
      if (pointers.size === 1) {
        updateFlick(moveX, moveY, event.timeStamp);
        sky.dragBy(moveX, moveY);
      } else {
        pinch();
      }
    }
    showReadout(event.offsetX, event.offsetY);
  });

  explorer.listen(canvas, 'pointerup', event => {
    pointers.delete(event.pointerId);
    if (distanceMoved > TAP_DISTANCE) {
      const wasFlicked = flick && !pointers.size && !pinchDistance && event.timeStamp - flick.time < 60;
      if (wasFlicked && !prefersReducedMotion()) {
        const limit = velocity => clamp(velocity, -FASTEST_GLIDE, FASTEST_GLIDE);
        sky.glide(limit(flick.velocityX), limit(flick.velocityY));
      }
      flick = null;
      return;
    }
    const [x, y] = sky.screenToPixel(event.offsetX, event.offsetY);
    explorer.selectObject(nearestObject(explorer.objectsHere(), { x, y }, Math.max(12, 14 / sky.zoom)) ?? null);
  });

  explorer.listen(canvas, 'pointercancel', event => pointers.delete(event.pointerId));

  // Keep zooming out past the edge of a place and you land back on the start screen.
  let zoomedPastEdge = 0;
  let pastEdgeTimer;
  function hasZoomedOutOfPlace(event) {
    const atLowestZoom = sky.zoom <= sky.lowestZoom * 1.02;
    if (event.deltaY <= 0 || !atLowestZoom || explorer.getState().view === 'start') return false;
    zoomedPastEdge += event.deltaY;
    clearTimeout(pastEdgeTimer);
    pastEdgeTimer = setTimeout(() => (zoomedPastEdge = 0), 400);
    if (zoomedPastEdge <= 500) return false;
    zoomedPastEdge = 0;
    return true;
  }

  explorer.listen(
    canvas,
    'wheel',
    event => {
      const isTrackpadPinch = event.ctrlKey;
      const scrollsThePage = explorer.getState().view === 'start' && !isTrackpadPinch;
      if (scrollsThePage) return;
      event.preventDefault();
      takeControl();
      if (hasZoomedOutOfPlace(event)) {
        sky.stopMoving();
        return explorer.openViewAndUrl('start');
      }
      const amount = clamp(event.deltaY, -240, 240) * (isTrackpadPinch ? 0.012 : 0.0028);
      sky.easeZoomAt(event.offsetX, event.offsetY, Math.exp(-amount));
    },
    { passive: false },
  );

  explorer.listen(canvas, 'keydown', event => {
    const direction = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] }[event.key];
    if (direction) sky.dragBy(...direction);
    else if (event.key === '+' || event.key === '=') sky.zoom *= 1.4;
    else if (event.key === '-') sky.zoom /= 1.4;
    else return;
    sky.limitCamera();
    event.preventDefault();
  });
}
