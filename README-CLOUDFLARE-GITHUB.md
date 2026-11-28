# دليل ربط المنصة مع GitHub و Cloudflare Pages وقاعدة بيانات Cloudflare D1

تمت إزالة الارتباط بـ Firebase نهائياً، وإعادة بناء المنصة لتعمل بتكامل كامل بين **GitHub** و **Cloudflare Pages** وقاعدة بيانات **Cloudflare D1** للكتابة والتخزين الدائم، مع نظام نسخ احتياطي تلقائي يمنع ضياع أي بيانات أو فصول.

---

## 1. رفع المشروع إلى مستودع GitHub

المستودع المستهدف: `https://github.com/bweb-master/digital-innovation`

نفذ الأوامر التالية داخل مجلد المشروع بعد فك الضغط (أو من الطرفية):

```bash
git init
git add .
git commit -m "Migrate to GitHub + Cloudflare Pages + D1 database"
git branch -M main
git remote add origin https://github.com/bweb-master/digital-innovation.git
git push -u origin main
```

---

## 2. ربط المستودع مع Cloudflare Pages

1. افتح لوحة تحكم Cloudflare: `https://dash.cloudflare.com/`
2. اذهب إلى **Workers & Pages** -> **Create application** -> **Pages** -> **Connect to Git**.
3. اختر مستودع **bweb-master/digital-innovation**.
4. في إعدادات البناء (Build settings):
   - **Framework preset**: `Vite` (أو None)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
5. اضغط **Save and Deploy**.

---

## 3. إنشاء وربط قاعدة بيانات Cloudflare D1 للكتابة والتخزين

1. من القائمة الجانبية في Cloudflare، اذهب إلى **Storage & Databases** -> **D1 SQL Database** -> **Create**.
2. أنشئ قاعدة بيانات باسم: `digital-innovation-db`.
3. بعد الإنشاء، اذهب إلى مشروعك في **Pages** (`digital-innovation`) -> **Settings** -> **Bindings** -> **Add** -> **D1 database**:
   - **Variable name**: `DB` (مهم جداً أن يكون الاسم `DB` بالضبط)
   - **D1 database**: اختر `digital-innovation-db`
4. (اختياري - حيث تنشئ المنصة الجداول تلقائياً عند أول زيارة، أو يمكنك تنفيذ `schema.sql` من تبويب **Console** في D1 أو عبر Wrangler):
   ```bash
   npx wrangler d1 execute digital-innovation-db --remote --file=schema.sql
   ```
5. أعد نشر الموقع (**Retry deployment** أو ادفع أي تحديث لـ GitHub) لتتفعل رابطة `DB`.

---

## 4. تأمين حسابات المشرفين (متغيرات البيئة)

في إعدادات المشروع على Cloudflare Pages -> **Settings** -> **Environment variables**:
- أضف المتغير السري (Secret):
  - `ADMIN_PASSCODE`: كلمة المرور الخاصة بحسابات المشرف الرئيسي (`bwebtice@gmail.com` و `classevirtuelle6@gmail.com`).
  - *(ملاحظة)*: إذا لم تضف `ADMIN_PASSCODE`، فستطلب المنصة عند أول تسجيل دخول للمشرف الرئيسي تعيين كلمة مرور تأسيسية تُشفّر وتُحفظ مباشرة داخل قاعدة بيانات D1.
- (اختياري) أضف `GEMINI_API_KEY` إذا أردت تفعيل المساعد الذكي السحابي.

---

## 5. حماية البيانات والنسخ الاحتياطي التلقائي

- كل تعديل في المقررات أو معلومات المنصة يحفظ **نسخة احتياطية تلقائية** في جدول `platform_backups` داخل قاعدة البيانات قبل الكتابة.
- يحظر الخادم أي تحديث جزئي يحذف الفصول الأربعة (`S1..S4`)، ويمكن للمشرف الرئيسي استعادة أي نسخة احتياطية سابقة بنقرة واحدة من لوحة الإدارة.
