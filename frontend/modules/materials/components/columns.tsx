"use client"

import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, ArrowUpDown, Pencil, Trash, Image } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Material } from "../types/material"

export const columns = (onEdit: (material: Material) => void, onDelete: (id: number) => void): ColumnDef<Material>[] => [
    {
        accessorKey: "imagen",
        header: "",
        cell: ({ row }) => {
            const imagen = row.getValue("imagen") as string | null
            return (
                <div className="w-12 h-12 rounded-md overflow-hidden bg-muted flex items-center justify-center">
                    {imagen ? (
                        <img src={imagen} alt="" className="w-full h-full object-cover" />
                    ) : (
                        <Image className="h-5 w-5 text-muted-foreground" />
                    )}
                </div>
            )
        },
    },
    {
        accessorKey: "nombre",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Nombre
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            )
        },
    },
    {
        accessorKey: "unidad_medida",
        header: "Unidad",
    },
    {
        accessorKey: "stock_actual",
        header: "Stock",
        cell: ({ row }) => {
            const stock = row.getValue("stock_actual") as number
            const unit = row.original.unidad_medida
            return <span className="font-medium">{stock} {unit}</span>
        }
    },
    {
        accessorKey: "precio_unitario_promedio",
        header: "Precio Unit.",
        cell: ({ row }) => {
            const price = row.getValue("precio_unitario_promedio") as number
            return <span className="font-medium">${price.toFixed(2)}</span>
        }
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const material = row.original

            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => onEdit(material)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onDelete(material.id)} className="text-red-600 focus:text-red-600">
                            <Trash className="mr-2 h-4 w-4" />
                            Eliminar
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )
        },
    },
]
