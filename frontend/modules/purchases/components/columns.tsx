"use client"

import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, ArrowUpDown, Eye, Trash, Package, Archive, Image as ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Purchase } from "../types/purchase"

export const columns = (onView: (purchase: Purchase) => void, onDelete: (id: number) => void): ColumnDef<Purchase>[] => [
    {
        accessorKey: "id",
        header: "# Compra",
        cell: ({ row }) => <span className="font-mono">#{row.getValue("id")}</span>
    },
    {
        accessorKey: "tipo",
        header: "Tipo",
        cell: ({ row }) => {
            const tipo = row.getValue("tipo") as string
            return (
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${tipo === 'productos'
                    ? 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300'
                    : 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                    }`}>
                    {tipo === 'productos' ? (
                        <><Package className="h-3 w-3" /> Productos</>
                    ) : (
                        <><Archive className="h-3 w-3" /> Materiales</>
                    )}
                </span>
            )
        }
    },
    {
        accessorKey: "fecha",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Fecha
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            )
        },
        cell: ({ row }) => {
            const date = new Date(row.getValue("fecha"))
            return date.toLocaleDateString('es-MX', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        }
    },
    {
        accessorKey: "proveedor_nombre",
        header: "Proveedor",
        cell: ({ row }) => {
            const prov = row.getValue("proveedor_nombre") as string | null
            return prov || <span className="text-muted-foreground">Sin proveedor</span>
        }
    },
    {
        accessorKey: "imagen",
        header: "Recibo",
        cell: ({ row }) => {
            const imagen = row.original.imagen
            return imagen ? <ImageIcon className="h-4 w-4 text-muted-foreground" /> : null
        }
    },
    {
        accessorKey: "total",
        header: "Total",
        cell: ({ row }) => {
            const total = row.getValue("total") as number
            return <span className="font-bold text-green-600 dark:text-green-400">${total.toFixed(2)}</span>
        }
    },
    {
        id: "items",
        header: "Items",
        cell: ({ row }) => {
            const purchase = row.original
            const count = purchase.tipo === 'materiales'
                ? purchase.detalles_material?.length || 0
                : purchase.detalles_producto?.length || 0
            return <span className="text-muted-foreground">{count} items</span>
        }
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const purchase = row.original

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
                        <DropdownMenuItem onClick={() => onView(purchase)}>
                            <Eye className="mr-2 h-4 w-4" />
                            Ver Detalle
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onDelete(purchase.id)} className="text-red-600 focus:text-red-600">
                            <Trash className="mr-2 h-4 w-4" />
                            Eliminar
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )
        },
    },
]
