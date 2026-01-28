from rest_framework import serializers
from .models import Ticket, Comment

class CommentSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = Comment
        fields = ["id", "user_name", "comment", "created_at"]

class TicketSerializer(serializers.ModelSerializer):
    comments = CommentSerializer(many=True, read_only=True)
    created_user_name = serializers.CharField(source="created_user.username", read_only=True)
    assigned_user_name = serializers.CharField(
        source="assigned_user.username", read_only=True, allow_null=True
    )

    class Meta:
        model = Ticket
        fields = [
            "id",
            "subject",
            "description",
            "queue",
            "priority",
            "status",
            "created_user_name",
            "assigned_user_name",
            "comments",
            "created_at",
        ]
