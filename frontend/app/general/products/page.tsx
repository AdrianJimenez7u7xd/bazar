"use client"

import { useEffect, useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Product } from "@/modules/products/types/product"
import { Category } from "@/modules/categories/types/category"
import { productService } from "@/modules/products/services/productService"
import { categoryService } from "@/modules/categories/services/categoryService"
import { DataTable } from "@/modules/customers/components/data-table"
import { columns } from "@/modules/products/components/columns"
import { ProductDialog } from "@/modules/products/components/product-dialog"

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([])
    const [categories, setCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(true)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingProduct, setEditingProduct] = useState<Product | null>(null)

    const getToken = () => localStorage.getItem("accessToken") || ""

    const fetchData = async () => {
        setLoading(true)
        try {
            const token = getToken()
            const [productsData, categoriesData] = await Promise.all([
                productService.getAll(token),
                categoryService.getAll(token),
            ])
            setProducts(productsData)
            setCategories(categoriesData)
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
        setEditingProduct(null)
        setIsDialogOpen(true)
    }

    const handleEdit = (product: Product) => {
        setEditingProduct(product)
        setIsDialogOpen(true)
    }

    const handleDelete = async (id: number) => {
        if (!confirm("¿Estás seguro de eliminar este producto?")) return
        try {
            const token = getToken()
            await productService.delete(id, token)
            await fetchData()
        } catch (error) {
            console.error("Failed to delete product", error)
            alert("Error al eliminar producto")
        }
    }

    const handleSubmit = async (formData: FormData) => {
        try {
            const token = getToken()
            if (editingProduct) {
                await productService.update(editingProduct.id, formData, token)
            } else {
                await productService.create(formData, token)
            }
            await fetchData()
        } catch (error) {
            console.error("Failed to save product", error)
            alert("Error al guardar producto")
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Productos</h1>
                <Button onClick={handleCreate}>
                    <Plus className="mr-2 h-4 w-4" />
                    Nuevo Producto
                </Button>
            </div>

            {loading ? (
                <div className="flex justify-center p-8">Cargando...</div>
            ) : (
                <DataTable
                    columns={columns(handleEdit, handleDelete)}
                    data={products}
                />
            )}

            <ProductDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                product={editingProduct}
                categories={categories}
                onSubmit={handleSubmit}
            />
        </div>
    )
}
