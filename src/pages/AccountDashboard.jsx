import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  LayoutDashboard, Package, MapPin, Heart, CircleUserRound, Building2, ShoppingBag,
  Plus, Trash2, ArrowLeft, BadgePercent, Truck, Store, LogOut, Phone, Mail, Save, Wallet,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import ProductCard from '../components/ProductCard'
import { EmptyState } from '../components/ui'
import { formatPrice, toFa } from '../utils/format'

export const STATUS_CLS = {
  'در انتظار تأیید': 'bg-amber-100 text-amber-800',
  'پرداخت‌شده': 'bg-mauve-pale text-mauve-dark',
  'در حال آماده‌سازی': 'bg-blue-100 text-blue-800',
  'ارسال‌شده': 'bg-violet-100 text-violet-800',
  'تحویل داده‌شده': 'bg-emerald-100 text-emerald-800',
  'لغوشده': 'bg-[#A23B3B]/10 text-[#A23B3B]',
}

export function StatusPill({ status }) {
  return <span className={`inline-flex shrink-0 rounded-full px-3 py-1 text-[12px] font-bold ${STATUS_CLS[status] || 'bg-sand text-cocoa'}`}>{status}</span>
}

export default function AccountDashboard() {
  const navigate = useNavigate()
  const [sp, setSp] = useSearchParams()
  const {
    user, login, logout, updateUser, orders, wishlist, cartCount, addresses, setAddresses,
    products, pushToast,
  } = useStore()
  const tab = sp.get('tab') || 'overview'
  const setTab = (t) => setSp(t === 'overview' ? {} : { tab: t }, { replace: true })
  const isBiz = user?.type === 'business' || user?.type === 'seller'

  // guest gate
  if (!user) {
    const demo = (type) => {
      const presets = {
        individual: { name: 'مریم رضایی', email: 'maryam@example.com', phone: '۰۹۱۲۳۴۵۶۷۸۹', type: 'individual' },
        business: { name: 'خانم نادری', email: 'salon@ava-beauty.ir', phone: '۰۹۱۲۸۷۶۵۴۳۲', type: 'business', businessName: 'سالن زیبایی آوا', businessKind: 'سالن زیبایی', city: 'تهران' },
      }
      login(presets[type])
    }
    return (
      <div className="container-x pt-10">
        <EmptyState icon={CircleUserRound} title="برای مشاهده داشبورد وارد شوید" desc="با حساب شخصی، سفارش‌ها و علاقه‌مندی‌هایتان را ببینید؛ با حساب کسب‌وکار، قیمت‌های عمده و تاریخچه خریدهای حجیم سالن‌تان را مدیریت کنید.">
          <button onClick={() => demo('individual')} className="btn-primary">ورود دمو — مشتری شخصی</button>
          <button onClick={() => demo('business')} className="btn-outline"><Building2 size={16} className="text-mauve" /> ورود دمو — کسب‌وکار</button>
          <Link to="/login" className="text-sm font-bold text-mauve-dark hover:underline">ورود با ایمیل / موبایل</Link>
        </EmptyState>
      </div>
    )
  }

  const wishProducts = wishlist.map((id) => products.find((p) => p.id === id)).filter(Boolean)
  const myOrders = orders // demo dataset + orders placed in this browser
  const totalSpent = myOrders.filter((o) => o.status !== 'لغوشده').reduce((s, o) => s + o.total, 0)
  const bizOrders = myOrders.filter((o) => o.type === 'business')

  const TABS = [
    { v: 'overview', l: 'نمای کلی', icon: LayoutDashboard },
    { v: 'orders', l: 'سفارش‌های من', icon: Package },
    { v: 'addresses', l: 'آدرس‌های من', icon: MapPin },
    { v: 'wishlist', l: 'علاقه‌مندی‌ها', icon: Heart },
    { v: 'profile', l: 'پروفایل', icon: CircleUserRound },
    ...(isBiz ? [{ v: 'business', l: 'کسب‌وکار و عمده', icon: Building2 }] : []),
  ]

  return (
    <div className="container-x pt-8">
      <div className="grid items-start gap-6 lg:grid-cols-[270px_1fr]">
        {/* Sidebar */}
        <aside className="rounded-3xl border border-line bg-white p-4 shadow-card lg:sticky lg:top-40">
          <div className="flex items-center gap-3 border-b border-line px-2 pb-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-mauve text-lg font-black text-white">{user.name?.[0]}</span>
            <span className="min-w-0">
              <b className="clamp-1 block text-[14.5px] text-ink">{user.name}</b>
              <span className="block truncate text-[12px] text-taupe">{isBiz ? (user.businessName || 'حساب کسب‌وکار') : (user.email || user.phone || 'حساب شخصی')}</span>
              <span className="mt-1 inline-flex rounded-full bg-sand px-2 py-0.5 text-[10.5px] font-bold text-mauve-dark">{user.type === 'seller' ? 'فروشنده بیوتی' : isBiz ? 'مشتری کسب‌وکار (B2B)' : 'مشتری شخصی (B2C)'}</span>
            </span>
          </div>
          <nav className="mt-3 flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible no-scrollbar" aria-label="منوی حساب کاربری">
            {TABS.map((t) => (
              <button key={t.v} onClick={() => setTab(t.v)} className={`inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[13.5px] font-semibold transition ${tab === t.v ? 'bg-ink text-cream' : 'text-cocoa hover:bg-sand'}`}>
                <t.icon size={17} className={tab === t.v ? 'text-mauve-soft' : 'text-mauve'} /> {t.l}
                {t.v === 'wishlist' && wishProducts.length > 0 && <span className="mr-auto rounded-full bg-mauve px-1.5 text-[10.5px] text-white">{toFa(wishProducts.length)}</span>}
              </button>
            ))}
            <Link to="/cart" className="inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[13.5px] font-semibold text-cocoa transition hover:bg-sand">
              <ShoppingBag size={17} className="text-mauve" /> سبد خرید
              {cartCount > 0 && <span className="mr-auto rounded-full bg-ink px-1.5 text-[10.5px] text-cream">{toFa(cartCount)}</span>}
            </Link>
            <Link to="/seller" className="inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[13.5px] font-semibold text-mauve-dark transition hover:bg-mauve-pale/60">
              <Store size={17} /> داشبورد فروشنده
            </Link>
            <button onClick={() => { logout(); navigate('/') }} className="inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[13.5px] font-semibold text-[#A23B3B] transition hover:bg-[#A23B3B]/8 lg:mt-2 lg:border-t lg:border-line lg:pt-4">
              <LogOut size={17} /> خروج از حساب
            </button>
          </nav>
        </aside>

        {/* Content */}
        <div className="min-w-0">
          {tab === 'overview' && (
            <Overview user={user} orders={myOrders} totalSpent={totalSpent} wishCount={wishProducts.length} bizCount={bizOrders.length} onTab={setTab} updateUser={updateUser} pushToast={pushToast} />
          )}
          {tab === 'orders' && <OrdersTab orders={myOrders} />}
          {tab === 'addresses' && <AddressesTab addresses={addresses} setAddresses={setAddresses} user={user} pushToast={pushToast} />}
          {tab === 'wishlist' && (
            wishProducts.length ? (
              <div>
                <h2 className="mb-5 text-xl font-extrabold text-ink">علاقه‌مندی‌های من ({toFa(wishProducts.length)})</h2>
                <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                  {wishProducts.map((p) => <ProductCard key={p.id} product={p} />)}
                </div>
              </div>
            ) : (
              <EmptyState icon={Heart} title="هنوز چیزی را نشان نکرده‌اید" desc="با زدن قلب روی هر محصول، آن را اینجا ذخیره کنید تا بعداً سریع‌تر پیداش کنید.">
                <Link to="/shop" className="btn-primary">کشف محصولات بیوتی</Link>
              </EmptyState>
            )
          )}
          {tab === 'profile' && <ProfileTab user={user} updateUser={updateUser} />}
          {tab === 'business' && isBiz && <BusinessTab user={user} orders={bizOrders} updateUser={updateUser} pushToast={pushToast} />}
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, sub }) {
  return (
    <div className="rounded-3xl border border-line bg-white p-5 shadow-card">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sand text-mauve-dark"><Icon size={20} /></span>
      <p className="mt-3 text-xl font-black text-ink">{value}</p>
      <p className="mt-0.5 text-[13px] font-semibold text-cocoa">{label}</p>
      {sub && <p className="mt-1 text-[12px] leading-5 text-taupe">{sub}</p>}
    </div>
  )
}

