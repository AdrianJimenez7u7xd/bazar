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
import { Product } from "../types/product"
import { Category } from "@/modules/categories/types/category"

const productSchema = z.object({
    nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
    categoria: z.string().optional(),
    es_manualidad: z.boolean(),
    costo_base: z.number().min(0, "El costo no puede ser negativo"),
    precio_venta: z.number().min(0, "El precio no puede ser negativo"),
    estado: z.enum(['disponible', 'apartado', 'vendido']),
})

type ProductFormValues = z.infer<typeof productSchema>

interface ProductDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    product?: Product | null
    categories: Category[]
    onSubmit: (formData: FormData) => Promise<void>
}

export function ProductDialog({
    open,
    onOpenChange,
    product,
    categories,
    onSubmit,
}: ProductDialogProps) {
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [existingImage, setExistingImage] = useState<string | null>(null)

    const form = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema),
        defaultValues: {
            nombre: "",
            categoria: "",
            es_manualidad: false,
            costo_base: 0,
            precio_venta: 0,
            estado: 'disponible',
        },
    })

    useEffect(() => {
        if (product) {
            form.reset({
                nombre: product.nombre,
                categoria: product.categoria?.toString() || "",
                es_manualidad: product.es_manualidad,
                costo_base: product.costo_base,
                precio_venta: product.precio_venta,
                estado: product.estado,
            })
            setExistingImage(product.imagen)
            setImageFile(null)
        } else {
            form.reset({
                nombre: "",
                categoria: "",
                es_manualidad: false,
                costo_base: 0,
                precio_venta: 0,
                estado: 'disponible',
            })
            setExistingImage(null)
            setImageFile(null)
        }
    }, [product, form, open])

    const handleSubmit = async (values: ProductFormValues) => {
        const formData = new FormData()
        formData.append("nombre", values.nombre)
        if (values.categoria) {
            formData.append("categoria", values.categoria)
        }
        formData.append("es_manualidad", values.es_manualidad.toString())
        formData.append("costo_base", values.costo_base.toString())
        formData.append("precio_venta", values.precio_venta.toString())
        formData.append("estado", values.estado)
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
            <DialogContent className="sm:max-w-[550px]">
                <DialogHeader>
                    <DialogTitle>{product ? "Editar Producto" : "Nuevo Producto"}</DialogTitle>
                    <DialogDescription>
                        {product ? "Modifica los datos del producto." : "Ingresa los datos del nuevo producto."}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="nombre" className="text-right">Nombre</Label>
                        <div className="col-span-3">
                            <Input id="nombre" {...form.register("nombre")} />
                            {form.formState.errors.nombre && (
                                <span className="text-xs text-red-500">{form.formState.errors.nombre.message}</span>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="categoria" className="text-right">Categoría</Label>
                        <select
                            id="categoria"
                            className="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                            {...form.register("categoria")}
                        >
                            <option value="">Sin categoría</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="costo_base" className="text-right">Costo Base</Label>
                        <div className="col-span-3">
                            <Input
                                id="costo_base"
                                type="number"
                                step="0.01"
                                {...form.register("costo_base", { valueAsNumber: true })}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="precio_venta" className="text-right">Precio Venta</Label>
                        <div className="col-span-3">
                            <Input
                                id="precio_venta"
                                type="number"
                                step="0.01"
                                {...form.register("precio_venta", { valueAsNumber: true })}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="estado" className="text-right">Estado</Label>
                        <select
                            id="estado"
                            className="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                            {...form.register("estado")}
                        >
                            <option value="disponible">Disponible</option>
                            <option value="apartado">Apartado</option>
                            <option value="vendido">Vendido</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label className="text-right">Manualidad</Label>
                        <div className="col-span-3 flex items-center">
                            <input
                                type="checkbox"
                                id="es_manualidad"
                                className="h-4 w-4 rounded border-gray-300"
                                {...form.register("es_manualidad")}
                            />
                            <label htmlFor="es_manualidad" className="ml-2 text-sm text-muted-foreground">
                                Es una manualidad
                            </label>
                        </div>
                    </div>

                    <div className="grid grid-cols-4 items-start gap-4">
                        <Label className="text-right pt-2">Imagen</Label>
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
