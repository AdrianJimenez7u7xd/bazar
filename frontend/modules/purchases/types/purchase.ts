export interface PurchaseDetailMaterial {
    id: number;
    material: number;
    material_nombre: string;
    cantidad: number;
    precio_unitario: number;
    subtotal: number;
}

export interface PurchaseDetailProduct {
    id: number;
    producto: number | null;
    producto_nombre: string;
    nombre_nuevo: string | null;
    categoria_nueva: number | null;
    cantidad: number;
    costo_unitario: number;
    precio_venta: number;
    subtotal: number;
}

export interface Purchase {
    id: number;
    proveedor: number | null;
    proveedor_nombre?: string;
    tipo: 'materiales' | 'productos';
    fecha: string;
    total: number;
    notas: string;
    imagen: string | null;
    detalles_material: PurchaseDetailMaterial[];
    detalles_producto: PurchaseDetailProduct[];
}

export interface PurchaseCreate {
    tipo: 'materiales' | 'productos';
    proveedor: number | null;
    notas: string;
    imagen?: File | null;
    detalles: Omit<PurchaseDetailMaterial, 'id' | 'material_nombre' | 'subtotal'>[] |
    Omit<PurchaseDetailProduct, 'id' | 'producto_nombre' | 'subtotal'>[];
}
