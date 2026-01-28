from django.urls import path
from .views import (
    TicketDetailView,
    TicketStatusUpdateView,
    agent_queue,
    ticket_stats,
    add_comment,
    ticket_comments,
    CreateTicketView,
    TicketListView,
    predict_ticket
)

urlpatterns = [
    path("", TicketListView.as_view(), name="ticket-list"),
    path("<int:id>/", TicketDetailView.as_view(), name="ticket-detail"),
    path("<int:id>/status/", TicketStatusUpdateView.as_view(), name="ticket-status-update"),
    path("queue/", agent_queue, name="agent-queue"),
    path("stats/", ticket_stats, name="ticket-stats"),
    path("<int:ticket_id>/comment/", add_comment, name="add-comment"),
    path("create/", CreateTicketView.as_view()),
    path("<int:ticket_id>/comments/", ticket_comments, name="ticket-comments"),
    path("predict/", predict_ticket, name="ticket-predict"),
]
