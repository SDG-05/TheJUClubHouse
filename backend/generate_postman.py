"""Generates the comprehensive Weeks 2-3 Postman collection for TheJUClubHouse."""

import json
from pathlib import Path


def make_url(path: str, query: list[dict] | None = None) -> dict:
    clean = path.lstrip("/")
    parts = [segment for segment in clean.split("/") if segment != ""]
    if clean.endswith("/"):
        parts.append("")
    raw = f"{{{{base_url}}}}/{clean}"
    if query:
        qs = "&".join(f"{q['key']}={q['value']}" for q in query)
        raw = f"{raw}?{qs}"
    url_obj = {
        "raw": raw,
        "host": ["{{base_url}}"],
        "path": parts,
    }
    if query:
        url_obj["query"] = query
    return url_obj


def bearer(token_var: str) -> dict:
    return {
        "type": "bearer",
        "bearer": [{"key": "token", "value": f"{{{{{token_var}}}}}", "type": "string"}],
    }


def json_body(payload: dict) -> dict:
    return {
        "mode": "raw",
        "raw": json.dumps(payload, indent=2),
        "options": {"raw": {"language": "json"}},
    }


def json_headers() -> list[dict]:
    return [{"key": "Content-Type", "value": "application/json"}]


def sample_response(name: str, status_text: str, code: int, body: dict | list | None = None) -> dict:
    return {
        "name": name,
        "status": status_text,
        "code": code,
        "_postman_previewlanguage": "json" if body is not None else "text",
        "header": [{"key": "Content-Type", "value": "application/json"}] if body is not None else [],
        "body": json.dumps(body, indent=2) if body is not None else "",
    }


def test_event(lines: list[str]) -> list[dict]:
    return [{"listen": "test", "script": {"type": "text/javascript", "exec": lines}}]


def req_item(
    name: str,
    method: str,
    path: str,
    *,
    auth_var: str | None = None,
    raw_token: str | None = None,
    body: dict | None = None,
    query: list[dict] | None = None,
    tests: list[str] | None = None,
    description: str = "",
    responses: list[dict] | None = None,
    max_ms: int = 2000,
    expect_json: bool = True,
) -> dict:
    request: dict = {
        "method": method,
        "header": json_headers() if body is not None else [],
        "url": make_url(path, query),
    }
    if auth_var:
        request["auth"] = bearer(auth_var)
    elif raw_token is not None:
        request["auth"] = {
            "type": "bearer",
            "bearer": [{"key": "token", "value": raw_token, "type": "string"}],
        }
    if body is not None:
        request["body"] = json_body(body)
    if description:
        request["description"] = description

    auto_tests = [
        f"pm.test('Response time is below {max_ms}ms', () => pm.expect(pm.response.responseTime).to.be.below({max_ms}));",
    ]
    if expect_json and method != "DELETE":
        auto_tests.append(
            "pm.test('Response is JSON', () => pm.expect(pm.response.headers.get('Content-Type') || '').to.include('application/json'));"
        )

    item: dict = {"name": name, "request": request}
    combined_tests = auto_tests + (tests or [])
    item["event"] = test_event(combined_tests)
    if responses:
        item["response"] = responses
    return item


