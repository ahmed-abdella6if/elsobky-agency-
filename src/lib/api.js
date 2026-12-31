import { supabase, isSupabaseConfigured, isDemo } from './supabase'

const run = async (query) => {
  const { data, error } = await query
  if (error) throw error
  return data
}
const bySort = (a, b) => a.sort_order - b.sort_order || (a.id > b.id ? 1 : -1)
const TABLES = ['platforms', 'service_types', 'services']

const remote = {
  async load() {
    const [platforms, types, services, settings] = await Promise.all([
      ...TABLES.map((t) => run(supabase.from(t).select('*').order('sort_order'))),
      run(supabase.from('site_settings').select('*').eq('id', 1).single()),
    ])
    return { platforms, types, services, settings }
  },
  insert: (table, row) => run(supabase.from(table).insert(row).select().single()),
  update: (table, id, patch) => run(supabase.from(table).update(patch).eq('id', id).select().single()),
  async remove(table, id) {
    const rows = await run(supabase.from(table).delete().eq('id', id).select('id'))
    if (!rows.length) throw new Error('NOT_DELETED')
  },
  adjustPrices: (percent, platform) => run(supabase.rpc('adjust_prices', { p_percent: percent, p_platform: platform || null })),
  placeOrder: (o) => run(supabase.rpc('place_order', { p_ref: o.ref, p_service_id: o.service_id, p_link: o.link, p_quantity: o.quantity })),
  orders: () => run(supabase.from('orders').select('id,ref,service_id,service_name,link,quantity,unit_price,total,status,note,created_at').order('created_at', { ascending: false }).limit(500)),
  async newOrders() {
    const { count, error } = await supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'new')
    if (error) throw error
    return count
  },
}

// نسخة محلية بنفس الدوال: بتحفظ في المتصفح لحد ما Supabase يتربط.
const KEY = 'elsobky.demo'
async function db() {
  const saved = isDemo && localStorage.getItem(KEY)
  if (saved) return JSON.parse(saved)
  const s = await import('../data/seed')
  return { platforms: s.platforms, service_types: s.types, services: s.services, settings: s.settings, orders: [], next: 200 }
}
const write = (d) => { if (isDemo) localStorage.setItem(KEY, JSON.stringify(d)) }
const local = {
  async load() {
    const d = await db()
    return { platforms: d.platforms, types: d.service_types, services: d.services, settings: d.settings }
  },
  async insert(table, row) {
    const d = await db()
    const saved = { id: d.next++, ...row }
    if (d[table].some((r) => r.id === saved.id || (table === 'service_types' && r.platform_id === row.platform_id && r.slug === row.slug))) throw Object.assign(new Error('duplicate'), { code: '23505' })
    d[table].push(saved)
    write(d)
    return saved
  },
  async update(table, id, patch) {
    const d = await db()
    const row = table === 'site_settings' ? d.settings : d[table].find((r) => r.id === id)
    Object.assign(row, patch)
    write(d)
    return row
  },
  async remove(table, id) {
    const d = await db()
    const used = table === 'platforms' ? d.service_types.some((t) => t.platform_id === id) : table === 'service_types' && d.services.some((s) => s.type_id === id)
    if (used) throw Object.assign(new Error('in use'), { code: '23503' })
    d[table] = d[table].filter((r) => r.id !== id)
    write(d)
  },
  async adjustPrices(percent, platform) {
    const d = await db()
    const ids = d.service_types.filter((t) => !platform || t.platform_id === platform).map((t) => t.id)
    const hit = d.services.filter((s) => ids.includes(s.type_id))
    hit.forEach((s) => { s.price = Math.max(0.01, Math.round(s.price * (100 + percent)) / 100); if (!(s.old_price > s.price)) s.old_price = null })
    write(d)
    return hit.length
  },
  async placeOrder(o) {
    const d = await db()
    const s = d.services.find((x) => x.id === o.service_id)
    d.orders.unshift({ id: d.next++, ...o, unit_price: s.price, total: (s.price * o.quantity) / 1000, status: 'new', note: '', created_at: new Date().toISOString() })
    write(d)
  },
  orders: async () => (await db()).orders,
  newOrders: async () => (await db()).orders.filter((o) => o.status === 'new').length,
}

export const api = isSupabaseConfigured ? remote : local

/** بيرتب الداتا كشجرة: منصة > نوع > خدمة. للزائر بيشيل المخفي والفاضي. */
export function buildTree({ platforms, types, services }, { all = false } = {}) {
  const on = (r) => all || r.is_active
  return platforms.filter(on).sort(bySort).map((p) => ({
    ...p,
    types: types.filter((t) => t.platform_id === p.id && on(t)).sort(bySort)
      .map((t) => ({ ...t, services: services.filter((s) => s.type_id === t.id && on(s)).sort(bySort) }))
      .filter((t) => all || t.direct_whatsapp || t.services.length),
  })).filter((p) => all || p.types.length)
}

export function errorText(e) {
  if (e?.code === '23503' || e?.code === '23001') return 'مينفعش تتحذف وفيها خدمات. احذف اللي جواها الأول، أو اخفيها.'
  if (e?.code === '23505') return 'الاسم ده موجود قبل كده.'
  if (e?.code === '23514') return 'فيه خانة قيمتها مش مقبولة. راجع البيانات.'
  if (e?.code === '42501' || e?.code === 'PGRST116' || e?.message === 'NOT_DELETED') return 'مش مسموح. سجّل دخولك تاني بحساب المدير.'
  return 'محصلش حفظ. اتأكد من النت وجرّب تاني.'
}
