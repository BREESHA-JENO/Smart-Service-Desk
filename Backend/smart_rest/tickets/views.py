from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Ticket, Comment
from .serializers import TicketSerializer, CommentSerializer
from accounts.permissions import IsAdmin, IsAgent, IsUser
from django.db.models import Q
from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.permissions import IsAuthenticated
import datetime
from django.db.models import Count
from accounts.models import User

# -------------------------
# Helper: Auto-assign ticket to agent with least load in that queue
# -------------------------
def auto_assign_agent(ticket):
    # Get all agents assigned to this ticket's queue
    agents = User.objects.filter(role=3, is_active=True, assigned_queue=ticket.queue)
    
    if not agents.exists():
        return  # No agents available for this queue

    # Find agent with least tickets assigned TODAY
    today = datetime.date.today()
    
    # Annotate agents with count of tickets assigned today
    # We use a subquery or just annotation if related name exists
    agent_loads = agents.annotate(
        load=Count('assigned_tickets', filter=Q(assigned_tickets__created_at__date=today))
    ).order_by('load')

    # Pick the one with the least load
    best_agent = agent_loads.first()
    
    if best_agent:
        ticket.assigned_user = best_agent
        ticket.save()

class TicketViewSet(viewsets.ModelViewSet):
    queryset = Ticket.objects.all()
    serializer_class = TicketSerializer

    def get_permissions(self):
        if self.action in ['create']:
            return [IsUser()]
        if self.action in ['update', 'partial_update']:
            return [IsAgent()]
        return super().get_permissions()

    def get_queryset(self):
        user = self.request.user
        role = user.role
        queryset = super().get_queryset()
        if role == 2:  # User
            return queryset.filter(created_user=user)
        if role == 3:  # Agent
            return queryset.filter(Q(assigned_user=user) | Q(assigned_user__isnull=True))
        return queryset

    @action(detail=True, methods=['post'])
    def comment(self, request, pk=None):
        ticket = self.get_object()
        serializer = CommentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(ticket=ticket, user=request.user)
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
# # -------------------------
# # Agent-only permission
# # -------------------------
class IsAgent(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 3

# -------------------------
# Ticket detail with comments
# -------------------------
class TicketDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated] # Allow Users too
    serializer_class = TicketSerializer
    lookup_field = "id"

    def get_queryset(self):
        user = self.request.user
        if user.role == 1 or user.role == 3: # Admin or Agent
            return Ticket.objects.all()
        return Ticket.objects.filter(created_user=user) # User sees own tickets

# -------------------------
# Update ticket status
# -------------------------
class TicketStatusUpdateView(generics.UpdateAPIView):
    permission_classes = [permissions.IsAuthenticated, IsAgent]
    queryset = Ticket.objects.all()
    serializer_class = TicketSerializer
    lookup_field = "id"

    def patch(self, request, *args, **kwargs):
        ticket = self.get_object()
        status_val = request.data.get("status")
        queue_val = request.data.get("queue")
        priority_val = request.data.get("priority")
        
        if status_val:
            if int(status_val) not in [1, 2]:
                return Response({"error": "Invalid status"}, status=status.HTTP_400_BAD_REQUEST)
            ticket.status = status_val

        if queue_val:
            ticket.queue = queue_val
        if priority_val:
            ticket.priority = priority_val

        ticket.save()
        serializer = self.get_serializer(ticket)
        return Response(serializer.data)

# -------------------------
# Agent queue with optional filters
# -------------------------
@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated, IsAgent])
def agent_queue(request):
    queryset = Ticket.objects.all()
    agent = request.user
    # NOTE: We removed the strict assigned_queue filter to allow Agents to see all tickets.
    # If we want to default to their queue, we should do it only if no filters are applied.
     
    
    # Auto-assign if needed (optional optimization: only do this for filtered queryset)
    # Auto-assign if needed
    for ticket in queryset:
        if not ticket.assigned_user:
            auto_assign_agent(ticket)
            
    req_type = request.GET.get("type")
    priority = request.GET.get("priority")
    status_val = request.GET.get("status")
    date_val = request.GET.get("date") # NEW: Date filter

    if req_type:
        queryset = queryset.filter(queue=req_type)
    if priority:
        queryset = queryset.filter(priority=priority)
    if status_val:
        queryset = queryset.filter(status=status_val)
    if date_val:
        # Filter by created date
        queryset = queryset.filter(created_at__date=date_val)

    # Sort: High Priority (1) -> Low Priority (3), then by Date Descending
    queryset = queryset.order_by('priority', '-created_at')

    serializer = TicketSerializer(queryset, many=True)
    return Response(serializer.data)

