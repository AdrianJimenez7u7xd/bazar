"use client"

import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SaleCreate, SaleDetail } from "../types/sale"
import { Customer } from "@/modules/customers/types/customer"
import { Product } from "@/modules/products/types/product"

interface SaleDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    customers: Customer[]
    products: Product[]
    onSubmit: (data: SaleCreate) => Promise<void>
}

export function SaleDialog({
    open,
    onOpenChange,
    customers,
    products,
    onSubmit,
}: SaleDialogProps) {
    const [cliente, setCliente] = useState<string>("")
    const [metodoPago, setMetodoPago] = useState<string>("efectivo")
    const [notas, setNotas] = useState("")
    const [detalles, setDetalles] = useState<Omit<SaleDetail, 'id' | 'producto_nombre' | 'subtotal'>[]>([
        { producto: 0, cantidad: 1, precio_unitario: 0 }
    ])
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Filter only available products
    const availableProducts = products.filter(p => p.estado === 'disponible')

    const addDetail = () => {
        setDetalles([...detalles, { producto: 0, cantidad: 1, precio_unitario: 0 }])
    }

    const removeDetail = (index: number) => {
        if (detalles.length > 1) {
            setDetalles(detalles.filter((_, i) => i !== index))
        }
    }

    const updateDetail = (index: number, field: keyof typeof detalles[0], value: number) => {
        const updated = [...detalles]
        updated[index] = { ...updated[index], [field]: value }

        // Auto-fill price when product is selected
        if (field === 'producto' && value > 0) {
            const product = products.find(p => p.id === value)
            if (product) {
                updated[index].precio_unitario = product.precio_venta
            }
        }

        setDetalles(updated)
    }

    const getTotal = () => {
        return detalles.reduce((sum, d) => sum + (d.cantidad * d.precio_unitario), 0)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        const validDetalles = detalles.filter(d => d.producto > 0 && d.cantidad > 0)
        if (validDetalles.length === 0) {
            alert("Agrega al menos un producto válido")
            return
        }

        setIsSubmitting(true)
        try {
            await onSubmit({
                cliente: cliente ? parseInt(cliente) : null,
                metodo_pago: metodoPago,
                notas,
                detalles: validDetalles,
            })
            resetForm()
            onOpenChange(false)
        } catch (error) {
            console.error("Error creating sale", error)
        } finally {
            setIsSubmitting(false)
        }
    }

    const resetForm = () => {
        setCliente("")
        setMetodoPago("efectivo")
        setNotas("")
        setDetalles([{ producto: 0, cantidad: 1, precio_unitario: 0 }])
    }

    // Get selected product IDs to exclude from other rows
    const selectedProductIds = detalles.map(d => d.producto).filter(id => id > 0)

    return (
        <Dialog open={open} onOpenChange={(isOpen) => {
            if (!isOpen) resetForm()
            onOpenChange(isOpen)
        }}>
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Nueva Venta</DialogTitle>
                    <DialogDescription>
                        Registra una nueva venta de productos.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <Label htmlFor="cliente">Cliente</Label>
                            <select
                                id="cliente"
                                className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                value={cliente}
                                onChange={(e) => setCliente(e.target.value)}
                            >
                                <option value="">Venta sin cliente</option>
                                {customers.map((cust) => (
                                    <option key={cust.id} value={cust.id}>{cust.nombre}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <Label htmlFor="metodo_pago">Método de Pago</Label>
                            <select
                                id="metodo_pago"
                                className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                value={metodoPago}
                                onChange={(e) => setMetodoPago(e.target.value)}
                            >
                                <option value="efectivo">Efectivo</option>
                                <option value="tarjeta">Tarjeta</option>
                                <option value="transferencia">Transferencia</option>
                            </select>
                        </div>
                        <div>
                            <Label htmlFor="notas">Notas</Label>
                            <Input
                                id="notas"
                                className="mt-1"
                                value={notas}
                                onChange={(e) => setNotas(e.target.value)}
                                placeholder="Observaciones..."
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label>Productos ({availableProducts.length} disponibles)</Label>
                            <Button type="button" variant="outline" size="sm" onClick={addDetail}>
                                <Plus className="h-4 w-4 mr-1" /> Agregar
                            </Button>
                        </div>

                        <div className="border rounded-lg overflow-hidden">
                            <table className="w-full text-sm">
                                <thead className="bg-muted">
                                    <tr>
                                        <th className="text-left p-2">Producto</th>
                                        <th className="text-right p-2 w-20">Cant.</th>
                                        <th className="text-right p-2 w-28">Precio Unit.</th>
                                        <th className="text-right p-2 w-24">Subtotal</th>
                                        <th className="p-2 w-10"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {detalles.map((detalle, index) => (
                                        <tr key={index} className="border-t">
                                            <td className="p-2">
                                                <select
                                                    className="w-full rounded border bg-background px-2 py-1 text-sm"
                                                    value={detalle.producto}
                                                    onChange={(e) => updateDetail(index, 'producto', parseInt(e.target.value))}
                                                >
                                                    <option value={0}>Seleccionar...</option>
                                                    {availableProducts
                                                        .filter(p => p.id === detalle.producto || !selectedProductIds.includes(p.id))
                                                        .map((prod) => (
                                                            <option key={prod.id} value={prod.id}>
                                                                {prod.nombre} - ${prod.precio_venta.toFixed(2)}
                                                            </option>
                                                        ))}
                                                </select>
                                            </td>
                                            <td className="p-2">
                                                <Input
                                                    type="number"
                                                    min="1"
                                                    className="text-right h-8"
                                                    value={detalle.cantidad}
                                                    onChange={(e) => updateDetail(index, 'cantidad', parseInt(e.target.value) || 1)}
                                                />
                                            </td>
                                            <td className="p-2">
                                                <Input
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    className="text-right h-8"
                                                    value={detalle.precio_unitario}
                                                    onChange={(e) => updateDetail(index, 'precio_unitario', parseFloat(e.target.value) || 0)}
                                                />
                                            </td>
                                            <td className="p-2 text-right font-medium">
                                                ${(detalle.cantidad * detalle.precio_unitario).toFixed(2)}
                                            </td>
                                            <td className="p-2">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8"
                                                    onClick={() => removeDetail(index)}
                                                    disabled={detalles.length === 1}
                                                >
                                                    <Trash2 className="h-4 w-4 text-red-500" />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot className="bg-muted">
                                    <tr>
                                        <td colSpan={3} className="p-2 text-right font-bold">Total:</td>
                                        <td className="p-2 text-right font-bold text-green-600 dark:text-green-400">
                                            ${getTotal().toFixed(2)}
                                        </td>
                                        <td></td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? "Guardando..." : "Registrar Venta"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
