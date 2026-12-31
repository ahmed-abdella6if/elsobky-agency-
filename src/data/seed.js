// بيانات البداية: بتستخدم في المعاينة المحلية قبل ربط Supabase، ونفسها موجودة في ملفات الـ SQL.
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
  P('instagram', 'إنستجرام', 'Instagram', '#c62f72', ['instagram.com']),
  P('tiktok', 'تيك توك', 'TikTok', '#111111', ['tiktok.com']),
  P('facebook', 'فيسبوك', 'Facebook', '#1666d8', ['facebook.com', 'fb.watch', 'fb.com']),
  P('youtube', 'يوتيوب', 'YouTube', '#d31818', ['youtube.com', 'youtu.be']),
  P('telegram', 'تليجرام', 'Telegram', '#1683b8', ['t.me', 'telegram.me'], false),
  P('snapchat', 'سناب شات', 'Snapchat', '#f5e400', ['snapchat.com'], false),
].map((p, i) => ({ ...p, sort_order: i + 1 }))

// platform, slug, icon, ar, en, link ar, link en, example, services: [ar, en, price per 1000, featured]
const rows = [
  ["instagram", "followers", "followers", "متابعين", "Followers", "رابط الحساب", "Profile link", "https://www.instagram.com/name", [["مصريين", "Egyptian", 140, true], ["أجانب", "Foreign", 60, false]]],
  ["instagram", "likes", "likes", "لايكات", "Likes", "رابط البوست أو الريل", "Post or reel link", "https://www.instagram.com/p/123", [["مصري", "Egyptian", 75, false], ["أجنبي", "Foreign", 20, false]]],
  ["instagram", "views", "views", "مشاهدات", "Views", "رابط البوست أو الريل", "Post or reel link", "https://www.instagram.com/p/123", [["مشاهدات", "Views", 5, false]]],
  ["instagram", "shares", "shares", "مشاركات", "Shares", "رابط البوست أو الريل", "Post or reel link", "https://www.instagram.com/p/123", [["مشاركات", "Shares", 20, false]]],
  ["tiktok", "followers", "followers", "متابعين", "Followers", "رابط الحساب", "Profile link", "https://www.tiktok.com/@name", [["مصريين", "Egyptian", 120, true], ["أجانب", "Foreign", 50, false]]],
  ["tiktok", "likes", "likes", "لايكات", "Likes", "رابط الفيديو", "Video link", "https://www.tiktok.com/@name/video/123", [["مصري", "Egyptian", 50, false], ["أجنبي", "Foreign", 15, false]]],
  ["tiktok", "views", "views", "مشاهدات", "Views", "رابط الفيديو", "Video link", "https://www.tiktok.com/@name/video/123", [["مشاهدات", "Views", 5, false]]],
  ["tiktok", "saves", "saves", "حفظ", "Saves", "رابط الفيديو", "Video link", "https://www.tiktok.com/@name/video/123", [["حفظ", "Saves", 15, false]]],
  ["tiktok", "shares", "shares", "مشاركات", "Shares", "رابط الفيديو", "Video link", "https://www.tiktok.com/@name/video/123", [["مشاركات", "Shares", 20, false]]],
  ["tiktok", "coins", "coins", "عملات", "Coins", "رابط الحساب", "Profile link", "https://www.tiktok.com/@name", [["عملات", "Coins", 700, false]]],
  ["facebook", "followers", "followers", "متابعين", "Followers", "رابط الصفحة أو الحساب", "Page or profile link", "https://www.facebook.com/page", [["مصريين", "Egyptian", 120, true], ["أجانب", "Foreign", 50, false]]],
  ["facebook", "likes", "likes", "لايكات", "Likes", "رابط البوست أو الفيديو", "Post or video link", "https://www.facebook.com/page/posts/123", [["مصري", "Egyptian", 60, false], ["أجنبي", "Foreign", 20, false]]],
  ["facebook", "views", "views", "مشاهدات", "Views", "رابط البوست أو الفيديو", "Post or video link", "https://www.facebook.com/page/posts/123", [["مشاهدات", "Views", 10, false]]],
  ["facebook", "shares", "shares", "مشاركات", "Shares", "رابط البوست أو الفيديو", "Post or video link", "https://www.facebook.com/page/posts/123", [["مشاركات", "Shares", 30, false]]],
  ["facebook", "members", "members", "أعضاء جروب", "Group members", "رابط الجروب", "Group link", "https://www.facebook.com/groups/123", [["أعضاء جروب", "Group members", 80, false]]],
  ["facebook", "ads", "ads", "إعلانات ممولة", "Sponsored ads", "الرابط", "Link", "", []],
  ["youtube", "subscribers", "followers", "مشتركين", "Subscribers", "رابط القناة", "Channel link", "https://www.youtube.com/@channel", [["مصريين", "Egyptian", 200, true]]],
  ["youtube", "views", "views", "مشاهدات", "Views", "رابط الفيديو", "Video link", "https://www.youtube.com/watch?v=123", [["مشاهدات", "Views", 40, false]]],
  ["youtube", "likes", "likes", "لايكات", "Likes", "رابط الفيديو", "Video link", "https://www.youtube.com/watch?v=123", [["لايكات", "Likes", 50, false]]],
  ["youtube", "shares", "shares", "مشاركات", "Shares", "رابط الفيديو", "Video link", "https://www.youtube.com/watch?v=123", [["مشاركات", "Shares", 40, false]]],
  ["youtube", "hours", "hours", "ساعات مشاهدة", "Watch hours", "رابط القناة", "Channel link", "https://www.youtube.com/@channel", [["ساعات مشاهدة", "Watch hours", 900, false]]],
]
export const types = rows.map(([platform_id, slug, icon, name_ar, name_en, link_label_ar, link_label_en, link_example], i) => ({
  id: i + 1, platform_id, slug, icon, name_ar, name_en, link_label_ar, link_label_en, link_example, direct_whatsapp: slug === 'ads', is_active: true, sort_order: i + 1,
}))
export const services = rows.flatMap((r, i) => r[8].map((s) => [i + 1, ...s])).map(([type_id, name_ar, name_en, price, is_featured], i) => ({
  id: 101 + i, type_id, name_ar, name_en, description_ar: '', description_en: '', features_ar: [], features_en: [],
  price, old_price: null, min_qty: 100, max_qty: 100000, cancelable: false, is_featured, is_active: true, sort_order: i + 1,
}))
