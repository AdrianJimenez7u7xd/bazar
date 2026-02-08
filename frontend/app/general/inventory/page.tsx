"use client"

import { useEffect, useState } from "react"
import { Package, ShoppingCart, DollarSign, AlertTriangle, TrendingUp, Archive, CreditCard } from "lucide-react"
import { InventoryStats } from "@/modules/inventory/types/inventory"
import { inventoryService } from "@/modules/inventory/services/inventoryService"

export default function InventoryPage() {
    const [stats, setStats] = useState<InventoryStats | null>(null)
    const [loading, setLoading] = useState(true)

    const getToken = () => localStorage.getItem("accessToken") || ""

    const fetchStats = async () => {
        setLoading(true)
        try {
            const token = getToken()
            const data = await inventoryService.getStats(token)
            setStats(data)
        } catch (error) {
            console.error("Failed to fetch inventory stats", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchStats()
    }, [])

    if (loading) {
        return <div className="flex justify-center p-8">Cargando estadísticas...</div>
    }

    if (!stats) {
        return <div className="text-center p-8 text-red-500">Error al cargar inventario</div>
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Inventario</h1>

            {/* Summary Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Products */}
                <div className="border rounded-lg p-4 bg-card">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium text-muted-foreground">Productos</h3>
                        <Package className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="text-2xl font-bold">{stats.productos.total}</div>
                    <div className="flex gap-2 mt-2 text-xs">
                        <span className="px-2 py-0.5 rounded bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">
                            {stats.productos.disponible} disponibles
                        </span>
                        <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                            {stats.productos.apartado} apartados
                        </span>
                    </div>
                </div>

                {/* Inventory Value */}
                <div className="border rounded-lg p-4 bg-card">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium text-muted-foreground">Valor del Inventario</h3>
                        <TrendingUp className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                        ${stats.productos.valor_inventario.toFixed(2)}
                    </div>
                    <div className="text-xs text-muted-foreground mt-2">
                        Costo: ${stats.productos.costo_inventario.toFixed(2)}
                    </div>
                </div>

                {/* Sales */}
                <div className="border rounded-lg p-4 bg-card">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium text-muted-foreground">Ventas Totales</h3>
                        <ShoppingCart className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="text-2xl font-bold">{stats.ventas.total}</div>
                    <div className="text-sm text-green-600 dark:text-green-400 mt-2">
                        ${stats.ventas.monto.toFixed(2)} vendidos
                    </div>
                </div>

                {/* Layaways */}
                <div className="border rounded-lg p-4 bg-card">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium text-muted-foreground">Apartados Activos</h3>
                        <CreditCard className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="text-2xl font-bold">{stats.apartados.activos}</div>
                    <div className="text-sm text-orange-600 dark:text-orange-400 mt-2">
                        ${stats.apartados.pendiente.toFixed(2)} por cobrar
                    </div>
                </div>
            </div>

            {/* Product Status Distribution */}
            <div className="border rounded-lg p-4 bg-card">
                <h3 className="font-medium mb-4">Distribución de Productos</h3>
                <div className="flex gap-2 h-8 rounded-lg overflow-hidden">
                    {stats.productos.disponible > 0 && (
                        <div
                            className="bg-green-500 flex items-center justify-center text-white text-xs font-medium"
                            style={{ width: `${(stats.productos.disponible / stats.productos.total) * 100}%` }}
                        >
                            {stats.productos.disponible}
                        </div>
                    )}
                    {stats.productos.apartado > 0 && (
                        <div
                            className="bg-blue-500 flex items-center justify-center text-white text-xs font-medium"
                            style={{ width: `${(stats.productos.apartado / stats.productos.total) * 100}%` }}
                        >
                            {stats.productos.apartado}
                        </div>
                    )}
                    {stats.productos.vendido > 0 && (
                        <div
                            className="bg-gray-400 flex items-center justify-center text-white text-xs font-medium"
                            style={{ width: `${(stats.productos.vendido / stats.productos.total) * 100}%` }}
                        >
                            {stats.productos.vendido}
                        </div>
                    )}
                </div>
                <div className="flex gap-4 mt-3 text-xs">
                    <span className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded bg-green-500"></div> Disponibles
                    </span>
                    <span className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded bg-blue-500"></div> Apartados
                    </span>
                    <span className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded bg-gray-400"></div> Vendidos
                    </span>
                </div>
            </div>

            {/* Materials Stock Table */}
            <div className="border rounded-lg p-4 bg-card">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-medium flex items-center gap-2">
                        <Archive className="h-5 w-5" />
                        Stock de Materiales
                    </h3>
                    {stats.materiales.bajo_stock > 0 && (
                        <span className="flex items-center gap-1 px-2 py-1 rounded bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300 text-xs">
                            <AlertTriangle className="h-3 w-3" />
                            {stats.materiales.bajo_stock} con bajo stock
                        </span>
                    )}
                </div>

                {stats.materiales.items.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">No hay materiales registrados</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-muted">
                                <tr>
                                    <th className="text-left p-3 rounded-tl-lg">Material</th>
                                    <th className="text-center p-3">Unidad</th>
                                    <th className="text-right p-3">Stock</th>
                                    <th className="text-right p-3">Precio Promedio</th>
                                    <th className="text-right p-3 rounded-tr-lg">Valor Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.materiales.items.map(material => (
                                    <tr key={material.id} className={`border-t ${material.is_low_stock ? 'bg-orange-50 dark:bg-orange-950' : ''}`}>
                                        <td className="p-3 font-medium">
                                            {material.nombre}
                                            {material.is_low_stock && (
                                                <AlertTriangle className="inline-block ml-2 h-4 w-4 text-orange-500" />
                                            )}
                                        </td>
                                        <td className="p-3 text-center text-muted-foreground">{material.unidad_medida}</td>
                                        <td className={`p-3 text-right font-medium ${material.is_low_stock ? 'text-orange-600' : ''}`}>
                                            {material.stock_actual}
                                        </td>
                                        <td className="p-3 text-right">${material.precio_unitario_promedio.toFixed(2)}</td>
                                        <td className="p-3 text-right font-medium">${material.valor_total.toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-muted">
                                <tr>
                                    <td colSpan={4} className="p-3 text-right font-bold rounded-bl-lg">Total Materiales:</td>
                                    <td className="p-3 text-right font-bold text-green-600 dark:text-green-400 rounded-br-lg">
                                        ${stats.materiales.items.reduce((sum, m) => sum + m.valor_total, 0).toFixed(2)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                )}
            </div>
        </div>
    )
}
