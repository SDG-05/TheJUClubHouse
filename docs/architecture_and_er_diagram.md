# System Architecture, ER Diagram & MVC Mapping

This document covers the Week 1 three-tier system architecture and database ER diagram, plus
the Week 2 Django REST Framework (DRF) relationship to the MVC architectural pattern.

---

## 1. Three-Tier System Architecture

```mermaid
flowchart LR
    Browser["Browser / User<br/>(Student, Club Manager, Admin)"]

    subgraph Presentation["Presentation Tier"]
        FE["React 18 + Vite SPA<br/>Tailwind CSS · React Router · Axios<br/>Dev: :5173 | Prod: Nginx :80"]
    end

    subgraph Application["Application Tier"]
        API["Django 5 + DRF API<br/>Simple JWT · CORS · RBAC Permissions<br/>Apps: accounts, clubs, memberships<br/>:8000 (/api/*, /media/*)"]
    end

    subgraph Data["Data Tier"]
        DB["PostgreSQL 16<br/>(Docker volume: postgres_data)<br/>SQLite fallback outside Docker"]
        MEDIA["Media & Static Volumes<br/>(media_volume, static_volume)"]
    end

    Browser -->|HTTP / HTTPS| FE
    FE -->|REST JSON + Bearer JWT| API
    API -->|Django ORM| DB
    API -->|FileField / collectstatic| MEDIA
```

### Tier Responsibilities

| Tier | Technology | Responsibilities |
| --- | --- | --- |
| **Presentation** | React 18, Vite 5, Tailwind CSS 3, React Router 6, Axios | Public pages (Home, Directory, Club Profile), Auth screens, role-gated dashboards, JWT storage and auto-refresh interceptor, responsive layout. |
| **Application** | Django 5, Django REST Framework, Simple JWT, `django-cors-headers`, Pillow | Authentication & JWT issue/verify/refresh, role-based access control & club ownership checks, input validation, Club CRUD with search/filter, membership workflow state transitions. |
| **Data** | PostgreSQL 16 (production & Docker Compose); SQLite (local fallback) | Persistent storage for users, clubs, and memberships; unique constraints (`email`, `slug`, `(student, club)`); media file storage for club logos. |

---

## 2. Database ER Diagram

Matches the implemented Django models in `backend/accounts/models.py`, `backend/clubs/models.py`,
and `backend/memberships/models.py`.

```mermaid
erDiagram
    USER {
        bigint id PK
        varchar(150) name
        varchar(254) email UK "USERNAME_FIELD"
        varchar(128) password "PBKDF2 hashed"
        varchar(20) role "STUDENT | CLUB_MANAGER | ADMIN"
        boolean is_active "default true"
        boolean is_staff "default false"
        boolean is_superuser "default false"
        datetime last_login "nullable"
        datetime created_at
    }

    CLUB {
        bigint id PK
        varchar(150) name UK
        varchar(160) slug UK "auto-slugified from name"
        text description
        varchar(50) category "TECHNOLOGY | ACADEMIC | ARTS | SPORTS | COMMUNITY"
        varchar logo "ImageField -> club_logos/, nullable"
        varchar(254) contact_email
        varchar(200) website "blank allowed"
        jsonb social_links "default {}"
        bigint manager_id FK "nullable, SET_NULL -> USER.id"
        boolean is_published "default true"
        datetime created_at
        datetime updated_at
    }

    MEMBERSHIP {
        bigint id PK
        bigint student_id FK "CASCADE -> USER.id"
        bigint club_id FK "CASCADE -> CLUB.id"
        varchar(20) status "PENDING | APPROVED | REJECTED"
        datetime applied_at
        datetime updated_at
    }

    USER ||--o{ CLUB : "manages (0..*)"
    USER ||--o{ MEMBERSHIP : "applies / joins (0..*)"
    CLUB ||--o{ MEMBERSHIP : "receives (0..*)"
```

### Key Integrity Rules

- `USER.email` is unique and serves as the login identifier (`AUTH_USER_MODEL = "accounts.User"`).
- `CLUB.manager_id` uses `ON DELETE SET NULL` so deleting a manager does not delete the club.
- `MEMBERSHIP` enforces `UniqueConstraint(fields=["student", "club"], name="unique_student_club_membership")`.
- Reapplication after `REJECTED` updates the existing row back to `PENDING` rather than inserting a duplicate row.

---

## 3. Django DRF Backend Architecture & Relationship to MVC

Django traditionally follows **MVT (Model–View–Template)**. Because this project uses Django REST Framework to serve JSON to a React SPA instead of server-rendered HTML templates, the layers map cleanly onto **MVC** as follows:

| Classic MVC Layer | DRF Layer in This Repo | Repository Examples | Responsibility |
| --- | --- | --- | --- |
| **Model** | Models & Managers | `accounts/models.py`, `accounts/managers.py`, `clubs/models.py`, `memberships/models.py` | Database schema, ORM queries, constraints, slug generation, password hashing. |
| **View** *(JSON representation)* | Serializers | `accounts/serializers.py`, `clubs/serializers.py`, `memberships/serializers.py` | Converts model instances to JSON responses and validates/deserializes incoming JSON or multipart payloads (e.g., `RegisterSerializer` forces `role='STUDENT'`, `ClubSerializer.update` strips `manager`/`is_published` for non-admins). |
| **Controller** | ViewSets, APIViews & URLs | `config/urls.py`, `*/urls.py`, `*/views.py` | Routes HTTP requests to handlers, orchestrates queryset filtering (`?search=`, `?category=`, `?status=`), state transitions, and HTTP status codes. |
| **Access Policy** *(Cross-cutting Controller guard)* | Permissions | `accounts/permissions.py` | Enforces authentication, role checks (`IsAdminRole`, `IsClubManagerOrAdmin`, `IsStudentRole`), and object-level club ownership (`IsAssignedClubManagerOrAdmin`). |

### Request Lifecycle

```mermaid
flowchart LR
    REQ["HTTP Request<br/>(Authorization: Bearer JWT)"]
    URL["URL Router<br/>config/urls.py -> app/urls.py"]
    AUTH["Simple JWT Auth<br/>JWTAuthentication"]
    PERM["Permission Check<br/>has_permission / has_object_permission"]
    VIEW["ViewSet / APIView<br/>business logic & queryset"]
    SER["Serializer<br/>validation & JSON output"]
    MODEL["Django Model / ORM<br/>PostgreSQL"]
    RESP["HTTP JSON Response"]

    REQ --> URL --> AUTH --> PERM --> VIEW --> SER --> MODEL
    MODEL --> SER --> RESP
```

### App Separation

- **`accounts/`** — Custom `User` model, registration, JWT login/refresh/verify/me, admin user listing & role updates, shared RBAC permission classes.
- **`clubs/`** — `Club` model, slug-based CRUD `ClubViewSet`, visibility/search/category filtering, deterministic `seed_data` management command.
- **`memberships/`** — `Membership` model, apply/reapply (`join_club`), student history (`MyMembershipsView`), withdraw/leave (`LeaveMembershipView`), approved roster (`ClubMembersView`), manager queue and approve/reject endpoints.
