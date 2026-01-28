from django.urls import path
from .views import *

urlpatterns = [
    path("faqs/", public_faqs),             # Public FAQ
    path("faqs/admin/", admin_list_faqs),   # Admin FAQ
    path("faqs/create/", create_faq),
    path("faqs/<int:faq_id>/", update_faq),
    path("kb/", list_kb),                    # Public KB
    path("kb/admin/", admin_list_kb),        # Admin KB
    path("kb/add/", add_kb),
    path("kb/<int:kb_id>/", update_kb),
    path("canned/", canned_responses),
]
