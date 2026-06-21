# Load Testing Projects

This repository contains two related load-testing experiments:

- `k6-load/` — a Node.js-based load test using `k6` plus a sample Express service.
- `latency/` — a simple latency simulation demo with a static web page and Python script.

---

## Project Structure

### `k6-load/`

Contents:

- `server.js` — Express server exposing a sample MCQ API.
- `load-test.js` — `k6` load test script.
- `package.json` — Node.js package metadata and dependencies.
- `result.json`, `summary.json`, `report.html` — generated load test output files.
- `mcqs.json` — sample API data.
- `extract-latencies.ps1` — PowerShell helper to parse and extract latency metrics.

### `latency/`

Contents:

- `app.js` — simple web app backend.
- `index.html` — frontend page for manual latency experiments.
- `style.css` — styling for the web page.
- `sim.py` — Python script that simulates request latency and computes statistics.

---

## Getting Started

### `k6-load/`

1. Install Node.js and npm.
2. Open `k6-load/` and install dependencies:

```bash
cd k6-load
npm install
```

3. Start the Express server:

```bash
npm start
```

4. Run the `k6` script (requires `k6` installed separately):

```bash
k6 run load-test.js
```

5. View generated reports:

- `summary.json`
- `report.html`

### `latency/`

1. Install Python 3.
2. Run the latency simulation:

```bash
cd latency
python sim.py
```

3. Optionally open `index.html` in a browser for the static demo.

---

## Notes

- `package-lock.json` is intentionally ignored in this repository to reduce noise from environment-specific lock files.
- The repository is designed for experimentation and demonstration of basic load-testing and latency modeling.

## Recommended Improvements

- Add a `README` inside each subfolder for project-specific instructions.
- Add automated `k6` reporting and CI integration.
- Add installation instructions or a script for preparing Python virtual environments.
