# Final Project Documentation — TheJUClubHouse

Consolidates all project documentation and artifacts from Weeks 1–5 (excluding live server
provisioning, DNS, Certbot/HTTPS renewal, and remote SSH CD deployment).

---

## 1. Documentation Index

| Deliverable | Document / Path |
| --- | --- |
| 5-Week Plan | [5week_plan.md](5week_plan.md) |
| Three-Tier Architecture, ER Diagram & MVC Mapping | [architecture_and_er_diagram.md](architecture_and_er_diagram.md) |
| UI Wireframes (All 7 Screens) | [ui_wireframes.md](ui_wireframes.md) |
| REST API Specification | [api_specification.md](api_specification.md) |
| Frontend Integration & Mock-to-Live Guide | [frontend_integration_guide.md](frontend_integration_guide.md) |
| Performance Testing Report (JMeter) | [performance_report.md](performance_report.md) |
| Security Implementation & Testing Report | [security_report.md](security_report.md) |

---

## 2. Automation & Configuration Artifacts

| Artifact | Path | Purpose |
| --- | --- | --- |
| Local Docker Compose | [docker-compose.yml](../docker-compose.yml) | Postgres 16 + Django dev server + Vite dev server with health checks & persistent volumes |
| Production Docker Compose | [docker-compose.prod.yml](../docker-compose.prod.yml) | Postgres 16 + Django via Gunicorn (non-root) + Nginx reverse proxy serving React SPA |
| Production Env Template | [.env.prod.example](../.env.prod.example) | Environment variables template for production Compose |
| Backend Production Image | [backend/Dockerfile.prod](../backend/Dockerfile.prod), [entrypoint.prod.sh](../backend/entrypoint.prod.sh) | Gunicorn container running migrations & `collectstatic` as `appuser` |
| Frontend Production Image | [frontend/Dockerfile.prod](../frontend/Dockerfile.prod) | Multi-stage Node 20 build → Nginx 1.27 |
| Production Reverse Proxy Config | [nginx/nginx.prod.conf](../nginx/nginx.prod.conf) | SPA fallback, `/api/` & `/admin/` proxy to Gunicorn, `/static/` & `/media/` aliases, security headers |
| GitHub Actions CI Pipeline | [.github/workflows/ci.yml](../.github/workflows/ci.yml) | Frontend lint/build, local Docker Compose startup, migrations, seed, Django checks/tests, Newman HTML/JSON artifacts |
| Postman Collection & Env | [University-Club-Directory.postman_collection.json](../postman/University-Club-Directory.postman_collection.json), [local.postman_environment.json](../postman/local.postman_environment.json) | 39 API requests with JS assertions (status, structure, fields, response time, security headers) |
| Newman CLI Runner | [scripts/run_newman.sh](../scripts/run_newman.sh) | Runs collection and writes HTML + JSON reports to `reports/newman/` |
| JMeter Load Test Plans | [loadtest/](../loadtest/) | 10, 25, and 50 concurrent user `.jmx` plans + `run_jmeter.sh` dashboard runner |

---

## 3. Running Production Compose Locally (Pre-Deployment Smoke Test)

```bash
cp .env.prod.example .env.prod
# Edit .env.prod with strong SECRET_KEY and POSTGRES_PASSWORD
docker compose -f docker-compose.prod.yml --env-file .env.prod up --build -d
docker compose -f docker-compose.prod.yml --env-file .env.prod exec backend python manage.py seed_data
```

Open `http://localhost` to verify Nginx serves the React SPA, proxies `/api/` to Gunicorn,
and serves `/static/` and `/media/` from shared volumes.

---

## 4. Deferred Live Deployment Tasks (Excluded by Request)

The following Week 5 items require a live server/domain and are intentionally deferred:
1. Provisioning a Linux VPS (non-root user, SSH keys, firewall rules, Docker install).
2. Domain registration and DNS A/AAAA records pointing to the server IP.
3. Let's Encrypt / Certbot TLS certificates, HTTP→HTTPS redirection, and renewal verification.
4. GitHub Actions CD step publishing to GHCR and SSH-ing into the live server.
5. Live production E2E testing and live screenshots against the public HTTPS domain.
