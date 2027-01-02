import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { buildTree } from '../lib/api'
import { serviceLabel } from '../lib/format'
import { usePage, useStore } from '../lib/store'
import { PlatformIcon, WhatsApp } from '../components/Icons'
import { Footer, Header, useContact, WhatsAppFloat } from '../components/Layout'
import { Claws, HeroArt, Intro, Reveal, shouldIntro, TornEdge, useParallax } from '../components/Paper'
import Picker, { Price } from '../components/Picker'

const Words = ({ text, from = 0 }) => text.split(' ').map((w, i) => <span key={w}>{i > 0 && ' '}<span className="word" style={{ '--i': from + i }}>{w}</span></span>)

export default function Home() {
  const { t, tr, lang, data, error, reload } = useStore()
  const { s, ask } = useContact()
  const [params] = useSearchParams()
  const [withIntro] = useState(shouldIntro)
  const [intro, setIntro] = useState(withIntro)
  const hero = useParallax()
  usePage(`${s.name} | ${t('خدمات السوشيال ميديا', 'Social media services')}`, lang)
  const tree = useMemo(() => (data ? buildTree(data) : null), [data])
  const featured = useMemo(() => (tree || []).flatMap((p) => p.types.flatMap((ty) => ty.services.filter((x) => x.is_featured).map((x) => ({ p, ty, x })))), [tree])
  const note = tr(s, 'announcement')
  const type = tree?.find((p) => p.id === params.get('p'))?.types.find((x) => x.slug === params.get('t'))
  const inDetails = params.has('s') || type?.services.length === 1

  return <>
    {intro && <Intro onDone={() => setIntro(false)} />}
    {note && <p className="bg-ink px-4 py-2 text-center font-medium text-white">{note}</p>}
    <div ref={hero} className="hero" style={{ '--d': withIntro ? '1s' : '.1s' }}>
      <div className="hero-tex l" /><div className="hero-tex r" />
      <Header onBlue />
      <div className="wrap relative grid grid-cols-[minmax(0,1fr)] items-end gap-8 pt-4 lg:grid-cols-[1fr_minmax(0,620px)] lg:gap-14 lg:pt-10">
        <div className="relative grid grid-cols-[1fr_minmax(0,37%)] items-center gap-x-3 pb-3 text-white lg:block lg:self-stretch lg:pb-0 lg:pt-10">
          <h1 className="text-[clamp(27px,8.7vw,46px)] lg:text-[clamp(44px,4.6vw,58px)] font-extrabold !leading-[1.15]"><Words text={t('حسابك يكبر،', 'Grow your account')} /><br /><Words text={t('وانت مرتاح', 'the easy way')} from={3} /></h1>
          <p className="order-last col-span-2 mt-3 max-w-md text-lg lg:mt-4">{t('اختار المنصة والخدمة، شوف السعر، وابعت طلبك على الواتساب. من غير تسجيل حساب.', 'Pick a platform and a service, see the price, and send your order on WhatsApp. No sign-up.')}</p>
          <HeroArt className="w-full md:max-lg:mt-8 lg:mt-20 lg:w-[min(100%,430px)]" />
        </div>
        <main className="relative -mx-5 mt-10 min-h-[520px] bg-paper px-5 pb-20 pt-9 sm:mx-0 sm:px-8 lg:min-h-[600px]">
          <TornEdge color="var(--color-paper)" seed={11} />
          <Claws />
          {error && !data ? (
            <div className="py-16 text-center"><h2 className="text-2xl">{t('الخدمات محملتش', 'Services did not load')}</h2><p className="mt-2 text-soft">{t('جرّب تاني، أو اطلب مننا على الواتساب.', 'Try again, or order from us on WhatsApp.')}</p><div className="mt-5 flex justify-center gap-3"><button className="btn" onClick={reload}>{t('جرّب تاني', 'Try again')}</button><a className="btn btn-wa" href={ask} target="_blank" rel="noopener"><WhatsApp />{t('واتساب', 'WhatsApp')}</a></div></div>
          ) : !tree ? (
            <div className="grid gap-3" role="status" aria-label={t('بيحمّل', 'Loading')}>{[0, 1, 2, 3].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-line/60" />)}</div>
          ) : tree.length ? <Picker tree={tree} /> : <p className="py-16 text-center text-soft">{t('الخدمات هتنزل قريب. كلمنا على الواتساب.', 'Services are coming soon. Message us on WhatsApp.')}</p>}
        </main>
      </div>
    </div>

    {featured.length > 0 && <section className="relative bg-white pb-24 pt-12">
      <TornEdge color="#fff" seed={21} />
      <Reveal className="wrap grid gap-8 lg:grid-cols-[300px_1fr]">
        <div><h2 className="text-3xl">{t('اختيارات سريعة', 'Quick picks')}</h2><p className="mt-2 text-soft">{t('دوس على الخدمة وروح للتفاصيل على طول.', 'Tap a service to go straight to its details.')}</p></div>
        <div className="divide-y divide-line border-y border-line">
          {featured.map(({ p, ty, x }) => (
            <Link key={x.id} to={`/?p=${p.id}&t=${ty.slug}&s=${x.id}`} onClick={() => setTimeout(() => document.getElementById('order')?.scrollIntoView(), 30)} className="flex items-center gap-4 px-2 py-4 hover:bg-paper">
              <PlatformIcon platform={p} size="size-11 rounded-xl" />
              <span className="min-w-0 flex-1"><strong className="block leading-snug">{serviceLabel(ty, x, lang)}</strong><span className="hint">{tr(p, 'name')}</span></span>
              <Price s={x} />
            </Link>
          ))}
        </div>
      </Reveal>
    </section>}

    <section id="how" className="paper-tex relative bg-brand-deep pb-24 pt-12 text-white">
      <TornEdge color="var(--color-brand-deep)" seed={31} />
      <div className="wrap">
        <h2 className="text-3xl">{t('إزاي تطلب', 'How it works')}</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {[[t('اختار', 'Choose'), t('المنصة، وبعدها الخدمة اللي انت عايزها.', 'Your platform, then the service you want.')], [t('حط الرابط والعدد', 'Add link and number'), t('السعر بيتحسب قدامك قبل ما تبعت أي حاجة.', 'The price is calculated before you send anything.')], [t('ابعت على الواتساب', 'Send on WhatsApp'), t('الرسالة مكتوبة جاهزة. ابعتها ونكمل معاك الدفع والتنفيذ.', 'The message is written for you. Send it and we arrange payment and delivery.')]].map(([a, b], i) => (
            <Reveal as="li" key={a} delay={i * 120} className="border-t-4 border-white/30 pt-4"><span className="font-display text-4xl font-bold">{i + 1}</span><h3 className="mt-1 text-xl">{a}</h3><p className="mt-1 text-[#d5e5ee]">{b}</p></Reveal>
          ))}
        </ol>
      </div>
    </section>

    <section id="faq" className="relative bg-paper pb-16 pt-12">
      <TornEdge color="var(--color-paper)" seed={41} />
      <Reveal className="wrap grid gap-8 lg:grid-cols-[300px_1fr]">
        <h2 className="text-3xl">{t('أسئلة بتتكرر', 'Common questions')}</h2>
        <div className="divide-y divide-line border-y border-line">
          {[[t('بدفع إزاي؟', 'How do I pay?'), t('مفيش دفع على الموقع. بعد ما تبعت الطلب بنتفق معاك على طريقة الدفع في الواتساب.', 'There is no payment on the site. Once you send the order, we arrange payment with you on WhatsApp.')], [t('هتحتاجوا كلمة سر حسابي؟', 'Do you need my password?'), t('لا. بنحتاج الرابط بس، والحساب يكون عام لحد ما الطلب يكتمل.', 'No. We only need the link, and the account must stay public until the order completes.')], [t('أقدر أطلب أي عدد؟', 'Can I order any amount?'), t('آه. اكتب العدد اللي انت عايزه، والسعر بيتحسب على أساس سعر الـ 1000. أقل وأقصى عدد مكتوبين تحت الخانة.', 'Yes. Type the number you want and the total is worked out from the price per 1,000. The minimum and maximum are shown under the field.')]].map(([a, b]) => (
            <details key={a} className="group"><summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3 text-lg font-semibold">{a}<ChevronDown className="size-5 flex-none transition-transform group-open:rotate-180" /></summary><p className="max-w-[65ch] pb-5 text-soft">{b}</p></details>
          ))}
        </div>
      </Reveal>
    </section>
    <Footer />
    <WhatsAppFloat hidden={inDetails} />
  </>
}
