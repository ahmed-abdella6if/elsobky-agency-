import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, ChevronLeft, Clock, Gauge, ShieldCheck, Undo2 } from 'lucide-react'
import { api } from '../lib/api'
import { linkError, newRef, num, price, refillText, timeText, totalOf, waLink } from '../lib/format'
import { useStore } from '../lib/store'
import { PlatformIcon, TypeIcon, WhatsApp } from './Icons'

/** من غير متاهة: منصة، بعدها نوع، بعدها خدمة، بعدها التفاصيل. الاختيار محفوظ في اللينك فزرار الرجوع شغال. */
export default function Picker({ tree }) {
  const { t, tr } = useStore()
  const [params, setParams] = useSearchParams()
  const platform = tree.find((p) => p.id === params.get('p'))
  const type = platform?.types.find((x) => x.slug === params.get('t'))
  const service = type?.services.find((x) => String(x.id) === params.get('s'))
  const step = service ? 3 : type ? 2 : platform ? 1 : 0

  const box = useRef(null)
  const last = useRef(step)
  useEffect(() => {
    if (last.current === step) return
    last.current = step
    const h = box.current.querySelector('h2')
    h?.focus({ preventScroll: true })
    if (box.current.getBoundingClientRect().top < 0) box.current.scrollIntoView({ block: 'start' })
  }, [step])

  const pick = (o) => setParams(o, { preventScrollReset: true })
  const steps = [
    [t('المنصة', 'Platform'), platform && tr(platform, 'name'), {}],
    [t('النوع', 'Type'), type && tr(type, 'name'), { p: platform?.id }],
    [t('الخدمة', 'Service'), service && tr(service, 'name'), { p: platform?.id, t: type?.slug }],
    [t('التفاصيل', 'Details'), null, null],
  ]

  return (
    <div ref={box} id="order" className="scroll-mt-3">
      <ol className="grid grid-cols-4 gap-2" aria-label={t('خطوات الطلب', 'Order steps')}>
        {steps.map(([label, chosen, back], i) => {
          const inner = <><span className={`block h-1.5 rounded-full ${i <= step ? 'bg-flame' : 'bg-line'}`} /><span className={`mt-2 flex items-center gap-1 text-sm ${i === step ? 'font-bold' : 'text-soft'}`}>{i < step && <Check className="size-4 flex-none text-wa" />}{label}</span></>
          return (
            <li key={label} aria-current={i === step ? 'step' : undefined} className="min-w-0">
              {i < step ? <button onClick={() => pick(back)} className="block min-h-11 w-full rounded-md text-start" aria-label={`${t('غيّر', 'Change')} ${label}: ${chosen}`}>{inner}<span className="block truncate text-sm font-semibold">{chosen}</span></button> : inner}
            </li>
          )
        })}
      </ol>

      <div key={step} className="step-in mt-6">
        {step === 0 && <>
          <Title>{t('عايز تكبّر حسابك على إيه؟', 'Which platform do you want to grow?')}</Title>
          <div className="grid grid-cols-2 gap-3">
            {tree.map((p) => (
              <button key={p.id} onClick={() => pick({ p: p.id })} className="pick flex-col !items-start !p-4 sm:flex-row sm:!items-center lg:!py-9">
                <PlatformIcon platform={p} />
                <span className="min-w-0"><strong className="block text-lg leading-snug">{tr(p, 'name')}</strong><span className="hint line-clamp-2">{p.types.map((x) => tr(x, 'name')).join(t('، ', ', '))}</span></span>
              </button>
            ))}
          </div>
        </>}

        {step === 1 && <>
          <Title back={() => pick({})}>{t(`محتاج إيه على ${platform.name_ar}؟`, `What do you need on ${tr(platform, 'name')}?`)}</Title>
          <div className="grid gap-3">
            {platform.types.map((x) => (
              <button key={x.id} onClick={() => pick({ p: platform.id, t: x.slug })} className="pick">
                <span className="grid size-12 flex-none place-items-center rounded-xl bg-brand-mist text-brand-deep"><TypeIcon name={x.icon} /></span>
                <strong className="flex-1 text-lg">{tr(x, 'name')}</strong>
                <span className="hint text-end">{t('من', 'from')} <b className="whitespace-nowrap text-ink">{price(Math.min(...x.services.map((s) => s.price)), t)}</b></span>
                <ChevronLeft className="size-5 flex-none text-soft ltr:rotate-180" />
              </button>
            ))}
          </div>
        </>}

        {step === 2 && <Services type={type} platform={platform} back={() => pick({ p: platform.id })} choose={(s) => pick({ p: platform.id, t: type.slug, s: s.id })} />}
        {step === 3 && <Details key={service.id} platform={platform} type={type} service={service} back={() => pick({ p: platform.id, t: type.slug })} />}
      </div>
    </div>
  )
}

