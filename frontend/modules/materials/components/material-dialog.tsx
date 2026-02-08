"use client"

import { useEffect, useState } from "react"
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
import { ImageUpload } from "@/components/ui/image-upload"
import { Material } from "../types/material"

const materialSchema = z.object({
    nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
    unidad_medida: z.string().optional(),
    stock_actual: z.number().min(0, "El stock no puede ser negativo"),
    precio_unitario_promedio: z.number().min(0, "El precio no puede ser negativo"),
})

type MaterialFormValues = z.infer<typeof materialSchema>

interface MaterialDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    material?: Material | null
    onSubmit: (formData: FormData) => Promise<void>
}

export function MaterialDialog({
    open,
    onOpenChange,
    material,
    onSubmit,
}: MaterialDialogProps) {
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [existingImage, setExistingImage] = useState<string | null>(null)

    const form = useForm<MaterialFormValues>({
        resolver: zodResolver(materialSchema),
        defaultValues: {
            nombre: "",
            unidad_medida: "",
            stock_actual: 0,
            precio_unitario_promedio: 0,
        },
    })

    useEffect(() => {
        if (material) {
            form.reset({
                nombre: material.nombre,
                unidad_medida: material.unidad_medida || "",
                stock_actual: material.stock_actual,
                precio_unitario_promedio: material.precio_unitario_promedio,
            })
            setExistingImage(material.imagen)
            setImageFile(null)
        } else {
            form.reset({
                nombre: "",
                unidad_medida: "",
                stock_actual: 0,
                precio_unitario_promedio: 0,
            })
            setExistingImage(null)
            setImageFile(null)
        }
    }, [material, form, open])

    const handleSubmit = async (values: MaterialFormValues) => {
        const formData = new FormData()
        formData.append("nombre", values.nombre)
        if (values.unidad_medida) {
            formData.append("unidad_medida", values.unidad_medida)
        }
        formData.append("stock_actual", values.stock_actual.toString())
        formData.append("precio_unitario_promedio", values.precio_unitario_promedio.toString())
        if (imageFile) {
            formData.append("imagen", imageFile)
        }

        await onSubmit(formData)
        onOpenChange(false)
        form.reset()
        setImageFile(null)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>{material ? "Editar Material" : "Nuevo Material"}</DialogTitle>
                    <DialogDescription>
                        {material ? "Modifica los datos del material." : "Ingresa los datos del nuevo material."}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="nombre" className="text-right">
                            Nombre
                        </Label>
                        <div className="col-span-3">
                            <Input id="nombre" {...form.register("nombre")} />
                            {form.formState.errors.nombre && (
                                <span className="text-xs text-red-500">{form.formState.errors.nombre.message}</span>
                            )}
                        </div>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="unidad_medida" className="text-right">
                            Unidad
                        </Label>
                        <Input
                            id="unidad_medida"
                            className="col-span-3"
                            placeholder="kg, piezas, metros..."
                            {...form.register("unidad_medida")}
                        />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="stock_actual" className="text-right">
                            Stock
                        </Label>
                        <div className="col-span-3">
                            <Input
                                id="stock_actual"
                                type="number"
                                step="0.01"
                                {...form.register("stock_actual", { valueAsNumber: true })}
                            />
                            {form.formState.errors.stock_actual && (
                                <span className="text-xs text-red-500">{form.formState.errors.stock_actual.message}</span>
                            )}
                        </div>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="precio_unitario_promedio" className="text-right">
                            Precio Unit.
                        </Label>
                        <div className="col-span-3">
                            <Input
                                id="precio_unitario_promedio"
                                type="number"
                                step="0.01"
                                {...form.register("precio_unitario_promedio", { valueAsNumber: true })}
                            />
                            {form.formState.errors.precio_unitario_promedio && (
                                <span className="text-xs text-red-500">{form.formState.errors.precio_unitario_promedio.message}</span>
                            )}
                        </div>
                    </div>
                    <div className="grid grid-cols-4 items-start gap-4">
                        <Label className="text-right pt-2">
                            Imagen
                        </Label>
                        <div className="col-span-3">
                            <ImageUpload
                                value={existingImage}
                                onChange={(file) => setImageFile(file)}
                                onRemove={() => setExistingImage(null)}
                            />
                        </div>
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
