"use client"

import { useEffect, useState } from "react"
import { Plus, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sale, SaleCreate, METODO_PAGO_LABELS } from "@/modules/sales/types/sale"
import { Customer } from "@/modules/customers/types/customer"
import { Product } from "@/modules/products/types/product"
import { saleService } from "@/modules/sales/services/saleService"
import { customerService } from "@/modules/customers/services/customerService"
import { productService } from "@/modules/products/services/productService"
import { DataTable } from "@/modules/customers/components/data-table"
import { columns } from "@/modules/sales/components/columns"
import { SaleCartDialog } from "@/modules/sales/components/sale-cart-dialog"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"

export default function SalesPage() {
    const [sales, setSales] = useState<Sale[]>([])
    const [customers, setCustomers] = useState<Customer[]>([])
    const [products, setProducts] = useState<Product[]>([])
    const [loading, setLoading] = useState(true)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [viewingSale, setViewingSale] = useState<Sale | null>(null)

    const getToken = () => localStorage.getItem("accessToken") || ""

    const fetchData = async () => {
        setLoading(true)
        try {
            const token = getToken()
            const [salesData, customersData, productsData] = await Promise.all([
                saleService.getAll(token),
                customerService.getAll(token),
                productService.getAll(token),
            ])
            setSales(salesData)
            setCustomers(customersData)
            setProducts(productsData)
        } catch (error) {
            console.error("Failed to fetch data", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    const handleCreate = () => {
        setIsDialogOpen(true)
    }

    const handleView = (sale: Sale) => {
        setViewingSale(sale)
    }

    const handleDelete = async (id: number) => {
        if (!confirm("¿Estás seguro de eliminar esta venta?")) return
        try {
            const token = getToken()
            await saleService.delete(id, token)
            await fetchData()
        } catch (error) {
            console.error("Failed to delete sale", error)
            alert("Error al eliminar venta")
        }
    }

    const handleSubmit = async (data: SaleCreate) => {
        const token = getToken()
        await saleService.create(data, token)
        await fetchData()
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Ventas</h1>
                <Button onClick={handleCreate}>
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    Nueva Venta
                </Button>
            </div>

            {loading ? (
                <div className="flex justify-center p-8">Cargando...</div>
            ) : (
                <DataTable
                    columns={columns(handleView, handleDelete)}
                    data={sales}
                />
            )}

            <SaleCartDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                customers={customers}
                products={products}
                onSubmit={handleSubmit}
            />

            {/* View Detail Dialog */}
            <Dialog open={!!viewingSale} onOpenChange={() => setViewingSale(null)}>
                <DialogContent className="sm:max-w-[650px]">
                    <DialogHeader>
                        <DialogTitle>Venta #{viewingSale?.id}</DialogTitle>
                    </DialogHeader>
                    {viewingSale && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-4 gap-4 text-sm">
                                <div>
                                    <span className="text-muted-foreground">Cliente:</span>
                                    <p className="font-medium">{viewingSale.cliente_nombre || 'Sin cliente'}</p>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">Método:</span>
                                    <p className="font-medium">{METODO_PAGO_LABELS[viewingSale.metodo_pago]}</p>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">Descuento:</span>
                                    <p className="font-medium text-orange-600">{viewingSale.descuento}%</p>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">Fecha:</span>
                                    <p className="font-medium">
                                        {new Date(viewingSale.fecha).toLocaleString('es-MX')}
                                    </p>
                                </div>
                            </div>
                            {viewingSale.notas && (
                                <div className="text-sm">
                                    <span className="text-muted-foreground">Notas:</span>
                                    <p>{viewingSale.notas}</p>
                                </div>
                            )}
                            <table className="w-full text-sm border rounded-lg overflow-hidden">
                                <thead className="bg-muted">
                                    <tr>
                                        <th className="text-left p-2">Producto</th>
                                        <th className="text-right p-2">Cantidad</th>
                                        <th className="text-right p-2">Precio Unit.</th>
                                        <th className="text-right p-2">Subtotal</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {viewingSale.detalles.map((d, i) => (
                                        <tr key={i} className="border-t">
                                            <td className="p-2">{d.producto_nombre}</td>
                                            <td className="p-2 text-right">{d.cantidad}</td>
                                            <td className="p-2 text-right">${d.precio_unitario.toFixed(2)}</td>
                                            <td className="p-2 text-right">${d.subtotal?.toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot className="bg-muted">
                                    <tr className="border-t">
                                        <td colSpan={3} className="p-2 text-right">Subtotal:</td>
                                        <td className="p-2 text-right">${viewingSale.subtotal.toFixed(2)}</td>
                                    </tr>
                                    {viewingSale.descuento > 0 && (
                                        <tr>
                                            <td colSpan={3} className="p-2 text-right text-orange-600">
                                                Descuento ({viewingSale.descuento}%):
                                            </td>
                                            <td className="p-2 text-right text-orange-600">
                                                -${(viewingSale.subtotal * viewingSale.descuento / 100).toFixed(2)}
                                            </td>
                                        </tr>
                                    )}
                                    <tr className="border-t">
                                        <td colSpan={3} className="p-2 text-right font-bold">Total:</td>
                                        <td className="p-2 text-right font-bold text-green-600">
                                            ${viewingSale.total.toFixed(2)}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