function Title({ children, back }) {
  const { t } = useStore()
  return (
    <div className="mb-4 flex items-center gap-2">
      {back && <button onClick={back} className="icon-btn border border-line bg-white" aria-label={t('رجوع', 'Back')}><ChevronLeft className="size-5 rotate-180 ltr:rotate-0" /></button>}
      <h2 tabIndex={-1} className="text-2xl sm:text-[28px]">{children}</h2>
    </div>
  )
}

export function Facts({ s, className = '' }) {
  const { t } = useStore()
  const time = timeText(s.avg_minutes, t)
  const item = 'inline-flex items-center gap-1.5'
  return (
    <span className={`flex flex-wrap gap-x-4 gap-y-1 text-sm text-soft ${className}`}>
      <span className={`${item} ${s.refill_days ? 'font-semibold text-wa' : ''}`}><ShieldCheck className="size-4" />{refillText(s.refill_days, t)}</span>
      {s.speed && <span className={item}><Gauge className="size-4" />{t(`${s.speed} في اليوم`, `${s.speed} a day`)}</span>}
      {time && <span className={item}><Clock className="size-4" />{t('حوالي', 'About')} {time}</span>}
    </span>
  )
}

export const Price = ({ s }) => {
  const { t } = useStore()
  return <span className="flex-none text-end leading-tight">{s.old_price && <s className="block text-sm text-soft">{price(s.old_price, t)}</s>}<b className="block whitespace-nowrap text-lg">{price(s.price, t)}</b><span className="text-sm text-soft">{t('لكل 1000', 'per 1,000')}</span></span>
}

function Services({ platform, type, choose, back }) {
  const { t, tr } = useStore()
  const [safe, setSafe] = useState(false)
  const mixed = type.services.some((s) => s.refill_days) && type.services.some((s) => !s.refill_days)
  const list = type.services.filter((s) => !safe || !mixed || s.refill_days)
  return <>
    <Title back={back}>{t(`اختار نوع ${type.name_ar} ${platform.name_ar}`, `Choose your ${tr(platform, 'name')} ${tr(type, 'name').toLowerCase()}`)}</Title>
    {mixed && <label className="mb-3 inline-flex min-h-11 cursor-pointer items-center gap-2 font-medium"><input type="checkbox" checked={safe} onChange={(e) => setSafe(e.target.checked)} className="size-5 accent-brand" />{t('اعرض اللي عليه ضمان بس', 'Only show services with refill')}</label>}
    <div className="grid gap-3">
      {list.map((s) => (
        <button key={s.id} onClick={() => choose(s)} className="pick">
          <span className="min-w-0 flex-1"><strong className="block text-[17px] leading-snug">{tr(s, 'name')}</strong><Facts s={s} className="mt-1.5" /></span>
          <Price s={s} />
        </button>
      ))}
    </div>
    <p className="hint mt-3">{t('الضمان: لو العدد نقص خلال المدة، بنعوضك.', 'Refill: if the count drops within the period, we top it up.')}</p>
  </>
}

