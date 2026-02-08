export interface Material {
    id: number;
    nombre: string;
    unidad_medida: string;
    stock_actual: number;
    precio_unitario_promedio: number;
    imagen: string | null;
}
