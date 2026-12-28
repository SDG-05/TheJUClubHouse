# API Specification

Base URL (local Docker / dev): `http://localhost:8000`  
Authentication header for protected routes: `Authorization: Bearer <access_token>`

All endpoints are also exported as a runnable Postman collection in
[University-Club-Directory.postman_collection.json](../postman/University-Club-Directory.postman_collection.json)
with environment [local.postman_environment.json](../postman/local.postman_environment.json).

---

## Summary Table

| Method | Endpoint | Auth / Role | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health/` | Public | Health check |
| `POST` | `/api/auth/register/` | Public | Register a new `STUDENT` account |
| `POST` | `/api/auth/login/` | Public | Authenticate and issue JWT access + refresh tokens |
| `POST` | `/api/auth/token/refresh/` | Public | Exchange refresh token for a new access token |
| `POST` | `/api/auth/token/verify/` | Public | Verify validity of a JWT token |
| `GET` | `/api/auth/me/` | Authenticated | Retrieve current user profile |
| `GET` | `/api/users/` | `ADMIN` | List all users |
| `PUT/PATCH` | `/api/users/<id>/` | `ADMIN` | Update a user's `role` |
| `GET` | `/api/clubs/` | Public | List clubs (`?search=`, `?category=`; visibility filtered by role) |
| `POST` | `/api/clubs/` | `ADMIN` | Create a new club |
| `GET` | `/api/clubs/<slug>/` | Public | Retrieve club details by `slug` (visibility filtered by role) |
| `PUT/PATCH` | `/api/clubs/<slug>/` | Assigned `CLUB_MANAGER` or `ADMIN` | Update club (`manager`/`is_published` restricted to `ADMIN`) |
| `DELETE` | `/api/clubs/<slug>/` | `ADMIN` | Delete a club |
| `POST` | `/api/clubs/<slug>/join/` | `STUDENT` | Apply to join a club (or reapply after `REJECTED`) |
| `GET` | `/api/clubs/<slug>/members/` | Authenticated | List `APPROVED` members of a club |
| `GET` | `/api/memberships/my/` | `STUDENT` | List authenticated student's memberships |
| `DELETE` | `/api/memberships/<id>/` | `STUDENT` (owner) | Withdraw `PENDING` application or leave `APPROVED` club |
| `GET` | `/api/manager/membership-requests/` | `CLUB_MANAGER` / `ADMIN` | List membership requests (`?status=`; scoped to owned clubs for managers) |
| `PUT/PATCH` | `/api/manager/membership-requests/<id>/` | Assigned `CLUB_MANAGER` or `ADMIN` | Approve or reject a membership application |

---

## Detailed Endpoints

### Health

#### `GET /api/health/`
- **200 OK**
```json
{ "status": "ok" }
```

---

### Authentication & Users

#### `POST /api/auth/register/`
Forces `role` to `"STUDENT"` even if the client submits `"role": "ADMIN"`. Validates password strength via Django password validators and checks unique `email`.
- **Request**
```json
{
  "name": "Farhan Rahman",
  "email": "farhan@university.edu",
  "password": "StrongPassword123!"
}
```
- **201 Created**
```json
{
  "id": 6,
  "name": "Farhan Rahman",
  "email": "farhan@university.edu",
  "role": "STUDENT",
  "created_at": "2026-11-01T12:00:00Z"
}
```
- **400 Bad Request** (duplicate email / weak password / missing fields)

#### `POST /api/auth/login/`
Checks credentials and `user.is_active`.
- **Request**
```json
{
  "email": "student1@university.edu",
  "password": "Pass1234!"
}
```
- **200 OK**
```json
{
  "access": "<jwt-access-token>",
  "refresh": "<jwt-refresh-token>",
  "user": {
    "id": 4,
    "name": "Student One",
    "email": "student1@university.edu",
    "role": "STUDENT",
    "created_at": "2026-11-01T09:00:00Z"
  }
}
```
- **400 Bad Request** (missing/non-string email or password)
- **401 Unauthorized** (`{"detail": "Invalid credentials"}`)

#### `POST /api/auth/token/refresh/`
- **Request**: `{ "refresh": "<jwt-refresh-token>" }`
- **200 OK**: `{ "access": "<new-jwt-access-token>" }`
- **401 Unauthorized**: invalid or expired refresh token

#### `POST /api/auth/token/verify/`
- **Request**: `{ "token": "<jwt-access-or-refresh-token>" }`
- **200 OK**: `{}`
- **401 Unauthorized**: `{ "detail": "Token is invalid or expired", "code": "token_not_valid" }`

#### `GET /api/auth/me/`
- **200 OK**: Returns `UserSerializer` object for the authenticated user.
- **401 Unauthorized**: Missing or invalid bearer token.

#### `GET /api/users/` and `PATCH /api/users/<id>/` (`ADMIN` only)
- `PATCH` request: `{ "role": "CLUB_MANAGER" }` (valid roles: `STUDENT`, `CLUB_MANAGER`, `ADMIN`).
- **403 Forbidden** for non-admin users.

---

### Clubs

Valid `category` values: `TECHNOLOGY`, `ACADEMIC`, `ARTS`, `SPORTS`, `COMMUNITY`.

Visibility rules on list & retrieve:
- Anonymous & `STUDENT`: `is_published=True` only.
- `CLUB_MANAGER`: published clubs plus unpublished clubs they manage.
- `ADMIN`: all clubs.

#### `GET /api/clubs/`
Query parameters:
- `?search=<text>` — case-insensitive substring match against `name` or `description`.
- `?category=<CATEGORY>` — case-insensitive exact match against `category`.

- **200 OK**
```json
[
  {
    "id": 1,
    "name": "Robotics Club",
    "slug": "robotics-club",
    "description": "Designing autonomous rovers, drones, and embedded systems...",
    "category": "TECHNOLOGY",
    "logo": null,
    "contact_email": "robotics@university.edu",
    "website": "https://robotics.university.edu",
    "social_links": {
      "facebook": "https://facebook.com/unirobotics",
      "github": "https://github.com/unirobotics"
    },
    "manager": 2,
    "manager_details": {
      "id": 2,
      "name": "Robotics Manager",
      "email": "manager.robotics@university.edu"
    },
    "member_count": 1,
    "is_published": true,
    "created_at": "2026-11-01T09:00:00Z",
    "updated_at": "2026-11-01T09:00:00Z"
  }
]
```

#### `GET /api/clubs/<slug>/`
Returns a single club object (or **404 Not Found** if missing or hidden by visibility rules).

#### `POST /api/clubs/` (`ADMIN` only)
Accepts JSON or `multipart/form-data` (for `logo` image upload). `slug` is auto-generated from `name`.
- **201 Created**: Returns created club object.
- **401 / 403**: Unauthenticated or non-admin.

#### `PATCH /api/clubs/<slug>/` (Assigned `CLUB_MANAGER` or `ADMIN`)
Accepts JSON or `multipart/form-data` (`social_links` may be passed as a JSON object or JSON string).
For `CLUB_MANAGER`, `manager` and `is_published` are ignored server-side to prevent privilege escalation.
- **200 OK**: Returns updated club object.
- **401 Unauthorized**: Unauthenticated.
- **403 Forbidden**: Student or manager not assigned to this club.

#### `DELETE /api/clubs/<slug>/` (`ADMIN` only)
- **204 No Content**
- **401 / 403**: Unauthenticated or non-admin.

---

### Memberships

Valid `status` values: `PENDING`, `APPROVED`, `REJECTED`.

#### `POST /api/clubs/<slug>/join/` (`STUDENT` only)
- No existing record → creates `PENDING` membership (**201 Created**).
- Existing `PENDING` or `APPROVED` → rejects duplicate (**400 Bad Request**).
- Existing `REJECTED` → resets status to `PENDING` and updates `applied_at` (**200 OK**).
- **403 Forbidden**: Non-student role.

#### `GET /api/clubs/<slug>/members/` (Authenticated)
Returns `Membership` records where `status='APPROVED'` for the given club slug.

#### `GET /api/memberships/my/` (`STUDENT` only)
Returns all `Membership` records owned by the authenticated student, with nested `student_details` and `club_details`.

#### `DELETE /api/memberships/<id>/` (`STUDENT` owner only)
Deletes the student's `PENDING` application (withdraw) or `APPROVED` membership (leave).
`REJECTED` records are preserved for status history and reapplication.
- **204 No Content**
- **404 Not Found**: Record doesn't exist, belongs to another student, or is `REJECTED`.

#### `GET /api/manager/membership-requests/` (`CLUB_MANAGER` or `ADMIN`)
Query parameter: `?status=PENDING|APPROVED|REJECTED`.
- `ADMIN`: all requests.
- `CLUB_MANAGER`: only requests for clubs where `club.manager == request.user`.

#### `PATCH /api/manager/membership-requests/<id>/` (Assigned `CLUB_MANAGER` or `ADMIN`)
- **Request**: `{ "status": "APPROVED" }` or `{ "status": "REJECTED" }`
- **200 OK**: Returns updated `MembershipSerializer` object.
- **403 Forbidden**: Manager is not assigned to the membership's club, or user is a student.
