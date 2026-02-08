export interface LayawayDetail {
    id?: number;
    producto: number;
    producto_nombre?: string;
    producto_imagen?: string;
    cantidad: number;
    precio_unitario: number;
    subtotal?: number;
}

export interface LayawayPayment {
    id: number;
    apartado: number;
    monto: number;
    fecha: string;
    notas: string;
}

export interface Layaway {
    id: number;
    cliente: number;
    cliente_nombre: string;
    subtotal: number;
    descuento: number;
    total: number;
    enganche: number;
    saldo_pendiente: number;
    estado: 'activo' | 'pagado' | 'cancelado' | 'vencido';
    fecha_inicio: string;
    fecha_limite: string | null;
    notas: string;
    detalles: LayawayDetail[];
    pagos: LayawayPayment[];
    progreso: number;
}

export interface LayawayCreate {
    cliente: number;
    enganche: number;
    descuento: number;
    fecha_limite: string | null;
    notas: string;
    detalles: Omit<LayawayDetail, 'id' | 'producto_nombre' | 'producto_imagen' | 'subtotal'>[];
}

export const ESTADO_LABELS: Record<Layaway['estado'], string> = {
    activo: 'Activo',
    pagado: 'Pagado',
    cancelado: 'Cancelado',
    vencido: 'Vencido',
};

export const ESTADO_COLORS: Record<Layaway['estado'], string> = {
    activo: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    pagado: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    cancelado: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    vencido: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
};
