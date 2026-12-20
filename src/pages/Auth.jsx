import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  User, Building2, Store, Eye, EyeOff, ShieldCheck, Truck, BadgePercent, LogOut, ArrowLeft,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { IMAGES } from '../data/products'
import { SafeImg } from '../components/ui'

const normDigits = (s) => String(s || '').replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))

function AuthShell({ title, sub, children }) {
  return (
    <div className="container-x pt-8 lg:pt-12">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-line bg-white shadow-lift lg:grid-cols-[1fr_420px]">
        <div className="p-6 sm:p-9">{children}</div>
        <aside className="relative hidden lg:block">
          <SafeImg src={IMAGES.beautyPortrait} alt="بیوتی" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/88 via-ink/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-7 text-cream">
            <p className="font-latin text-lg tracking-[0.25em]">BEAUTÉ</p>
            <h2 className="mt-2 text-xl font-extrabold leading-8">{title}</h2>
            <p className="mt-1.5 text-[13px] leading-6 text-cream/80">{sub}</p>
            <ul className="mt-5 space-y-2.5 text-[13px]">
              {[
                { icon: ShieldCheck, t: 'ضمانت اصالت همه کالاها' },
                { icon: BadgePercent, t: 'قیمت عمده ویژه کسب‌وکارها' },
                { icon: Truck, t: 'ارسال سریع به سراسر کشور' },
              ].map((x) => <li key={x.t} className="flex items-center gap-2"><x.icon size={16} className="text-mauve-soft" />{x.t}</li>)}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}

function PasswordInput({ id, label, value, onChange, placeholder, error }) {
  const [show, setShow] = useState(false)
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        <input id={id} type={show ? 'text' : 'password'} className="input !pl-11" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete={id.includes('reg') ? 'new-password' : 'current-password'} />
        <button type="button" onClick={() => setShow((v) => !v)} className="absolute left-3 top-1/2 -translate-y-1/2 text-taupe hover:text-ink" aria-label={show ? 'پنهان کردن رمز' : 'نمایش رمز'}>
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {error && <p className="mt-1 text-[12px] font-semibold text-[#A23B3B]">{error}</p>}
    </div>
  )
}

function AlreadyIn({ onLogout }) {
  const { user } = useStore()
  return (
    <AuthShell title="خوش آمدید به بیوتی" sub="بازار تخصصی زیبایی و مراقبت شخصی">
      <div className="py-8 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-mauve-pale text-xl font-black text-mauve-dark">{user.name?.[0]}</span>
        <h1 className="mt-4 text-xl font-extrabold text-ink">سلام {user.name} عزیز</h1>
        <p className="mt-2 text-sm text-taupe">شما با حساب {user.type === 'business' ? 'کسب‌وکار' : user.type === 'seller' ? 'فروشنده' : 'شخصی'} وارد شده‌اید.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to={user.type === 'seller' ? '/seller' : '/account'} className="btn-primary">ورود به داشبورد من <ArrowLeft size={16} /></Link>
          <button onClick={onLogout} className="btn-outline"><LogOut size={16} /> خروج و ورود با حساب دیگر</button>
        </div>
      </div>
    </AuthShell>
  )
}

