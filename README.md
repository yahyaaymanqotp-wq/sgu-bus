# SGU Bus - Organized - Vercel + Supabase

## تقسيم الملفات - كل حاجة لوحدها
```
src/
  main.tsx - نقطة البداية
  App.tsx - الرابط الرئيسي: يقرأ ?view= ويفتح الصفحة المناسبة بس
  index.css - الستايل
  lib/
    supabase.ts - الاتصال بـ Supabase + اسم الجامعة SGU
    types.ts - أنواع البيانات (Student, Line, Bus, Trip, Booking)
    utils.ts - دوال مشتركة (تواريخ، تنقل، صوت، CSV)
    qr.ts - توليد خلايا QR
  components/
    Header.tsx - الهيدر
    Qr.tsx - مكون QR
    Scanner.tsx - سكانر الكاميرا (BarcodeDetector)
  pages/
    Landing.tsx - الواجهة: 3 أبواب فقط
    OwnerPage.tsx - صاحب الشركة لوحده: طلاب + دفع + خطوط + باصات + رحلات + إعدادات
    StudentPage.tsx - الطالب لوحده: لوحته + حجز + تذكرته
    SupervisorPage.tsx - المشرف لوحده: سكان + كشف اليوم
supabase/schema.sql - جداول قاعدة البيانات
```

## الربط
- App.tsx هو اللي بيربطهم: حسب `?view=` بيفتح صفحة واحدة بس.
- `?view=owner` -> OwnerPage فقط
- `?view=student` -> StudentPage فقط
- `?view=supervisor` -> SupervisorPage فقط
- مفيش صفحة بتشوف بيانات صفحة تانية.

## التشغيل
1. Supabase: اعمل مشروع، نفذ `supabase/schema.sql` في SQL Editor، خد URL + anon key
2. Vercel: ارفع المجلد على GitHub، اعمل مشروع، حط Env:
   - VITE_SUPABASE_URL
   - VITE_SUPABASE_ANON_KEY
3. Deploy

## الدخول
- صاحب الشركة PIN: 1234
- المشرف PIN: 5555
- الطالب: كود STU-2026-XXXX + الموبايل
