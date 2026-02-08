from rest_framework import serializers
from .models import Compra, DetalleCompraMaterial, DetalleCompraProducto
from products.models import Producto

class DetalleCompraMaterialSerializer(serializers.ModelSerializer):
    material_nombre = serializers.CharField(source='material.nombre', read_only=True)
    subtotal = serializers.FloatField(read_only=True)
    
    class Meta:
        model = DetalleCompraMaterial
        fields = ['id', 'material', 'material_nombre', 'cantidad', 'precio_unitario', 'subtotal']


class DetalleCompraProductoSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(read_only=True)
    subtotal = serializers.FloatField(read_only=True)
    
    class Meta:
        model = DetalleCompraProducto
        fields = ['id', 'producto', 'producto_nombre', 'nombre_nuevo', 'categoria_nueva', 
                  'cantidad', 'costo_unitario', 'precio_venta', 'subtotal']


class CompraSerializer(serializers.ModelSerializer):
    proveedor_nombre = serializers.CharField(source='proveedor.nombre', read_only=True)
    detalles_material = DetalleCompraMaterialSerializer(many=True, read_only=True)
    detalles_producto = DetalleCompraProductoSerializer(many=True, read_only=True)
    
    class Meta:
        model = Compra
        fields = ['id', 'proveedor', 'proveedor_nombre', 'tipo', 'fecha', 'total', 'notas', 'imagen',
                  'detalles_material', 'detalles_producto']
        read_only_fields = ['total', 'fecha']


import json

class CompraCreateMaterialSerializer(serializers.ModelSerializer):
    detalles = DetalleCompraMaterialSerializer(many=True)
    
    class Meta:
        model = Compra
        fields = ['proveedor', 'notas', 'imagen', 'detalles']
    
    def to_internal_value(self, data):
        # Handle details as JSON string for multipart upload
        if hasattr(data, 'dict'):
            data = data.dict()
        else:
            data = data.copy()

        if 'detalles' in data and isinstance(data['detalles'], str):
            import json
            try:
                data['detalles'] = json.loads(data['detalles'])
            except ValueError:
                pass
        return super().to_internal_value(data)

    def create(self, validated_data):
        detalles_data = validated_data.pop('detalles')
        compra = Compra.objects.create(tipo='materiales', **validated_data)
        
        total = 0
        for detalle_data in detalles_data:
            detalle = DetalleCompraMaterial.objects.create(compra=compra, **detalle_data)
            total += detalle.subtotal
            # Update material stock
            material = detalle.material
            material.stock_actual += detalle.cantidad
            material.save()
        
        compra.total = total
        compra.save()
        return compra


class CompraCreateProductoSerializer(serializers.ModelSerializer):
    detalles = DetalleCompraProductoSerializer(many=True)
    
    class Meta:
        model = Compra
        fields = ['proveedor', 'notas', 'imagen', 'detalles']
    
    def to_internal_value(self, data):
        # Handle details as JSON string for multipart upload
        # If it's a QueryDict (from multipart), convert to dict to allow setting list values
        if hasattr(data, 'dict'):
            data = data.dict()
        else:
            data = data.copy()
            
        if 'detalles' in data and isinstance(data['detalles'], str):
            import json
            try:
                data['detalles'] = json.loads(data['detalles'])
            except ValueError:
                pass
        return super().to_internal_value(data)

    def create(self, validated_data):
        detalles_data = validated_data.pop('detalles')
        compra = Compra.objects.create(tipo='productos', **validated_data)
        
        total = 0
        for detalle_data in detalles_data:
            producto_existente = detalle_data.get('producto')
            nombre_nuevo = detalle_data.get('nombre_nuevo')
            categoria_nueva = detalle_data.get('categoria_nueva')
            cantidad = detalle_data.get('cantidad', 1)
            costo = detalle_data.get('costo_unitario', 0)
            precio = detalle_data.get('precio_venta', 0)
            
            detalle = DetalleCompraProducto.objects.create(compra=compra, **detalle_data)
            total += detalle.subtotal
            
            if producto_existente:
                # Increment stock of existing product
                producto_existente.stock_actual += cantidad
                producto_existente.costo_base = costo  # Update cost
                producto_existente.precio_venta = precio  # Update price
                producto_existente.save()
            else:
                # Create new product type with initial stock
                Producto.objects.create(
                    nombre=nombre_nuevo or 'Producto sin nombre',
                    categoria=categoria_nueva,
                    costo_base=costo,
                    precio_venta=precio,
                    stock_actual=cantidad,
                )
        
        compra.total = total
        compra.save()
        return compra