function Overview({ user, orders, totalSpent, wishCount, bizCount, onTab, updateUser, pushToast }) {
  const [bizName, setBizName] = useState('')
  const isBiz = user.type === 'business' || user.type === 'seller'
  return (
    <div className="anim-fade-up space-y-6">
      <div className="rounded-3xl bg-ink p-6 text-cream sm:p-7">
        <p className="text-[12px] font-bold tracking-wider text-mauve-soft">حساب کاربری بیوتی</p>
        <h2 className="mt-1.5 text-2xl font-black">سلام {user.name} عزیز</h2>
        <p className="mt-1.5 max-w-lg text-sm leading-7 text-cream/75">
          {isBiz
            ? `به داشبورد کسب‌وکار «${user.businessName}» خوش آمدید؛ قیمت‌های عمده فعال‌اند و سفارش‌های حجیم شما در بخش سفارش‌ها قابل پیگیری است.`
            : 'سفارش‌های در حال ارسال، علاقه‌مندی‌ها و آدرس‌های ذخیره‌شده‌تان را از همینجا مدیریت کنید.'}
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link to="/shop" className="btn-mauve !py-2.5">ادامه خرید <ArrowLeft size={15} /></Link>
          <Link to="/cart" className="inline-flex items-center gap-2 rounded-full border border-cream/35 px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-white/10"><ShoppingBag size={16} /> سبد خرید فعلی</Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon={Package} label="سفارش‌های ثبت‌شده" value={toFa(orders.length)} sub={isBiz ? `${toFa(bizCount)} سفارش عمده کسب‌وکار` : 'شامل سفارش‌های اخیر و قبلی'} />
        <StatCard icon={Wallet} label="مجموع خریدها" value={`${formatPrice(totalSpent)} ت`} sub="به‌جز سفارش‌های لغوشده" />
        <StatCard icon={Heart} label="علاقه‌مندی‌ها" value={toFa(wishCount)} sub="کالاهای نشان‌شده با قلب" />
        <StatCard icon={BadgePercent} label={isBiz ? 'صرفه‌جویی عمده' : 'پیشنهاد ویژه شما'} value={isBiz ? 'تا ۳۵٪' : 'تا ۲۷٪'} sub={isBiz ? 'نسبت به قیمت خرده در خریدهای B2B' : 'در پیشنهادهای شگفت‌انگیز امروز'} />
      </div>

      {!isBiz && (
        <section className="rounded-3xl border border-mauve/35 bg-mauve-pale/60 p-6">
          <h3 className="flex items-center gap-2 font-extrabold text-ink"><Building2 size={19} className="text-mauve-dark" /> صاحب سالن، فروشگاه یا آرایشگر هستید؟</h3>
          <p className="mt-1.5 max-w-xl text-sm leading-7 text-cocoa">حساب خود را به کسب‌وکار ارتقا دهید تا قیمت‌های عمده، فاکتور رسمی و امکان پرداخت اعتباری برایتان فعال شود — همین حالا با نام کسب‌وکارتان:</p>
          <form className="mt-4 flex flex-col gap-2.5 sm:flex-row" onSubmit={(e) => { e.preventDefault(); if (bizName.trim().length < 3) { pushToast('نام کسب‌وکار را وارد کنید', 'error'); return } updateUser({ type: 'business', businessName: bizName.trim() }); pushToast('حساب شما به کسب‌وکار ارتقا یافت — قیمت‌های عمده فعال شد') }}>
            <input value={bizName} onChange={(e) => setBizName(e.target.value)} className="input flex-1 !bg-white" placeholder="نام سالن / فروشگاه — مثلاً سالن زیبایی آوا" />
            <button className="btn-primary shrink-0">ارتقا به حساب کسب‌وکار</button>
          </form>
        </section>
      )}

      <section className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-extrabold text-ink">آخرین سفارش‌ها</h3>
          <button onClick={() => onTab('orders')} className="inline-flex items-center gap-1 text-[13px] font-bold text-mauve-dark hover:underline">همه سفارش‌ها <ArrowLeft size={14} /></button>
        </div>
        <div className="space-y-3">
          {orders.slice(0, 3).map((o) => <OrderRow key={o.id} o={o} />)}
          {orders.length === 0 && <p className="text-sm text-taupe">هنوز سفارشی ثبت نشده است.</p>}
        </div>
      </section>
    </div>
  )
}

