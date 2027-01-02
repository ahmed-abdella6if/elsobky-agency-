import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { DRAGON, FLAME, VIEWBOX } from './logoPaths'

// أرقام عشوائية ثابتة: نفس الـ seed بيطلع نفس القطع كل مرة
const random = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let x = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296
}
const path = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** خط قطع بعرض width، متوسط ارتفاعه mid وبيتهز بمقدار amp */
function tearLine(seed, width, mid, amp, gap = 15) {
  const r = random(seed)
  const pts = []
  for (let x = 0; x < width + gap; x += gap * (0.45 + r())) pts.push([x, mid + Math.sin(x / 130 + seed) * amp * 0.5 + (r() - 0.5) * amp])
  return pts
}

/** حافة ورق مقطوع فوق القسم، بتركب على القسم اللي قبله. color = لون القسم نفسه */
export function TornEdge({ color, seed = 1, className = '' }) {
  const [lip, body] = useMemo(() => {
    const a = tearLine(seed, 2600, 21, 15)
    const r = random(seed + 50)
    const close = (p) => `${path(p)}L2640 60L0 60Z`
    return [close(a), close(a.map(([x, y]) => [x + (r() - 0.5) * 5, y + 4 + r() * 7]))]
  }, [seed])
  return (
    <svg className={`torn ${className}`} viewBox="0 0 2600 44" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d={lip} fill="#fbfcfd" /><path d={body} fill={color} />
    </svg>
  )
}

function holeShape(seed) {
  const r = random(seed)
  const n = 8
  const at = (a, d) => [100 + Math.cos(a) * d, 100 + Math.sin(a) * d]
  // كل لسان ورق عرضه وطوله مختلف، وطرفه متعرج مش سن
  const cuts = Array.from({ length: n }, (_, i) => ((i + (r() - 0.5) * 0.55) / n) * Math.PI * 2)
  const rim = [], flaps = []
  cuts.forEach((a, i) => {
    const end = i === n - 1 ? cuts[0] + Math.PI * 2 : cuts[i + 1]
    const w = end - a
    const base = [0, 0.3, 0.65].map((k) => at(a + w * k, k ? 62 + r() * 5 : 70 + r() * 7))
    rim.push(...base)
    const len = 80 + r() * 12
    const edge = [0.04, 0.2, 0.36, 0.52, 0.68, 0.84, 0.97].map((k) => at(a + w * k, len - Math.abs(k - 0.5) ** 2 * 34 + (r() - 0.5) * 6))
    const mid = a + w / 2
    flaps.push({ d: `${path([at(a + w * 0.03, 68), ...edge, at(end - w * 0.03, 68), at(a + w * 0.65, 62), at(a + w * 0.3, 62)])}Z`, shade: 0.03 + 0.17 * Math.max(0, Math.sin(mid + 0.5)) + r() * 0.05 })
  })
  return { rim: `${path(rim)}Z`, flaps }
}

/** خرم مقطوع في الورق، وحوافه مفرودة لبرة */
export function Hole({ seed = 1, inside = '#0d3349', flap = '#fff', className = '' }) {
  const g = useMemo(() => holeShape(seed), [seed])
  return (
    <svg className={`hole ${className}`} viewBox="0 0 200 200" aria-hidden="true">
      <g className="hole-flaps">{g.flaps.map((f) => <g key={f.d}><path d={f.d} fill={flap} /><path d={f.d} fill="#0d3349" opacity={f.shade} /></g>)}</g>
      <path d={g.rim} fill={inside} />
      <path d={g.rim} fill="none" stroke="#000" strokeOpacity=".22" strokeWidth="4" />
    </svg>
  )
}

