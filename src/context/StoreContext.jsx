import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { PRODUCTS as SEED_PRODUCTS, INITIAL_ORDERS, FALLBACK_IMG } from '../data/products'
import { dateTodayFa } from '../utils/format'

const StoreContext = createContext(null)
export const useStore = () => {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch { return fallback }
}
function save(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)) } catch { /* noop */ }
}

export function priceOf(product, mode, variantIdx = 0) {
  if (!product) return 0
  const base = mode === 'wholesale' ? product.wholesalePrice : product.price
  const v = product.variants?.[variantIdx]
  // larger pack variants carry a price multiplier hint in their label
  let mult = 1
  if (v) {
    if (/۱۵۰۰|گالن|۲ کیلو|۱۰۰۰ میلی‌لیتر \(سالن\)|صندلی/.test(v)) mult = 1.9
    else if (/۵۰۰ میلی|۶۰ میلی/.test(v) && variantIdx > 0) mult = 1.35
    else if (/پک ۳|ست کامل|پک دو/.test(v) && variantIdx > 0) mult = 1.7
  }
  return Math.round(base * mult)
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() => load('beaute_products_v1', SEED_PRODUCTS))
  const [mode, setMode] = useState(() => load('beaute_mode', 'retail'))
  const [user, setUser] = useState(() => load('beaute_user', null))
  const [cart, setCart] = useState(() => load('beaute_cart', []))
  const [wishlist, setWishlist] = useState(() => load('beaute_wishlist', []))
  const [orders, setOrders] = useState(() => load('beaute_orders_v1', INITIAL_ORDERS))
  const [addresses, setAddresses] = useState(() => load('beaute_addresses', [
    { id: 'a1', title: 'خانه', city: 'تهران', address: 'خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۲۴، واحد ۳', postal: '۱۹۶۵۸۱۳۴۵۶', receiver: 'مریم رضایی', phone: '۰۹۱۲ ۳۴۵ ۶۷۸۹' },
  ]))
  const [toasts, setToasts] = useState([])
  const toastId = useRef(1)

  useEffect(() => save('beaute_products_v1', products), [products])
  useEffect(() => save('beaute_mode', mode), [mode])
  useEffect(() => save('beaute_user', user), [user])
  useEffect(() => save('beaute_cart', cart), [cart])
  useEffect(() => save('beaute_wishlist', wishlist), [wishlist])
  useEffect(() => save('beaute_orders_v1', orders), [orders])
  useEffect(() => save('beaute_addresses', addresses), [addresses])

  const pushToast = useCallback((msg, type = 'success') => {
    const id = toastId.current++
    setToasts((t) => [...t.slice(-3), { id, msg, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3400)
  }, [])
  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), [])

  const getProduct = useCallback((id) => products.find((p) => p.id === id), [products])

  const addToCart = useCallback((product, qty = 1, variantIdx = 0, opts = {}) => {
    const variant = product.variants?.[variantIdx] || product.variants?.[0] || ''
    const minQty = opts.mode === 'wholesale' ? (product.moq || 1) : 1
    const finalQty = Math.max(qty, minQty)
    const key = `${product.id}::${variant}`
    setCart((prev) => {
      const ex = prev.find((i) => i.key === key)
      if (ex) return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + finalQty } : i))
      return [...prev, { key, id: product.id, variant, variantIdx, qty: finalQty }]
    })
    if (!opts.silent) {
      pushToast(
        opts.mode === 'wholesale'
          ? `«${product.name.slice(0, 32)}…» به سبد عمده اضافه شد (حداقل سفارش: ${product.moq})`
          : `«${product.name.slice(0, 32)}…» به سبد خرید اضافه شد`
      )
    }
  }, [pushToast])

  const updateQty = useCallback((key, qty, opts = {}) => {
    setCart((prev) => prev.map((i) => {
      if (i.key !== key) return i
      const p = products.find((x) => x.id === i.id)
      const min = opts.mode === 'wholesale' ? (p?.moq || 1) : 1
      const max = p ? Math.max(p.stock, min) : 999
      return { ...i, qty: Math.min(max, Math.max(min, qty)) }
    }))
  }, [products])

  const removeFromCart = useCallback((key) => {
    setCart((prev) => prev.filter((i) => i.key !== key))
    pushToast('کالا از سبد خرید حذف شد', 'info')
  }, [pushToast])

  const clearCart = useCallback(() => setCart([]), [])

  const toggleWishlist = useCallback((id) => {
    setWishlist((prev) => {
      const has = prev.includes(id)
      const p = products.find((x) => x.id === id)
      pushToast(has ? 'از علاقه‌مندی‌ها حذف شد' : `«${p?.name?.slice(0, 30) || 'محصول'}…» به علاقه‌مندی‌ها اضافه شد`, has ? 'info' : 'success')
      return has ? prev.filter((x) => x !== id) : [...prev, id]
    })
  }, [products, pushToast])

  const login = useCallback((u) => { setUser(u); pushToast(`خوش برگشتید، ${u.name}`) }, [pushToast])
  const register = useCallback((u) => { setUser(u); pushToast(`حساب «${u.name}» با موفقیت ساخته شد`) }, [pushToast])
  const logout = useCallback(() => { setUser(null); pushToast('از حساب خارج شدید', 'info') }, [pushToast])
  const updateUser = useCallback((patch) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : prev))
    pushToast('اطلاعات حساب به‌روزرسانی شد')
  }, [pushToast])

  const placeOrder = useCallback((details) => {
    const order = {
      id: `BTE-${90440 + Math.floor(Math.random() * 500)}`,
      date: dateTodayFa(),
      customer: details.customerName,
      type: user?.type === 'business' ? 'business' : 'individual',
      status: 'پرداخت‌شده',
      total: details.total,
      items: details.itemCount,
      seller: details.seller || 'بیوتی (BEAUTÉ)',
      address: details.address,
      phone: details.phone,
      payment: details.payment,
      lines: details.lines,
    }
    setOrders((prev) => [order, ...prev])
    setCart([])
    return order
  }, [user])

  const updateOrderStatus = useCallback((id, status) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)))
    pushToast(`وضعیت سفارش ${id} به «${status}» تغییر کرد`)
  }, [pushToast])

  // Seller product CRUD
  const saveProduct = useCallback((data, id) => {
    if (id) {
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)))
      pushToast('محصول به‌روزرسانی شد')
    } else {
      const newId = `p${Date.now()}`
      const product = {
        id: newId, added: 99, rating: 5, reviews: 0, sold: 0, badge: 'new',
        images: data.images?.length ? data.images : [FALLBACK_IMG],
        desc: data.desc || 'محصول جدید فروشگاه بیوتی.', ingredients: data.ingredients || [],
        specs: data.specs || {}, variants: data.variants?.length ? data.variants : ['استاندارد'],
        ...data,
      }
      setProducts((prev) => [product, ...prev])
      pushToast('محصول جدید منتشر شد')
      return newId
    }
    return id
  }, [pushToast])

  const deleteProduct = useCallback((id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id))
    setCart((prev) => prev.filter((i) => i.id !== id))
    pushToast('محصول حذف شد', 'info')
  }, [pushToast])

  const adjustStock = useCallback((id, delta) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p)))
  }, [])

  const resetDemo = useCallback(() => {
    setProducts(SEED_PRODUCTS); setOrders(INITIAL_ORDERS)
    pushToast('داده‌های نمایشی بازنشانی شد', 'info')
  }, [pushToast])

  const cartDetailed = useMemo(() => cart.map((i) => {
    const p = getProduct(i.id)
    return { ...i, product: p, unitPrice: p ? priceOf(p, mode, i.variantIdx || 0) : 0 }
  }).filter((i) => i.product), [cart, getProduct, mode])

  const cartCount = cartDetailed.reduce((s, i) => s + i.qty, 0)
  const cartSubtotal = cartDetailed.reduce((s, i) => s + i.unitPrice * i.qty, 0)
  const retailSavings = useMemo(() => cartDetailed.reduce((s, i) => {
    const retail = priceOf(i.product, 'retail', i.variantIdx || 0)
    return s + Math.max(0, retail - i.unitPrice) * i.qty
  }, 0), [cartDetailed])

  const value = {
    products, mode, setMode, user, cart, wishlist, orders, addresses, setAddresses,
    toasts, dismissToast, pushToast, getProduct,
    addToCart, updateQty, removeFromCart, clearCart, toggleWishlist,
    login, register, logout, updateUser, placeOrder, updateOrderStatus,
    saveProduct, deleteProduct, adjustStock, resetDemo,
    cartDetailed, cartCount, cartSubtotal, retailSavings,
  }
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
