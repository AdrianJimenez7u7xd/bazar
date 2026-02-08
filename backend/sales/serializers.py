from rest_framework import serializers
from .models import Venta, DetalleVenta

class DetalleVentaSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source='producto.nombre', read_only=True)
    producto_imagen = serializers.ImageField(source='producto.imagen', read_only=True)
    subtotal = serializers.FloatField(read_only=True)
    
    class Meta:
        model = DetalleVenta
        fields = ['id', 'producto', 'producto_nombre', 'producto_imagen', 'cantidad', 'precio_unitario', 'subtotal']


class VentaSerializer(serializers.ModelSerializer):
    cliente_nombre = serializers.CharField(source='cliente.nombre', read_only=True)
    detalles = DetalleVentaSerializer(many=True, read_only=True)
    
    class Meta:
        model = Venta
        fields = ['id', 'cliente', 'cliente_nombre', 'fecha', 'subtotal', 'descuento', 'total', 'metodo_pago', 'notas', 'detalles']
        read_only_fields = ['subtotal', 'total', 'fecha']


class VentaCreateSerializer(serializers.ModelSerializer):
    detalles = DetalleVentaSerializer(many=True)
    
    class Meta:
        model = Venta
        fields = ['cliente', 'metodo_pago', 'notas', 'descuento', 'detalles']
    
    def validate_detalles(self, value):
        """Validate that we have enough stock for each product"""
        for detalle in value:
            producto = detalle.get('producto')
            cantidad = detalle.get('cantidad', 1)
            if producto.stock_disponible < cantidad:
                raise serializers.ValidationError(
                    f"No hay suficiente stock de '{producto.nombre}'. "
                    f"Disponible: {producto.stock_disponible}, Solicitado: {cantidad}"
                )
        return value
    
    def create(self, validated_data):
        detalles_data = validated_data.pop('detalles')
        descuento = validated_data.get('descuento', 0)
        venta = Venta.objects.create(**validated_data)
        
        subtotal = 0
        for detalle_data in detalles_data:
            detalle = DetalleVenta.objects.create(venta=venta, **detalle_data)
            subtotal += detalle.subtotal
            # Decrement product stock
            producto = detalle.producto
            producto.stock_actual -= detalle.cantidad
            producto.save()
        
        venta.subtotal = subtotal
        # Apply discount (percentage)
        venta.total = subtotal * (1 - descuento / 100)
        venta.save()
        return venta
