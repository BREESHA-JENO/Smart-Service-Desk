from django.urls import path
from .views import RAGSearchView, agent_suggestions

urlpatterns = [
    path("search/", RAGSearchView.as_view()),
    path("agent-suggestions/", agent_suggestions),
]
