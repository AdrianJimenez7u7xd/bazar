from django.db import models
from suppliers.models import Proveedor
from materials.models import Material
from products.models import Producto
from categories.models import CategoriaProducto

def purchase_image_path(instance, filename):
    return f'purchases/{instance.fecha.strftime("%Y%m%d")}_{instance.id}/{filename}'

class Compra(models.Model):
    TIPO_CHOICES = [
        ('materiales', 'Materiales'),
        ('productos', 'Productos'),
    ]
    
    proveedor = models.ForeignKey(Proveedor, on_delete=models.SET_NULL, null=True, blank=True, related_name='compras')
    tipo = models.CharField(max_length=20, choices=TIPO_CHOICES, default='materiales')
    fecha = models.DateTimeField(auto_now_add=True)
    total = models.FloatField(default=0)
    notas = models.TextField(blank=True, null=True)
    imagen = models.ImageField(upload_to='purchases/', blank=True, null=True)

    def __str__(self):
        return f"Compra #{self.id} - {self.tipo}"

    def calcular_total(self):
        if self.tipo == 'materiales':
            self.total = sum(d.subtotal for d in self.detalles_material.all())
        else:
            self.total = sum(d.subtotal for d in self.detalles_producto.all())
        self.save()

    class Meta:
        ordering = ['-fecha']
        verbose_name_plural = 'Compras'


class DetalleCompraMaterial(models.Model):
    compra = models.ForeignKey(Compra, on_delete=models.CASCADE, related_name='detalles_material')
    material = models.ForeignKey(Material, on_delete=models.CASCADE, related_name='compras')
    cantidad = models.FloatField(default=1)
    precio_unitario = models.FloatField(default=0)

    @property
    def subtotal(self):
        return self.cantidad * self.precio_unitario

    def __str__(self):
        return f"{self.cantidad} x {self.material.nombre}"

    class Meta:
        verbose_name_plural = 'Detalles de Compra (Material)'


class DetalleCompraProducto(models.Model):
    compra = models.ForeignKey(Compra, on_delete=models.CASCADE, related_name='detalles_producto')
    producto = models.ForeignKey(Producto, on_delete=models.SET_NULL, null=True, blank=True, related_name='compras')
    # For new products that don't exist yet
    nombre_nuevo = models.CharField(max_length=255, blank=True, null=True)
    categoria_nueva = models.ForeignKey(CategoriaProducto, on_delete=models.SET_NULL, null=True, blank=True)
    cantidad = models.IntegerField(default=1)
    costo_unitario = models.FloatField(default=0)
    precio_venta = models.FloatField(default=0)

    @property
    def subtotal(self):
        return self.cantidad * self.costo_unitario

    @property
    def producto_nombre(self):
        if self.producto:
            return self.producto.nombre
        return self.nombre_nuevo or 'Producto nuevo'

    def __str__(self):
        return f"{self.cantidad} x {self.producto_nombre}"

    class Meta:
        verbose_name_plural = 'Detalles de Compra (Producto)'
