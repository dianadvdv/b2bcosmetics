import { useEffect } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { CheckCircle2, Info, X, PackageSearch } from 'lucide-react'
import { StoreProvider, useStore } from './context/StoreContext'
import Header from './components/Header'
import Footer from './components/Footer'
import { EmptyState } from './components/ui'
import Home from './pages/Home'
import Catalog from './pages/Catalog'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import { LoginPage, RegisterPage } from './pages/Auth'
import AccountDashboard from './pages/AccountDashboard'
import SellerDashboard from './pages/SellerDashboard'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname])
  return null
}

function Toasts() {
  const { toasts, dismissToast } = useStore()
  return (
    <div className="pointer-events-none fixed bottom-20 right-4 z-[60] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 lg:bottom-6">
      {toasts.map((t) => (
        <div key={t.id} className="anim-toast pointer-events-auto flex items-start gap-2.5 rounded-2xl bg-ink px-4 py-3 text-cream shadow-lift">
          {t.type === 'error'
            ? <Info size={18} className="mt-0.5 shrink-0 text-[#E08B8B]" />
            : t.type === 'info'
              ? <Info size={18} className="mt-0.5 shrink-0 text-mauve-soft" />
              : <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-400" />}
          <p className="flex-1 text-[13px] leading-6">{t.msg}</p>
          <button onClick={() => dismissToast(t.id)} className="rounded-full p-1 hover:bg-white/15" aria-label="بستن پیام"><X size={15} /></button>
        </div>
      ))}
    </div>
  )
}

function NotFound() {
  return (
    <div className="container-x pt-12">
      <EmptyState icon={PackageSearch} title="صفحه‌ای که دنبالش بودید پیدا نشد" desc="ممکن است نشانی تغییر کرده باشد یا محصولی که جست‌وجو می‌کنید حذف شده باشد. از فروشگاه بیوتی ادامه دهید.">
        <Link to="/" className="btn-primary">بازگشت به خانه</Link>
        <Link to="/shop" className="btn-outline">مشاهده فروشگاه</Link>
      </EmptyState>
    </div>
  )
}

function Shell() {
  const location = useLocation()
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <Header />
      <main className="flex-1">
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Catalog key={`shop-${location.search}`} />} />
          <Route path="/category/:slug" element={<Catalog key={`cat-${location.pathname}-${location.search}`} />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/account" element={<AccountDashboard />} />
          <Route path="/seller" element={<SellerDashboard />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <div className="h-[62px] bg-ink lg:hidden" />
      <Toasts />
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  )
}
