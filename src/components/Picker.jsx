import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, ChevronLeft, Undo2 } from 'lucide-react'
import { api } from '../lib/api'
import { linkError, newRef, num, orderName, price, serviceLabel, totalOf, waLink } from '../lib/format'
import { useStore } from '../lib/store'
import { PlatformIcon, TypeIcon, WhatsApp } from './Icons'
import { Hole, useCount } from './Paper'

/** من غير متاهة: منصة، بعدها نوع، بعدها خدمة، بعدها التفاصيل. الاختيار محفوظ في اللينك فزرار الرجوع شغال. */
export default function Picker({ tree }) {
  const { t, tr, lang, data } = useStore()
  const [params, setParams] = useSearchParams()
  const platform = tree.find((p) => p.id === params.get('p'))
  const type = platform?.types.find((x) => x.slug === params.get('t') && !x.direct_whatsapp)
  // القسم اللي فيه خدمة واحدة بيدخل على التفاصيل على طول
  const single = type?.services.length === 1
  const service = single ? type.services[0] : type?.services.find((x) => String(x.id) === params.get('s'))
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
    [t('النوع', 'Type'), type && (single ? serviceLabel(type, service, lang) : tr(type, 'name')), { p: platform?.id }],
    [t('الخدمة', 'Service'), service && tr(service, 'name'), { p: platform?.id, t: type?.slug }],
    [t('التفاصيل', 'Details'), null, null],
  ].map((x, i) => [...x, i]).filter((x) => !single || x[3] !== 2)

  return (
    <div ref={box} id="order" className="scroll-mt-3">
      <ol className={`grid gap-2 ${single ? 'grid-cols-3' : 'grid-cols-4'}`} aria-label={t('خطوات الطلب', 'Order steps')}>
        {steps.map(([label, chosen, back, i]) => {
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
            {tree.map((p, i) => (
              <button key={p.id} onClick={() => pick({ p: p.id })} className="pick flex-col !items-start !p-4 sm:flex-row sm:!items-center lg:!py-9">
                <span className="popped"><Hole seed={60 + i} flap="#f4f8fa" /><PlatformIcon platform={p} live order={i} size="size-16 rounded-[20px]" icon="size-9" /></span>
                <span className="min-w-0"><strong className="block text-lg leading-snug">{tr(p, 'name')}</strong><span className="hint line-clamp-2">{p.types.map((x) => tr(x, 'name')).join(t('، ', ', '))}</span></span>
              </button>
            ))}
          </div>
        </>}

        {step === 1 && <>
          <Title back={() => pick({})}>{t(`محتاج إيه على ${platform.name_ar}؟`, `What do you need on ${tr(platform, 'name')}?`)}</Title>
          <div className="grid gap-3">
            {platform.types.map((x, i) => x.direct_whatsapp ? (
              <a key={x.id} href={waLink(data.settings.whatsapp_number, t(`أهلًا، عايز أعرف تفاصيل ${x.name_ar} على ${platform.name_ar}.`, `Hi, I would like to know more about ${tr(platform, 'name')} ${tr(x, 'name').toLowerCase()}.`))} target="_blank" rel="noopener" className="pick">
                <PlatformIcon platform={platform} live order={i} size="size-14 rounded-2xl"><TypeIcon name={x.icon} className="size-7" /></PlatformIcon>
                <strong className="flex-1 text-lg">{tr(x, 'name')}</strong>
                <span className="inline-flex items-center gap-2 font-semibold text-wa"><WhatsApp />{t('كلمنا', 'Chat')}</span>
              </a>
            ) : (
              <button key={x.id} onClick={() => pick({ p: platform.id, t: x.slug })} className="pick">
                <PlatformIcon platform={platform} live order={i} size="size-14 rounded-2xl"><TypeIcon name={x.icon} className="size-7" /></PlatformIcon>
                <strong className="flex-1 text-lg">{x.services.length === 1 ? serviceLabel(x, x.services[0], lang) : tr(x, 'name')}</strong>
                <span className="hint text-end">{t('من', 'from')} <b className="whitespace-nowrap text-ink">{price(Math.min(...x.services.map((s) => s.price)), t)}</b></span>
                <ChevronLeft className="size-5 flex-none text-soft ltr:rotate-180" />
              </button>
            ))}
          </div>
        </>}

        {step === 2 && <Services type={type} platform={platform} back={() => pick({ p: platform.id })} choose={(s) => pick({ p: platform.id, t: type.slug, s: s.id })} />}
        {step === 3 && <Details key={service.id} platform={platform} type={type} service={service} back={() => pick(single ? { p: platform.id } : { p: platform.id, t: type.slug })} />}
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

export const Price = ({ s }) => {
  const { t } = useStore()
  return <span className="flex-none text-end leading-tight">{s.old_price && <s className="block text-sm text-soft">{price(s.old_price, t)}</s>}<b className="block whitespace-nowrap text-lg">{price(s.price, t)}</b><span className="text-sm text-soft">{t('لكل 1000', 'per 1,000')}</span></span>
}

function Services({ platform, type, choose, back }) {
  const { t, tr, lang } = useStore()
  return <>
    <Title back={back}>{t(`اختار نوع ${type.name_ar} ${platform.name_ar}`, `Choose your ${tr(platform, 'name')} ${tr(type, 'name').toLowerCase()}`)}</Title>
    <div className="grid gap-3">
      {type.services.map((s) => (
        <button key={s.id} onClick={() => choose(s)} className="pick">
          <span className="min-w-0 flex-1"><strong className="block text-lg leading-snug">{serviceLabel(type, s, lang)}</strong></span>
          <Price s={s} />
        </button>
      ))}
    </div>
  </>
}

// كيبورد الموبايل العربي بيكتب ٢٠٠٠، فبنحولها لـ 2000
const digits = (v) => v.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '')

function Details({ platform, type, service: s, back }) {
  const { t, tr, data, lang } = useStore()
  const example = Math.min(s.max_qty, Math.max(s.min_qty, 2000))
  const [link, setLink] = useState('')
  const [qty, setQty] = useState('')
  const [left, setLeft] = useState(false)
  const [tried, setTried] = useState(false)
  const [sent, setSent] = useState(false)
  const q = Number(qty)
  const url = link.trim()
  const badLink = linkError(url, platform, t)
  const badQty = !Number.isInteger(q) || q < s.min_qty || q > s.max_qty ? t(`الكمية من ${num(s.min_qty)} لحد ${num(s.max_qty)}`, `Quantity from ${num(s.min_qty)} to ${num(s.max_qty)}`) : ''
  // التنبيه مش بيظهر وهو لسه بيكتب، إلا لو عدّى الحد الأقصى
  const showQty = !!badQty && (tried || left || q > s.max_qty)
  // رقم مرجعي ثابت طول ما الطلب نفسه متغيرش، فالضغط مرتين مش بيسجل طلبين
  const ref = useMemo(() => newRef(), [s.id, url, q]) // eslint-disable-line
  const total = badQty ? null : totalOf(s, q)
  const shown = useCount(total)
  const name = serviceLabel(type, s, lang)
  const text = [
    tr(data.settings, 'message_intro'), '',
    `${t('الخدمة', 'Service')}: ${name} - ${tr(platform, 'name')}`,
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
    api.placeOrder({ ref, service_id: s.id, service_name: orderName(platform, type, s), link: url, quantity: q }).catch((err) => console.warn('order log failed', err?.message))
    setSent(true)
  }

  return <>
    <Title back={back}>{t('آخر خطوة: التفاصيل', 'Last step: the details')}</Title>
    <div className="card p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <PlatformIcon platform={platform} size="size-11 rounded-xl" />
        <div className="min-w-0 flex-1"><strong className="block text-lg leading-snug">{name}</strong><span className="hint">{tr(platform, 'name')}</span></div>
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
        <label htmlFor="o-qty" className="label">{t('اكتب العدد اللي انت عايزه', 'How many do you want?')}</label>
        <input id="o-qty" className="input !min-h-14 !text-xl font-bold placeholder:font-normal" type="text" inputMode="numeric" autoComplete="off" maxLength={10} placeholder={t(`مثال: ${example}`, `e.g. ${example}`)} value={qty} onChange={(e) => { setQty(digits(e.target.value)); setSent(false) }} onBlur={() => qty && setLeft(true)} aria-invalid={showQty} aria-describedby="o-qty-m" />
        <p id="o-qty-m" className={showQty ? 'err mt-1' : 'hint mt-1'}>{showQty ? badQty : t(`أي عدد من ${num(s.min_qty)} لحد ${num(s.max_qty)}`, `Any number from ${num(s.min_qty)} to ${num(s.max_qty)}`)}</p>
      </div>

      <div className="mt-5 flex items-center justify-between rounded-xl bg-brand-mist px-4 py-3"><span className="font-medium">{t('الإجمالي', 'Total')}</span><b className="font-display text-3xl leading-tight tabular-nums"><span aria-hidden="true">{total === null || shown === null ? '-' : price(shown, t)}</span><span className="sr-only" aria-live="polite">{total === null ? '' : price(total, t)}</span></b></div>
      <a href={waLink(data.settings.whatsapp_number, text)} target="_blank" rel="noopener" onClick={send} className="btn btn-wa mt-3 !min-h-13 w-full text-lg"><WhatsApp className="size-6" />{t('ابعت الطلب على الواتساب', 'Send order on WhatsApp')}</a>
      <p className="hint mt-2 text-center">{t('مفيش دفع على الموقع. هنتفق على الدفع في الواتساب.', 'No payment on this site. We arrange it on WhatsApp.')}</p>
      {sent && <p role="status" className="mt-3 rounded-xl bg-[#e2f3e9] px-4 py-3 font-medium text-[#0a5229]">{t('الرسالة اتفتحت في الواتساب. دوس إرسال هناك عشان الطلب يوصلنا.', 'Your message is open in WhatsApp. Press send there so we receive it.')}</p>}
    </div>
  </>
}
