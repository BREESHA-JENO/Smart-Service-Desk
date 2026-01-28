from django.urls import path
from .admin_views import (
    StaffListView, StaffDetailView, AdminLeaveRequestView,
    AdminLeaveStatusView, AdminStatsView, StaffToggleActiveView
)

def get_admin_urlpatterns():
    return [
        path("stats/", AdminStatsView.as_view(), name="admin-stats"),
        path("staff/", StaffListView.as_view(), name="staff-list"),
        path("staff/<int:id>/", StaffDetailView.as_view(), name="staff-detail"),
        path("staff/<int:id>/toggle-active/", StaffToggleActiveView.as_view(), name="staff-toggle-active"),
        path("leaves/", AdminLeaveRequestView.as_view()),
        path("leaves/<int:id>/status/", AdminLeaveStatusView.as_view()),
    ]

urlpatterns = get_admin_urlpatterns()
