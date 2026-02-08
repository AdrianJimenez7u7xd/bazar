"use client"

import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, ArrowUpDown, Eye, Trash } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sale, METODO_PAGO_LABELS, METODO_PAGO_COLORS } from "../types/sale"

export const columns = (onView: (sale: Sale) => void, onDelete: (id: number) => void): ColumnDef<Sale>[] => [
    {
        accessorKey: "id",
        header: "# Venta",
        cell: ({ row }) => <span className="font-mono">#{row.getValue("id")}</span>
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
        accessorKey: "cliente_nombre",
        header: "Cliente",
        cell: ({ row }) => {
            const cli = row.getValue("cliente_nombre") as string | null
            return cli || <span className="text-muted-foreground">Venta sin cliente</span>
        }
    },
    {
        accessorKey: "metodo_pago",
        header: "Método",
        cell: ({ row }) => {
            const metodo = row.getValue("metodo_pago") as Sale['metodo_pago']
            return (
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${METODO_PAGO_COLORS[metodo]}`}>
                    {METODO_PAGO_LABELS[metodo]}
                </span>
            )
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
        accessorKey: "detalles",
        header: "Productos",
        cell: ({ row }) => {
            const detalles = row.getValue("detalles") as any[]
            return <span className="text-muted-foreground">{detalles?.length || 0} items</span>
        }
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const sale = row.original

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
                        <DropdownMenuItem onClick={() => onView(sale)}>
                            <Eye className="mr-2 h-4 w-4" />
                            Ver Detalle
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onDelete(sale.id)} className="text-red-600 focus:text-red-600">
                            <Trash className="mr-2 h-4 w-4" />
                            Eliminar
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )
        },
    },
]