collection = {
    "info": {
        "name": "TheJUClubHouse — University Club Directory API",
        "description": (
            "Covers Weeks 2–3 API endpoints: health check, student registration, JWT login / refresh / verify / me, "
            "admin user governance, Club CRUD with search & category filtering, RBAC & club ownership enforcement, "
            "and full membership application / approval / rejection / reapplication / withdrawal / leave workflows."
        ),
        "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
    },
    "item": [
        {
            "name": "0. Health",
            "item": [
                req_item(
                    "Health Check",
                    "GET",
                    "api/health/",
                    description="Verifies that the Django REST API is running.",
                    tests=[
                        "pm.test('Status is 200', () => pm.response.to.have.status(200));",
                        "pm.test('Health status ok', () => pm.expect(pm.response.json().status).to.eql('ok'));",
                        "pm.test('Security headers present', () => {",
                        "  pm.expect(pm.response.headers.get('Content-Security-Policy')).to.be.a('string');",
                        "  pm.expect(pm.response.headers.get('X-Content-Type-Options')).to.eql('nosniff');",
                        "  pm.expect(pm.response.headers.get('X-Frame-Options')).to.eql('DENY');",
                        "  pm.expect(pm.response.headers.get('Referrer-Policy')).to.eql('strict-origin-when-cross-origin');",
                        "});",
                    ],
                    responses=[sample_response("OK", "OK", 200, {"status": "ok"})],
                ),
            ],
        },
        {
            "name": "1. Auth & JWT",
            "item": [
                req_item(
                    "Register Student (ignores privileged role)",
                    "POST",
                    "api/auth/register/",
                    body={
                        "name": "Postman Test Student",
                        "email": "{{test_student_email}}",
                        "password": "StrongPassword123!",
                        "role": "ADMIN",
                    },
                    description="Validates registration, password rules, and ensures role is always forced to STUDENT even if ADMIN is sent.",
                    tests=[
                        "pm.test('Status is 201', () => pm.response.to.have.status(201));",
                        "pm.test('Role forced to STUDENT', () => pm.expect(pm.response.json().role).to.eql('STUDENT'));",
                    ],
                    responses=[
                        sample_response(
                            "Created",
                            "Created",
                            201,
                            {
                                "id": 6,
                                "name": "Postman Test Student",
                                "email": "postman.student@university.edu",
                                "role": "STUDENT",
                                "created_at": "2026-11-01T12:00:00Z",
                            },
                        )
                    ],
                ),
                req_item(
                    "Register Duplicate Email (Expect 400)",
                    "POST",
                    "api/auth/register/",
                    body={
                        "name": "Duplicate User",
                        "email": "student1@university.edu",
                        "password": "StrongPassword123!",
                    },
                    tests=[
                        "pm.test('Status is 400', () => pm.response.to.have.status(400));",
                    ],
                    responses=[
                        sample_response(
                            "Bad Request",
                            "Bad Request",
                            400,
                            {"email": ["User with this email already exists."]},
                        )
                    ],
                ),
                req_item(
                    "Login (Student One)",
                    "POST",
                    "api/auth/login/",
                    body={"email": "student1@university.edu", "password": "Pass1234!"},
                    tests=[
                        "pm.test('Status is 200', () => pm.response.to.have.status(200));",
                        "const data = pm.response.json();",
                        "pm.environment.set('student_token', data.access);",
                        "pm.environment.set('student_refresh', data.refresh);",
                        "pm.test('Tokens returned', () => { pm.expect(data.access).to.be.a('string'); pm.expect(data.refresh).to.be.a('string'); });",
                    ],
                    responses=[
                        sample_response(
                            "OK",
                            "OK",
                            200,
                            {
                                "access": "<jwt-access-token>",
                                "refresh": "<jwt-refresh-token>",
                                "user": {
                                    "id": 4,
                                    "name": "Student One",
                                    "email": "student1@university.edu",
                                    "role": "STUDENT",
                                    "created_at": "2026-11-01T09:00:00Z",
                                },
                            },
                        )
                    ],
                ),
                req_item(
                    "Login (Robotics Manager)",
                    "POST",
                    "api/auth/login/",
                    body={"email": "manager.robotics@university.edu", "password": "Pass1234!"},
                    tests=[
                        "pm.test('Status is 200', () => pm.response.to.have.status(200));",
                        "pm.environment.set('manager_token', pm.response.json().access);",
                    ],
                ),
                req_item(
                    "Login (Debate Manager)",
                    "POST",
                    "api/auth/login/",
                    body={"email": "manager.debate@university.edu", "password": "Pass1234!"},
                    tests=[
                        "pm.test('Status is 200', () => pm.response.to.have.status(200));",
                        "pm.environment.set('debate_manager_token', pm.response.json().access);",
                    ],
                ),
                req_item(
                    "Login (Admin)",
                    "POST",
                    "api/auth/login/",
                    body={"email": "admin@university.edu", "password": "Pass1234!"},
                    tests=[
                        "pm.test('Status is 200', () => pm.response.to.have.status(200));",
                        "pm.environment.set('admin_token', pm.response.json().access);",
                    ],
                ),
                req_item(
                    "Login Invalid Credentials (Expect 401)",
                    "POST",
                    "api/auth/login/",
                    body={"email": "student1@university.edu", "password": "WrongPassword!"},
                    tests=[
                        "pm.test('Status is 401', () => pm.response.to.have.status(401));",
                    ],
                    responses=[
                        sample_response("Unauthorized", "Unauthorized", 401, {"detail": "Invalid credentials"})
                    ],
                ),
                req_item(
                    "Verify JWT Access Token",
                    "POST",
                    "api/auth/token/verify/",
                    body={"token": "{{student_token}}"},
                    tests=[
                        "pm.test('Status is 200', () => pm.response.to.have.status(200));",
                    ],
                    responses=[sample_response("OK", "OK", 200, {})],
                ),
                req_item(
                    "Verify Invalid JWT Token (Expect 401)",
                    "POST",
                    "api/auth/token/verify/",
                    body={"token": "not-a-valid-jwt-token"},
                    tests=[
                        "pm.test('Status is 401', () => pm.response.to.have.status(401));",
                    ],
                    responses=[
                        sample_response(
                            "Unauthorized",
                            "Unauthorized",
                            401,
                            {"detail": "Token is invalid or expired", "code": "token_not_valid"},
                        )
                    ],
                ),
                req_item(
                    "Refresh JWT Access Token",
                    "POST",
                    "api/auth/token/refresh/",
                    body={"refresh": "{{student_refresh}}"},
                    tests=[
                        "pm.test('Status is 200', () => pm.response.to.have.status(200));",
                        "pm.environment.set('student_token', pm.response.json().access);",
                    ],
                    responses=[sample_response("OK", "OK", 200, {"access": "<new-jwt-access-token>"})],
                ),
                req_item(
                    "Get Authenticated Profile (/auth/me/)",
                    "GET",
                    "api/auth/me/",
                    auth_var="student_token",
                    tests=[
                        "pm.test('Status is 200', () => pm.response.to.have.status(200));",
                        "pm.test('Role is STUDENT', () => pm.expect(pm.response.json().role).to.eql('STUDENT'));",
                    ],
                ),
                req_item(
                    "Get Profile with Invalid Token (Expect 401)",
                    "GET",
                    "api/auth/me/",
                    raw_token="invalid.jwt.token",
                    tests=[
                        "pm.test('Status is 401', () => pm.response.to.have.status(401));",
                    ],
                ),
                req_item(
                    "List Users as Admin",
                    "GET",
                    "api/users/",
                    auth_var="admin_token",
                    tests=[
                        "pm.test('Status is 200', () => pm.response.to.have.status(200));",
                    ],
                ),
                req_item(
                    "List Users as Student (Expect 403)",
                    "GET",
                    "api/users/",
                    auth_var="student_token",
                    tests=[
                        "pm.test('Status is 403', () => pm.response.to.have.status(403));",
                    ],
                ),
            ],
        },
        {
            "name": "2. Clubs CRUD & Filters",
            "item": [
                req_item(
                    "List Published Clubs",
                    "GET",
                    "api/clubs/",
                    tests=[
                        "pm.test('Status is 200', () => pm.response.to.have.status(200));",
                        "pm.test('Returns array', () => pm.expect(pm.response.json()).to.be.an('array'));",
                    ],
                    responses=[
                        sample_response(
                            "OK",
                            "OK",
                            200,
                            [
                                {
                                    "id": 1,
                                    "name": "Robotics Club",
                                    "slug": "robotics-club",
                                    "description": "Designing autonomous rovers, drones, and embedded systems...",
                                    "category": "TECHNOLOGY",
                                    "logo": None,
                                    "contact_email": "robotics@university.edu",
                                    "website": "https://robotics.university.edu",
                                    "social_links": {"facebook": "https://facebook.com/unirobotics"},
                                    "manager": 2,
                                    "manager_details": {
                                        "id": 2,
                                        "name": "Robotics Manager",
                                        "email": "manager.robotics@university.edu",
                                    },
                                    "member_count": 1,
                                    "is_published": True,
                                }
                            ],
                        )
                    ],
                ),
                req_item(
                    "Search Clubs (?search=robotics)",
                    "GET",
                    "api/clubs/",
                    query=[{"key": "search", "value": "robotics"}],
                    tests=[
                        "pm.test('Status is 200', () => pm.response.to.have.status(200));",
                    ],
                ),
                req_item(
                    "Filter Clubs by Category (?category=TECHNOLOGY)",
                    "GET",
                    "api/clubs/",
                    query=[{"key": "category", "value": "TECHNOLOGY"}],
                    tests=[
                        "pm.test('Status is 200', () => pm.response.to.have.status(200));",
                    ],
                ),
                req_item(
                    "Retrieve Club by Slug",
                    "GET",
                    "api/clubs/robotics-club/",
                    tests=[
                        "pm.test('Status is 200', () => pm.response.to.have.status(200));",
                        "const c = pm.response.json();",
                        "pm.test('Required club fields present', () => {",
                        "  ['id','name','slug','description','category','contact_email','member_count','is_published'].forEach(k => pm.expect(c).to.have.property(k));",
                        "});",
                        "pm.test('Slug matches', () => pm.expect(c.slug).to.eql('robotics-club'));",
                    ],
                ),
                req_item(
                    "Reject Unsafe javascript: Website URL (Expect 400)",
                    "PATCH",
                    "api/clubs/robotics-club/",
                    auth_var="manager_token",
                    body={"website": "javascript:alert(1)"},
                    tests=[
                        "pm.test('Status is 400', () => pm.response.to.have.status(400));",
                        "pm.test('Validation error returned', () => pm.expect(pm.response.json()).to.have.property('website'));",
                    ],
                ),
                req_item(
                    "Create Club as Student (Expect 403)",
                    "POST",
                    "api/clubs/",
                    auth_var="student_token",
                    body={
                        "name": "Unauthorized Student Club",
                        "description": "Should be rejected by RBAC.",
                        "category": "COMMUNITY",
                        "contact_email": "unauth@university.edu",
                    },
                    tests=[
                        "pm.test('Status is 403', () => pm.response.to.have.status(403));",
                    ],
                ),
                req_item(
                    "Create Club as Admin",
                    "POST",
                    "api/clubs/",
                    auth_var="admin_token",
                    body={
                        "name": "Astronomy Society",
                        "description": "Stargazing sessions and astrophotography workshops on campus.",
                        "category": "ACADEMIC",
                        "contact_email": "astronomy@university.edu",
                        "website": "https://astronomy.university.edu",
                        "social_links": {"facebook": "https://facebook.com/uniastronomy"},
                        "is_published": True,
                    },
                    tests=[
                        "pm.test('Status is 201', () => pm.response.to.have.status(201));",
                        "pm.environment.set('created_club_slug', pm.response.json().slug);",
                    ],
                    responses=[
                        sample_response(
                            "Created",
                            "Created",
                            201,
                            {
                                "id": 4,
                                "name": "Astronomy Society",
                                "slug": "astronomy-society",
                                "category": "ACADEMIC",
                                "is_published": True,
                                "member_count": 0,
                            },
                        )
                    ],
                ),
                req_item(
                    "Update Club Unauthenticated (Expect 401)",
                    "PATCH",
                    "api/clubs/robotics-club/",
                    body={"description": "Unauthenticated edit attempt."},
                    tests=[
                        "pm.test('Status is 401', () => pm.response.to.have.status(401));",
                    ],
                ),
                req_item(
                    "Update Own Club as Assigned Manager",
                    "PATCH",
                    "api/clubs/robotics-club/",
                    auth_var="manager_token",
                    body={
                        "website": "https://robotics.university.edu",
                        "is_published": False,
                    },
                    description="Verifies assigned manager can edit club details while is_published remains ignored/unchanged for non-admins.",
                    tests=[
                        "pm.test('Status is 200', () => pm.response.to.have.status(200));",
                        "pm.test('Manager cannot unpublish', () => pm.expect(pm.response.json().is_published).to.eql(true));",
                    ],
                ),
                req_item(
                    "Update Other Manager's Club (Expect 403)",
                    "PATCH",
                    "api/clubs/debate-society/",
                    auth_var="manager_token",
                    body={"description": "Cross-club modification attempt."},
                    tests=[
                        "pm.test('Status is 403', () => pm.response.to.have.status(403));",
                    ],
                ),
                req_item(
                    "Delete Club as Manager (Expect 403)",
                    "DELETE",
                    "api/clubs/{{created_club_slug}}/",
                    auth_var="manager_token",
                    tests=[
                        "pm.test('Status is 403', () => pm.response.to.have.status(403));",
                    ],
                ),
                req_item(
                    "Delete Club as Admin",
                    "DELETE",
                    "api/clubs/{{created_club_slug}}/",
                    auth_var="admin_token",
                    tests=[
                        "pm.test('Status is 204', () => pm.response.to.have.status(204));",
                    ],
                    expect_json=False,
                ),
            ],
        },
        {
            "name": "3. Memberships & Approval Workflow",
            "item": [
                req_item(
                    "View Club Members (Unauthenticated Expect 401)",
                    "GET",
                    "api/clubs/robotics-club/members/",
                    tests=[
                        "pm.test('Status is 401', () => pm.response.to.have.status(401));",
                    ],
                ),
                req_item(
                    "View Approved Club Members (Authenticated)",
                    "GET",
                    "api/clubs/robotics-club/members/",
                    auth_var="student_token",
                    tests=[
                        "pm.test('Status is 200', () => pm.response.to.have.status(200));",
                    ],
                ),
                req_item(
                    "Apply to Join Club (Student -> Photography)",
                    "POST",
                    "api/clubs/photography-club/join/",
                    auth_var="student_token",
                    tests=[
                        "pm.test('Status is 201', () => pm.response.to.have.status(201));",
                        "pm.environment.set('membership_id', pm.response.json().id);",
                        "pm.test('Status is PENDING', () => pm.expect(pm.response.json().status).to.eql('PENDING'));",
                    ],
                ),
                req_item(
                    "Duplicate Application (Expect 400)",
                    "POST",
                    "api/clubs/photography-club/join/",
                    auth_var="student_token",
                    tests=[
                        "pm.test('Status is 400', () => pm.response.to.have.status(400));",
                    ],
                ),
                req_item(
                    "Join Club as Manager (Expect 403)",
                    "POST",
                    "api/clubs/robotics-club/join/",
                    auth_var="manager_token",
                    tests=[
                        "pm.test('Status is 403', () => pm.response.to.have.status(403));",
                    ],
                ),
                req_item(
                    "My Memberships (Student)",
                    "GET",
                    "api/memberships/my/",
                    auth_var="student_token",
                    tests=[
                        "pm.test('Status is 200', () => pm.response.to.have.status(200));",
                    ],
                ),
                req_item(
                    "Manager List Pending Requests",
                    "GET",
                    "api/manager/membership-requests/",
                    auth_var="manager_token",
                    query=[{"key": "status", "value": "PENDING"}],
                    tests=[
                        "pm.test('Status is 200', () => pm.response.to.have.status(200));",
                    ],
                ),
                req_item(
                    "Other Manager Reject Request (Expect 403)",
                    "PATCH",
                    "api/manager/membership-requests/{{membership_id}}/",
                    auth_var="debate_manager_token",
                    body={"status": "REJECTED"},
                    tests=[
                        "pm.test('Status is 403', () => pm.response.to.have.status(403));",
                    ],
                ),
                req_item(
                    "Assigned Manager Reject Request",
                    "PATCH",
                    "api/manager/membership-requests/{{membership_id}}/",
                    auth_var="manager_token",
                    body={"status": "REJECTED"},
                    tests=[
                        "pm.test('Status is 200', () => pm.response.to.have.status(200));",
                        "pm.test('Status is REJECTED', () => pm.expect(pm.response.json().status).to.eql('REJECTED'));",
                    ],
                ),
                req_item(
                    "Student Reapply After Rejection (Expect 200)",
                    "POST",
                    "api/clubs/photography-club/join/",
                    auth_var="student_token",
                    tests=[
                        "pm.test('Status is 200', () => pm.response.to.have.status(200));",
                        "pm.test('Status reset to PENDING', () => pm.expect(pm.response.json().status).to.eql('PENDING'));",
                    ],
                ),
                req_item(
                    "Assigned Manager Approve Request",
                    "PATCH",
                    "api/manager/membership-requests/{{membership_id}}/",
                    auth_var="manager_token",
                    body={"status": "APPROVED"},
                    tests=[
                        "pm.test('Status is 200', () => pm.response.to.have.status(200));",
                        "pm.test('Status is APPROVED', () => pm.expect(pm.response.json().status).to.eql('APPROVED'));",
                    ],
                ),
                req_item(
                    "Student Leave Approved Club / Withdraw",
                    "DELETE",
                    "api/memberships/{{membership_id}}/",
                    auth_var="student_token",
                    tests=[
                        "pm.test('Status is 204', () => pm.response.to.have.status(204));",
                    ],
                    expect_json=False,
                ),
            ],
        },
    ],
}

output_path = Path(__file__).resolve().parent.parent / "postman" / "University-Club-Directory.postman_collection.json"
output_path.parent.mkdir(parents=True, exist_ok=True)
output_path.write_text(json.dumps(collection, indent=2) + "\n", encoding="utf-8")
print(f"Postman collection generated at {output_path}")
