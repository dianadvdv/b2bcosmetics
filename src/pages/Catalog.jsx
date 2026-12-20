import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X, Search, Building2, User, BadgePercent, PackageSearch, ChevronDown } from 'lucide-react'
import { useStore, priceOf } from '../context/StoreContext'
import { CATEGORIES } from '../data/products'
import ProductCard from '../components/ProductCard'
import { EmptyState, SafeImg } from '../components/ui'
import { ModeToggle } from '../components/Header'
import { formatPrice, toFa } from '../utils/format'

const SORTS = [
  { v: 'newest', l: 'جدیدترین‌ها' },
  { v: 'popular', l: 'محبوب‌ترین (فروش)' },
  { v: 'rating', l: 'بالاترین امتیاز' },
  { v: 'price-asc', l: 'ارزان‌ترین' },
  { v: 'price-desc', l: 'گران‌ترین' },
  { v: 'discount', l: 'بیشترین تخفیف' },
]

export default function Catalog() {
  const params = useParams()
  const [sp] = useSearchParams()
  const { products, mode, pushToast } = useStore()

  const presetCat = params.slug || sp.get('cat') || ''
  const [cat, setCat] = useState(presetCat)
  const [brands, setBrands] = useState(() => (sp.get('brand') ? [sp.get('brand')] : []))
  const [query, setQuery] = useState(sp.get('q') || '')
  const [sort, setSort] = useState(sp.get('sort') || 'newest')
  const [custType, setCustType] = useState(sp.get('deal') === 'wholesale' ? 'wholesale' : 'all')
  const [onlyOffer, setOnlyOffer] = useState(sp.get('offer') === '1')
  const [onlyStock, setOnlyStock] = useState(false)
  const [showFilters, setShowFilters] = useState(false)

  const maxCeil = useMemo(() => Math.ceil(Math.max(...products.map((p) => p.price), 100000) / 100000) * 100000, [products])
  const [maxPrice, setMaxPrice] = useState(maxCeil)
  useEffect(() => { setMaxPrice((v) => Math.min(v, maxCeil)) }, [maxCeil])

  useEffect(() => {
    if (sp.get('deal') === 'wholesale') setCustType('wholesale')
    if (query) pushToast(`نتایج جست‌وجو برای «${query}»`, 'info')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const catObj = CATEGORIES.find((c) => c.slug === cat)
  const brandList = useMemo(() => {
    const map = new Map()
    products.forEach((p) => map.set(p.brand, (map.get(p.brand) || 0) + 1))
    return [...map.entries()].sort((a, b) => b[1] - a[1])
  }, [products])

  const clearAll = () => {
    setCat(''); setBrands([]); setQuery(''); setCustType('all'); setOnlyOffer(false); setOnlyStock(false); setMaxPrice(maxCeil); setSort('newest')
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = products.filter((p) => {
      if (cat && p.category !== cat) return false
      if (brands.length && !brands.includes(p.brand)) return false
      if (q && !`${p.name} ${p.brand} ${p.latin}`.toLowerCase().includes(q)) return false
      if (onlyStock && p.stock <= 0) return false
      if (onlyOffer && !p.oldPrice) return false
      if (custType === 'wholesale' && !p.pro) return false
      if (custType === 'retail' && p.pro) return false
      if (priceOf(p, mode) > maxPrice) return false
      return true
    })
    list = [...list]
    switch (sort) {
      case 'popular': list.sort((a, b) => b.sold - a.sold); break
      case 'rating': list.sort((a, b) => b.rating - a.rating); break
      case 'price-asc': list.sort((a, b) => priceOf(a, mode) - priceOf(b, mode)); break
      case 'price-desc': list.sort((a, b) => priceOf(b, mode) - priceOf(a, mode)); break
      case 'discount': list.sort((a, b) => ((b.oldPrice ? 1 - b.price / b.oldPrice : 0) - (a.oldPrice ? 1 - a.price / a.oldPrice : 0))); break
      default: list.sort((a, b) => b.added - a.added)
    }
    return list
  }, [products, cat, brands, query, onlyStock, onlyOffer, custType, maxPrice, sort, mode])

  const activeCount = [cat, query, onlyOffer, onlyStock, custType !== 'all', brands.length > 0, maxPrice < maxCeil].filter(Boolean).length

  const Filters = (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 text-sm font-extrabold text-ink">دسته‌بندی</h3>
        <div className="flex flex-wrap gap-2 lg:flex-col lg:items-stretch">
          <button onClick={() => setCat('')} className={`chip justify-start ${!cat ? 'chip-active' : ''}`}>همه دسته‌ها</button>
          {CATEGORIES.map((c) => (
            <button key={c.slug} onClick={() => setCat(c.slug)} className={`chip justify-between ${cat === c.slug ? 'chip-active' : 'lg:justify-between'}`}>
              <span>{c.name}</span>
              <span className="text-[11px] opacity-70">{toFa(products.filter((p) => p.category === c.slug).length)}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-extrabold text-ink">نوع خریدار</h3>
        <div className="space-y-2">
          {[
            { v: 'all', l: 'همه محصولات', icon: null },
            { v: 'retail', l: 'مناسب خرید تکی (B2C)', icon: User },
            { v: 'wholesale', l: 'حرفه‌ای و عمده (B2B)', icon: Building2 },
          ].map((o) => (
            <label key={o.v} className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 py-2.5 text-[13.5px] text-cocoa transition hover:border-mauve has-[:checked]:border-mauve-dark has-[:checked]:bg-mauve-pale/50">
              <input type="radio" name="cust" checked={custType === o.v} onChange={() => setCustType(o.v)} className="accent-[#7E5A6E]" />
              {o.icon && <o.icon size={16} className="text-mauve" />} {o.l}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-extrabold text-ink">برند</h3>
        <div className="thin-scroll max-h-56 space-y-1 overflow-y-auto pl-1">
          {brandList.map(([b, n]) => (
            <label key={b} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13.5px] text-cocoa hover:bg-sand">
              <input type="checkbox" checked={brands.includes(b)} onChange={(e) => setBrands((prev) => e.target.checked ? [...prev, b] : prev.filter((x) => x !== b))} className="h-4 w-4 rounded" />
              <span className="flex-1">{b}</span><span className="text-[11px] text-taupe">{toFa(n)}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-extrabold text-ink">حداکثر قیمت ({mode === 'wholesale' ? 'عمده' : 'خرده'})</h3>
        <input type="range" min={100000} max={maxCeil} step={50000} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-full" aria-label="حداکثر قیمت" />
        <div className="mt-1 flex justify-between text-[12px] text-taupe">
          <span>{formatPrice(100000)} ت</span>
          <b className="text-ink">{formatPrice(maxPrice)} ت{maxPrice >= maxCeil ? ' + (همه)' : ''}</b>
        </div>
      </div>

      <div className="space-y-2.5">
        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-white px-3.5 py-3 text-[13.5px] font-medium text-cocoa">
          فقط تخفیف‌دارها <BadgePercent size={17} className="text-[#A23B3B]" />
          <input type="checkbox" checked={onlyOffer} onChange={(e) => setOnlyOffer(e.target.checked)} className="sr-only" />
          <span className={`h-6 w-11 rounded-full p-0.5 transition ${onlyOffer ? 'bg-mauve' : 'bg-line'}`} onClick={() => setOnlyOffer(!onlyOffer)}><span className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${onlyOffer ? '-translate-x-5' : ''}`} /></span>
        </label>
        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-white px-3.5 py-3 text-[13.5px] font-medium text-cocoa">
          فقط کالاهای موجود
          <input type="checkbox" checked={onlyStock} onChange={(e) => setOnlyStock(e.target.checked)} className="sr-only" />
          <span className={`h-6 w-11 rounded-full p-0.5 transition ${onlyStock ? 'bg-mauve' : 'bg-line'}`} onClick={() => setOnlyStock(!onlyStock)}><span className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${onlyStock ? '-translate-x-5' : ''}`} /></span>
        </label>
      </div>

      <button onClick={clearAll} className="btn-outline w-full !py-2.5 text-[13px]">حذف همه فیلترها</button>
    </div>
  )

  return (
    <div className="container-x pt-6">
      {/* breadcrumb / header */}
      <nav className="mb-4 text-[12.5px] text-taupe" aria-label="مسیر صفحه">
        <Link to="/" className="hover:text-mauve-dark">خانه</Link>
        <span className="mx-1.5">/</span>
        <Link to="/shop" className="hover:text-mauve-dark">فروشگاه</Link>
        {catObj && <><span className="mx-1.5">/</span><span className="font-semibold text-ink">{catObj.name}</span></>}
        {query && <><span className="mx-1.5">/</span><span className="font-semibold text-ink">جست‌وجو: {query}</span></>}
      </nav>

      {catObj ? (
        <div className="relative mb-6 overflow-hidden rounded-[1.75rem] shadow-card">
          <SafeImg src={catObj.image} alt={catObj.name} className="h-44 w-full object-cover sm:h-52" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
            <p className="font-latin text-[11px] uppercase tracking-[0.25em] text-cream/80">{catObj.latin}</p>
            <h1 className="mt-1 text-2xl font-black text-white sm:text-3xl">{catObj.name}</h1>
            <p className="mt-1 max-w-xl text-sm leading-6 text-cream/85">{catObj.desc}</p>
          </div>
        </div>
      ) : (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black text-ink sm:text-3xl">{query ? `نتایج جست‌وجو برای «${query}»` : onlyOffer ? 'تخفیف‌های امروز' : custType === 'wholesale' ? 'محصولات عمده و حرفه‌ای' : 'فروشگاه بیوتی'}</h1>
            <p className="mt-1 text-sm text-taupe">{toFa(filtered.length)} محصول • قیمت‌های {mode === 'wholesale' ? 'عمده (B2B)' : 'خرده‌فروشی (B2C)'} نمایش داده می‌شود</p>
          </div>
        </div>
      )}

      {/* mode banner */}
      <div className={`mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${mode === 'wholesale' ? 'border-mauve/40 bg-mauve-pale/70' : 'border-line bg-white'}`}>
        <p className="flex items-center gap-2 text-[13.5px] font-medium text-cocoa">
          {mode === 'wholesale' ? <Building2 size={18} className="text-mauve-dark" /> : <User size={18} className="text-mauve" />}
          {mode === 'wholesale'
            ? 'حالت عمده فعال است: قیمت عمده، صرفه‌جویی نسبت به خرده و حداقل سفارش هر کالا نمایش داده می‌شود.'
            : 'حالت خرید تکی فعال است. برای قیمت‌های عمده سالن و فروشگاه، حالت B2B را انتخاب کنید.'}
        </p>
        <ModeToggle size="sm" />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[260px_1fr]">
        {/* desktop sidebar */}
        <aside className="sticky top-40 hidden rounded-3xl border border-line bg-cream p-5 lg:block">{Filters}</aside>

        <div>
          {/* toolbar */}
          <div className="mb-5 flex flex-wrap items-center gap-2.5">
            <button onClick={() => setShowFilters(true)} className="btn-outline !px-4 !py-2.5 lg:hidden"><SlidersHorizontal size={17} /> فیلترها {activeCount > 0 && <span className="rounded-full bg-mauve px-1.5 text-[11px] text-white">{toFa(activeCount)}</span>}</button>
            <form onSubmit={(e) => e.preventDefault()} className="relative min-w-[180px] flex-1">
              <Search size={17} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-taupe" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="جست‌وجو در نتایج فعلی…" className="input !rounded-full !py-2.5 !pr-10" />
            </form>
            <label className="relative inline-flex items-center">
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="input !w-auto cursor-pointer appearance-none !rounded-full !py-2.5 !pl-9 !pr-4 text-[13px] font-medium" aria-label="مرتب‌سازی">
                {SORTS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
              </select>
              <ChevronDown size={16} className="pointer-events-none absolute left-3 text-taupe" />
            </label>
          </div>

          {/* active chips */}
          {(cat || brands.length > 0 || onlyOffer || custType !== 'all' || query) && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="text-[12px] text-taupe">فیلترهای فعال:</span>
              {catObj && <button onClick={() => setCat('')} className="chip chip-active !py-1.5">{catObj.name} <X size={13} /></button>}
              {brands.map((b) => <button key={b} onClick={() => setBrands(brands.filter((x) => x !== b))} className="chip chip-active !py-1.5">{b} <X size={13} /></button>)}
              {query && <button onClick={() => setQuery('')} className="chip chip-active !py-1.5">«{query}» <X size={13} /></button>}
              {onlyOffer && <button onClick={() => setOnlyOffer(false)} className="chip chip-active !py-1.5">فقط تخفیف‌دار <X size={13} /></button>}
              {custType !== 'all' && <button onClick={() => setCustType('all')} className="chip chip-active !py-1.5">{custType === 'wholesale' ? 'عمده / حرفه‌ای' : 'خرده'} <X size={13} /></button>}
              <button onClick={clearAll} className="text-[12px] font-bold text-[#A23B3B] hover:underline">حذف همه</button>
            </div>
          )}

          {filtered.length === 0 ? (
            <EmptyState icon={PackageSearch} title="محصولی با این فیلترها پیدا نشد" desc="فیلترها را تغییر دهید یا جست‌وجو را گسترده‌تر کنید؛ مثلاً فقط برند یا دسته‌بندی خاصی را انتخاب کنید.">
              <button onClick={clearAll} className="btn-primary">حذف همه فیلترها</button>
              <Link to="/shop" className="btn-outline">مشاهده همه محصولات</Link>
            </EmptyState>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
              {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}

          {filtered.length > 0 && (
            <p className="mt-6 text-center text-[12.5px] text-taupe">نمایش {toFa(filtered.length)} محصول از {toFa(products.length)} محصول بیوتی • قیمت‌ها به تومان، در حالت {mode === 'wholesale' ? 'عمده' : 'تکی'}</p>
          )}
        </div>
      </div>

      {/* mobile filter drawer */}
      {showFilters && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setShowFilters(false)} />
          <aside className="anim-fade-up absolute right-0 top-0 h-full w-[320px] max-w-[88vw] overflow-y-auto bg-cream p-5 shadow-lift">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-extrabold text-ink"><SlidersHorizontal size={18} className="text-mauve" /> فیلتر محصولات</h2>
              <button onClick={() => setShowFilters(false)} className="rounded-full p-2 hover:bg-sand" aria-label="بستن فیلترها"><X size={20} /></button>
            </div>
            {Filters}
            <button onClick={() => setShowFilters(false)} className="btn-primary mt-6 w-full">مشاهده {toFa(filtered.length)} نتیجه</button>
          </aside>
        </div>
      )}
    </div>
  )
}