export function LoginPage() {
  const navigate = useNavigate()
  const [sp] = useSearchParams()
  const { user, login, logout } = useStore()
  const [idVal, setIdVal] = useState('')
  const [pass, setPass] = useState('')
  const [errors, setErrors] = useState({})

  if (user) return <AlreadyIn onLogout={logout} />

  const goAfter = (u) => navigate(u.type === 'seller' ? '/seller' : (sp.get('next') || '/account'))

  const demo = (type) => {
    const presets = {
      individual: { name: 'مریم رضایی', email: 'maryam@example.com', phone: '۰۹۱۲۳۴۵۶۷۸۹', type: 'individual' },
      business: { name: 'خانم نادری', email: 'salon@ava-beauty.ir', phone: '۰۹۱۲۸۷۶۵۴۳۲', type: 'business', businessName: 'سالن زیبایی آوا', businessKind: 'سالن زیبایی', city: 'تهران' },
      seller: { name: 'مدیر گالری بیوتی‌پرو', email: 'seller@beaute-market.ir', phone: '۰۲۱۹۱۰۰۹۱۰۰', type: 'seller', businessName: 'گالری بیوتی‌پرو تهران' },
    }
    const u = presets[type]
    login(u); goAfter(u)
  }

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    const v = idVal.trim()
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
    const isPhone = /^09\d{9}$/.test(normDigits(v))
    if (!isEmail && !isPhone) errs.id = 'ایمیل یا شماره موبایل معتبر وارد کنید'
    if (pass.length < 6) errs.pass = 'رمز عبور حداقل ۶ کاراکتر است'
    setErrors(errs)
    if (Object.keys(errs).length) return
    const u = {
      name: isEmail ? v.split('@')[0].replace(/[._-]/g, ' ') : 'مشتری بیوتی',
      email: isEmail ? v : '', phone: isPhone ? normDigits(v) : '', type: 'individual',
    }
    login(u); goAfter(u)
  }

  return (
    <AuthShell title="دوباره خوش آمدید" sub="سفارش‌هایتان، علاقه‌مندی‌ها و قیمت‌های عمده کسب‌وکارتان اینجاست.">
      <p className="text-[12px] font-bold tracking-wider text-mauve">LOGIN</p>
      <h1 className="mt-1.5 text-2xl font-black text-ink">ورود به بیوتی</h1>
      <p className="mt-1.5 text-sm text-taupe">حساب ندارید؟ <Link to="/register" className="font-bold text-mauve-dark hover:underline">ثبت‌نام کنید</Link> — کمتر از یک دقیقه طول می‌کشد.</p>

      <form onSubmit={submit} className="mt-7 space-y-4">
        <div>
          <label className="label" htmlFor="login-id">ایمیل یا شماره موبایل *</label>
          <input id="login-id" className="input" value={idVal} onChange={(e) => { setIdVal(e.target.value); setErrors((x) => ({ ...x, id: '' })) }} placeholder="name@email.com یا ۰۹۱۲…" />
          {errors.id && <p className="mt-1 text-[12px] font-semibold text-[#A23B3B]">{errors.id}</p>}
        </div>
        <PasswordInput id="login-pass" label="رمز عبور *" value={pass} onChange={(v) => { setPass(v); setErrors((x) => ({ ...x, pass: '' })) }} placeholder="رمز عبور شما" error={errors.pass} />
        <button className="btn-primary w-full !py-3.5">ورود به حساب</button>
        <p className="text-center text-[12px] text-taupe">رمز عبورتان را فراموش کرده‌اید؟ با ورود دمو در پایین می‌توانید فوراً وارد شوید.</p>
      </form>

      <div className="mt-7 border-t border-line pt-6">
        <p className="mb-3 text-center text-[12.5px] font-bold text-cocoa">ورود سریع دمو — بدون نیاز به ثبت‌نام</p>
        <div className="grid gap-2.5 sm:grid-cols-3">
          <button onClick={() => demo('individual')} className="rounded-2xl border border-line bg-cream px-3 py-3.5 text-[13px] font-bold text-ink transition hover:border-mauve hover:bg-mauve-pale/50">
            <User size={19} className="mx-auto mb-1.5 text-mauve" /> مشتری شخصی
          </button>
          <button onClick={() => demo('business')} className="rounded-2xl border border-line bg-cream px-3 py-3.5 text-[13px] font-bold text-ink transition hover:border-mauve hover:bg-mauve-pale/50">
            <Building2 size={19} className="mx-auto mb-1.5 text-mauve" /> کسب‌وکار / سالن
          </button>
          <button onClick={() => demo('seller')} className="rounded-2xl border border-ink bg-ink px-3 py-3.5 text-[13px] font-bold text-cream transition hover:bg-mauve-dark">
            <Store size={19} className="mx-auto mb-1.5 text-mauve-soft" /> فروشنده (Seller)
          </button>
        </div>
        <p className="mt-4 text-center text-[12px] leading-5 text-taupe">با ورود دمو، داده‌های نمونه در مرورگر شما ذخیره می‌شود و از داشبوردها قابل مدیریت است.</p>
      </div>
    </AuthShell>
  )
}

