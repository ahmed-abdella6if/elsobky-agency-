import { useMemo, useState } from 'react'
import { Pencil, Plus } from 'lucide-react'
import { api, buildTree } from '../../lib/api'
import { useStore } from '../../lib/store'
import { Brand, PLATFORM_ICONS, PlatformIcon, TYPE_ICONS, TypeIcon } from '../../components/Icons'
import { attempt, Check, DeleteButton, Field, formData, Sheet, Switch } from './ui'

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)
const ICON_NAMES = { followers: 'متابعين', likes: 'لايكات', views: 'مشاهدات', comments: 'تعليقات', shares: 'مشاركات', saves: 'حفظ', members: 'أعضاء', coins: 'عملات', hours: 'ساعات', ads: 'إعلانات', package: 'باقة', live: 'بث مباشر', play: 'تشغيل', reactions: 'تفاعل', verified: 'توثيق', star: 'عام' }

export default function Sections() {
  const { data, reload } = useStore()
  const tree = useMemo(() => buildTree(data, { all: true }), [data])
  const [platform, setPlatform] = useState(null)
  const [type, setType] = useState(null)
  const toggle = async (table, row, v) => { if (await attempt(() => api.update(table, row.id, { is_active: v }), v ? `${row.name_ar}: ظاهر للعملاء` : `${row.name_ar}: مخفي`)) await reload() }
  const next = (rows) => Math.max(0, ...rows.map((r) => r.sort_order)) + 1
  return <>
    <div className="flex flex-wrap items-center gap-3"><h1 className="me-auto text-3xl">المنصات والأقسام</h1><button className="btn" onClick={() => setPlatform({ sort_order: next(tree) })}><Plus className="size-5" />منصة جديدة</button></div>
    <p className="mt-1 text-soft">العميل بيختار المنصة الأول، وبعدها القسم. المنصة أو القسم الفاضي مش بيظهر على الموقع.</p>
    <div className="mt-5 grid items-start gap-4 md:grid-cols-2">
      {tree.map((p) => (
        <section key={p.id} className="card overflow-hidden">
          <div className="flex items-center gap-3 p-4"><PlatformIcon platform={p} size="size-11 rounded-xl" /><h2 className="flex-1 text-xl">{p.name_ar}</h2><Switch on={p.is_active} label={`إظهار ${p.name_ar}`} onChange={(v) => toggle('platforms', p, v)} /><button className="icon-btn" aria-label={`تعديل ${p.name_ar}`} onClick={() => setPlatform(p)}><Pencil className="size-5" /></button></div>
          <ul className="divide-y divide-line border-t border-line">
            {p.types.map((t) => <li key={t.id} className="flex items-center gap-3 py-1 pe-4 ps-5"><TypeIcon name={t.icon} className="size-5 text-brand" /><span className="flex-1 font-medium">{t.name_ar} <span className="text-sm font-normal text-soft">({t.direct_whatsapp ? 'واتساب على طول' : `${t.services.length} خدمة`})</span></span><Switch on={t.is_active} label={`إظهار ${t.name_ar} ${p.name_ar}`} onChange={(v) => toggle('service_types', t, v)} /><button className="icon-btn" aria-label={`تعديل ${t.name_ar} ${p.name_ar}`} onClick={() => setType(t)}><Pencil className="size-5" /></button></li>)}
            <li className="p-2"><button className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 font-semibold text-brand-deep hover:bg-brand-mist" onClick={() => setType({ platform_id: p.id, sort_order: next(p.types) })}><Plus className="size-5" />ضيف قسم في {p.name_ar}</button></li>
          </ul>
        </section>
      ))}
    </div>
    {platform && <PlatformForm p={platform} onClose={() => setPlatform(null)} />}
    {type && <TypeForm x={type} platform={tree.find((p) => p.id === type.platform_id)} onClose={() => setType(null)} />}
  </>
}

function IconPicker({ options, value, onChange, render, label }) {
  return <fieldset><legend className="label">الأيقونة</legend><div className="flex flex-wrap gap-2">{options.map((k) => <button key={k} type="button" aria-pressed={value === k} aria-label={label(k)} title={label(k)} onClick={() => onChange(k)} className={`grid size-12 place-items-center rounded-xl border ${value === k ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:bg-brand-mist'}`}>{render(k)}</button>)}</div></fieldset>
}

function useSave(table, row, onClose) {
  const { reload } = useStore()
  const [busy, setBusy] = useState(false)
  return {
    busy,
    async save(patch, extra) {
      setBusy(true)
      const ok = await attempt(() => (row.id ? api.update(table, row.id, patch) : api.insert(table, { ...patch, ...extra })), 'اتحفظ')
      if (ok) await reload()
      setBusy(false)
      if (ok) onClose()
    },
    async remove() { if (await attempt(() => api.remove(table, row.id), 'اتحذف')) { await reload(); onClose() } },
  }
}

