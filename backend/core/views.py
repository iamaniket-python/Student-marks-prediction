import logging

from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, viewsets
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.response import Response
from rest_framework.throttling import UserRateThrottle

from core.models import Student, StudentPrediction
from core.serializers import (PredictionSerializer, PredictSerializer,
                              RegisterSerializer, StudentSerializer)
from ml.src.model_registry import load_model
from ml.src.predict import category, predict_marks

try:
    MODEL = load_model()  # loaded once, at startup
except (OSError, ValueError):
    logging.getLogger(__name__).exception("Model could not be loaded")
    MODEL = None


class PredictThrottle(UserRateThrottle):
    scope = "predict"


def visible(queryset, user):
    return queryset if user.is_staff else queryset.filter(owner=user)


class Register(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class StudentViewSet(viewsets.ModelViewSet):
    serializer_class = StudentSerializer

    def get_queryset(self):
        return visible(Student.objects.all(), self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class PredictionViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = PredictionSerializer

    def get_queryset(self):
        return visible(StudentPrediction.objects.select_related("student"), self.request.user)


@api_view(["POST"])
@throttle_classes([PredictThrottle])
def predict(request):
    if MODEL is None:
        return Response({"detail": "Model unavailable"}, status=503)
    serializer = PredictSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = dict(serializer.validated_data)
    student = get_object_or_404(visible(Student.objects.all(), request.user), pk=data.pop("student"))
    result = predict_marks(*MODEL, data)
    StudentPrediction.objects.create(
        owner=student.owner, student=student, features=data,
        predicted_marks=result["predicted_marks"], model_version=result["model_version"])
    return Response(result, status=201)


@api_view(["GET"])
def dashboard(request):
    predictions = list(visible(StudentPrediction.objects.all(), request.user).order_by("created_at"))
    latest = {p.student_id: p.predicted_marks for p in predictions}
    distribution = {name: 0 for name in ("Needs Support", "Average", "Good", "Excellent")}
    for marks in latest.values():
        distribution[category(marks)] += 1
    return Response({
        "total_students": visible(Student.objects.all(), request.user).count(),
        "average_predicted": round(sum(latest.values()) / len(latest), 1) if latest else None,
        "needs_support": distribution["Needs Support"],
        "distribution": [{"name": k, "count": v} for k, v in distribution.items()],
    })


@api_view(["GET"])
def model_metrics(request):
    return Response(MODEL[1] if MODEL else {"detail": "Model unavailable"}, status=200 if MODEL else 503)


@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def health(request):
    return Response({"status": "ok", "model_loaded": MODEL is not None})