"use client"

import { useEffect, useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Category } from "@/modules/categories/types/category"
import { categoryService } from "@/modules/categories/services/categoryService"
import { DataTable } from "@/modules/customers/components/data-table"
import { columns } from "@/modules/categories/components/columns"
import { CategoryDialog } from "@/modules/categories/components/category-dialog"

export default function CategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(true)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingCategory, setEditingCategory] = useState<Category | null>(null)

    const getToken = () => localStorage.getItem("accessToken") || ""

    const fetchCategories = async () => {
        setLoading(true)
        try {
            const token = getToken()
            const data = await categoryService.getAll(token)
            setCategories(data)
        } catch (error) {
            console.error("Failed to fetch categories", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchCategories()
    }, [])

    const handleCreate = () => {
        setEditingCategory(null)
        setIsDialogOpen(true)
    }

    const handleEdit = (category: Category) => {
        setEditingCategory(category)
        setIsDialogOpen(true)
    }

    const handleDelete = async (id: number) => {
        if (!confirm("¿Estás seguro de eliminar esta categoría?")) return
        try {
            const token = getToken()
            await categoryService.delete(id, token)
            await fetchCategories()
        } catch (error) {
            console.error("Failed to delete category", error)
            alert("Error al eliminar categoría")
        }
    }

    const handleSubmit = async (formData: FormData) => {
        try {
            const token = getToken()
            if (editingCategory) {
                await categoryService.update(editingCategory.id, formData, token)
            } else {
                await categoryService.create(formData, token)
            }
            await fetchCategories()
        } catch (error) {
            console.error("Failed to save category", error)
            alert("Error al guardar categoría")
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Categorías de Productos</h1>
                <Button onClick={handleCreate}>
                    <Plus className="mr-2 h-4 w-4" />
                    Nueva Categoría
                </Button>
            </div>

            {loading ? (
                <div className="flex justify-center p-8">Cargando...</div>
            ) : (
                <DataTable
                    columns={columns(handleEdit, handleDelete)}
                    data={categories}
                />
            )}

            <CategoryDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                category={editingCategory}
                onSubmit={handleSubmit}
            />
        </div>
    )
}
