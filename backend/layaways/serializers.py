from rest_framework import serializers
from .models import Apartado, DetalleApartado, PagoApartado

class PagoApartadoSerializer(serializers.ModelSerializer):
    class Meta:
        model = PagoApartado
        fields = ['id', 'apartado', 'monto', 'fecha', 'notas']
        read_only_fields = ['fecha']


class DetalleApartadoSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source='producto.nombre', read_only=True)
    producto_imagen = serializers.ImageField(source='producto.imagen', read_only=True)
    subtotal = serializers.FloatField(read_only=True)
    
    class Meta:
        model = DetalleApartado
        fields = ['id', 'producto', 'producto_nombre', 'producto_imagen', 'cantidad', 'precio_unitario', 'subtotal']


class ApartadoSerializer(serializers.ModelSerializer):
    cliente_nombre = serializers.CharField(source='cliente.nombre', read_only=True)
    detalles = DetalleApartadoSerializer(many=True, read_only=True)
    pagos = PagoApartadoSerializer(many=True, read_only=True)
    progreso = serializers.SerializerMethodField()
    
    class Meta:
        model = Apartado
        fields = ['id', 'cliente', 'cliente_nombre', 'subtotal', 'descuento', 'total', 'enganche', 
                  'saldo_pendiente', 'estado', 'fecha_inicio', 'fecha_limite', 'notas', 
                  'detalles', 'pagos', 'progreso']
        read_only_fields = ['subtotal', 'total', 'saldo_pendiente', 'fecha_inicio']
    
    def get_progreso(self, obj):
        if obj.total == 0:
            return 100
        pagado = obj.total - obj.saldo_pendiente
        return round((pagado / obj.total) * 100, 1)


class ApartadoCreateSerializer(serializers.ModelSerializer):
    detalles = DetalleApartadoSerializer(many=True)
    
    class Meta:
        model = Apartado
        fields = ['cliente', 'enganche', 'descuento', 'fecha_limite', 'notas', 'detalles']
    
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
        enganche = validated_data.get('enganche', 0)
        
        apartado = Apartado.objects.create(**validated_data)
        
        subtotal = 0
        for detalle_data in detalles_data:
            detalle = DetalleApartado.objects.create(apartado=apartado, **detalle_data)
            subtotal += detalle.subtotal
            # Reserve stock
            producto = detalle.producto
            producto.stock_apartado += detalle.cantidad
            producto.save()
        
        apartado.subtotal = subtotal
        apartado.total = subtotal * (1 - descuento / 100)
        apartado.saldo_pendiente = apartado.total - enganche
        apartado.save()
        
        return apartado
