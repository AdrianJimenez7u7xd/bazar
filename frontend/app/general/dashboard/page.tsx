"use client"

import { useEffect, useState } from "react"
import {
    Users,
    ShoppingCart,
    Package,
    DollarSign,
    TrendingUp,
    AlertTriangle,
    Archive,
    Clock,
    ArrowUpRight,
    ArrowDownRight
} from "lucide-react"
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { InventoryStats } from "@/modules/inventory/types/inventory"
import { inventoryService } from "@/modules/inventory/services/inventoryService"

export default function DashboardPage() {
    const [stats, setStats] = useState<InventoryStats | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const token = localStorage.getItem("accessToken") || ""
                const data = await inventoryService.getStats(token)
                setStats(data)
            } catch (error) {
                console.error("Failed to fetch stats", error)
            } finally {
                setLoading(false)
            }
        }
        fetchStats()
    }, [])

    if (loading) {
        return <div className="flex justify-center p-8">Cargando dashboard...</div>
    }

    if (!stats) {
        return <div className="p-8 text-center text-muted-foreground">No hay datos disponibles</div>
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>

            {/* KPI Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Ventas de Hoy</CardTitle>
                        <DollarSign className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">${stats.ventas.hoy.toFixed(2)}</div>
                        <p className="text-xs text-muted-foreground flex items-center mt-1">
                            <TrendingUp className="h-3 w-3 mr-1 text-green-600" />
                            Ingresos del día
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Valor Inventario</CardTitle>
                        <Package className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">${stats.productos.valor_inventario.toFixed(2)}</div>
                        <div className="text-xs text-muted-foreground mt-1">
                            {stats.productos.total} productos en stock
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Por Cobrar (Apartados)</CardTitle>
                        <Clock className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">${stats.apartados.pendiente.toFixed(2)}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {stats.apartados.activos} apartados activos
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Bajo Stock</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.productos.low_stock_items.length}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Productos requieren atención
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Main Content Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">

                {/* Sales Chart */}
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Ventas Últimos 7 Días</CardTitle>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={stats.ventas.chart_data}>
                                    <defs>
                                        <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8} />
                                            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis
                                        dataKey="date"
                                        tickLine={false}
                                        axisLine={false}
                                        tickMargin={8}
                                        tickFormatter={(val) => new Date(val).toLocaleDateString('es-MX', { weekday: 'short' })}
                                        style={{ fontSize: 12 }}
                                    />
                                    <YAxis
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(value) => `$${value}`}
                                        style={{ fontSize: 12 }}
                                    />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        formatter={(value: number | undefined) => [`$${(value || 0).toFixed(2)}`, 'Ventas']}
                                        labelFormatter={(label) => new Date(label).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="total"
                                        stroke="#16a34a"
                                        fillOpacity={1}
                                        fill="url(#colorTotal)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Recent Activity / Low Stock */}
                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Productos Bajo Stock</CardTitle>
                        <CardDescription>
                            Estos productos tienen menos de 10 unidades.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {stats.productos.low_stock_items.length === 0 ? (
                                <p className="text-sm text-muted-foreground text-center py-4">Todo en orden</p>
                            ) : (
                                stats.productos.low_stock_items.map((product) => (
                                    <div key={product.id} className="flex items-center">
                                        <div className="h-9 w-9 rounded overflow-hidden bg-muted mr-3">
                                            {product.imagen ? (
                                                <img
                                                    src={product.imagen}
                                                    alt={product.nombre}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="h-full w-full flex items-center justify-center">
                                                    <Package className="h-4 w-4 text-muted-foreground" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 space-y-1">
                                            <p className="text-sm font-medium leading-none truncate">{product.nombre}</p>
                                            <p className="text-xs text-muted-foreground">
                                                ID: {product.id}
                                            </p>
                                        </div>
                                        <div className={`font-semibold text-sm ${product.stock === 0 ? 'text-red-500' : 'text-orange-500'}`}>
                                            {product.stock} un.
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Transactions Grid */}
            <div className="grid gap-4 md:grid-cols-2">

                {/* Recent Sales */}
                <Card>
                    <CardHeader>
                        <CardTitle>Ventas Recientes</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {stats.ventas.recent.map((venta) => (
                                <div key={venta.id} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                                            <ArrowUpRight className="h-4 w-4 text-green-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium">
                                                {venta.cliente}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {new Date(venta.fecha).toLocaleDateString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="font-medium text-green-600">
                                        +${venta.total.toFixed(2)}
                                    </div>
                                </div>
                            ))}
                            {stats.ventas.recent.length === 0 && (
                                <p className="text-sm text-muted-foreground text-center">No hay ventas recientes</p>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Recent Purchases */}
                <Card>
                    <CardHeader>
                        <CardTitle>Compras Recientes</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {stats.compras.recent.map((compra) => (
                                <div key={compra.id} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                                            <ArrowDownRight className="h-4 w-4 text-blue-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium">
                                                {compra.proveedor}
                                            </p>
                                            <div className="flex items-center gap-2">
                                                <p className="text-xs text-muted-foreground">
                                                    {new Date(compra.fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}
                                                </p>
                                                <span className={`text-[10px] px-1.5 py-0.5 rounded ${compra.tipo === 'productos'
                                                    ? 'bg-purple-100 text-purple-700'
                                                    : 'bg-blue-50 text-blue-700'
                                                    }`}>
                                                    {compra.tipo}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="font-medium">
                                        ${compra.total.toFixed(2)}
                                    </div>
                                </div>
                            ))}
                            {stats.compras.recent.length === 0 && (
                                <p className="text-sm text-muted-foreground text-center">No hay compras recientes</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
