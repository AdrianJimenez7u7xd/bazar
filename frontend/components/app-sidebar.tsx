"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Users,
    Settings,
    LogOut,
    ChevronLeft,
    ChevronRight,
    CreditCard,
    Store,
    Sun,
    Moon
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Truck } from "lucide-react"

const sidebarItems = [
    {
        title: "General",
        items: [
            {
                title: "Dashboard",
                href: "/general/dashboard",
                icon: LayoutDashboard,
            },
        ],
    },
    {
        title: "Gestión",
        items: [
            {
                title: "Categorías",
                href: "/general/categories",
                icon: Package,
            },
            {
                title: "Materiales",
                href: "/general/materials",
                icon: Package,
            },
            {
                title: "Productos",
                href: "/general/products",
                icon: Package,
            },
            {
                title: "Inventario",
                href: "/general/inventory",
                icon: Package,
            },
            {
                title: "Ventas",
                href: "/general/sales",
                icon: ShoppingCart,
            },
            {
                title: "Clientes",
                href: "/general/customers",
                icon: Users,
            },
            {
                title: "Proveedores",
                href: "/general/suppliers",
                icon: Truck,
            },
            {
                title: "Compras",
                href: "/general/purchases",
                icon: ShoppingCart,
            },
            {
                title: "Apartados",
                href: "/general/layaways",
                icon: CreditCard,
            },
        ],
    },
    {
        title: "Sistema",
        items: [
            {
                title: "Configuración",
                href: "/general/settings",
                icon: Settings,
            },
        ],
    },
]

export function AppSidebar() {
    const pathname = usePathname()
    const { setTheme, theme } = useTheme()
    const [isCollapsed, setIsCollapsed] = React.useState(false)
    const [mounted, setMounted] = React.useState(false)

    React.useEffect(() => {
        setMounted(true)
    }, [])

    return (
        <div
            className={cn(
                "relative flex flex-col h-full border-r bg-zinc-50/50 dark:bg-zinc-950/50 transition-all duration-300 ease-in-out",
                isCollapsed ? "w-16" : "w-64"
            )}
        >
            {/* Header */}
            <div className="flex items-center h-16 px-4 border-b bg-background/50 backdrop-blur-sm">
                {!isCollapsed && (
                    <div className="flex items-center gap-2 overflow-hidden whitespace-nowrap animate-in fade-in duration-300">
                        <div className="bg-primary/10 p-1.5 rounded-md">
                            <Store className="h-5 w-5 text-primary" />
                        </div>
                        <span className="font-bold text-lg tracking-tight text-foreground">Bazar</span>
                    </div>
                )}
                {isCollapsed && (
                    <div className="mx-auto">
                        <Store className="h-5 w-5 text-primary" />
                    </div>
                )}

                <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                        "absolute -right-3 top-6 h-6 w-6 rounded-full border bg-background shadow-md hover:bg-zinc-100 dark:hover:bg-zinc-800 z-10",
                        "hidden md:flex items-center justify-center p-0"
                    )}
                    onClick={() => setIsCollapsed(!isCollapsed)}
                >
                    {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
                </Button>
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
                <nav className="space-y-1">
                    {sidebarItems.map((group, index) => (
                        <div key={index} className="mb-4">
                            {!isCollapsed && (
                                <h3 className="mb-2 px-2 text-[10px] font-bold text-muted-foreground/70 uppercase tracking-widest">
                                    {group.title}
                                </h3>
                            )}
                            <div className="space-y-1">
                                {group.items.map((item) => {
                                    const Icon = item.icon
                                    const isActive = pathname === item.href
                                    return (
                                        <Button
                                            key={item.href}
                                            variant={isActive ? "secondary" : "ghost"}
                                            size={isCollapsed ? "icon" : "sm"}
                                            className={cn(
                                                "w-full font-medium transition-colors",
                                                isCollapsed ? "h-9 w-9 p-0 justify-center" : "justify-start px-2",
                                                isActive
                                                    ? "bg-white dark:bg-zinc-800 shadow-sm text-primary"
                                                    : "text-muted-foreground hover:text-foreground hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50"
                                            )}
                                            asChild
                                            title={isCollapsed ? item.title : undefined}
                                        >
                                            <Link href={item.href}>
                                                <Icon className={cn("h-4 w-4", !isCollapsed && "mr-2")} />
                                                {!isCollapsed && <span>{item.title}</span>}
                                            </Link>
                                        </Button>
                                    )
                                })}
                            </div>
                        </div>
                    ))}
                </nav>
            </div>

            {/* Footer */}
            <div className="p-3 border-t bg-background/50 backdrop-blur-sm space-y-1">
                <Button
                    variant="ghost"
                    size="sm"
                    className={cn(
                        "w-full justify-start text-muted-foreground hover:text-foreground",
                        isCollapsed ? "justify-center px-0" : "px-2"
                    )}
                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                    title={isCollapsed ? "Cambiar tema" : undefined}
                >
                    <div className="relative h-4 w-4 mr-0">
                        <Sun className="absolute h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                        <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                    </div>
                    {!isCollapsed && <span className="ml-2">Tema</span>}
                </Button>

                <Button
                    variant="ghost"
                    size="sm"
                    className={cn(
                        "w-full text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20",
                        isCollapsed ? "justify-center px-0" : "justify-start px-2"
                    )}
                    onClick={() => {
                        if (typeof window !== 'undefined') {
                            localStorage.clear()
                            window.location.href = "/login"
                        }
                    }}
                    title={isCollapsed ? "Cerrar sesión" : undefined}
                >
                    <LogOut className={cn("h-4 w-4", !isCollapsed && "mr-2")} />
                    {!isCollapsed && <span>Salir</span>}
                </Button>
            </div>
        </div>
    )
}
