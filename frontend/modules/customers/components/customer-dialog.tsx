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
import { Customer } from "../types/customer"

const customerSchema = z.object({
    nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
    telefono: z.string().optional(),
    correo: z.string().email("Correo inválido").optional().or(z.literal("")),
    direccion: z.string().optional(),
})

type CustomerFormValues = z.infer<typeof customerSchema>

interface CustomerDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    customer?: Customer | null
    onSubmit: (values: CustomerFormValues) => Promise<void>
}

export function CustomerDialog({
    open,
    onOpenChange,
    customer,
    onSubmit,
}: CustomerDialogProps) {
    const form = useForm<CustomerFormValues>({
        resolver: zodResolver(customerSchema),
        defaultValues: {
            nombre: "",
            telefono: "",
            correo: "",
            direccion: "",
        },
    })

    useEffect(() => {
        if (customer) {
            form.reset({
                nombre: customer.nombre,
                telefono: customer.telefono || "",
                correo: customer.correo || "",
                direccion: customer.direccion || "",
            })
        } else {
            form.reset({
                nombre: "",
                telefono: "",
                correo: "",
                direccion: "",
            })
        }
    }, [customer, form, open])

    const handleSubmit = async (values: CustomerFormValues) => {
        await onSubmit(values)
        onOpenChange(false)
        form.reset()
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{customer ? "Editar Cliente" : "Nuevo Cliente"}</DialogTitle>
                    <DialogDescription>
                        {customer ? "Modifica los datos del cliente." : "Ingresa los datos del nuevo cliente."}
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
                                className="col-span-3"
                                {...form.register("nombre")}
                            />
                            {form.formState.errors.nombre && (
                                <span className="text-xs text-red-500">{form.formState.errors.nombre.message}</span>
                            )}
                        </div>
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
                        <Label htmlFor="correo" className="text-right">
                            Correo
                        </Label>
                        <div className="col-span-3">
                            <Input
                                id="correo"
                                className="col-span-3"
                                {...form.register("correo")}
                            />
                            {form.formState.errors.correo && (
                                <span className="text-xs text-red-500">{form.formState.errors.correo.message}</span>
                            )}
                        </div>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="direccion" className="text-right">
                            Dirección
                        </Label>
                        <Input
                            id="direccion"
                            className="col-span-3"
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
