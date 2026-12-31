import { BadgeCheck, Bookmark, Clock, Coins, Eye, Globe, Heart, Megaphone, MessageCircle, Package, Play, Radio, Share2, Star, ThumbsUp, UserPlus, Users } from 'lucide-react'
import { DRAGON, FLAME, VIEWBOX } from './logoPaths'

const f = { fill: 'none', stroke: 'currentColor', strokeWidth: 2 }
const BRANDS = {
  tiktok: <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />,
  instagram: <><g {...f}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /></g><circle cx="17.3" cy="6.7" r="1.3" /></>,
  facebook: <path d="M14 13.5h2.500l1-4H14v-2c0-1.030 0-2 2-2h1.500V2.140C17.170 2.100 15.940 2 14.640 2 11.930 2 10 3.660 10 6.700v2.800H7v4h3V22h4z" />,
  telegram: <path d="M9.780 18.650l.28-4.230 7.680-6.920c.34-.31-.07-.46-.52-.19L7.740 13.300 3.640 12c-.88-.25-.89-.86.2-1.300l15.970-6.160c.73-.33 1.430.18 1.150 1.300l-2.720 12.810c-.19.91-.74 1.130-1.500.71L12.600 16.300l-1.990 1.930c-.23.23-.42.42-.83.42z" />,
  youtube: <path fillRule="evenodd" d="M21 5.400C19 5 12 5 12 5s-7 0-9 .4A3 3 0 0 0 1 7.500 31 31 0 0 0 .6 12 31 31 0 0 0 1 16.500a3 3 0 0 0 2 2.100c2 .4 9 .4 9 .4s7 0 9-.4a3 3 0 0 0 2-2.100 31 31 0 0 0 .4-4.500 31 31 0 0 0-.4-4.500 3 3 0 0 0-2-2.100zM9.800 15V9l5.600 3z" />,
  snapchat: <path d="M12 2.500c-3 0-5 2.200-5 5v2.300l-1.600-.4c-.8 0-1.200 1-.4 1.500l1.700.9c-.5 1.900-1.900 3.300-3.700 3.900-.7.300-.5 1 .2 1.300l1.800.5.500 1.300c1.500-.3 2.600 0 3.600.8 1.900 1.500 3.900 1.500 5.800 0 1-.8 2.100-1.100 3.600-.8l.5-1.300 1.800-.5c.7-.3.900-1 .2-1.300-1.800-.6-3.200-2-3.700-3.900l1.700-.9c.8-.5.400-1.500-.4-1.500l-1.600.4V7.500c0-2.800-2-5-5-5z" />,
  x: <path d="M18.244 2.250h3.308l-7.227 8.260 8.502 11.240H16.170l-5.214-6.817L4.990 21.750H1.680l7.730-8.835L1.254 2.250H8.080l4.713 6.231zm-1.161 17.520h1.833L7.084 4.126H5.117z" />,
  spotify: <g {...f} strokeWidth="2.500" strokeLinecap="round"><path d="M4 8c5.500-1.700 11.500-1 16 1.500M5 12.500c4.500-1.300 9.500-.8 13.500 1.500M6.500 16.800c3.500-1 7-.6 10.300 1.200" /></g>,
}
export const PLATFORM_ICONS = [...Object.keys(BRANDS), 'globe']

export function Brand({ name, className = 'size-5' }) {
  if (!BRANDS[name]) return <Globe className={className} aria-hidden="true" />
  return <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">{BRANDS[name]}</svg>
}
// إنستجرام ليها تدرج ألوانها الأصلي طول ما لونها متغيرش من الداشبورد، والباقي تدرجه بيطلع من لون المنصة
const INSTA_COLOR = '#c62f72'
const INSTA = 'radial-gradient(circle at 28% 108%, #fdf497 0 6%, #fd8d32 26%, #fd3f58 48%, #c32aa3 70%, #5b51d8 100%)'
function skin({ icon, color }) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
  const light = (r * 299 + g * 587 + b * 114) / 1000 > 165
  return {
    '--glow': color,
    color: light ? '#17130a' : '#fff',
    background: icon === 'instagram' && color.toLowerCase() === INSTA_COLOR ? INSTA : `linear-gradient(150deg, color-mix(in srgb, ${color} 72%, #fff), ${color} 48%, color-mix(in srgb, ${color} 80%, #000))`,
  }
}
const TikTok = ({ className }) => (
  <svg viewBox="0 0 24 24" className={`${className} overflow-visible`} aria-hidden="true">
    <g className="tk-a" fill="#25f4ee">{BRANDS.tiktok}</g><g className="tk-b" fill="#fe2c55">{BRANDS.tiktok}</g><g fill="#fff">{BRANDS.tiktok}</g>
  </svg>
)
/** live: بتلمع وبتنط لوحدها كل شوية، وorder بيخليهم ورا بعض */
export function PlatformIcon({ platform, size = 'size-12 rounded-xl', icon = 'size-6', live, order = 0, children }) {
  return (
    <span className={`app-ico ${live ? 'live' : ''} ${size}`} style={{ ...skin(platform), '--i': order }}>
      <span className="glyph">{children || (platform.icon === 'tiktok' ? <TikTok className={icon} /> : <Brand name={platform.icon} className={icon} />)}</span>
    </span>
  )
}

export const TYPE_ICONS = { followers: Users, likes: Heart, views: Eye, comments: MessageCircle, shares: Share2, saves: Bookmark, members: UserPlus, coins: Coins, hours: Clock, ads: Megaphone, package: Package, live: Radio, play: Play, reactions: ThumbsUp, verified: BadgeCheck, star: Star }
export function TypeIcon({ name, className = 'size-6' }) {
  const I = TYPE_ICONS[name] || Star
  return <I className={className} aria-hidden="true" />
}

export const WhatsApp = ({ className = 'size-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M3 21l1.700-4.700A9 9 0 1 1 8 19.600z" />
    <path fill="currentColor" stroke="none" d="M9.300 7.200c-.3-.6-.6-.5-.9-.5-.8 0-1.700.9-1.700 2.200 0 1.300 1 2.600 1.100 2.800.1.200 1.900 3 4.700 4.100 2.300.9 2.800.7 3.300.7.500-.1 1.600-.7 1.800-1.300.2-.6.200-1.200.2-1.300-.1-.1-.3-.2-.6-.3l-1.800-.9c-.3-.1-.5-.1-.7.2l-.8 1c-.2.2-.3.200-.6.1-.3-.2-1.100-.4-2.100-1.300-.8-.7-1.300-1.600-1.500-1.800-.1-.3 0-.4.100-.6l.5-.5c.1-.2.200-.3.300-.5v-.5z" />
  </svg>
)

export function Mark({ className, flame = '#fb1c2b' }) {
  return (
    <svg viewBox={VIEWBOX} className={className} aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d={DRAGON} /><path fill={flame} d={FLAME} />
    </svg>
  )
}
export function Logo({ name, light }) {
  const [first, ...rest] = name.split(' ')
  return (
    <span className={`flex items-center gap-2.5 ${light ? 'text-white' : 'text-ink'}`} dir="ltr">
      <Mark className="h-11 w-auto" flame={light ? '#ff3b48' : undefined} />
      <span className="font-display text-xl font-bold leading-none">{first}{rest.length > 0 && <small className={`mt-1 block text-xs font-semibold leading-none ${light ? 'text-white' : 'text-flame'}`}>{rest.join(' ')}</small>}</span>
    </span>
  )
}
