from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from core import views
from core.profile import Profile

router = DefaultRouter()
router.register("students", views.StudentViewSet, basename="student")
history = views.PredictionViewSet.as_view({"get": "list"})
detail = views.PredictionViewSet.as_view({"get": "retrieve"})

urlpatterns = [
    path("api/auth/register/", views.Register.as_view()),
    path("api/auth/login/", TokenObtainPairView.as_view()),
    path("api/auth/refresh/", TokenRefreshView.as_view()),
    path("api/auth/profile/", Profile.as_view()),
    path("api/predictions/predict/", views.predict),
    path("api/predictions/history/", history),
    path("api/predictions/<int:pk>/", detail),
    path("api/analytics/dashboard/", views.dashboard),
    path("api/analytics/model-metrics/", views.model_metrics),
    path("api/health/", views.health),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema")),
    path("api/", include(router.urls)),
]