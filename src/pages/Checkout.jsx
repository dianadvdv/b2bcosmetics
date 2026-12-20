import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2, MapPin, CreditCard, Banknote, Truck, Building2, TriangleAlert,
  ShoppingBag, ArrowLeft, FileText,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { SafeImg, EmptyState } from '../components/ui'
import { shippingFor } from './Cart'
import { formatPrice, toFa } from '../utils/format'

const normDigits = (s) => String(s || '').replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))

const SHIPPING = [
  { id: 'standard', label: 'پست پیشتاز', desc: 'تحویل ۲ تا ۳ روز کاری به سراسر کشور', cost: (s) => shippingFor(s) },
  { id: 'express', label: 'اکسپرس ویژه تهران و کرج', desc: 'تحویل همان روز تا ۲۴ ساعت', cost: () => 129000 },
  { id: 'freight', label: 'باربری عمده بین‌شهری', desc: 'مناسب سفارش‌های سنگین و حجیم کسب‌وکارها', cost: () => 199000 },
]
const PAYMENTS = [
  { id: 'gateway', label: 'درگاه بانکی آنلاین', desc: 'پرداخت امن با کارت بانکی — شبیه‌سازی نمایشی', icon: CreditCard },
  { id: 'cod', label: 'پرداخت در محل', desc: 'پرداخت نقدی یا با کارت هنگام تحویل سفارش', icon: Banknote },
  { id: 'credit', label: 'تسویه اعتباری کسب‌وکار', desc: 'ویژه مشتریان حقوقی با فاکتور رسمی بیوتی', icon: Building2 },
]