function Details({ platform, type, service: s, back }) {
  const { t, tr, data, lang } = useStore()
  const presets = [100, 500, 1000, 5000, 10000, 50000, 100000].filter((q) => q >= s.min_qty && q <= s.max_qty).slice(-5)
  const [link, setLink] = useState('')
  const [qty, setQty] = useState(String(Math.min(s.max_qty, Math.max(s.min_qty, 1000))))
  const [tried, setTried] = useState(false)
  const [sent, setSent] = useState(false)
  const q = Number(qty)
  const url = link.trim()
  const badLink = linkError(url, platform, t)
  const badQty = !Number.isInteger(q) || q < s.min_qty || q > s.max_qty ? t(`الكمية من ${num(s.min_qty)} لحد ${num(s.max_qty)}`, `Quantity from ${num(s.min_qty)} to ${num(s.max_qty)}`) : ''
  // رقم مرجعي ثابت طول ما الطلب نفسه متغيرش، فالضغط مرتين مش بيسجل طلبين
  const ref = useMemo(() => newRef(), [s.id, url, q]) // eslint-disable-line
  const total = badQty ? null : totalOf(s, q)
  const name = lang === 'ar' ? `${type.name_ar} ${platform.name_ar}: ${s.name_ar}` : `${tr(platform, 'name')} ${tr(type, 'name')}: ${tr(s, 'name')}`
  const text = [
    tr(data.settings, 'message_intro'), '',
    `${t('الخدمة', 'Service')}: ${name}`,
    `${t('الضمان', 'Refill')}: ${refillText(s.refill_days, t)}`,
    `${tr(type, 'link_label') || t('الرابط', 'Link')}: ${url}`,
    `${t('الكمية', 'Quantity')}: ${num(q)}`,
    `${t('الإجمالي', 'Total')}: ${price(total || 0, t)}`,
    `${t('رقم الطلب', 'Order ref')}: ${ref}`,
  ].join('\n').trim()
  const feats = tr(s, 'features') || []

  function send(e) {
    setTried(true)
    if (badLink || badQty) {
      e.preventDefault()
      document.getElementById(badLink ? 'o-link' : 'o-qty')?.focus()
      return
    }
    // الواتساب بيفتح فورًا، والتسجيل في الداشبورد في الخلفية ومش بيعطل العميل
    api.placeOrder({ ref, service_id: s.id, service_name: `${type.name_ar} ${platform.name_ar}: ${s.name_ar}`, link: url, quantity: q }).catch((err) => console.warn('order log failed', err?.message))
    setSent(true)
  }

  return <>
    <Title back={back}>{t('آخر خطوة: التفاصيل', 'Last step: the details')}</Title>
    <div className="card p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <PlatformIcon platform={platform} size="size-11 rounded-xl" />
        <div className="min-w-0 flex-1"><strong className="block text-[17px] leading-snug">{name}</strong><Facts s={s} className="mt-1.5" /></div>
        <Price s={s} />
      </div>
      {(tr(s, 'description') || feats.length > 0 || s.cancelable) && <div className="mt-4 border-t border-line pt-3 text-[15px]">
        {tr(s, 'description') && <p className="whitespace-pre-line">{tr(s, 'description')}</p>}
        <ul className="grid gap-1">
          {feats.map((f) => <li key={f} className="flex gap-2"><Check className="mt-1 size-4 flex-none text-wa" />{f}</li>)}
          {s.cancelable && <li className="flex gap-2"><Undo2 className="mt-1 size-4 flex-none text-wa" />{t('تقدر تلغي قبل ما التنفيذ يبدأ', 'Can be canceled before delivery starts')}</li>}
        </ul>
      </div>}

      <div className="mt-5">
        <label htmlFor="o-link" className="label">{tr(type, 'link_label') || t('الرابط', 'Link')}</label>
        <input id="o-link" className="input" dir="ltr" type="url" inputMode="url" autoComplete="off" value={link} placeholder={type.link_example} onChange={(e) => { setLink(e.target.value); setSent(false) }} aria-invalid={tried && !!badLink} aria-describedby="o-link-m" />
        <p id="o-link-m" className={tried && badLink ? 'err mt-1' : 'hint mt-1'}>{tried && badLink ? badLink : t('الحساب لازم يكون عام، ومش هنطلب كلمة السر.', 'The account must be public. We never ask for your password.')}</p>
      </div>

      <div className="mt-4">
        <label htmlFor="o-qty" className="label">{t('الكمية', 'Quantity')}</label>
        <div className="mb-2 flex flex-wrap gap-2">
          {presets.map((v) => <button key={v} type="button" aria-pressed={q === v} onClick={() => { setQty(String(v)); setSent(false) }} className={`min-h-11 rounded-xl border px-4 font-semibold ${q === v ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:bg-brand-mist'}`}>{num(v)}</button>)}
        </div>
        <input id="o-qty" className="input" type="number" inputMode="numeric" min={s.min_qty} max={s.max_qty} value={qty} onChange={(e) => { setQty(e.target.value); setSent(false) }} aria-invalid={!!badQty} aria-describedby="o-qty-m" />
        <p id="o-qty-m" className={badQty ? 'err mt-1' : 'hint mt-1'}>{badQty || t(`من ${num(s.min_qty)} لحد ${num(s.max_qty)}`, `From ${num(s.min_qty)} to ${num(s.max_qty)}`)}</p>
      </div>

      <div className="mt-5 flex items-center justify-between rounded-xl bg-brand-mist px-4 py-3"><span className="font-medium">{t('الإجمالي', 'Total')}</span><b className="font-display text-3xl leading-tight" aria-live="polite">{total === null ? '-' : price(total, t)}</b></div>
      <a href={waLink(data.settings.whatsapp_number, text)} target="_blank" rel="noopener" onClick={send} className="btn btn-wa mt-3 !min-h-13 w-full text-lg"><WhatsApp className="size-6" />{t('ابعت الطلب على الواتساب', 'Send order on WhatsApp')}</a>
      <p className="hint mt-2 text-center">{t('مفيش دفع على الموقع. هنتفق على الدفع في الواتساب.', 'No payment on this site. We arrange it on WhatsApp.')}</p>
      {sent && <p role="status" className="mt-3 rounded-xl bg-[#e2f3e9] px-4 py-3 font-medium text-[#0a5229]">{t('الرسالة اتفتحت في الواتساب. دوس إرسال هناك عشان الطلب يوصلنا.', 'Your message is open in WhatsApp. Press send there so we receive it.')}</p>}
    </div>
  </>
}
