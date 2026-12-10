// src/lib/supabasePublicConfig.ts
// إعدادات Supabase العامة اللي البناء بيستخدمها لما متغيرات البيئة مش موجودة
// (زي بناء Vercel من غير Environment Variables).
//
// اللي هنا هو رابط المشروع والمفتاح العام (anon) بس. المفتاح ده مصمم يبقى في
// المتصفح: هو مش بيدّي أي صلاحية لوحده، وكل الصلاحيات مفروضة في قاعدة البيانات
// بـ RLS. المفتاح ده بيقرا صفر صفوف كزائر، وما بيقدرش يكتب في orders أو
// service_requests مباشرة، وكل كتابة بتمر بدالة متحقق منها. مفتاح الخدمة
// (service_role) عمره ما يتحط هنا ولا في أي حاجة بتتحمل في المتصفح.
//
// لو متغيرات البيئة موجودة، هي اللي تكسب (شوف lib/supabase.ts).

export const SUPABASE_PUBLIC_URL_FALLBACK = 'https://lvljbyyrkhczevxkebsm.supabase.co';

export const SUPABASE_PUBLIC_ANON_KEY_FALLBACK = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx2bGpieXlya2hjemV2eGtlYnNtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwNzc2MjgsImV4cCI6MjExMTY1MzYyOH0.5CfPn8-qymHkEoyPHY6TwTkj-oKdIFzC6j8upjKH_d0';
