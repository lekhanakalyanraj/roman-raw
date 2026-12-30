import { useEffect, useRef, useState } from 'react';
import { exposurePage } from '@/archive';
import { NARROW_WINDOW, prefersReducedMotion } from '@/browser';
import { loadScan } from '@/views/loadScan';
import { createScanPainter } from '@/views/scanPainter';
import { useExplorer } from './ExplorerContext';
import { useLoaded, usePlayback, useWindowSize } from './hooks';
import OutsideLink from './OutsideLink';

const FRAME_MS = 130;

/** The story panel covers the left side of the window, except in narrow windows, where it sits at the bottom. */
function findSpaceBesideStory() {
  const story = document.querySelector('#sight-panel');
  return story && innerWidth >= NARROW_WINDOW ? story.getBoundingClientRect().right : 0;
}

function formatTime(archiveTime) {
  const time = new Date(`${archiveTime.replace(/(\.\d{3})\d*/, '$1')}Z`);
  const date = {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  };
  return `${time.toLocaleString('en-GB', date)} UTC`;
}

/** Replay of one real survey scan. Starts by itself when opened. */
export default function ScanView({ showControls }) {
  const scan = useLoaded(loadScan);
  if (!scan) return showControls && <LoadingMessage />;
  return <ScanReplay scan={scan} showControls={showControls} />;
}

function LoadingMessage() {
  return (
    <section className="panel bottom-dock">
      <p>Loading the frames…</p>
    </section>
  );
}

function ScanReplay({ scan, showControls }) {
  const explorer = useExplorer();
  const canvas = useRef(null);
  const painter = useRef(null);
  const windowSize = useWindowSize();
  const total = scan.exposures.length;
  const [exposureNumber, setExposureNumber] = useState(() => (prefersReducedMotion() ? total : 1));
  const [isPlaying, setIsPlaying] = usePlayback({
    startsPlaying: !prefersReducedMotion(),
    frameMs: FRAME_MS,
    isAtEnd: exposureNumber >= total,
    showNext: () => setExposureNumber(number => number + 1),
  });

  useEffect(() => {
    painter.current ??= createScanPainter(canvas.current, scan, explorer.deepField.center, findSpaceBesideStory);
    painter.current.draw(exposureNumber);
  }, [scan, explorer, exposureNumber, windowSize]);

  const isOverDeepField = ({ nativeEvent }) =>
    painter.current.isOverDeepField(nativeEvent.offsetX, nativeEvent.offsetY);

  function togglePlaying() {
    if (!isPlaying && exposureNumber >= total) setExposureNumber(1);
    setIsPlaying(!isPlaying);
  }

  return (
    <>
      <canvas
        id="scan-canvas"
        className="full-window"
        ref={canvas}
        aria-label="Replay of the Nancy Grace Roman Space Telescope's scan"
        onPointerMove={event => (event.currentTarget.style.cursor = isOverDeepField(event) ? 'pointer' : 'default')}
        onClick={event => isOverDeepField(event) && explorer.openView('lab')}
      />
      {showControls && (
        <section className="panel bottom-dock" aria-label="Scan controls">
          <button onClick={togglePlaying}>{isPlaying ? 'Pause' : 'Play'}</button>
          <input
            type="range"
            min="1"
            max={total}
            value={exposureNumber}
            aria-label="Exposure"
            onChange={event => {
              setIsPlaying(false);
              setExposureNumber(Number(event.target.value));
            }}
          />
          <p>
            Exposure {exposureNumber} of {total}, {formatTime(scan.exposures[exposureNumber - 1].startTime)}. Eighteen
            detectors open together for nearly five minutes.{' '}
            <OutsideLink href={exposurePage(scan.exposures[exposureNumber - 1].pictureName)}>
              See this exposure in the MAST archive
            </OutsideLink>
          </p>
        </section>
      )}
    </>
  );
}
