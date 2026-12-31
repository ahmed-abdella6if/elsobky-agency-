import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { buildTree } from '../lib/api'
import { usePage, useStore } from '../lib/store'
import { Mark, PlatformIcon, WhatsApp } from '../components/Icons'
import { Footer, Header, useContact, WhatsAppFloat } from '../components/Layout'
import Picker, { Facts, Price } from '../components/Picker'

export default function Home() {
  const { t, tr, lang, data, error, reload } = useStore()
  const { s, ask } = useContact()
  const [params] = useSearchParams()
  usePage(`${s.name} | ${t('خدمات السوشيال ميديا', 'Social media services')}`, lang)
  const tree = useMemo(() => (data ? buildTree(data) : null), [data])
  const featured = useMemo(() => (tree || []).flatMap((p) => p.types.flatMap((ty) => ty.services.filter((x) => x.is_featured).map((x) => ({ p, ty, x })))), [tree])
  const note = tr(s, 'announcement')

  return <>
    {note && <p className="bg-ink px-4 py-2 text-center font-medium text-white">{note}</p>}
    <div className="hero">
      <div className="hero-tex l" /><div className="hero-tex r" />
      <Header onBlue />
      <div className="wrap relative grid items-end gap-8 pt-4 lg:grid-cols-[1fr_minmax(0,620px)] lg:gap-14 lg:pt-10">
        <div className="relative text-white lg:self-stretch lg:pt-10">
          <h1 className="text-[clamp(38px,4.6vw,58px)] font-extrabold !leading-[1.15]">{<>{t('حسابك يكبر،', 'Grow your account')}<br />{t('وانت مرتاح', 'the easy way')}</>}</h1>
          <p className="mt-4 max-w-md text-lg">{t('اختار المنصة والخدمة، شوف السعر، وابعت طلبك على الواتساب. من غير تسجيل حساب.', 'Pick a platform and a service, see the price, and send your order on WhatsApp. No sign-up.')}</p>
          <Mark className="mt-10 hidden w-[min(100%,340px)] text-[#123f58] lg:block" />
        </div>
        <main className="-mx-5 min-h-[520px] rounded-t-[28px] bg-paper px-5 pb-12 pt-7 sm:mx-0 sm:px-8 lg:min-h-[600px]">
          {error && !data ? (
            <div className="py-16 text-center"><h2 className="text-2xl">{t('الخدمات محملتش', 'Services did not load')}</h2><p className="mt-2 text-soft">{t('جرّب تاني، أو اطلب مننا على الواتساب.', 'Try again, or order from us on WhatsApp.')}</p><div className="mt-5 flex justify-center gap-3"><button className="btn" onClick={reload}>{t('جرّب تاني', 'Try again')}</button><a className="btn btn-wa" href={ask} target="_blank" rel="noopener"><WhatsApp />{t('واتساب', 'WhatsApp')}</a></div></div>
          ) : !tree ? (
            <div className="grid gap-3" role="status" aria-label={t('بيحمّل', 'Loading')}>{[0, 1, 2, 3].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-line/60" />)}</div>
          ) : tree.length ? <Picker tree={tree} /> : <p className="py-16 text-center text-soft">{t('الخدمات هتنزل قريب. كلمنا على الواتساب.', 'Services are coming soon. Message us on WhatsApp.')}</p>}
        </main>
      </div>
    </div>

    {featured.length > 0 && <section className="border-t border-line bg-white py-16">
      <div className="wrap grid gap-8 lg:grid-cols-[300px_1fr]">
        <div><h2 className="text-3xl">{t('اختيارات سريعة', 'Quick picks')}</h2><p className="mt-2 text-soft">{t('دوس على الخدمة وروح للتفاصيل على طول.', 'Tap a service to go straight to its details.')}</p></div>
        <div className="divide-y divide-line border-y border-line">
          {featured.map(({ p, ty, x }) => (
            <Link key={x.id} to={`/?p=${p.id}&t=${ty.slug}&s=${x.id}`} onClick={() => setTimeout(() => document.getElementById('order')?.scrollIntoView(), 30)} className="flex items-center gap-4 px-2 py-4 hover:bg-paper">
              <PlatformIcon platform={p} size="size-11 rounded-xl" />
              <span className="min-w-0 flex-1"><strong className="block leading-snug">{lang === 'ar' ? `${ty.name_ar} ${p.name_ar}: ${x.name_ar}` : `${tr(p, 'name')} ${tr(ty, 'name')}: ${tr(x, 'name')}`}</strong><Facts s={x} className="mt-1" /></span>
              <Price s={x} />
            </Link>
          ))}
        </div>
      </div>
    </section>}

    <section id="how" className="bg-brand-deep py-16 text-white">
      <div className="wrap">
        <h2 className="text-3xl">{t('إزاي تطلب', 'How it works')}</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {[[t('اختار', 'Choose'), t('المنصة، وبعدها نوع الخدمة، وبعدها اللي يناسب ميزانيتك.', 'Your platform, then the type, then the option that fits your budget.')], [t('حط الرابط والكمية', 'Add link and quantity'), t('السعر بيتحسب قدامك قبل ما تبعت أي حاجة.', 'The price is calculated before you send anything.')], [t('ابعت على الواتساب', 'Send on WhatsApp'), t('الرسالة مكتوبة جاهزة. ابعتها ونكمل معاك الدفع والتنفيذ.', 'The message is written for you. Send it and we arrange payment and delivery.')]].map(([a, b], i) => (
            <li key={a} className="border-t-4 border-white/30 pt-4"><span className="font-display text-4xl font-bold">{i + 1}</span><h3 className="mt-1 text-xl">{a}</h3><p className="mt-1 text-[#d5e5ee]">{b}</p></li>
          ))}
        </ol>
      </div>
    </section>

    <section id="faq" className="py-16">
      <div className="wrap grid gap-8 lg:grid-cols-[300px_1fr]">
        <h2 className="text-3xl">{t('أسئلة بتتكرر', 'Common questions')}</h2>
        <div className="divide-y divide-line border-y border-line">
          {[[t('بدفع إزاي؟', 'How do I pay?'), t('مفيش دفع على الموقع. بعد ما تبعت الطلب بنتفق معاك على طريقة الدفع في الواتساب.', 'There is no payment on the site. Once you send the order, we arrange payment with you on WhatsApp.')], [t('هتحتاجوا كلمة سر حسابي؟', 'Do you need my password?'), t('لا. بنحتاج الرابط بس، والحساب يكون عام لحد ما الطلب يكتمل.', 'No. We only need the link, and the account must stay public until the order completes.')], [t('يعني إيه ضمان؟', 'What does refill mean?'), t('لو العدد نقص خلال مدة الضمان، ابعتلنا رقم الطلب ونعوضك.', 'If the count drops within the refill period, send us your order reference and we top it up.')], [t('ليه الأسعار مختلفة لنفس الخدمة؟', 'Why do prices differ for the same type?'), t('بسبب السرعة والجودة ومدة الضمان. الفرق مكتوب تحت كل اختيار.', 'Because of speed, quality and refill period. The difference is listed under each option.')]].map(([a, b]) => (
            <details key={a} className="group"><summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3 text-lg font-semibold">{a}<ChevronDown className="size-5 flex-none transition-transform group-open:rotate-180" /></summary><p className="max-w-[65ch] pb-5 text-soft">{b}</p></details>
          ))}
        </div>
      </div>
    </section>
    <Footer />
    <WhatsAppFloat hidden={params.has('s')} />
  </>
}
