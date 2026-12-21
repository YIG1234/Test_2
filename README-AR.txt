Y.I.G AI V4 — Backend مستقل باستخدام Groq

المجلد public يحتوي واجهة V4 كما هي تقريباً، والملف server.js هو السيرفر المستقل.
مفتاح Groq لا يوضع أبداً في app.js أو أي ملف داخل public.

خطوات النشر المختصرة:
1) ارفع محتويات هذا المجلد إلى GitHub في مستودع جديد.
2) افتح Render وأنشئ Web Service واربطه بالمستودع.
   Build Command: npm install
   Start Command: npm start
3) أضف Environment Variables في إعدادات Render:
   GROQ_API_KEY = مفتاح Groq الخاص بك
   GROQ_MODEL = llama-3.3-70b-versatile
   ALLOWED_ORIGIN = * (للتجربة الأولى فقط؛ بعد نشر الواجهة استبدلها برابط موقعك)
4) بعد النشر سيعطيك Render رابطاً مثل https://اسم-الخدمة.onrender.com
5) افتح public/app.js وابحث عن السطر CLOUD_CHAT_ENDPOINT، واستبدل
   https://YOUR-BACKEND-URL.onrender.com/api/chat
   بالرابط الحقيقي مع /api/chat في النهاية.
6) انشر مجلد public كواجهة ثابتة على استضافة HTTPS مثل GitHub Pages أو Netlify.

اختبار السيرفر:
افتح https://رابط-الخدمة.onrender.com/api/health
المفروض يظهر JSON فيه ok: true و configured: true.

ملاحظات:
- Render المجاني قد يوقف الخدمة عند عدم الاستخدام، وأول طلب بعدها قد يتأخر.
- Groq له حدود استخدام مجانية قابلة للتغيير؛ ليس استخداماً غير محدود.
- غيّر ALLOWED_ORIGIN إلى رابط الواجهة بعد النشر لحماية واجهة الـ API من المواقع الأخرى.
- لا ترسل مفتاح Groq لأي شخص ولا تضعه في ملفات الواجهة.
