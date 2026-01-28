from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.forms import UserCreationForm, UserChangeForm
from .models import User

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ("username", "role", "assigned_queue", "is_active")
    list_filter = ("role", "assigned_queue")
    fieldsets = (
        (None, {"fields": ("username", "password")}),
        ("Role Info", {"fields": ("role", "assigned_queue")}),
        ("Permissions", {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")}),
    )

# Custom UserCreationForm to use with your User model
class CustomUserCreationForm(UserCreationForm):
    class Meta(UserCreationForm.Meta):
        model = User
        fields = ("username", "email", "role")

# Custom UserChangeForm to use with your User model
class CustomUserChangeForm(UserChangeForm):
    class Meta(UserChangeForm.Meta):
        model = User
        fields = ("username", "email", "role", "is_active", "is_staff", "is_superuser")

# Custom UserAdmin
class CustomUserAdmin(BaseUserAdmin):
    add_form = CustomUserCreationForm
    form = CustomUserChangeForm
    model = User

    list_display = ("username", "email", "role", "is_staff", "is_superuser", "is_active")
    list_filter = ("role", "is_staff", "is_superuser", "is_active")
    fieldsets = (
        (None, {"fields": ("username", "email", "password")}),
        ("Permissions", {"fields": ("role", "is_staff", "is_superuser", "is_active", "groups", "user_permissions")}),
    )
    add_fieldsets = (
        (None, {
            "classes": ("wide",),
            "fields": ("username", "email", "role", "password1", "password2", "is_staff", "is_superuser", "is_active"),
        }),
    )
    search_fields = ("username", "email")
    ordering = ("username",)

    def save_model(self, request, obj, form, change):
        if obj.role == 3:  # Agent
            obj.is_staff = True
            obj.is_superuser = False
        elif obj.role == 1:  # Admin
            obj.is_staff = True
            obj.is_superuser = True
        else:  # Regular user
            obj.is_staff = False
            obj.is_superuser = False
        super().save_model(request, obj, form, change)
