export interface Product {
    id: number;
    nombre: string;
    categoria: number | null;
    categoria_nombre?: string;
    descripcion: string | null;
    es_manualidad: boolean;
    costo_base: number;
    precio_venta: number;
    stock_actual: number;
    stock_apartado: number;
    stock_disponible: number;
    imagen: string | null;
    created_at: string;
}

export interface ProductCreate {
    nombre: string;
    categoria: number | null;
    descripcion?: string;
    es_manualidad?: boolean;
    costo_base: number;
    precio_venta: number;
    stock_actual?: number;
    imagen?: File | null;
}
