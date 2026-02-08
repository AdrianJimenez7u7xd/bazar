from rest_framework import serializers
from .models import Producto
from categories.models import CategoriaProducto

class ProductoSerializer(serializers.ModelSerializer):
    categoria_nombre = serializers.CharField(source='categoria.nombre', read_only=True)
    stock_disponible = serializers.IntegerField(read_only=True)
    
    class Meta:
        model = Producto
        fields = ['id', 'nombre', 'categoria', 'categoria_nombre', 'descripcion', 
                  'es_manualidad', 'costo_base', 'precio_venta', 'stock_actual', 
                  'stock_apartado', 'stock_disponible', 'imagen', 'created_at']
        read_only_fields = ['stock_apartado', 'created_at']