# -------------------------
# Dashboard stats
# -------------------------
@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated, IsAgent])
def ticket_stats(request):
    total_open = Ticket.objects.filter(status=1).count()
    total_closed = Ticket.objects.filter(status=2).count()
    today_queue = Ticket.objects.filter(created_at__date=datetime.date.today()).count()

    # Optional: count tickets per queue today
    queues = Ticket.QUEUE_CHOICES
    today_queue_by_type = [
        {"queue": name, "count": Ticket.objects.filter(queue=key, created_at__date=datetime.date.today()).count()}
        for key, name in queues
    ]

    return Response({
        "open": total_open,
        "closed": total_closed,
        "todayQueue": today_queue,
        "todayQueueByType": today_queue_by_type
    })

# -------------------------
# Add comment to ticket
# -------------------------
@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated, IsAgent])
def add_comment(request, ticket_id):
    try:
        ticket = Ticket.objects.get(id=ticket_id)
    except Ticket.DoesNotExist:
        return Response({"error": "Ticket not found"}, status=status.HTTP_404_NOT_FOUND)

    comment_text = request.data.get("comment")
    if not comment_text:
        return Response({"error": "Comment text is required"}, status=status.HTTP_400_BAD_REQUEST)

    comment = Comment.objects.create(ticket=ticket, user=request.user, comment=comment_text)
    serializer = CommentSerializer(comment)
    return Response(serializer.data, status=status.HTTP_201_CREATED)

@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def ticket_comments(request, ticket_id):
    try:
        ticket = Ticket.objects.get(id=ticket_id)
    except Ticket.DoesNotExist:
        return Response({"error": "Ticket not found"}, status=404)

    comments = ticket.comments.all().order_by("created_at")
    serializer = CommentSerializer(comments, many=True)
    return Response(serializer.data)


class CreateTicketView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = TicketSerializer(data=request.data)
        if serializer.is_valid():
            ticket = serializer.save(created_user=request.user)
            
            # 🔥 AUTO ASSIGN AGENT HERE
            auto_assign_agent(ticket)

            return Response(
                TicketSerializer(ticket).data,
                status=status.HTTP_201_CREATED
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class TicketListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            user = request.user
            if user.role == 1: # Admin sees all
                tickets = Ticket.objects.all().order_by('-created_at')
            else:
                tickets = Ticket.objects.filter(created_user=user).order_by('-created_at')
            serializer = TicketSerializer(tickets, many=True)
            return Response(serializer.data)
        except Exception as e:
            import traceback
            traceback.print_exc()
            return Response({"error": str(e)}, status=500)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def predict_ticket(request):
    description = request.data.get("description", "")
    if not description:
        return Response({"error": "Description is required"}, status=400)
    
    # Use RAG engine classifier
    from rag_service.rag_engine import classify_ticket
    try:
        queue, priority = classify_ticket(description)
        
        p_map = {1: "High", 2: "Medium", 3: "Low"}
        q_map = {1: "HR", 2: "IT", 3: "Facilities"}
        
        return Response({
            "queue": q_map.get(queue, "General"),
            "queue_id": queue,
            "priority": p_map.get(priority, "Medium"),
            "priority_id": priority,
        })
    except Exception as e:
        print(f"Prediction error: {e}")
        # Return defaults (General/Medium)
        return Response({
            "queue": "General", 
            "queue_id": 4, 
            "priority": "Medium", 
            "priority_id": 2
        })