export function OrderRow({ o }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-cream/60 px-4 py-3">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-mauve-dark shadow-card"><Package size={19} /></span>
      <span className="min-w-0 flex-1">
        <b className="block font-latin text-[13.5px] tracking-wide text-ink">{o.id}</b>
        <span className="block text-[12px] text-taupe">{o.date} • {toFa(o.items)} قلم • {o.seller}</span>
      </span>
      {o.type === 'business' && <span className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold text-cream">عمده B2B</span>}
      <StatusPill status={o.status} />
      <b className="text-[14px] text-ink">{formatPrice(o.total)} تومان</b>
    </div>
  )
}

function OrdersTab({ orders }) {
  const [filter, setFilter] = useState('all')
  const list = orders.filter((o) => filter === 'all' || o.status === filter)
  return (
    <div className="anim-fade-up">
      <h2 className="mb-1 text-xl font-extrabold text-ink">تاریخچه سفارش‌ها</h2>
      <p className="mb-5 text-sm text-taupe">وضعیت هر سفارش از آماده‌سازی تا تحویل — سفارش‌های جدیدی که از تسویه‌حساب ثبت کنید اینجا اضافه می‌شوند.</p>
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button onClick={() => setFilter('all')} className={`chip shrink-0 ${filter === 'all' ? 'chip-active' : ''}`}>همه ({toFa(orders.length)})</button>
        {['پرداخت‌شده', 'در حال آماده‌سازی', 'ارسال‌شده', 'تحویل داده‌شده'].map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`chip shrink-0 ${filter === s ? 'chip-active' : ''}`}>{s}</button>
        ))}
      </div>
      <div className="space-y-3">
        {list.map((o) => (
          <article key={o.id} className="rounded-3xl border border-line bg-white p-5 shadow-card">
            <OrderRow o={o} />
            {o.lines?.length > 0 && (
              <ul className="mt-3 space-y-1 border-t border-line pt-3 text-[12.5px] text-cocoa">
                {o.lines.map((l, i) => <li key={i} className="flex justify-between gap-3"><span className="clamp-1">{l.name} × {toFa(l.qty)}</span><span>{formatPrice(l.unit * l.qty)} تومان</span></li>)}
              </ul>
            )}
            {o.address && <p className="mt-2.5 flex items-start gap-1.5 text-[12.5px] leading-6 text-taupe"><MapPin size={14} className="mt-1 shrink-0" />{o.address}</p>}
          </article>
        ))}
        {list.length === 0 && <EmptyState icon={Truck} title="سفارشی با این وضعیت ندارید" desc="فیلتر دیگری انتخاب کنید یا خرید جدیدی ثبت کنید." />}
      </div>
    </div>
  )
}

