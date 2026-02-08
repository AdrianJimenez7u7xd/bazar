from django.db import models
from categories.models import CategoriaProducto

def product_image_path(instance, filename):
    return f'products/{instance.nombre}/{filename}'

class Producto(models.Model):
    nombre = models.CharField(max_length=255)
    categoria = models.ForeignKey(CategoriaProducto, on_delete=models.SET_NULL, null=True, blank=True, related_name='productos')
    descripcion = models.TextField(blank=True, null=True)
    es_manualidad = models.BooleanField(default=False)
    costo_base = models.FloatField(default=0)
    precio_venta = models.FloatField(default=0)
    stock_actual = models.IntegerField(default=0)
    stock_apartado = models.IntegerField(default=0)  # Reserved by layaways
    imagen = models.ImageField(upload_to=product_image_path, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def stock_disponible(self):
        """Stock available for sale (total - reserved)"""
        return self.stock_actual - self.stock_apartado

    def __str__(self):
        return f"{self.nombre} (Stock: {self.stock_disponible})"

    class Meta:
        ordering = ['nombre']
        verbose_name_plural = 'Productos'
