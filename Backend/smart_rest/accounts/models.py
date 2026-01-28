from django.contrib.auth.models import AbstractUser
from django.db import models
from .managers import CustomUserManager

class User(AbstractUser):
    ROLE_CHOICES = (
        (1, "Admin"),
        (2, "User"),
        (3, "Agent"),
    )
    role = models.PositiveSmallIntegerField(choices=ROLE_CHOICES, default=2)

    assigned_queue = models.PositiveSmallIntegerField(
        choices=(
            (1, "HR"),
            (2, "IT"),
            (3, "Facilities"),
        ),
        null=True,
        blank=True
    )
    profile_picture = models.ImageField(upload_to="profile_pics/", null=True, blank=True)

    objects = CustomUserManager()

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"

class LeaveRequest(models.Model):
    STATUS_CHOICES = (
        (0, "Pending"),
        (1, "Approved"),
        (2, "Rejected"),
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="leave_requests")
    start_date = models.DateField()
    end_date = models.DateField()
    reason = models.TextField()
    status = models.PositiveSmallIntegerField(choices=STATUS_CHOICES, default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.user.username} - {self.start_date} to {self.end_date}"

class Notification(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="notifications")
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    link = models.CharField(max_length=255, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Notification for {self.user.username}: {self.message[:20]}..."
