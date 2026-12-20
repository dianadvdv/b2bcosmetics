import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft, ShieldCheck, Truck, RotateCcw, Headset, Building2, Timer,
  BadgePercent, Sparkles, Scissors, ShoppingBag, Check,
} from 'lucide-react'
import { useStore, priceOf } from '../context/StoreContext'
import { CATEGORIES, BRANDS, IMAGES } from '../data/products'
import ProductCard from '../components/ProductCard'
import { SafeImg, Stars, SectionHeading } from '../components/ui'
import { ModeToggle } from '../components/Header'
import { formatPrice, toFa } from '../utils/format'

function useMidnightCountdown() {
  const calc = () => {
    const now = new Date()
    const end = new Date(now); end.setHours(23, 59, 59, 999)
    const d = Math.max(0, end - now)
    return {
      h: Math.floor(d / 3600000), m: Math.floor((d % 3600000) / 60000), s: Math.floor((d % 60000) / 1000),
    }
  }
  const [t, setT] = useState(calc)
  useEffect(() => { const id = setInterval(() => setT(calc()), 1000); return () => clearInterval(id) }, [])
  return t
}

const pad = (n) => toFa(String(n).padStart(2, '0'))

export default function Home() {
  const { products, mode, addToCart, pushToast } = useStore()
  const t = useMidnightCountdown()
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const popular = useMemo(() => [...products].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews).slice(0, 8), [products])
  const bestsellers = useMemo(() => [...products].sort((a, b) => b.sold - a.sold).slice(0, 8), [products])
  const proProducts = useMemo(() => products.filter((p) => p.pro).slice(0, 4), [products])
  const wholesaleDeals = useMemo(() => [...products].filter((p) => p.oldPrice).sort((a, b) => (b.price - b.wholesalePrice) - (a.price - a.wholesalePrice)).slice(0, 4), [products])
  const newArrivals = useMemo(() => [...products].sort((a, b) => b.added - a.added).slice(0, 8), [products])
  const offers = useMemo(() => products.filter((p) => p.oldPrice).slice(0, 8), [products])
  const heroProduct = products.find((p) => p.id === 'p7') || products[0]
  const heroPro = products.find((p) => p.id === 'p18') || products[1]

  const subscribe = (e) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { pushToast('لطفاً یک ایمیل معتبر وارد کنید', 'error'); return }
    setSubscribed(true)
    pushToast('عضویت شما در خبرنامه بیوتی ثبت شد')
  }

  const grid = (list) => (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {list.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  )

  return (
    <div>
      {/* ---------- HERO ---------- */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-mauve-pale/70 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-sand blur-3xl" />
        <div className="container-x relative grid items-center gap-10 pb-14 pt-10 lg:grid-cols-2 lg:pb-20 lg:pt-16">
          <div className="anim-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-mauve/30 bg-white/80 px-3.5 py-1.5 text-[12px] font-bold text-mauve-dark">
              <Sparkles size={14} /> بازار چندفروشنده‌ای زیبایی — خرد و عمده در یک سبد
            </span>
            <h1 className="mt-5 text-[34px] font-black leading-[1.25] text-ink sm:text-5xl sm:leading-[1.2] lg:text-[54px]">
              زیباییِ حرفه‌ای،
              <br />
              <span className="text-mauve-dark">بدون واسطه</span> و با قیمت واقعی بازار
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-8 text-cocoa sm:text-base">
              بیوتی، محصولات اصل مراقبت از پوست و مو، آرایش و تجهیزات سالن را مستقیم از فروشندگان معتبر داخلی و وارداتی عرضه می‌کند؛ برای مصرف روزانه شما و با قیمت عمده برای سالن‌ها، فروشگاه‌ها و آرایشگران حرفه‌ای.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <ModeToggle />
              <span className="text-[12px] text-taupe">
                {mode === 'wholesale' ? 'قیمت‌های عمده و حداقل سفارش در همه کارت‌ها فعال شد' : 'با «خرید عمده» تا ۳۵٪ ارزان‌تر برای کسب‌وکار شما'}
              </span>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/shop" className="btn-primary !px-7 !py-3.5">شروع خرید <ArrowLeft size={17} /></Link>
              <Link to="/shop?deal=wholesale" className="btn-outline !px-7 !py-3.5"><Building2 size={17} className="text-mauve" /> خرید عمده سالن‌ها</Link>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
              {[
                { k: '۲۸۰+', v: 'فروشندهٔ معتبر' }, { k: '۱۲٬۴۰۰+', v: 'محصول اصل' }, { k: '۹۸٪', v: 'رضایت مشتریان' },
              ].map((s) => (
                <div key={s.v}>
                  <dt className="text-xl font-black text-ink sm:text-2xl">{s.k}</dt>
                  <dd className="mt-0.5 text-[12px] text-taupe">{s.v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="anim-fade-up relative mx-auto w-full max-w-[560px]">
            <div className="overflow-hidden rounded-[2rem] shadow-lift">
              <SafeImg src={IMAGES.makeupPalette} alt="لوازم آرایش حرفه‌ای بیوتی" className="aspect-[4/3.6] w-full object-cover sm:aspect-[4/3.2]" />
            </div>
            <div className="absolute -bottom-5 right-4 hidden w-44 overflow-hidden rounded-3xl border-4 border-cream shadow-lift sm:block lg:-right-6">
              <SafeImg src={IMAGES.hairWash} alt="سالن زیبایی" className="aspect-square w-full object-cover" />
            </div>
            {heroProduct && (
              <Link to={`/product/${heroProduct.id}`} className="absolute -left-2 top-5 flex items-center gap-3 rounded-2xl bg-white/97 p-3 shadow-lift backdrop-blur transition hover:scale-[1.02] sm:left-5">
                <SafeImg src={heroProduct.images[0]} alt="" className="h-12 w-12 rounded-xl object-cover" />
                <span>
                  <span className="block max-w-[160px] truncate text-[12px] font-bold text-ink">{heroProduct.name}</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-taupe"><Stars rating={heroProduct.rating} size={11} /> {toFa(heroProduct.rating)} • پرفروش‌ترین ضدآفتاب</span>
                  <span className="text-[12px] font-extrabold text-mauve-dark">{formatPrice(priceOf(heroProduct, mode))} تومان</span>
                </span>
              </Link>
            )}
            <div className="absolute bottom-6 left-5 hidden items-center gap-2 rounded-full bg-ink/90 px-4 py-2 text-[12px] font-semibold text-cream backdrop-blur sm:inline-flex">
              <ShieldCheck size={15} className="text-mauve-soft" /> اصالت کالا تضمین‌شده
            </div>
          </div>
        </div>
      </section>

      {/* ---------- TRUST ---------- */}
      <section className="border-y border-line bg-white/60">
        <div className="container-x grid grid-cols-2 gap-4 py-6 lg:grid-cols-4">
          {[
            { icon: ShieldCheck, t: 'ضمانت اصالت کالا', d: 'بررسی کد رهگیری و پلمب همه کالاها' },
            { icon: Truck, t: 'ارسال سریع سراسری', d: 'تحویل ۲۴ تا ۷۲ ساعته به کل کشور' },
            { icon: RotateCcw, t: '۷ روز بازگشت بدون قید', d: 'بازپرداخت سریع وجه در صورت نقص کالا' },
            { icon: Headset, t: 'پشتیبانی تخصصی زیبایی', d: 'مشاوره انتخاب محصول توسط کارشناسان' },
          ].map((f) => (
            <div key={f.t} className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sand text-mauve-dark"><f.icon size={20} /></span>
              <span><b className="block text-[13.5px] text-ink">{f.t}</b><span className="mt-0.5 block text-[12px] leading-5 text-taupe">{f.d}</span></span>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- CATEGORIES ---------- */}
      <section className="container-x pt-14">
        <SectionHeading eyebrow="Categories" title="دسته‌بندی‌های بیوتی" desc="از مراقبت روزانه پوست تا تجهیزات کامل سالن — هر دسته با فیلترهای تخصصی خودش." action={<Link to="/shop" className="inline-flex items-center gap-1.5 text-sm font-bold text-mauve-dark hover:gap-2.5 transition-all">مشاهده همه محصولات <ArrowLeft size={16} /></Link>} />
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {CATEGORIES.map((c) => {
            const count = products.filter((p) => p.category === c.slug).length
            return (
              <Link key={c.slug} to={`/category/${c.slug}`} className="group relative overflow-hidden rounded-3xl shadow-card">
                <SafeImg src={c.image} alt={c.name} className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105 sm:aspect-[16/8.5]" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/82 via-ink/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                  <p className="font-latin text-[11px] uppercase tracking-[0.22em] text-cream/80">{c.latin}</p>
                  <h3 className="mt-1 text-lg font-extrabold text-white sm:text-xl">{c.name}</h3>
                  <p className="mt-1 hidden max-w-sm text-[12.5px] leading-5 text-cream/85 sm:block">{c.desc}</p>
                  <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">{toFa(count)} محصول منتخب <ArrowLeft size={12} /></span>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* ---------- BRANDS ---------- */}
      <section className="container-x pt-16">
        <SectionHeading eyebrow="Featured Brands" title="برندهای محبوب بیوتی" desc="برندهای بین‌المللی و ایرانیِ منتخب سالن‌ها و مشتریان — روی هر برند کلیک کنید تا محصولاتش را ببینید." />
        <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
          {BRANDS.map((b) => {
            const count = products.filter((p) => p.brand === b.name).length
            return (
              <Link key={b.latin} to={`/shop?brand=${encodeURIComponent(b.name)}`} className="group w-[210px] shrink-0 rounded-3xl border border-line bg-white p-5 text-center shadow-card transition hover:-translate-y-1 hover:border-mauve/50 hover:shadow-soft">
                <p className="font-latin text-[17px] leading-6 text-ink">{b.latin}</p>
                <p className="mt-1 text-sm font-bold text-cocoa">{b.name}</p>
                <p className="mt-1.5 text-[11.5px] leading-5 text-taupe">{b.tagline}</p>
                <span className="mt-3 inline-block rounded-full bg-sand px-2.5 py-1 text-[11px] font-semibold text-mauve-dark">{count > 0 ? `${toFa(count)} محصول در بیوتی` : 'به‌زودی در بیوتی'}</span>
              </Link>
            )
          })}
        </div>
      </section>

      {/* ---------- POPULAR ---------- */}
      <section className="container-x pt-16">
        <SectionHeading eyebrow="Most Loved" title="محبوب‌ترین محصولات" desc="بالاترین امتیاز مشتریان بیوتی در هفته‌های اخیر." action={<Link to="/shop?sort=popular" className="inline-flex items-center gap-1.5 text-sm font-bold text-mauve-dark">مشاهده همه <ArrowLeft size={16} /></Link>} />
        {grid(popular)}
      </section>

      {/* ---------- PRO SALON (dark) ---------- */}
      <section className="container-x pt-16">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink px-5 py-10 text-cream sm:px-8 lg:px-10">
          <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-mauve/25 blur-3xl" />
          <div className="relative flex flex-wrap items-start justify-between gap-5">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-cream/25 px-3 py-1 text-[11px] font-bold tracking-wider text-mauve-soft"><Scissors size={13} /> PROFESSIONAL SALON SUPPLY</p>
              <h2 className="mt-4 text-2xl font-extrabold sm:text-3xl">تجهیزات و ملزومات حرفه‌ای سالن</h2>
              <p className="mt-2 text-sm leading-7 text-cream/75">رنگ، کراتین، دکلره و ابزارهای استایلینگ مورد اعتماد آرایشگران — با قیمت عمده، فاکتور رسمی و ارسال مستقیم از پخش‌کننده به سالن شما.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link to="/category/salon-equipment" className="btn-mauve !px-6">مشاهده تجهیزات سالن <ArrowLeft size={16} /></Link>
                <Link to="/register" className="inline-flex items-center justify-center gap-2 rounded-full border border-cream/35 px-6 py-3 text-sm font-semibold text-cream transition hover:bg-white/10">ثبت سالن و دریافت قیمت عمده</Link>
              </div>
            </div>
            {heroPro && (
              <Link to={`/product/${heroPro.id}`} className="flex items-center gap-3 rounded-2xl bg-white/8 p-3 backdrop-blur transition hover:bg-white/14 border border-cream/15">
                <SafeImg src={heroPro.images[0]} alt="" className="h-14 w-14 rounded-xl object-cover" />
                <span>
                  <span className="block max-w-[200px] truncate text-[12.5px] font-bold">{heroPro.name}</span>
                  <span className="text-[12px] text-mauve-soft">{formatPrice(heroPro.wholesalePrice)} تومان عمده • حداقل {toFa(heroPro.moq)} عدد</span>
                </span>
              </Link>
            )}
          </div>
          <div className="relative mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {proProducts.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* ---------- WHOLESALE DEALS ---------- */}
      <section className="container-x pt-16">
        <SectionHeading eyebrow="Wholesale Deals" title="پیشنهادهای عمدهٔ این هفته" desc="بیشترین صرفه‌جویی نسبت به قیمت خرده؛ حداقل سفارش هر کالا کنار قیمت عمده درج شده است." action={<Link to="/shop?deal=wholesale" className="btn-outline !py-2.5"><Building2 size={16} className="text-mauve" /> همه پیشنهادهای عمده</Link>} />
        <div className="grid gap-3 sm:gap-5 lg:grid-cols-2">
          {wholesaleDeals.map((p) => {
            const saving = p.price - p.wholesalePrice
            const pct = Math.round((saving / p.price) * 100)
            return (
              <div key={p.id} className="group flex gap-4 rounded-3xl border border-line bg-white p-4 shadow-card transition hover:shadow-soft">
                <Link to={`/product/${p.id}`} className="shrink-0 overflow-hidden rounded-2xl">
                  <SafeImg src={p.images[0]} alt={p.name} className="h-28 w-28 object-cover transition duration-500 group-hover:scale-105 sm:h-32 sm:w-32" />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-bold text-mauve">{p.brand}</span>
                    <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-[11px] font-bold text-white">صرفه‌جویی {toFa(pct)}٪</span>
                  </div>
                  <Link to={`/product/${p.id}`} className="clamp-2 mt-1 text-[14px] font-bold leading-6 text-ink hover:text-mauve-dark">{p.name}</Link>
                  <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[13px]">
                    <span className="text-lg font-extrabold text-ink">{formatPrice(p.wholesalePrice)} <span className="text-[11px] font-medium text-taupe">تومان عمده</span></span>
                    <span className="text-taupe line-through">{formatPrice(p.price)} تکی</span>
                    <span className="font-semibold text-emerald-700">سود شما: {formatPrice(saving)} تومان/عدد</span>
                  </div>
                  <p className="mt-1 text-[12px] text-taupe">حداقل سفارش عمده: <b className="text-ink">{toFa(p.moq)} عدد</b> • موجودی: {toFa(p.stock)} عدد • {p.seller}</p>
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => addToCart(p, 1, 0, { mode: 'wholesale' })} className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[12.5px] font-bold text-cream transition hover:bg-mauve-dark active:scale-95"><ShoppingBag size={15} /> افزودن به سفارش عمده</button>
                    <Link to={`/product/${p.id}`} className="inline-flex items-center gap-1 rounded-full border border-line px-4 py-2 text-[12.5px] font-semibold text-cocoa hover:border-mauve">جزئیات و مشخصات</Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* ---------- BESTSELLERS ---------- */}
      <section className="container-x pt-16">
        <SectionHeading eyebrow="Best Sellers" title="پرفروش‌ترین‌های بیوتی" desc="بر اساس تعداد فروش واقعی فروشندگان بازار بیوتی." action={<Link to="/shop?sort=popular" className="inline-flex items-center gap-1.5 text-sm font-bold text-mauve-dark">مرتب‌سازی بر اساس فروش <ArrowLeft size={16} /></Link>} />
        {grid(bestsellers)}
      </section>

      {/* ---------- OFFERS + COUNTDOWN ---------- */}
      <section className="container-x pt-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-1.5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#A23B3B]"><BadgePercent size={14} /> Today&apos;s Offers</p>
            <h2 className="text-2xl font-extrabold text-ink sm:text-3xl">پیشنهادهای شگفت‌انگیز امروز</h2>
          </div>
          <div className="flex items-center gap-2" dir="ltr" aria-label="زمان باقی‌مانده تا پایان امروز">
            <Timer size={18} className="text-[#A23B3B]" />
            {[{ v: pad(t.h), l: 'ساعت' }, { v: pad(t.m), l: 'دقیقه' }, { v: pad(t.s), l: 'ثانیه' }].map((u, i) => (
              <span key={u.l} className="flex items-center gap-2">
                {i > 0 && <span className="font-black text-taupe">:</span>}
                <span className="rounded-xl bg-ink px-2.5 py-1.5 text-center text-cream shadow-card">
                  <b className="block text-base leading-none">{u.v}</b>
                  <span className="mt-0.5 block text-[9px] text-cream/70">{u.l}</span>
                </span>
              </span>
            ))}
          </div>
        </div>
        {grid(offers)}
      </section>

      {/* ---------- NEW ARRIVALS ---------- */}
      <section className="container-x pt-16">
        <SectionHeading eyebrow="New Arrivals" title="تازه‌ترین‌های بیوتی" desc="محصولاتی که همین هفته به قفسه‌های بیوتی اضافه شده‌اند." action={<Link to="/shop?sort=newest" className="inline-flex items-center gap-1.5 text-sm font-bold text-mauve-dark">همه محصولات جدید <ArrowLeft size={16} /></Link>} />
        {grid(newArrivals)}
      </section>

      {/* ---------- TESTIMONIALS ---------- */}
      <section className="container-x pt-16">
        <SectionHeading eyebrow="Loved by Professionals" title="بیوتی از نگاه مشتریان حرفه‌ای" />
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { q: 'سه ساله تأمین سالن من با بیوتیه؛ قیمت عمده رنگ و کراتین واقعاً از پخش‌های حضوری هم بهتره و فاکتور رسمی می‌فرستن.', n: 'خانم نادری', r: 'مدیر سالن زیبایی آوا — تهران' },
            { q: 'اصالت کالا برام مهم‌ترین چیز بود. کد رهگیری همه محصولات قابل استعلامه و ارسال عمده به شهرستان هم دو روزه انجام شد.', n: 'آقای کریمی', r: 'فروشگاه آرایشی رخساره — اصفهان' },
            { q: 'برای خرید تکی هم تجربه خیلی خوبی داشتم؛ بسته‌بندی شیک، مشاوره دقیق انتخاب ضدآفتاب و قیمت پایین‌تر از داروخانه‌ها.', n: 'مریم رضایی', r: 'مشتری بیوتی — خرید تکی' },
          ].map((x) => (
            <figure key={x.n} className="rounded-3xl border border-line bg-white p-6 shadow-card">
              <Stars rating={5} size={15} />
              <blockquote className="mt-3 text-[14px] leading-7 text-cocoa">«{x.q}»</blockquote>
              <figcaption className="mt-4 border-t border-line pt-3">
                <b className="block text-sm text-ink">{x.n}</b>
                <span className="text-[12px] text-taupe">{x.r}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ---------- NEWSLETTER ---------- */}
      <section className="container-x pt-16">
        <div className="relative overflow-hidden rounded-[2rem] bg-mauve-pale px-6 py-10 sm:px-10">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div>
              <h2 className="text-2xl font-extrabold text-ink">از تخفیف‌های عمده و موجودی برندها جا نمانید</h2>
              <p className="mt-2 text-sm leading-7 text-cocoa">هر هفته، فقط مهم‌ترین پیشنهادهای بیوتی: شارژ رنگ‌های پرفروش، تخفیف سالن‌ها و کدهای اختصاصی مشتریان عمده.</p>
            </div>
            {subscribed ? (
              <div className="flex items-center gap-3 rounded-2xl border border-emerald-700/25 bg-white px-5 py-4 text-emerald-800 shadow-card">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white"><Check size={18} /></span>
                <span><b className="block text-sm">عضویت شما ثبت شد</b><span className="text-[12.5px]">اولین خبرنامه بیوتی این هفته برایتان ارسال می‌شود.</span></span>
              </div>
            ) : (
              <form onSubmit={subscribe} className="flex flex-col gap-2 sm:flex-row">
                <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ایمیل شما — مثلاً name@email.com" className="input flex-1 !rounded-full !bg-white !py-3.5" dir="ltr" style={{ textAlign: 'right' }} />
                <button className="btn-primary shrink-0 !py-3.5">عضویت در خبرنامه</button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
