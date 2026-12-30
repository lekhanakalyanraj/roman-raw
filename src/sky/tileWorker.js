// Runs in the background: fetches and unpacks tiles so movement never waits for them.
import { fetchInt16 } from './unpackInt16';

onmessage = async ({ data: { jobId, urls } }) => {
  try {
    const tiles = await Promise.all(urls.map(fetchInt16));
    postMessage(
      { jobId, tiles },
      tiles.map(tile => tile.buffer),
    );
  } catch (error) {
    postMessage({ jobId, error: error.message });
  }
};
