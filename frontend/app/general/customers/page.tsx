"use client"

import { useEffect, useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Customer } from "@/modules/customers/types/customer"
import { customerService } from "@/modules/customers/services/customerService"
import { DataTable } from "@/modules/customers/components/data-table"
import { columns } from "@/modules/customers/components/columns"
import { CustomerDialog } from "@/modules/customers/components/customer-dialog"

export default function CustomersPage() {
    const [customers, setCustomers] = useState<Customer[]>([])
    const [loading, setLoading] = useState(true)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)

    // Helper to get token (in real app, use a hook or context)
    const getToken = () => localStorage.getItem("accessToken") || ""

    const fetchCustomers = async () => {
        setLoading(true)
        try {
            const token = getToken()
            const data = await customerService.getAll(token)
            setCustomers(data)
        } catch (error) {
            console.error("Failed to fetch customers", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchCustomers()
    }, [])

    const handleCreate = () => {
        setEditingCustomer(null)
        setIsDialogOpen(true)
    }

    const handleEdit = (customer: Customer) => {
        setEditingCustomer(customer)
        setIsDialogOpen(true)
    }

    const handleDelete = async (id: number) => {
        if (!confirm("¿Estás seguro de eliminar este cliente?")) return
        try {
            const token = getToken()
            await customerService.delete(id, token)
            await fetchCustomers()
        } catch (error) {
            console.error("Failed to delete customer", error)
            alert("Error al eliminar cliente")
        }
    }

    const handleSubmit = async (values: any) => {
        try {
            const token = getToken()
            if (editingCustomer) {
                await customerService.update(editingCustomer.id, values, token)
            } else {
                await customerService.create(values, token)
            }
            await fetchCustomers()
        } catch (error) {
            console.error("Failed to save customer", error)
            alert("Error al guardar cliente")
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Clientes</h1>
                <Button onClick={handleCreate}>
                    <Plus className="mr-2 h-4 w-4" />
                    Nuevo Cliente
                </Button>
            </div>

            {loading ? (
                <div className="flex justify-center p-8">Cargando...</div>
            ) : (
                <DataTable
                    columns={columns(handleEdit, handleDelete)}
                    data={customers}
                />
            )}

            <CustomerDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                customer={editingCustomer}
                onSubmit={handleSubmit}
            />
        </div>
    )
}
