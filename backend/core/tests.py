from unittest.mock import patch

from django.contrib.auth.models import User
from django.core.cache import cache
from rest_framework.test import APITestCase

from core.models import Student, StudentPrediction
from ml.src.dataset import FEATURE_RANGES

SAMPLE = {"study_hours": 5, "attendance": 85, "previous_marks": 70, "assignment_completion": 90,
          "sleep_hours": 7, "extracurricular": 1, "study_consistency": 80}


class FakeModel:
    def predict(self, row):
        return [78.5]


FAKE = (FakeModel(), {"features": list(FEATURE_RANGES), "version": "test"})


class ApiTests(APITestCase):
    def setUp(self):
        cache.clear()  # reset rate limits between tests
        self.user = User.objects.create_user("teacher", password="Str0ng-pass-123")
        self.other = User.objects.create_user("other", password="Str0ng-pass-123")
        self.student = Student.objects.create(
            owner=self.user, name="Asha", roll_number="1", class_name="10A")

    def predict(self, **changes):
        data = {**SAMPLE, "student": self.student.id, **changes}
        with patch("core.views.MODEL", FAKE):
            return self.client.post("/api/predictions/predict/", data, format="json")

    def test_register_and_login(self):
        data = {"username": "newuser", "password": "Str0ng-pass-123"}
        self.assertEqual(self.client.post("/api/auth/register/", data).status_code, 201)
        response = self.client.post("/api/auth/login/", data)
        self.assertIn("access", response.data)

    def test_login_required(self):
        self.assertEqual(self.client.get("/api/students/").status_code, 401)

    def test_duplicate_roll_number(self):
        self.client.force_authenticate(self.user)
        data = {"name": "Ravi", "roll_number": "1", "class_name": "10A"}
        self.assertEqual(self.client.post("/api/students/", data).status_code, 400)

    def test_prediction_is_saved(self):
        self.client.force_authenticate(self.user)
        response = self.predict()
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["predicted_marks"], 78.5)
        self.assertEqual(StudentPrediction.objects.count(), 1)

    def test_invalid_input(self):
        self.client.force_authenticate(self.user)
        self.assertEqual(self.predict(attendance=150).status_code, 400)

    def test_other_user_cannot_access_student(self):
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.get(f"/api/students/{self.student.id}/").status_code, 404)
        self.assertEqual(self.predict().status_code, 404)