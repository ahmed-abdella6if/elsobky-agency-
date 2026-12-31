import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Copy, Pencil, Percent, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { api, buildTree } from '../../lib/api'
import { useStore } from '../../lib/store'
import { PlatformIcon } from '../../components/Icons'
import { Facts } from '../../components/Picker'
import { attempt, Check, Chip, DeleteButton, Field, formData, lines, Sheet, Switch } from './ui'

export default function Services() {
  const { data, reload } = useStore()
  const tree = useMemo(() => buildTree(data, { all: true }), [data])
  const [p, setP] = useState('all')
  const [q, setQ] = useState('')
  const [edit, setEdit] = useState(null)
  const [bulk, setBulk] = useState(false)
  const text = q.trim().toLowerCase()
  const groups = tree.filter((x) => p === 'all' || x.id === p).flatMap((pl) => pl.types.map((ty) => ({ pl, ty, list: ty.services.filter((s) => !text || `${ty.name_ar} ${pl.name_ar} ${s.name_ar} ${s.name_en}`.toLowerCase().includes(text)) }))).filter((g) => g.list.length || !text)
  const save = async (id, patch, msg) => { const ok = await attempt(() => api.update('services', id, patch), msg); if (ok) await reload(); return ok }
  const add = (type_id) => setEdit({ type_id, sort_order: Math.max(0, ...data.services.filter((s) => s.type_id === type_id).map((s) => s.sort_order)) + 1 })

  return <>
    <div className="flex flex-wrap items-center gap-3">
      <h1 className="me-auto text-3xl">الخدمات والأسعار</h1>
      <button className="btn btn-line" onClick={() => setBulk(true)}><Percent className="size-4" />تغيير بنسبة</button>
      <button className="btn" disabled={!data.types.length} onClick={() => add((groups[0]?.ty || data.types[0]).id)}><Plus className="size-5" />خدمة جديدة</button>
    </div>
    <p className="mt-1 text-soft">غيّر السعر في الخانة ودوس Enter، وهيتحدث على الموقع على طول. السعر لكل 1000.</p>
    <div className="mt-5 no-bar -mx-1 flex gap-2 overflow-x-auto p-1"><Chip on={p === 'all'} onClick={() => setP('all')}>الكل</Chip>{tree.map((x) => <Chip key={x.id} on={p === x.id} onClick={() => setP(x.id)}>{x.name_ar}{!x.is_active && ' (مخفية)'}</Chip>)}</div>
    <input className="input mt-3" type="search" placeholder="دوّر على خدمة" aria-label="بحث في الخدمات" value={q} onChange={(e) => setQ(e.target.value)} />

    {!groups.length && <p className="card mt-5 px-5 py-12 text-center text-soft">{text ? 'مفيش خدمة بالاسم ده.' : <>المنصة دي لسه مفيهاش أقسام. <Link className="link" to="/admin/sections">ضيف قسم الأول</Link>، زي متابعين أو لايكات.</>}</p>}
    {groups.map(({ pl, ty, list }) => (
      <section key={ty.id} className="card mt-5 overflow-hidden">
        <div className="flex items-center gap-3 bg-brand-mist px-4 py-3"><PlatformIcon platform={pl} size="size-9 rounded-lg" icon="size-5" /><h2 className="flex-1 text-lg">{ty.name_ar} {pl.name_ar}{(!ty.is_active || !pl.is_active) && <span className="text-sm font-medium text-soft"> (القسم مخفي)</span>}</h2><button className="btn btn-line !min-h-11 !px-3" onClick={() => add(ty.id)}><Plus className="size-4" />ضيف هنا</button></div>
        {!list.length && <p className="px-4 py-6 text-soft">القسم فاضي، ومش هيظهر للعملاء لحد ما تضيف خدمة.</p>}
        <ul className="divide-y divide-line">
          {list.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
              <div className={`min-w-0 flex-1 basis-60 ${s.is_active ? '' : 'opacity-60'}`}><strong className="block leading-snug">{s.name_ar}{!s.is_active && ' (مخفية)'}</strong><Facts s={s} className="mt-1" /></div>
              <PriceBox key={`${s.id}-${s.price}`} s={s} onSave={(price) => save(s.id, { price, old_price: Number(s.old_price) > price ? s.old_price : null })} />
              <div className="flex items-center"><Switch on={s.is_active} label={`إظهار ${s.name_ar}`} onChange={(v) => save(s.id, { is_active: v }, v ? 'الخدمة ظهرت للعملاء' : 'الخدمة اتخفت')} /><button className="icon-btn" aria-label={`نسخة من ${s.name_ar}`} title="اعمل نسخة" onClick={() => { const { id, updated_at, ...copy } = s; setEdit({ ...copy, name_ar: `${s.name_ar} (نسخة)` }) }}><Copy className="size-5" /></button><button className="icon-btn" aria-label={`تعديل ${s.name_ar}`} title="تعديل" onClick={() => setEdit(s)}><Pencil className="size-5" /></button></div>
            </li>
          ))}
        </ul>
      </section>
    ))}
    {edit && <ServiceForm s={edit} tree={tree} onClose={() => setEdit(null)} />}
    {bulk && <BulkForm tree={tree} initial={p} onClose={() => setBulk(false)} />}
  </>
}

