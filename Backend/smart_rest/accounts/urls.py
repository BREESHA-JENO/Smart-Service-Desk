from django.urls import path, include

def get_urlpatterns():
    from . import views
    return [
        path('register/', views.RegisterUserView.as_view(), name='register'),
        path('login/', views.LoginView.as_view(), name='login'),
        path("create-agent/", views.AgentCreateView.as_view()),
        path('create-admin/', views.AdminCreateView.as_view()),
        path('leave-requests/', views.LeaveRequestListCreateView.as_view()),
        path('profile/', views.UserProfileView.as_view()),
        path('notifications/', include([
            path('', views.NotificationListView.as_view()),
            path('mark-all-read/', views.NotificationMarkAllReadView.as_view()),
            path('<int:id>/mark-read/', views.NotificationMarkReadView.as_view()),
        ])),
    ]

urlpatterns = get_urlpatterns()
