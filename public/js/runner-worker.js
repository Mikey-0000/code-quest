// public/js/runner-worker.js — a Web Worker: a separate thread where the player's code runs.
// If the code gets stuck in an infinite loop, the page stays responsive and simply stops this worker.

importScripts("/js/judge.js");

self.onmessage = (event) => {
  const { code, functionName, tests } = event.data;
  self.postMessage(runTests(code, functionName, tests));
};
