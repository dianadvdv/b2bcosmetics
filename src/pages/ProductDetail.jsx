import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Heart, ShoppingBag, Zap, Share2, Minus, Plus, ShieldCheck, Truck, RotateCcw,
  Building2, User, BadgeCheck, Star, ChevronLeft, PackageCheck, FlaskConical, MessageSquareText,
} from 'lucide-react'
import { useStore, priceOf } from '../context/StoreContext'
import { CATEGORIES, getReviewsFor } from '../data/products'
import ProductCard from '../components/ProductCard'
import { SafeImg, Stars, EmptyState, SectionHeading } from '../components/ui'
import { formatPrice, toFa, clampQty } from '../utils/format'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getProduct, products, mode, setMode, addToCart, wishlist, toggleWishlist, user, pushToast } = useStore()
  const product = getProduct(id)

  const [imgIdx, setImgIdx] = useState(0)
  const [variantIdx, setVariantIdx] = useState(0)
  const [qty, setQty] = useState(1)
  const [tab, setTab] = useState('desc')
  const [myReviews, setMyReviews] = useState(() => {
    try { return JSON.parse(localStorage.getItem(`beaute_reviews_${id}`) || '[]') } catch { return [] }
  })
  const [rName, setRName] = useState(user?.name || '')
  const [rRating, setRRating] = useState(5)
  const [rText, setRText] = useState('')

  useEffect(() => {
    setImgIdx(0); setVariantIdx(0); setQty(1); setTab('desc')
    try { setMyReviews(JSON.parse(localStorage.getItem(`beaute_reviews_${id}`) || '[]')) } catch { setMyReviews([]) }
    setRName(user?.name || '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const related = useMemo(() => product ? products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4) : [], [products, product])
  const allReviews = useMemo(() => [...myReviews, ...(product ? getReviewsFor(product.id) : [])], [myReviews, product])

  if (!product) {
    return (
      <div className="container-x pt-10">
        <EmptyState icon={PackageCheck} title="این محصول پیدا نشد" desc="ممکن است محصول توسط فروشنده حذف شده باشد یا لینک اشتباه باشد. از فروشگاه بیوتی محصول دیگری انتخاب کنید.">
          <Link to="/shop" className="btn-primary">بازگشت به فروشگاه</Link>
        </EmptyState>
      </div>
    )
  }

  const isW = mode === 'wholesale'
  const minQty = isW ? product.moq : 1
  const unitNow = priceOf(product, mode, variantIdx)
  const unitRetail = priceOf(product, 'retail', variantIdx)
  const unitWholesale = priceOf(product, 'wholesale', variantIdx)
  const cat = CATEGORIES.find((c) => c.slug === product.category)
  const wished = wishlist.includes(product.id)
  const out = product.stock <= 0

  const setQtyClamped = (v) => setQty(clampQty(v, minQty, Math.max(product.stock, minQty)))
  const bumpQty = (d) => setQty((q) => clampQty(q + d * (isW && d > 0 ? Math.ceil(product.moq / 2) : 1) * (d < 0 ? 1 : 1), minQty, Math.max(product.stock, minQty)))

  const share = async () => {
    try { await navigator.clipboard.writeText(window.location.href); pushToast('لینک محصول کپی شد') }
    catch { pushToast('لینک صفحه: ' + window.location.href, 'info') }
  }

  const submitReview = (e) => {
    e.preventDefault()
    if (!rText.trim()) { pushToast('لطفاً متن دیدگاه را بنویسید', 'error'); return }
    const rev = { name: rName.trim() || user?.name || 'مشتری بیوتی', rating: rRating, date: new Intl.DateTimeFormat('fa-IR').format(new Date()), text: rText.trim(), verified: !!user }
    const next = [rev, ...myReviews]
    setMyReviews(next)
    try { localStorage.setItem(`beaute_reviews_${id}`, JSON.stringify(next)) } catch { /* noop */ }
    setRText(''); setRRating(5)
    pushToast('دیدگاه شما ثبت و منتشر شد')
  }

  return (
    <div className="container-x pt-6">
      <nav className="mb-5 flex flex-wrap items-center gap-1 text-[12.5px] text-taupe" aria-label="مسیر صفحه">
        <Link to="/" className="hover:text-mauve-dark">خانه</Link><ChevronLeft size={13} />
        <Link to={`/category/${product.category}`} className="hover:text-mauve-dark">{cat?.name}</Link><ChevronLeft size={13} />
        <Link to={`/shop?brand=${encodeURIComponent(product.brand)}`} className="hover:text-mauve-dark">{product.brand}</Link><ChevronLeft size={13} />
        <span className="clamp-1 max-w-[280px] font-semibold text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="relative overflow-hidden rounded-[1.75rem] border border-line bg-sand shadow-card">
            <SafeImg src={product.images[imgIdx]} alt={product.name} className="aspect-[4/3.2] w-full object-cover" />
            {product.oldPrice && <span className="absolute right-4 top-4 rounded-full bg-[#A23B3B] px-3 py-1 text-[12px] font-bold text-white">{toFa(Math.round((1 - product.price / product.oldPrice) * 100))}٪ تخفیف</span>}
          </div>
          <div className="mt-3 flex gap-3">
            {product.images.map((src, i) => (
              <button key={i} onClick={() => setImgIdx(i)} className={`overflow-hidden rounded-2xl border-2 transition ${i === imgIdx ? 'border-mauve-dark shadow-card' : 'border-transparent opacity-70 hover:opacity-100'}`} aria-label={`تصویر ${toFa(i + 1)}`}>
                <SafeImg src={src} alt="" className="h-20 w-24 object-cover sm:h-24 sm:w-32" />
              </button>
            ))}
          </div>
          <div className="mt-5 hidden gap-3 sm:grid sm:grid-cols-3">
            {[
              { icon: ShieldCheck, t: 'ضمانت اصالت کالا' }, { icon: Truck, t: 'ارسال ۲۴ تا ۷۲ ساعته' }, { icon: RotateCcw, t: '۷ روز مهلت بازگشت' },
            ].map((x) => (
              <div key={x.t} className="flex items-center gap-2 rounded-2xl border border-line bg-white px-3.5 py-3 text-[12.5px] font-semibold text-cocoa"><x.icon size={17} className="shrink-0 text-mauve" />{x.t}</div>
            ))}
          </div>
        </div>

        {/* Info */}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Link to={`/shop?brand=${encodeURIComponent(product.brand)}`} className="rounded-full bg-sand px-3 py-1 text-[12px] font-bold text-mauve-dark">{product.brand}</Link>
            <span className="font-latin text-[12px] tracking-wide text-taupe">{product.latin}</span>
            {product.pro && <span className="rounded-full bg-ink px-3 py-1 text-[11px] font-bold text-cream">مناسب سالن و خرید عمده</span>}
          </div>

          <h1 className="mt-3 text-[22px] font-black leading-9 text-ink sm:text-[27px] sm:leading-11">{product.name}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-taupe">
            <span className="flex items-center gap-1.5"><Stars rating={product.rating} size={15} /><b className="text-ink">{toFa(product.rating)}</b> از {toFa(product.reviews)} دیدگاه</span>
            <span>{toFa(product.sold)} فروش در بیوتی</span>
            <span className="inline-flex items-center gap-1"><BadgeCheck size={15} className="text-emerald-700" /> فروشنده: <b className="text-cocoa">{product.seller}</b></span>
          </div>

          <p className="mt-4 text-sm leading-7 text-cocoa">{product.desc}</p>

          {/* variants */}
          {product.variants?.length > 1 && (
            <div className="mt-6">
              <p className="mb-2.5 text-sm font-bold text-ink">انتخاب مدل / حجم: <span className="font-medium text-mauve-dark">{product.variants[variantIdx]}</span></p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, i) => (
                  <button key={v} onClick={() => setVariantIdx(i)} className={`rounded-full border px-4 py-2 text-[13px] font-semibold transition ${i === variantIdx ? 'border-ink bg-ink text-cream' : 'border-line bg-white text-cocoa hover:border-mauve'}`}>{v}</button>
                ))}
              </div>
            </div>
          )}

          {/* price modes */}
          <div className="mt-6 rounded-3xl border border-line bg-white p-4 shadow-card sm:p-5">
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => { setMode('retail'); setQty((q) => Math.max(1, q)) }} className={`rounded-2xl border p-3.5 text-right transition ${!isW ? 'border-ink bg-sand/60 ring-1 ring-ink' : 'border-line hover:border-mauve'}`}>
                <span className="flex items-center gap-1.5 text-[12px] font-bold text-cocoa"><User size={14} className="text-mauve" /> قیمت خرده (B2C)</span>
                <span className="mt-1.5 block text-lg font-black text-ink">{formatPrice(unitRetail)} <span className="text-[11px] font-medium text-taupe">تومان</span></span>
                {product.oldPrice && <span className="text-[12px] text-taupe line-through">{formatPrice(priceOf({ ...product, price: product.oldPrice }, 'retail', variantIdx))} ت</span>}
              </button>
              <button onClick={() => { setMode('wholesale'); setQty((q) => Math.max(q, product.moq)) }} className={`relative rounded-2xl border p-3.5 text-right transition ${isW ? 'border-mauve-dark bg-mauve-pale/70 ring-1 ring-mauve-dark' : 'border-line hover:border-mauve'}`}>
                <span className="flex items-center gap-1.5 text-[12px] font-bold text-mauve-dark"><Building2 size={14} /> قیمت عمده (B2B)</span>
                <span className="mt-1.5 block text-lg font-black text-ink">{formatPrice(unitWholesale)} <span className="text-[11px] font-medium text-taupe">تومان / عدد</span></span>
                <span className="text-[12px] font-semibold text-emerald-700">حداقل سفارش {toFa(product.moq)} عدد</span>
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div>
                <span className="label !mb-1">تعداد</span>
                <div className="inline-flex items-center rounded-full border border-line bg-cream">
                  <button onClick={() => bumpQty(1)} className="p-2.5 text-cocoa hover:text-mauve-dark" aria-label="افزایش تعداد"><Plus size={17} /></button>
                  <input value={toFa(qty)} inputMode="numeric" onChange={(e) => setQtyClamped(Number(e.target.value.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))))} className="w-12 bg-transparent text-center text-sm font-extrabold outline-none" aria-label="تعداد" />
                  <button onClick={() => bumpQty(-1)} className="p-2.5 text-cocoa hover:text-mauve-dark" aria-label="کاهش تعداد"><Minus size={17} /></button>
                </div>
                {isW && <p className="mt-1 text-[11.5px] font-semibold text-mauve-dark">حداقل سفارش عمده: {toFa(product.moq)} عدد</p>}
              </div>
              <div className="mr-auto text-left">
                <span className="label !mb-1 text-left">مبلغ قابل پرداخت</span>
                <p className="text-xl font-black text-ink">{formatPrice(unitNow * qty)} <span className="text-[12px] font-medium text-taupe">تومان</span></p>
                {isW && <p className="text-[11.5px] text-taupe">صرفه‌جویی نسبت به خرده: <b className="text-emerald-700">{formatPrice((unitRetail - unitWholesale) * qty)} تومان</b></p>}
              </div>
            </div>

            <p className={`mt-3 text-[13px] font-semibold ${out ? 'text-[#A23B3B]' : product.stock < 60 ? 'text-amber-700' : 'text-emerald-700'}`}>
              {out ? 'این کالا فعلاً ناموجود است' : product.stock < 60 ? `تنها ${toFa(product.stock)} عدد در انبار باقی مانده — سفارش عمده را زودتر ثبت کنید` : `موجود در انبار بیوتی (${toFa(product.stock)} عدد)`}
            </p>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <button disabled={out} onClick={() => addToCart(product, qty, variantIdx, { mode })} className="btn-primary flex-1 !py-3.5 disabled:bg-sand disabled:text-taupe"><ShoppingBag size={17} /> افزودن به سبد خرید</button>
              <button disabled={out} onClick={() => { addToCart(product, qty, variantIdx, { mode, silent: true }); pushToast('کالا به سبد اضافه شد — در حال انتقال به تسویه'); navigate('/checkout') }} className="btn-mauve !py-3.5 disabled:bg-sand disabled:text-taupe"><Zap size={17} /> خرید فوری</button>
              <button onClick={() => toggleWishlist(product.id)} className={`flex h-[46px] w-[46px] items-center justify-center rounded-full border transition active:scale-90 ${wished ? 'border-mauve bg-mauve text-white' : 'border-line bg-white text-cocoa hover:border-mauve hover:text-mauve-dark'}`} aria-label="علاقه‌مندی"><Heart size={19} fill={wished ? 'currentColor' : 'none'} /></button>
              <button onClick={share} className="flex h-[46px] w-[46px] items-center justify-center rounded-full border border-line bg-white text-cocoa transition hover:border-mauve hover:text-mauve-dark" aria-label="اشتراک‌گذاری"><Share2 size={18} /></button>
            </div>
          </div>

          <p className="mt-3 text-[12.5px] leading-6 text-taupe">حجم: {product.volume} • دسته: <Link className="font-semibold text-mauve-dark" to={`/category/${product.category}`}>{cat?.name}</Link> • ارسال از انبار فروشنده با بسته‌بندی ایمن و ضمانت اصالت.</p>
        </div>
      </div>

      {/* Tabs */}
      <section className="mt-12 rounded-[1.75rem] border border-line bg-white shadow-card">
        <div className="flex overflow-x-auto border-b border-line no-scrollbar" role="tablist">
          {[
            { v: 'desc', l: 'توضیحات محصول', icon: FlaskConical },
            { v: 'specs', l: 'مشخصات و ترکیبات', icon: PackageCheck },
            { v: 'reviews', l: `دیدگاه مشتریان (${toFa(allReviews.length + product.reviews)})`, icon: MessageSquareText },
          ].map((tb) => (
            <button key={tb.v} onClick={() => setTab(tb.v)} className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-5 py-4 text-sm font-bold transition ${tab === tb.v ? 'border-mauve-dark text-mauve-dark' : 'border-transparent text-taupe hover:text-ink'}`}>
              <tb.icon size={16} /> {tb.l}
            </button>
          ))}
        </div>

        <div className="p-5 sm:p-7">
          {tab === 'desc' && (
            <div className="max-w-3xl space-y-4 text-[14.5px] leading-8 text-cocoa">
              <p>{product.desc}</p>
              <p>این محصول توسط فروشندهٔ «{product.seller}» در بازار بیوتی عرضه می‌شود و پیش از ارسال، اصالت، سلامت پلمب و تاریخ انقضای آن بررسی می‌گردد. برای خرید عمده سالن‌ها و فروشگاه‌ها، قیمت ویژه B2B با حداقل سفارش <b className="text-ink">{toFa(product.moq)} عدد</b> در همین صفحه قابل انتخاب است و فاکتور رسمی صادر می‌شود.</p>
              <ul className="grid gap-2 pt-1 sm:grid-cols-2">
                {['ضمانت اصل بودن کالا با کد رهگیری', 'ارسال سریع و بسته‌بندی محافظ اشیای شکستنی', 'امکان بازگشت ۷ روزه در صورت نقص یا مغایرت', 'پشتیبانی تخصصی برای انتخاب و مصرف درست'].map((x) => (
                  <li key={x} className="flex items-center gap-2 text-[13.5px]"><BadgeCheck size={16} className="shrink-0 text-emerald-700" />{x}</li>
                ))}
              </ul>
            </div>
          )}

          {tab === 'specs' && (
            <div className="grid gap-8 lg:grid-cols-2">
              <div>
                <h3 className="mb-3 font-extrabold text-ink">مشخصات فنی</h3>
                <dl className="overflow-hidden rounded-2xl border border-line">
                  <div className="flex justify-between gap-4 bg-sand/60 px-4 py-3 text-sm"><dt className="text-taupe">برند</dt><dd className="font-semibold">{product.brand} <span className="font-latin text-[12px] text-taupe">({product.latin})</span></dd></div>
                  {Object.entries(product.specs || {}).map(([k, v], i) => (
                    <div key={k} className={`flex justify-between gap-4 px-4 py-3 text-sm ${i % 2 ? 'bg-white' : 'bg-sand/40'}`}><dt className="text-taupe">{k}</dt><dd className="text-left font-medium text-ink">{v}</dd></div>
                  ))}
                  <div className="flex justify-between gap-4 bg-sand/60 px-4 py-3 text-sm"><dt className="text-taupe">فروشنده</dt><dd className="font-semibold">{product.seller}</dd></div>
                </dl>
              </div>
              <div>
                <h3 className="mb-3 font-extrabold text-ink">ترکیبات کلیدی</h3>
                <div className="flex flex-wrap gap-2">
                  {(product.ingredients || []).map((ing) => <span key={ing} className="rounded-full bg-sand px-3.5 py-2 text-[13px] font-medium text-cocoa">{ing}</span>)}
                </div>
                <div className="mt-6 rounded-2xl bg-mauve-pale/60 p-4 text-[13px] leading-6 text-cocoa">
                  <b className="text-ink">نحوه مصرف و هشدار:</b> مطابق دستور روی بسته‌بندی استفاده کنید. در صورت بروز حساسیت مصرف را قطع و با پزشک یا متخصص پوست مشورت نمایید. دور از دسترس کودکان و نور مستقیم آفتاب نگهداری شود.
                </div>
              </div>
            </div>
          )}

          {tab === 'reviews' && (
            <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
              <div className="space-y-4">
                <div className="flex items-center gap-4 rounded-2xl bg-sand/70 p-4">
                  <span className="text-4xl font-black text-ink">{toFa(product.rating)}</span>
                  <span>
                    <Stars rating={product.rating} size={16} />
                    <span className="mt-1 block text-[12.5px] text-taupe">میانگین امتیاز از {toFa(product.reviews)} خریدار تأییدشده</span>
                  </span>
                  <span className="mr-auto hidden rounded-full bg-white px-3 py-1.5 text-[12px] font-bold text-emerald-700 sm:block">{toFa(Math.round(product.rating * 19))}٪ رضایت مشتریان</span>
                </div>
                {allReviews.map((r, i) => (
                  <article key={i} className="rounded-2xl border border-line p-4.5 p-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sand text-sm font-bold text-mauve-dark">{r.name?.[0]}</span>
                      <b className="text-sm text-ink">{r.name}</b>
                      {r.verified && <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700/10 px-2 py-0.5 text-[11px] font-bold text-emerald-800"><BadgeCheck size={12} /> خرید تأییدشده</span>}
                      <Stars rating={r.rating} size={13} className="mr-auto" />
                      <span className="text-[11.5px] text-taupe">{r.date}</span>
                    </div>
                    <p className="mt-2.5 text-[13.5px] leading-7 text-cocoa">{r.text}</p>
                  </article>
                ))}
              </div>

              <form onSubmit={submitReview} className="h-fit rounded-3xl border border-line bg-cream p-5">
                <h3 className="font-extrabold text-ink">دیدگاه خود را بنویسید</h3>
                <div className="mt-4">
                  <label className="label" htmlFor="rv-name">نام شما</label>
                  <input id="rv-name" className="input" value={rName} onChange={(e) => setRName(e.target.value)} placeholder="نام و نام خانوادگی" />
                </div>
                <div className="mt-4">
                  <span className="label">امتیاز شما</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button type="button" key={n} onClick={() => setRRating(n)} aria-label={`${n} ستاره`} className="transition hover:scale-110">
                        <Star size={24} fill={n <= rRating ? '#B08D57' : 'none'} className={n <= rRating ? 'text-gold' : 'text-line'} strokeWidth={n <= rRating ? 0 : 1.5} />
                      </button>
                    ))}
                    <span className="mr-2 self-center text-[12px] font-bold text-cocoa">{toFa(rRating)} از ۵</span>
                  </div>
                </div>
                <div className="mt-4">
                  <label className="label" htmlFor="rv-text">متن دیدگاه</label>
                  <textarea id="rv-text" rows={4} className="input resize-none" value={rText} onChange={(e) => setRText(e.target.value)} placeholder="تجربه شما از کیفیت، قیمت و ارسال این محصول…" />
                </div>
                <button className="btn-primary mt-4 w-full">ثبت دیدگاه</button>
                <p className="mt-2 text-center text-[11px] text-taupe">دیدگاه شما بلافاصله در همین صفحه نمایش داده می‌شود.</p>
              </form>
            </div>
          )}
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-14">
          <SectionHeading eyebrow="Related Products" title="محصولات مرتبط" desc={`بیشتر از ${cat?.name} که مشتریان این کالا هم خریده‌اند.`} action={<Link to={`/category/${product.category}`} className="text-sm font-bold text-mauve-dark hover:underline">مشاهده همه {cat?.name}</Link>} />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  )
}