/** ورقة عليها اللوجو بتتقطع نصين. مرة كل زيارة (كل تبويب جديد)، و ‎/?intro بيعيدها */
const KEY = 'elsobky.intro'
export function shouldIntro() {
  try {
    if (reduced()) return false
    const q = new URLSearchParams(location.search)
    if (q.has('intro')) return true
    // لينك رايح لخدمة أو قسم معين بيفتح على طول. إضافات إنستجرام وفيسبوك (fbclid, utm) مش بتمنعها
    return !q.has('p') && !location.hash && !sessionStorage.getItem(KEY)
  } catch { return false }
}
export function Intro({ onDone }) {
  // كل نص مرسوم بشكله الحقيقي جوه SVG شفاف. ممنوع clip-path على عنصر ليه خلفية هنا: Safari على الآيفون بيرسم الجزء المقصوص أسود وهو بيتحرك
  const art = useMemo(() => {
    const W = innerWidth, H = innerHeight, far = 400
    const r = random(9)
    const line = tearLine(4, 100, 50, 5, 3.2).map(([x, y]) => [(x / 100) * W, (y / 100) * H])
    const under = line.map(([x, y]) => [x, y + H * (0.005 + r() * 0.011)])
    const half = (pts, edge) => `${path([[-far, pts[0][1]], ...pts, [W + far, pts[pts.length - 1][1]], [W + far, edge], [-far, edge]])}Z`
    const h = Math.min(H * 0.34, 260)
    const top = (H - h - 72) / 2
    return {
      W, H, top, h,
      shade: half(under.map(([x, y]) => [x, y + 7]), -far), lip: half(under, -far), up: half(line, -far), down: half(under, H + far),
      bits: Array.from({ length: 16 }, (_, i) => ({ '--x': `${(r() - 0.5) * 220}px`, '--y': `${40 + r() * 260}px`, '--r': `${(r() - 0.5) * 900}deg`, insetInlineStart: `${3 + i * 6}%`, width: 6 + r() * 8, height: 4 + r() * 7, animationDelay: `${0.75 + r() * 0.25}s` })),
    }
  }, [])
  useEffect(() => {
    try { sessionStorage.setItem(KEY, '1') } catch { /* التخزين مقفول */ }
    const id = setTimeout(onDone, 1900)
    return () => clearTimeout(id)
  }, []) // eslint-disable-line
  const { W, H, top, h } = art
  const sheet = (id, d) => <>
    <defs>
      <pattern id={`tex-${id}`} width="640" height="640" patternUnits="userSpaceOnUse"><image href="/paper.webp" width="640" height="640" /></pattern>
      <clipPath id={`cut-${id}`}><path d={d} /></clipPath>
    </defs>
    <path d={d} fill="#eff2f4" /><path d={d} fill={`url(#tex-${id})`} />
    <g clipPath={`url(#cut-${id})`}>
      <svg x={(W - h) / 2} y={top} width={h} height={h} viewBox={VIEWBOX}><path fill="#2d2f30" fillRule="evenodd" d={DRAGON} /><path fill="#d9101f" d={FLAME} /></svg>
      <text x={W / 2} y={top + h + 42} fontSize="34" fill="#2d2f30">ELSOBKY</text><text x={W / 2} y={top + h + 68} fontSize="18" fill="#d9101f">AGENCY</text>
    </g>
  </>
  const box = { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid slice' }
  return (
    <div className="intro" aria-hidden="true" dir="ltr" onClick={onDone}>
      <svg className="intro-half down" {...box}>{sheet('down', art.down)}</svg>
      <svg className="intro-half up" {...box}><path d={art.shade} fill="#0b2838" opacity=".2" /><path d={art.lip} fill="#fff" />{sheet('up', art.up)}</svg>
      {art.bits.map((s, i) => <i key={i} style={s} />)}
    </div>
  )
}

const POSTER = (() => {
  // نقط كل ضلع من غير أركانه، عشان الأركان ما تطلعش سن
  const side = (sd, mid) => tearLine(sd, 100, mid, 1.8, 5).filter(([p]) => p > 4 && p < 96)
  const flip = (pts) => pts.map(([p, q]) => [q, p])
  const pts = [...side(5, 2.5), ...flip(side(7, 98)), ...side(6, 97.5).reverse(), ...flip(side(8, 2)).reverse()]
  return `polygon(${pts.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(',')})`
})()

const HERO_HOLE = 3

/** التنين طالع من الورق: راسه ومخلبه برة الخرم، وآخر جسمه بيغمق ويختفي جواه.
 * القص والضل متخزنين جوه الصورة نفسها، لأن clip-path والفلاتر المتحركة بتطلع غلط على موبايلات كتير.
 * لو HERO_HOLE اتغير لازم الصورة تتعمل من جديد. */
export function HeroArt({ className = '' }) {
  return (
    <div className={`hero-art ${className}`} aria-hidden="true">
      <div className="poster"><div className="paper-tex bg-white" style={{ clipPath: POSTER }} /></div>
      <Hole seed={HERO_HOLE} className="poster-hole" />
      <div className="dragon-window">
        <div className="layer-dragon"><div>
          <img className="dragon" src="/art/dragon.webp" alt="" width="849" height="1080" fetchPriority="high" />
          <img className="flame" src="/art/flame.webp" alt="" width="420" height="255" />
        </div></div>
      </div>
    </div>
  )
}

/** مخلبين ماسكين كارت الطلب من فوق */
export const Claws = () => <>{['start', 'end'].map((side) => <img key={side} src="/art/claw.webp" alt="" className={`claw ${side}`} />)}</>

/** الطبقات بتتحرك مع الماوس والنزول، كل واحدة بسرعة */
export function useParallax() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || reduced()) return
    let id = 0
    const v = { mx: 0, my: 0 }
    const paint = () => { id = 0; el.style.setProperty('--mx', v.mx.toFixed(3)); el.style.setProperty('--my', v.my.toFixed(3)); el.style.setProperty('--sy', Math.min(scrollY, 900)) }
    const ask = () => { if (!id) id = requestAnimationFrame(paint) }
    const move = (e) => { if (e.pointerType !== 'mouse') return; v.mx = e.clientX / innerWidth - 0.5; v.my = e.clientY / innerHeight - 0.5; ask() }
    const scroll = () => { if (scrollY < 1000) ask() }
    el.addEventListener('pointermove', move)
    addEventListener('scroll', scroll, { passive: true })
    return () => { cancelAnimationFrame(id); el.removeEventListener('pointermove', move); removeEventListener('scroll', scroll) }
  }, [])
  return ref
}

/** بيظهر لما توصله بالنزول. ظاهر من الأول لو هو أصلًا في الشاشة */
export function Reveal({ as: Tag = 'div', delay = 0, className = '', ...rest }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (reduced() || el.getBoundingClientRect().top < innerHeight) return
    el.classList.add('rv-wait')
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting || e.boundingClientRect.top < 0) { el.classList.remove('rv-wait'); io.disconnect() } }, { rootMargin: '0px 0px -8% 0px' })
    io.observe(el)
    return () => { io.disconnect(); el.classList.remove('rv-wait') }
  }, [])
  return <Tag ref={ref} className={`rv ${className}`} style={{ '--rv': `${delay}ms` }} {...rest} />
}

/** رقم بيعدّ لحد القيمة الجديدة */
export function useCount(value) {
  const [shown, setShown] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    if (value === null || from.current === null || reduced()) { from.current = value; setShown(value); return }
    const a = from.current
    const t0 = performance.now()
    let id = requestAnimationFrame(function tick(now) {
      const k = Math.min(1, Math.max(0, now - t0) / 450)
      const v = k === 1 ? value : Math.round(a + (value - a) * (1 - (1 - k) ** 3))
      from.current = v
      setShown(v)
      if (k < 1) id = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(id)
  }, [value])
  return shown
}
