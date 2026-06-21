import random
import time
import statistics

NUM_REQUESTS = 100
BASE_LATENCY_MS = 50
JITTER_MS = 30
ERROR_RATE = 0.05


def simulate_request(i):
    latency = BASE_LATENCY_MS + random.uniform(-JITTER_MS, JITTER_MS)
    if random.random() < 0.02:
        latency += random.uniform(200, 500)
    time.sleep(latency / 1000)
    failed = random.random() < ERROR_RATE
    return latency, failed


def main():
    latencies = []
    failures = 0
    start = time.time()

    for i in range(NUM_REQUESTS):
        latency, failed = simulate_request(i)
        latencies.append(latency)
        if failed:
            failures += 1
        status = "FAIL" if failed else "OK"
        print(f"req {i+1:>3}: {latency:6.1f} ms  [{status}]")

    total = time.time() - start
    latencies.sort()
    p50 = latencies[len(latencies) // 2]
    p95 = latencies[int(len(latencies) * 0.95)]
    p99 = latencies[int(len(latencies) * 0.99)]

    print("\n--- summary ---")
    print(f"requests:  {NUM_REQUESTS}")
    print(f"failures:  {failures} ({failures / NUM_REQUESTS * 100:.1f}%)")
    print(f"total:     {total:.2f} s")
    print(f"avg:       {statistics.mean(latencies):.1f} ms")
    print(f"min/max:   {min(latencies):.1f} / {max(latencies):.1f} ms")
    print(f"p50/p95/p99: {p50:.1f} / {p95:.1f} / {p99:.1f} ms")


if __name__ == "__main__":
    main()