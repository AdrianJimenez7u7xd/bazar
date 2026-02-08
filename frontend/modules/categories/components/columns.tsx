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
import { Category } from "../types/category"

export const columns = (onEdit: (category: Category) => void, onDelete: (id: number) => void): ColumnDef<Category>[] => [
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
        accessorKey: "descripcion",
        header: "Descripción",
        cell: ({ row }) => {
            const desc = row.getValue("descripcion") as string
            return desc ? (
                <span className="line-clamp-2 max-w-xs">{desc}</span>
            ) : (
                <span className="text-muted-foreground">Sin descripción</span>
            )
        }
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const category = row.original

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
                        <DropdownMenuItem onClick={() => onEdit(category)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onDelete(category.id)} className="text-red-600 focus:text-red-600">
                            <Trash className="mr-2 h-4 w-4" />
                            Eliminar
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )
        },
    },
]
