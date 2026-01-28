from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from django.db.models import Count, Avg, F, Q
from django.utils import timezone
from datetime import timedelta
import json

class AdminStatsView(APIView):
    def get_permissions(self):
        from .permissions import IsAdmin
        return [IsAuthenticated(), IsAdmin()]

    def get(self, request):
        from .models import User, LeaveRequest
        from tickets.models import Ticket
        from kb.models import KnowledgeBase, FAQ
        try:
            stats = {
                "totalStaff": User.objects.filter(role__in=[1, 3], is_active=True).count(),
                "openTickets": Ticket.objects.filter(status=1).count(),
                "pendingLeaves": LeaveRequest.objects.filter(status=0).count(),
                "kbArticles": KnowledgeBase.objects.filter(is_active=True).count(),
                "faqCount": FAQ.objects.filter(is_active=True).count(),
                "csatScore": 95 
            }
            
            # Fetch Recent Tickets (Top 5)
            recent_tickets = Ticket.objects.all().order_by('-created_at')[:5]
            stats["recentTickets"] = [
                {
                    "id": t.id,
                    "title": t.subject,
                    "status": t.get_status_display(), # Assuming get_status_display works or map manually
                    "agent": t.assigned_user.username if t.assigned_user else "Unassigned",
                    "createdAt": t.created_at
                }
                for t in recent_tickets
            ]
            
            # Fetch Recent Leaves (Top 5)
            from .serializers import LeaveRequestSerializer
            recent_leaves = LeaveRequest.objects.all().order_by('-created_at')[:5]
            stats["recentLeaves"] = [
                {
                    "id": l.id,
                    "employee": l.user.username,
                    "status": l.get_status_display(),
                    "days": (l.end_date - l.start_date).days + 1,
                    "from": l.start_date
                }
                for l in recent_leaves
            ]

            # Generate Basic AI Summary
            from rag_service.rag_engine import llm
            prompt = f"""
            As an AI assistant, provide a 1-sentence summary of the current dashboard health.
            Stats: {stats['openTickets']} open tickets, {stats['pendingLeaves']} pending leaves, {stats['totalStaff']} active staff.
            """
            try:
                summary = llm.invoke(prompt).content.strip()
                stats["aiSummary"] = summary
            except:
                stats["aiSummary"] = "System operating within normal parameters. Monitor open tickets for SLA compliance."

            return Response(stats)
        except Exception as e:
            import traceback
            traceback.print_exc()
            return Response({"error": str(e)}, status=500)

class StaffToggleActiveView(APIView):
    def get_permissions(self):
        return [IsAuthenticated(), IsAdminUser()]

    def patch(self, request, id):
        try:
            user = User.objects.get(id=id)
            # Toggle is_active
            user.is_active = not user.is_active
            user.save()
            return Response({
                "message": "User status updated", 
                "is_active": user.is_active
            })
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=404)

# List all staff (admin + agent)
class StaffListView(APIView):
    permission_classes = [IsAuthenticated, IsAdminUser]

    def get_permissions(self):
        return [IsAuthenticated(), IsAdminUser()]

    def get(self, request):
        from .models import User
        role = request.GET.get("role")  # optional filter by role
        search = request.GET.get("search", "")

        staff = User.objects.all()  # Allow all roles (1=Admin, 2=User, 3=Agent)
        if role:
            try:
                role_int = int(role)
                staff = staff.filter(role=role_int)
            except ValueError:
                pass
        if search:
            staff = staff.filter(username__icontains=search)

        from .admin_serializers import StaffSerializer
        serializer = StaffSerializer(staff, many=True)
        return Response(serializer.data)


# Retrieve / Update single staff
class StaffDetailView(generics.RetrieveUpdateAPIView):
    def get_permissions(self):
        return [IsAuthenticated(), IsAdminUser()]
    
    def get_queryset(self):
        from .models import User
        return User.objects.all()
    
    def get_serializer_class(self):
        from .admin_serializers import StaffSerializer
        return StaffSerializer

    lookup_field = "id"



class AdminLeaveRequestView(APIView):
    def get_permissions(self):
        return [IsAuthenticated(), IsAdminUser()]

    def get(self, request):
        from .models import LeaveRequest
        from .serializers import LeaveRequestSerializer
        leaves = LeaveRequest.objects.all().order_by('-created_at')
        serializer = LeaveRequestSerializer(leaves, many=True)
        serializer = LeaveRequestSerializer(leaves, many=True)
        return Response(serializer.data)

class AdminLeaveStatusView(APIView):
    def get_permissions(self):
        return [IsAuthenticated(), IsAdminUser()]

    def patch(self, request, id):
        from .models import LeaveRequest, Notification
        try:
            leave = LeaveRequest.objects.get(id=id)
            old_status = leave.status
            new_status = request.data.get('status')
            leave.status = new_status
            leave.save()

            # Trigger Notification
            status_text = "Approved" if int(new_status) == 1 else "Rejected"
            Notification.objects.create(
                user=leave.user,
                message=f"Your leave request from {leave.start_date} to {leave.end_date} has been {status_text}.",
                link="/profile" # Or where they can see leave history
            )

            return Response({'message': 'Status updated'})
        except LeaveRequest.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)


