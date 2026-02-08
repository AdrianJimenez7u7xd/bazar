from django.db import models
from customers.models import Cliente
from products.models import Producto

class Venta(models.Model):
    METODO_PAGO_CHOICES = [
        ('efectivo', 'Efectivo'),
        ('tarjeta', 'Tarjeta'),
        ('transferencia', 'Transferencia'),
    ]
    
    cliente = models.ForeignKey(Cliente, on_delete=models.SET_NULL, null=True, blank=True, related_name='ventas')
    fecha = models.DateTimeField(auto_now_add=True)
    subtotal = models.FloatField(default=0)
    descuento = models.FloatField(default=0)  # Percentage discount (0-100)
    total = models.FloatField(default=0)
    metodo_pago = models.CharField(max_length=20, choices=METODO_PAGO_CHOICES, default='efectivo')
    notas = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"Venta #{self.id} - ${self.total}"

    class Meta:
        ordering = ['-fecha']
        verbose_name_plural = 'Ventas'


class DetalleVenta(models.Model):
    venta = models.ForeignKey(Venta, on_delete=models.CASCADE, related_name='detalles')
    producto = models.ForeignKey(Producto, on_delete=models.CASCADE, related_name='ventas')
    cantidad = models.IntegerField(default=1)
    precio_unitario = models.FloatField(default=0)

    @property
    def subtotal(self):
        return self.cantidad * self.precio_unitario

    def __str__(self):
        return f"{self.cantidad} x {self.producto.nombre}"

    class Meta:
        verbose_name_plural = 'Detalles de Venta'
