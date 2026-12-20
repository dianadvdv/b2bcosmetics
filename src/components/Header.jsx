import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import {
  Search, ShoppingBag, Heart, User, Menu, X, Building2, Store, ChevronDown,
  Home, LayoutGrid, CircleUserRound, LogOut, Truck, ShieldCheck, Sparkles,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { CATEGORIES } from '../data/products'
import { SafeImg } from './ui'
import { toFa } from '../utils/format'

export function ModeToggle({ size = 'md' }) {
  const { mode, setMode } = useStore()
  const cls = size === 'sm' ? 'px-3 py-1.5 text-[12px]' : 'px-4 py-2 text-[13px]'
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-sand p-1" role="group" aria-label="حالت خرید">
      <button
        onClick={() => setMode('retail')}
        className={`inline-flex items-center gap-1.5 rounded-full font-bold transition ${cls} ${mode === 'retail' ? 'bg-white text-ink shadow-card' : 'text-taupe hover:text-ink'}`}
      >
        <User size={15} /> خرید تکی
        <span className="hidden text-[10px] font-semibold opacity-60 sm:inline">B2C</span>
      </button>
      <button
        onClick={() => setMode('wholesale')}
        className={`inline-flex items-center gap-1.5 rounded-full font-bold transition ${cls} ${mode === 'wholesale' ? 'bg-ink text-cream shadow-card' : 'text-taupe hover:text-ink'}`}
      >
        <Building2 size={15} /> خرید عمده
        <span className="hidden text-[10px] font-semibold opacity-60 sm:inline">B2B</span>
      </button>
    </div>
  )
}

function Logo() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink font-latin text-xl text-cream">B</span>
      <span className="leading-none">
        <span className="block font-latin text-[22px] tracking-[0.18em] text-ink">BEAUTÉ</span>
        <span className="mt-1 block text-[10px] font-medium tracking-wide text-taupe">بازار تخصصی زیبایی و مراقبت شخصی</span>
      </span>
    </Link>
  )
}

