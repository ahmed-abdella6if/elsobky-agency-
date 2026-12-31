import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { ExternalLink, Inbox, LayoutGrid, LogOut, Phone, Tags } from 'lucide-react'
import { api } from '../../lib/api'
import { isDemo, isSupabaseConfigured, supabase } from '../../lib/supabase'
import { Ctx, usePage, useStore } from '../../lib/store'
import { Logo, Mark } from '../../components/Icons'
import Orders from './Orders'
import Services from './Services'
import Sections from './Sections'
import Settings from './Settings'

export default function Admin() {
  const store = useStore()
  const { reload, data } = store
  usePage('لوحة التحكم | ELSOBKY AGENCY', 'ar')
  useEffect(() => {
    const m = Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex' })
    document.head.append(m)
    return () => m.remove()
  }, [])
  const [state, setState] = useState(isDemo ? 'admin' : isSupabaseConfigured ? 'loading' : 'off')

  const check = useCallback(async (session) => {
    if (!session) return setState('login')
    const { data: ok, error } = await supabase.rpc('is_admin')
    if (error) return setState('login')
    if (!ok) { await supabase.auth.signOut(); return setState('denied') }
    await reload() // المدير بيشوف المخفي كمان
    setState('admin')
  }, [reload])
  useEffect(() => {
    if (!isSupabaseConfigured) return
    supabase.auth.getSession().then(({ data: d }) => check(d.session))
    const { data: sub } = supabase.auth.onAuthStateChange((event) => { if (event === 'SIGNED_OUT') setState((s) => (s === 'denied' ? s : 'login')) })
    return () => sub.subscription.unsubscribe()
  }, [check])

  const value = useMemo(() => ({ ...store, lang: 'ar', t: (ar) => ar, tr: (row, f) => row[`${f}_ar`] }), [store])
  return (
    <Ctx.Provider value={value}>
      <Toaster position="top-center" dir="rtl" richColors />
      {state === 'off' ? <Center><h1 className="text-2xl">لوحة التحكم لسه مش متوصلة</h1><p className="mt-2 text-soft">ضيف VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY في إعدادات Vercel، وبعدها اعمل Redeploy.</p></Center>
        : state === 'login' || state === 'denied' ? <Login key={state} denied={state === 'denied'} onDone={check} />
          : state === 'loading' || !data ? <Center><p role="status">{store.error ? 'البيانات محملتش. اتأكد من النت.' : 'بيحمّل...'}</p>{store.error && <button className="btn mt-4" onClick={reload}>جرّب تاني</button>}</Center>
            : <Panel onLogout={async () => { await supabase?.auth.signOut(); reload() }} />}
    </Ctx.Provider>
  )
}

const Center = ({ children }) => <div className="grid min-h-dvh place-items-center p-6 text-center"><div className="max-w-md"><Mark className="mx-auto mb-6 h-24" />{children}</div></div>

function Login({ denied, onDone }) {
  const [error, setError] = useState(denied ? 'الحساب ده مش مدير. راجع خطوة إضافة المدير في README.' : '')
  const [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setBusy(true); setError('')
    const { data, error: err } = await supabase.auth.signInWithPassword({ email: f.get('email').trim(), password: f.get('password') })
    if (err) setError(err.status === 400 ? 'الإيميل أو كلمة السر غلط.' : 'مش قادر أوصل للسيرفر. جرّب تاني.')
    else await onDone(data.session)
    setBusy(false)
  }
  return (
    <div className="hero grid min-h-dvh place-items-center p-5">
      <div className="hero-tex l" /><div className="hero-tex r" />
      <form onSubmit={submit} className="relative w-full max-w-sm rounded-[28px] bg-paper p-7">
        <Mark className="mx-auto h-28" />
        <h1 className="mt-4 text-center text-2xl">دخول لوحة التحكم</h1>
        <label className="mt-6 block"><span className="label">الإيميل</span><input className="input" name="email" type="email" dir="ltr" autoComplete="username" required /></label>
        <label className="mt-4 block"><span className="label">كلمة السر</span><input className="input" name="password" type="password" dir="ltr" autoComplete="current-password" required /></label>
        {error && <p role="alert" className="err mt-3">{error}</p>}
        <button className="btn mt-5 w-full" disabled={busy}>{busy ? 'بيدخل...' : 'دخول'}</button>
      </form>
    </div>
  )
}

function Panel({ onLogout }) {
  const { data } = useStore()
  const [fresh, setFresh] = useState(0)
  const count = useCallback(() => { api.newOrders().then(setFresh).catch(() => {}) }, [])
  useEffect(() => {
    count()
    const id = setInterval(() => { if (!document.hidden) count() }, 30000)
    addEventListener('focus', count)
    return () => { clearInterval(id); removeEventListener('focus', count) }
  }, [count])
  const nav = [['orders', 'الطلبات', Inbox], ['services', 'الخدمات والأسعار', Tags, 'الخدمات'], ['sections', 'المنصات والأقسام', LayoutGrid, 'الأقسام'], ['settings', 'بيانات التواصل', Phone, 'التواصل']]
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="z-20 bg-ink text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:p-4">
        <div className="flex items-center justify-between px-4 py-3 lg:px-2 lg:pb-6">
          <Logo name={data.settings.name} light />
          <span className="flex lg:hidden"><Link to="/" className="icon-btn hover:!bg-white/15" aria-label="افتح الموقع"><ExternalLink className="size-5" /></Link>{!isDemo && <button className="icon-btn hover:!bg-white/15" onClick={onLogout} aria-label="تسجيل الخروج"><LogOut className="size-5" /></button>}</span>
        </div>
        <nav aria-label="لوحة التحكم" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 bg-ink pb-[env(safe-area-inset-bottom)] lg:static lg:flex lg:flex-col lg:gap-1">
          {nav.map(([to, label, Icon, short]) => (
            <NavLink key={to} to={`/admin/${to}`} className={({ isActive }) => `relative flex min-h-16 flex-col items-center justify-center gap-1 text-[13px] font-medium lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-3 lg:text-base ${isActive ? 'bg-white text-ink' : 'text-[#d5dce0] hover:bg-white/10'}`}>
              <Icon className="size-5" /><span className="lg:hidden">{short || label}</span><span className="hidden lg:inline">{label}</span>
              {to === 'orders' && fresh > 0 && <span className="absolute end-3 top-2 min-w-6 rounded-full bg-flame px-1.5 text-center text-sm font-bold leading-6 text-white lg:top-3" aria-label={`${fresh} طلب جديد`}>{fresh}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto hidden gap-1 lg:grid">
          <Link to="/" className="flex min-h-11 items-center gap-3 rounded-xl px-3 hover:bg-white/10"><ExternalLink className="size-5" />افتح الموقع</Link>
          {!isDemo && <button onClick={onLogout} className="flex min-h-11 items-center gap-3 rounded-xl px-3 hover:bg-white/10"><LogOut className="size-5" />تسجيل الخروج</button>}
        </div>
      </aside>
      <main className="min-w-0 px-4 pb-28 pt-6 lg:px-10 lg:pb-12 lg:pt-9">
        {isDemo && <p className="mb-5 rounded-xl bg-[#fff1cf] px-4 py-3 text-[15px] text-[#5c4300]">وضع التجربة: Supabase لسه مش متوصل، فالتعديلات بتتحفظ على جهازك ده بس.</p>}
        <div className="mx-auto max-w-5xl">
          <Routes>
            <Route path="orders" element={<Orders onChange={count} />} />
            <Route path="services" element={<Services />} />
            <Route path="sections" element={<Sections />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/admin/orders" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}
