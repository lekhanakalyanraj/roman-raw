'use client';

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { loadJson } from '@/browser';
import { createExplorer } from '@/explorer/createExplorer';
import { ExplorerContext } from './ExplorerContext';
import Screens from './Screens';

/** Loads the data, starts the explorer on the two sky canvases, then shows the screens over them. */
export default function Explorer() {
  const skyCanvas = useRef(null);
  const overlayCanvas = useRef(null);
  const [explorer, setExplorer] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isClosed = false;
    let started = null;

    async function start() {
      const [deepField, compactCatalogue, otherPlaces] = await Promise.all([
        loadJson('/data/meta.json'),
        loadJson('/data/objects.json'),
        loadJson('/data/places.json'),
      ]);
      if (isClosed) return;
      started = createExplorer({
        canvas: skyCanvas.current,
        overlayCanvas: overlayCanvas.current,
        deepField,
        compactCatalogue,
        otherPlaces,
      });
      window.roman = started; // for looking around in the browser's console
      started.showViewFromUrl();
      flushSync(() => setExplorer(started)); // draw the panels now: the camera makes room for them in the next frame
    }

    start().catch(problem => {
      console.error(problem);
      setError(problem.message);
    });
    return () => {
      isClosed = true;
      started?.close();
    };
  }, []);

  return (
    <>
      <main>
        <canvas
          id="sky-canvas"
          ref={skyCanvas}
          tabIndex={0}
          aria-label="Sky map. Drag to move, scroll to zoom, click an object to inspect it."
        />
        <canvas id="sky-overlay" ref={overlayCanvas} aria-hidden="true" />
      </main>
      {explorer && (
        <ExplorerContext value={explorer}>
          <Screens />
        </ExplorerContext>
      )}
      {error && (
        <p id="error-message" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
