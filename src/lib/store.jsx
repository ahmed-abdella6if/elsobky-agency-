import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from './api'

export const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

export function StoreProvider({ children }) {
  const [lang, setLangState] = useState(() => { try { return localStorage.getItem('elsobky.lang') === 'en' ? 'en' : 'ar' } catch { return 'ar' } })
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)

  const reload = useCallback(async () => {
    try { setData(await api.load()); setError(false) } catch (e) { console.error(e); setError(true) }
  }, [])
  useEffect(() => { reload() }, [reload])

  const setLang = useCallback((l) => { setLangState(l); try { localStorage.setItem('elsobky.lang', l) } catch { /* التخزين مقفول */ } }, [])
  const value = useMemo(() => {
    const t = (ar, en) => (lang === 'ar' ? ar : en)
    // الإنجليزي اختياري: لو فاضي بيظهر العربي
    const tr = (row, field) => (lang === 'en' && row[`${field}_en`]?.length ? row[`${field}_en`] : row[`${field}_ar`])
    return { lang, setLang, t, tr, data, error, reload }
  }, [lang, setLang, data, error, reload])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

/** اللغة والاتجاه وعنوان الصفحة. الداشبورد عربي دايمًا. */
export function usePage(title, lang) {
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.title = title
  }, [title, lang])
}
