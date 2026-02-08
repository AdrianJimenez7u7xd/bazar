"use client"

import { useEffect, useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Supplier } from "@/modules/suppliers/types/supplier"
import { supplierService } from "@/modules/suppliers/services/supplierService"
import { DataTable } from "@/modules/customers/components/data-table"
import { columns } from "@/modules/suppliers/components/columns"
import { SupplierDialog } from "@/modules/suppliers/components/supplier-dialog"

export default function SuppliersPage() {
    const [suppliers, setSuppliers] = useState<Supplier[]>([])
    const [loading, setLoading] = useState(true)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null)

    const getToken = () => localStorage.getItem("accessToken") || ""

    const fetchSuppliers = async () => {
        setLoading(true)
        try {
            const token = getToken()
            const data = await supplierService.getAll(token)
            setSuppliers(data)
        } catch (error) {
            console.error("Failed to fetch suppliers", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchSuppliers()
    }, [])

    const handleCreate = () => {
        setEditingSupplier(null)
        setIsDialogOpen(true)
    }

    const handleEdit = (supplier: Supplier) => {
        setEditingSupplier(supplier)
        setIsDialogOpen(true)
    }

    const handleDelete = async (id: number) => {
        if (!confirm("¿Estás seguro de eliminar este proveedor?")) return
        try {
            const token = getToken()
            await supplierService.delete(id, token)
            await fetchSuppliers()
        } catch (error) {
            console.error("Failed to delete supplier", error)
            alert("Error al eliminar proveedor")
        }
    }

    const handleSubmit = async (values: any) => {
        try {
            const token = getToken()
            if (editingSupplier) {
                await supplierService.update(editingSupplier.id, values, token)
            } else {
                await supplierService.create(values, token)
            }
            await fetchSuppliers()
        } catch (error) {
            console.error("Failed to save supplier", error)
            alert("Error al guardar proveedor")
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Proveedores</h1>
                <Button onClick={handleCreate}>
                    <Plus className="mr-2 h-4 w-4" />
                    Nuevo Proveedor
                </Button>
            </div>

            {loading ? (
                <div className="flex justify-center p-8">Cargando...</div>
            ) : (
                <DataTable
                    columns={columns(handleEdit, handleDelete)}
                    data={suppliers}
                />
            )}

            <SupplierDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                supplier={editingSupplier}
                onSubmit={handleSubmit}
            />
        </div>
    )
}