function AddressesTab({ addresses, setAddresses, user, pushToast }) {
  const [form, setForm] = useState({ title: '', receiver: user?.name || '', phone: '', city: 'تهران', address: '', postal: '' })
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const add = (e) => {
    e.preventDefault()
    if (form.address.trim().length < 12 || !form.receiver.trim()) { pushToast('نام گیرنده و نشانی کامل را وارد کنید', 'error'); return }
    setAddresses((prev) => [{ id: `a${Date.now()}`, ...form }, ...prev])
    setForm({ title: '', receiver: user?.name || '', phone: '', city: 'تهران', address: '', postal: '' })
    pushToast('آدرس جدید ذخیره شد')
  }
  const remove = (id) => { setAddresses((p) => p.filter((a) => a.id !== id)); pushToast('آدرس حذف شد', 'info') }

  return (
    <div className="anim-fade-up grid items-start gap-6 lg:grid-cols-[1fr_360px]">
      <div>
        <h2 className="mb-5 text-xl font-extrabold text-ink">آدرس‌های ذخیره‌شده من</h2>
        <div className="space-y-3">
          {addresses.map((a, i) => (
            <article key={a.id} className="rounded-3xl border border-line bg-white p-5 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="flex flex-wrap items-center gap-2 font-bold text-ink">{a.title || 'نشانی'} {i === 0 && <span className="rounded-full bg-mauve-pale px-2 py-0.5 text-[11px] font-bold text-mauve-dark">پیش‌فرض تسویه</span>}</p>
                  <p className="mt-1 text-[13px] text-taupe">{a.receiver} {a.phone && `• ${a.phone}`}</p>
                </div>
                <button onClick={() => remove(a.id)} className="rounded-full p-2 text-taupe transition hover:bg-[#A23B3B]/10 hover:text-[#A23B3B]" aria-label="حذف آدرس"><Trash2 size={17} /></button>
              </div>
              <p className="mt-2 text-sm leading-7 text-cocoa">{a.city}، {a.address}</p>
              {a.postal && <p className="text-[12px] text-taupe">کدپستی: {a.postal}</p>}
            </article>
          ))}
          {addresses.length === 0 && <EmptyState icon={MapPin} title="آدرسی ذخیره نشده است" desc="با فرم روبه‌رو اولین آدرس خود را اضافه کنید تا در تسویه‌حساب سریع‌تر انتخاب شود." />}
        </div>
      </div>

      <form onSubmit={add} className="rounded-3xl border border-line bg-white p-5 shadow-card lg:sticky lg:top-40">
        <h3 className="flex items-center gap-2 font-extrabold text-ink"><Plus size={18} className="text-mauve" /> افزودن آدرس جدید</h3>
        <div className="mt-4 space-y-3.5">
          <div><label className="label">عنوان (خانه، سالن، دفتر…)</label><input className="input" value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="خانه" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">نام گیرنده *</label><input className="input" value={form.receiver} onChange={(e) => set('receiver', e.target.value)} /></div>
            <div><label className="label">موبایل گیرنده</label><input className="input" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="۰۹۱۲…" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">شهر</label>
              <select className="input cursor-pointer" value={form.city} onChange={(e) => set('city', e.target.value)}>{['تهران', 'کرج', 'اصفهان', 'شیراز', 'مشهد', 'تبریز', 'اهواز', 'قم', 'یزد', 'سایر شهرها'].map((c) => <option key={c}>{c}</option>)}</select>
            </div>
            <div><label className="label">کدپستی</label><input className="input" value={form.postal} onChange={(e) => set('postal', e.target.value)} placeholder="۱۰ رقم" /></div>
          </div>
          <div><label className="label">نشانی کامل *</label><textarea rows={3} className="input resize-none" value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="خیابان، کوچه، پلاک، طبقه، واحد" /></div>
          <button className="btn-primary w-full"><Save size={16} /> ذخیره آدرس</button>
        </div>
      </form>
    </div>
  )
}

