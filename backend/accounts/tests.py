from django.core.cache import cache
from django.test import override_settings
from rest_framework import status
from rest_framework.test import APITestCase

from .models import User


class AuthAndSecurityTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.admin = User.objects.create_superuser(
            email="admin@university.edu",
            name="Admin User",
            password="StrongPassword123!",
        )
        self.student = User.objects.create_user(
            email="student@university.edu",
            name="Student User",
            password="StrongPassword123!",
            role="STUDENT",
        )

    def test_register_forces_student_role(self):
        response = self.client.post(
            "/api/auth/register/",
            {
                "name": "  New Student  ",
                "email": "New.Student@University.edu",
                "password": "StrongPassword123!",
                "role": "ADMIN",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["role"], "STUDENT")
        self.assertEqual(response.data["name"], "New Student")
        self.assertEqual(response.data["email"], "new.student@university.edu")

    def test_register_rejects_duplicate_email_case_insensitive(self):
        response = self.client.post(
            "/api/auth/register/",
            {
                "name": "Duplicate",
                "email": "STUDENT@university.edu",
                "password": "StrongPassword123!",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_verify_refresh_me_flow(self):
        login_res = self.client.post(
            "/api/auth/login/",
            {"email": "student@university.edu", "password": "StrongPassword123!"},
            format="json",
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        access = login_res.data["access"]
        refresh = login_res.data["refresh"]

        verify_res = self.client.post(
            "/api/auth/token/verify/",
            {"token": access},
            format="json",
        )
        self.assertEqual(verify_res.status_code, status.HTTP_200_OK)

        bad_verify_res = self.client.post(
            "/api/auth/token/verify/",
            {"token": "invalid.token.value"},
            format="json",
        )
        self.assertEqual(bad_verify_res.status_code, status.HTTP_401_UNAUTHORIZED)

        refresh_res = self.client.post(
            "/api/auth/token/refresh/",
            {"refresh": refresh},
            format="json",
        )
        self.assertEqual(refresh_res.status_code, status.HTTP_200_OK)
        self.assertIn("access", refresh_res.data)

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh_res.data['access']}")
        me_res = self.client.get("/api/auth/me/")
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.data["email"], self.student.email)

    def test_inactive_user_cannot_login(self):
        self.student.is_active = False
        self.student.save(update_fields=["is_active"])
        res = self.client.post(
            "/api/auth/login/",
            {"email": self.student.email, "password": "StrongPassword123!"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_missing_credentials_returns_400(self):
        res = self.client.post("/api/auth/login/", {}, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_users_endpoint_admin_only(self):
        self.client.force_authenticate(user=self.student)
        self.assertEqual(self.client.get("/api/users/").status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.admin)
        res = self.client.get("/api/users/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(res.data), 2)

        patch_res = self.client.patch(
            f"/api/users/{self.student.id}/",
            {"role": "CLUB_MANAGER"},
            format="json",
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data["role"], "CLUB_MANAGER")

    def test_security_headers_present(self):
        res = self.client.get("/api/health/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("Content-Security-Policy", res.headers)
        self.assertEqual(res.headers.get("X-Content-Type-Options"), "nosniff")
        self.assertEqual(res.headers.get("X-Frame-Options"), "DENY")
        self.assertEqual(res.headers.get("Referrer-Policy"), "strict-origin-when-cross-origin")
        self.assertEqual(res.headers.get("Cross-Origin-Opener-Policy"), "same-origin")

    def test_cors_restricted_origins(self):
        blocked = self.client.get("/api/health/", HTTP_ORIGIN="https://evil.example.com")
        self.assertNotIn("Access-Control-Allow-Origin", blocked.headers)

        allowed = self.client.get("/api/health/", HTTP_ORIGIN="http://localhost:5173")
        self.assertEqual(allowed.headers.get("Access-Control-Allow-Origin"), "http://localhost:5173")

    @override_settings(
        REST_FRAMEWORK={
            "DEFAULT_AUTHENTICATION_CLASSES": (
                "rest_framework_simplejwt.authentication.JWTAuthentication",
            ),
            "DEFAULT_PERMISSION_CLASSES": (
                "rest_framework.permissions.IsAuthenticatedOrReadOnly",
            ),
            "DEFAULT_THROTTLE_CLASSES": (
                "rest_framework.throttling.ScopedRateThrottle",
            ),
            "DEFAULT_THROTTLE_RATES": {
                "auth_login": "2/minute",
                "auth_register": "10/minute",
                "auth_token": "30/minute",
            },
        }
    )
    def test_login_rate_limiting_returns_429(self):
        cache.clear()
        payload = {"email": self.student.email, "password": "wrong"}
        self.assertEqual(self.client.post("/api/auth/login/", payload, format="json").status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(self.client.post("/api/auth/login/", payload, format="json").status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(self.client.post("/api/auth/login/", payload, format="json").status_code, status.HTTP_429_TOO_MANY_REQUESTS)
