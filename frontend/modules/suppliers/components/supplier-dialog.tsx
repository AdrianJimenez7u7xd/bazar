"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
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
import { Supplier } from "../types/supplier"

const supplierSchema = z.object({
    nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
    contacto: z.string().optional(),
    telefono: z.string().optional(),
    estado: z.string().optional(),
    direccion: z.string().optional(),
})

type SupplierFormValues = z.infer<typeof supplierSchema>

interface SupplierDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    supplier?: Supplier | null
    onSubmit: (values: SupplierFormValues) => Promise<void>
}

export function SupplierDialog({
    open,
    onOpenChange,
    supplier,
    onSubmit,
}: SupplierDialogProps) {
    const form = useForm<SupplierFormValues>({
        resolver: zodResolver(supplierSchema),
        defaultValues: {
            nombre: "",
            contacto: "",
            telefono: "",
            estado: "",
            direccion: "",
        },
    })

    useEffect(() => {
        if (supplier) {
            form.reset({
                nombre: supplier.nombre,
                contacto: supplier.contacto || "",
                telefono: supplier.telefono || "",
                estado: supplier.estado || "",
                direccion: supplier.direccion || "",
            })
        } else {
            form.reset({
                nombre: "",
                contacto: "",
                telefono: "",
                estado: "",
                direccion: "",
            })
        }
    }, [supplier, form, open])

    const handleSubmit = async (values: SupplierFormValues) => {
        await onSubmit(values)
        onOpenChange(false)
        form.reset()
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{supplier ? "Editar Proveedor" : "Nuevo Proveedor"}</DialogTitle>
                    <DialogDescription>
                        {supplier ? "Modifica los datos del proveedor." : "Ingresa los datos del nuevo proveedor."}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="nombre" className="text-right">
                            Nombre
                        </Label>
                        <div className="col-span-3">
                            <Input
                                id="nombre"
                                {...form.register("nombre")}
                            />
                            {form.formState.errors.nombre && (
                                <span className="text-xs text-red-500">{form.formState.errors.nombre.message}</span>
                            )}
                        </div>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="contacto" className="text-right">
                            Contacto
                        </Label>
                        <Input
                            id="contacto"
                            className="col-span-3"
                            {...form.register("contacto")}
                        />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="telefono" className="text-right">
                            Teléfono
                        </Label>
                        <Input
                            id="telefono"
                            className="col-span-3"
                            {...form.register("telefono")}
                        />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="estado" className="text-right">
                            Estado
                        </Label>
                        <Input
                            id="estado"
                            className="col-span-3"
                            placeholder="Ej: Jalisco, CDMX..."
                            {...form.register("estado")}
                        />
                    </div>
                    <div className="grid grid-cols-4 items-start gap-4">
                        <Label htmlFor="direccion" className="text-right pt-2">
                            Dirección
                        </Label>
                        <textarea
                            id="direccion"
                            className="col-span-3 flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            {...form.register("direccion")}
                        />
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={form.formState.isSubmitting}>
                            {form.formState.isSubmitting ? "Guardando..." : "Guardar"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
