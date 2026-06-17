# مشروع شجرة العائلة — Cloudflare Pages + Supabase Free

هذا مشروع MVP جاهز:

- React + TypeScript + Vite
- Supabase Database + Auth + RLS
- نشر Static على Cloudflare Pages
- زوار يقرؤون السجلات المنشورة
- مدير واحد أو أكثر يضيفون الأشخاص والعلاقات

## التشغيل المحلي

```bash
npm install
cp .env.example .env
npm run dev
```

ضع داخل `.env`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_PUBLIC_KEY
```

## إعداد Supabase

1. ادخل إلى https://supabase.com
2. أنشئ مشروعاً جديداً.
3. افتح SQL Editor.
4. انسخ محتوى `supabase/migrations/001_family_schema.sql` وشغّله.
5. من Authentication > Users أضف المستخدم الإداري ببريدك وكلمة مرور.
6. انسخ UUID الخاص بالمستخدم.
7. شغّل هذا الاستعلام:

```sql
insert into public.admin_users (user_id)
values ('USER_UUID_HERE');
```

## إعداد متغيرات البيئة

من Supabase:

- Project Settings > API
- انسخ Project URL
- انسخ anon public key

محلياً ضعها في `.env`.

على Cloudflare Pages أضفها من:

- Settings > Environment variables
- Production
- أضف:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`

لا تستخدم `service_role key` داخل الواجهة.

## النشر على Cloudflare Pages

1. ارفع المشروع إلى GitHub.
2. ادخل إلى Cloudflare Dashboard.
3. Workers & Pages > Create application > Pages.
4. اختر Connect to Git.
5. اختر المستودع.
6. الإعدادات:
   - Framework preset: Vite أو None
   - Build command: `npm run build`
   - Build output directory: `dist`
7. أضف متغيرات البيئة.
8. Save and Deploy.

## ملاحظات مهمة

- Supabase Free قد يوقف المشروع بعد أسبوع من الخمول حسب سياسة الخطة المجانية.
- الواجهة تبقى Static وسهلة النشر.
- الحماية الحقيقية في RLS داخل Supabase، وليست في إخفاء رابط `/admin`.
