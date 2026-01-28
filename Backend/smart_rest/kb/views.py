from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import FAQ, KnowledgeBase, CannedResponse
from .serializers import *
from accounts.permissions import IsAdmin, IsAdminOrAgent

# ------------------ FAQ ------------------
@api_view(["GET"])
@permission_classes([AllowAny])
def public_faqs(request):
    faqs = FAQ.objects.filter(is_active=True)
    return Response(FAQSerializer(faqs, many=True).data)

@api_view(["GET"])
@permission_classes([IsAdmin])
def admin_list_faqs(request):
    faqs = FAQ.objects.all()
    return Response(FAQSerializer(faqs, many=True).data)

@api_view(["POST"])
@permission_classes([IsAdmin])
def create_faq(request):
    serializer = FAQSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)

@api_view(["PUT"])
@permission_classes([IsAdmin])
def update_faq(request, faq_id):
    faq = get_object_or_404(FAQ, id=faq_id)
    serializer = FAQSerializer(faq, data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)

@api_view(["DELETE"])
@permission_classes([IsAdmin])
def delete_faq(request, faq_id):
    faq = get_object_or_404(FAQ, id=faq_id)
    faq.is_active = False
    faq.save()
    return Response({"message": "FAQ deactivated"})


# ------------------ KB ------------------
@api_view(["GET"])
@permission_classes([AllowAny])
def list_kb(request):
    kb = KnowledgeBase.objects.filter(is_active=True)
    return Response(KnowledgeBaseSerializer(kb, many=True).data)

@api_view(["GET"])
@permission_classes([IsAdmin])
def admin_list_kb(request):
    kb = KnowledgeBase.objects.all()
    return Response(KnowledgeBaseSerializer(kb, many=True).data)

@api_view(["POST"])
@permission_classes([IsAdmin])
def add_kb(request):
    serializer = KnowledgeBaseSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)

@api_view(["PUT"])
@permission_classes([IsAdmin])
def update_kb(request, kb_id):
    kb = get_object_or_404(KnowledgeBase, id=kb_id)
    serializer = KnowledgeBaseSerializer(kb, data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


# ------------------ Canned Responses ------------------
@api_view(["GET"])
@permission_classes([IsAdminOrAgent])
def canned_responses(request):
    data = CannedResponse.objects.filter(is_active=True)
    return Response(CannedResponseSerializer(data, many=True).data)