export default function Header() {
  const navigate = useNavigate()
  const location = useLocation()
  const { products, cartCount, wishlist, user, logout, mode, pushToast } = useStore()
  const [q, setQ] = useState('')
  const [openSug, setOpenSug] = useState(false)
  const [openUser, setOpenUser] = useState(false)
  const [openMenu, setOpenMenu] = useState(false)
  const searchRef = useRef(null)

  useEffect(() => { setOpenMenu(false); setOpenUser(false); setOpenSug(false) }, [location.pathname, location.search])
  useEffect(() => {
    const h = (e) => { if (searchRef.current && !searchRef.current.contains(e.target)) setOpenSug(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const suggestions = useMemo(() => {
    const t = q.trim()
    if (t.length < 2) return []
    return products.filter((p) => `${p.name} ${p.brand} ${p.latin}`.toLowerCase().includes(t.toLowerCase())).slice(0, 6)
  }, [q, products])

  const submitSearch = (e) => {
    e?.preventDefault()
    navigate(`/shop?q=${encodeURIComponent(q.trim())}`)
    setOpenSug(false)
  }

  const navCls = ({ isActive }) =>
    `whitespace-nowrap px-3 py-2 text-[13.5px] font-medium transition hover:text-mauve-dark ${isActive ? 'text-mauve-dark font-bold' : 'text-cocoa'}`

  const searchBox = (id) => (
    <form onSubmit={submitSearch} className="relative w-full" role="search">
      <Search size={18} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-taupe" />
      <input
        id={id}
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpenSug(true) }}
        onFocus={() => setOpenSug(true)}
        placeholder="جست‌وجوی محصول، برند یا دسته‌بندی… مثلاً شامپو کراتین"
        className="w-full rounded-full border border-line bg-white py-3 pl-4 pr-11 text-sm outline-none transition placeholder:text-taupe/80 focus:border-mauve focus:ring-4 focus:ring-mauve/10"
      />
      <button type="submit" className="absolute left-1.5 top-1/2 -translate-y-1/2 rounded-full bg-ink px-4 py-1.5 text-[12px] font-bold text-cream transition hover:bg-mauve-dark">
        جست‌وجو
      </button>
      {openSug && suggestions.length > 0 && (
        <div className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-line bg-white shadow-lift">
          {suggestions.map((p) => (
            <button type="button" key={p.id} onClick={() => navigate(`/product/${p.id}`)} className="flex w-full items-center gap-3 px-4 py-2.5 text-right transition hover:bg-sand">
              <SafeImg src={p.images?.[0]} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
              <span className="min-w-0 flex-1">
                <span className="clamp-1 block text-[13px] font-semibold text-ink">{p.name}</span>
                <span className="block text-[11px] text-taupe">{p.brand} • {p.latin}</span>
              </span>
            </button>
          ))}
          <button type="submit" className="w-full bg-sand px-4 py-2.5 text-center text-[12px] font-bold text-mauve-dark">
            مشاهده همه نتایج برای «{q.trim()}»
          </button>
        </div>
      )}
    </form>
  )

  return (
    <>
      <div className="bg-ink text-cream">
        <div className="container-x flex items-center justify-center gap-2 py-2 text-center text-[12px] sm:justify-between">
          <p className="inline-flex items-center gap-1.5"><Truck size={14} className="text-mauve-soft" /> ارسال رایگان سفارش‌های بالای ۵۰۰ هزار تومان به سراسر کشور</p>
          <p className="hidden items-center gap-1.5 sm:inline-flex"><ShieldCheck size={14} className="text-mauve-soft" /> ضمانت اصالت کالا و ۷ روز مهلت بازگشت</p>
        </div>
      </div>

      <header className="sticky top-0 z-30 border-b border-line/80 bg-cream/92 backdrop-blur-md">
        <div className="container-x">
          <div className="flex items-center gap-3 py-3.5 lg:gap-6">
            <button className="rounded-full p-2 hover:bg-sand lg:hidden" onClick={() => setOpenMenu(true)} aria-label="منوی اصلی"><Menu size={22} /></button>
            <Logo />
            <div className="hidden flex-1 md:block" ref={searchRef}>{searchBox('search-desktop')}</div>
            <div className="mr-auto flex items-center gap-1.5 sm:gap-2 md:mr-0">
              <div className="hidden xl:block"><ModeToggle size="sm" /></div>
              <Link to="/account" aria-label="علاقه‌مندی‌ها" className="relative rounded-full p-2.5 text-cocoa transition hover:bg-sand hover:text-mauve-dark">
                <Heart size={21} />
                {wishlist.length > 0 && <span className="absolute -left-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-mauve px-1 text-[10px] font-bold text-white">{toFa(wishlist.length)}</span>}
              </Link>
              <Link to="/cart" aria-label="سبد خرید" className="relative rounded-full p-2.5 text-cocoa transition hover:bg-sand hover:text-mauve-dark">
                <ShoppingBag size={21} />
                {cartCount > 0 && <span className="absolute -left-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-bold text-cream">{toFa(cartCount)}</span>}
              </Link>
              <div className="relative">
                <button onClick={() => user ? setOpenUser((v) => !v) : navigate('/login')} className="flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-3 pr-1.5 transition hover:border-mauve">
                  {user ? (
                    <>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-mauve text-[13px] font-bold text-white">{user.name?.[0] || 'ب'}</span>
                      <span className="hidden max-w-[110px] truncate text-[13px] font-bold text-ink sm:block">{user.name}</span>
                      <ChevronDown size={15} className="hidden text-taupe sm:block" />
                    </>
                  ) : (
                    <>
                      <CircleUserRound size={20} className="text-cocoa" />
                      <span className="hidden text-[13px] font-bold text-ink sm:block">ورود | ثبت‌نام</span>
                    </>
                  )}
                </button>
                {user && openUser && (
                  <div className="absolute left-0 top-full z-40 mt-2 w-60 overflow-hidden rounded-2xl border border-line bg-white shadow-lift">
                    <div className="border-b border-line bg-sand px-4 py-3">
                      <p className="text-sm font-bold text-ink">{user.name}</p>
                      <p className="text-[12px] text-taupe">{user.email || user.phone} • {user.type === 'business' ? (user.businessName || 'حساب کسب‌وکار') : user.type === 'seller' ? 'فروشنده' : 'حساب شخصی'}</p>
                    </div>
                    <Link to="/account" className="block px-4 py-3 text-sm text-cocoa hover:bg-sand">داشبورد حساب کاربری</Link>
                    <Link to="/account?tab=orders" className="block px-4 py-3 text-sm text-cocoa hover:bg-sand">سفارش‌های من</Link>
                    <Link to="/account?tab=wishlist" className="block px-4 py-3 text-sm text-cocoa hover:bg-sand">علاقه‌مندی‌ها</Link>
                    <Link to="/seller" className="flex items-center gap-2 px-4 py-3 text-sm font-semibold text-mauve-dark hover:bg-sand"><Store size={16} /> داشبورد فروشنده</Link>
                    <button onClick={() => { logout(); navigate('/') }} className="flex w-full items-center gap-2 border-t border-line px-4 py-3 text-sm text-[#A23B3B] hover:bg-sand"><LogOut size={16} /> خروج از حساب</button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="pb-3 md:hidden" ref={undefined}>{searchBox('search-mobile')}</div>
          <div className="pb-2.5 xl:hidden md:hidden flex justify-center"><ModeToggle size="sm" /></div>

          <nav className="hidden items-center gap-1 overflow-x-auto border-t border-line/70 py-1.5 lg:flex no-scrollbar" aria-label="دسته‌بندی‌ها">
            <NavLink to="/" end className={navCls}>خانه</NavLink>
            <NavLink to="/shop" className={navCls}>فروشگاه</NavLink>
            {CATEGORIES.map((c) => (
              <NavLink key={c.slug} to={`/category/${c.slug}`} className={navCls}>{c.name}</NavLink>
            ))}
            <span className="mx-1 h-4 w-px bg-line" />
            <NavLink to="/shop?deal=wholesale" className={navCls}><span className="inline-flex items-center gap-1"><Building2 size={15} /> پیشنهادهای عمده</span></NavLink>
            <NavLink to="/shop?offer=1" className={navCls}><span className="inline-flex items-center gap-1 text-[#A23B3B]"><Sparkles size={15} /> تخفیف‌های امروز</span></NavLink>
            <NavLink to="/seller" className={`${navCls} mr-auto font-bold text-mauve-dark`}><span className="inline-flex items-center gap-1"><Store size={15} /> فروشنده شوید</span></NavLink>
          </nav>
        </div>

        {/* mobile category strip */}
        <nav className="flex gap-1 overflow-x-auto border-t border-line/70 px-4 py-2 lg:hidden no-scrollbar" aria-label="دسته‌بندی‌ها">
          <Link to="/shop" className="chip shrink-0">همه محصولات</Link>
          {CATEGORIES.map((c) => <Link key={c.slug} to={`/category/${c.slug}`} className="chip shrink-0">{c.name}</Link>)}
          <Link to="/shop?deal=wholesale" className="chip shrink-0 !border-mauve/40 text-mauve-dark">عمده B2B</Link>
        </nav>
        {mode === 'wholesale' && (
          <div className="bg-mauve-pale px-4 py-1.5 text-center text-[12px] font-semibold text-mauve-dark lg:hidden">
            حالت خرید عمده فعال است — قیمت‌ها و حداقل سفارش‌ها به‌روز شد
          </div>
        )}
      </header>

      {/* Mobile drawer */}
      {openMenu && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setOpenMenu(false)} />
          <aside className="anim-fade-up absolute right-0 top-0 flex h-full w-[300px] max-w-[85vw] flex-col bg-cream shadow-lift">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <Logo />
              <button onClick={() => setOpenMenu(false)} className="rounded-full p-2 hover:bg-sand" aria-label="بستن منو"><X size={20} /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <p className="mb-2 text-[11px] font-bold tracking-wider text-taupe">نوع خرید</p>
              <ModeToggle />
              <p className="mb-2 mt-6 text-[11px] font-bold tracking-wider text-taupe">دسته‌بندی‌ها</p>
              <div className="flex flex-col">
                <Link to="/" className="flex items-center gap-2 rounded-xl px-3 py-3 font-semibold text-ink hover:bg-sand"><Home size={18} className="text-mauve" /> خانه</Link>
                <Link to="/shop" className="flex items-center gap-2 rounded-xl px-3 py-3 font-semibold text-ink hover:bg-sand"><LayoutGrid size={18} className="text-mauve" /> فروشگاه همه محصولات</Link>
                {CATEGORIES.map((c) => (
                  <Link key={c.slug} to={`/category/${c.slug}`} className="rounded-xl px-3 py-3 text-cocoa hover:bg-sand">• {c.name}</Link>
                ))}
              </div>
              <div className="mt-4 space-y-1 border-t border-line pt-4">
                <Link to="/shop?deal=wholesale" className="flex items-center gap-2 rounded-xl px-3 py-3 font-semibold text-mauve-dark hover:bg-sand"><Building2 size={18} /> پیشنهادهای عمده ویژه سالن‌ها</Link>
                <Link to="/shop?offer=1" className="flex items-center gap-2 rounded-xl px-3 py-3 font-semibold text-[#A23B3B] hover:bg-sand"><Sparkles size={18} /> تخفیف‌های امروز</Link>
                <Link to="/seller" className="flex items-center gap-2 rounded-xl px-3 py-3 font-semibold text-ink hover:bg-sand"><Store size={18} className="text-mauve" /> داشبورد فروشنده</Link>
                <Link to="/account" className="flex items-center gap-2 rounded-xl px-3 py-3 font-semibold text-ink hover:bg-sand"><CircleUserRound size={18} className="text-mauve" /> حساب کاربری من</Link>
              </div>
            </div>
            <div className="border-t border-line px-5 py-4 text-[12px] leading-5 text-taupe">
              پشتیبانی: ۰۲۱-۹۱۰۰۹۱۰۰<br />شنبه تا پنجشنبه، ۹ تا ۱۸
            </div>
          </aside>
        </div>
      )}

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/97 backdrop-blur lg:hidden" aria-label="ناوبری موبایل">
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {[
            { to: '/', icon: Home, label: 'خانه', end: true },
            { to: '/shop', icon: LayoutGrid, label: 'فروشگاه' },
            { to: '/cart', icon: ShoppingBag, label: 'سبد خرید', badge: cartCount },
            { to: '/account?tab=wishlist', icon: Heart, label: 'علاقه‌مند', badge: wishlist.length },
            { to: user ? '/account' : '/login', icon: CircleUserRound, label: user ? 'حساب من' : 'ورود' },
          ].map((it) => (
            <NavLink key={it.label} to={it.to} end={it.end} className={({ isActive }) => `relative flex flex-col items-center gap-1 py-2.5 text-[10.5px] font-semibold ${isActive ? 'text-mauve-dark' : 'text-taupe'}`}>
              <span className="relative">
                <it.icon size={21} />
                {it.badge > 0 && <span className="absolute -left-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-mauve px-0.5 text-[9px] font-bold text-white">{toFa(it.badge)}</span>}
              </span>
              {it.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  )
}

export function useHeaderToastDemo() { const { pushToast } = useStore(); return pushToast }
