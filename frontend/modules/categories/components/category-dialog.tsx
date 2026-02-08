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
import { Category } from "../types/category"

const categorySchema = z.object({
    nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
    descripcion: z.string().optional(),
})

type CategoryFormValues = z.infer<typeof categorySchema>

interface CategoryDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    category?: Category | null
    onSubmit: (formData: FormData) => Promise<void>
}

export function CategoryDialog({
    open,
    onOpenChange,
    category,
    onSubmit,
}: CategoryDialogProps) {
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [existingImage, setExistingImage] = useState<string | null>(null)

    const form = useForm<CategoryFormValues>({
        resolver: zodResolver(categorySchema),
        defaultValues: {
            nombre: "",
            descripcion: "",
        },
    })

    useEffect(() => {
        if (category) {
            form.reset({
                nombre: category.nombre,
                descripcion: category.descripcion || "",
            })
            setExistingImage(category.imagen)
            setImageFile(null)
        } else {
            form.reset({
                nombre: "",
                descripcion: "",
            })
            setExistingImage(null)
            setImageFile(null)
        }
    }, [category, form, open])

    const handleSubmit = async (values: CategoryFormValues) => {
        const formData = new FormData()
        formData.append("nombre", values.nombre)
        if (values.descripcion) {
            formData.append("descripcion", values.descripcion)
        }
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
                    <DialogTitle>{category ? "Editar Categoría" : "Nueva Categoría"}</DialogTitle>
                    <DialogDescription>
                        {category ? "Modifica los datos de la categoría." : "Ingresa los datos de la nueva categoría."}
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
                    <div className="grid grid-cols-4 items-start gap-4">
                        <Label htmlFor="descripcion" className="text-right pt-2">
                            Descripción
                        </Label>
                        <textarea
                            id="descripcion"
                            className="col-span-3 flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            {...form.register("descripcion")}
                        />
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
