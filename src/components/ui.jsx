import { useState } from 'react'
import { Star, StarHalf } from 'lucide-react'
import { FALLBACK_IMG } from '../data/products'
import { toFa } from '../utils/format'

export const LOCAL_PLACEHOLDER = '/beaute-placeholder.svg'

export function SafeImg({ src, alt = '', className = '' }) {
  const [stage, setStage] = useState(0)
  const effective = stage === 0 ? (src || FALLBACK_IMG) : stage === 1 ? FALLBACK_IMG : LOCAL_PLACEHOLDER
  return (
    <img
      src={effective}
      alt={alt}
      loading="lazy"
      className={className}
      onError={() => setStage((s) => Math.min(2, s + 1))}
    />
  )
}

export function Stars({ rating = 5, size = 14, className = '' }) {
  const full = Math.floor(rating)
  const half = rating - full >= 0.4
  return (
    <span className={`inline-flex items-center gap-0.5 text-gold ${className}`} aria-label={`امتیاز ${rating} از ۵`}>
      {Array.from({ length: 5 }, (_, i) => {
        if (i < full) return <Star key={i} size={size} fill="currentColor" strokeWidth={0} />
        if (i === full && half) return <StarHalf key={i} size={size} fill="currentColor" strokeWidth={0} />
        return <Star key={i} size={size} className="text-line" fill="currentColor" strokeWidth={0} />
      })}
    </span>
  )
}

export function SectionHeading({ eyebrow, title, desc, action }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-mauve">{eyebrow}</p>}
        <h2 className="text-2xl font-extrabold text-ink sm:text-3xl">{title}</h2>
        {desc && <p className="mt-1.5 max-w-xl text-sm leading-6 text-taupe">{desc}</p>}
      </div>
      {action}
    </div>
  )
}

export function EmptyState({ icon: Icon, title, desc, children }) {
  return (
    <div className="anim-fade-up rounded-3xl border border-dashed border-line bg-white/70 px-6 py-14 text-center">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-sand text-mauve">
        <Icon size={28} />
      </div>
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      {desc && <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-taupe">{desc}</p>}
      {children && <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{children}</div>}
    </div>
  )
}

export const faNum = (v) => toFa(String(v ?? ''))
