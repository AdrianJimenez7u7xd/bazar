from django.db import models
from customers.models import Cliente
from products.models import Producto

class Apartado(models.Model):
    ESTADO_CHOICES = [
        ('activo', 'Activo'),
        ('pagado', 'Pagado'),
        ('cancelado', 'Cancelado'),
        ('vencido', 'Vencido'),
    ]
    
    cliente = models.ForeignKey(Cliente, on_delete=models.CASCADE, related_name='apartados')
    subtotal = models.FloatField(default=0)
    descuento = models.FloatField(default=0)  # Percentage discount (0-100)
    total = models.FloatField(default=0)
    enganche = models.FloatField(default=0)  # Down payment
    saldo_pendiente = models.FloatField(default=0)  # Remaining balance
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES, default='activo')
    fecha_inicio = models.DateTimeField(auto_now_add=True)
    fecha_limite = models.DateField(null=True, blank=True)
    notas = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"Apartado #{self.id} - ${self.total}"

    def actualizar_saldo(self):
        total_pagos = sum(p.monto for p in self.pagos.all())
        self.saldo_pendiente = self.total - self.enganche - total_pagos
        if self.saldo_pendiente <= 0:
            self.saldo_pendiente = 0
            self.estado = 'pagado'
            # Release reserved stock and decrement actual stock (product is now sold)
            for detalle in self.detalles.all():
                producto = detalle.producto
                producto.stock_apartado -= detalle.cantidad
                producto.stock_actual -= detalle.cantidad
                producto.save()
        self.save()

    def cancelar(self):
        """Cancel layaway and release reserved stock"""
        if self.estado == 'activo':
            self.estado = 'cancelado'
            for detalle in self.detalles.all():
                producto = detalle.producto
                producto.stock_apartado -= detalle.cantidad
                producto.save()
            self.save()

    class Meta:
        ordering = ['-fecha_inicio']
        verbose_name_plural = 'Apartados'


class DetalleApartado(models.Model):
    apartado = models.ForeignKey(Apartado, on_delete=models.CASCADE, related_name='detalles')
    producto = models.ForeignKey(Producto, on_delete=models.CASCADE, related_name='apartados')
    cantidad = models.IntegerField(default=1)
    precio_unitario = models.FloatField(default=0)

    @property
    def subtotal(self):
        return self.cantidad * self.precio_unitario

    def __str__(self):
        return f"{self.cantidad} x {self.producto.nombre}"

    class Meta:
        verbose_name_plural = 'Detalles de Apartado'


class PagoApartado(models.Model):
    apartado = models.ForeignKey(Apartado, on_delete=models.CASCADE, related_name='pagos')
    monto = models.FloatField()
    fecha = models.DateTimeField(auto_now_add=True)
    notas = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"Pago ${self.monto} - Apartado #{self.apartado.id}"

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        self.apartado.actualizar_saldo()

    class Meta:
        ordering = ['-fecha']
        verbose_name_plural = 'Pagos de Apartado'
