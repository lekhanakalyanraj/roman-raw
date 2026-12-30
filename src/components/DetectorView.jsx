import { useEffect, useRef, useState } from 'react';
import { createDetectorPainter, drawPixelChart } from '@/views/detectorPainter';
import { countAt, findStruckPixel, lightInReading, loadReadings } from '@/views/detectorReadings';
import { useExplorer } from './ExplorerContext';
import { useLoaded, usePlayback, useWindowSize } from './hooks';

const FRAME_MS = 420;

/** The raw detector. `cosmicRay` is the number of the cosmic ray to open on, or null to carry on from last time. */
export default function DetectorView({ cosmicRay, showControls }) {
  const { ramp: detector } = useExplorer().deepField;
  const counts = useLoaded(loadReadings);
  if (!counts) return null;
  return <DetectorReadings {...{ detector, counts, cosmicRay, showControls }} />;
}

function DetectorReadings({ detector, counts, cosmicRay, showControls }) {
  const { size, reads: readingCount, t: times, events: cosmicRays } = detector;
  const lastReading = readingCount - 1;
  const canvas = useRef(null);
  const painter = useRef(null);
  const windowSize = useWindowSize();

  const explorer = useExplorer();
  const [lastVisit] = useState(() => (cosmicRay === null ? explorer.recall('detector') : null));
  const [cosmicRayNumber, setCosmicRayNumber] = useState(cosmicRay ?? lastVisit?.cosmicRayNumber ?? -1);
  const openingRay = cosmicRay === null ? null : cosmicRays[cosmicRay];
  const [reading, setReading] = useState(openingRay?.k ?? lastVisit?.reading ?? lastReading);
  const [onlyNewLight, setOnlyNewLight] = useState(lastVisit?.onlyNewLight ?? Boolean(openingRay));
  const [pixel, setPixel] = useState(() =>
    openingRay ? findStruckPixel(counts, size, openingRay) : (lastVisit?.pixel ?? detector.target.map(Math.round)),
  );
  const [isPlaying, setIsPlaying] = usePlayback({
    startsPlaying: false,
    frameMs: FRAME_MS,
    isAtEnd: reading >= lastReading,
    showNext: () => setReading(number => number + 1),
  });

  useEffect(
    () => explorer.remember('detector', { cosmicRayNumber, reading, onlyNewLight, pixel }),
    [explorer, cosmicRayNumber, reading, onlyNewLight, pixel],
  );

  useEffect(() => {
    painter.current ??= createDetectorPainter(canvas.current, size);
    painter.current.draw(lightInReading(counts, size, reading, onlyNewLight), pixel);
  }, [counts, size, reading, onlyNewLight, pixel, windowSize]);

  function togglePlaying() {
    if (!isPlaying) setReading(1);
    setIsPlaying(!isPlaying);
  }

  function showNextCosmicRay() {
    const next = (cosmicRayNumber + 1) % cosmicRays.length;
    setIsPlaying(false);
    setCosmicRayNumber(next);
    setPixel(findStruckPixel(counts, size, cosmicRays[next]));
    setReading(cosmicRays[next].k);
    setOnlyNewLight(true);
  }

  const seconds = (times[reading] - times[onlyNewLight ? reading - 1 : 0]).toFixed(0);
  const progress = onlyNewLight
    ? `Light that arrived between readings ${reading} and ${reading + 1}, over ${seconds} seconds.`
    : `Reading ${reading + 1} of ${readingCount}, ${seconds} seconds after the first.`;

  return (
    <div id="detector-layout">
      <canvas
        id="detector-canvas"
        ref={canvas}
        aria-label="Raw detector readings"
        onClick={({ nativeEvent }) =>
          setPixel(painter.current.pixelAt(nativeEvent.offsetX, nativeEvent.offsetY) ?? pixel)
        }
      />
      <aside id="detector-panel" className="panel">
        {showControls && (
          <>
            <section>
              <h2>Watch the light arrive</h2>
              <div className="player">
                <button onClick={togglePlaying}>{isPlaying ? 'Pause' : 'Play'}</button>
                <input
                  type="range"
                  min="1"
                  max={lastReading}
                  value={reading}
                  aria-label="Reading"
                  onChange={event => {
                    setIsPlaying(false);
                    setReading(Number(event.target.value));
                  }}
                />
              </div>
              <p>{progress}</p>
            </section>
            <section>
              <h2>What the picture shows</h2>
              <div className="choice">
                <button aria-pressed={!onlyNewLight} onClick={() => setOnlyNewLight(false)}>
                  Light so far
                </button>
                <button aria-pressed={onlyNewLight} onClick={() => setOnlyNewLight(true)}>
                  Only new light
                </button>
              </div>
              <p>
                {onlyNewLight
                  ? 'A sudden speck here is usually a cosmic ray.'
                  : 'Nothing is cleaned: hot pixels and cosmic rays are still in. It is turned relative to the sky view.'}
              </p>
            </section>
          </>
        )}
        <PixelSection {...{ detector, counts, pixel, reading }}>
          {showControls && <button onClick={showNextCosmicRay}>Next cosmic ray</button>}
        </PixelSection>
      </aside>
    </div>
  );
}

/** How the circled pixel filled up over time. */
function PixelSection({ detector, counts, pixel, reading, children }) {
  const chart = useRef(null);
  const [x, y] = pixel;
  const valueAt = number => countAt(counts, detector.size, number, x, y);

  useEffect(() => {
    const values = detector.t.map((_, number) => countAt(counts, detector.size, number, x, y));
    drawPixelChart(chart.current, values, detector.t, reading);
  }, [detector, counts, x, y, reading]);

  const cosmicRay = detector.events.find(ray => Math.hypot(ray.x - x, ray.y - y) < 3);
  const explanation = cosmicRay
    ? `The jump at reading ${cosmicRay.k + 1} looks like a cosmic ray: one sudden step, then normal again.`
    : 'Steady climbing means steady light. Click the picture to test another pixel.';

  return (
    <section>
      <h2>The circled pixel, filling up</h2>
      <canvas ref={chart} width="520" height="260" />
      <p>
        {valueAt(reading).toLocaleString()} counts since the first reading. {explanation}
      </p>
      {children}
    </section>
  );
}
