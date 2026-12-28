from io import BytesIO
import tempfile

from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.test import override_settings
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from memberships.models import Membership
from .models import Club


def _make_png_bytes() -> bytes:
    buf = BytesIO()
    Image.new("RGB", (16, 16), color=(30, 77, 59)).save(buf, format="PNG")
    return buf.getvalue()


@override_settings(MEDIA_ROOT=tempfile.gettempdir())
class ClubApiAndValidationTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.admin = User.objects.create_superuser(
            email="admin@university.edu", name="Admin", password="StrongPassword123!"
        )
        self.manager1 = User.objects.create_user(
            email="m1@university.edu", name="Manager One", password="StrongPassword123!", role="CLUB_MANAGER"
        )
        self.manager2 = User.objects.create_user(
            email="m2@university.edu", name="Manager Two", password="StrongPassword123!", role="CLUB_MANAGER"
        )
        self.student = User.objects.create_user(
            email="s1@university.edu", name="Student", password="StrongPassword123!", role="STUDENT"
        )
        self.club = Club.objects.create(
            name="Robotics Club",
            description="Autonomous rovers and drones.",
            category="TECHNOLOGY",
            contact_email="robotics@university.edu",
            website="https://robotics.university.edu",
            manager=self.manager1,
            is_published=True,
        )
        self.hidden_club = Club.objects.create(
            name="Secret Draft Club",
            description="Unpublished draft club.",
            category="COMMUNITY",
            contact_email="draft@university.edu",
            manager=self.manager1,
            is_published=False,
        )

    def test_public_list_and_retrieve_hide_unpublished_clubs(self):
        list_res = self.client.get("/api/clubs/")
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        slugs = [c["slug"] for c in list_res.data]
        self.assertIn(self.club.slug, slugs)
        self.assertNotIn(self.hidden_club.slug, slugs)

        hidden_res = self.client.get(f"/api/clubs/{self.hidden_club.slug}/")
        self.assertEqual(hidden_res.status_code, status.HTTP_404_NOT_FOUND)

    def test_search_and_category_filtering(self):
        res = self.client.get("/api/clubs/?search=rovers&category=TECHNOLOGY")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data), 1)
        self.assertEqual(res.data[0]["slug"], self.club.slug)

    def test_unauthenticated_patch_returns_401(self):
        res = self.client.patch(
            f"/api/clubs/{self.club.slug}/",
            {"description": "Hack attempt"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_manager_ownership_and_privilege_escalation_guard(self):
        self.client.force_authenticate(user=self.manager2)
        other_res = self.client.patch(
            f"/api/clubs/{self.club.slug}/",
            {"description": "Cross-club edit"},
            format="json",
        )
        self.assertEqual(other_res.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.manager1)
        own_res = self.client.patch(
            f"/api/clubs/{self.club.slug}/",
            {
                "description": "Updated by assigned manager.",
                "is_published": False,
                "manager": self.manager2.id,
            },
            format="json",
        )
        self.assertEqual(own_res.status_code, status.HTTP_200_OK)
        self.assertTrue(own_res.data["is_published"])
        self.assertEqual(own_res.data["manager"], self.manager1.id)

    def test_rejects_unsafe_urls_in_website_and_social_links(self):
        self.client.force_authenticate(user=self.admin)
        bad_website = self.client.patch(
            f"/api/clubs/{self.club.slug}/",
            {"website": "javascript:alert(1)"},
            format="json",
        )
        self.assertEqual(bad_website.status_code, status.HTTP_400_BAD_REQUEST)

        bad_social = self.client.patch(
            f"/api/clubs/{self.club.slug}/",
            {"social_links": {"facebook": "javascript:alert(1)"}},
            format="json",
        )
        self.assertEqual(bad_social.status_code, status.HTTP_400_BAD_REQUEST)

    def test_logo_upload_validation(self):
        self.client.force_authenticate(user=self.manager1)

        fake_file = SimpleUploadedFile("evil.txt", b"not an image", content_type="text/plain")
        res_bad_ext = self.client.patch(
            f"/api/clubs/{self.club.slug}/", {"logo": fake_file}, format="multipart"
        )
        self.assertEqual(res_bad_ext.status_code, status.HTTP_400_BAD_REQUEST)

        corrupt_png = SimpleUploadedFile("fake.png", b"not-a-real-png", content_type="image/png")
        res_corrupt = self.client.patch(
            f"/api/clubs/{self.club.slug}/", {"logo": corrupt_png}, format="multipart"
        )
        self.assertEqual(res_corrupt.status_code, status.HTTP_400_BAD_REQUEST)

        valid_png = SimpleUploadedFile("logo.png", _make_png_bytes(), content_type="image/png")
        res_ok = self.client.patch(
            f"/api/clubs/{self.club.slug}/", {"logo": valid_png}, format="multipart"
        )
        self.assertEqual(res_ok.status_code, status.HTTP_200_OK)

    def test_list_member_count_is_annotated_without_n_plus_1(self):
        for i in range(4):
            extra = Club.objects.create(
                name=f"Extra Club {i}",
                description="Extra club for query-count test.",
                category="COMMUNITY",
                contact_email=f"extra{i}@university.edu",
                manager=self.manager2,
                is_published=True,
            )
            Membership.objects.create(student=self.student, club=extra, status="APPROVED")

        with self.assertNumQueries(1):
            res = self.client.get("/api/clubs/")

        self.assertEqual(res.status_code, status.HTTP_200_OK)
        counts = {c["slug"]: c["member_count"] for c in res.data}
        self.assertEqual(counts[self.club.slug], 0)
        self.assertEqual(counts["extra-club-0"], 1)

    def test_seed_data_command_is_idempotent(self):
        call_command("seed_data")
        user_count = User.objects.count()
        club_count = Club.objects.count()
        membership_count = Membership.objects.count()

        call_command("seed_data")
        self.assertEqual(User.objects.count(), user_count)
        self.assertEqual(Club.objects.count(), club_count)
        self.assertEqual(Membership.objects.count(), membership_count)
        self.assertEqual(membership_count, 3)
