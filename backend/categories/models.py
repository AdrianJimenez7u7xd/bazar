from django.db import models

def category_image_path(instance, filename):
    return f'categories/{instance.nombre}/{filename}'

class CategoriaProducto(models.Model):
    nombre = models.CharField(max_length=255)
    descripcion = models.TextField(blank=True, null=True)
    imagen = models.ImageField(upload_to=category_image_path, blank=True, null=True)

    def __str__(self):
        return self.nombre

    class Meta:
        ordering = ['nombre']
        verbose_name = 'Categoría de Producto'
        verbose_name_plural = 'Categorías de Productos'
