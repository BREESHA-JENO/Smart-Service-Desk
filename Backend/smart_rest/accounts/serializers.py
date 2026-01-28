from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import User
from .models import User, LeaveRequest, Notification

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password']

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            role=2  # USER
        )
        return user

class AgentCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ["username", "password"]

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data["username"],
            password=validated_data["password"],
            role=3,          # Agent
            is_staff=True,
            is_superuser=False,
            is_active=True
        )
        return user
    
class AdminCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ["username", "email", "password"]

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"],
            role=1,          # ✅ ADMIN
            is_staff=True,   # optional but useful
            is_active=True
        )
        return user

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)

        data["user"] = {
            "id": self.user.id,
            "username": self.user.username,
            "role": self.user.role,
            "is_staff": self.user.is_staff
        }

        return data

class LeaveRequestSerializer(serializers.ModelSerializer):
    staff_name = serializers.CharField(source='user.username', read_only=True)
    staff_id = serializers.IntegerField(source='user.id', read_only=True)

    class Meta:
        model = LeaveRequest
        fields = ['id', 'user', 'staff_name', 'staff_id', 'start_date', 'end_date', 'reason', 'status', 'created_at']
        read_only_fields = ['id', 'user', 'status', 'created_at']

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = '__all__'
