"use client"

import { useState } from "react"
import { Trash2, Image, Minus, Plus, ShoppingCart, Percent } from "lucide-react"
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
import { SaleCreate, SaleDetail } from "../types/sale"
import { Customer } from "@/modules/customers/types/customer"
import { Product } from "@/modules/products/types/product"

interface CartItem {
    producto: Product;
    cantidad: number;
}

interface SaleCartDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    customers: Customer[]
    products: Product[]
    onSubmit: (data: SaleCreate) => Promise<void>
}

export function SaleCartDialog({
    open,
    onOpenChange,
    customers,
    products,
    onSubmit,
}: SaleCartDialogProps) {
    const [cliente, setCliente] = useState<string>("")
    const [metodoPago, setMetodoPago] = useState<string>("efectivo")
    const [notas, setNotas] = useState("")
    const [descuento, setDescuento] = useState<number>(0)
    const [cartItems, setCartItems] = useState<CartItem[]>([])
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Only show products with stock_disponible > 0
    const availableProducts = products.filter(p => p.stock_disponible > 0)

    const addToCart = (product: Product) => {
        const existing = cartItems.find(item => item.producto.id === product.id)
        if (existing) {
            // Increment quantity if not exceeding available stock
            if (existing.cantidad < product.stock_disponible) {
                updateQuantity(product.id, existing.cantidad + 1)
            }
        } else {
            setCartItems([...cartItems, { producto: product, cantidad: 1 }])
        }
    }

    const removeFromCart = (productId: number) => {
        setCartItems(cartItems.filter(item => item.producto.id !== productId))
    }

    const updateQuantity = (productId: number, cantidad: number) => {
        if (cantidad < 1) return
        setCartItems(cartItems.map(item => {
            if (item.producto.id === productId) {
                // Don't allow more than available stock
                const maxQty = item.producto.stock_disponible
                return { ...item, cantidad: Math.min(cantidad, maxQty) }
            }
            return item
        }))
    }

    const getCartItemQty = (productId: number): number => {
        const item = cartItems.find(i => i.producto.id === productId)
        return item?.cantidad || 0
    }

    const getSubtotal = () => {
        return cartItems.reduce((sum, item) => sum + (item.cantidad * item.producto.precio_venta), 0)
    }

    const getTotal = () => {
        const subtotal = getSubtotal()
        return subtotal * (1 - descuento / 100)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (cartItems.length === 0) {
            alert("Agrega al menos un producto al carrito")
            return
        }

        // Validate stock
        for (const item of cartItems) {
            if (item.cantidad > item.producto.stock_disponible) {
                alert(`No hay suficiente stock de "${item.producto.nombre}". Disponible: ${item.producto.stock_disponible}`)
                return
            }
        }

        setIsSubmitting(true)
        try {
            const detalles: Omit<SaleDetail, 'id' | 'producto_nombre' | 'producto_imagen' | 'subtotal'>[] = cartItems.map(item => ({
                producto: item.producto.id,
                cantidad: item.cantidad,
                precio_unitario: item.producto.precio_venta,
            }))

            await onSubmit({
                cliente: cliente ? parseInt(cliente) : null,
                metodo_pago: metodoPago,
                notas,
                descuento,
                detalles,
            })
            resetForm()
            onOpenChange(false)
        } catch (error: any) {
            console.error("Error creating sale", error)
            alert(error?.response?.data?.detalles?.[0] || "Error al crear venta")
        } finally {
            setIsSubmitting(false)
        }
    }

    const resetForm = () => {
        setCliente("")
        setMetodoPago("efectivo")
        setNotas("")
        setDescuento(0)
        setCartItems([])
    }

    return (
        <Dialog open={open} onOpenChange={(isOpen) => {
            if (!isOpen) resetForm()
            onOpenChange(isOpen)
        }}>
            <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-hidden flex flex-col">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <ShoppingCart className="h-5 w-5" />
                        Nueva Venta
                    </DialogTitle>
                    <DialogDescription>
                        Selecciona productos para agregar al carrito
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden gap-4">
                    {/* Top Controls */}
                    <div className="grid grid-cols-4 gap-3">
                        <div>
                            <Label htmlFor="cliente" className="text-xs">Cliente</Label>
                            <select
                                id="cliente"
                                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                                value={cliente}
                                onChange={(e) => setCliente(e.target.value)}
                            >
                                <option value="">Sin cliente</option>
                                {customers.map((cust) => (
                                    <option key={cust.id} value={cust.id}>{cust.nombre}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <Label htmlFor="metodo_pago" className="text-xs">Método de Pago</Label>
                            <select
                                id="metodo_pago"
                                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                                value={metodoPago}
                                onChange={(e) => setMetodoPago(e.target.value)}
                            >
                                <option value="efectivo">💵 Efectivo</option>
                                <option value="tarjeta">💳 Tarjeta</option>
                                <option value="transferencia">📱 Transferencia</option>
                            </select>
                        </div>
                        <div>
                            <Label htmlFor="descuento" className="text-xs flex items-center gap-1">
                                <Percent className="h-3 w-3" /> Descuento
                            </Label>
                            <Input
                                id="descuento"
                                type="number"
                                min="0"
                                max="100"
                                step="1"
                                className="h-9"
                                value={descuento}
                                onChange={(e) => setDescuento(parseFloat(e.target.value) || 0)}
                            />
                        </div>
                        <div>
                            <Label htmlFor="notas" className="text-xs">Notas</Label>
                            <Input
                                id="notas"
                                className="h-9"
                                value={notas}
                                onChange={(e) => setNotas(e.target.value)}
                                placeholder="Observaciones..."
                            />
                        </div>
                    </div>

                    {/* Main Content: Products + Cart */}
                    <div className="flex gap-4 flex-1 overflow-hidden min-h-0">
                        {/* Available Products Grid */}
                        <div className="flex-1 overflow-y-auto border rounded-lg p-3">
                            <div className="text-sm font-medium mb-2 text-muted-foreground">
                                Productos Disponibles ({availableProducts.length})
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                                {availableProducts.map(product => {
                                    const inCart = getCartItemQty(product.id)
                                    const remaining = product.stock_disponible - inCart
                                    return (
                                        <div
                                            key={product.id}
                                            onClick={() => remaining > 0 && addToCart(product)}
                                            className={`border rounded-lg p-2 transition-colors ${remaining > 0
                                                    ? 'cursor-pointer hover:border-primary hover:bg-accent'
                                                    : 'opacity-50 cursor-not-allowed'
                                                }`}
                                        >
                                            <div className="aspect-square rounded-md overflow-hidden bg-muted mb-2 relative">
                                                {product.imagen ? (
                                                    <img src={product.imagen} alt={product.nombre} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <Image className="h-8 w-8 text-muted-foreground" />
                                                    </div>
                                                )}
                                                {/* Stock Badge */}
                                                <div className={`absolute top-1 right-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${remaining <= 3 ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
                                                    }`}>
                                                    {remaining} disp.
                                                </div>
                                                {inCart > 0 && (
                                                    <div className="absolute top-1 left-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-primary text-primary-foreground">
                                                        {inCart} en carrito
                                                    </div>
                                                )}
                                            </div>
                                            <div className="text-xs font-medium truncate">{product.nombre}</div>
                                            <div className="text-sm font-bold text-green-600 dark:text-green-400">
                                                ${product.precio_venta.toFixed(2)}
                                            </div>
                                        </div>
                                    )
                                })}
                                {availableProducts.length === 0 && (
                                    <div className="col-span-3 text-center text-muted-foreground py-8">
                                        No hay productos con stock disponible
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Cart */}
                        <div className="w-72 flex flex-col border rounded-lg overflow-hidden">
                            <div className="bg-muted px-3 py-2 font-medium text-sm flex items-center gap-2">
                                <ShoppingCart className="h-4 w-4" />
                                Carrito ({cartItems.reduce((sum, i) => sum + i.cantidad, 0)} items)
                            </div>

                            <div className="flex-1 overflow-y-auto p-2 space-y-2">
                                {cartItems.map(item => (
                                    <div key={item.producto.id} className="border rounded-lg p-2 bg-background">
                                        <div className="flex gap-2">
                                            <div className="w-12 h-12 rounded overflow-hidden bg-muted flex-shrink-0">
                                                {item.producto.imagen ? (
                                                    <img src={item.producto.imagen} alt={item.producto.nombre} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <Image className="h-4 w-4 text-muted-foreground" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="text-xs font-medium truncate">{item.producto.nombre}</div>
                                                <div className="text-xs text-green-600 dark:text-green-400 font-bold">
                                                    ${item.producto.precio_venta.toFixed(2)}
                                                </div>
                                                <div className="text-[10px] text-muted-foreground">
                                                    Stock: {item.producto.stock_disponible}
                                                </div>
                                            </div>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6 flex-shrink-0"
                                                onClick={() => removeFromCart(item.producto.id)}
                                            >
                                                <Trash2 className="h-3 w-3 text-red-500" />
                                            </Button>
                                        </div>
                                        <div className="flex items-center justify-between mt-2">
                                            <div className="flex items-center gap-1">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    className="h-6 w-6"
                                                    onClick={() => updateQuantity(item.producto.id, item.cantidad - 1)}
                                                >
                                                    <Minus className="h-3 w-3" />
                                                </Button>
                                                <span className="w-8 text-center text-sm">{item.cantidad}</span>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    className="h-6 w-6"
                                                    onClick={() => updateQuantity(item.producto.id, item.cantidad + 1)}
                                                    disabled={item.cantidad >= item.producto.stock_disponible}
                                                >
                                                    <Plus className="h-3 w-3" />
                                                </Button>
                                            </div>
                                            <div className="text-sm font-bold">
                                                ${(item.cantidad * item.producto.precio_venta).toFixed(2)}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {cartItems.length === 0 && (
                                    <div className="text-center text-muted-foreground py-8 text-sm">
                                        Carrito vacío
                                    </div>
                                )}
                            </div>

                            {/* Cart Footer */}
                            <div className="border-t bg-muted p-3 space-y-1">
                                <div className="flex justify-between text-sm">
                                    <span>Subtotal:</span>
                                    <span>${getSubtotal().toFixed(2)}</span>
                                </div>
                                {descuento > 0 && (
                                    <div className="flex justify-between text-sm text-orange-600 dark:text-orange-400">
                                        <span>Descuento ({descuento}%):</span>
                                        <span>-${(getSubtotal() * descuento / 100).toFixed(2)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between font-bold text-lg border-t pt-2">
                                    <span>Total:</span>
                                    <span className="text-green-600 dark:text-green-400">${getTotal().toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="submit" disabled={isSubmitting || cartItems.length === 0} className="w-full sm:w-auto">
                            {isSubmitting ? "Procesando..." : `Completar Venta - $${getTotal().toFixed(2)}`}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
