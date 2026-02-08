"use client"

import { useState } from "react"
import { Plus, Trash2, Package, Archive, Upload, X } from "lucide-react"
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
import {
    PurchaseCreate,
    PurchaseDetailMaterial,
    PurchaseDetailProduct
} from "../types/purchase"
import { Supplier } from "@/modules/suppliers/types/supplier"
import { Material } from "@/modules/materials/types/material"
import { Category } from "@/modules/categories/types/category"
import { Product } from "@/modules/products/types/product"

interface PurchaseDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    suppliers: Supplier[]
    materials: Material[]
    categories: Category[]
    products: Product[]
    onSubmit: (data: PurchaseCreate) => Promise<void>
}

type MaterialFormItem = Omit<PurchaseDetailMaterial, 'id' | 'material_nombre' | 'subtotal'>
type ProductFormItem = {
    isNew: boolean
    producto: number | null
    nombre_nuevo: string
    categoria_nueva: number | null
    cantidad: number
    costo_unitario: number
    precio_venta: number
}

export function PurchaseDialog({
    open,
    onOpenChange,
    suppliers,
    materials,
    categories,
    products,
    onSubmit,
}: PurchaseDialogProps) {
    const [tipo, setTipo] = useState<'materiales' | 'productos'>('materiales')
    const [proveedor, setProveedor] = useState<string>("")
    const [notas, setNotas] = useState("")
    const [imagen, setImagen] = useState<File | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Material form state
    const [detallesMaterial, setDetallesMaterial] = useState<MaterialFormItem[]>([
        { material: 0, cantidad: 1, precio_unitario: 0 }
    ])

    // Product form state  
    const [detallesProducto, setDetallesProducto] = useState<ProductFormItem[]>([
        { isNew: false, producto: null, nombre_nuevo: '', categoria_nueva: null, cantidad: 1, costo_unitario: 0, precio_venta: 0 }
    ])

    // Get unique product names for selection
    const uniqueProducts = products.reduce((acc, p) => {
        if (!acc.find(x => x.nombre === p.nombre)) {
            acc.push(p)
        }
        return acc
    }, [] as Product[])

    // Material handlers
    const addMaterial = () => {
        setDetallesMaterial([...detallesMaterial, { material: 0, cantidad: 1, precio_unitario: 0 }])
    }

    const removeMaterial = (index: number) => {
        if (detallesMaterial.length > 1) {
            setDetallesMaterial(detallesMaterial.filter((_, i) => i !== index))
        }
    }

    const updateMaterial = (index: number, field: keyof MaterialFormItem, value: any) => {
        const updated = [...detallesMaterial]
        updated[index] = { ...updated[index], [field]: value }
        setDetallesMaterial(updated)
    }

    // Product handlers
    const addProduct = () => {
        setDetallesProducto([...detallesProducto, { isNew: false, producto: null, nombre_nuevo: '', categoria_nueva: null, cantidad: 1, costo_unitario: 0, precio_venta: 0 }])
    }

    const removeProduct = (index: number) => {
        if (detallesProducto.length > 1) {
            setDetallesProducto(detallesProducto.filter((_, i) => i !== index))
        }
    }

    const updateProduct = (index: number, field: keyof ProductFormItem, value: any) => {
        const updated = [...detallesProducto]
        updated[index] = { ...updated[index], [field]: value }

        // If selecting existing product, auto-fill prices
        if (field === 'producto' && value) {
            const selectedProduct = products.find(p => p.id === value)
            if (selectedProduct) {
                updated[index].costo_unitario = selectedProduct.costo_base
                updated[index].precio_venta = selectedProduct.precio_venta
            }
        }

        setDetallesProducto(updated)
    }

    const getTotal = () => {
        if (tipo === 'materiales') {
            return detallesMaterial.reduce((sum, d) => sum + (d.cantidad * d.precio_unitario), 0)
        } else {
            return detallesProducto.reduce((sum, d) => sum + (d.cantidad * d.costo_unitario), 0)
        }
    }

    const getTotalProducts = () => {
        return detallesProducto.reduce((sum, d) => sum + d.cantidad, 0)
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null
        setImagen(file)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)

        try {
            if (tipo === 'materiales') {
                const validDetalles = detallesMaterial.filter(d => d.material > 0 && d.cantidad > 0)
                if (validDetalles.length === 0) {
                    alert("Agrega al menos un material válido")
                    return
                }
                await onSubmit({
                    tipo: 'materiales',
                    proveedor: proveedor ? parseInt(proveedor) : null,
                    notas,
                    imagen,
                    detalles: validDetalles,
                })
            } else {
                const validDetalles = detallesProducto.filter(d =>
                    (d.producto || d.nombre_nuevo.trim()) && d.cantidad > 0
                )
                if (validDetalles.length === 0) {
                    alert("Agrega al menos un producto válido")
                    return
                }
                await onSubmit({
                    tipo: 'productos',
                    proveedor: proveedor ? parseInt(proveedor) : null,
                    notas,
                    imagen,
                    detalles: validDetalles.map(d => ({
                        producto: d.isNew ? null : d.producto,
                        nombre_nuevo: d.isNew ? d.nombre_nuevo : null,
                        categoria_nueva: d.isNew ? d.categoria_nueva : null,
                        cantidad: d.cantidad,
                        costo_unitario: d.costo_unitario,
                        precio_venta: d.precio_venta,
                    })),
                })
            }
            resetForm()
            onOpenChange(false)
        } catch (error) {
            console.error("Error creating purchase", error)
            alert("Error al crear compra")
        } finally {
            setIsSubmitting(false)
        }
    }

    const resetForm = () => {
        setTipo('materiales')
        setProveedor("")
        setNotas("")
        setImagen(null)
        setDetallesMaterial([{ material: 0, cantidad: 1, precio_unitario: 0 }])
        setDetallesProducto([{ isNew: false, producto: null, nombre_nuevo: '', categoria_nueva: null, cantidad: 1, costo_unitario: 0, precio_venta: 0 }])
    }

    return (
        <Dialog open={open} onOpenChange={(isOpen) => {
            if (!isOpen) resetForm()
            onOpenChange(isOpen)
        }}>
            <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Nueva Compra</DialogTitle>
                    <DialogDescription>
                        Registra una compra de materiales o productos.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Toggle Tipo */}
                    <div className="flex gap-2 p-1 bg-muted rounded-lg w-fit">
                        <button
                            type="button"
                            onClick={() => setTipo('materiales')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${tipo === 'materiales'
                                ? 'bg-background shadow text-foreground'
                                : 'text-muted-foreground hover:text-foreground'
                                }`}
                        >
                            <Archive className="h-4 w-4" />
                            Materiales
                        </button>
                        <button
                            type="button"
                            onClick={() => setTipo('productos')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${tipo === 'productos'
                                ? 'bg-background shadow text-foreground'
                                : 'text-muted-foreground hover:text-foreground'
                                }`}
                        >
                            <Package className="h-4 w-4" />
                            Productos
                        </button>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="proveedor">Proveedor</Label>
                            <select
                                id="proveedor"
                                className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                value={proveedor}
                                onChange={(e) => setProveedor(e.target.value)}
                            >
                                <option value="">Sin proveedor</option>
                                {suppliers.map((sup) => (
                                    <option key={sup.id} value={sup.id}>{sup.nombre}</option>
                                ))}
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

                    {/* Image Upload */}
                    <div>
                        <Label>Nota / Recibo (Imagen)</Label>
                        <div className="mt-1 flex items-center gap-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => document.getElementById('imagen-upload')?.click()}
                                className="w-full sm:w-auto"
                            >
                                <Upload className="mr-2 h-4 w-4" />
                                {imagen ? 'Cambiar Imagen' : 'Subir Imagen'}
                            </Button>
                            <input
                                id="imagen-upload"
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleFileChange}
                            />
                            {imagen && (
                                <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted px-3 py-1 rounded-md">
                                    <span className="truncate max-w-[200px]">{imagen.name}</span>
                                    <button
                                        type="button"
                                        onClick={() => setImagen(null)}
                                        className="text-muted-foreground hover:text-foreground"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Materials Form */}
                    {tipo === 'materiales' && (
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <Label>Materiales</Label>
                                <Button type="button" variant="outline" size="sm" onClick={addMaterial}>
                                    <Plus className="h-4 w-4 mr-1" /> Agregar
                                </Button>
                            </div>

                            <div className="border rounded-lg overflow-hidden">
                                <table className="w-full text-sm">
                                    <thead className="bg-muted">
                                        <tr>
                                            <th className="text-left p-2">Material</th>
                                            <th className="text-right p-2 w-24">Cantidad</th>
                                            <th className="text-right p-2 w-28">Precio Unit.</th>
                                            <th className="text-right p-2 w-24">Subtotal</th>
                                            <th className="p-2 w-10"></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {detallesMaterial.map((detalle, index) => (
                                            <tr key={index} className="border-t">
                                                <td className="p-2">
                                                    <select
                                                        className="w-full rounded border bg-background px-2 py-1 text-sm"
                                                        value={detalle.material}
                                                        onChange={(e) => updateMaterial(index, 'material', parseInt(e.target.value))}
                                                    >
                                                        <option value={0}>Seleccionar...</option>
                                                        {materials.map((mat) => (
                                                            <option key={mat.id} value={mat.id}>
                                                                {mat.nombre} ({mat.unidad_medida})
                                                            </option>
                                                        ))}
                                                    </select>
                                                </td>
                                                <td className="p-2">
                                                    <Input
                                                        type="number"
                                                        step="0.01"
                                                        min="0"
                                                        className="text-right h-8"
                                                        value={detalle.cantidad}
                                                        onChange={(e) => updateMaterial(index, 'cantidad', parseFloat(e.target.value) || 0)}
                                                    />
                                                </td>
                                                <td className="p-2">
                                                    <Input
                                                        type="number"
                                                        step="0.01"
                                                        min="0"
                                                        className="text-right h-8"
                                                        value={detalle.precio_unitario}
                                                        onChange={(e) => updateMaterial(index, 'precio_unitario', parseFloat(e.target.value) || 0)}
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
                                                        onClick={() => removeMaterial(index)}
                                                        disabled={detallesMaterial.length === 1}
                                                    >
                                                        <Trash2 className="h-4 w-4 text-red-500" />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Products Form */}
                    {tipo === 'productos' && (
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <Label>Productos (se crearán {getTotalProducts()} en inventario)</Label>
                                <Button type="button" variant="outline" size="sm" onClick={addProduct}>
                                    <Plus className="h-4 w-4 mr-1" /> Agregar
                                </Button>
                            </div>

                            <div className="border rounded-lg overflow-hidden">
                                <table className="w-full text-sm">
                                    <thead className="bg-muted">
                                        <tr>
                                            <th className="text-left p-2 w-16">Nuevo</th>
                                            <th className="text-left p-2">Producto</th>
                                            <th className="text-right p-2 w-20">Cant.</th>
                                            <th className="text-right p-2 w-24">Costo</th>
                                            <th className="text-right p-2 w-24">Precio</th>
                                            <th className="text-right p-2 w-24">Subtotal</th>
                                            <th className="p-2 w-10"></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {detallesProducto.map((detalle, index) => (
                                            <tr key={index} className="border-t">
                                                <td className="p-2">
                                                    <input
                                                        type="checkbox"
                                                        checked={detalle.isNew}
                                                        onChange={(e) => {
                                                            updateProduct(index, 'isNew', e.target.checked)
                                                            if (e.target.checked) {
                                                                updateProduct(index, 'producto', null)
                                                            } else {
                                                                updateProduct(index, 'nombre_nuevo', '')
                                                                updateProduct(index, 'categoria_nueva', null)
                                                            }
                                                        }}
                                                        className="h-4 w-4"
                                                    />
                                                </td>
                                                <td className="p-2">
                                                    {detalle.isNew ? (
                                                        <div className="flex gap-2">
                                                            <Input
                                                                className="h-8 flex-1"
                                                                placeholder="Nombre nuevo..."
                                                                value={detalle.nombre_nuevo}
                                                                onChange={(e) => updateProduct(index, 'nombre_nuevo', e.target.value)}
                                                            />
                                                            <select
                                                                className="rounded border bg-background px-2 py-1 text-sm h-8"
                                                                value={detalle.categoria_nueva || ''}
                                                                onChange={(e) => updateProduct(index, 'categoria_nueva', e.target.value ? parseInt(e.target.value) : null)}
                                                            >
                                                                <option value="">Categoría...</option>
                                                                {categories.map((cat) => (
                                                                    <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    ) : (
                                                        <select
                                                            className="w-full rounded border bg-background px-2 py-1 text-sm h-8"
                                                            value={detalle.producto || ''}
                                                            onChange={(e) => updateProduct(index, 'producto', e.target.value ? parseInt(e.target.value) : null)}
                                                        >
                                                            <option value="">Seleccionar producto...</option>
                                                            {uniqueProducts.map((p) => (
                                                                <option key={p.id} value={p.id}>
                                                                    {p.nombre} {p.categoria_nombre ? `(${p.categoria_nombre})` : ''}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    )}
                                                </td>
                                                <td className="p-2">
                                                    <Input
                                                        type="number"
                                                        min="1"
                                                        className="text-right h-8"
                                                        value={detalle.cantidad}
                                                        onChange={(e) => updateProduct(index, 'cantidad', parseInt(e.target.value) || 1)}
                                                    />
                                                </td>
                                                <td className="p-2">
                                                    <Input
                                                        type="number"
                                                        step="0.01"
                                                        min="0"
                                                        className="text-right h-8"
                                                        value={detalle.costo_unitario}
                                                        onChange={(e) => updateProduct(index, 'costo_unitario', parseFloat(e.target.value) || 0)}
                                                    />
                                                </td>
                                                <td className="p-2">
                                                    <Input
                                                        type="number"
                                                        step="0.01"
                                                        min="0"
                                                        className="text-right h-8"
                                                        value={detalle.precio_venta}
                                                        onChange={(e) => updateProduct(index, 'precio_venta', parseFloat(e.target.value) || 0)}
                                                    />
                                                </td>
                                                <td className="p-2 text-right font-medium">
                                                    ${(detalle.cantidad * detalle.costo_unitario).toFixed(2)}
                                                </td>
                                                <td className="p-2">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8"
                                                        onClick={() => removeProduct(index)}
                                                        disabled={detallesProducto.length === 1}
                                                    >
                                                        <Trash2 className="h-4 w-4 text-red-500" />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Total */}
                    <div className="flex justify-end">
                        <div className="bg-muted px-4 py-2 rounded-lg">
                            <span className="text-sm text-muted-foreground mr-2">Total:</span>
                            <span className="text-lg font-bold text-green-600 dark:text-green-400">
                                ${getTotal().toFixed(2)}
                            </span>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? "Guardando..." : "Registrar Compra"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
