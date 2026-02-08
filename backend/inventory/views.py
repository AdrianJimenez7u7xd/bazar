from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from django.db.models import Count, Sum, F
from products.models import Producto
from materials.models import Material
from sales.models import Venta, DetalleVenta
from purchases.models import Compra
from django.utils import timezone
from datetime import timedelta
from django.db.models.functions import TruncDay
from layaways.models import Apartado

class InventoryStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        # Product stats (Stock based)
        product_aggregates = Producto.objects.aggregate(
            total_items=Sum('stock_actual'),
            total_reserved=Sum('stock_apartado'),
            inventory_cost=Sum(F('stock_actual') * F('costo_base')),
            inventory_value=Sum(F('stock_actual') * F('precio_venta')),
        )
        
        total_stock = product_aggregates['total_items'] or 0
        total_reserved = product_aggregates['total_reserved'] or 0
        total_available = total_stock - total_reserved
        
        # Calculate total sold items from Sales
        total_sold = DetalleVenta.objects.aggregate(total=Sum('cantidad'))['total'] or 0
        
        # Materials stats
        materials = Material.objects.all()
        materials_data = []
        low_stock_count = 0
        for m in materials:
            is_low = m.stock_actual < 10  # Threshold for low stock
            if is_low:
                low_stock_count += 1
            materials_data.append({
                'id': m.id,
                'nombre': m.nombre,
                'unidad_medida': m.unidad_medida,
                'stock_actual': m.stock_actual,
                'precio_unitario_promedio': m.precio_unitario_promedio,
                'valor_total': m.stock_actual * m.precio_unitario_promedio,
                'is_low_stock': is_low,
            })
        
        # Recent sales stats
        sales_stats = Venta.objects.aggregate(
            total_ventas=Count('id'),
            monto_total=Sum('total'),
        )
        
        # Active layaways
        layaway_stats = Apartado.objects.filter(estado='activo').aggregate(
            total_activos=Count('id'),
            saldo_pendiente=Sum('saldo_pendiente'),
        )
        
        # Sales Chart (Last 7 days)
        last_7_days = timezone.now() - timedelta(days=7)
        sales_chart_data = Venta.objects.filter(fecha__gte=last_7_days) \
            .annotate(day=TruncDay('fecha')) \
            .values('day') \
            .annotate(total=Sum('total')) \
            .order_by('day')
            
        chart_data = [
            {
                'date': item['day'].strftime('%Y-%m-%d'),
                'total': item['total']
            }
            for item in sales_chart_data
        ]

        # Recent Sales (Last 5)
        recent_sales = Venta.objects.order_by('-fecha')[:5]
        recent_sales_data = [
            {
                'id': v.id,
                'cliente': v.cliente.nombre if v.cliente else 'Cliente Ocasional',
                'total': v.total,
                'fecha': v.fecha,
            }
            for v in recent_sales
        ]

        # Recent Purchases (Last 5)
        recent_purchases = Compra.objects.order_by('-fecha')[:5]
        recent_purchases_data = [
            {
                'id': c.id,
                'proveedor': c.proveedor.nombre if c.proveedor else 'Sin Proveedor',
                'total': c.total,
                'fecha': c.fecha,
                'tipo': c.tipo,
            }
            for c in recent_purchases
        ]

        # Today's Sales
        today = timezone.now().date()
        today_sales = Venta.objects.filter(fecha__date=today).aggregate(total=Sum('total'))['total'] or 0

        # Top 5 Low Stock Products (ignoring products with 0 stock if desired, but here showing lowest positive or zero)
        low_stock_products = Producto.objects.filter(stock_actual__lt=10).order_by('stock_actual')[:5]
        low_stock_data = [
            {
                'id': p.id,
                'nombre': p.nombre,
                'stock': p.stock_actual,
                'imagen': p.imagen.url if p.imagen else None
            }
            for p in low_stock_products
        ]
        
        return Response({
            'productos': {
                'total': total_stock,
                'disponible': total_available,
                'apartado': total_reserved,
                'vendido': total_sold,
                'costo_inventario': product_aggregates['inventory_cost'] or 0,
                'valor_inventario': product_aggregates['inventory_value'] or 0,
                'low_stock_items': low_stock_data,
            },
            'materiales': {
                'total': len(materials_data),
                'bajo_stock': low_stock_count,
                'items': materials_data,
            },
            'ventas': {
                'total': sales_stats['total_ventas'] or 0,
                'monto': sales_stats['monto_total'] or 0,
                'hoy': today_sales,
                'chart_data': chart_data,
                'recent': recent_sales_data,
            },
            'compras': {
                'recent': recent_purchases_data,
            },
            'apartados': {
                'activos': layaway_stats['total_activos'] or 0,
                'pendiente': layaway_stats['saldo_pendiente'] or 0,
            },
        })
