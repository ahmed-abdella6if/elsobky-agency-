# ELSOBKY AGENCY

موقع خدمات سوشيال ميديا + لوحة تحكم. React + Vite + Tailwind، وقاعدة البيانات Supabase، والنشر على Vercel.
مفيش دفع على الموقع: الطلب بيتبعت على الواتساب.

## 1. Supabase

1. اعمل مشروع جديد (المنطقة Frankfurt أقرب لمصر).
2. **SQL Editor > New query**: الصق ملف `supabase/migrations/20261231000001_init.sql` كله ودوس Run.
3. **Authentication > Users > Add user**: اكتب إيميل المدير وكلمة سر قوية، وعلّم على **Auto Confirm User**.
4. **SQL Editor**: افتح `supabase/make-admin.sql`، غيّر الإيميل لإيميل المدير، ودوس Run. لازم يرجّع صف واحد.
5. **Authentication > Sign In / Providers**: اقفل **Allow new users to sign up**.
6. **Project Settings > API**: انسخ الـ Project URL والمفتاح العام (anon / publishable). متستخدمش `service_role` هنا أبدًا.

## 2. التشغيل على جهازك

```bash
cp .env.example .env   # وحط فيه الـ URL والمفتاح
npm install
npm run dev
```

الموقع: `/` ولوحة التحكم: `/admin`.
من غير `.env` الموقع بيشتغل بوضع التجربة، والتعديلات بتتحفظ في المتصفح بس. الوضع ده مش بيفتح لوحة التحكم على الموقع المنشور.

## 3. Vercel

1. ارفع الفولدر على GitHub واعمله Import (Framework: Vite).
2. ضيف `VITE_SUPABASE_URL` و `VITE_SUPABASE_ANON_KEY` في Environment Variables، وبعدها Deploy.

## الملفات

| المكان | إيه ده |
|---|---|
| `src/components/Picker.jsx` | خطوات الطلب: المنصة > النوع > الخدمة > التفاصيل |
| `src/pages/admin/` | لوحة التحكم: الطلبات، الخدمات، الأقسام، التواصل |
| `src/lib/api.js` | كل التعامل مع قاعدة البيانات |
| `src/index.css` | ألوان وخطوط الهوية |
| `supabase/` | ملفات الـ SQL |
| `prototype/` | النموذج القديم اللي اتعرض على العميل |
