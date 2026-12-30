# جدول تمريني

برنامج تمارين باللهجة القطرية، مع مجسم ثلاثي الأبعاد لـ 79 تمرين (رجال ونساء) والأخطاء الشائعة في كل تمرين.

- جداول جاهزة: بوش بول ليق (6 أيام)، أبر ولور (4 أيام)، خمس أيام (صدر، ظهر، ليق، أكتاف، باي وتراي).
- إيش تنصحني؟: حسب خبرتك وهدفك وأيامك يطلع لك الجدول الأنسب.
- رتّب الجدول: يوم بيوم وتمرين بتمرين.
- تسجيل الأوزان والعدات، وعدّاد راحة. كل شي ينحفظ في المتصفح نفسه.

## التشغيل

```bash
python3 -m http.server 8000
```

وافتح http://localhost:8000 . ما يحتاج بناء، ويشتغل على أي استضافة ملفات مثل GitHub Pages.

## الملفات

- `content.js`: الأسماء والشرح والجداول. أغلب التعديلات هني.
- `app.js`، `style.css`، `index.html`: الواجهة.
- `player/`: مشغّل TalktoFit، محوّل من TypeScript ومعدّل عشان يقرأ الحزم.
- `data/`: الحركات والمجسمات، مجموعة بـ `tools/pack.py`. صور `thumbs.webp` بترتيب `tools/ids.txt`.

## المصادر

الحركات والمجسمات من [talktofit-3d-exercises](https://github.com/cihataykas/talktofit-3d-exercises) (MIT، `player/LICENSE.txt`)، والأجهزة من [gym3d](https://github.com/devteamdrew/gym3d) (MIT، `data/gym3d-LICENSE.txt`)، و[three.js](https://threejs.org) (MIT).
