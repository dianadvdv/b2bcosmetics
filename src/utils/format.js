export const toFa = (n) =>
  String(n ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)])

export const formatPrice = (n) =>
  new Intl.NumberFormat('fa-IR').format(Math.round(Number(n) || 0))

export const formatToman = (n) => `${formatPrice(n)} تومان`

export const discountPct = (p) =>
  p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0

export const dateTodayFa = () =>
  new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())

export const clampQty = (v, min = 1, max = 999) => {
  const n = parseInt(v, 10)
  if (Number.isNaN(n)) return min
  return Math.min(max, Math.max(min, n))
}
