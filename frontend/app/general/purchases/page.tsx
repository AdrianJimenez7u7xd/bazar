"use client"

import { useEffect, useState } from "react"
import { Plus, Package, Archive, Image as ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Purchase, PurchaseCreate } from "@/modules/purchases/types/purchase"
import { Supplier } from "@/modules/suppliers/types/supplier"
import { Material } from "@/modules/materials/types/material"
import { Category } from "@/modules/categories/types/category"
import { Product } from "@/modules/products/types/product"
import { purchaseService } from "@/modules/purchases/services/purchaseService"
import { supplierService } from "@/modules/suppliers/services/supplierService"
import { materialService } from "@/modules/materials/services/materialService"
import { categoryService } from "@/modules/categories/services/categoryService"
import { productService } from "@/modules/products/services/productService"
import { DataTable } from "@/modules/customers/components/data-table"
import { columns } from "@/modules/purchases/components/columns"
import { PurchaseDialog } from "@/modules/purchases/components/purchase-dialog"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"

export default function PurchasesPage() {
    const [purchases, setPurchases] = useState<Purchase[]>([])
    const [suppliers, setSuppliers] = useState<Supplier[]>([])
    const [materials, setMaterials] = useState<Material[]>([])
    const [categories, setCategories] = useState<Category[]>([])
    const [products, setProducts] = useState<Product[]>([])
    const [loading, setLoading] = useState(true)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [viewingPurchase, setViewingPurchase] = useState<Purchase | null>(null)

    const getToken = () => localStorage.getItem("accessToken") || ""

    const fetchData = async () => {
        setLoading(true)
        try {
            const token = getToken()
            const [purchasesData, suppliersData, materialsData, categoriesData, productsData] = await Promise.all([
                purchaseService.getAll(token),
                supplierService.getAll(token),
                materialService.getAll(token),
                categoryService.getAll(token),
                productService.getAll(token),
            ])
            setPurchases(purchasesData)
            setSuppliers(suppliersData)
            setMaterials(materialsData)
            setCategories(categoriesData)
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

    const handleView = (purchase: Purchase) => {
        setViewingPurchase(purchase)
    }

    const handleDelete = async (id: number) => {
        if (!confirm("¿Estás seguro de eliminar esta compra?")) return
        try {
            const token = getToken()
            await purchaseService.delete(id, token)
            await fetchData()
        } catch (error) {
            console.error("Failed to delete purchase", error)
            alert("Error al eliminar compra")
        }
    }

    const handleSubmit = async (data: PurchaseCreate) => {
        const token = getToken()
        await purchaseService.create(data, token)
        await fetchData()
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Compras</h1>
                <Button onClick={handleCreate}>
                    <Plus className="mr-2 h-4 w-4" />
                    Nueva Compra
                </Button>
            </div>

            {loading ? (
                <div className="flex justify-center p-8">Cargando...</div>
            ) : (
                <DataTable
                    columns={columns(handleView, handleDelete)}
                    data={purchases}
                />
            )}

            <PurchaseDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                suppliers={suppliers}
                materials={materials}
                categories={categories}
                products={products}
                onSubmit={handleSubmit}
            />

            {/* View Detail Dialog */}
            <Dialog open={!!viewingPurchase} onOpenChange={() => setViewingPurchase(null)}>
                <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            {viewingPurchase?.tipo === 'productos' ? (
                                <Package className="h-5 w-5" />
                            ) : (
                                <Archive className="h-5 w-5" />
                            )}
                            Compra #{viewingPurchase?.id}
                            <span className={`ml-2 px-2 py-0.5 text-xs rounded ${viewingPurchase?.tipo === 'productos'
                                ? 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300'
                                : 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                                }`}>
                                {viewingPurchase?.tipo === 'productos' ? 'Productos' : 'Materiales'}
                            </span>
                        </DialogTitle>
                    </DialogHeader>
                    {viewingPurchase && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="text-muted-foreground block text-xs uppercase tracking-wider mb-1">Proveedor</span>
                                    <p className="font-medium text-base">{viewingPurchase.proveedor_nombre || 'Sin proveedor'}</p>
                                </div>
                                <div>
                                    <span className="text-muted-foreground block text-xs uppercase tracking-wider mb-1">Fecha</span>
                                    <p className="font-medium text-base">
                                        {new Date(viewingPurchase.fecha).toLocaleString('es-MX')}
                                    </p>
                                </div>
                            </div>

                            {viewingPurchase.notas && (
                                <div className="text-sm bg-muted/50 p-3 rounded-md">
                                    <span className="text-muted-foreground block text-xs uppercase tracking-wider mb-1">Notas</span>
                                    <p>{viewingPurchase.notas}</p>
                                </div>
                            )}

                            {/* Receipt Image */}
                            {viewingPurchase.imagen && (
                                <div>
                                    <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                                        <ImageIcon className="h-4 w-4" /> Recibo / Nota
                                    </h4>
                                    <div className="border rounded-lg overflow-hidden bg-muted/20">
                                        <img
                                            src={viewingPurchase.imagen}
                                            alt="Recibo de compra"
                                            className="w-full h-auto max-h-[400px] object-contain"
                                        />
                                    </div>
                                    <div className="mt-1 text-right">
                                        <a
                                            href={viewingPurchase.imagen}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs text-blue-500 hover:underline"
                                        >
                                            Ver imagen original
                                        </a>
                                    </div>
                                </div>
                            )}

                            <div className="border-t pt-4">
                                <h4 className="text-sm font-medium mb-3">Detalle de {viewingPurchase.tipo}</h4>

                                {/* Materials Table */}
                                {viewingPurchase.tipo === 'materiales' && viewingPurchase.detalles_material?.length > 0 && (
                                    <table className="w-full text-sm border rounded-lg overflow-hidden">
                                        <thead className="bg-muted">
                                            <tr>
                                                <th className="text-left p-2">Material</th>
                                                <th className="text-right p-2">Cantidad</th>
                                                <th className="text-right p-2">Precio Unit.</th>
                                                <th className="text-right p-2">Subtotal</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {viewingPurchase.detalles_material.map((d, i) => (
                                                <tr key={i} className="border-t hover:bg-muted/30">
                                                    <td className="p-2 font-medium">{d.material_nombre}</td>
                                                    <td className="p-2 text-right">{d.cantidad}</td>
                                                    <td className="p-2 text-right">${d.precio_unitario.toFixed(2)}</td>
                                                    <td className="p-2 text-right">${d.subtotal?.toFixed(2)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot className="bg-muted font-medium">
                                            <tr>
                                                <td colSpan={3} className="p-2 text-right">Total:</td>
                                                <td className="p-2 text-right text-green-600">
                                                    ${viewingPurchase.total.toFixed(2)}
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                )}

                                {/* Products Table */}
                                {viewingPurchase.tipo === 'productos' && viewingPurchase.detalles_producto?.length > 0 && (
                                    <table className="w-full text-sm border rounded-lg overflow-hidden">
                                        <thead className="bg-muted">
                                            <tr>
                                                <th className="text-left p-2">Producto</th>
                                                <th className="text-right p-2">Cantidad</th>
                                                <th className="text-right p-2">Costo Unit.</th>
                                                <th className="text-right p-2">Precio Venta</th>
                                                <th className="text-right p-2">Subtotal</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {viewingPurchase.detalles_producto.map((d, i) => (
                                                <tr key={i} className="border-t hover:bg-muted/30">
                                                    <td className="p-2 font-medium">{d.producto_nombre || d.nombre_nuevo || 'Producto'}</td>
                                                    <td className="p-2 text-right">{d.cantidad}</td>
                                                    <td className="p-2 text-right">${d.costo_unitario.toFixed(2)}</td>
                                                    <td className="p-2 text-right text-green-600">${d.precio_venta.toFixed(2)}</td>
                                                    <td className="p-2 text-right font-medium">${d.subtotal?.toFixed(2)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot className="bg-muted font-medium">
                                            <tr>
                                                <td colSpan={4} className="p-2 text-right">Total:</td>
                                                <td className="p-2 text-right text-green-600">
                                                    ${viewingPurchase.total.toFixed(2)}
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                )}
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
