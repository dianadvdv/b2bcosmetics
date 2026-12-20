import { Link } from 'react-router-dom'
import { Heart, ShoppingBag, Building2, BadgeCheck } from 'lucide-react'
import { useStore, priceOf } from '../context/StoreContext'
import { CATEGORIES } from '../data/products'
import { formatPrice, discountPct, toFa } from '../utils/format'
import { SafeImg, Stars } from './ui'

const BADGES = {
  bestseller: { label: 'پرفروش', cls: 'bg-ink text-cream' },
  new: { label: 'جدید', cls: 'bg-mauve text-white' },
  offer: { label: 'پیشنهاد ویژه', cls: 'bg-[#A23B3B] text-white' },
  pro: { label: 'حرفه‌ای سالن', cls: 'bg-gold text-white' },
}

export default function ProductCard({ product, compact = false }) {
  const { mode, addToCart, wishlist, toggleWishlist } = useStore()
  if (!product) return null
  const isWholesale = mode === 'wholesale'
  const unit = priceOf(product, mode)
  const retailUnit = priceOf(product, 'retail')
  const pct = discountPct(product)
  const wished = wishlist.includes(product.id)
  const out = product.stock <= 0
  const cat = CATEGORIES.find((c) => c.slug === product.category)
  const badge = product.badge && BADGES[product.badge]

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-line/70 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
      <Link to={`/product/${product.id}`} className="relative block aspect-[4/3.4] overflow-hidden bg-sand">
        <SafeImg
          src={product.images?.[0]}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
        />
        <div className="absolute right-3 top-3 flex flex-col gap-1.5">
          {badge && <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${badge.cls}`}>{badge.label}</span>}
          {pct > 0 && !badge && <span className="rounded-full bg-[#A23B3B] px-2.5 py-1 text-[11px] font-bold text-white">{toFa(pct)}٪ تخفیف</span>}
        </div>
        {pct > 0 && <span className="absolute bottom-3 right-3 rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-bold text-[#A23B3B] shadow">{toFa(pct)}٪ تخفیف</span>}
        {isWholesale && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-ink/85 px-2.5 py-1 text-[11px] font-semibold text-cream backdrop-blur">
            <Building2 size={12} /> عمده — حداقل {toFa(product.moq)} عدد
          </span>
        )}
      </Link>

      <button
        onClick={() => toggleWishlist(product.id)}
        aria-label={wished ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
        className={`absolute left-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full shadow-card transition active:scale-90 ${wished ? 'bg-mauve text-white' : 'bg-white text-cocoa hover:text-mauve'}`}
      >
        <Heart size={17} fill={wished ? 'currentColor' : 'none'} />
      </button>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2">
          <Link to={`/shop?brand=${encodeURIComponent(product.brand)}`} className="text-[12px] font-bold text-mauve hover:text-mauve-dark">
            {product.brand}
          </Link>
          <span className="text-[11px] text-taupe">{cat?.name}</span>
        </div>

        <Link to={`/product/${product.id}`} className="clamp-2 min-h-[44px] text-[14px] font-semibold leading-6 text-ink transition hover:text-mauve-dark">
          {product.name}
        </Link>

        <div className="mt-1.5 flex items-center gap-2 text-[12px] text-taupe">
          <Stars rating={product.rating} size={13} />
          <span className="font-semibold text-cocoa">{toFa(product.rating)}</span>
          <span>({toFa(product.reviews)} دیدگاه)</span>
          <span className="hidden sm:inline">• {toFa(product.sold)} فروش</span>
        </div>

        <div className="mt-1.5 flex items-center gap-1 text-[11px] text-taupe">
          <BadgeCheck size={13} className="text-emerald-700" />
          <span className="clamp-1">{product.seller}</span>
        </div>

        <div className="mt-auto pt-4">
          {out ? (
            <p className="mb-3 text-sm font-bold text-[#A23B3B]">فعلاً ناموجود است</p>
          ) : isWholesale ? (
            <div className="mb-3">
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-extrabold text-ink">{formatPrice(unit)}</span>
                <span className="text-[12px] text-taupe">تومان / عدد</span>
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-[12px]">
                <span className="text-taupe line-through">خرده: {formatPrice(retailUnit)}</span>
                <span className="font-bold text-emerald-700">صرفه‌جویی {formatPrice(retailUnit - unit)} تومان</span>
              </div>
            </div>
          ) : (
            <div className="mb-3">
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-extrabold text-ink">{formatPrice(unit)}</span>
                <span className="text-[12px] text-taupe">تومان</span>
              </div>
              {product.oldPrice && (
                <span className="text-[12px] text-taupe line-through">{formatPrice(product.oldPrice)} تومان</span>
              )}
              <span className="mt-0.5 block text-[11px] text-mauve-dark">قیمت عمده: {formatPrice(product.wholesalePrice)} تومان (حداقل {toFa(product.moq)} عدد)</span>
            </div>
          )}

          <button
            disabled={out}
            onClick={() => addToCart(product, 1, 0, { mode })}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-ink py-2.5 text-[13px] font-bold text-cream transition hover:bg-mauve-dark active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-sand disabled:text-taupe"
          >
            <ShoppingBag size={16} />
            {out ? 'ناموجود' : isWholesale ? `افزودن عمده (${toFa(product.moq)}+)` : 'افزودن به سبد'}
          </button>
        </div>
      </div>
    </article>
  )
}