function PlatformForm({ p, onClose }) {
  const [icon, setIcon] = useState(p.icon || 'globe')
  const [err, setErr] = useState('')
  const { busy, save, remove } = useSave('platforms', p, onClose)
  function submit(e) {
    const f = formData(e)
    const id = slugify(f.name_en)
    if (!p.id && !id) return setErr('اكتب الاسم بالإنجليزي، لأنه بيتستخدم في رابط الصفحة.')
    const link_hosts = f.hosts.split(/[\s,،]+/).map((h) => h.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '')).filter(Boolean)
    save({ name_ar: f.name_ar.trim(), name_en: f.name_en.trim(), icon, color: f.color, link_hosts, sort_order: Number(f.sort_order) || 0, is_active: !!f.is_active }, { id })
  }
  return <Sheet title={p.id ? `تعديل ${p.name_ar}` : 'منصة جديدة'} onClose={onClose}><form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
    <Field label="الاسم"><input name="name_ar" className="input" required maxLength={60} defaultValue={p.name_ar} /></Field>
    <Field label="الاسم بالإنجليزي"><input name="name_en" className="input" dir="ltr" required maxLength={60} defaultValue={p.name_en} /></Field>
    <div className="sm:col-span-2"><IconPicker options={PLATFORM_ICONS} value={icon} onChange={setIcon} label={(k) => k} render={(k) => <Brand name={k} />} /></div>
    <Field label="لون الأيقونة"><input name="color" type="color" className="input !p-1.5" defaultValue={p.color || '#2d2f30'} /></Field>
    <Field label="الترتيب" hint="الرقم الأصغر بيظهر الأول"><input name="sort_order" className="input" type="number" defaultValue={p.sort_order} /></Field>
    <Field label="الموقع المقبول في رابط العميل" className="sm:col-span-2" hint="مثال: tiktok.com. لو فاضي هنقبل أي رابط"><input name="hosts" className="input" dir="ltr" defaultValue={(p.link_hosts || []).join(', ')} /></Field>
    <div className="sm:col-span-2"><Check name="is_active" label="ظاهرة للعملاء" defaultChecked={p.is_active ?? true} /></div>
    {err && <p role="alert" className="err sm:col-span-2">{err}</p>}
    <div className="flex flex-wrap justify-between gap-3 sm:col-span-2"><button className="btn" disabled={busy}>حفظ</button>{p.id && <DeleteButton label="حذف المنصة" onDelete={remove} />}</div>
  </form></Sheet>
}

function TypeForm({ x, platform, onClose }) {
  const [icon, setIcon] = useState(x.icon || 'followers')
  const { busy, save, remove } = useSave('service_types', x, onClose)
  function submit(e) {
    const f = formData(e)
    const used = platform.types.map((t) => t.slug)
    const base = slugify(f.name_en) || icon
    let slug = base
    for (let i = 2; used.includes(slug); i++) slug = `${base}-${i}`
    save({ name_ar: f.name_ar.trim(), name_en: f.name_en.trim(), icon, link_label_ar: f.link_label_ar.trim() || 'الرابط', link_label_en: f.link_label_en.trim() || 'Link', link_example: f.link_example.trim(), sort_order: Number(f.sort_order) || 0, is_active: !!f.is_active, direct_whatsapp: !!f.direct_whatsapp }, { platform_id: x.platform_id, slug })
  }
  return <Sheet title={x.id ? `تعديل ${x.name_ar} ${platform.name_ar}` : `قسم جديد في ${platform.name_ar}`} onClose={onClose}><form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
    <Field label="اسم القسم" hint="مثال: تعليقات"><input name="name_ar" className="input" required maxLength={60} defaultValue={x.name_ar} /></Field>
    <Field label="الاسم بالإنجليزي (اختياري)"><input name="name_en" className="input" dir="ltr" maxLength={60} defaultValue={x.name_en} /></Field>
    <div className="sm:col-span-2"><IconPicker options={Object.keys(TYPE_ICONS)} value={icon} onChange={setIcon} label={(k) => ICON_NAMES[k]} render={(k) => <TypeIcon name={k} />} /></div>
    <div className="sm:col-span-2"><Check name="direct_whatsapp" label="يفتح الواتساب على طول، من غير سعر ولا عدد" defaultChecked={x.direct_whatsapp} /></div>
    <Field label="العميل يحط رابط إيه؟" hint="مثال: رابط الفيديو"><input name="link_label_ar" className="input" maxLength={80} defaultValue={x.link_label_ar || 'الرابط'} /></Field>
    <Field label="نفس الجملة بالإنجليزي"><input name="link_label_en" className="input" dir="ltr" maxLength={80} defaultValue={x.link_label_en || 'Link'} /></Field>
    <Field label="مثال للرابط" className="sm:col-span-2"><input name="link_example" className="input" dir="ltr" maxLength={200} defaultValue={x.link_example} /></Field>
    <Field label="الترتيب" hint="الرقم الأصغر بيظهر الأول"><input name="sort_order" className="input" type="number" defaultValue={x.sort_order} /></Field>
    <div className="self-end"><Check name="is_active" label="ظاهر للعملاء" defaultChecked={x.is_active ?? true} /></div>
    <div className="flex flex-wrap justify-between gap-3 sm:col-span-2"><button className="btn" disabled={busy}>حفظ</button>{x.id && <DeleteButton label="حذف القسم" onDelete={remove} />}</div>
  </form></Sheet>
}
