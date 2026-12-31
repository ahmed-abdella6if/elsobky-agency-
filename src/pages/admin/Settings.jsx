import { useState } from 'react'
import { api } from '../../lib/api'
import { waLink, waNumber } from '../../lib/format'
import { useStore } from '../../lib/store'
import { WhatsApp } from '../../components/Icons'
import { attempt, Check, Field, formData } from './ui'

const latin = (v) => v.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
const phoneOf = (v) => latin(v).replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '')
const urlOf = (v) => { const u = v.trim(); return u && !/^https?:\/\//i.test(u) ? `https://${u}` : u }

export default function Settings() {
  const { data, reload } = useStore()
  const s = data.settings
  const [wa, setWa] = useState(s.whatsapp_number)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const number = waNumber(phoneOf(wa))
  const valid = /^\d{8,15}$/.test(number) && !number.startsWith('0')

  async function submit(e) {
    const f = formData(e)
    const row = { name: f.name.trim(), whatsapp_number: phoneOf(wa), phone: phoneOf(f.phone), email: f.email.trim(), instagram_url: urlOf(f.instagram_url), tiktok_url: urlOf(f.tiktok_url), facebook_url: urlOf(f.facebook_url), whatsapp_float: !!f.whatsapp_float }
    for (const k of ['announcement', 'message_intro', 'working_hours']) for (const l of ['ar', 'en']) row[`${k}_${l}`] = f[`${k}_${l}`].trim()
    if (!valid) return setErr('رقم الواتساب مش كامل. اكتبه زي 01204117848، أو بكود الدولة.')
    if (row.phone && !/^\+?\d{3,15}$/.test(row.phone)) return setErr('رقم التليفون مش صحيح.')
    for (const k of ['instagram_url', 'tiktok_url', 'facebook_url']) if (row[k] && !URL.canParse(row[k])) return setErr('فيه لينك مش مكتوب صح.')
    setErr(''); setBusy(true)
    if (await attempt(() => api.update('site_settings', 1, row), 'البيانات اتحفظت وظهرت على الموقع')) await reload()
    setBusy(false)
  }
  const two = (k, label, hint, max) => <><Field label={label} hint={hint}><input name={`${k}_ar`} className="input" maxLength={max} defaultValue={s[`${k}_ar`]} /></Field><Field label={`${label} (إنجليزي)`}><input name={`${k}_en`} className="input" dir="ltr" maxLength={max} defaultValue={s[`${k}_en`]} /></Field></>
  const url = (k, label) => <Field label={label}><input name={k} className="input" dir="ltr" inputMode="url" placeholder="https://" defaultValue={s[k]} /></Field>

  return <>
    <h1 className="text-3xl">بيانات التواصل</h1>
    <p className="mt-1 text-soft">أي تعديل هنا بيظهر على الموقع أول ما تحفظ.</p>
    <form onSubmit={submit} className="mt-5 grid gap-5">
      <section className="card grid gap-4 p-5 sm:grid-cols-2">
        <h2 className="text-xl sm:col-span-2">الواتساب والتليفون</h2>
        <div><Field label="رقم الواتساب" hint="كل الطلبات بتوصل عليه"><input className="input" dir="ltr" inputMode="tel" required value={wa} onChange={(e) => setWa(e.target.value)} /></Field>
          {valid && <a className="link mt-1 inline-flex min-h-11 items-center gap-2 font-medium" target="_blank" rel="noopener" href={waLink(number, 'تجربة من لوحة التحكم')}><WhatsApp />جرّب الرقم +{number}</a>}</div>
        <Field label="رقم التليفون للمكالمات"><input name="phone" className="input" dir="ltr" inputMode="tel" defaultValue={s.phone} /></Field>
        <div className="sm:col-span-2"><Check name="whatsapp_float" label="اعرض زرار الواتساب العائم على الموقع" defaultChecked={s.whatsapp_float} /></div>
        {two('message_intro', 'أول سطر في رسالة الطلب', '', 300)}
      </section>
      <section className="card grid gap-4 p-5 sm:grid-cols-2">
        <h2 className="text-xl sm:col-span-2">حسابات السوشيال ميديا</h2>
        {url('instagram_url', 'إنستجرام')}{url('tiktok_url', 'تيك توك')}{url('facebook_url', 'فيسبوك')}
        <Field label="الإيميل (اختياري)"><input name="email" type="email" className="input" dir="ltr" defaultValue={s.email} /></Field>
        <p className="hint sm:col-span-2">أي لينك تسيبه فاضي مش بيظهر على الموقع.</p>
      </section>
      <section className="card grid gap-4 p-5 sm:grid-cols-2">
        <h2 className="text-xl sm:col-span-2">الموقع</h2>
        <Field label="اسم الإيجنسي" className="sm:col-span-2"><input name="name" className="input" dir="ltr" required maxLength={60} defaultValue={s.name} /></Field>
        {two('announcement', 'شريط إعلان فوق الموقع', 'مثال: خصم 20% لحد الجمعة. فاضي = مخفي', 200)}
        {two('working_hours', 'مواعيد العمل', '', 120)}
      </section>
      {err && <p role="alert" className="err">{err}</p>}
      <button className="btn justify-self-start !px-10" disabled={busy}>{busy ? 'بيحفظ...' : 'احفظ'}</button>
    </form>
  </>
}
