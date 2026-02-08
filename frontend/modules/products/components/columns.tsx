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
import { Product } from "../types/product"

export const columns = (onEdit: (product: Product) => void, onDelete: (id: number) => void): ColumnDef<Product>[] => [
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
        accessorKey: "categoria_nombre",
        header: "Categoría",
        cell: ({ row }) => {
            const cat = row.getValue("categoria_nombre") as string | null
            return cat || <span className="text-muted-foreground">Sin categoría</span>
        }
    },
    {
        accessorKey: "precio_venta",
        header: "Precio",
        cell: ({ row }) => {
            const price = row.getValue("precio_venta") as number
            return <span className="font-medium">${price.toFixed(2)}</span>
        }
    },
    {
        accessorKey: "stock_disponible",
        header: "Stock",
        cell: ({ row }) => {
            const stock = row.original.stock_disponible
            const apartado = row.original.stock_apartado
            const isLow = stock <= 3
            return (
                <div className="flex flex-col">
                    <span className={`font-medium ${isLow ? 'text-red-600' : 'text-green-600'}`}>
                        {stock} disponible{stock !== 1 ? 's' : ''}
                    </span>
                    {apartado > 0 && (
                        <span className="text-xs text-amber-600">
                            ({apartado} apartado{apartado !== 1 ? 's' : ''})
                        </span>
                    )}
                </div>
            )
        }
    },
    {
        accessorKey: "es_manualidad",
        header: "Manualidad",
        cell: ({ row }) => {
            const isManualidad = row.getValue("es_manualidad") as boolean
            return isManualidad ? (
                <span className="text-purple-600 dark:text-purple-400">✓ Sí</span>
            ) : (
                <span className="text-muted-foreground">No</span>
            )
        }
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const product = row.original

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
                        <DropdownMenuItem onClick={() => onEdit(product)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onDelete(product.id)} className="text-red-600 focus:text-red-600">
                            <Trash className="mr-2 h-4 w-4" />
                            Eliminar
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )
        },
    },
]