export function RegisterPage() {
  const navigate = useNavigate()
  const { user, register, logout } = useStore()
  const [type, setType] = useState('individual')
  const [form, setForm] = useState({ name: '', email: '', phone: '', pass: '', businessName: '', kind: 'سالن زیبایی و آرایشگاه', city: 'تهران', eco: '' })
  const [agree, setAgree] = useState(false)
  const [errors, setErrors] = useState({})

  if (user) return <AlreadyIn onLogout={logout} />
  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: '' })) }

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    if (form.name.trim().length < 3) errs.name = 'نام کامل را وارد کنید'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'ایمیل معتبر وارد کنید'
    if (!/^09\d{9}$/.test(normDigits(form.phone))) errs.phone = 'شماره موبایل ۱۱ رقمی با ۰۹ شروع شود'
    if (form.pass.length < 6) errs.pass = 'رمز عبور حداقل ۶ کاراکتر باشد'
    if (type === 'business' && form.businessName.trim().length < 3) errs.businessName = 'نام فروشگاه / سالن الزامی است'
    if (!agree) errs.agree = 'برای ادامه باید قوانین بیوتی را بپذیرید'
    setErrors(errs)
    if (Object.keys(errs).length) return
    register({
      name: form.name.trim(), email: form.email.trim(), phone: normDigits(form.phone), type,
      businessName: type === 'business' ? form.businessName.trim() : '',
      businessKind: type === 'business' ? form.kind : '', city: type === 'business' ? form.city : '', eco: form.eco.trim(),
    })
    navigate('/account')
  }

  return (
    <AuthShell title="حساب بیوتی بسازید" sub="خرید تکی برای مصرف روزانه، یا خرید عمده با قیمت ویژه کسب‌وکار شما.">
      <p className="text-[12px] font-bold tracking-wider text-mauve">CREATE ACCOUNT</p>
      <h1 className="mt-1.5 text-2xl font-black text-ink">ثبت‌نام در بیوتی</h1>
      <p className="mt-1.5 text-sm text-taupe">حساب دارید؟ <Link to="/login" className="font-bold text-mauve-dark hover:underline">وارد شوید</Link></p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <span className="label">نوع حساب *</span>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <button type="button" onClick={() => setType('individual')} className={`rounded-2xl border p-4 text-right transition ${type === 'individual' ? 'border-ink bg-sand ring-1 ring-ink' : 'border-line bg-white hover:border-mauve'}`}>
              <User size={22} className="text-mauve-dark" />
              <b className="mt-2 block text-[14.5px] text-ink">شخصی (B2C)</b>
              <span className="mt-0.5 block text-[12px] leading-5 text-taupe">خرید محصولات برای مصرف شخصی با قیمت خرده‌فروشی</span>
            </button>
            <button type="button" onClick={() => setType('business')} className={`relative rounded-2xl border p-4 text-right transition ${type === 'business' ? 'border-mauve-dark bg-mauve-pale/70 ring-1 ring-mauve-dark' : 'border-line bg-white hover:border-mauve'}`}>
              <span className="absolute left-3 top-3 rounded-full bg-mauve px-2 py-0.5 text-[10px] font-bold text-white">تا ۳۵٪ ارزان‌تر</span>
              <Building2 size={22} className="text-mauve-dark" />
              <b className="mt-2 block text-[14.5px] text-ink">کسب‌وکار (B2B)</b>
              <span className="mt-0.5 block text-[12px] leading-5 text-taupe">سالن، فروشگاه و آرایشگر — قیمت عمده و فاکتور رسمی</span>
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="reg-name">نام و نام خانوادگی *</label>
            <input id="reg-name" className="input" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="مثلاً سارا محمدی" />
            {errors.name && <p className="mt-1 text-[12px] font-semibold text-[#A23B3B]">{errors.name}</p>}
          </div>
          <div>
            <label className="label" htmlFor="reg-phone">شماره موبایل *</label>
            <input id="reg-phone" className="input" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="۰۹۱۲ ۳۴۵ ۶۷۸۹" />
            {errors.phone && <p className="mt-1 text-[12px] font-semibold text-[#A23B3B]">{errors.phone}</p>}
          </div>
        </div>

        <div>
          <label className="label" htmlFor="reg-email">ایمیل *</label>
          <input id="reg-email" className="input" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="name@email.com" dir="ltr" style={{ textAlign: 'right' }} />
          {errors.email && <p className="mt-1 text-[12px] font-semibold text-[#A23B3B]">{errors.email}</p>}
        </div>
        <PasswordInput id="reg-pass" label="رمز عبور *" value={form.pass} onChange={(v) => set('pass', v)} placeholder="حداقل ۶ کاراکتر" error={errors.pass} />

        {type === 'business' && (
          <div className="anim-fade-up space-y-4 rounded-2xl border border-mauve/30 bg-mauve-pale/50 p-4">
            <p className="flex items-center gap-2 text-sm font-extrabold text-mauve-dark"><Building2 size={17} /> اطلاعات کسب‌وکار</p>
            <div>
              <label className="label" htmlFor="reg-biz">نام فروشگاه / سالن *</label>
              <input id="reg-biz" className="input !bg-white" value={form.businessName} onChange={(e) => set('businessName', e.target.value)} placeholder="مثلاً سالن زیبایی آوا" />
              {errors.businessName && <p className="mt-1 text-[12px] font-semibold text-[#A23B3B]">{errors.businessName}</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="reg-kind">نوع فعالیت</label>
                <select id="reg-kind" className="input cursor-pointer !bg-white" value={form.kind} onChange={(e) => set('kind', e.target.value)}>
                  {['سالن زیبایی و آرایشگاه', 'فروشگاه آرایشی و بهداشتی', 'آرایشگر مستقل / میکاپ‌آرتیست', 'آموزشگاه آرایشگری', 'پخش‌کننده و عمده‌فروش', 'سایر کسب‌وکارها'].map((k) => <option key={k}>{k}</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="reg-city">شهر محل فعالیت</label>
                <select id="reg-city" className="input cursor-pointer !bg-white" value={form.city} onChange={(e) => set('city', e.target.value)}>
                  {['تهران', 'کرج', 'اصفهان', 'شیراز', 'مشهد', 'تبریز', 'اهواز', 'قم', 'یزد', 'سایر'].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label" htmlFor="reg-eco">شناسه ملی / کد اقتصادی (اختیاری — برای فاکتور رسمی)</label>
              <input id="reg-eco" className="input !bg-white" value={form.eco} onChange={(e) => set('eco', e.target.value)} placeholder="مثلاً ۱۰۳۲۰۵… " dir="ltr" style={{ textAlign: 'right' }} />
            </div>
          </div>
        )}

        <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-6 text-cocoa">
          <input type="checkbox" checked={agree} onChange={(e) => { setAgree(e.target.checked); setErrors((x) => ({ ...x, agree: '' })) }} className="mt-1 h-4 w-4 rounded" />
          <span>قوانین استفاده از بیوتی و شرایط خرید {type === 'business' ? 'عمده و صدور فاکتور رسمی' : ''} را می‌پذیرم.</span>
        </label>
        {errors.agree && <p className="text-[12px] font-semibold text-[#A23B3B]">{errors.agree}</p>}

        <button className="btn-primary w-full !py-3.5">{type === 'business' ? 'ساخت حساب کسب‌وکار و فعال‌سازی قیمت عمده' : 'ساخت حساب شخصی'}</button>
      </form>
    </AuthShell>
  )
}
