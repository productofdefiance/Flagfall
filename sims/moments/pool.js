// Runs jobs on every core (Brief 065). run(file, tasks) calls require(file).job(task) in worker threads and gives the
// answers back in the tasks' order.
"use strict";
const WT = require("worker_threads"), os = require("os");
if (!WT.isMainThread && WT.workerData && WT.workerData.poolFile) {
  const { job } = require(WT.workerData.poolFile);
  WT.parentPort.on("message", ({ i, task }) => { let out; try { out = { i, value: job(task) }; } catch (e) { out = { i, error: e.message }; } WT.parentPort.postMessage(out); });
}
function run(file, tasks, cores) {
  const n = Math.min(cores || os.cpus().length, tasks.length), out = new Array(tasks.length);
  if (!n) return Promise.resolve(out);
  return new Promise((resolve, reject) => {
    let next = 0, done = 0;
    const workers = [], stop = () => workers.forEach((w) => w.terminate());
    const give = (w) => { if (next < tasks.length) { w.postMessage({ i: next, task: tasks[next] }); next++; } };
    for (let k = 0; k < n; k++) {
      const w = new WT.Worker(__filename, { workerData: { poolFile: file } });
      workers.push(w);
      w.on("error", (e) => { stop(); reject(e); });
      w.on("message", (r) => {
        if (r.error) { stop(); reject(new Error(r.error)); return; }
        out[r.i] = r.value;
        if (++done === tasks.length) { stop(); resolve(out); } else give(w);
      });
      give(w);
    }
  });
}
module.exports = { run };
