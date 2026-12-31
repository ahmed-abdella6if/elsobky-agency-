import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { toast } from 'sonner'
import { errorText } from '../../lib/api'

/** نافذة إضافة أو تعديل */
export function Sheet({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => { ref.current.showModal() }, [])
  return (
    <dialog ref={ref} className="sheet" onClose={onClose} aria-label={title}>
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-paper px-5 py-3"><h2 className="text-2xl">{title}</h2><button type="button" className="icon-btn" onClick={() => ref.current.close()} aria-label="إغلاق"><X /></button></div>
      <div className="p-5">{children}</div>
    </dialog>
  )
}

export function Field({ label, hint, className = '', children }) {
  return <label className={`block min-w-0 ${className}`}><span className="label">{label}</span>{children}{hint && <span className="hint mt-1 block">{hint}</span>}</label>
}

export function Check({ name, label, defaultChecked }) {
  return <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium"><input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-5 accent-brand" />{label}</label>
}

export function Switch({ on, onChange, label }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className="grid h-11 w-14 flex-none place-items-center"><span className={`relative block h-7 w-12 rounded-full transition-colors ${on ? 'bg-wa' : 'bg-[#8d999f]'}`}><span className={`absolute top-1 size-5 rounded-full bg-white transition-all ${on ? 'start-6' : 'start-1'}`} /></span></button>
}

/** حذف بخطوتين عشان محدش يحذف بالغلط */
export function DeleteButton({ onDelete, label = 'حذف' }) {
  const [sure, setSure] = useState(false)
  const [busy, setBusy] = useState(false)
  if (!sure) return <button type="button" className="btn btn-danger" onClick={() => setSure(true)}>{label}</button>
  return <span className="flex flex-wrap items-center gap-2"><button type="button" disabled={busy} className="btn !bg-[#b5121e]" onClick={async () => { setBusy(true); await onDelete(); setBusy(false); setSure(false) }}>أكّد الحذف</button><button type="button" className="btn btn-line" onClick={() => setSure(false)}>تراجع</button></span>
}

export const Chip = ({ on, ...p }) => <button type="button" aria-pressed={on} className={`inline-flex min-h-11 flex-none items-center gap-2 rounded-xl border px-4 font-medium ${on ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:bg-brand-mist'}`} {...p} />

/** بينفذ الحفظ ويعرض النتيجة، وبيرجع true لو نجح */
export async function attempt(fn, ok) {
  try { await fn(); if (ok) toast.success(ok); return true } catch (e) { console.error(e); toast.error(errorText(e)); return false }
}
export const lines = (v) => String(v || '').split('\n').map((x) => x.trim()).filter(Boolean)
export const formData = (e) => { e.preventDefault(); return Object.fromEntries(new FormData(e.currentTarget)) }
