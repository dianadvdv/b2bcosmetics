import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Package, ShoppingCart, Plus, Pencil, Trash2, Search, Store,
  TrendingUp, Boxes, TriangleAlert, Wallet, RotateCcw, Eye, X, Check, ChevronDown,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { CATEGORIES, BRANDS, IMAGES, ORDER_STATUSES, WEEKLY_SALES } from '../data/products'
import { SafeImg } from '../components/ui'
import { StatusPill } from './AccountDashboard'
import { formatPrice, toFa } from '../utils/format'

const IMAGE_POOL = [...new Set(Object.values(IMAGES))].slice(0, 18)

export default function SellerDashboard() {
  const navigate = useNavigate()
  const { user, login, updateUser, products, orders, updateOrderStatus, saveProduct, deleteProduct, adjustStock, resetDemo, pushToast } = useStore()
  const [tab, setTab] = useState('overview')
  const [editing, setEditing] = useState(null) // null | 'new' | product
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [onlyMine, setOnlyMine] = useState(false)
  const [prodQ, setProdQ] = useState('')
  const [prodCat, setProdCat] = useState('all')
  const [orderFilter, setOrderFilter] = useState('all')

  if (!user || user.type !== 'seller') {
    const enter = () => {
      if (user) updateUser({ type: 'seller', businessName: user.businessName || 'فروشگاه بیوتی من' })
      else login({ name: 'مدیر گالری بیوتی‌پرو', email: 'seller@beaute-market.ir', phone: '۰۲۱۹۱۰۰۹۱۰۰', type: 'seller', businessName: 'گالری بیوتی‌پرو تهران' })
    }
    return (
      <div className="container-x pt-10">
        <div className="mx-auto max-w-3xl overflow-hidden rounded-[2rem] border border-line bg-white shadow-lift lg:grid-cols-2 lg:grid">
          <div className="relative min-h-56">
            <SafeImg src={IMAGES.salonInterior} alt="فروشندگی در بیوتی" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
            <p className="absolute bottom-5 right-6 font-latin text-lg tracking-[0.25em] text-cream">SELL ON BEAUTÉ</p>
          </div>
          <div className="p-7 sm:p-9">
            <span className="inline-flex items-center gap-2 rounded-full bg-mauve-pale px-3 py-1 text-[12px] font-bold text-mauve-dark"><Store size={14} /> مرکز فروشندگان بیوتی</span>
            <h1 className="mt-4 text-2xl font-black text-ink">محصولاتتان را در بیوتی بفروشید</h1>
            <p className="mt-2 text-sm leading-7 text-cocoa">در داشبورد فروشنده می‌توانید محصول جدید ثبت کنید، قیمت خرده و عمده و موجودی را مدیریت کنید، سفارش‌ها را پیگیری و وضعیت ارسال آن‌ها را به‌روز کنید — همه با داده‌های نمونه و بدون نیاز به بک‌اند.</p>
            <ul className="mt-4 space-y-2 text-[13.5px] text-cocoa">
              {['دسترسی به میلیون‌ها مشتری خرد و هزاران سالن و فروشگاه', 'نمایش همزمان قیمت خرده (B2C) و عمده (B2B) برای هر کالا', 'مدیریت سفارش و موجودی از یک پنل ساده'].map((x) => (
                <li key={x} className="flex gap-2"><Check size={16} className="mt-1 shrink-0 text-emerald-700" />{x}</li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <button onClick={enter} className="btn-primary">ورود به داشبورد فروشنده (دمو)</button>
              <Link to="/register" className="btn-outline">ثبت‌نام فروشنده</Link>
            </div>
            {user && <p className="mt-3 text-[12px] text-taupe">شما با حساب «{user.name}» وارد شده‌اید؛ با ورود به حالت فروشنده، نوع حساب شما به فروشنده تغییر می‌کند.</p>}
          </div>
        </div>
      </div>
    )
  }

  const sellerName = user.businessName || user.name
  const myProducts = products.filter((p) => p.seller === sellerName)
  const visibleProducts = products.filter((p) =>
    (!onlyMine || p.seller === sellerName) &&
    (prodCat === 'all' || p.category === prodCat) &&
    (!prodQ.trim() || `${p.name} ${p.brand} ${p.latin}`.toLowerCase().includes(prodQ.toLowerCase()))
  )
  const validOrders = orders.filter((o) => o.status !== 'لغوشده')
  const revenue = validOrders.reduce((s, o) => s + o.total, 0)
  const lowStock = products.filter((p) => p.stock > 0 && p.stock < 30)
  const maxWeek = Math.max(...WEEKLY_SALES.map((d) => d.value))

  const TABS = [
    { v: 'overview', l: 'نمای کلی فروش', icon: LayoutDashboard },
    { v: 'products', l: 'مدیریت محصولات', icon: Package },
    { v: 'orders', l: 'مدیریت سفارش‌ها', icon: ShoppingCart },
  ]

  const openNew = () => { setEditing('new'); setTab('products') }
  const openEdit = (p) => { setEditing(p); setTab('products'); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  return (
    <div className="container-x pt-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[12px] font-bold tracking-wider text-mauve">SELLER CENTER — BEAUTÉ</p>
          <h1 className="mt-1 text-2xl font-black text-ink sm:text-3xl">داشبورد فروشنده</h1>
          <p className="mt-1 text-sm text-taupe">{sellerName} • فروشندهٔ تأییدشدهٔ بازار بیوتی</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button onClick={() => { resetDemo(); pushToast('داده‌های نمایشی فروشنده بازنشانی شد', 'info') }} className="btn-outline !py-2.5"><RotateCcw size={15} /> بازنشانی داده‌های دمو</button>
          <button onClick={openNew} className="btn-mauve !py-2.5"><Plus size={16} /> افزودن محصول جدید</button>
        </div>
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-1 no-scrollbar" role="tablist">
        {TABS.map((t) => (
          <button key={t.v} onClick={() => { setTab(t.v); if (t.v !== 'products') setEditing(null) }} className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-bold transition ${tab === t.v ? 'border-ink bg-ink text-cream' : 'border-line bg-white text-cocoa hover:border-mauve'}`}>
            <t.icon size={16} className={tab === t.v ? 'text-mauve-soft' : 'text-mauve'} /> {t.l}
            {t.v === 'products' && <span className={`rounded-full px-1.5 text-[11px] ${tab === t.v ? 'bg-white/20' : 'bg-sand'}`}>{toFa(products.length)}</span>}
            {t.v === 'orders' && <span className={`rounded-full px-1.5 text-[11px] ${tab === t.v ? 'bg-white/20' : 'bg-sand'}`}>{toFa(orders.length)}</span>}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="anim-fade-up space-y-6">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {[
              { icon: Wallet, l: 'فروش کل (نمایشی)', v: `${formatPrice(revenue)} ت`, s: `${toFa(validOrders.length)} سفارش پرداخت‌شده و فعال` },
              { icon: ShoppingCart, l: 'سفارش‌های در انتظار', v: toFa(orders.filter((o) => o.status === 'در انتظار تأیید' || o.status === 'پرداخت‌شده').length), s: 'نیازمند بررسی و آماده‌سازی' },
              { icon: Boxes, l: 'محصولات فعال بازار', v: toFa(products.length), s: `${toFa(myProducts.length)} محصول متعلق به فروشگاه شما` },
              { icon: TriangleAlert, l: 'موجودی رو به اتمام', v: toFa(lowStock.length), s: 'کمتر از ۳۰ عدد در انبار' },
            ].map((c) => (
              <div key={c.l} className="rounded-3xl border border-line bg-white p-5 shadow-card">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sand text-mauve-dark"><c.icon size={20} /></span>
                <p className="mt-3 text-[19px] font-black text-ink">{c.v}</p>
                <p className="text-[13px] font-semibold text-cocoa">{c.l}</p>
                <p className="mt-0.5 text-[12px] text-taupe">{c.s}</p>
              </div>
            ))}
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
            {/* Analytics */}
            <section className="rounded-3xl border border-line bg-white p-6 shadow-card">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-extrabold text-ink"><TrendingUp size={18} className="text-mauve" /> روند فروش هفت روز اخیر</h3>
                <span className="rounded-full bg-emerald-700/10 px-2.5 py-1 text-[11.5px] font-bold text-emerald-800">+۱۸٪ نسبت به هفته قبل</span>
              </div>
              <div className="mt-6 flex h-44 items-end gap-2 sm:gap-3" dir="ltr">
                {WEEKLY_SALES.map((d) => (
                  <div key={d.day} className="group flex flex-1 flex-col items-center gap-2" title={`${d.day}: ${d.value} سفارش`}>
                    <span className="text-[11px] font-bold text-taupe opacity-0 transition group-hover:opacity-100">{toFa(d.value)}</span>
                    <div className="w-full rounded-t-xl bg-mauve/80 transition-all group-hover:bg-mauve-dark" style={{ height: `${Math.max(14, (d.value / maxWeek) * 130)}px` }} />
                    <span className="text-[11px] text-taupe">{d.day}</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 border-t border-line pt-3 text-[12.5px] leading-6 text-taupe">اعداد، تعداد سفارش‌های روزانهٔ نمونه‌اند. پنجشنبه‌ها (آماده‌سازی آخر هفتهٔ سالن‌ها) معمولاً اوج فروش B2B بیوتی است.</p>
            </section>

            {/* Top products */}
            <section className="rounded-3xl border border-line bg-white p-6 shadow-card">
              <h3 className="font-extrabold text-ink">پرفروش‌ترین محصولات بازار</h3>
              <ul className="mt-4 space-y-3.5">
                {[...products].sort((a, b) => b.sold - a.sold).slice(0, 5).map((p, i) => (
                  <li key={p.id} className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sand text-[12px] font-black text-mauve-dark">{toFa(i + 1)}</span>
                    <SafeImg src={p.images[0]} alt="" className="h-11 w-11 shrink-0 rounded-xl object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="clamp-1 block text-[13px] font-bold text-ink">{p.name}</span>
                      <span className="text-[11.5px] text-taupe">{formatPrice(p.price)} ت • موجودی {toFa(p.stock)}</span>
                    </span>
                    <b className="text-[12.5px] text-cocoa">{toFa(p.sold)} فروش</b>
                  </li>
                ))}
              </ul>
              <button onClick={() => setTab('products')} className="btn-outline mt-5 w-full !py-2.5">مدیریت همه محصولات</button>
            </section>
          </div>

          {lowStock.length > 0 && (
            <section className="rounded-3xl border border-amber-300/60 bg-amber-50 p-5">
              <h3 className="flex items-center gap-2 font-extrabold text-amber-900"><TriangleAlert size={18} /> هشدار موجودی کم</h3>
              <p className="mt-1 text-[13px] leading-6 text-amber-900/80">این کالاها کمتر از ۳۰ عدد موجودی دارند؛ برای جلوگیری از اتمام موجودی در سفارش‌های عمده، از بخش محصولات موجودی را افزایش دهید:</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {lowStock.slice(0, 6).map((p) => (
                  <button key={p.id} onClick={() => openEdit(p)} className="rounded-full bg-white px-3.5 py-1.5 text-[12px] font-semibold text-amber-900 shadow-card hover:ring-1 hover:ring-amber-400">{p.brand} — {toFa(p.stock)} عدد</button>
                ))}
              </div>
            </section>
          )}

          <section className="rounded-3xl border border-line bg-white p-6 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-extrabold text-ink">آخرین سفارش‌های بازار</h3>
              <button onClick={() => setTab('orders')} className="text-[13px] font-bold text-mauve-dark hover:underline">مدیریت همه سفارش‌ها</button>
            </div>
            <div className="space-y-3">
              {orders.slice(0, 4).map((o) => (
                <div key={o.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-cream/70 px-4 py-3">
                  <span className="font-latin text-[13px] font-bold tracking-wide text-ink">{o.id}</span>
                  <span className="text-[12.5px] text-taupe">{o.customer} • {toFa(o.items)} قلم</span>
                  <span className="mr-auto"><StatusPill status={o.status} /></span>
                  <b className="text-[13.5px]">{formatPrice(o.total)} تومان</b>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'products' && (
        <div className="anim-fade-up space-y-5">
          {editing && (
            <ProductForm
              initial={editing === 'new' ? null : editing}
              sellerName={sellerName}
              onCancel={() => setEditing(null)}
              onSave={(data) => {
                saveProduct(data, editing === 'new' ? null : editing.id)
                setEditing(null)
              }}
            />
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            <form onSubmit={(e) => e.preventDefault()} className="relative min-w-[200px] flex-1">
              <Search size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-taupe" />
              <input value={prodQ} onChange={(e) => setProdQ(e.target.value)} className="input !rounded-full !py-2.5 !pr-10" placeholder="جست‌وجو در محصولات — نام یا برند…" />
            </form>
            <label className="relative inline-flex items-center">
              <select value={prodCat} onChange={(e) => setProdCat(e.target.value)} className="input !w-auto cursor-pointer appearance-none !rounded-full !py-2.5 !pl-9 !pr-4 text-[13px]" aria-label="دسته‌بندی">
                <option value="all">همه دسته‌ها</option>
                {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
              <ChevronDown size={15} className="pointer-events-none absolute left-3 text-taupe" />
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-[13px] font-semibold text-cocoa">
              <input type="checkbox" checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} className="h-4 w-4" />
              فقط محصولات فروشگاه من ({toFa(myProducts.length)})
            </label>
            <span className="text-[13px] text-taupe">{toFa(visibleProducts.length)} محصول</span>
          </div>

          <div className="space-y-3">
            {visibleProducts.map((p) => (
              <article key={p.id} className="flex flex-col gap-3.5 rounded-3xl border border-line bg-white p-4 shadow-card sm:flex-row sm:items-center">
                <div className="flex items-center gap-3.5">
                  <SafeImg src={p.images[0]} alt="" className="h-16 w-16 shrink-0 rounded-2xl object-cover" />
                  <div className="min-w-0">
                    <p className="text-[11.5px] font-bold text-mauve">{p.brand} • {CATEGORIES.find((c) => c.slug === p.category)?.name}</p>
                    <Link to={`/product/${p.id}`} className="clamp-1 block max-w-[340px] text-[14px] font-bold text-ink hover:text-mauve-dark">{p.name}</Link>
                    <p className="text-[12px] text-taupe">{p.seller} • {toFa(p.sold)} فروش • امتیاز {toFa(p.rating)}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:mr-auto">
                  <span className="text-[12.5px]"><span className="block text-taupe">قیمت خرده</span><b>{formatPrice(p.price)} ت</b></span>
                  <span className="text-[12.5px]"><span className="block text-taupe">قیمت عمده (حداقل {toFa(p.moq)})</span><b className="text-mauve-dark">{formatPrice(p.wholesalePrice)} ت</b></span>
                  <span className="text-[12.5px]">
                    <span className="block text-taupe">موجودی انبار</span>
                    <span className="inline-flex items-center gap-1.5">
                      <button onClick={() => adjustStock(p.id, -10)} className="rounded-full border border-line px-2 py-0.5 text-[11px] font-bold hover:border-[#A23B3B] hover:text-[#A23B3B]" title="کاهش ۱۰ عدد">−۱۰</button>
                      <b className={p.stock < 30 ? 'text-[#A23B3B]' : ''}>{toFa(p.stock)}</b>
                      <button onClick={() => adjustStock(p.id, 10)} className="rounded-full border border-line px-2 py-0.5 text-[11px] font-bold hover:border-emerald-700 hover:text-emerald-700" title="افزایش ۱۰ عدد">+۱۰</button>
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-2 sm:flex-col lg:flex-row">
                  <Link to={`/product/${p.id}`} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-[12.5px] font-semibold text-cocoa hover:border-mauve"><Eye size={14} /> مشاهده</Link>
                  <button onClick={() => openEdit(p)} className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-2 text-[12.5px] font-bold text-cream hover:bg-mauve-dark"><Pencil size={14} /> ویرایش</button>
                  {confirmDelete === p.id ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#A23B3B]/10 px-2 py-1.5 text-[12px] font-bold text-[#A23B3B]">
                      حذف شود؟
                      <button onClick={() => { deleteProduct(p.id); setConfirmDelete(null) }} className="rounded-full bg-[#A23B3B] px-2.5 py-0.5 text-white">بله، حذف</button>
                      <button onClick={() => setConfirmDelete(null)} className="rounded-full border border-line bg-white px-2.5 py-0.5">انصراف</button>
                    </span>
                  ) : (
                    <button onClick={() => setConfirmDelete(p.id)} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-[12.5px] font-semibold text-[#A23B3B] hover:border-[#A23B3B]"><Trash2 size={14} /> حذف</button>
                  )}
                </div>
              </article>
            ))}
            {visibleProducts.length === 0 && (
              <div className="rounded-3xl border border-dashed border-line bg-white/70 px-6 py-12 text-center">
                <Package size={32} className="mx-auto text-mauve" />
                <p className="mt-3 font-bold text-ink">محصولی پیدا نشد</p>
                <p className="mt-1 text-sm text-taupe">فیلتر «فقط محصولات من» را بردارید یا جست‌وجو را تغییر دهید.</p>
                <button onClick={() => { setOnlyMine(false); setProdQ(''); setProdCat('all') }} className="btn-outline mt-4 !py-2.5">حذف فیلترها</button>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="anim-fade-up">
          <div className="mb-4 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button onClick={() => setOrderFilter('all')} className={`chip shrink-0 ${orderFilter === 'all' ? 'chip-active' : ''}`}>همه ({toFa(orders.length)})</button>
            {ORDER_STATUSES.map((s) => (
              <button key={s} onClick={() => setOrderFilter(s)} className={`chip shrink-0 ${orderFilter === s ? 'chip-active' : ''}`}>{s} ({toFa(orders.filter((o) => o.status === s).length)})</button>
            ))}
          </div>
          <div className="space-y-3">
            {orders.filter((o) => orderFilter === 'all' || o.status === orderFilter).map((o) => (
              <article key={o.id} className="rounded-3xl border border-line bg-white p-5 shadow-card">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-latin text-[15px] font-bold tracking-wide text-ink">{o.id}</span>
                  <span className="text-[12.5px] text-taupe">{o.date} • {o.type === 'business' ? 'سفارش عمده B2B' : 'خرید تکی B2C'}</span>
                  <span className="mr-auto" />
                  <StatusPill status={o.status} />
                  <b>{formatPrice(o.total)} تومان</b>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] text-cocoa">
                  <span>مشتری: <b className="text-ink">{o.customer}</b></span>
                  <span>{toFa(o.items)} قلم کالا</span>
                  {o.phone && <span>تماس: {toFa(o.phone)}</span>}
                  <span>فروشنده: {o.seller}</span>
                </div>
                {o.lines?.length > 0 && (
                  <ul className="mt-2.5 space-y-1 border-t border-line pt-3 text-[12.5px] text-taupe">
                    {o.lines.map((l, i) => <li key={i} className="flex justify-between gap-3"><span className="clamp-1">{l.name} × {toFa(l.qty)}</span><span>{formatPrice(l.unit * l.qty)} تومان</span></li>)}
                  </ul>
                )}
                {o.address && <p className="mt-2 text-[12.5px] leading-6 text-taupe">نشانی تحویل: {o.address}</p>}
                <div className="mt-3.5 flex flex-wrap items-center gap-2.5 border-t border-line pt-3.5">
                  <label className="text-[13px] font-bold text-ink" htmlFor={`status-${o.id}`}>تغییر وضعیت سفارش:</label>
                  <span className="relative inline-flex items-center">
                    <select id={`status-${o.id}`} value={o.status} onChange={(e) => updateOrderStatus(o.id, e.target.value)} className="input !w-auto cursor-pointer appearance-none !rounded-full !py-2 !pl-9 !pr-4 text-[13px] font-semibold">
                      {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <ChevronDown size={15} className="pointer-events-none absolute left-3 text-taupe" />
                  </span>
                  <span className="text-[12px] text-taupe">تغییر وضعیت بلافاصله در داشبورد مشتری نمایش داده می‌شود.</span>
                </div>
              </article>
            ))}
            {orders.filter((o) => orderFilter === 'all' || o.status === orderFilter).length === 0 && (
              <p className="rounded-3xl border border-dashed border-line bg-white/70 px-6 py-10 text-center text-sm text-taupe">سفارشی با این وضعیت ثبت نشده است.</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function ProductForm({ initial, sellerName, onCancel, onSave }) {
  const [f, setF] = useState(() => initial ? {
    name: initial.name, latin: initial.latin || '', brand: initial.brand, category: initial.category,
    price: initial.price, wholesalePrice: initial.wholesalePrice, oldPrice: initial.oldPrice || '',
    moq: initial.moq || 12, stock: initial.stock || 0, volume: initial.volume || '', seller: initial.seller || sellerName,
    desc: initial.desc || '', ingredients: (initial.ingredients || []).join('، '), variants: (initial.variants || []).join('، '),
    pro: !!initial.pro, badge: initial.badge || '', img: initial.images?.[0] || IMAGE_POOL[0],
  } : {
    name: '', latin: '', brand: BRANDS[0].name, category: 'haircare', price: '', wholesalePrice: '', oldPrice: '',
    moq: 12, stock: 100, volume: '', seller: sellerName, desc: '', ingredients: '', variants: '', pro: false, badge: 'new', img: IMAGE_POOL[0],
  })
  const [errors, setErrors] = useState({})
  const set = (k, v) => { setF((x) => ({ ...x, [k]: v })); setErrors((e) => ({ ...e, [k]: '' })) }
  const num = (k) => Math.max(0, parseInt(String(f[k]).replace(/[^\d]/g, ''), 10) || 0)

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    if (f.name.trim().length < 6) errs.name = 'نام محصول را کامل بنویسید'
    if (num('price') <= 0) errs.price = 'قیمت خرده معتبر وارد کنید'
    if (num('wholesalePrice') <= 0) errs.wholesalePrice = 'قیمت عمده معتبر وارد کنید'
    if (num('price') > 0 && num('wholesalePrice') > num('price')) errs.wholesalePrice = 'قیمت عمده نباید از قیمت خرده بیشتر باشد'
    if (num('moq') < 1) errs.moq = 'حداقل سفارش باید حداقل ۱ باشد'
    setErrors(errs)
    if (Object.keys(errs).length) return
    const split = (s) => String(s || '').split(/[،,]/).map((x) => x.trim()).filter(Boolean)
    onSave({
      name: f.name.trim(), latin: f.latin.trim() || f.brand, brand: f.brand, category: f.category,
      price: num('price'), wholesalePrice: num('wholesalePrice'),
      oldPrice: num('oldPrice') > num('price') ? num('oldPrice') : null,
      moq: Math.max(1, num('moq')), stock: num('stock'), volume: f.volume.trim() || 'استاندارد',
      seller: f.seller.trim() || sellerName, desc: f.desc.trim() || 'محصول جدید فروشگاه در بازار بیوتی.',
      ingredients: split(f.ingredients), variants: split(f.variants).length ? split(f.variants) : ['استاندارد'],
      pro: !!f.pro, badge: f.badge || false, images: [f.img, ...IMAGE_POOL.filter((x) => x !== f.img).slice(0, 2)],
      specs: initial?.specs || { حجم: f.volume.trim() || 'استاندارد', عرضه: 'بیوتی BEAUTÉ' },
    })
  }

  const fld = (label, error, children, span) => (
    <div className={span ? 'sm:col-span-2' : ''}>
      <label className="label">{label}</label>
      {children}
      {error && <p className="mt-1 text-[12px] font-semibold text-[#A23B3B]">{error}</p>}
    </div>
  )

  return (
    <form onSubmit={submit} className="anim-fade-up rounded-3xl border-2 border-mauve/50 bg-white p-6 shadow-soft">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-lg font-extrabold text-ink">{initial ? <Pencil size={19} className="text-mauve" /> : <Plus size={19} className="text-mauve" />} {initial ? 'ویرایش محصول' : 'افزودن محصول جدید'}</h3>
        <button type="button" onClick={onCancel} className="rounded-full p-2 hover:bg-sand" aria-label="بستن فرم"><X size={19} /></button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {fld('نام محصول *', errors.name, <input className="input" value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="نام کامل محصول به فارسی" />, true)}
        {fld('نام لاتین محصول', '', <input className="input" value={f.latin} onChange={(e) => set('latin', e.target.value)} placeholder="Brand Product Name" dir="ltr" style={{ textAlign: 'right' }} />)}
        {fld('برند *', '', (
          <input className="input" list="seller-brands" value={f.brand} onChange={(e) => set('brand', e.target.value)} placeholder="برند محصول" />
        ))}
        <datalist id="seller-brands">{BRANDS.map((b) => <option key={b.latin} value={b.name} />)}</datalist>
        {fld('دسته‌بندی *', '', (
          <select className="input cursor-pointer" value={f.category} onChange={(e) => set('category', e.target.value)}>
            {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        ))}
        {fld('حجم / اندازه', '', <input className="input" value={f.volume} onChange={(e) => set('volume', e.target.value)} placeholder="مثلاً ۲۰۰ میلی‌لیتر" />)}
        {fld('قیمت خرده (تومان) *', errors.price, <input className="input" inputMode="numeric" value={f.price} onChange={(e) => set('price', e.target.value)} placeholder="۴۵۰۰۰۰" />)}
        {fld('قیمت عمده (تومان) *', errors.wholesalePrice, <input className="input" inputMode="numeric" value={f.wholesalePrice} onChange={(e) => set('wholesalePrice', e.target.value)} placeholder="۳۲۰۰۰۰" />)}
        {fld('قیمت قبل از تخفیف (اختیاری)', '', <input className="input" inputMode="numeric" value={f.oldPrice} onChange={(e) => set('oldPrice', e.target.value)} placeholder="خالی = بدون تخفیف" />)}
        {fld('حداقل سفارش عمده (عدد) *', errors.moq, <input className="input" inputMode="numeric" value={f.moq} onChange={(e) => set('moq', e.target.value)} />)}
        {fld('موجودی انبار (عدد)', '', <input className="input" inputMode="numeric" value={f.stock} onChange={(e) => set('stock', e.target.value)} />)}
        {fld('فروشنده', '', <input className="input" value={f.seller} onChange={(e) => set('seller', e.target.value)} />)}
        {fld('نشان محصول', '', (
          <select className="input cursor-pointer" value={f.badge} onChange={(e) => set('badge', e.target.value)}>
            <option value="">بدون نشان</option><option value="new">جدید</option><option value="bestseller">پرفروش</option><option value="offer">پیشنهاد ویژه</option><option value="pro">حرفه‌ای سالن</option>
          </select>
        ))}
        {fld('ترکیبات کلیدی (با کاما جدا کنید)', '', <input className="input" value={f.ingredients} onChange={(e) => set('ingredients', e.target.value)} placeholder="کراتین، روغن آرگان، ویتامین E" />)}
        {fld('مدل‌ها / حجم‌ها (با کاما جدا کنید)', '', <input className="input" value={f.variants} onChange={(e) => set('variants', e.target.value)} placeholder="۲۰۰ میلی‌لیتر، ۵۰۰ میلی‌لیتر" />)}
        {fld('توضیحات محصول', '', <textarea rows={3} className="input resize-none" value={f.desc} onChange={(e) => set('desc', e.target.value)} placeholder="معرفی محصول، کاربرد و مزایا…" />, true)}
      </div>

      <div className="mt-5">
        <span className="label">تصویر اصلی محصول — یکی را انتخاب کنید</span>
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {IMAGE_POOL.map((src) => (
            <button type="button" key={src} onClick={() => set('img', src)} className={`shrink-0 overflow-hidden rounded-2xl border-[3px] transition ${f.img === src ? 'border-mauve-dark shadow-card' : 'border-transparent opacity-60 hover:opacity-100'}`} aria-label="انتخاب تصویر">
              <SafeImg src={src} alt="" className="h-16 w-20 object-cover" />
            </button>
          ))}
        </div>
      </div>

      <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-[13.5px] font-semibold text-cocoa">
        <input type="checkbox" checked={f.pro} onChange={(e) => set('pro', e.target.checked)} className="h-4.5 h-4 w-4 rounded" />
        این محصول «حرفه‌ای / مناسب عمده (B2B)» است و در بخش پیشنهادهای عمده و سالن نمایش داده می‌شود
      </label>

      <div className="mt-6 flex flex-wrap gap-2.5 border-t border-line pt-5">
        <button className="btn-mauve !px-7"><Check size={16} /> {initial ? 'ذخیره تغییرات محصول' : 'انتشار محصول در فروشگاه'}</button>
        <button type="button" onClick={onCancel} className="btn-outline">انصراف</button>
        <span className="self-center text-[12px] text-taupe">پس از انتشار، محصول بلافاصله در فروشگاه و دسته‌بندی مربوط نمایش داده می‌شود.</span>
      </div>
    </form>
  )
}
