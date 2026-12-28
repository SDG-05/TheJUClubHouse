from django.core.cache import cache
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from clubs.models import Club
from .models import Membership


class MembershipWorkflowTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.manager1 = User.objects.create_user(
            email="m1@university.edu", name="M1", password="StrongPassword123!", role="CLUB_MANAGER"
        )
        self.manager2 = User.objects.create_user(
            email="m2@university.edu", name="M2", password="StrongPassword123!", role="CLUB_MANAGER"
        )
        self.student = User.objects.create_user(
            email="s1@university.edu", name="S1", password="StrongPassword123!", role="STUDENT"
        )
        self.club = Club.objects.create(
            name="Debate Society",
            description="Parliamentary debate union.",
            category="ACADEMIC",
            contact_email="debate@university.edu",
            manager=self.manager1,
            is_published=True,
        )

    def test_full_apply_reject_reapply_approve_leave_workflow(self):
        # Student applies
        self.client.force_authenticate(user=self.student)
        join_res = self.client.post(f"/api/clubs/{self.club.slug}/join/")
        self.assertEqual(join_res.status_code, status.HTTP_201_CREATED)
        membership_id = join_res.data["id"]
        self.assertEqual(join_res.data["status"], "PENDING")

        # Duplicate application blocked
        dup_res = self.client.post(f"/api/clubs/{self.club.slug}/join/")
        self.assertEqual(dup_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Other manager cannot reject
        self.client.force_authenticate(user=self.manager2)
        cross_res = self.client.patch(
            f"/api/manager/membership-requests/{membership_id}/",
            {"status": "REJECTED"},
            format="json",
        )
        self.assertEqual(cross_res.status_code, status.HTTP_403_FORBIDDEN)

        # Assigned manager rejects
        self.client.force_authenticate(user=self.manager1)
        rej_res = self.client.patch(
            f"/api/manager/membership-requests/{membership_id}/",
            {"status": "REJECTED"},
            format="json",
        )
        self.assertEqual(rej_res.status_code, status.HTTP_200_OK)
        self.assertEqual(rej_res.data["status"], "REJECTED")

        # Rejected record cannot be deleted by student
        self.client.force_authenticate(user=self.student)
        del_rej_res = self.client.delete(f"/api/memberships/{membership_id}/")
        self.assertEqual(del_rej_res.status_code, status.HTTP_404_NOT_FOUND)

        # Student reapplies (reuses row, status back to PENDING)
        reapply_res = self.client.post(f"/api/clubs/{self.club.slug}/join/")
        self.assertEqual(reapply_res.status_code, status.HTTP_200_OK)
        self.assertEqual(reapply_res.data["id"], membership_id)
        self.assertEqual(reapply_res.data["status"], "PENDING")
        self.assertEqual(Membership.objects.count(), 1)

        # Assigned manager approves
        self.client.force_authenticate(user=self.manager1)
        app_res = self.client.patch(
            f"/api/manager/membership-requests/{membership_id}/",
            {"status": "APPROVED"},
            format="json",
        )
        self.assertEqual(app_res.status_code, status.HTTP_200_OK)
        self.assertEqual(app_res.data["status"], "APPROVED")

        # Approved member visible on club roster
        self.client.force_authenticate(user=self.student)
        roster_res = self.client.get(f"/api/clubs/{self.club.slug}/members/")
        self.assertEqual(roster_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(roster_res.data), 1)

        # Student leaves approved club
        leave_res = self.client.delete(f"/api/memberships/{membership_id}/")
        self.assertEqual(leave_res.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Membership.objects.count(), 0)

    def test_members_endpoint_requires_authentication(self):
        res = self.client.get(f"/api/clubs/{self.club.slug}/members/")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)
