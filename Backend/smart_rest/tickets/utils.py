from django.db.models import Count, Q
from accounts.models import User

def auto_assign_agent(ticket):
    agents = (
        User.objects
        .filter(role=3, assigned_queue=ticket.queue)
        .annotate(
            open_tickets=Count(
                "assigned_tickets",
                filter=Q(assigned_tickets__status=1)
            )
        )
        .order_by("open_tickets")
    )

    if agents.exists():
        ticket.assigned_user = agents.first()
        ticket.save()
