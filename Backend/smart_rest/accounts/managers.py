from django.contrib.auth.models import UserManager

class CustomUserManager(UserManager):

    def create_user(self, username, password=None, **extra_fields):
        if not username:
            raise ValueError("The Username must be set")

        # Default role = User
        extra_fields.setdefault("role", 2)

        user = self.model(username=username, **extra_fields)
        user.set_password(password)  
        user.save(using=self._db)
        return user

    def create_superuser(self, username, email=None, password=None, **extra_fields):
        extra_fields.setdefault("role", 1)  # Admin
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)

        if extra_fields.get("role") != 1:
            raise ValueError("Superuser must have role = Admin")

        return super().create_superuser(username, email, password, **extra_fields)
