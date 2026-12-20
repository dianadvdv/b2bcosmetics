import { Link } from 'react-router-dom'
import { Phone, Mail, MapPin, Clock, ShieldCheck, Truck, RotateCcw, BadgeCheck } from 'lucide-react'
import { CATEGORIES } from '../data/products'

const cols = [
  {
    title: 'دسترسی سریع',
    links: [
      { to: '/shop', label: 'فروشگاه' },
      { to: '/shop?offer=1', label: 'تخفیف‌های امروز' },
      { to: '/shop?deal=wholesale', label: 'خرید عمده B2B' },
      { to: '/cart', label: 'سبد خرید' },
      { to: '/account', label: 'حساب کاربری' },
      { to: '/seller', label: 'داشبورد فروشندگان' },
    ],
  },
  {
    title: 'خدمات مشتریان',
    links: [
      { to: '/account?tab=orders', label: 'پیگیری سفارش‌ها' },
      { to: '/account?tab=addresses', label: 'آدرس‌های من' },
      { to: '/register', label: 'ثبت‌نام کسب‌وکار' },
      { to: '/login', label: 'ورود به بیوتی' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-ink text-cream">
      <div className="container-x py-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cream font-latin text-2xl text-ink">B</span>
              <span>
                <span className="block font-latin text-2xl tracking-[0.18em]">BEAUTÉ</span>
                <span className="block text-[11px] text-cream/60">بازار تخصصی زیبایی — خرد و عمده</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-7 text-cream/70">
              بیوتی بازار آنلاین چندفروشنده‌ای محصولات زیبایی و مراقبت شخصی است؛ از خرید تکی برای مصرف روزانه تا تأمین عمده سالن‌های زیبایی، فروشگاه‌ها و آرایشگران حرفه‌ای در سراسر ایران — با ضمانت اصالت کالا.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {[
                { icon: ShieldCheck, label: 'ضمانت اصالت کالا' },
                { icon: Truck, label: 'ارسال سریع سراسری' },
                { icon: RotateCcw, label: '۷ روز بازگشت' },
              ].map((b) => (
                <span key={b.label} className="inline-flex items-center gap-1.5 rounded-full border border-cream/20 px-3 py-1.5 text-[12px] text-cream/85">
                  <b.icon size={14} className="text-mauve-soft" /> {b.label}
                </span>
              ))}
            </div>
          </div>

          {cols.map((c) => (
            <div key={c.title}>
              <h3 className="mb-4 text-sm font-bold tracking-wide">{c.title}</h3>
              <ul className="space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.label}><Link to={l.to} className="text-sm text-cream/70 transition hover:text-cream">{l.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h3 className="mb-4 text-sm font-bold tracking-wide">دسته‌بندی‌های محبوب</h3>
            <ul className="space-y-2.5">
              {CATEGORIES.map((c) => (
                <li key={c.slug}><Link to={`/category/${c.slug}`} className="text-sm text-cream/70 transition hover:text-cream">{c.name}</Link></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 grid gap-6 rounded-3xl border border-cream/15 bg-white/5 px-6 py-5 sm:grid-cols-2 lg:grid-cols-4">
          <p className="flex items-start gap-2.5 text-sm text-cream/80"><Phone size={17} className="mt-0.5 shrink-0 text-mauve-soft" /><span>تلفن پشتیبانی فروش و عمده<br /><b className="text-cream" dir="ltr">۰۲۱ - ۹۱۰۰ ۹۱۰۰</b></span></p>
          <p className="flex items-start gap-2.5 text-sm text-cream/80"><Mail size={17} className="mt-0.5 shrink-0 text-mauve-soft" /><span>ایمیل<br /><b className="text-cream">support@beaute.ir</b></span></p>
          <p className="flex items-start gap-2.5 text-sm text-cream/80"><MapPin size={17} className="mt-0.5 shrink-0 text-mauve-soft" /><span>دفتر مرکزی<br />تهران، خیابان ولیعصر، برج بیوتی، طبقه ۸</span></p>
          <p className="flex items-start gap-2.5 text-sm text-cream/80"><Clock size={17} className="mt-0.5 shrink-0 text-mauve-soft" /><span>ساعات پاسخ‌گویی<br />شنبه تا پنجشنبه، ۹ صبح تا ۱۸ عصر</span></p>
        </div>
      </div>

      <div className="border-t border-cream/15">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-4 text-[12px] text-cream/55">
          <p>© ۱۴۰۴ بیوتی (BEAUTÉ) — تمامی حقوق محفوظ است. نسخه نمایشی فرانت‌اند با داده‌های نمونه.</p>
          <p className="inline-flex items-center gap-1.5"><BadgeCheck size={14} className="text-mauve-soft" /> نماد اعتماد الکترونیکی • درگاه پرداخت امن • SSL</p>
        </div>
      </div>
    </footer>
  )
}
