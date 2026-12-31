// بيانات البداية: بتستخدم في المعاينة المحلية قبل ربط Supabase، ونفسها موجودة في ملف الـ SQL.
export const settings = {
  id: 1,
  name: 'ELSOBKY AGENCY',
  whatsapp_number: '01204117848',
  phone: '01204117848',
  email: '',
  instagram_url: 'https://www.instagram.com/sobky_agency',
  tiktok_url: 'https://www.tiktok.com/@sobkyagency',
  facebook_url: 'https://www.facebook.com/share/1GP6VZ1YAQ/',
  announcement_ar: '',
  announcement_en: '',
  message_intro_ar: 'أهلًا، عايز أطلب الخدمة دي:',
  message_intro_en: 'Hi, I would like to order this service:',
  working_hours_ar: '',
  working_hours_en: '',
  whatsapp_float: true,
}

const P = (id, name_ar, name_en, color, link_hosts, is_active = true) => ({ id, name_ar, name_en, icon: id, color, link_hosts, is_active })
export const platforms = [
  P('tiktok', 'تيك توك', 'TikTok', '#111111', ['tiktok.com']),
  P('instagram', 'إنستجرام', 'Instagram', '#c62f72', ['instagram.com']),
  P('facebook', 'فيسبوك', 'Facebook', '#1666d8', ['facebook.com', 'fb.watch', 'fb.com']),
  P('telegram', 'تليجرام', 'Telegram', '#1683b8', ['t.me', 'telegram.me']),
  P('youtube', 'يوتيوب', 'YouTube', '#d31818', ['youtube.com', 'youtu.be'], false),
  P('snapchat', 'سناب شات', 'Snapchat', '#f5e400', ['snapchat.com'], false),
].map((p, i) => ({ ...p, sort_order: i + 1 }))

const T = (id, platform_id, slug, name_ar, name_en, link_label_ar, link_label_en, link_example) => ({ id, platform_id, slug, icon: slug, name_ar, name_en, link_label_ar, link_label_en, link_example, is_active: true, sort_order: id })
export const types = [
  T(1, 'tiktok', 'followers', 'متابعين', 'Followers', 'رابط الحساب', 'Profile link', 'https://www.tiktok.com/@name'),
  T(2, 'tiktok', 'likes', 'لايكات', 'Likes', 'رابط الفيديو', 'Video link', 'https://www.tiktok.com/@name/video/123'),
  T(3, 'tiktok', 'views', 'مشاهدات', 'Views', 'رابط الفيديو', 'Video link', 'https://www.tiktok.com/@name/video/123'),
  T(4, 'tiktok', 'package', 'باقات تفاعل', 'Engagement packages', 'رابط الفيديو', 'Video link', 'https://www.tiktok.com/@name/video/123'),
  T(5, 'instagram', 'followers', 'متابعين', 'Followers', 'رابط الحساب', 'Profile link', 'https://www.instagram.com/name'),
  T(6, 'instagram', 'likes', 'لايكات', 'Likes', 'رابط البوست أو الريل', 'Post or reel link', 'https://www.instagram.com/p/123'),
  T(7, 'facebook', 'views', 'مشاهدات', 'Views', 'رابط الفيديو', 'Video link', 'https://www.facebook.com/watch/?v=123'),
  T(8, 'telegram', 'members', 'أعضاء', 'Members', 'رابط القناة أو الجروب', 'Channel or group link', 'https://t.me/channel'),
]

const rows = [
  // id, type, ar, en, price, min, max, avg minutes, refill days (-1 = lifetime), speed/day, cancelable, featured
  [101, 1, 'سرعة 10 آلاف في اليوم', '10K a day', 20, 10, 500000, 162, 0, '10K', 0, 0],
  [102, 1, 'اقتصادي', 'Economy', 23, 10, 100000, 3775, 0, '100K', 1, 0],
  [103, 1, 'بضمان 10 أيام', '10-day refill', 25, 10, 100000, null, 10, '100K', 1, 0],
  [104, 1, 'بضمان 15 يوم', '15-day refill', 28, 10, 100000, null, 15, '100K', 1, 0],
  [105, 1, 'بضمان 30 يوم', '30-day refill', 30, 10, 100000, null, 30, '100K', 1, 1],
  [115, 1, 'جودة عالية', 'High quality', 25, 30, 1000000, 94, 0, '50K', 1, 0],
  [116, 1, 'تنفيذ فوري', 'Instant completion', 27, 30, 1000000, 59, 0, '', 0, 0],
  [117, 1, 'كميات كبيرة (حسابات آلية)', 'Bulk (bot accounts)', 30, 10, 20000000, 23, 0, '30K', 0, 0],
  [106, 2, 'بداية فورية', 'Instant start', 8, 50, 500000, 78, 0, '10K', 0, 1],
  [107, 2, 'جودة عالية', 'High quality', 9, 10, 5000, 419, 0, '30K', 0, 0],
  [108, 2, 'جودة عالية بضمان 30 يوم', 'High quality, 30-day refill', 10, 10, 5000, 70, 30, '30K', 0, 0],
  [110, 2, 'جودة عالية بضمان 90 يوم', 'High quality, 90-day refill', 12, 10, 5000, null, 90, '30K', 0, 0],
  [109, 2, 'جودة عالية بضمان 60 يوم', 'High quality, 60-day refill', 13, 10, 5000, null, 60, '30K', 0, 0],
  [112, 2, 'جودة عالية بضمان مدى الحياة', 'High quality, lifetime refill', 14, 10, 5000, 2, -1, '30K', 0, 0],
  [111, 2, 'جودة عالية بضمان سنة', 'High quality, 365-day refill', 15, 10, 5000, null, 365, '30K', 0, 0],
  [118, 3, 'سريعة جدًا', 'Very fast', 1, 100, 100000, 93, 0, '', 1, 0],
  [119, 3, 'سرعة 10 مليون في اليوم', '10M a day', 1.5, 100, 100000, 5133, 0, '10M', 0, 0],
  [120, 4, 'مشاهدات ولايكات وتعليقات ومشاركات', 'Views, likes, comments and shares', 6, 10000, 1000000, 1727, -1, '', 0, 0],
  [121, 5, 'حسابات حقيقية', 'Real accounts', 130, 10, 500000, 98, 0, '', 0, 0],
  [122, 5, 'حسابات حقيقية بضمان 30 يوم', 'Real accounts, 30-day refill', 140, 10, 500000, 909, 30, '', 0, 1],
  [123, 5, 'متابعين عرب من الإعلانات', 'Arab followers from ads', 220, 10, 100000, 1259, 0, '', 0, 0],
  [124, 6, 'لايكات عربية', 'Arab likes', 75, 10, 50000, 12, 0, '', 0, 0],
  [113, 7, 'سرعة عالية', 'High speed', 2, 100, 5000000, 113, 0, '', 0, 0],
  [114, 8, 'بضمان 90 يوم', '90-day refill', 6, 10, 1000000, 24, 90, '50K-100K', 0, 1],
]
export const services = rows.map(([id, type_id, name_ar, name_en, price, min_qty, max_qty, avg_minutes, refill_days, speed, c, f], i) => ({
  id, type_id, name_ar, name_en, description_ar: '', description_en: '', features_ar: [], features_en: [],
  price, old_price: null, min_qty, max_qty, avg_minutes, refill_days, speed, cancelable: !!c, is_featured: !!f, is_active: true, sort_order: i + 1,
}))
