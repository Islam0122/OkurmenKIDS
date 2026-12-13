"""«Рейтинг учеников» in the cabinet: the student's own place comes from the
public leaderboard's rankings (no second XP system), ties share a place, a
hidden student still sees their own place, and a family sees only its child."""
from __future__ import annotations

import datetime as dt

from django.urls import reverse
from django.utils import timezone

from apps.academy.models import Attendance, Student

from .tests import PortalTestBase

TODAY = timezone.localdate()


class PortalLeaderboardTests(PortalTestBase):
    def setUp(self):
        super().setUp()
        self.client_, self.student, _ = self.portal_client()
        self.lessons = [self.lesson(self.g1, self.gt1, TODAY - dt.timedelta(days=i + 1), number=i + 1) for i in range(3)]

    def url(self, student=None, **params):
        query = "&".join(f"{k}={v}" for k, v in params.items())
        return reverse("portal:leaderboard", args=[(student or self.student).pk]) + (f"?{query}" if query else "")

    def mark(self, student, count):
        for lesson in self.lessons[:count]:
            Attendance.objects.create(student=student, lesson=lesson, status=Attendance.Status.PRESENT)

    def other(self, first, count):
        student = Student.objects.get(pk=self.create_student(first, "Тестов").data["id"])
        self.mark(student, count)
        return student

    def test_my_place_gap_and_top(self):
        self.mark(self.student, 1)
        self.other("Бакыт", 3)
        response = self.client_.get(self.url(period="year", year=TODAY.year))
        self.assertEqual(response.status_code, 200, response.data)
        me = response.data["me"]
        self.assertEqual(me["rank"], 2)
        self.assertGreater(me["xp_to_next_place"], 0)
        self.assertEqual(me["next_place_rank"], 1)
        self.assertEqual([r["rank"] for r in response.data["top"]], [1, 2])
        self.assertEqual(response.data["group"]["me"], {"rank": 2, "of": 2})
        for row in response.data["top"]:
            self.assertEqual(set(row), {"key", "rank", "name", "initials", "hidden", "xp", "change"})

    def test_equal_xp_shares_a_place(self):
        self.mark(self.student, 2)
        self.other("Бакыт", 2)
        data = self.client_.get(self.url(period="year", year=TODAY.year)).data
        self.assertEqual(data["me"]["rank"], 1)
        self.assertEqual(data["me"]["xp_to_next_place"], 0)
        self.assertIsNone(data["me"]["next_place_rank"])

    def test_no_xp_means_no_place_not_a_fake_one(self):
        self.other("Бакыт", 2)
        data = self.client_.get(self.url(period="year", year=TODAY.year)).data
        self.assertIsNone(data["me"])

    def test_hidden_student_still_sees_own_place_but_is_hidden_to_others(self):
        self.mark(self.student, 2)
        Student.objects.filter(pk=self.student.pk).update(show_in_leaderboard=False)
        self.other("Бакыт", 1)
        data = self.client_.get(self.url(period="year", year=TODAY.year)).data
        self.assertEqual(data["me"]["rank"], 1)
        self.assertTrue(data["me"]["hidden"])
        self.assertNotIn(self.student.first_name, str(data["top"]))

    def test_other_family_student_is_404_and_bad_period_is_400(self):
        other = self.other("Бакыт", 1)
        self.assertEqual(self.client_.get(self.url(other)).status_code, 404)
        self.assertEqual(self.client_.get(self.url(period="month", month=99)).status_code, 400)
