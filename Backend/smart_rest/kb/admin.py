from django.contrib import admin
from .models import FAQ, KnowledgeBase, CannedResponse

admin.site.register(FAQ)
admin.site.register(KnowledgeBase)
admin.site.register(CannedResponse)
