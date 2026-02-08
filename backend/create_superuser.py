import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'bazar_api.settings')
django.setup()

from django.contrib.auth import get_user_model
User = get_user_model()

if not User.objects.filter(email='admin@bazar.com').exists():
    User.objects.create_superuser('admin', 'admin@bazar.com', 'admin123')
    print("Superuser created: admin@bazar.com / admin123")
else:
    print("Superuser already exists")
