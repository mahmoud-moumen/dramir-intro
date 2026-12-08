# AI_CONTEXT.md — صيدلية د. أمير ناجي · Intro Project

> هذا الملف مخصص لأي AI model يعمل على هذا المشروع.
> اقرأه كاملاً قبل أي تعديل.

---

## 1. ما هو هذا المشروع؟

مشروع React محلي صغير يحتوي على **intro سينمائي scroll-driven** لصيدلية "د. أمير ناجي" في السويس، مصر.
الـ intro هو الشيء الوحيد في المشروع حالياً. بعد انتهائه تظهر صفحة بيضاء فيها كلمة "Mahmoud" كـ placeholder للـ home page المستقبلية.

الكود كان مولّداً أصلاً من Base44 (AI app builder يستخدم TanStack Start + Cloudflare)، وتم استخراجه في مشروع Vite نظيف. كل أجزاء Base44/TanStack/Cloudflare/backend تم حذفها عن قصد.

---

## 2. الـ Stack

| الأداة | الإصدار | الملاحظة |
|---|---|---|
| React | 19.3.1 | JSX وليس TypeScript |
| Vite | 8.4.0 | dev server + bundler |
| Tailwind CSS | 3.4.17 | utility-first styling |
| Framer Motion | 11.18.2 | animations |
| lucide-react | 0.475.0 | icons فقط (ChevronDown, SkipForward) |
| ESLint | 10.15.0 | مع react-hooks + react-refresh plugins |

- لا يوجد router
- لا يوجد backend
- لا يوجد database
- لا يوجد TypeScript
- لا يوجد auth
- Path alias: `@` → `/src` (مضبوط في vite.config.js و jsconfig.json)

---

## 3. هيكل الملفات الكامل

```
amir-intro/
├── index.html                          ← HTML root، lang="ar" dir="rtl"، Google Fonts
├── vite.config.js                      ← Vite config + @ alias
├── jsconfig.json                       ← @ alias للـ IDE + ignoreDeprecations
├── tailwind.config.js                  ← theme extension (colors, fonts, radius)
├── postcss.config.js                   ← autoprefixer
├── eslint.config.js                    ← ESLint flat config
├── package.json
├── package-lock.json
├── public/
│   ├── favicon.svg
│   └── icons.svg
└── src/
    ├── main.jsx                        ← entry point، يعمل render لـ App داخل I18nProvider
    ├── App.jsx                         ← يعرض CinematicEntrance + صفحة Mahmoud البيضاء
    ├── index.css                       ← Tailwind layers + CSS variables + animate-float keyframes
    ├── assets/
    │   ├── hero.png
    │   ├── vite.svg
    │   └── entry/                      ← (فارغ حالياً) ضع هنا street.* أو interior.* لاستبدال الـ SVG scenes
    ├── components/
    │   └── entrance/
    │       ├── CinematicEntrance.jsx   ← الـ controller الرئيسي للـ intro
    │       ├── StreetScene.jsx         ← مشهد الشارع الليلي
    │       ├── InteriorScene.jsx       ← مشهد داخل الصيدلية
    │       └── entryAssets.js          ← image slots (يستبدل الـ SVG بصور حقيقية لو وُجدت)
    └── i18n/
        ├── dictionary.js               ← قاموس عربي/إنجليزي
        └── I18nProvider.jsx            ← Context + useI18n hook
```

---

## 4. كيف يعمل الـ Intro؟

### الـ Progress Value (p)
- `CinematicEntrance` يحتفظ بقيمة `p` من `0` إلى `1`
- `p` تتقدم عبر: scroll (wheel) / touch (swipe up) / keyboard (ArrowDown, PageDown, Space) / auto-advance بعد 2 ثانية من عدم التفاعل (كل 45ms يضيف 0.011)

### الـ Phases المشتقة من p

| المتغير | نطاق p | الوصف |
|---|---|---|
| `push` | 0.1 → 0.56 | الكاميرا تتقدم نحو الباب |
| `doorOpen` | 0.48 → 0.68 | الأبواب الزجاجية تنفتح |
| `interiorIn` | 0.62 → 0.80 | داخل الصيدلية يظهر |
| `wash` | 0.90 → 1.00 | white wash للانتقال للصفحة التالية |

### دورة حياة الـ Component (phase)
```
"pending" → "play" → "leave" → "done"
```
- `pending`: شاشة سوداء مع نص تحميل (ثواني وندخّلك)
- `play`: الـ intro يعمل
- `leave`: fade-out (720ms)
- `done`: الـ component يُزال من الـ DOM (return null)

