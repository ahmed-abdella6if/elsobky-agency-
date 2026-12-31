import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && key && !url.includes('YOUR-PROJECT'))
// المفتاح العام بس هو اللي بيستخدم في المتصفح، والحماية كلها في قاعدة البيانات (RLS).
export const supabase = isSupabaseConfigured ? createClient(url, key) : null
// من غير Supabase، الداشبورد بتفتح للتجربة على جهازك بس، وعمرها ما تفتح كده على الموقع المنشور.
export const isDemo = !isSupabaseConfigured && import.meta.env.DEV
