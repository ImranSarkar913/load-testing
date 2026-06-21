const $ = (id) => document.getElementById(id);
const runBtn = $("run");
const clearBtn = $("clear");
const log = $("log");
const canvas = $("chart");
const ctx = canvas.getContext("2d");

let latencies = [];
let failures = 0;
let sent = 0;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function fakeRequest({ base, jitter, errorRate }) {
  let latency = base + (Math.random() * 2 - 1) * jitter;
  if (Math.random() < 0.03) latency += 200 + Math.random() * 400;
  latency = Math.max(1, latency);
  const failed = Math.random() < errorRate;
  return { latency, failed };
}

function percentile(arr, p) {
  if (!arr.length) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.floor(sorted.length * p));
  return sorted[idx];
}

function updateStats() {
  $("s-sent").textContent = sent;
  $("s-ok").textContent = sent - failures;
  $("s-fail").textContent = failures;
  if (!latencies.length) return;
  const avg = latencies.reduce((a, b) => a + b, 0) / latencies.length;
  $("s-avg").textContent = `${avg.toFixed(0)} ms`;
  $("s-p50").textContent = `${percentile(latencies, 0.5).toFixed(0)} ms`;
  $("s-p95").textContent = `${percentile(latencies, 0.95).toFixed(0)} ms`;
  $("s-p99").textContent = `${percentile(latencies, 0.99).toFixed(0)} ms`;
}

function drawChart() {
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // grid
  ctx.strokeStyle = "#232735";
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const y = (h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  if (!latencies.length) return;

  const max = Math.max(...latencies, 100);
  const barW = w / latencies.length;

  latencies.forEach((lat, i) => {
    const barH = (lat / max) * (h - 20);
    ctx.fillStyle = lat > max * 0.8 ? "#f87171" : "#4f7cff";
    ctx.fillRect(i * barW, h - barH, Math.max(1, barW - 1), barH);
  });

  // p95 line
  const p95 = percentile(latencies, 0.95);
  const y95 = h - (p95 / max) * (h - 20);
  ctx.strokeStyle = "#fbbf24";
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(0, y95);
  ctx.lineTo(w, y95);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#fbbf24";
  ctx.font = "11px monospace";
  ctx.fillText(`p95 ${p95.toFixed(0)}ms`, 8, y95 - 4);
}

function addLog(i, lat, failed) {
  const li = document.createElement("li");
  li.className = failed ? "fail" : "ok";
  li.innerHTML = `<span>req #${i + 1} ${failed ? "FAIL" : "OK"}</span><span class="lat">${lat.toFixed(1)} ms</span>`;
  log.prepend(li);
  while (log.children.length > 100) log.removeChild(log.lastChild);
}

function reset() {
  latencies = [];
  failures = 0;
  sent = 0;
  log.innerHTML = "";
  updateStats();
  drawChart();
  $("s-avg").textContent = "0 ms";
  $("s-p50").textContent = "0 ms";
  $("s-p95").textContent = "0 ms";
  $("s-p99").textContent = "0 ms";
}

async function run() {
  reset();
  runBtn.disabled = true;

  const count = parseInt($("count").value, 10);
  const base = parseFloat($("base").value);
  const jitter = parseFloat($("jitter").value);
  const errorRate = parseFloat($("error").value) / 100;

  for (let i = 0; i < count; i++) {
    const { latency, failed } = fakeRequest({ base, jitter, errorRate });
    await sleep(latency);
    sent++;
    if (failed) failures++;
    else latencies.push(latency);
    addLog(i, latency, failed);
    updateStats();
    drawChart();
  }

  runBtn.disabled = false;
}

runBtn.addEventListener("click", run);
clearBtn.addEventListener("click", reset);