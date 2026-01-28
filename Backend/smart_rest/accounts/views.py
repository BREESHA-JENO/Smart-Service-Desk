from rest_framework.generics import CreateAPIView
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import User
from .serializers import RegisterSerializer

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from .serializers import AgentCreateSerializer, AdminCreateSerializer, CustomTokenObtainPairSerializer
from .permissions import IsAdmin

class RegisterUserView(CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class LoginView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer
    permission_classes = [AllowAny]

class AgentCreateView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def post(self, request):
        serializer = AgentCreateSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Agent created"}, status=201)
        return Response(serializer.errors, status=400)

class AdminCreateView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def post(self, request):
        serializer = AdminCreateSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "Admin created successfully"},
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=400)

from .serializers import LeaveRequestSerializer
from .models import LeaveRequest

class LeaveRequestListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = LeaveRequestSerializer

    def get_queryset(self):
        return LeaveRequest.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        # Validation Logic
        import datetime
        from rest_framework.exceptions import ValidationError
        
        start_date = serializer.validated_data.get('start_date')
        if start_date:
            today = datetime.date.today()
            if start_date < today:
                raise ValidationError("Start date cannot be in the past.")
            if start_date > today + datetime.timedelta(days=30):
                raise ValidationError("Start date cannot be more than 1 month in the future.")
        
        serializer.save(user=self.request.user)

from rest_framework.parsers import MultiPartParser, FormParser

class UserProfileView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)

    def get(self, request):
        user = request.user
        data = {
            "username": user.username,
            "email": user.email,
            "role": user.role,
            "profile_picture": user.profile_picture.url if user.profile_picture else None
        }
        return Response(data)

    def patch(self, request):
        user = request.user
        # partial update for profile pic
        file = request.data.get("profile_picture")
        if file:
            user.profile_picture = file
            user.save()
        return Response({"message": "Profile updated", "profile_picture": user.profile_picture.url if user.profile_picture else None})

from .notification_views import NotificationListView, NotificationMarkReadView, NotificationMarkAllReadView