function ProfileTab({ user, updateUser }) {
  const [form, setForm] = useState({ name: user.name || '', email: user.email || '', phone: user.phone || '' })
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  return (
    <div className="anim-fade-up max-w-xl">
      <h2 className="mb-5 text-xl font-extrabold text-ink">مدیریت پروفایل</h2>
      <form onSubmit={(e) => { e.preventDefault(); if (form.name.trim().length < 3) return; updateUser({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() }) }} className="space-y-4 rounded-3xl border border-line bg-white p-6 shadow-card">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-mauve text-2xl font-black text-white">{form.name?.[0] || user.name?.[0]}</span>
          <span>
            <b className="block text-ink">{form.name}</b>
            <span className="text-[12.5px] text-taupe">عضو بیوتی از {user.type === 'seller' ? 'بخش فروشندگان' : '۱۴۰۳'} • نوع حساب: {user.type === 'business' ? 'کسب‌وکار' : user.type === 'seller' ? 'فروشنده' : 'شخصی'}</span>
          </span>
        </div>
        <div><label className="label">نام و نام خانوادگی</label><input className="input" value={form.name} onChange={(e) => set('name', e.target.value)} /></div>
        <div><label className="label"><Mail size={13} className="inline" /> ایمیل</label><input className="input" value={form.email} onChange={(e) => set('email', e.target.value)} dir="ltr" style={{ textAlign: 'right' }} /></div>
        <div><label className="label"><Phone size={13} className="inline" /> شماره موبایل</label><input className="input" value={form.phone} onChange={(e) => set('phone', e.target.value)} /></div>
        <button className="btn-primary w-full"><Save size={16} /> ذخیره تغییرات پروفایل</button>
      </form>
    </div>
  )
}

