# Performance Testing Report (Apache JMeter)

This report documents the Week 4 Apache JMeter load testing setup for **TheJUClubHouse**.
Three test plans are provided under [loadtest/](../loadtest/) for **10**, **25**, and **50**
concurrent users.

> **Status:** Test plans and runner script are ready. No live load-test measurements are
> recorded yet because JMeter and a running stack were not available in this environment.
> Run `loadtest/run_jmeter.sh` against your running stack and fill in the tables below.

---

## 1. Test Plans & Scenarios

| File | Concurrent Users | Ramp-Up | Loops / User | Total Requests / User |
| --- | --- | --- | --- | --- |
| [club_directory_10_users.jmx](../loadtest/club_directory_10_users.jmx) | 10 | 10 s | 5 | 30 |
| [club_directory_25_users.jmx](../loadtest/club_directory_25_users.jmx) | 25 | 15 s | 5 | 30 |
| [club_directory_50_users.jmx](../loadtest/club_directory_50_users.jmx) | 50 | 25 s | 5 | 30 |

Each virtual user executes the following sequence per loop (with a 250–750 ms uniform random think time):

1. `GET /api/clubs/` — public club directory browsing
2. `GET /api/clubs/robotics-club/` — individual club profile retrieval
3. `POST /api/auth/login/` — JWT login (extracts `$.access` token via JSON Extractor)
4. `GET /api/auth/me/` — authenticated profile endpoint
5. `GET /api/memberships/my/` — authenticated student memberships
6. `GET /api/clubs/robotics-club/members/` — authenticated approved club roster

---

## 2. How to Run

Start the stack and seed data, then execute the runner script:

```bash
docker compose up -d --build
docker compose exec backend python manage.py migrate
docker compose exec backend python manage.py seed_data

chmod +x loadtest/run_jmeter.sh
HOST=localhost PORT=8000 PROTOCOL=http ./loadtest/run_jmeter.sh
```

Note on auth throttling: `POST /api/auth/login/` defaults to `10/minute` (`THROTTLE_AUTH_LOGIN_RATE`).
For stress/capacity load testing (25–50 concurrent users logging in simultaneously), either:
- expect `429` responses on login as evidence of rate limiting, or
- temporarily raise `THROTTLE_AUTH_LOGIN_RATE` during the baseline throughput benchmark and record both results.

JMeter generates raw JTL logs and HTML dashboard reports under:
- `reports/jmeter/10_users/html/index.html`
- `reports/jmeter/25_users/html/index.html`
- `reports/jmeter/50_users/html/index.html`

---

## 3. Metrics & Target Thresholds

| Metric | Definition | Target (Local / Single Node) |
| --- | --- | --- |
| Average Response Time | Arithmetic mean latency across samples | < 300 ms (public), < 500 ms (auth) |
| Median (p50) | 50th percentile response time | < 200 ms |
| 90th Percentile (p90) | 90% of requests finish within this time | < 500 ms |
| 95th Percentile (p95) | 95% of requests finish within this time | < 800 ms |
| Throughput | Requests served per second (req/s) | Report measured baseline |
| Error % | Percentage of non-2xx responses | 0% (excluding intentional 429 throttle tests) |

---

## 4. Results Summary (Populate After Live Execution)

### 10 Concurrent Users
| Endpoint | Samples | Avg (ms) | Median (ms) | p90 (ms) | p95 (ms) | Throughput (req/s) | Error % |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `GET /api/clubs/` | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ |
| `GET /api/clubs/robotics-club/` | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ |
| `POST /api/auth/login/` | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ |
| `GET /api/auth/me/` | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ |
| `GET /api/memberships/my/` | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ |
| `GET /api/clubs/robotics-club/members/` | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ |

### 25 Concurrent Users
| Endpoint | Samples | Avg (ms) | Median (ms) | p90 (ms) | p95 (ms) | Throughput (req/s) | Error % |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `GET /api/clubs/` | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ |
| `GET /api/clubs/robotics-club/` | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ |
| `POST /api/auth/login/` | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ |
| `GET /api/auth/me/` | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ |
| `GET /api/memberships/my/` | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ |
| `GET /api/clubs/robotics-club/members/` | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ |

### 50 Concurrent Users
| Endpoint | Samples | Avg (ms) | Median (ms) | p90 (ms) | p95 (ms) | Throughput (req/s) | Error % |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `GET /api/clubs/` | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ |
| `GET /api/clubs/robotics-club/` | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ |
| `POST /api/auth/login/` | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ |
| `GET /api/auth/me/` | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ |
| `GET /api/memberships/my/` | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ |
| `GET /api/clubs/robotics-club/members/` | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ | _pending_ |

### Screenshots & Evidence
- Attach JMeter HTML dashboard overview screenshots from `reports/jmeter/{10,25,50}_users/html/index.html` after running locally.
