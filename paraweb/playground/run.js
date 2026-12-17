export function startSimulation(scene, onProgress) {
  const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  let rejectRun;
  const promise = new Promise((resolve, reject) => {
    rejectRun = reject;
    worker.onmessage = ({ data }) => {
      if (data.type === 'progress') onProgress?.(data.completed);
      if (data.type === 'result') resolve(data.result);
      if (data.type === 'error') reject(new Error(data.message));
    };
    worker.onerror = (event) => reject(new Error(event.message || 'The simulation worker stopped.'));
    worker.onmessageerror = () => reject(new Error('Could not read the simulation trace.'));
    worker.postMessage(scene);
  }).finally(() => worker.terminate());
  function cancel() {
    worker.terminate();
    rejectRun(new DOMException('Simulation cancelled.', 'AbortError'));
  }
  return { promise, cancel };
}