export default function Checkout() {
  const { cartDetailed, cartSubtotal, mode, user, placeOrder, addresses, pushToast } = useStore()
  const isW = mode === 'wholesale'
  const [placed, setPlaced] = useState(null)
  const [ship, setShip] = useState('standard')
  const [pay, setPay] = useState('gateway')
  const [invoice, setInvoice] = useState(false)
  const [form, setForm] = useState({
    name: user?.name && !user.name.includes('دمو') ? user.name : '',
    phone: '', city: 'تهران', address: addresses[0]?.address || '', postal: '', eco: '',
  })
  const [errors, setErrors] = useState({})

  const shipObj = SHIPPING.find((s) => s.id === ship)
  const shipCost = shipObj.cost(cartSubtotal)
  const total = cartSubtotal + shipCost
  const issues = useMemo(() => (isW ? cartDetailed.filter((i) => i.qty < (i.product.moq || 1)) : []), [cartDetailed, isW])

  if (placed) {
    return (
      <div className="container-x pt-10">
        <div className="anim-fade-up mx-auto max-w-2xl rounded-[2rem] border border-line bg-white p-8 text-center shadow-card sm:p-10">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-700/10 text-emerald-700"><CheckCircle2 size={40} /></span>
          <h1 className="mt-5 text-2xl font-black text-ink">سفارش شما ثبت شد</h1>
          <p className="mt-2 text-sm leading-7 text-taupe">ممنون از خرید شما از بیوتی. سفارش با وضعیت «پرداخت‌شده» ثبت شده و فروشنده پس از آماده‌سازی، آن را ارسال می‌کند.</p>
          <div className="mt-6 grid gap-3 rounded-2xl bg-sand/70 p-5 text-right text-sm sm:grid-cols-2">
            <p><span className="block text-[12px] text-taupe">شماره سفارش</span><b className="font-latin tracking-wider">{placed.id}</b></p>
            <p><span className="block text-[12px] text-taupe">مبلغ نهایی</span><b>{formatPrice(placed.total)} تومان</b></p>
            <p><span className="block text-[12px] text-taupe">تحویل‌گیرنده</span><b>{placed.customer}</b></p>
            <p><span className="block text-[12px] text-taupe">روش ارسال</span><b>{shipObj.label}</b></p>
            <p className="sm:col-span-2"><span className="block text-[12px] text-taupe">نشانی تحویل</span><b className="leading-6">{placed.address}</b></p>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/account?tab=orders" className="btn-primary">مشاهده سفارش‌ها <ArrowLeft size={16} /></Link>
            <Link to="/shop" className="btn-outline">ادامه خرید</Link>
          </div>
        </div>
      </div>
    )
  }

  if (cartDetailed.length === 0) {
    return (
      <div className="container-x pt-10">
        <h1 className="mb-6 text-2xl font-black text-ink">تسویه حساب</h1>
        <EmptyState icon={ShoppingBag} title="سبد خرید شما خالی است" desc="برای ثبت سفارش ابتدا محصولی به سبد اضافه کنید. در حالت عمده، حداقل سفارش هر کالا را فراموش نکنید.">
          <Link to="/shop" className="btn-primary">رفتن به فروشگاه</Link>
        </EmptyState>
      </div>
    )
  }

  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: '' })) }

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    if (form.name.trim().length < 3) errs.name = 'نام تحویل‌گیرنده را کامل وارد کنید'
    if (!/^09\d{9}$/.test(normDigits(form.phone))) errs.phone = 'شماره موبایل معتبر ۱۱ رقمی وارد کنید (مثل ۰۹۱۲…۲)'
    if (!form.city) errs.city = 'شهر مقصد را انتخاب کنید'
    if (form.address.trim().length < 12) errs.address = 'نشانی کامل شامل خیابان، پلاک و واحد را بنویسید'
    const postal = normDigits(form.postal)
    if (postal && !/^\d{10}$/.test(postal)) errs.postal = 'کدپستی ۱۰ رقمی وارد کنید یا خالی بگذارید'
    setErrors(errs)
    if (Object.keys(errs).length) { pushToast('لطفاً خطاهای فرم را اصلاح کنید', 'error'); return }
    if (issues.length) { pushToast('حداقل سفارش عمده تکمیل نشده است', 'error'); return }

    const order = placeOrder({
      customerName: form.name.trim(),
      phone: normDigits(form.phone),
      address: `${form.city}، ${form.address.trim()}${postal ? ` (کدپستی ${postal})` : ''}`,
      payment: PAYMENTS.find((p) => p.id === pay)?.label,
      total, itemCount: cartDetailed.reduce((s, i) => s + i.qty, 0),
      seller: [...new Set(cartDetailed.map((i) => i.product.seller))].join('، '),
      lines: cartDetailed.map((i) => ({ name: i.product.name, qty: i.qty, unit: i.unitPrice })),
    })
    setPlaced(order)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const Field = ({ label, error, children, hint }) => (
    <div>
      <label className="label">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-[11.5px] text-taupe">{hint}</p>}
      {error && <p className="mt-1 text-[12px] font-semibold text-[#A23B3B]">{error}</p>}
    </div>
  )

  return (
    <div className="container-x pt-8">
      <h1 className="text-2xl font-black text-ink sm:text-3xl">تسویه حساب</h1>
      <ol className="mt-4 flex flex-wrap gap-2 text-[12.5px] font-semibold">
        <li className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-cream"><CheckCircle2 size={14} /> سبد خرید</li>
        <li className="inline-flex items-center gap-1.5 rounded-full bg-mauve px-3.5 py-1.5 text-white">اطلاعات ارسال و پرداخت</li>
        <li className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3.5 py-1.5 text-taupe">ثبت سفارش</li>
      </ol>

      {issues.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-[#A23B3B]/35 bg-[#A23B3B]/8 px-4 py-3 text-[13.5px] text-[#8c2f2f]">
          <TriangleAlert size={18} className="shrink-0" />
          <span>برای {toFa(issues.length)} کالا حداقل سفارش عمده تکمیل نشده است.</span>
          <Link to="/cart" className="font-bold underline">اصلاح از سبد خرید</Link>
        </div>
      )}

      <form onSubmit={submit} className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_390px]">
        <div className="space-y-5">
          <section className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6">
            <h2 className="flex items-center gap-2 font-extrabold text-ink"><MapPin size={18} className="text-mauve" /> اطلاعات تحویل سفارش</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="نام و نام خانوادگی تحویل‌گیرنده *" error={errors.name}>
                <input className="input" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="مثلاً مریم رضایی" />
              </Field>
              <Field label="شماره موبایل *" error={errors.phone} hint="برای هماهنگی ارسال و پیامک سفارش">
                <input className="input" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="۰۹۱۲ ۳۴۵ ۶۷۸۹" dir="ltr" style={{ textAlign: 'right' }} />
              </Field>
              <Field label="استان / شهر مقصد *" error={errors.city}>
                <select className="input cursor-pointer" value={form.city} onChange={(e) => set('city', e.target.value)}>
                  {['تهران', 'کرج', 'اصفهان', 'شیراز', 'مشهد', 'تبریز', 'اهواز', 'قم', 'یزد', 'سایر شهرها'].map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="کد پستی (اختیاری)" error={errors.postal}>
                <input className="input" value={form.postal} onChange={(e) => set('postal', e.target.value)} placeholder="۱۰ رقم" dir="ltr" style={{ textAlign: 'right' }} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="نشانی کامل *" error={errors.address}>
                  <textarea rows={3} className="input resize-none" value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="خیابان، کوچه، پلاک، طبقه و واحد — نشانی ذخیره‌شده شما از قبل پر شده است" />
                </Field>
              </div>
            </div>
            {addresses.length > 0 && (
              <button type="button" onClick={() => { const a = addresses[0]; setForm((f) => ({ ...f, address: a.address, postal: '', name: a.receiver || f.name })); pushToast('نشانی ذخیره‌شده اعمال شد', 'info') }} className="mt-3 text-[12.5px] font-bold text-mauve-dark hover:underline">
                استفاده از نشانی ذخیره‌شده: {addresses[0].title} — {addresses[0].city}
              </button>
            )}
            {isW && (
              <div className="mt-5 grid gap-4 rounded-2xl bg-mauve-pale/60 p-4 sm:grid-cols-2">
                <Field label="شناسه ملی / کد اقتصادی کسب‌وکار (برای فاکتور رسمی)">
                  <input className="input !bg-white" value={form.eco} onChange={(e) => set('eco', e.target.value)} placeholder="اختیاری" dir="ltr" style={{ textAlign: 'right' }} />
                </Field>
                <label className="flex cursor-pointer items-center gap-2.5 self-end pb-1 text-[13px] font-semibold text-cocoa">
                  <input type="checkbox" checked={invoice} onChange={(e) => setInvoice(e.target.checked)} className="h-4.5 h-4 w-4 rounded" />
                  <FileText size={16} className="text-mauve" /> صدور فاکتور رسمی برای کسب‌وکار
                </label>
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6">
            <h2 className="flex items-center gap-2 font-extrabold text-ink"><Truck size={18} className="text-mauve" /> روش ارسال</h2>
            <div className="mt-4 space-y-2.5">
              {SHIPPING.map((s) => {
                const cost = s.cost(cartSubtotal)
                return (
                  <label key={s.id} className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3.5 transition has-[:checked]:border-mauve-dark has-[:checked]:bg-mauve-pale/50 ${ship === s.id ? 'border-mauve-dark bg-mauve-pale/50' : 'border-line hover:border-mauve'}`}>
                    <input type="radio" name="ship" checked={ship === s.id} onChange={() => setShip(s.id)} className="accent-[#7E5A6E]" />
                    <span className="flex-1">
                      <b className="block text-[14px] text-ink">{s.label}</b>
                      <span className="text-[12px] text-taupe">{s.desc}</span>
                    </span>
                    <b className={`text-[13px] ${cost === 0 ? 'text-emerald-700' : 'text-ink'}`}>{cost === 0 ? 'رایگان' : `${formatPrice(cost)} تومان`}</b>
                  </label>
                )
              })}
            </div>
          </section>

          <section className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6">
            <h2 className="flex items-center gap-2 font-extrabold text-ink"><CreditCard size={18} className="text-mauve" /> روش پرداخت (نمایشی — بدون پرداخت واقعی)</h2>
            <div className="mt-4 space-y-2.5">
              {PAYMENTS.map((p) => (
                <label key={p.id} className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3.5 transition ${pay === p.id ? 'border-mauve-dark bg-mauve-pale/50' : 'border-line hover:border-mauve'}`}>
                  <input type="radio" name="pay" checked={pay === p.id} onChange={() => setPay(p.id)} className="accent-[#7E5A6E]" />
                  <p.icon size={20} className="shrink-0 text-mauve-dark" />
                  <span className="flex-1">
                    <b className="block text-[14px] text-ink">{p.label}</b>
                    <span className="text-[12px] text-taupe">{p.desc}</span>
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-3 text-[12px] leading-5 text-taupe">این نسخه، فرانت‌اند نمایشی است؛ هیچ تراکنش واقعی انجام نمی‌شود و سفارش صرفاً در حافظه مرورگر شما ثبت می‌گردد.</p>
          </section>
        </div>

        {/* Summary */}
        <aside className="sticky top-40 rounded-3xl border border-line bg-white p-5 shadow-card">
          <h2 className="font-extrabold text-ink">خلاصه سفارش ({toFa(cartDetailed.reduce((s, i) => s + i.qty, 0))} عدد)</h2>
          <ul className="thin-scroll mt-4 max-h-72 space-y-3 overflow-y-auto pl-1">
            {cartDetailed.map((i) => (
              <li key={i.key} className="flex items-center gap-3">
                <span className="relative shrink-0">
                  <SafeImg src={i.product.images[0]} alt="" className="h-12 w-12 rounded-xl object-cover" />
                  <span className="absolute -left-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-bold text-cream">{toFa(i.qty)}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="clamp-1 block text-[12.5px] font-semibold text-ink">{i.product.name}</span>
                  <span className="text-[11px] text-taupe">{i.variant}</span>
                </span>
                <b className="text-[12.5px] text-ink">{formatPrice(i.unitPrice * i.qty)} ت</b>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2.5 border-t border-line pt-4 text-[13.5px]">
            <div className="flex justify-between"><dt className="text-taupe">جمع کالاها</dt><dd className="font-semibold">{formatPrice(cartSubtotal)} تومان</dd></div>
            <div className="flex justify-between"><dt className="text-taupe">ارسال — {shipObj.label}</dt><dd className="font-semibold">{shipCost === 0 ? <span className="text-emerald-700">رایگان</span> : `${formatPrice(shipCost)} تومان`}</dd></div>
            <div className="flex justify-between border-t border-line pt-3 text-[15px]"><dt className="font-bold text-ink">قابل پرداخت</dt><dd className="font-black text-ink">{formatPrice(total)} تومان</dd></div>
          </dl>
          <button type="submit" disabled={issues.length > 0} className="btn-primary mt-4 w-full !py-3.5 disabled:bg-sand disabled:text-taupe">
            ثبت سفارش و {pay === 'gateway' ? 'پرداخت نمایشی' : 'تأیید نهایی'}
          </button>
          <Link to="/cart" className="mt-2.5 block text-center text-[13px] font-semibold text-mauve-dark hover:underline">بازگشت و ویرایش سبد خرید</Link>
          <p className="mt-3 rounded-xl bg-sand px-3 py-2 text-center text-[11.5px] leading-5 text-cocoa">
            حالت خرید: <b>{isW ? 'عمده (B2B)' : 'تکی (B2C)'}</b>{invoice ? ' • فاکتور رسمی صادر می‌شود' : ''}
          </p>
        </aside>
      </form>
    </div>
  )
}
