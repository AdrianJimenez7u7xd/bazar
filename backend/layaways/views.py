from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from .models import Apartado, PagoApartado
from .serializers import ApartadoSerializer, ApartadoCreateSerializer, PagoApartadoSerializer

class ApartadoViewSet(viewsets.ModelViewSet):
    queryset = Apartado.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action == 'create':
            return ApartadoCreateSerializer
        return ApartadoSerializer
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        apartado = serializer.save()
        return Response(ApartadoSerializer(apartado).data, status=status.HTTP_201_CREATED)
    
    @action(detail=True, methods=['post'])
    def agregar_pago(self, request, pk=None):
        apartado = self.get_object()
        if apartado.estado != 'activo':
            return Response({'error': 'No se puede agregar pago a un apartado que no está activo'}, 
                          status=status.HTTP_400_BAD_REQUEST)
        
        monto = request.data.get('monto', 0)
        notas = request.data.get('notas', '')
        
        if monto <= 0:
            return Response({'error': 'El monto debe ser mayor a 0'}, 
                          status=status.HTTP_400_BAD_REQUEST)
        
        pago = PagoApartado.objects.create(apartado=apartado, monto=monto, notas=notas)
        # Refresh from database after balance update
        apartado.refresh_from_db()
        return Response(ApartadoSerializer(apartado).data)
    
    @action(detail=True, methods=['post'])
    def cancelar(self, request, pk=None):
        apartado = self.get_object()
        if apartado.estado != 'activo':
            return Response({'error': 'Solo se pueden cancelar apartados activos'}, 
                          status=status.HTTP_400_BAD_REQUEST)
        
        apartado.estado = 'cancelado'
        apartado.save()
        
        # Make all products available again
        for detalle in apartado.detalles.all():
            detalle.producto.estado = 'disponible'
            detalle.producto.save()
        
        return Response(ApartadoSerializer(apartado).data)


class PagoApartadoViewSet(viewsets.ModelViewSet):
    queryset = PagoApartado.objects.all()
    serializer_class = PagoApartadoSerializer
    permission_classes = [permissions.IsAuthenticated]
