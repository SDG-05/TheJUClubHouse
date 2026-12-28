# Security Implementation & Testing Report

Documents the Week 4 security controls implemented across the Django REST API and Nginx
reverse proxy, plus reproducible verification commands and evidence placeholders.

---

## 1. Implemented Security Controls

| Control | Implementation Location | Details |
| --- | --- | --- |
| **Authentication Rate Limiting** | [settings.py](../backend/config/settings.py), [accounts/views.py](../backend/accounts/views.py) | DRF `AnonRateThrottle` (`120/min`), `UserRateThrottle` (`240/min`), and `ScopedRateThrottle`: `auth_login` (`10/min`), `auth_register` (`10/min`), `auth_token` (`30/min`). All configurable via env vars. |
| **Security Headers (Django)** | [settings.py](../backend/config/settings.py) | `SecurityMiddleware` with `SECURE_CONTENT_TYPE_NOSNIFF=True`, `X_FRAME_OPTIONS='DENY'`, `SECURE_REFERRER_POLICY='strict-origin-when-cross-origin'`, `SECURE_CROSS_ORIGIN_OPENER_POLICY='same-origin'`. HTTPS cookies/HSTS/redirect enabled when `ENABLE_HTTPS_HEADERS=True`. |
| **Content-Security-Policy (CSP)** | [middleware.py](../backend/config/middleware.py) | `ContentSecurityPolicyMiddleware` applies `default-src 'none'; frame-ancestors 'none'; base-uri 'none';` to API responses and a compatible policy to `/admin/`. |
| **Security Headers (Nginx)** | [nginx.prod.conf](../nginx/nginx.prod.conf), [nginx.spa.conf](../frontend/nginx.spa.conf) | Sets `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Cross-Origin-Opener-Policy`, and `Content-Security-Policy` on SPA responses. |
| **Restricted CORS** | [settings.py](../backend/config/settings.py) | `CORS_ALLOW_ALL_ORIGINS = False` always; restricted to explicit origins in `CORS_ALLOWED_ORIGINS` (`http://localhost:5173,http://127.0.0.1:5173` by default) and `^/api/.*$`. |
| **Role & Ownership Enforcement** | [accounts/permissions.py](../backend/accounts/permissions.py), [clubs/serializers.py](../backend/clubs/serializers.py), [accounts/serializers.py](../backend/accounts/serializers.py) | Registration forces `role='STUDENT'`; managers cannot alter `manager`/`is_published`; object-level ownership enforced on club edits and membership decisions; inactive users cannot log in. |
| **Input Validation & Sanitization** | [clubs/validators.py](../backend/clubs/validators.py), [clubs/serializers.py](../backend/clubs/serializers.py), [accounts/serializers.py](../backend/accounts/serializers.py) | Strips control characters / null bytes and surrounding whitespace from text fields; normalizes emails; rejects blank values after stripping. |
| **URL Validation** | [clubs/validators.py](../backend/clubs/validators.py) | `website` and every entry in `social_links` must use `http://` or `https://` with a valid host, max 500 chars, and no whitespace. Blocks `javascript:`, `data:`, `vbscript:`, and `ftp:` URLs. |
| **Uploaded Image Validation** | [clubs/validators.py](../backend/clubs/validators.py) | Enforces `.jpg/.jpeg/.png/.webp` extensions, `image/jpeg|png|webp` MIME types, max 2 MB size, and Pillow `Image.open().verify()` integrity verification. |
| **Secure ORM Operations** | All Django apps | Zero raw SQL queries (`raw()`, `extra()`, string-interpolated SQL). All filtering uses parameterized Django ORM querysets. |
| **Non-Root Container User** | [backend/Dockerfile.prod](../backend/Dockerfile.prod) | Gunicorn runs as dedicated unprivileged `appuser:appgroup`. |

---

## 2. Automated Verification (Django Tests & Newman)

Automated tests covering these controls live in:
- [backend/accounts/tests.py](../backend/accounts/tests.py) — role escalation guard, duplicate email, JWT verify/refresh, inactive user block, security headers, restricted CORS, and `429` login throttling.
- [backend/clubs/tests.py](../backend/clubs/tests.py) — unpublished visibility, unauthenticated `PATCH` `401`, cross-manager `403`, privilege escalation guard, `javascript:` URL rejection, invalid/corrupt image upload rejection, idempotent `seed_data`.
- [backend/memberships/tests.py](../backend/memberships/tests.py) — full membership state machine, cross-manager `403`, unauthenticated roster `401`, `REJECTED` deletion protection.
- [postman/University-Club-Directory.postman_collection.json](../postman/University-Club-Directory.postman_collection.json) — checks status codes, JSON structure, required fields, response times, security headers, and unsafe URL rejection via Newman.

Run them inside Docker Compose:

```bash
docker compose exec backend python manage.py test --verbosity=2
BASE_URL=http://localhost:8000 ./scripts/run_newman.sh
```

---

## 3. Manual Verification Commands & Evidence Checklist

| Check | Command | Expected Result | Screenshot / Evidence |
| --- | --- | --- | --- |
| Security & CSP Headers | `curl -i http://localhost:8000/api/health/` | `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Cross-Origin-Opener-Policy` | _Capture screenshot after live run_ |
| Restricted CORS (blocked origin) | `curl -i -H "Origin: https://evil.example.com" http://localhost:8000/api/health/` | No `Access-Control-Allow-Origin` header | _Capture screenshot after live run_ |
| Restricted CORS (allowed origin) | `curl -i -H "Origin: http://localhost:5173" http://localhost:8000/api/health/` | `Access-Control-Allow-Origin: http://localhost:5173` | _Capture screenshot after live run_ |
| Login Rate Limiting (429) | Loop 12 `POST /api/auth/login/` requests with wrong password | First 10 return `401`, 11th+ return `429 Too Many Requests` | _Capture screenshot after live run_ |
| Unsafe URL Rejection | `PATCH /api/clubs/robotics-club/` with `{"website":"javascript:alert(1)"}` as manager | `400 Bad Request` with `website` validation error | _Covered in Postman & Django tests_ |
| Invalid Logo Upload | `PATCH /api/clubs/robotics-club/` with `evil.txt` or corrupt `.png` | `400 Bad Request` | _Covered in Django tests_ |
| Role Escalation Blocked | `POST /api/auth/register/` with `"role":"ADMIN"` | `201 Created` with `"role":"STUDENT"` | _Covered in Postman & Django tests_ |
| Ownership Restriction | Manager 1 `PATCH`es Debate Society | `403 Forbidden` | _Covered in Postman & Django tests_ |

> **Note:** Live execution screenshots and Newman HTML report screenshots should be attached once
> the stack is started locally (Django, Newman, and Docker daemon were not run during static setup).
