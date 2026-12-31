import { useCallback, useEffect, useState } from 'react'
import { Copy, ExternalLink, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { api, errorText } from '../../lib/api'
import { num, price } from '../../lib/format'
import { attempt, Chip, DeleteButton } from './ui'

const STATUS = { new: ['جديد', 'bg-[#fde3e5] text-[#9c0f1a]'], contacted: ['بنتكلم معاه', 'bg-[#fff1cf] text-[#5c4300]'], done: ['مكتمل', 'bg-[#e2f3e9] text-[#0a5229]'], cancelled: ['ملغي', 'bg-[#e6eaec] text-[#475156]'] }
const t = (ar) => ar

export default function Orders({ onChange }) {
  const [rows, setRows] = useState(null)
  const [failed, setFailed] = useState('')
  const [filter, setFilter] = useState('all')
  const [q, setQ] = useState('')
  const load = useCallback(async () => {
    try { setRows([...await api.orders()]); setFailed('') } catch (e) { console.error(e); setFailed('الطلبات محملتش. جرّب تاني.') }
  }, [])
  useEffect(() => { load(); addEventListener('focus', load); return () => removeEventListener('focus', load) }, [load])

  async function patch(o, p) {
    setRows((r) => r.map((x) => (x.id === o.id ? { ...x, ...p } : x)))
    try { await api.update('orders', o.id, p); onChange() } catch (e) { toast.error(errorText(e)); load() }
  }
  const week = (rows || []).filter((o) => Date.now() - new Date(o.created_at) < 7 * 864e5 && o.status !== 'cancelled')
  const list = (rows || []).filter((o) => (filter === 'all' || o.status === filter) && (!q || `${o.ref} ${o.service_name} ${o.link}`.toLowerCase().includes(q.trim().toLowerCase())))

  return <>
    <div className="flex items-center justify-between gap-3"><h1 className="text-3xl">الطلبات</h1><button className="btn btn-line" onClick={load}><RefreshCw className="size-4" />تحديث</button></div>
    <p className="mt-1 text-soft">الطلب بيتسجل هنا لما العميل يفتح رسالة الواتساب. طابق رقم الطلب مع الرسالة اللي وصلتك، لأن العميل ممكن يفتحها وميبعتهاش.</p>
    {rows && <p className="mt-4 text-lg"><b>{num(rows.filter((o) => o.status === 'new').length)}</b> جديد، و<b>{num(week.length)}</b> طلب آخر 7 أيام بإجمالي <b>{price(week.reduce((a, o) => a + Number(o.total), 0), t)}</b></p>}
    <div className="mt-5 no-bar -mx-1 flex gap-2 overflow-x-auto p-1">{[['all', ['الكل']], ...Object.entries(STATUS)].map(([k, [l]]) => <Chip key={k} on={filter === k} onClick={() => setFilter(k)}>{l}</Chip>)}</div>
    <input className="input mt-3" type="search" placeholder="دوّر برقم الطلب أو الخدمة أو الرابط" aria-label="بحث في الطلبات" value={q} onChange={(e) => setQ(e.target.value)} />
    {failed && <p role="alert" className="err mt-4">{failed}</p>}
    {!rows && !failed && <p className="py-12 text-center text-soft" role="status">بيحمّل...</p>}
    {rows && !list.length && <p className="card mt-5 px-5 py-12 text-center text-soft">{rows.length ? 'مفيش طلبات بالمواصفات دي.' : 'لسه مفيش طلبات. أول ما عميل يبعت طلب هيظهر هنا.'}</p>}
    <ul className="mt-5 grid gap-3">
      {list.map((o) => (
        <li key={o.id} className="card p-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <b dir="ltr" className="font-display text-lg">{o.ref}</b>
            <button className="icon-btn" aria-label={`انسخ رقم الطلب ${o.ref}`} onClick={() => navigator.clipboard.writeText(o.ref).then(() => toast.success('اتنسخ'), () => toast.error('المتصفح منع النسخ'))}><Copy className="size-4" /></button>
            <span className="text-sm text-soft">{new Date(o.created_at).toLocaleString('ar-EG-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' })}</span>
            <select aria-label={`حالة الطلب ${o.ref}`} value={o.status} onChange={(e) => patch(o, { status: e.target.value })} className={`ms-auto min-h-11 rounded-xl px-3 font-semibold ${STATUS[o.status][1]}`}>{Object.entries(STATUS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select>
          </div>
          <p className="mt-2 text-[17px] font-semibold">{o.service_name}</p>
          <p className="mt-1 flex flex-wrap gap-x-5"><span>الكمية: <b>{num(o.quantity)}</b></span><span>الإجمالي: <b>{price(o.total, t)}</b></span></p>
          <a href={o.link} target="_blank" rel="noopener noreferrer" className="link mt-1 flex min-h-11 items-center gap-2 text-[15px]"><ExternalLink className="size-4 flex-none" /><span dir="ltr" className="truncate">{o.link}</span></a>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <input className="input flex-1 basis-60" defaultValue={o.note} maxLength={1000} placeholder="ملاحظة ليك (اسم العميل، دفع ولا لأ...)" aria-label={`ملاحظة على ${o.ref}`} onBlur={(e) => { const note = e.target.value.trim(); if (note !== o.note) patch(o, { note }) }} />
            <DeleteButton onDelete={async () => { if (await attempt(() => api.remove('orders', o.id), 'الطلب اتحذف')) { setRows((r) => r.filter((x) => x.id !== o.id)); onChange() } }} />
          </div>
        </li>
      ))}
    </ul>
  </>
}
