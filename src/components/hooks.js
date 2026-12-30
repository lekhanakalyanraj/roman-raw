import { useEffect, useState, useSyncExternalStore } from 'react';

function subscribeToResize(notify) {
  addEventListener('resize', notify);
  return () => removeEventListener('resize', notify);
}

/** Changes whenever the window does, so drawings know to redo their layout. */
export const useWindowSize = () => useSyncExternalStore(subscribeToResize, () => `${innerWidth}x${innerHeight}`);

/** What `load` returns, or null until it is ready. A failure is shown by app/error.jsx. */
export function useLoaded(load) {
  const [result, setResult] = useState({ value: null, error: null });
  useEffect(() => {
    let isClosed = false;
    load().then(
      value => isClosed || setResult({ value, error: null }),
      error => isClosed || setResult({ value: null, error }),
    );
    return () => {
      isClosed = true;
    };
  }, [load]);
  if (result.error) throw result.error;
  return result.value;
}

/** Shows the next frame every `frameMs` until the end. Returns [isPlaying, setIsPlaying]. */
export function usePlayback({ startsPlaying, frameMs, isAtEnd, showNext }) {
  const [wantsToPlay, setWantsToPlay] = useState(startsPlaying);
  const isPlaying = wantsToPlay && !isAtEnd;
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(showNext, frameMs);
    return () => clearTimeout(timer);
  });
  return [isPlaying, setWantsToPlay];
}
