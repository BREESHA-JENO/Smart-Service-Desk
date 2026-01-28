from rest_framework.permissions import BasePermission

class IsAgent(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 3

class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 1

class IsAdminOrAgent(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated and
            request.user.role in [1, 3]
        )

from rest_framework import permissions

class IsAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.role == 1)

class IsAgent(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.role == 3)

class IsUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.role == 2)
