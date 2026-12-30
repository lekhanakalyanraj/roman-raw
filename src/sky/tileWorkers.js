// Shares tile loading between a few background workers.
const WORKER_COUNT = 3;
const waitingJobs = new Map();
let lastJobId = 0;
let workers = null; // started on first use, so phones that only see a message start none

function startWorkers() {
  return Array.from({ length: WORKER_COUNT }, () => {
    const worker = new Worker(new URL('./tileWorker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => {
      const job = waitingJobs.get(data.jobId);
      waitingJobs.delete(data.jobId);
      if (data.error) job.reject(new Error(data.error));
      else job.resolve(data.tiles);
    };
    return worker;
  });
}

/** Load one tile per URL. Resolves to an array of Int16Array. */
export function loadTiles(urls) {
  workers ??= startWorkers();
  return new Promise((resolve, reject) => {
    const jobId = ++lastJobId;
    waitingJobs.set(jobId, { resolve, reject });
    workers[jobId % WORKER_COUNT].postMessage({ jobId, urls });
  });
}
