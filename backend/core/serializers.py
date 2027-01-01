from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from core.models import Student, StudentPrediction
from ml.src.dataset import FEATURE_RANGES


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])

    class Meta:
        model = User
        fields = ["username", "password"]

    def create(self, data):
        return User.objects.create_user(**data)


class StudentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Student
        fields = ["id", "name", "roll_number", "class_name"]

    def validate_roll_number(self, value):
        others = Student.objects.filter(owner=self.context["request"].user, roll_number=value)
        if self.instance:
            others = others.exclude(pk=self.instance.pk)
        if others.exists():
            raise serializers.ValidationError("Roll number already exists")
        return value


class PredictSerializer(serializers.Serializer):
    student = serializers.IntegerField()

    def get_fields(self):
        fields = super().get_fields()
        for name, (low, high) in FEATURE_RANGES.items():
            kind = serializers.IntegerField if name == "extracurricular" else serializers.FloatField
            fields[name] = kind(min_value=low, max_value=high)
        return fields


class PredictionSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.name", read_only=True)

    class Meta:
        model = StudentPrediction
        exclude = ["owner"]