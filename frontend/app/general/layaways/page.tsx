"use client"

import { useEffect, useState } from "react"
import { Plus, Image, X, Calendar, DollarSign, Percent, Minus, ShoppingBag, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Layaway, LayawayCreate, LayawayDetail, ESTADO_LABELS, ESTADO_COLORS } from "@/modules/layaways/types/layaway"
import { Customer } from "@/modules/customers/types/customer"
import { Product } from "@/modules/products/types/product"
import { layawayService } from "@/modules/layaways/services/layawayService"
import { customerService } from "@/modules/customers/services/customerService"
import { productService } from "@/modules/products/services/productService"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"

interface CartItem extends Product {
    cantidad: number;
}

export default function LayawaysPage() {
    const [layaways, setLayaways] = useState<Layaway[]>([])
    const [customers, setCustomers] = useState<Customer[]>([])
    const [products, setProducts] = useState<Product[]>([])
    const [loading, setLoading] = useState(true)
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [selectedLayaway, setSelectedLayaway] = useState<Layaway | null>(null)
    const [paymentAmount, setPaymentAmount] = useState("")
    const [paymentNotes, setPaymentNotes] = useState("")

    // Cart state for creation
    const [cartItems, setCartItems] = useState<CartItem[]>([])
    const [createCliente, setCreateCliente] = useState("")
    const [createEnganche, setCreateEnganche] = useState("")
    const [createDescuento, setCreateDescuento] = useState("0")
    const [createFechaLimite, setCreateFechaLimite] = useState("")
    const [createNotas, setCreateNotas] = useState("")

    const getToken = () => localStorage.getItem("accessToken") || ""

    const fetchData = async () => {
        setLoading(true)
        try {
            const token = getToken()
            const [layawaysData, customersData, productsData] = await Promise.all([
                layawayService.getAll(token),
                customerService.getAll(token),
                productService.getAll(token),
            ])
            setLayaways(layawaysData)
            setCustomers(customersData)
            setProducts(productsData)
        } catch (error) {
            console.error("Failed to fetch data", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    const availableProducts = products.filter(p => {
        const inCart = cartItems.find(item => item.id === p.id)
        const cartQty = inCart ? inCart.cantidad : 0
        return (p.stock_disponible - cartQty) > 0
    })

    const addToCart = (product: Product) => {
        const existing = cartItems.find(item => item.id === product.id)
        if (existing) {
            if (existing.cantidad < product.stock_disponible) {
                updateQuantity(product.id, existing.cantidad + 1)
            }
        } else {
            setCartItems([...cartItems, { ...product, cantidad: 1 }])
        }
    }

    const removeFromCart = (productId: number) => {
        setCartItems(cartItems.filter(item => item.id !== productId))
    }

    const updateQuantity = (productId: number, cantidad: number) => {
        if (cantidad < 1) return
        const product = products.find(p => p.id === productId)
        if (!product) return

        if (cantidad > product.stock_disponible) {
            alert(`Solo hay ${product.stock_disponible} unidades disponibles`)
            return
        }

        setCartItems(cartItems.map(item =>
            item.id === productId ? { ...item, cantidad } : item
        ))
    }

    const getSubtotal = () => {
        return cartItems.reduce((sum, item) => sum + (item.cantidad * item.precio_venta), 0)
    }

    const getTotal = () => {
        const subtotal = getSubtotal()
        const desc = parseFloat(createDescuento) || 0
        return subtotal * (1 - desc / 100)
    }

    const getSaldoPendiente = () => {
        const eng = parseFloat(createEnganche) || 0
        return getTotal() - eng
    }

    const resetCreateForm = () => {
        setCartItems([])
        setCreateCliente("")
        setCreateEnganche("")
        setCreateDescuento("0")
        setCreateFechaLimite("")
        setCreateNotas("")
    }

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        if (cartItems.length === 0 || !createCliente) {
            alert("Selecciona cliente y al menos un producto")
            return
        }
        try {
            const token = getToken()
            const detalles: Omit<LayawayDetail, 'id' | 'producto_nombre' | 'producto_imagen' | 'subtotal'>[] =
                cartItems.map(item => ({
                    producto: item.id,
                    cantidad: item.cantidad,
                    precio_unitario: item.precio_venta,
                }))

            await layawayService.create({
                cliente: parseInt(createCliente),
                enganche: parseFloat(createEnganche) || 0,
                descuento: parseFloat(createDescuento) || 0,
                fecha_limite: createFechaLimite || null,
                notas: createNotas,
                detalles,
            }, token)
            await fetchData()
            setIsCreateOpen(false)
            resetCreateForm()
        } catch (error) {
            alert("Error al crear apartado")
        }
    }

    const handleAddPayment = async () => {
        if (!selectedLayaway || !paymentAmount) return
        try {
            const token = getToken()
            await layawayService.addPayment(selectedLayaway.id, parseFloat(paymentAmount), paymentNotes, token)
            await fetchData()
            setSelectedLayaway(null)
            setPaymentAmount("")
            setPaymentNotes("")
        } catch (error) {
            alert("Error al registrar pago")
        }
    }

    const handleCancel = async (id: number) => {
        if (!confirm("¿Cancelar este apartado? Los productos volverán a estar disponibles.")) return
        try {
            const token = getToken()
            await layawayService.cancel(id, token)
            await fetchData()
        } catch (error) {
            alert("Error al cancelar apartado")
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Apartados</h1>
                <Button onClick={() => setIsCreateOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Nuevo Apartado
                </Button>
            </div>

            {loading ? (
                <div className="flex justify-center p-8">Cargando...</div>
            ) : layaways.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                    No hay apartados registrados
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {layaways.map(layaway => (
                        <div key={layaway.id} className="border rounded-lg overflow-hidden bg-card">
                            {/* Header */}
                            <div className="p-3 border-b flex items-center justify-between bg-muted/50">
                                <span className="font-mono text-sm">#{layaway.id}</span>
                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ESTADO_COLORS[layaway.estado]}`}>
                                    {ESTADO_LABELS[layaway.estado]}
                                </span>
                            </div>

                            {/* Customer & Products count */}
                            <div className="p-3">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <div className="font-medium">{layaway.cliente_nombre}</div>
                                        <div className="text-sm text-muted-foreground">
                                            {layaway.detalles?.length || 0} producto(s)
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-lg font-bold text-green-600 dark:text-green-400">
                                            ${layaway.total.toFixed(2)}
                                        </div>
                                        {layaway.descuento > 0 && (
                                            <div className="text-xs text-orange-600">-{layaway.descuento}% desc.</div>
                                        )}
                                    </div>
                                </div>

                                {/* Products thumbnails */}
                                <div className="flex gap-1 flex-wrap mb-3">
                                    {layaway.detalles?.slice(0, 4).map((d, i) => (
                                        <div key={i} className="w-10 h-10 rounded overflow-hidden bg-muted">
                                            {d.producto_imagen ? (
                                                <img src={d.producto_imagen} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <Image className="h-4 w-4 text-muted-foreground" />
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                    {(layaway.detalles?.length || 0) > 4 && (
                                        <div className="w-10 h-10 rounded bg-muted flex items-center justify-center text-xs">
                                            +{(layaway.detalles?.length || 0) - 4}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Progress */}
                            <div className="px-3 pb-3">
                                <div className="flex justify-between text-xs mb-1">
                                    <span>Progreso: {layaway.progreso}%</span>
                                    <span className="text-orange-600 dark:text-orange-400">
                                        Pendiente: ${layaway.saldo_pendiente.toFixed(2)}
                                    </span>
                                </div>
                                <div className="h-2 bg-muted rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-green-500 transition-all"
                                        style={{ width: `${layaway.progreso}%` }}
                                    />
                                </div>
                                {layaway.fecha_limite && (
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2">
                                        <Calendar className="h-3 w-3" />
                                        Límite: {new Date(layaway.fecha_limite).toLocaleDateString('es-MX')}
                                    </div>
                                )}
                            </div>

                            {/* Payments */}
                            {layaway.pagos?.length > 0 && (
                                <div className="px-3 pb-3">
                                    <div className="text-xs font-medium mb-1">Pagos ({layaway.pagos.length}):</div>
                                    <div className="max-h-16 overflow-y-auto space-y-1">
                                        {layaway.pagos.map(pago => (
                                            <div key={pago.id} className="flex justify-between text-xs bg-muted/50 px-2 py-1 rounded">
                                                <span>{new Date(pago.fecha).toLocaleDateString('es-MX')}</span>
                                                <span className="font-medium">${pago.monto.toFixed(2)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Actions */}
                            {layaway.estado === 'activo' && (
                                <div className="p-3 border-t flex gap-2">
                                    <Button
                                        size="sm"
                                        className="flex-1"
                                        onClick={() => setSelectedLayaway(layaway)}
                                    >
                                        <DollarSign className="h-4 w-4 mr-1" />
                                        Abonar
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleCancel(layaway.id)}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Create Dialog - Cart Style */}
            <Dialog open={isCreateOpen} onOpenChange={(isOpen) => {
                if (!isOpen) resetCreateForm()
                setIsCreateOpen(isOpen)
            }}>
                <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-hidden flex flex-col">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <ShoppingBag className="h-5 w-5" />
                            Nuevo Apartado
                        </DialogTitle>
                        <DialogDescription>
                            Selecciona productos para apartar
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleCreate} className="flex flex-col flex-1 overflow-hidden gap-4">
                        {/* Top Controls */}
                        <div className="grid grid-cols-5 gap-3">
                            <div>
                                <Label className="text-xs">Cliente *</Label>
                                <select
                                    required
                                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                                    value={createCliente}
                                    onChange={(e) => setCreateCliente(e.target.value)}
                                >
                                    <option value="">Seleccionar...</option>
                                    {customers.map(c => (
                                        <option key={c.id} value={c.id}>{c.nombre}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <Label className="text-xs">Enganche</Label>
                                <Input
                                    type="number"
                                    step="0.01"
                                    className="h-9"
                                    value={createEnganche}
                                    onChange={(e) => setCreateEnganche(e.target.value)}
                                    placeholder="0.00"
                                />
                            </div>
                            <div>
                                <Label className="text-xs flex items-center gap-1">
                                    <Percent className="h-3 w-3" /> Descuento
                                </Label>
                                <Input
                                    type="number"
                                    min="0"
                                    max="100"
                                    className="h-9"
                                    value={createDescuento}
                                    onChange={(e) => setCreateDescuento(e.target.value)}
                                />
                            </div>
                            <div>
                                <Label className="text-xs">Fecha Límite</Label>
                                <Input
                                    type="date"
                                    className="h-9"
                                    value={createFechaLimite}
                                    onChange={(e) => setCreateFechaLimite(e.target.value)}
                                />
                            </div>
                            <div>
                                <Label className="text-xs">Notas</Label>
                                <Input
                                    className="h-9"
                                    value={createNotas}
                                    onChange={(e) => setCreateNotas(e.target.value)}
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
                                    {availableProducts.map(product => (
                                        <div
                                            key={product.id}
                                            onClick={() => addToCart(product)}
                                            className="border rounded-lg p-2 cursor-pointer hover:border-primary hover:bg-accent transition-colors"
                                        >
                                            <div className="aspect-square rounded-md overflow-hidden bg-muted mb-2">
                                                {product.imagen ? (
                                                    <img src={product.imagen} alt={product.nombre} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <Image className="h-8 w-8 text-muted-foreground" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="text-xs font-medium truncate">{product.nombre}</div>
                                            <div className="text-sm font-bold text-green-600 dark:text-green-400">
                                                ${product.precio_venta.toFixed(2)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Cart */}
                            <div className="w-72 flex flex-col border rounded-lg overflow-hidden">
                                <div className="bg-muted px-3 py-2 font-medium text-sm flex items-center gap-2">
                                    <ShoppingBag className="h-4 w-4" />
                                    A Apartar ({cartItems.length})
                                </div>

                                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                                    {cartItems.map(item => (
                                        <div key={item.id} className="border rounded-lg p-2 bg-background">
                                            <div className="flex gap-2">
                                                <div className="w-10 h-10 rounded overflow-hidden bg-muted flex-shrink-0">
                                                    {item.imagen ? (
                                                        <img src={item.imagen} alt="" className="w-full h-full object-cover" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center">
                                                            <Image className="h-4 w-4 text-muted-foreground" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="text-xs font-medium truncate">{item.nombre}</div>
                                                    <div className="text-xs text-green-600">${item.precio_venta.toFixed(2)}</div>
                                                </div>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-6 w-6"
                                                    onClick={() => removeFromCart(item.id)}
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
                                                        onClick={() => updateQuantity(item.id, item.cantidad - 1)}
                                                    >
                                                        <Minus className="h-3 w-3" />
                                                    </Button>
                                                    <span className="w-6 text-center text-sm">{item.cantidad}</span>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="icon"
                                                        className="h-6 w-6"
                                                        onClick={() => updateQuantity(item.id, item.cantidad + 1)}
                                                    >
                                                        <Plus className="h-3 w-3" />
                                                    </Button>
                                                </div>
                                                <div className="text-sm font-bold">
                                                    ${(item.cantidad * item.precio_venta).toFixed(2)}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {cartItems.length === 0 && (
                                        <div className="text-center text-muted-foreground py-8 text-sm">
                                            Sin productos
                                        </div>
                                    )}
                                </div>

                                {/* Cart Footer */}
                                <div className="border-t bg-muted p-3 space-y-1 text-sm">
                                    <div className="flex justify-between">
                                        <span>Subtotal:</span>
                                        <span>${getSubtotal().toFixed(2)}</span>
                                    </div>
                                    {parseFloat(createDescuento) > 0 && (
                                        <div className="flex justify-between text-orange-600">
                                            <span>Descuento ({createDescuento}%):</span>
                                            <span>-${(getSubtotal() * parseFloat(createDescuento) / 100).toFixed(2)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between font-bold">
                                        <span>Total:</span>
                                        <span className="text-green-600">${getTotal().toFixed(2)}</span>
                                    </div>
                                    {parseFloat(createEnganche) > 0 && (
                                        <div className="flex justify-between text-blue-600">
                                            <span>Enganche:</span>
                                            <span>-${parseFloat(createEnganche).toFixed(2)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between font-bold border-t pt-1">
                                        <span>Saldo Pendiente:</span>
                                        <span className="text-orange-600">${Math.max(0, getSaldoPendiente()).toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <DialogFooter>
                            <Button type="submit" disabled={cartItems.length === 0 || !createCliente}>
                                Crear Apartado
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Payment Dialog */}
            <Dialog open={!!selectedLayaway} onOpenChange={() => setSelectedLayaway(null)}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle>Registrar Abono</DialogTitle>
                        <DialogDescription>
                            Apartado #{selectedLayaway?.id} - {selectedLayaway?.cliente_nombre}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="bg-muted rounded-lg p-3 text-sm">
                            <div className="flex justify-between">
                                <span>Total:</span>
                                <span>${selectedLayaway?.total.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-orange-600 dark:text-orange-400 font-medium">
                                <span>Pendiente:</span>
                                <span>${selectedLayaway?.saldo_pendiente.toFixed(2)}</span>
                            </div>
                        </div>
                        <div>
                            <Label>Monto del abono *</Label>
                            <Input
                                type="number"
                                step="0.01"
                                min="0.01"
                                max={selectedLayaway?.saldo_pendiente}
                                className="mt-1"
                                value={paymentAmount}
                                onChange={(e) => setPaymentAmount(e.target.value)}
                                placeholder={`Máximo: $${selectedLayaway?.saldo_pendiente.toFixed(2)}`}
                            />
                            {selectedLayaway && parseFloat(paymentAmount) > selectedLayaway.saldo_pendiente && (
                                <p className="text-xs text-red-500 mt-1">
                                    El abono no puede ser mayor al saldo pendiente.
                                </p>
                            )}
                        </div>
                        <div>
                            <Label>Notas</Label>
                            <Input
                                className="mt-1"
                                value={paymentNotes}
                                onChange={(e) => setPaymentNotes(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            onClick={handleAddPayment}
                            disabled={
                                !paymentAmount ||
                                isNaN(parseFloat(paymentAmount)) ||
                                parseFloat(paymentAmount) <= 0 ||
                                (selectedLayaway ? parseFloat(paymentAmount) > selectedLayaway.saldo_pendiente : false)
                            }
                        >
                            Registrar Abono
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
