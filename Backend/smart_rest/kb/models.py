from django.db import models
from accounts.models import User

class FAQ(models.Model):
    CATEGORY_CHOICES = [
        ("IT", "IT Support"),
        ("HR", "HR Support"),
        ("FACILITIES", "Facilities"),
        ("GENERAL", "General"),
    ]

    question = models.CharField(max_length=255)
    answer = models.TextField()
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default="GENERAL")
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.question


class KnowledgeBase(models.Model):
    title = models.CharField(max_length=255)
    content = models.TextField()
    category = models.CharField(max_length=100)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class CannedResponse(models.Model):
    title = models.CharField(max_length=100)
    message = models.TextField()
    category = models.CharField(max_length=50)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.title