function BusinessTab({ user, orders, updateUser, pushToast }) {
  const [form, setForm] = useState({ businessName: user.businessName || '', businessKind: user.businessKind || 'سالن زیبایی و آرایشگاه', city: user.city || 'تهران', eco: user.eco || '' })
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const bulkTotal = orders.reduce((s, o) => s + o.total, 0)
  return (
    <div className="anim-fade-up space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-ink">پروفایل کسب‌وکار و قیمت‌های عمده</h2>
        <p className="mt-1 text-sm text-taupe">اطلاعات فروشگاه یا سالن شما روی فاکتورهای رسمی بیوتی درج می‌شود.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard icon={Building2} label="سفارش‌های عمده" value={toFa(orders.length)} sub="خریدهای حجیم B2B" />
        <StatCard icon={Wallet} label="حجم خرید عمده" value={`${formatPrice(bulkTotal)} ت`} sub="مجموع سفارش‌های کسب‌وکار" />
        <StatCard icon={BadgePercent} label="صرفه‌جویی B2B" value="۱۸ تا ۳۵٪" sub="نسبت به قیمت خرده" />
        <StatCard icon={Package} label="حداقل سفارش" value="۲ تا ۷۲ عدد" sub="بسته به نوع کالا (در کارت محصول)" />
      </div>

      <form onSubmit={(e) => { e.preventDefault(); if (form.businessName.trim().length < 3) { pushToast('نام کسب‌وکار را وارد کنید', 'error'); return } updateUser(form) }} className="grid gap-4 rounded-3xl border border-line bg-white p-6 shadow-card sm:grid-cols-2">
        <div className="sm:col-span-2"><label className="label">نام فروشگاه / سالن *</label><input className="input" value={form.businessName} onChange={(e) => set('businessName', e.target.value)} /></div>
        <div><label className="label">نوع فعالیت</label>
          <select className="input cursor-pointer" value={form.businessKind} onChange={(e) => set('businessKind', e.target.value)}>
            {['سالن زیبایی و آرایشگاه', 'فروشگاه آرایشی و بهداشتی', 'آرایشگر مستقل / میکاپ‌آرتیست', 'آموزشگاه آرایشگری', 'پخش‌کننده و عمده‌فروش', 'سایر کسب‌وکارها'].map((k) => <option key={k}>{k}</option>)}
          </select>
        </div>
        <div><label className="label">شهر محل فعالیت</label>
          <select className="input cursor-pointer" value={form.city} onChange={(e) => set('city', e.target.value)}>{['تهران', 'کرج', 'اصفهان', 'شیراز', 'مشهد', 'تبریز', 'اهواز', 'قم', 'یزد', 'سایر'].map((c) => <option key={c}>{c}</option>)}</select>
        </div>
        <div className="sm:col-span-2"><label className="label">شناسه ملی / کد اقتصادی</label><input className="input" value={form.eco} onChange={(e) => set('eco', e.target.value)} placeholder="برای صدور فاکتور رسمی" dir="ltr" style={{ textAlign: 'right' }} /></div>
        <button className="btn-primary sm:col-span-2"><Save size={16} /> ذخیره اطلاعات کسب‌وکار</button>
      </form>

      <section className="rounded-3xl border border-line bg-white p-6 shadow-card">
        <h3 className="font-extrabold text-ink">راهنمای خرید عمده در بیوتی</h3>
        <ul className="mt-3 space-y-2.5 text-[13.5px] leading-6 text-cocoa">
          <li>• از نوار بالای سایت یا صفحه هر محصول، حالت <b>«خرید عمده B2B»</b> را فعال کنید؛ قیمت و «حداقل سفارش» هر کالا مشخص می‌شود.</li>
          <li>• سفارش کمتر از حداقل برای هر کالا پذیرفته نمی‌شود؛ سبد خرید پیش از تسویه این موضوع را هشدار می‌دهد.</li>
          <li>• برای کالاهای سالنی (رنگ، کراتین، تجهیزات) فاکتور رسمی و ارسال باربری بین‌شهری در تسویه‌حساب قابل انتخاب است.</li>
        </ul>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <Link to="/shop?deal=wholesale" className="btn-primary !py-2.5"><Building2 size={16} /> مشاهده محصولات عمده</Link>
          <Link to="/seller" className="btn-outline !py-2.5"><Store size={16} className="text-mauve" /> فروش در بیوتی (داشبورد فروشنده)</Link>
        </div>
      </section>
    </div>
  )
}
