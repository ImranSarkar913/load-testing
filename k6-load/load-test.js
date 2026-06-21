import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';

const listLatency = new Trend('list_latency', true);
const detailLatency = new Trend('detail_latency', true);

export const options = {
  stages: [
    { duration: '5s', target: 5 },   // ramp up to 20 VUs
    { duration: '10s', target: 10 },    // ramp up to 50 VUs
    { duration: '5s', target: 0 },    // ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],  // 95% of requests under 500ms
    http_req_failed: ['rate<0.01'],    // less than 1% failures
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export default function () {
  const listRes = http.get(`${BASE_URL}/mcqs`);
  listLatency.add(listRes.timings.duration);
  check(listRes, {
    'GET /mcqs status is 200': (r) => r.status === 200,
    'GET /mcqs returns array': (r) => Array.isArray(r.json()),
  });

  const id = Math.floor(Math.random() * 5) + 1;
  const oneRes = http.get(`${BASE_URL}/mcqs/${id}`);
  detailLatency.add(oneRes.timings.duration);
  check(oneRes, {
    'GET /mcqs/:id status is 200': (r) => r.status === 200,
    'GET /mcqs/:id returns matching id': (r) => r.json('id') === id,
  });

  sleep(1);
}

export function handleSummary(data) {
  return {
    'summary.json': JSON.stringify(data, null, 2),
    stdout: '\nSummary written to summary.json\n',
  };
}