# TheJUClubHouse — University Club Directory & Membership Platform

A full-stack monorepo for the Jahangirnagar University club directory and membership platform
using **React + Vite + Tailwind CSS**, **Django REST Framework + Simple JWT**, and **PostgreSQL**.

## Monorepo layout

| Directory | Purpose |
| --- | --- |
| `backend/` | Django 5 + DRF API server (`accounts`, `clubs`, `memberships`). |
| `frontend/` | Vite + React 18 + Tailwind CSS single-page application. |
| `postman/` | Runnable Postman collection and local environment for testing the API. |
| `docs/` | 5-week plan, system architecture, ER diagram, MVC mapping, UI wireframes, API spec, and integration guide. |

## Documentation

- [5-Week Project Plan](docs/5week_plan.md)
- [System Architecture, ER Diagram & MVC Mapping](docs/architecture_and_er_diagram.md)
- [UI Wireframes](docs/ui_wireframes.md)
- [API Specification](docs/api_specification.md)
- [Frontend Integration & Mock-to-Live Guide](docs/frontend_integration_guide.md)
- [Performance Testing Report (JMeter)](docs/performance_report.md)
- [Security Implementation & Testing Report](docs/security_report.md)
- [Final Project Documentation](docs/final_project_documentation.md)

## Branching model

- `main` — stable, deployable code.
- `develop` — integration branch for completed feature work.
- `feature/*` — short-lived branches per phase or task (e.g. `feature/frontend-setup-and-docs`).

## Getting started with Docker Compose (recommended)

```bash
cp .env.example .env
docker compose up --build
```

Services:
- Frontend (Vite): `http://localhost:5173` (`VITE_USE_MOCK=false`)
- Backend (Django API): `http://localhost:8000/api/` (health check: `GET /api/health/`)
- Database: PostgreSQL 16 with persistent volume `postgres_data`

Run migrations and seed deterministic sample data (users, clubs, and memberships):

```bash
docker compose exec backend python manage.py migrate
docker compose exec backend python manage.py seed_data
```

## Getting started locally (without Docker)

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data
python manage.py runserver 0.0.0.0:8000
```

### Frontend

```bash
cd frontend
cp .env.example .env   # set VITE_USE_MOCK=false to talk to Django
npm install
npm run dev
```

## Postman collection

Import both files from `postman/` into Postman:
- `postman/University-Club-Directory.postman_collection.json`
- `postman/local.postman_environment.json`

To regenerate the collection after editing `backend/generate_postman.py`:

```bash
python3 backend/generate_postman.py
```

## Seeded evaluation accounts

All seeded accounts share the password **`Pass1234!`**:

- `admin@university.edu` (`ADMIN`)
- `manager.robotics@university.edu` (`CLUB_MANAGER` — Robotics Club & Photography Club)
- `manager.debate@university.edu` (`CLUB_MANAGER` — Debate Society)
- `student1@university.edu` (`STUDENT` — Approved in Robotics, Pending in Debate)
- `student2@university.edu` (`STUDENT` — Pending in Robotics)
