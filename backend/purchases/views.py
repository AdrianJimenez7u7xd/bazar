from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from .models import Compra
from .serializers import (
    CompraSerializer, 
    CompraCreateMaterialSerializer, 
    CompraCreateProductoSerializer
)

class CompraViewSet(viewsets.ModelViewSet):
    queryset = Compra.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        return CompraSerializer
    
    def create(self, request, *args, **kwargs):
        tipo = request.data.get('tipo', 'materiales')
        
        if tipo == 'productos':
            serializer = CompraCreateProductoSerializer(data=request.data)
        else:
            serializer = CompraCreateMaterialSerializer(data=request.data)
        
        serializer.is_valid(raise_exception=True)
        compra = serializer.save()
        return Response(CompraSerializer(compra).data, status=status.HTTP_201_CREATED)