### sessionStorage
- المفتاح: `anp_intro_seen`
- القيمة: `"1"` بعد مشاهدة الـ intro
- الـ intro يعمل **مرة واحدة فقط per session**

### Body Scroll Lock
- أثناء الـ intro: `document.body.style.overflow = "hidden"`
- يُعاد للحالة الأصلية عند cleanup

### Reduced Motion
- لو `prefers-reduced-motion: reduce` → الـ intro يتخطى بعد 2.2 ثانية تلقائياً

---

## 5. الـ Scenes

### StreetScene.jsx
- **Props**: `push` (0-1), `doorOpen` (0-1)
- مشهد ليلي مرسوم بـ CSS/SVG: سماء دافئة، مباني بعيدة، مصابيح شارع، bokeh، واجهة الصيدلية مع لافتة خضراء متوهجة وأبواب زجاجية تنزلق
- لو وُجد ملف `src/assets/entry/street.*` → يستبدل الـ SVG تلقائياً

### InteriorScene.jsx
- **Props**: `enter` (0-1)
- داخل الصيدلية: أبيض وبرتقالي، إضاءة سقف، رفوف دواء على الجانبين (perspective 3D)، كاونتر، أرضية بلاط
- لو وُجد ملف `src/assets/entry/interior.*` → يستبدل الـ CSS تلقائياً

### entryAssets.js
- يستخدم `import.meta.glob` لاكتشاف الصور في `src/assets/entry/`
- الأسماء المدعومة: `street`, `interior`
- الامتدادات: jpg, jpeg, png, webp

---

## 6. الـ i18n

- اللغة الافتراضية: **العربية** (ar) مع `dir="rtl"`
- `useI18n()` يعطي: `{ t, lang, setLang, toggle, pick, dir }`
- `t("key")` تجلب النص من `dictionary.js`
- المفاتيح الموجودة:
  - `entrance.hint` → "اسحب لتحت وادخل" / "Scroll down to enter"
  - `entrance.skip` → "تخطي" / "Skip"
  - `entrance.loading` → "ثواني وندخّلك" / "One second…"

---

## 7. الـ Brand Colors

| الاسم | الكود |
|---|---|
| Orange | `#F26A0F` |
| Gold | `#F2A900` |
| Light Gold | `#FFD9A8` |
| Background | `hsl(24 100% 98%)` |
| Foreground | `hsl(22 14% 11%)` |

---

## 8. CSS Variables & Fonts

```css
--background: 24 100% 98%;
--foreground: 22 14% 11%;
--border: 26 45% 90%;
--radius: 1.5rem;
--font-heading: "Cairo", "Plus Jakarta Sans", ...
--font-body: "Cairo", "Plus Jakarta Sans", ...
```
- في `lang="en"`: Plus Jakarta Sans يكون أول
- Google Fonts محملة في `index.html`: Cairo (400,600,700,800) + Plus Jakarta Sans (400,500,600,700)

---

## 9. سجل التعديلات (Changelog)

### Commit: `df5408a` — initial: cinematic entrance working + eslint & jsconfig fixes

التعديلات التي تمت:

#### أ) إصلاح أخطاء ESLint في `CinematicEntrance.jsx` (5 أخطاء):

1. **`useRef(Date.now())` → `useRef(0)`**
   - السبب: `Date.now()` impure function في render
   - الحل: نقل `lastInput.current = Date.now()` لداخل `useEffect` الأول

2. **`let seen = false` → `let seen;`**
   - السبب: القيمة الأولانية `false` لا تُستخدم (تُستبدل فوراً في الـ try)
   - الحل: تعريف بدون قيمة أولانية

3. **`catch (e)` → `catch { }` (مرتين)**
   - السبب: `no-unused-vars` — متغير الـ error غير مستخدم
   - الحل: optional catch binding (ES2019)

4. **`setPhase()` مباشرة في effect body**
   - السبب: `react-hooks/set-state-in-effect` rule
   - الحل: إضافة `// eslint-disable-next-line react-hooks/set-state-in-effect` لأن الـ pattern مقصود ومقبول هنا

#### ب) إصلاح تحذير TypeScript في `jsconfig.json`:

- إضافة `"ignoreDeprecations": "6.0"` لإسكات تحذير deprecation الخاص بـ `baseUrl` في TypeScript 6+
- الـ `@` alias لا يزال يعمل بشكل طبيعي

---

### Commit: `d522f42` — docs: add AI_CONTEXT.md

