# مَشْهَد

أنشئ مشهدًا تفاعليًا باستخدام HTML وCSS وJavaScript. يمكنك تحريك رسم، أو عرض خطوات متتابعة، أو ترك الزائر يستكشف المشهد بنفسه. يتولى المشغّل أزرار التحكم والتنقّل بلوحة المفاتيح، ويحدّد المشهد ما يحدث عند كل خطوة.

**جرّب الآن:** [شبكة تفاعلية](https://mashhad.mouadh.info/interactive/) · [متتالية عددية](https://mashhad.mouadh.info/step-sequence/)

## إنشاء مشروع

استخدم الإصدار 24 من Node.js على جهاز الإنشاء. نفّذ الأوامر التالية:

```sh
git clone https://github.com/nexus-scholar/mashhad.git
cd mashhad
node mashhad.mjs create orbit --parent .. --language Arabic
node mashhad.mjs doctor ../orbit
```

افتح الملف `../orbit/mashhad/examples/interactive.html` في المتصفح وحرّك النقطة. جرّب مفاتيح الأسهم أيضًا. عدّل الملف ثم أعد تحميل الصفحة لترى النتيجة.

للمشاركة، انسخ مجلد `orbit` كاملًا حتى تبقى المسارات سليمة. يكفي وجود متصفح على جهاز العرض، ويمكن فتح المشهد دون اتصال بالإنترنت.

[الموقع](https://mashhad.mouadh.info/) · [دليل المشغّل بالإنجليزية](player.md)