function PriceBox({ s, onSave }) {
  const [v, setV] = useState(String(Number(s.price)))
  const reset = () => setV(String(Number(s.price)))
  async function commit() {
    const n = Math.round(Number(v) * 100) / 100
    if (n === Number(s.price)) return reset()
    if (!(n > 0)) { toast.error('اكتب سعر أكبر من صفر'); return reset() }
    if (await onSave(n)) toast.success(`${s.name_ar}: السعر بقى ${n} جنيه`)
    else reset()
  }
  return <label className="flex items-center gap-2"><input className="input !w-28 text-center font-bold" type="number" inputMode="decimal" step="any" min="0.01" aria-label={`سعر ${s.name_ar}`} value={v} onChange={(e) => setV(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') reset() }} /><span className="text-soft">جنيه</span></label>
}

function ServiceForm({ s, tree, onClose }) {
  const { reload } = useStore()
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [refill, setRefill] = useState(s.refill_days < 0 ? 'life' : s.refill_days ? 'days' : 'none')
  const unit0 = !s.avg_minutes || s.avg_minutes % 60 ? 1 : s.avg_minutes % 1440 ? 60 : 1440
  async function submit(e) {
    const f = formData(e)
    const row = {
      type_id: Number(f.type_id), name_ar: f.name_ar.trim(), name_en: f.name_en.trim(), description_ar: f.description_ar.trim(), description_en: f.description_en.trim(),
      features_ar: lines(f.features_ar), features_en: lines(f.features_en), price: Math.round(Number(f.price) * 100) / 100, old_price: f.old_price ? Math.round(Number(f.old_price) * 100) / 100 : null,
      min_qty: Number(f.min_qty), max_qty: Number(f.max_qty), avg_minutes: f.avg ? Math.round(Number(f.avg) * Number(f.unit)) || null : null,
      refill_days: refill === 'life' ? -1 : refill === 'days' ? Number(f.days) : 0, speed: f.speed.trim(), sort_order: Number(f.sort_order) || 0,
      cancelable: !!f.cancelable, is_featured: !!f.is_featured, is_active: !!f.is_active,
    }
    if (!row.name_ar) return setErr('اكتب اسم الخدمة.')
    if (!(row.price > 0)) return setErr('السعر لازم يكون أكبر من صفر.')
    if (row.old_price !== null && row.old_price <= row.price) return setErr('السعر قبل الخصم لازم يكون أكبر من السعر الحالي.')
    if (row.max_qty < row.min_qty) return setErr('أقصى كمية لازم تكون أكبر من أقل كمية.')
    if (row.features_ar.length > 12 || row.features_en.length > 12) return setErr('أقصى عدد للمميزات 12.')
    setBusy(true)
    const ok = await attempt(() => (s.id ? api.update('services', s.id, row) : api.insert('services', row)), s.id ? 'التعديل اتحفظ' : 'الخدمة اتضافت')
    if (ok) await reload()
    setBusy(false)
    if (ok) onClose()
  }
  return (
    <Sheet title={s.id ? 'تعديل الخدمة' : 'خدمة جديدة'} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="القسم" className="sm:col-span-2"><select name="type_id" className="input" defaultValue={s.type_id}>{tree.filter((p) => p.types.length).map((p) => <optgroup key={p.id} label={p.name_ar}>{p.types.map((t) => <option key={t.id} value={t.id}>{t.name_ar} {p.name_ar}</option>)}</optgroup>)}</select></Field>
        <Field label="اسم الخدمة" className="sm:col-span-2" hint="من غير اسم المنصة، مثال: جودة عالية بضمان 30 يوم"><input name="name_ar" className="input" required maxLength={120} defaultValue={s.name_ar} /></Field>
        <Field label="السعر لكل 1000 (جنيه)"><input name="price" className="input" type="number" step="any" min="0.01" required inputMode="decimal" defaultValue={s.price} /></Field>
        <Field label="السعر قبل الخصم (اختياري)" hint="بيظهر مشطوب جنب السعر"><input name="old_price" className="input" type="number" step="any" min="0.01" inputMode="decimal" defaultValue={s.old_price ?? ''} /></Field>
        <Field label="أقل كمية"><input name="min_qty" className="input" type="number" min="1" max="2000000000" required defaultValue={s.min_qty ?? 100} /></Field>
        <Field label="أقصى كمية"><input name="max_qty" className="input" type="number" min="1" max="2000000000" required defaultValue={s.max_qty ?? 100000} /></Field>
        <Field label="الضمان"><select className="input" value={refill} onChange={(e) => setRefill(e.target.value)}><option value="none">بدون ضمان</option><option value="days">عدد أيام</option><option value="life">مدى الحياة</option></select></Field>
        {refill === 'days' ? <Field label="أيام الضمان"><input name="days" className="input" type="number" min="1" max="3650" required defaultValue={s.refill_days > 0 ? s.refill_days : 30} /></Field> : <span className="hidden sm:block" />}
        <Field label="متوسط وقت التنفيذ (اختياري)"><span className="flex gap-2"><input name="avg" className="input" type="number" min="1" defaultValue={s.avg_minutes ? s.avg_minutes / unit0 : ''} /><select name="unit" className="input !w-32" aria-label="وحدة الوقت" defaultValue={unit0}><option value="1">دقيقة</option><option value="60">ساعة</option><option value="1440">يوم</option></select></span></Field>
        <Field label="السرعة في اليوم (اختياري)"><input name="speed" className="input" dir="ltr" maxLength={40} placeholder="50K" defaultValue={s.speed} /></Field>
        <Field label="مميزات إضافية" className="sm:col-span-2" hint="كل ميزة في سطر، وبتظهر للعميل بعلامة صح"><textarea name="features_ar" className="input" defaultValue={(s.features_ar || []).join('\n')} /></Field>
        <Field label="وصف أو ملاحظات للعميل (اختياري)" className="sm:col-span-2"><textarea name="description_ar" className="input" maxLength={1500} defaultValue={s.description_ar} /></Field>
        <div className="sm:col-span-2"><Check name="is_active" label="ظاهرة للعملاء" defaultChecked={s.is_active ?? true} /><Check name="is_featured" label="اعرضها في الاختيارات السريعة" defaultChecked={s.is_featured} /><Check name="cancelable" label="ممكن تتلغي قبل التنفيذ" defaultChecked={s.cancelable} /></div>
        <details className="card px-4 sm:col-span-2"><summary className="py-3 font-semibold">النسخة الإنجليزي والترتيب</summary><div className="grid gap-4 pb-4"><Field label="الاسم بالإنجليزي" hint="لو سبته فاضي هيظهر العربي"><input name="name_en" className="input" dir="ltr" maxLength={120} defaultValue={s.name_en} /></Field><Field label="المميزات بالإنجليزي"><textarea name="features_en" className="input" dir="ltr" defaultValue={(s.features_en || []).join('\n')} /></Field><Field label="الوصف بالإنجليزي"><textarea name="description_en" className="input" dir="ltr" maxLength={1500} defaultValue={s.description_en} /></Field><Field label="الترتيب" hint="الرقم الأصغر بيظهر الأول"><input name="sort_order" className="input" type="number" defaultValue={s.sort_order ?? 0} /></Field></div></details>
        {err && <p role="alert" className="err sm:col-span-2">{err}</p>}
        <div className="flex flex-wrap justify-between gap-3 sm:col-span-2"><button className="btn" disabled={busy}>{busy ? 'بيحفظ...' : 'حفظ'}</button>{s.id && <DeleteButton label="حذف الخدمة" onDelete={async () => { if (await attempt(() => api.remove('services', s.id), 'الخدمة اتحذفت')) { await reload(); onClose() } }} />}</div>
      </form>
    </Sheet>
  )
}

function BulkForm({ tree, initial, onClose }) {
  const { data, reload } = useStore()
  const [p, setP] = useState(initial === 'all' ? '' : initial)
  const [v, setV] = useState('10')
  const [dir, setDir] = useState(1)
  const [busy, setBusy] = useState(false)
  const types = tree.filter((x) => !p || x.id === p).flatMap((x) => x.types.map((t) => t.id))
  const hit = data.services.filter((s) => types.includes(s.type_id))
  const pct = Number(v) * dir
  const ok = Number(v) > 0 && pct >= -90 && pct <= 500 && hit.length > 0
  const sample = hit[0]
  return (
    <Sheet title="تغيير الأسعار بنسبة" onClose={onClose}>
      <form className="grid gap-4" onSubmit={async (e) => { e.preventDefault(); if (!ok) return; setBusy(true); const done = await attempt(() => api.adjustPrices(pct, p), `اتغير سعر ${hit.length} خدمة`); if (done) await reload(); setBusy(false); if (done) onClose() }}>
        <Field label="المنصة"><select className="input" value={p} onChange={(e) => setP(e.target.value)}><option value="">كل المنصات</option>{tree.map((x) => <option key={x.id} value={x.id}>{x.name_ar}</option>)}</select></Field>
        <div className="flex gap-2"><Chip on={dir === 1} onClick={() => setDir(1)}>زيادة</Chip><Chip on={dir === -1} onClick={() => setDir(-1)}>تخفيض</Chip></div>
        <Field label="النسبة %"><input className="input" type="number" step="any" min="0.1" max={dir < 0 ? 90 : 500} value={v} onChange={(e) => setV(e.target.value)} /></Field>
        <p className="rounded-xl bg-brand-mist px-4 py-3">{ok ? <>هيتغير سعر <b>{hit.length}</b> خدمة. مثال: {sample.name_ar} من {Number(sample.price)} لـ <b>{Math.max(0.01, Math.round(sample.price * (100 + pct)) / 100)}</b> جنيه. مفيش تراجع تلقائي بعد التأكيد.</> : 'اكتب نسبة صحيحة، واختار منصة فيها خدمات.'}</p>
        <button className="btn" disabled={!ok || busy}>{busy ? 'بيحفظ...' : 'أكّد التغيير'}</button>
      </form>
    </Sheet>
  )
}
