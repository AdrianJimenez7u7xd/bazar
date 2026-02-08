export interface MaterialStock {
    id: number;
    nombre: string;
    unidad_medida: string;
    stock_actual: number;
    precio_unitario_promedio: number;
    valor_total: number;
    is_low_stock: boolean;
}

export interface SalesChartData {
    date: string;
    total: number;
}

export interface RecentSale {
    id: number;
    cliente: string;
    total: number;
    fecha: string;
}

export interface RecentPurchase {
    id: number;
    proveedor: string;
    total: number;
    fecha: string;
    tipo: 'materiales' | 'productos';
}

export interface LowStockProduct {
    id: number;
    nombre: string;
    stock: number;
    imagen: string | null;
}

export interface InventoryStats {
    productos: {
        total: number;
        disponible: number;
        apartado: number;
        vendido: number;
        costo_inventario: number;
        valor_inventario: number;
        low_stock_items: LowStockProduct[];
    };
    materiales: {
        total: number;
        bajo_stock: number;
        items: MaterialStock[];
    };
    ventas: {
        total: number;
        monto: number;
        hoy: number;
        chart_data: SalesChartData[];
        recent: RecentSale[];
    };
    compras: {
        recent: RecentPurchase[];
    };
    apartados: {
        activos: number;
        pendiente: number;
    };
}
