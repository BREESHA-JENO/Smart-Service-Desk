from django.db import models
from accounts.models import User

class Ticket(models.Model):
    QUEUE_CHOICES = (
        (1, "HR"),
        (2, "IT"),
        (3, "Facilities"),
        (4, "Others"),
    )

    PRIORITY_CHOICES = (
        (1, "High"),
        (2, "Medium"),
        (3, "Low"),
    )

    STATUS_CHOICES = (
        (1, "Open"),
        (2, "Closed"),
    )

    subject = models.CharField(max_length=255)
    description = models.TextField()
    queue = models.PositiveSmallIntegerField(choices=QUEUE_CHOICES)
    priority = models.PositiveSmallIntegerField(choices=PRIORITY_CHOICES)
    status = models.PositiveSmallIntegerField(choices=STATUS_CHOICES, default=1)

    created_user = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="created_tickets"
    )
    assigned_user = models.ForeignKey(
        User, null=True, blank=True, on_delete=models.SET_NULL, related_name="assigned_tickets"
    )

    created_at = models.DateTimeField(auto_now_add=True)
    sla_due_at = models.DateTimeField(null=True, blank=True)
    
    def save(self, *args, **kwargs):
        if not self.id and not self.sla_due_at:
            from datetime import timedelta
            from django.utils import timezone
            
            now = timezone.now()
            if self.priority == 1: # High - 60 mins
                self.sla_due_at = now + timedelta(minutes=60)
            elif self.priority == 2: # Medium - 120 mins
                self.sla_due_at = now + timedelta(minutes=120)
            else: # Low - 1 day
                self.sla_due_at = now + timedelta(days=1)
        
        super().save(*args, **kwargs)

    def __str__(self):
        return self.subject

class Comment(models.Model):
    ticket = models.ForeignKey(Ticket, on_delete=models.CASCADE, related_name="comments")
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    comment = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username}: {self.comment[:20]}"
