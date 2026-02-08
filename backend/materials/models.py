from django.db import models

def material_image_path(instance, filename):
    return f'materials/{instance.nombre}/{filename}'

class Material(models.Model):
    nombre = models.CharField(max_length=255)
    unidad_medida = models.CharField(max_length=50, blank=True, null=True)  # kg, piezas, metros, etc.
    stock_actual = models.FloatField(default=0)
    precio_unitario_promedio = models.FloatField(default=0)
    imagen = models.ImageField(upload_to=material_image_path, blank=True, null=True)

    def __str__(self):
        return f"{self.nombre} ({self.unidad_medida})"

    class Meta:
        ordering = ['nombre']
        verbose_name_plural = 'Materiales'
