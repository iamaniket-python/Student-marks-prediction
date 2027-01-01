from django.contrib.auth.models import User
from rest_framework import generics, serializers


class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["username", "email", "is_staff"]
        read_only_fields = ["username", "is_staff"]


class Profile(generics.RetrieveUpdateAPIView):
    serializer_class = ProfileSerializer

    def get_object(self):
        return self.request.user