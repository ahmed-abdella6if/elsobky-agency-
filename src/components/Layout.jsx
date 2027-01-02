import { Mail, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { waLink } from '../lib/format'
import { useStore } from '../lib/store'
import { settings as fallback } from '../data/seed'
import { Brand, Logo, WhatsApp } from './Icons'
import { TornEdge } from './Paper'

export function useContact() {
  const { data, t } = useStore()
  const s = data?.settings || fallback
  return { s, ask: waLink(s.whatsapp_number, t('أهلًا، عندي استفسار عن خدماتكم.', 'Hi, I have a question about your services.')) }
}

export function Header({ onBlue }) {
  const { t, lang, setLang } = useStore()
  const { s, ask } = useContact()
  const item = `hidden rounded-lg px-3 py-2 font-medium md:block ${onBlue ? 'text-white hover:bg-white/15' : 'hover:bg-brand-mist'}`
  return (
    <header className="wrap relative z-10 flex items-center gap-2 py-4">
      <Link to="/" className="me-auto rounded-lg"><Logo name={s.name} light={onBlue} /></Link>
      <a href="/#how" className={item}>{t('إزاي تطلب', 'How it works')}</a>
      <a href="/#faq" className={item}>{t('أسئلة', 'Questions')}</a>
      <a href="/#contact" className={item}>{t('تواصل معانا', 'Contact')}</a>
      <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} className={`min-h-11 min-w-11 rounded-lg px-3 font-semibold ${onBlue ? 'text-white hover:bg-white/15' : 'hover:bg-brand-mist'}`} lang={lang === 'ar' ? 'en' : 'ar'}>{lang === 'ar' ? 'English' : 'عربي'}</button>
      <a href={ask} target="_blank" rel="noopener" className="btn btn-wa hidden sm:inline-flex"><WhatsApp />{t('واتساب', 'WhatsApp')}</a>
    </header>
  )
}

export function Footer() {
  const { t, tr } = useStore()
  const { s, ask } = useContact()
  const social = [['instagram', 'Instagram', s.instagram_url], ['tiktok', 'TikTok', s.tiktok_url], ['facebook', 'Facebook', s.facebook_url]].filter((x) => x[2])
  const line = 'flex min-h-11 items-center gap-3 rounded-lg font-medium hover:underline'
  return (
    <footer id="contact" className="paper-tex relative mt-11 bg-ink text-white">
      <TornEdge color="var(--color-ink)" seed={51} />
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <h2 className="text-3xl">{t('محتار تختار إيه؟ اسألنا', 'Not sure what to pick? Ask us')}</h2>
          <p className="mt-2 max-w-md text-[#c6cfd3]">{t('ابعتلنا على الواتساب وقولنا عايز توصل لإيه، وهنرشحلك الخدمة المناسبة.', 'Message us on WhatsApp with your goal and we will suggest the right service.')}</p>
          <a href={ask} target="_blank" rel="noopener" className="btn btn-wa mt-5"><WhatsApp />{t('كلمنا على الواتساب', 'Message us on WhatsApp')}</a>
        </div>
        <div>
          <h3 className="mb-2 text-lg">{t('تابعنا', 'Follow us')}</h3>
          {social.map(([k, l, u]) => <a key={k} href={u} target="_blank" rel="noopener" className={line}><Brand name={k} />{l}</a>)}
        </div>
        <div>
          <h3 className="mb-2 text-lg">{t('بيانات التواصل', 'Contact details')}</h3>
          {s.phone && <a href={`tel:${s.phone}`} className={line}><Phone className="size-5" /><span dir="ltr">{s.phone}</span></a>}
          {s.email && <a href={`mailto:${s.email}`} className={line}><Mail className="size-5" /><span className="break-all">{s.email}</span></a>}
          {tr(s, 'working_hours') && <p className="mt-2 text-[#c6cfd3]">{tr(s, 'working_hours')}</p>}
        </div>
      </div>
      <div className="border-t border-white/15"><div className="wrap flex flex-wrap justify-between gap-2 py-5 pb-24 text-sm text-[#c6cfd3]"><span dir="ltr">© {new Date().getFullYear()} {s.name}</span><Link to="/terms" className="underline">{t('الشروط والسياسة', 'Terms & policy')}</Link></div></div>
    </footer>
  )
}

export function WhatsAppFloat({ hidden }) {
  const { t } = useStore()
  const { s, ask } = useContact()
  if (!s.whatsapp_float || hidden) return null
  return <a href={ask} target="_blank" rel="noopener" aria-label={t('تواصل على الواتساب', 'Contact us on WhatsApp')} className="fixed bottom-5 end-4 z-30 grid size-13 place-items-center rounded-full bg-wa text-white shadow-lg hover:bg-[#0b6033]"><WhatsApp className="size-7" /></a>
}
