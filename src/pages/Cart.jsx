import { Link } from 'react-router-dom'
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft, Building2, TriangleAlert, Truck, ShieldCheck, Eraser } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { SafeImg, EmptyState } from '../components/ui'
import { formatPrice, toFa } from '../utils/format'

export function shippingFor(subtotal) {
  return subtotal >= 500000 ? 0 : 59000
}

export default function Cart() {
  const { cartDetailed, cartSubtotal, retailSavings, updateQty, removeFromCart, clearCart, mode, pushToast } = useStore()
  const isW = mode === 'wholesale'
  const shipping = shippingFor(cartSubtotal)
  const issues = isW ? cartDetailed.filter((i) => i.qty < (i.product.moq || 1)) : []

  if (cartDetailed.length === 0) {
    return (
      <div className="container-x pt-10">
        <h1 className="mb-6 text-2xl font-black text-ink">سبد خرید شما</h1>
        <EmptyState icon={ShoppingBag} title="سبد خرید خالی است" desc="هنوز محصولی اضافه نکرده‌اید. از فروشگاه بیوتی شروع کنید؛ در حالت عمده، حداقل سفارش هر کالا به‌صورت خودکار اعمال می‌شود.">
          <Link to="/shop" className="btn-primary">مشاهده محصولات <ArrowLeft size={16} /></Link>
          <Link to="/shop?deal=wholesale" className="btn-outline"><Building2 size={16} className="text-mauve" /> پیشنهادهای عمده</Link>
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="container-x pt-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-ink sm:text-3xl">سبد خرید {isW ? 'عمده (B2B)' : '(B2C)'}</h1>
          <p className="mt-1 text-sm text-taupe">{toFa(cartDetailed.length)} قلم کالا • {toFa(cartDetailed.reduce((s, i) => s + i.qty, 0))} عدد در مجموع</p>
        </div>
        <button onClick={() => { clearCart(); pushToast('سبد خرید خالی شد', 'info') }} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A23B3B] hover:underline"><Eraser size={16} /> خالی کردن سبد</button>
      </div>

      {isW && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-mauve/35 bg-mauve-pale/70 px-4 py-3 text-[13.5px] leading-6 text-mauve-dark">
          <Building2 size={19} className="mt-0.5 shrink-0" />
          <p>در حالت <b>عمده</b>، تعداد هر کالا باید حداقل برابر «حداقل سفارش» آن باشد. می‌توانید تعداد را با دکمه‌های + و − تغییر دهید؛ مقادیر کمتر از حداقل به‌صورت خودکار اصلاح می‌شوند.</p>
        </div>
      )}
      {issues.length > 0 && (
        <div className="mb-5 space-y-2 rounded-2xl border border-[#A23B3B]/35 bg-[#A23B3B]/8 px-4 py-3 text-[13.5px] text-[#8c2f2f]">
          <p className="flex items-center gap-2 font-bold"><TriangleAlert size={17} /> برای ادامه تسویه، حداقل سفارش این کالاها تکمیل نشده است:</p>
          {issues.map((i) => (
            <p key={i.key} className="flex flex-wrap items-center gap-2 pr-6">
              <span className="clamp-1 max-w-[260px]">{i.product.name}</span>
              <span>— فعلی: {toFa(i.qty)} عدد، حداقل: {toFa(i.product.moq)} عدد</span>
              <button onClick={() => updateQty(i.key, i.product.moq, { mode })} className="rounded-full bg-[#A23B3B] px-3 py-1 text-[12px] font-bold text-white">اصلاح به حداقل سفارش</button>
            </p>
          ))}
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_370px]">
        <div className="space-y-3">
          {cartDetailed.map((i) => {
            const p = i.product
            const min = isW ? p.moq : 1
            return (
              <article key={i.key} className="flex gap-3.5 rounded-3xl border border-line bg-white p-3.5 shadow-card sm:p-4">
                <Link to={`/product/${p.id}`} className="shrink-0 overflow-hidden rounded-2xl">
                  <SafeImg src={p.images[0]} alt={p.name} className="h-24 w-24 object-cover sm:h-28 sm:w-28" />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11.5px] font-bold text-mauve">{p.brand}</p>
                      <Link to={`/product/${p.id}`} className="clamp-2 text-[14px] font-bold leading-6 text-ink hover:text-mauve-dark">{p.name}</Link>
                      <p className="mt-0.5 text-[12px] text-taupe">{i.variant} • {p.seller}</p>
                    </div>
                    <button onClick={() => removeFromCart(i.key)} className="rounded-full p-2 text-taupe transition hover:bg-[#A23B3B]/10 hover:text-[#A23B3B]" aria-label="حذف کالا"><Trash2 size={17} /></button>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <div className="inline-flex items-center rounded-full border border-line bg-cream">
                      <button onClick={() => updateQty(i.key, i.qty + 1, { mode })} className="p-2 text-cocoa hover:text-mauve-dark" aria-label="افزایش"><Plus size={16} /></button>
                      <span className="min-w-10 text-center text-sm font-extrabold">{toFa(i.qty)}</span>
                      <button onClick={() => updateQty(i.key, i.qty - 1, { mode })} className="p-2 text-cocoa hover:text-mauve-dark" aria-label="کاهش"><Minus size={16} /></button>
                    </div>
                    <span className="text-[12px] text-taupe">هر عدد: <b className="text-ink">{formatPrice(i.unitPrice)} تومان</b></span>
                    {isW && <span className="rounded-full bg-mauve-pale px-2 py-0.5 text-[11px] font-bold text-mauve-dark">عمده — حداقل {toFa(p.moq)} عدد</span>}
                    <span className="mr-auto text-left">
                      <span className="block text-[16px] font-black text-ink">{formatPrice(i.unitPrice * i.qty)} <span className="text-[11px] font-medium text-taupe">تومان</span></span>
                      {isW && i.qty < p.moq && <span className="text-[11px] font-bold text-[#A23B3B]">کمتر از حداقل سفارش</span>}
                    </span>
                  </div>
                </div>
              </article>
            )
          })}

          <Link to="/shop" className="inline-flex items-center gap-1.5 pt-1 text-sm font-bold text-mauve-dark hover:underline"><ArrowLeft size={15} className="rotate-180" /> ادامه خرید از فروشگاه</Link>
        </div>

        {/* Summary */}
        <aside className="sticky top-40 rounded-3xl border border-line bg-white p-5 shadow-card">
          <h2 className="mb-4 font-extrabold text-ink">خلاصه سبد خرید</h2>
          <dl className="space-y-3 text-[13.5px]">
            <div className="flex justify-between"><dt className="text-taupe">جمع کالاها ({toFa(cartDetailed.reduce((s, i) => s + i.qty, 0))} عدد)</dt><dd className="font-semibold">{formatPrice(cartSubtotal)} تومان</dd></div>
            {isW && retailSavings > 0 && (
              <div className="flex justify-between text-emerald-700"><dt>صرفه‌جویی عمده نسبت به خرده</dt><dd className="font-bold">− {formatPrice(retailSavings)} تومان</dd></div>
            )}
            {!isW && cartDetailed.some((i) => i.product.oldPrice) && (
              <div className="flex justify-between text-emerald-700"><dt>سود شما از تخفیف‌ها</dt><dd className="font-bold">− {formatPrice(cartDetailed.reduce((s, i) => s + Math.max(0, (i.product.oldPrice || i.product.price) * (i.variantIdx > 0 ? 1 : 1) - i.unitPrice) * i.qty, 0))} تومان</dd></div>
            )}
            <div className="flex justify-between">
              <dt className="text-taupe">هزینه ارسال</dt>
              <dd className="font-semibold">{shipping === 0 ? <span className="text-emerald-700">رایگان</span> : `${formatPrice(shipping)} تومان`}</dd>
            </div>
            {shipping > 0 && <p className="rounded-xl bg-sand px-3 py-2 text-[12px] leading-5 text-cocoa">برای ارسال رایگان، {formatPrice(500000 - cartSubtotal)} تومان دیگر به سبد اضافه کنید.</p>}
            <div className="flex justify-between border-t border-line pt-3 text-[15px]"><dt className="font-bold text-ink">قابل پرداخت</dt><dd className="font-black text-ink">{formatPrice(cartSubtotal + shipping)} تومان</dd></div>
          </dl>
          <Link to={issues.length ? '#' : '/checkout'} onClick={(e) => { if (issues.length) { e.preventDefault(); pushToast('ابتدا حداقل سفارش کالاهای عمده را تکمیل کنید', 'error') } }} className={`btn-primary mt-5 w-full !py-3.5 ${issues.length ? 'opacity-50 pointer-events-none' : ''}`}>
            ادامه و تسویه حساب <ArrowLeft size={16} />
          </Link>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11.5px] text-taupe"><ShieldCheck size={13} className="text-emerald-700" /> پرداخت امن • امکان پرداخت در محل برای سفارش‌های تکی</p>
          <p className="mt-1.5 flex items-center justify-center gap-1.5 text-center text-[11.5px] text-taupe"><Truck size={13} /> ارسال سراسری ۲۴ تا ۷۲ ساعت کاری</p>
        </aside>
      </div>
    </div>
  )
}