- إنشاء ملف `AI_CONTEXT.md` كمرجع شامل لأي AI model يعمل على المشروع

---

### Commit: `921f23f` — feat: intro plays on every visit (sessionStorage disabled)

**الملف المتأثر:** `CinematicEntrance.jsx`

- تم تعطيل منطق `sessionStorage` بالكامل
- الـ intro كان بيشتغل مرة واحدة per session بسبب `sessionStorage.getItem(SEEN_KEY)`
- دلوقتي الـ `useEffect` بيروح على طول لـ `"play"` من غير ما يسأل
- عند `finish()` مش بيحفظ حاجة في sessionStorage
- **السبب:** صاحب المشروع عايز الـ intro يظهر في كل مرة لأن شكله حلو
- **ملاحظة:** الـ `SEEN_KEY` constant لسه موجودة في الكود لو احتجنا نرجع السلوك القديم

---

### Commit: `fe35e9d` — feat: flickering windows on building SVG in StreetScene

**الملفات المتأثرة:** `src/index.css` + `src/components/entrance/StreetScene.jsx`

#### في `index.css`:
- إضافة keyframe animation جديدة `@keyframes anp-flicker`
- الـ flicker بيحاكي لمبة بايظة: إضاءة طبيعية → تخفت فجأة → ترجع → تخفت تاني
- class جديدة `.animate-flicker` بـ duration 4s

#### في `StreetScene.jsx`:
- شباكين محددين بيعملوا flicker:
  - العمارة index 2، row 1، col 1 — delay: 0s
  - العمارة index 7، row 3، col 0 — delay: 1.7s
- الـ delays مختلفة عشان يبانوا مستقلين وعشوائيين
- الشبابيك دي بتبقى مضيئة دايماً (`fill="#F2A900"`) لكن بتعمل flicker في الـ opacity

---

### Commit: `3085123` — feat: physically accurate street lamp with SVG light cone (±35° from source point)

**الملف المتأثر:** `src/components/entrance/StreetScene.jsx`

**الوصف:** إضافة عمود إنارة شارع على الجانب الأيسر (left: 2%) بضوء فيزيائي حقيقي.

**التفاصيل الفيزيائية:**
- مصدر الضوء نقطة واحدة محددة عند `(106, 71)` في الـ SVG viewBox
- الـ cone مثلث `<polygon>` بيبدأ من نقطة اللمبة بالظبط
- زاوية الـ cone: **±35°** من المحور الرأسي لتحت (half-angle طبيعي لإنارة الشارع)
- الحسابات: `tan(35°) ≈ 0.700` → على مسافة 180px لتحت، القاعدة = 126px لكل جهة
- نقاط المثلث: `(106,71)` → `(-20, 251)` → `(232, 251)`
- `radialGradient` مصدره نقطة اللمبة نفسها → الضوء يخف كلما ابتعد
- `ground glow` ellipse مركزه تحت اللمبة على الأرض مباشرة عند `(106, 251)`
- الذراع منحني `<path>` من العمود لرأس اللمبة
- العمود بيتحرك مع الـ buildings بنفس `push` animation
- الاتجاه: الذراع والضوء بيتجهوا لليمين

**ملاحظة للـ AI القادم:** لو عايز تعدل زاوية الضوء، غيّر `0.700` (= tan35°). لو عايز تعدل المسافة، غيّر `180`. الحسابات موثقة في comments داخل الكود.

---

### Commit: `fc396ae` — feat: add 3 simple stairs to storefront + remove left lamp dot

**الملف المتأثر:** `src/components/entrance/StreetScene.jsx`

#### التعديلات:
1. **إضافة 3 درجات سلالم بسيطة** تحت الـ storefront:
   - كل درجة أعرض من اللي فوقها بـ 3px على كل جانب
   - ارتفاع كل درجة 3px مع shadow تحتها يفصل بينهم
   - ألوان داكنة متدرجة من فوق لتحت

2. **حذف الدايرة المنورة على الشمال** من الـ street lamps:
   - كانت في الأصل عبارة عن دايرتين (يمين وشمال) في `flex justify-between`
   - اتشالت الشمال وفضل بس اليمين كـ element مستقل

#### ملاحظة:
- تم تجربة سلالم بـ perspective هندسي 3D ورصيف ممتد وجدار واجهة وأعمدة — كلها اترفضت من صاحب المشروع لأنها بتشتت الرؤية
- القرار النهائي: سلالم بسيطة فقط بدون أي إضافات بصرية مشتتة

---

