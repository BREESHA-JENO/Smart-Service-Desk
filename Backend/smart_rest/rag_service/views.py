# rag_service/views.py
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.decorators import api_view
from .rag_engine import rag_search

class RAGSearchView(APIView):
    authentication_classes = []  # Public
    permission_classes = []      # Public

    def post(self, request):
        query = request.data.get("query", "").strip()
        if not query:
            return Response({"error": "Query is required."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            answer = rag_search(query)
            return Response({"answer": answer})
        except Exception as e:
            return Response(
                {"error": "Failed to fetch answer.", "details": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

@api_view(["POST"])
def agent_suggestions(request):
    query = request.data.get("query", "").strip()
    if not query:
        return Response({"error": "Query is required."}, status=status.HTTP_400_BAD_REQUEST)
    try:
        suggestions = rag_search(query)
        return Response({"suggestions": suggestions})
    except Exception as e:
        return Response({"error": "Failed to fetch suggestions.", "details": str(e)},
                        status=status.HTTP_500_INTERNAL_SERVER_ERROR)
