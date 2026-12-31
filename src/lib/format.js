export const num = (v) => Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 })
export const price = (v, t) => {
  const n = Number(v)
  return `${n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })} ${t('جنيه', 'EGP')}`
}
// نفس تقريب قاعدة البيانات: قرشين
export const totalOf = (s, qty) => Math.round(Number(s.price) * qty / 10) / 100

export const refillText = (d, t) => d < 0 ? t('ضمان مدى الحياة', 'Lifetime refill') : d ? t(`ضمان ${d} ${d <= 10 && d > 2 ? 'أيام' : 'يوم'}`, `${d}-day refill`) : t('بدون ضمان', 'No refill')
export function timeText(m, t) {
  if (!m) return ''
  if (m < 60) return t(`${m} دقيقة`, `${m} min`)
  const h = Math.round(m / 60)
  if (h < 48) return t(h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : `${h} ${h <= 10 ? 'ساعات' : 'ساعة'}`, `${h}h`)
  const d = Math.round(h / 24)
  return t(d === 2 ? 'يومين' : `${d} ${d <= 10 ? 'أيام' : 'يوم'}`, `${d} days`)
}

/** أي رقم مصري أو دولي يتحول لصيغة wa.me */
export function waNumber(raw) {
  let d = String(raw || '').replace(/\D/g, '').replace(/^00/, '')
  if (/^01\d{9}$/.test(d)) d = '2' + d
  return d
}
export const waLink = (number, text) => `https://wa.me/${waNumber(number)}?text=${encodeURIComponent(text)}`
export const newRef = () => {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return 'S-' + Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => abc[b % abc.length]).join('')
}

/** بيرجع رسالة خطأ، أو نص فاضي لو الرابط سليم */
export function linkError(link, platform, t) {
  let u
  try { u = new URL(link) } catch { return t('اكتب الرابط كامل، ويبدأ بـ https://', 'Enter the full link, starting with https://') }
  const hosts = platform.link_hosts || []
  if (!/^https?:$/.test(u.protocol) || link.length > 500 || (hosts.length && !hosts.some((h) => u.hostname === h || u.hostname.endsWith('.' + h))))
    return t(`الرابط لازم يكون من ${platform.name_ar}`, `The link must be from ${platform.name_en || platform.name_ar}`)
  return ''
}