### Commit: `3e251bf` — feat: inertia scroll, bidirectional movement, lamp flicker, remove progress bar, smooth skip

**الملفات المتأثرة:** `CinematicEntrance.jsx` + `StreetScene.jsx` + `index.css`

#### 1. Inertia Scroll (`CinematicEntrance.jsx`)
- بدل ما `advance` تحرك `p` مباشرة، دلوقتي بتضيف لـ `velocity` ref
- `tick` loop بـ `requestAnimationFrame` جوّه `advance` نفسها — بتحرك `p` وبتضرب الـ velocity في `0.85` كل frame
- الحركة smooth مع momentum زي كأنك بتتحرك فعلاً
- الـ `tick` معرفة جوّه `advance` عشان مفيش stale closure

#### 2. Bidirectional Movement
- scroll لتحت / ArrowDown / Space / swipe up → يتقدم
- scroll لفوق / ArrowUp / swipe down → يرجع للخلف
- الـ velocity بتشتغل في الاتجاهين (قيم سالبة وموجبة)

#### 3. عمود الإنارة خارج `StreetScene`
- العمود اتنقل من `StreetScene` لـ `CinematicEntrance` كـ layer مستقلة بين `StreetScene` و`InteriorScene`
- `opacity: 1 - interiorIn` → يختفي تدريجياً مع ظهور الداخل
- مش بيظهرش جوّه الصيدلية
- `interiorIn` بيتمرر كـ prop من `CinematicEntrance`

#### 4. Lamp Flicker (`index.css` + `CinematicEntrance.jsx`)
- إضافة `@keyframes anp-lamp-flicker` بتوقيتات غير منتظمة وسينمائية
- مطبقة على اللمبة والـ cone والـ ground glow معاً
- class جديدة `.animate-lamp-flicker` بـ duration 6.3s

#### 5. حذف Progress Bar
- اتشال الخط الأصفر الأفقي من أسفل الشاشة

#### 6. Smooth Skip
- زرار التخطي دلوقتي بيشغّل `skipToEnd` بدل `finish` مباشرة
- `skipToEnd` بتحرك `p` بـ `requestAnimationFrame` بخطوة `0.022` لحد ما يوصل لـ 1
- المستخدم بيشوف الـ animation كاملة بشكل smooth

#### 7. إزالة Auto-advance
- الـ `setInterval` اللي كان بيحرك `p` تلقائياً بعد 2 ثانية اتشال
- الـ intro دلوقتي بيستنى المستخدم يعمل scroll بنفسه

---

## 10. القواعد الثابتة (لا تخالفها)

1. **لا تعدّل** الـ intro animations أو timings أو visuals أو structure إلا بطلب صريح
2. **لا تضيف** libraries أو router أو backend أو TypeScript أو صفحات إضافية إلا بطلب
3. **حافظ** على دعم RTL/LTR والعربية/الإنجليزية
4. عند التعديل: **أظهر الملفات المتغيرة فقط** مع شرح جملة أو جملتين
5. الكود **بسيط ومقروء** — لا refactors أو renames غير ضرورية
6. لو في شك → **اسأل** قبل التعديل
7. **تحدث بالعربية المصرية** (المصطلحات التقنية والكود بالإنجليزي)

---

## 11. الاتجاه المستقبلي للمشروع

هذا الـ intro سيصبح مدخل موقع صيدلية كامل (frontend فقط في البداية):
- عربي مصري + إنجليزي
- ألوان البراند: أبيض وبرتقالي (#F26A0F orange, #F2A900 gold)
- زر navigation إبداعي واحد بدلاً من navbar تقليدي
- بحث "أكمل الجملة"
- سلة pharmacy-bag
- تتبع الطلب كـ journey
- عروض "open box"

**الهدف الحالي الوحيد: الـ intro يشتغل صح locally.**

---

## 12. كيف تشغّل المشروع

```bash
cd "C:\Users\Pixel store_eg\Desktop\amir-intro\amir-intro"
npm install        # لو node_modules مش موجودة
npm run dev        # dev server على http://localhost:5173
```

```bash
npm run lint       # ESLint check
npm run build      # production build
```

---

## 13. ملاحظات مهمة

- المشروع على **Windows** — استخدم Windows paths
- الـ workspace الفعلي: `C:\Users\Pixel store_eg\Desktop\amir-intro\amir-intro` (nested folder)
- `node_modules` موجودة ومثبتة
- Git مُهيأ locally مع identity: `Amir Nagy <amir@anp.local>`
- آخر commit: `3e251bf`
- عدد الـ commits: 9
