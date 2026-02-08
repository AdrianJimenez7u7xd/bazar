"use client"

import { useEffect, useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Material } from "@/modules/materials/types/material"
import { materialService } from "@/modules/materials/services/materialService"
import { DataTable } from "@/modules/customers/components/data-table"
import { columns } from "@/modules/materials/components/columns"
import { MaterialDialog } from "@/modules/materials/components/material-dialog"

export default function MaterialsPage() {
    const [materials, setMaterials] = useState<Material[]>([])
    const [loading, setLoading] = useState(true)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingMaterial, setEditingMaterial] = useState<Material | null>(null)

    const getToken = () => localStorage.getItem("accessToken") || ""

    const fetchMaterials = async () => {
        setLoading(true)
        try {
            const token = getToken()
            const data = await materialService.getAll(token)
            setMaterials(data)
        } catch (error) {
            console.error("Failed to fetch materials", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchMaterials()
    }, [])

    const handleCreate = () => {
        setEditingMaterial(null)
        setIsDialogOpen(true)
    }

    const handleEdit = (material: Material) => {
        setEditingMaterial(material)
        setIsDialogOpen(true)
    }

    const handleDelete = async (id: number) => {
        if (!confirm("¿Estás seguro de eliminar este material?")) return
        try {
            const token = getToken()
            await materialService.delete(id, token)
            await fetchMaterials()
        } catch (error) {
            console.error("Failed to delete material", error)
            alert("Error al eliminar material")
        }
    }

    const handleSubmit = async (formData: FormData) => {
        try {
            const token = getToken()
            if (editingMaterial) {
                await materialService.update(editingMaterial.id, formData, token)
            } else {
                await materialService.create(formData, token)
            }
            await fetchMaterials()
        } catch (error) {
            console.error("Failed to save material", error)
            alert("Error al guardar material")
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Materiales</h1>
                <Button onClick={handleCreate}>
                    <Plus className="mr-2 h-4 w-4" />
                    Nuevo Material
                </Button>
            </div>

            {loading ? (
                <div className="flex justify-center p-8">Cargando...</div>
            ) : (
                <DataTable
                    columns={columns(handleEdit, handleDelete)}
                    data={materials}
                />
            )}

            <MaterialDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                material={editingMaterial}
                onSubmit={handleSubmit}
            />
        </div>
    )
}
