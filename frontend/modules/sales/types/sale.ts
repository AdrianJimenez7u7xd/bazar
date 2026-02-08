export interface SaleDetail {
    id?: number;
    producto: number;
    producto_nombre?: string;
    producto_imagen?: string;
    cantidad: number;
    precio_unitario: number;
    subtotal?: number;
}

export interface Sale {
    id: number;
    cliente: number | null;
    cliente_nombre: string | null;
    fecha: string;
    subtotal: number;
    descuento: number;
    total: number;
    metodo_pago: 'efectivo' | 'tarjeta' | 'transferencia';
    notas: string;
    detalles: SaleDetail[];
}

export interface SaleCreate {
    cliente: number | null;
    metodo_pago: string;
    notas: string;
    descuento: number;
    detalles: Omit<SaleDetail, 'id' | 'producto_nombre' | 'producto_imagen' | 'subtotal'>[];
}

export const METODO_PAGO_LABELS: Record<Sale['metodo_pago'], string> = {
    efectivo: 'Efectivo',
    tarjeta: 'Tarjeta',
    transferencia: 'Transferencia',
};

export const METODO_PAGO_COLORS: Record<Sale['metodo_pago'], string> = {
    efectivo: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    tarjeta: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    transferencia: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
};
