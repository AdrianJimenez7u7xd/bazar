import os
import django
from django.db import connection

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'bazar_api.settings')
django.setup()

with connection.cursor() as cursor:
    cursor.execute("SET FOREIGN_KEY_CHECKS = 0;")
    cursor.execute("SHOW TABLES;")
    tables = cursor.fetchall()
    for table in tables:
        table_name = table[0]
        print(f"Dropping table {table_name}")
        cursor.execute(f"DROP TABLE {table_name};")
    cursor.execute("SET FOREIGN_KEY_CHECKS = 1;")
    print("All tables dropped.")
