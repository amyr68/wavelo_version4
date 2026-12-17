# ۱. گزارش جامع ممیزی فنی، امنیتی، تجربه کاربری، سئو، کارایی، معماری، DevOps و وابستگی‌های پروژه **WaveloT.tech / Waveiot.tech B.V.**

- **تاریخ و زمان ممیزی:** `2026-12-13T03:03:30-08:00` (برابر با ۲۲ آذر ۱۴۰۵ / ۱۳ دسامبر ۲۰۲۶)
- **نام در `package.json` / `metadata.json`:** `react-example` (نسخه `0.0.0`) / `Helder — Product Launch`
- **نام محصول و شرکت در رابط کاربری:** `WaveloT.tech` / `WAVELO` / `Waveiot.tech B.V.` (ثبت‌نام‌شده در تیلبورگ هلند)
- **شناسه Commit (Git):** در دسترس نیست (پوشه `.git/` در مخزن پروژه وجود ندارد؛ ممیزی بر مبنای اسنپ‌شات کد فعلی و خروجی بیلد `dist/` انجام شده است).
- **دامنه و روش ممیزی (Read-Only):** تمامی نتایج این گزارش منحصراً از بازرسی ایستا روی سورس‌کد (`29` فایل TS/TSX به حجم `14,982` خط + `src/index.css` با `136` خط)، فایل‌های پیکربندی، `node_modules` (`183` دایرکتوری پکیج سطح بالا)، خروجی واقعی `npm run build` (`vite v8.4.2`)، اجرای خواندنی `tsc` سخت‌گیرانه، `bun audit` و بررسی غیرمخرب هدرهای HTTP روی سرور توسعه محلی (`http://127.0.0.1:3000`) استخراج شده‌اند. **هیچ تغییری در کد، پیکربندی یا وابستگی‌های پروژه ایجاد نشده است.**

---

# ۲. خلاصه مدیریتی (Executive Summary)

وب‌سایت **WaveloT.tech** یک تک‌صفحه‌ای کلاینت‌محور (**Static Client-Side SPA**) دوزبانه (`en` و `nl`) برای معرفی سخت‌افزار ردیاب چشم سقفی/مانیتوری دو-محوره (`1,080 mm`) و نمایش تعاملی سه‌بعدی آن با Three.js است. با وجود طراحی بصری حرفه‌ای، پالت رنگی منسجم (`Wave Blue` / `Dawn Ash`)، صحنه سه‌بعدی مهندسی‌شده و صفر بودن آسیب‌پذیری‌های شناخته‌شده در `bun audit`، پروژه در وضعیت فعلی **برای انتشار Production تایید نمی‌شود** و به‌طور خلاصه در **۴ محور بحرانی** با مانع روبه‌روست:

1. **شکست مستقیم مسیر محصول و جذب سرنخ (۳ یافته `P0`):** کامپوننت بازرس سخت‌افزار در صفحه محصول (`HardwareLoupeShowcase`) تصویرها، تب‌های زاویه و ذره‌بین را رندر نمی‌کند (`[FE-01]`)؛ کارت درخواست مستندات فنی (`ProductReleaseDossierCard`) منطق فرم را دارد اما کل تگ `<form>` از JSX حذف شده است (`[FE-02]`)؛ و فرم‌های خبرنامه و تماس پس از نمایش پیام موفقیت ساختگی، داده‌های ورودی کاربر را بدون ارسال به هیچ API یا دیتابیسی در حافظه پاک می‌کنند (`[FE-03]`).
2. **افشای فایل‌های داخلی در سرو Dev و شکاف امنیتی-قانونی (`P1`):** سرور توسعه فعلی (`vite --host=0.0.0.0` با `allowedHosts: true`) فایل‌هایی مانند `/report.md`، `/package.json` و `/vite.config.ts` را با کد `200 OK` سرو می‌کند و هیچ فایل پیکربندی وب‌سرور تولید (`Nginx`/`Dockerfile`/CI) برای تضمین سرو انحصاری `dist/` و اعمال هدرهای امنیتی (`CSP`, `frame-ancestors`, `HSTS`) وجود ندارد (`[DEV-01]`، `[SEC-01]`). همچنین فرم‌ها فاقد سیاست حفظ حریم خصوصی (AVG/GDPR) و حفاظت ضدربات هستند.
3. **تورم شدید خروجی بیلد (`33 MiB`) و ناکارآمدی منابع (`P1`):** **`2,648` خط کد مرده** در ۳ فایل بلااستفاده (`KinematicsExplorer.tsx`، `productSceneModels.ts`، `kinematicsSceneHelpers.ts`) همراه با **`~19 MB` فایل بی‌استفاده** (`public/assets/aistudio/` شامل ویدئوی `3.3 MB` و مدل‌های `eye_anatomy.glb` / `camera_pod`)، تکرار `4.1 MiB` تصاویر توسط پلاگین `copy-unbundled-src-assets`، `<link rel="preload">`های ناهماهنگ در `index.html` و پیش‌بارگذاری آنی `21` تصویر و مدل `4.6 MiB` (`operator.glb` بدون Draco)، زمان بارگذاری و هزینه پهنای باند را به‌شدت افزایش داده‌اند (`[ARCH-01]`، `[PERF-01]` تا `[PERF-04]`).
4. **بومی‌سازی ناقص، ناهماهنگی برند، نقض دسترس‌پذیری و انسداد SEO (`P1`):** استفاده هم‌زمان از نام‌های متناقض (`WaveloT.tech`، `Waveiot.tech B.V.`، `WAVELO`، `Helder`، و تضاد رنگ `Wave Blue` در برابر `Signal Orange`)، باقی‌ماندن رشته‌های انگلیسی در حالت هلندی (`nl`)، کنترل‌های تودرتو و نبود دسترسی صفحه‌کلید در ویجت گیمبال، سرریز موبایل کوچک `320px` و مسیریابی مبتنی بر Hash (`#product`/`#about`) بدون `robots.txt`، `sitemap.xml` و `hreflang`.

**تصویر کلی یافته‌ها:** جمع کل یافته‌های اقدام‌پذیر **۲۷ مورد** است (**`3` بحرانی P0**، **`14` زیاد P1**، **`7` متوسط P2**، **`3` کم P3**) به‌همراه **۳ ثبت اطلاعاتی (`Informational`)**. **امتیاز کلی سلامت پروژه: `48.2 / 100` (رد در گیت انتشار تا رفع `P0`ها و `[DEV-01]`).**

---

# ۳. مشخصات و فناوری‌های شناسایی‌شده پروژه

| مشخصه / دسته | مقدار واقعی شناسایی‌شده | شواهد / فایل مرجع |
|---|---|---|
| **نوع سامانه** | وب‌اپلیکیشن تک‌صفحه‌ای استاتیک (`Client-Side Rendered SPA`) | `index.html`, `src/App.tsx`, `Info.md` |
| **زبان و کامپایلر** | `TypeScript` (`^7.0.2` در `package.json`، نسخه نصب‌شده `7.0.2`)؛ `ECMAScript 2022` | `package.json:35`, `tsconfig.json:3` |
| **رابط کاربری** | `React` (`^19.0.1`، نصب‌شده `19.3.1`) و `React DOM` (`19.3.1`) | `package.json:22-23`, `node_modules/react` |
| **باندلر و سرور توسعه** | `Vite` (`^8.3.0`، نصب‌شده `8.4.2`) + `@vitejs/plugin-react` (`6.3.1`) + `esbuild` (`0.25.12`) | `package.json:17,25,32`, `vite.config.ts` |
| **استایل و طراحی** | `Tailwind CSS v4` (`4.3.5` با `@tailwindcss/vite`) + متغیرهای CSS (`Wave Blue` و `Dawn Ash`) | `src/index.css:1-136`, `package.json:15,33` |
| **موتور گرافیک سه‌بعدی** | `Three.js` (`0.187.0`) + بافت‌های پویا `HTML5 Canvas 2D` + `GLTFLoader` | `EyeTrackerScene.tsx`, `realisticOperator.ts` |
| **انیمیشن و آیکون** | `motion` (`12.43.0` via `motion/react`) + `lucide-react` (`0.546.0`) | `package.json:20-21`, `src/App.tsx:4` |
| **چندزبانه‌سازی** | دیکشنری ایستا در `src/i18n/translations.ts` (`1,144` خط؛ دو زبان `en` و `nl`) | `src/i18n/translations.ts` |
| **پکیج‌های سرور/AI بلااستفاده** | `express@4.22.3`, `@google/genai@2.32.0`, `dotenv@17.4.2`, `tsx@4.23.16`, `@types/express@4.17.25` | `package.json:14,18,19,34,36` (۰ ایمپورت در `src/`) |
| **مدیر بسته و قفل** | `Bun` (`bun.lock` به حجم `70,039` بایت؛ بدون `package-lock.json`) | ریشه مخزن |
| **بک‌اند، دیتابیس و احراز هویت** | **وجود ندارد** (Stateless Frontend؛ داده‌ها Static و فرم‌ها شبیه‌سازی‌شده در `useState`) | تاییدشده با اسکن کل `src/` و `Info.md:30-44` |
| **حجم سورس و خروجی بیلد** | `src/`: `14,982` خط TS/TSX در `29` فایل (+ `136` خط CSS)؛ خروجی `dist/`: **`33 MiB`** (`60` فایل) | اندازه‌گیری `wc -l`, `du -sh dist` |

---

# ۴. نقشه معماری و ساختار سیستم

پروژه فاقد سرور اختصاصی (`server.ts`/`server.js`) و دیتابیس است. کل اپلیکیشن از طریق `index.html` و `/src/main.tsx` بوت شده و مسیریابی را بر اساس `window.location.hash` درون `src/App.tsx` انجام می‌دهد:

```text
[کاربر / مرورگر]
   │
   ├──► /index.html ──► درخواست فونت از fonts.googleapis.com / fonts.gstatic.com (وابستگی بیرونی)
   │                ──► 5 تگ <link rel="preload"> (شامل فایل‌های غیرمصرفی Hero)
   │
   └──► /src/main.tsx (بدون <StrictMode> و بدون ErrorBoundary)
           │
           └──► /src/App.tsx (State: page = 'home'|'product'|'about', language = 'en'|'nl')
                   ├── Asset Preloader (assetPreloader.ts): دانلود آنی 21 تصویر + /models/operator.glb (4.6 MiB)
                   ├── Chrome مشترک: EyeTrackingLoader, Header (دسکتاپ + کشوی موبایل), Footer, KinematicMarquee
                   │
                   ├──► #home ──► HomePage.tsx
                   │                ├── HeroInteractiveEye.tsx (SVG تعاملی 2D + حلقه rAF نشانگر/اسکرول)
                   │                ├── EyeTrackerScene.tsx [React.lazy]
                   │                │     ├── realisticOperator.ts ──► GLTFLoader('/models/operator.glb')
                   │                │     └── eyeTrackerTextures.ts ──► CanvasTextures + 2x JPG (2.37 MB)
                   │                ├── OpticalAsciiTiles.tsx, EngineeringAccordion.tsx, SpotlightCard.tsx
                   │                └── فرم خبرنامه ──► [ناقص P0: بدون ارسال واقعی، پاک‌کردن ورودی]
                   │
                   ├──► #product ──► ProductPage.tsx
                   │                   ├── ProductDofBento.tsx (اسلایدر محور X + گیمبال فقط-اشاره‌گر)
                   │                   ├── HardwareLoupeShowcase.tsx ──► [ناقص P0: عکس، تب‌ها و ذره‌بین حذف شده]
                   │                   ├── ProductSpecMatrix.tsx (شبکه ASCII + 4 کارت مشخصات)
                   │                   └── ProductReleaseDossierCard.tsx ──► [ناقص P0: منطق فرم بدون <form>]
                   │
                   └──► #about ──► AboutPage.tsx
                                     ├── TeamScrollGallery.tsx, InteractiveLocationCard.tsx ──► Google Maps URL
                                     └── فرم تماس ──► [ناقص P0: بدون ارسال واقعی، پاک‌کردن ورودی]

[کدهای مرده بلااستفاده در src/components/ (در هیچ جا ایمپورت نشده‌اند — 2,648 خط)]
   ├── KinematicsExplorer.tsx (1,681 خط)
   ├── productSceneModels.ts (543 خط) ──► ارجاع به /models/eye_anatomy.glb و /models/camera_pod/*
   └── kinematicsSceneHelpers.ts (424 خط)
```

---

# ۵. امتیاز کلی سلامت پروژه از ۱۰۰، روش محاسبه و توضیح محدودیت‌ها

### امتیاز کل سلامت پروژه: **`48.2 / 100`** *(وضعیت: **رد در دروازه انتشار Production — Blocked**)*

### روش محاسبه دقیق (Weighted Scoring Rubric — مجموع اوزان دقیقاً ۱۰۰٪)
برای پرهیز از امتیازدهی سلیقه‌ای، ۱۰ حوزه قابل ارزیابی عینی بر اساس اهمیت تجاری، امنیتی و پایداری وزن‌گذاری شده‌اند (مجموع اوزان = `100%`). بخش‌های فاقد پیاده‌سازی به دلیل طراحی معماری (`Backend` و `Database` اختصاصی) وزن **`0%`** گرفته‌اند تا نبود آن‌ها به‌عنوان خطا باعث انحراف عدد نهایی نشود (هرچند نقص اتصال فرم‌ها به‌عنوان نقص عملیاتی و تجاری در وزن `Frontend و یکپارچگی محصول` محاسبه شده است):

$$\text{Score} = \sum_{i=1}^{10} \left( S_i \times \frac{W_i}{100} \right) = (38 \times 0.15) + (68 \times 0.15) + (42 \times 0.15) + (45 \times 0.12) + (62 \times 0.10) + (64 \times 0.08) + (50 \times 0.08) + (28 \times 0.06) + (48 \times 0.06) + (15 \times 0.05) = \mathbf{48.23}$$

- **قاعده دروازه انتشار (Release Gate):** فارغ از کیفیت بالای رندر سه‌بعدی در `EyeTrackerScene.tsx`، وجود **۳ نقص `P0` در مسیر اصلی محصول و جذب سرنخ** همراه با **`[DEV-01]` (افشای فایل‌های داخلی در سرو Dev و نبود تنظیمات Production)** به‌صورت خودکار پروژه را تا زمان رفع آن‌ها در وضعیت **غیرقابل انتشار (No-Go)** قرار می‌دهد.

### محدودیت‌های اثرگذار بر امتیازدهی و اطمینان
1. **نبود مرورگر Headless (Chromium/Playwright/Lighthouse):** هیچ‌یک از باینری‌های تست مرورگر در محیط نصب نبودند؛ بنابراین متریک‌های ران‌تایم مرورگر (**LCP، INP، CLS، FPS واقعی سه‌بعدی و تست پیکسلی Responsive**) اندازه‌گیری نشده‌اند و امتیاز `Performance` و `Responsive` صرفاً بر شواهد قطعی خروجی `vite build`، اندازه فایل‌ها و ساختار DOM/Tailwind استوار است.
2. **نبود دسترسی به کنسول ابری تولید و ابزارهای Search/Analytics:** تنظیمات واقعی Cloud Run، فایروال/CDN، گواهی TLS، Google Search Console و گزارش رنکینگ/ایندکس واقعی در دسترس نبوده‌اند (**[INFO-03]**).
3. **نبود بک‌اند و فریم‌ورک تست:** پروژه هیچ سرور، دیتابیس یا فایل تست خودکاری ندارد (`[INFO-01]`، `[TEST-01]`).

---

# ۶. جدول وضعیت حوزه‌ها

| حوزه | وضعیت | امتیاز (از ۱۰۰) | وزن | تعداد یافته‌ها *(اقدام‌پذیر / اطلاعاتی)* | میزان اطمینان |
|---|---|---:|---:|---|---|
| **۱. Frontend و یکپارچگی محصول** | بحرانی / نقص مسیر اصلی (P0) | `38` | `15%` | `6` (`3 P0, 1 P1, 2 P2`) | بالا |
| **۲. امنیت (Security)** | نیازمند پیکربندی استقرار و GDPR (P1) | `68` | `15%` | `1` (`1 P1`) | متوسط تا بالا |
| **۳. عملکرد و سرعت (Performance)** | نیازمند بهینه‌سازی باندل و رسانه (P1) | `42` | `15%` | `5` + `1` اطلاعاتی (`4 P1, 1 P2, 1 Info`) | متوسط *(بدون Lighthouse)* |
| **۴. معماری و کیفیت کد (Architecture)** | بدهی فنی بالا / ماژول‌های غول‌پیکر (P1) | `45` | `12%` | `2` (`1 P1, 1 P2`) | بالا |
| **۵. UI/UX، برند و چندزبانه** | تناقض هویت برند و نشت انگلیسی در NL (P1) | `62` | `10%` | `3` (`2 P1, 1 P3`) | بالا |
| **۶. Responsive و موبایل** | مناسب در دسکتاپ / کلیپ‌شدن ۳۲۰px (P1) | `64` | `8%` | `2` (`1 P1, 1 P2`) | متوسط *(بدون تست مرورگر)* |
| **۷. دسترس‌پذیری (Accessibility)** | نقض WCAG 2.1 Level AA (P1) | `50` | `8%` | `1` (`1 P1`) | متوسط تا بالا |
| **۸. سئو و دیده‌شدن (SEO)** | بسیار ضعیف / Hash SPA و Soft-404 (P1) | `28` | `6%` | `1` (`1 P1`) | بالا |
| **۹. DevOps، استقرار و وابستگی‌ها** | پرریسک در سرو Dev، کش و Lockfile (P1) | `48` | `6%` | `4` + `1` اطلاعاتی (`2 P1, 1 P2, 1 P3, 1 Info`) | متوسط *(بدون دسترسی Cloud)* |
| **۱۰. تست‌های خودکار و کنترل کیفیت** | فاقد کامل تست خودکار و ESLint (P2) | `15` | `5%` | `1` (`1 P2`) | بالا |
| **۱۱. Backend و Database** | فاقد سرور و دیتابیس اختصاصی | `فاقد موضوعیت` | `0%` | `1` + `1` اطلاعاتی (`1 P3, 1 Info`) | بالا *(ممیزی ایستا)* |
| **جمع کل پروژه** | **عدم تایید انتشار تا رفع P0 و P1های بحرانی** | **`48.2`** | **`100%`** | **`27` نقص (`3 P0, 14 P1, 7 P2, 3 P3`) + `3` اطلاعاتی** | **بالا در سطح کد و بیلد** |

---

# ۷. یافته‌های بحرانی و مهم (P0 و P1)

> برای جلوگیری از تکرار، شرح کامل ۱۲فیلدی هر شناسه در **بخش ۸** آمده است و در اینجا صرفاً فهرست ارجاعی اولویت‌های مسدودکننده (`P0`) و مهم (`P1`) ارائه می‌شود:

| شناسه | شدت | حوزه | خلاصه دقیق یافته | فایل‌های کلیدی |
|---|---|---|---|---|
| **[FE-01]** | `P0` | Frontend | حذف رندر عکس، تب‌های ۴ زاویه و ذره‌بین از `HardwareLoupeShowcase` | `HardwareLoupeShowcase.tsx`, `ProductPage.tsx` |
| **[FE-02]** | `P0` | Frontend | حذف کامل `<form>` از کارت دریافت مستندات (`ProductReleaseDossierCard`) | `ProductReleaseDossierCard.tsx` |
| **[FE-03]** | `P0` | Frontend | فرم‌های خبرنامه و تماس ساختگی با از دست رفتن خاموش داده (Silent Data Loss) | `HomePage.tsx`, `AboutPage.tsx` |
| **[DEV-01]** | `P1` | DevOps | افشای `/report.md` و `/package.json` در سرور Dev، `allowedHosts: true` و نبود پیکربندی `dist/` | `vite.config.ts`, سرور توسعه |
| **[SEC-01]** | `P1` | Security | نبود Security Headerها (CSP/HSTS/X-Frame-Options)، فونت خارجی GDPR و نبود حریم خصوصی | `index.html`, پاسخ سرور، فرم‌ها |
| **[ARCH-01]** | `P1` | Architecture | ۲٬۶۴۸ خط کد مرده و حدود ۱۹ MB فایل بی‌استفاده در مخزن و خروجی بیلد | `KinematicsExplorer.tsx`, `public/` |
| **[PERF-01]** | `P1` | Performance | لینک‌های `<link rel="preload">` ناهماهنگ و تکرار ۴.۱ MiB فایل بدون Hash در `dist/src/` | `index.html`, `vite.config.ts` |
| **[PERF-02]** | `P1` | Performance | پیش‌بارگذاری آنی و نامحدود ۲۱ تصویر + `4.6 MiB` `operator.glb` و دانلود تکراری موازی | `assetPreloader.ts`, `realisticOperator.ts` |
| **[PERF-03]** | `P1` | Performance | حجم `1,529.52 kB` JS (۲ هشدار Vite)، بافت‌های `2.37 MB` JPG و مدل ۴.۶ MiB بدون Draco | `dist/assets/`, `src/assets/images/` |
| **[PERF-04]** | `P1` | Performance | اجرای مداوم `rAF` و آپلود ۴ بافت Canvas در `EyeTrackerScene` بدون `IntersectionObserver` | `EyeTrackerScene.tsx` |
| **[FE-04]** | `P1` | Frontend | نبود `ErrorBoundary`، پنهان‌کردن خطای `operator.glb`، ID تکراری SVG و باگ تایمر/`BrandLogo` | `App.tsx`, `realisticOperator.ts`, `EyeTrackingLoader.tsx` |
| **[A11Y-01]** | `P1` | Accessibility | کنترل‌های تودرتو، گیمبال بدون کیبورد، نبود `Enter`/`Space` روی کارت تیم و خطا/ARIA فرم | `EngineeringAccordion.tsx`, `ProductDofBento.tsx`, `TeamScrollGallery.tsx` |
| **[RES-01]** | `P1` | Responsive | سرریز/کلیپ در `320px` (`OpticalAsciiTiles` و `ProductPage`), نبود `overflow-x-clip`, فشار در `1024px` | `OpticalAsciiTiles.tsx`, `ProductPage.tsx`, `HomePage.tsx` |
| **[SEO-01]** | `P1` | SEO | مسیریابی Hash، ناوبری `<button>`، متادیتای واحد، CSR خالص، Soft-404 و نبود Sitemap/Schema | `App.tsx`, `Header.tsx`, `Footer.tsx`, `index.html` |
| **[UI-01]** | `P1` | UI-UX | دوگانگی `WaveloT`/`Waveiot`/`Helder`، تضاد `Wave Blue`/`Signal Orange` و ایمیل `@gmail.com` | `metadata.json`, `translations.ts`, `AboutPage.tsx` |
| **[I18N-01]** | `P1` | UI-UX | متون انگلیسی سخت‌کدشده در نسخه هلندی، دیالوگ‌های 3D تک‌زبانه، نبود ذخیره زبان و `hreflang` | `translations.ts`, کامپوننت‌ها، `eyeTrackerTextures.ts` |
| **[DEP-01]** | `P1` | Other | پکیج‌های ابزار ساخت در `dependencies`، ۶ پکیج بلااستفاده و نبود `package-lock.json` (`ENOLOCK`) | `package.json`, `bun.lock` |

---

# ۸. فهرست کامل تمام یافته‌ها به تفکیک حوزه

> تمام یافته‌ها در ادامه بدون تکرار و دقیقاً با ساختار ۱۲فیلدی ثبت شده‌اند. در حوزه‌های مرتبط صرفاً به شناسه اصلی ارجاع داده شده است.

---

## ۸.۱. حوزه Frontend (`FE-01` تا `FE-06`)

### [FE-01] حذف رندر عکس‌ها، تب‌های ۴ زاویه و ذره‌بین در کامپوننت بازرس سخت‌افزار (`HardwareLoupeShowcase`)
- **حوزه:** Frontend
- **وضعیت:** مشکل قطعی
- **شدت:** بحرانی (P0)
- **اطمینان:** بالا
- **محل:** `src/components/HardwareLoupeShowcase.tsx:28-37, 400-455` و `src/pages/ProductPage.tsx:166-170`
- **شواهد:** `ProductPage.tsx:167-168` پراپ‌های `imageSrc={PRODUCT_DETAIL_IMAGE}` و `imageAlt={copy.heroImageAlt}` را به `HardwareLoupeShowcase` می‌دهد. درون فایل `HardwareLoupeShowcase.tsx:34-393` چهار تصویر (`PHOTO_SIDE`, `PHOTO_FRONT`, `PHOTO_EYE`, `PHOTO_PCCR`) و داده‌های دوزبانه `STAGES_EN`/`STAGES_NL` با مختصات دقیق پین‌ها تعریف شده‌اند؛ اما در بدنه کامپوننت (`lines 400-455`) پراپ‌های `imageSrc`/`imageAlt` دریافت نمی‌شوند، `activeStage = stages[0]` ثابت قفل شده، هیچ `<button>` انتخاب مرحله یا `<img>` و لنز ذره‌بین رندر نمی‌شود و فقط یک باکس متنی با ۴ برچسب `LENS`/`RAIL`/`BELT`/`SCREEN` نمایش داده می‌شود.
- **شرح:** در بازطراحی ناتمام، کل بخش بصری و تعاملی کامپوننت بازرسی سخت‌افزار از JSX حذف شده ولی امضای Props و آرایه‌های داده به‌طور نصفه‌کاره باقی مانده‌اند.
- **اثر و پیامد:** مهم‌ترین بخش بصری معرفی مهندسی و بزرگ‌نمایی سخت‌افزار در صفحه محصول (`#product`) عملاً خالی و غیرقابل استفاده است و به اعتبار فنی محصول آسیب مستقیم می‌زند.
- **روش بازتولید/تأیید:** ۱) مشاهده خطوط `400-455` فایل `HardwareLoupeShowcase.tsx`. ۲) ورود به مسیر `#product` و اسکرول به بخش سوم؛ هیچ عکس سخت‌افزار، تب جابه‌جایی یا ذره‌بینی وجود ندارد.
- **راهکار پیشنهادی:** بازگرداندن رندر کامل عکس فعال بر اساس `activeStageIdx` (با `ResilientImage`)، دکمه‌های تب ۴ زاویه (`STAGES_EN`/`NL`)، پین‌های تعاملی روی مختصات `xPct`/`yPct` و لنز ذره‌بین (با پشتیبانی کیبورد برای تعویض پین‌ها) یا حذف کامل داده‌های اضافه و یکدست‌سازی با `imageSrc`.
- **معیار پذیرش اصلاح:** در صفحه `#product` هر ۴ نمای سخت‌افزار با تب‌ها، پین‌ها و بزرگ‌نمایی نمایش داده شوند و هیچ متغیر یا Prop بلااستفاده‌ای زیر `tsc --strict --noUnusedLocals` باقی نماند.
- **وابستگی‌ها:** اصلاح متغیرهای بلااستفاده این فایل بخشی از خطاهای `TS6133` در `[ARCH-02]` را نیز برطرف می‌کند.

### [FE-02] حذف کامل تگ `<form>` و فیلد دریافت ایمیل از کارت درخواست مستندات (`ProductReleaseDossierCard`)
- **حوزه:** Frontend
- **وضعیت:** مشکل قطعی
- **شدت:** بحرانی (P0)
- **اطمینان:** بالا
- **محل:** `src/components/ProductReleaseDossierCard.tsx:1-47, 83-112` و `src/pages/ProductPage.tsx:184-193`
- **شواهد:** `ProductPage.tsx` پراپ‌های کامل فرم (`notifyPlaceholder`, `notifySubmit`, `notifyError`, `notifySuccess`) را ارسال می‌کند؛ در `ProductReleaseDossierCard.tsx` ایمپورت‌های `ArrowRight`، `CheckCircle2`، `PrecisionButton` (`lines 2-3`) و هوک‌های `email`، `error`، `submitted`، `handleSubmit` (`lines 32-47`) تعریف شده‌اند، اما در JSX (`line 84`) تگ تیتر `lg:col-span-12` گرفته و هیچ تگ `<form>`، `<input type="email">` یا دکمه ارسالی رندر نمی‌شود (عامل ۹ خطای `TS6133` تحت کنترل سخت‌گیرانه TypeScript).
- **شرح:** کارت فراخوان اقدام «درخواست مشخصات سخت‌افزاری دسترسی زودهنگام» در صفحه محصول فاقد هرگونه فیلد ورودی یا دکمه ثبت‌نام است.
- **اثر و پیامد:** قطع کامل قیف تبدیل سرنخ مهندسان و مشتریان سازمانی در صفحه `#product` (صفحه کاربر را دعوت به درخواست می‌کند ولی راهی برای ثبت درخواست وجود ندارد).
- **روش بازتولید/تأیید:** ۱) مشاهده `ProductReleaseDossierCard.tsx:83-112`. ۲) اسکرول به پایین صفحه `#product`؛ فقط تیتر، متن و کارت مشخصات دیده می‌شوند بدون فیلد ایمیل.
- **راهکار پیشنهادی:** بازگرداندن تگ `<form onSubmit={handleSubmit}>` با ورودی ایمیل دارای `<label>`، `autoComplete="email"`، `aria-invalid` و پیام‌های وضعیت/خطا، و اتصال آن به همان Endpoint واقعی اصلاح‌شده در `[FE-03]`.
- **معیار پذیرش اصلاح:** کاربر در صفحه `#product` بتواند ایمیل وارد کرده و به سرور/سرویس واقعی ارسال کند و تعداد خطاهای `TS6133` فایل به صفر برسد.
- **وابستگی‌ها:** برای پردازش واقعی درخواست به پیاده‌سازی Endpoint/سرویس در `[FE-03]` و `[BE-01]` وابسته است.

### [FE-03] فرم‌های خبرنامه و تماس ساختگی با نابودی خاموش داده کاربر (Silent Data Loss)
- **حوزه:** Frontend
- **وضعیت:** مشکل قطعی
- **شدت:** بحرانی (P0)
- **اطمینان:** بالا
- **محل:** `src/pages/HomePage.tsx:65-76, 291-333` و `src/pages/AboutPage.tsx:27-39, 272-359`
- **شواهد:** در `HomePage.tsx:72-75` تابع `handleNotify` پس از بررسی یک Regex ساده، بلافاصله `setSubmitted(true)` و `setEmail('')` اجرا می‌کند؛ در `AboutPage.tsx:34-38` تابع `handleContactSubmit` نیز پس از اعتبارسنجی صرفاً `setSent(true)` کرده و `name`، `email` و `message` را خالی می‌کند. هیچ فراخوانی `fetch`، ذخیره دیتابیس یا `mailto:` در کل پروژه نیست، ولی UI به کاربر پیام «اطلاع‌رسانی ایمیلی هنگام عرضه» یا «پاسخ ظرف دو روز کاری» نشان می‌دهد.
- **شرح:** تمامی فرم‌های ثبت سرنخ در سایت تنها پیام موفقیت نمایشی (Mock Success) تولید کرده و داده‌های واردشده توسط کاربر را بدون ارسال یا ذخیره نابود می‌کنند.
- **اثر و پیامد:** از دست رفتن ۱۰۰٪ پیام‌های مشتریان واقعی و سرنخ‌های تجاری، آسیب جدی به اعتماد کاربر هنگام انتظار بی‌پاسخ برای تماس ظرف دو روز کاری، و ریسک حقوقی/انطباقی.
- **روش بازتولید/تأیید:** ۱) پر کردن فرم خبرنامه در `#home` یا فرم تماس در `#about` و ارسال آن. ۲) مشاهده تب Network مرورگر (یا بررسی `handleNotify`/`handleContactSubmit` در کد): هیچ درخواست شبکه یا ذخیره‌سازی رخ نمی‌دهد و پیام موفقیت در جا ظاهر می‌شود.
- **راهکار پیشنهادی:** پیاده‌سازی Endpoint بک‌اند واقعی (`POST /api/subscribe` و `POST /api/contact`) روی سرور Node/Express یا سرویس فرم امن + ذخیره در دیتابیس (مطابق الگوی بخش ۱۶) همراه با حالت لودینگ (`isSubmitting`)، مدیریت خطای شبکه و دکمه بازگشت؛ یا در حالت بدون بک‌اند، جایگزینی موقت و شفاف با لینک `mailto:` و حذف پیام‌های دروغین ارسال خودکار.
- **معیار پذیرش اصلاح:** ارسال هر فرم یک درخواست `POST` معتبر با پاسخ `2xx` و ثبت واقعی رکورد در دیتابیس/صندوق ایمیل ایجاد کند و در صورت خطای شبکه، پیام خطای واقعی همراه با حفظ مقادیر تایپ‌شده نمایش داده شود.
- **وابستگی‌ها:** نیازمند اقدامات ضداسپم و اعتبارسنجی سرور در `[SEC-01]` و `[BE-01]`.

### [FE-04] نبود `ErrorBoundary`، سرکوب خطای بارگذاری مدل 3D، ID تکراری SVG و باگ تایمر/`BrandLogo`
- **حوزه:** Frontend
- **وضعیت:** مشکل قطعی
- **شدت:** زیاد (P1)
- **اطمینان:** بالا
- **محل:** `src/main.tsx:5`، `src/App.tsx:101-165`، `src/components/realisticOperator.ts:376-380`، `src/components/EyeTrackingLoader.tsx:62,68`، `src/components/InteractiveLocationCard.tsx:28`، `src/components/EyeTrackerScene.tsx:2209-2211,3110`، `src/components/BrandLogo.tsx:14`
- **شواهد:** ۱) هیچ کلاس `ErrorBoundary` در کل `src/` تعریف نشده است. ۲) `realisticOperator.ts:376-380` هنگام شکست دانلود `/models/operator.glb` در `onError` تابع `onProgress?.(100); onLoaded?.();` را صدا می‌زند و خطا را پنهان می‌کند. ۳) `EyeTrackingLoader.tsx:62,68` از شناسه‌های ثابت `id="waveStrokeGrad"` و `id="irisApertureClip"` استفاده می‌کند که هنگام هم‌پوشانی لودر ریشه و لودر `Suspense`/صحنه در DOM تکرار می‌شوند. ۴) `InteractiveLocationCard.tsx:28` تایمر `setTimeout` را هنگام کلیک مکرر یا Unmount پاک (`clearTimeout`) نمی‌کند و شکست `clipboard.writeText` را بدون پیام رها می‌کند. ۵) `BrandLogo.tsx:14` وضعیت `imgError` را با تغییر `variant` (سفید ↔ تیره) ریست نمی‌کند. ۶) `EyeTrackerScene.tsx:2209` تایمر `180ms` را در cleanup پاک نمی‌کند.
- **شرح:** مجموعه نقاط ضعف در مدیریت خطا، چرخه عمر (Lifecycle) و ایزوله‌سازی DOM در کامپوننت‌های ریشه‌ای و رسانه.
- **اثر و پیامد:** کرش WebGL یا قطع شبکه هنگام دانلود چانک سه‌بعدی باعث صفحه سفید کامل (`White Screen of Death`) می‌شود؛ خطای دانلود مدل `4.6 MiB` به نمایش یک صندلی خالی بدون دکمه Retry می‌انجامد؛ ID تکراری SVG می‌تواند ماسک/گرادیان لودر را خراب کند؛ و شکست لود یک نسخه لوگو، نسخه مقابل را هم برای همیشه از کار می‌اندازد.
- **روش بازتولید/تأیید:** ۱) مسدودکردن درخواست `/models/operator.glb` در شبکه: صحنه 3D بدون اخطار و بدون کاربر ظاهر می‌شود. ۲) بررسی کد فایل‌های یادشده در خطوط ذکرشده.
- **راهکار پیشنهادی:** افزودن `ErrorBoundary` سراسری و یک `ErrorBoundary` اختصاصی با دکمه Reload/Fallback پیرامون `EyeTrackerScene`؛ اضافه کردن `errorState` و دکمه Retry در شکست `GLTFLoader`؛ جایگزینی IDهای ثابت SVG در `EyeTrackingLoader` با `useId()`؛ افزودن `useEffect(() => setImgError(false), [src])` در `BrandLogo`؛ پاک‌سازی تایمرها در `useEffect` cleanup؛ و نمایش بازخورد Fallback هنگام شکست کلیپ‌بورد.
- **معیار پذیرش اصلاح:** با شبیه‌سازی قطع شبکه برای `operator.glb` یا چانک سه‌بعدی، صفحه سفید نشود و پیام خطای قابل بازیابی نمایش داده شود؛ در اسکن DOM هیچ `id` تکراری SVG وجود نداشته باشد.
- **وابستگی‌ها:** مستقل؛ فعال‌سازی `<StrictMode>` در `[ARCH-02]` به شناسایی نشتی‌های چرخه عمر کمک می‌کند.

### [FE-05] شکستن سلسله‌مراتب سرفصل‌ها (`h1 -> h3`)، متن `alt` نادرست، نبود صفحه 404 و کلیدهای ناپایدار
- **حوزه:** Frontend
- **وضعیت:** مشکل قطعی
- **شدت:** متوسط (P2)
- **اطمینان:** بالا
- **محل:** `src/pages/HomePage.tsx:51,109,201,215`، `src/components/OpticalAsciiTiles.tsx:262`، `src/pages/ProductPage.tsx:165-171`، `src/components/HardwareLoupeShowcase.tsx:425`، `src/pages/AboutPage.tsx:49-51,121`، `src/App.tsx:16-23`، `src/components/HeroInteractiveEye.tsx:455`، `src/components/KinematicMarquee.tsx:12`
- **شواهد:** در `HomePage` و `ProductPage` پس از `<h1>` یا در سکشن‌های مستقل بدون `<h2>`، مستقیماً `<h3>` رندر شده است (`OpticalAsciiTiles.tsx:262` و `HardwareLoupeShowcase.tsx:425`). در `AboutPage.tsx:51` تصویر Hero از `alt={copy.studioImageAlt}` (توضیح نمونه‌های استودیو) و در `HomePage.tsx:84` تصویر Hero از `alt={copy.heroTitle}` استفاده می‌کند. در `App.tsx:16-23` هر Hash نامعتبر بی‌صدا به `'home'` می‌رود. از `key={idx}` در `AboutPage.tsx:121`، `HeroInteractiveEye.tsx:455` و `KinematicMarquee.tsx:12` و از `Date.now()` برای nonce دستور (`HomePage.tsx:51`) استفاده شده است.
- **شرح:** نارسایی در ساختار معنایی HTML، برچسب‌های جایگزین تصاویر، کلیدهای آشتی React و مدیریت مسیرهای نامعتبر سمت کلاینت.
- **اثر و پیامد:** اختلال در ناوبری کاربران صفحه‌خوان با لیست سرفصل‌ها، کاهش ارتباط معنایی تصویر در SEO، احتمال حذف نشدن ری‌رندر یا خطای Reconciliation در تغییرات لیست‌ها و سردرگمی کاربر با لینک‌های شکسته/نامعتبر بدون صفحه 404.
- **روش بازتولید/تأیید:** ۱) پیمایش تگ‌های `h1..h3` در DOM یا بازرسی خطوط یادشده. ۲) باز کردن URL مانند `/#invalid-page`: بدون اطلاع به کاربر، صفحه Home باز می‌شود.
- **راهکار پیشنهادی:** اصلاح سلسله‌مراتب به `h1 -> h2 -> h3` پیوسته در صفحات Home و Product؛ نوشتن `alt` دقیق و توصیفی دوزبانه برای Heroهای Home و About؛ افزودن صفحه یا حالت `NotFoundPage` برای مسیرهای ناشناخته؛ استفاده از کلیدهای پایدار و جایگزینی `Date.now()` با شمارنده `useRef`.
- **معیار پذیرش اصلاح:** تست درخت سرفصل‌ها هیچ پرش سطحی نشان ندهد؛ هر Hero دارای `alt` منحصربه‌فرد متناظر با تصویر باشد؛ و ورود به مسیر نامعتبر حالت 404 با لینک بازگشت به خانه نمایش دهد.
- **وابستگی‌ها:** هم‌سو با اصلاحات ساختاری `[SEO-01]`.

### [FE-06] فراخوانی `ctx.roundRect` بدون Polyfill، نبود Fallback برای `100svh` و لود اجباری `eager` تصاویر
- **حوزه:** Frontend
- **وضعیت:** ریسک بالقوه
- **شدت:** متوسط (P2)
- **اطمینان:** بالا
- **محل:** `src/components/eyeTrackerTextures.ts` (`19` فراخوانی در خطوط `614, 884, 903, 958, 1028, 1063, 1069, 1150, 1164, 1501, 1534, 1591, 1600, 1608, 1619, 1626, 1725, 1754, 1904`)، `src/pages/HomePage.tsx:81`، `ProductPage.tsx:48`، `AboutPage.tsx:48`، `ResilientImage.tsx:85`
- **شواهد:** فایل `eyeTrackerTextures.ts` متد `CanvasRenderingContext2D.prototype.roundRect()` را **۱۹ بار** مستقیماً بدون بررسی وجود (`if (typeof c.roundRect === 'function')`) یا تابع کمکی جایگزین صدا می‌زند. کانتینرهای Hero فقط `min-h-[100svh]` دارند بدون fallback `min-h-screen`. کامپوننت `ResilientImage.tsx:85` برای تمامی تصاویر (`eager` به‌جای پشتیبانی از prop `loading`) لود فوری بدون `srcSet`/`sizes` اعمال کرده است.
- **شرح:** اتکا به APIهای نسبتاً جدید مرورگر بدون fallback، که در دستگاه‌ها و مرورگرهای قدیمی‌تر باعث خطای ران‌تایم یا بهم‌ریختگی ارتفاع می‌شود.
- **اثر و پیامد:** در مرورگرهای قدیمی‌تر (`Firefox < 112` یا `Safari < 15.4` و وب‌ویوهای قدیمی)، لود صفحه خانه با `TypeError: c.roundRect is not a function` متوقف و به علت نبود `ErrorBoundary` منجر به صفحه سفید کامل می‌شود.
- **روش بازتولید/تأیید:** جست‌وجوی `roundRect` در `eyeTrackerTextures.ts` و مقایسه با جدول پشتیبانی Web API (Baseline 2023)؛ بررسی `ResilientImage.tsx:85`.
- **راهکار پیشنهادی:** نوشتن تابع کمکی `drawRoundedRect(ctx, x, y, w, h, r)` با مسیر استاندارد `arcTo`/`quadraticCurveTo` یا استفاده مشروط از `roundRect`؛ افزودن کلاس fallback `min-h-screen` کنار `min-h-[100svh]`؛ و افزودن propهای `loading` (`lazy` پیش‌فرض زیر خط چین) و `srcSet`/`sizes` به `ResilientImage`.
- **معیار پذیرش اصلاح:** تمام تماس‌های `ctx.roundRect` از یک Helper ایمن عبور کنند و تصاویر بخش‌های پایین صفحه دارای `loading="lazy"` باشند.
- **وابستگی‌ها:** همراه با `[FE-04]` ریسک سقوط کامل صفحه در مرورگرهای قدیمی را حذف می‌کند.

---

## ۸.۲. حوزه DevOps و استقرار (`DEV-01` و `DEV-02`)

### [DEV-01] افشای فایل‌های داخلی ریشه (`/report.md`, `/package.json`, `/vite.config.ts`) در سرو Dev، `allowedHosts: true` و نبود پیکربندی استقرار `dist/`
- **حوزه:** DevOps
- **وضعیت:** مشکل قطعی
- **شدت:** زیاد (P1)
- **اطمینان:** بالا
- **محل:** `vite.config.ts:49`، `package.json:7-11` و پیکربندی سرور محلی/استقرار
- **شواهد:** ۱) آزمایش HTTP با `curl -sI` روی سرور فعال `http://127.0.0.1:3000` (`vite --port=3000 --host=0.0.0.0`): دسترسی به `/report.md` (`200 OK`, `text/markdown`, کل گزارش ممیزی)، `/package.json` (`200 OK`), `/Info.md` (`200 OK`) و `/vite.config.ts` (`200 OK`) به‌صورت عمومی آزاد است (در حالی که `/.env.example` با `403` مسدود می‌شود و در `dist/` این فایل‌ها کپی نمی‌شوند). ۲) `vite.config.ts:49` تنظیم `allowedHosts: true` را بدون محدودیت دامنه اعمال کرده است. ۳) هیچ اسکریپت `start` یا فایل `nginx.conf` / `Dockerfile` برای تضمین سرو `dist/` در محیط Production وجود ندارد و مسیر `/api/health` با `200 text/html` برمی‌گردد.
- **شرح:** در مخزن هیچ مکانیزم و پیکربندی تولیدی وجود ندارد که تضمین کند سرور عمومی فقط پوشه `dist/` را سرو کند؛ و اجرای محیط از طریق `vite dev` فایل‌های سورس و گزارش ممیزی را در دسترس شبکه می‌گذارد و ریسک DNS Rebinding را فعال می‌کند.
- **اثر و پیامد:** اگر محیط استقرار به‌اشتباه با `vite dev` بالا بماند یا به ریشه مخزن اشاره کند، تمام سورس‌کد، پیکربندی‌ها و گزارش کامل آسیب‌پذیری‌های پروژه به‌سادگی از اینترنت قابل دانلود است.
- **روش بازتولید/تأیید:** ارسال درخواست `curl -sI http://127.0.0.1:3000/report.md` و `curl -sI http://127.0.0.1:3000/package.json` و مشاهده پاسخ `200 OK`.
- **راهکار پیشنهادی:** ایجاد پیکربندی تولید مبتنی بر سرو انحصاری `dist/` (مثلاً `Dockerfile` چندمرحله‌ای با `nginx:alpine` غیرریشه‌ای یا سرور استاتیک اختصاصی با `"start"` در `package.json`)، حذف `.env.example`/فایل‌های داخلی از ریشه سرو عمومی، ایزوله‌کردن مسیر `/api/*` از Fallback HTML و محدودسازی `allowedHosts` در `vite.config.ts`.
- **معیار پذیرش اصلاح:** درخواست HTTP به `/report.md`، `/package.json`، `/vite.config.ts` و `/src/App.tsx` در محیط استقرار پاسخ `404` برگرداند و سرویس با کانتینر تولیدی از روی `dist/` اجرا شود.
- **وابستگی‌ها:** هم‌زمان با `[SEC-01]` برای تزریق هدرهای امنیتی در پیکربندی سرور وب اجرا شود.

### [DEV-02] نبود `Cache-Control: immutable`/فشرده‌سازی پاسخ، CI/CD، `/healthz`، پایش خطا، `.git` و جداسازی محیط‌ها
- **حوزه:** DevOps
- **وضعیت:** مشکل قطعی
- **شدت:** متوسط (P2)
- **اطمینان:** بالا
- **محل:** کل مخزن (رصد `curl -sI`, نبود `.github/`, `Dockerfile`, `.git`, `package.json`, `vite.config.ts`, `src/main.tsx`)
- **شواهد:** ۱) تست `curl -sI -H "Accept-Encoding: gzip, br"` روی سرور محلی برای `/`, `/models/operator.glb` (`4,721,528` بایت) و `/assets/aistudio/wavelo-logo-white.webp` هدر **`Cache-Control: no-cache`** و صفر هدر `Content-Encoding` نشان داد. ۲) فایل‌های `public/` (شامل `operator.glb` و لوگوها) بدون Content Hash هستند. ۳) هیچ پوشه `.git/`، فایل CI/CD، `/healthz` یا اسکریپت `Release`/`SemVer` (`package.json:4` روی `0.0.0`)، و هیچ SDK پایش خطا/عملکرد (Sentry / RUM / Search Console) در مخزن وجود ندارد. ۴) هیچ جداسازی میان `development`، `staging` و `production` (`0` استفاده از `import.meta.env`) وجود ندارد.
- **شرح:** فقدان زیرساخت تکرارپذیر ساخت و استقرار (CI/CD)، سیاست‌های Cache و فشرده‌سازی دارایی‌ها، رصد سلامت و خطای کلاینت، و مدیریت نسخه/محیط‌ها.
- **اثر و پیامد:** افزایش هزینه پهنای باند خروجی (`Egress`) ابری به‌علت دانلود مکرر فایل `4.6 MiB`، باقی‌ماندن دارایی‌های قدیمی در کش پس از به‌روزرسانی به دلیل نبود Hash روی `public/`، ناتوانی در تشخیص خطاهای ران‌تایم کاربران واقعی و دشواری بازگشت نسخه (Rollback).
- **روش بازتولید/تأیید:** بررسی فایل‌های ریشه مخزن و اجرای `curl -sI http://127.0.0.1:3000/models/operator.glb`.
- **راهکار پیشنهادی:** ایجاد پایپ‌لاین CI (اجرای `lint`، `tsc --strict`، تست‌ها و `vite build`)، تعریف فایل تنظیمات سرو استاتیک با کش `max-age=31536000, immutable` روی `/assets/*` هَش‌دار و کش کوتاه با `must-revalidate` روی `index.html` + فعال‌سازی Brotli/Gzip، افزودن Endpoint سلامت `/healthz`، انتقال فایل‌های `public/` موردنیاز به ایمپورت ES (یا هش‌گذاری)، و راه‌اندازی Git + مانیتورینگ سبک خطا.
- **معیار پذیرش اصلاح:** پاسخ فایل‌های هَش‌دار دارای `Cache-Control: public, max-age=31536000, immutable` و `Content-Encoding: br/gzip` باشد؛ پایپ‌لاین CI به‌صورت خودکار بیلد و چک‌ها را تایید کند.
- **وابستگی‌ها:** متصل به `[DEV-01]` و `[PERF-01]`.

---

## ۸.۳. حوزه Security (`SEC-01`)

### [SEC-01] نبود هدرهای امنیتی HTTP، نشت متادیتای کاربر به CDN گوگل فونت (GDPR) و نبود سیاست حریم خصوصی/ضدربات
- **حوزه:** Security
- **وضعیت:** مشکل قطعی
- **شدت:** زیاد (P1)
- **اطمینان:** بالا
- **محل:** `index.html:50-55`، `src/pages/HomePage.tsx:310`، `src/pages/AboutPage.tsx:288`، `src/components/Footer.tsx` و هدرهای پاسخ سرور (`curl -I`)
- **شواهد:** ۱) پاسخ فعلی سرور هیچ‌یک از هدرهای `Content-Security-Policy`، `X-Frame-Options` / `frame-ancestors 'none'`، `X-Content-Type-Options: nosniff`، `Strict-Transport-Security`، `Referrer-Policy` و `Permissions-Policy` را ارسال نمی‌کند و هیچ فایل تنظیمات میزبان در مخزن نیست. ۲) `index.html:50-55` فونت‌های وب را مستقیماً از سرورهای خارجی گوگل بدون SRI دریافت می‌کند که IP بازدیدکنندگان اروپایی را به سرور شخص ثالث منتقل می‌نماید (حساسیت حقوقی AVG/GDPR در هلند/اتحادیه اروپا). ۳) هیچ صفحه Privacy Policy / Terms زیر فرم‌ها یا در `Footer` نیست و فرم‌ها برای اتصال آتی به سرور فاقد Turnstile/Honeypot و محدودیت نرخ هستند.
- **شرح:** شکاف در لایه سخت‌سازی HTTP، حفظ حریم خصوصی در بارگذاری فونت خارجی و آمادگی ضدسوءاستفاده/حریم خصوصی فرم‌ها برای یک شرکت مستقر در هلند.
- **اثر و پیامد:** امکان بارگذاری سایت در `iframe` (Clickjacking)، نبود دفاع لایه دوم در برابر تزریق اسکریپت یا MIME Sniffing، ریسک عدم انطباق با مقررات GDPR/AVG اروپا هنگام جمع‌آوری ایمیل/ارسال IP به گوگل فونت، و آسیب‌پذیری در برابر بمباران اسپم هنگام اتصال فرم‌ها.
- **روش بازتولید/تأیید:** بررسی `curl -sS -I http://127.0.0.1:3000/` و مشاهده تب Network در درخواست به `fonts.googleapis.com`؛ بررسی `Footer.tsx` و `index.html:50-55`.
- **راهکار پیشنهادی:** ۱) تعریف هدرهای امنیتی کامل در لایه استقرار (`frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `HSTS` و `CSP` سخت‌گیرانه سازگار با WebGL). ۲) دانلود و میزبانی محلی (`Self-hosting`) فایل‌های WOFF2 فونت‌های `DM Sans` و `Plus Jakarta Sans` در `src/` و حذف لینک گوگل فونت. ۳) افزودن صفحه Privacy Policy (AVG/GDPR) با چک‌باکس رضایت آگاهانه و افزودن Honeypot + Turnstile + Rate Limiting هنگام فعال‌سازی بک‌اند فرم‌ها.
- **معیار پذیرش اصلاح:** بررسی هدرهای HTTP حضور تمام هدرهای امنیتی را تایید کند، در درخواست‌های شبکه هیچ فراخوانی به `fonts.googleapis.com` نباشد، و لینک سیاست حریم خصوصی در فوتر و فرم‌ها قابل مشاهده باشد.
- **وابستگی‌ها:** پیاده‌سازی هدرها مستقیماً با فایل استقرار در `[DEV-01]` انجام می‌شود.

---

## ۸.۴. حوزه Architecture (`ARCH-01` و `ARCH-02`)

### [ARCH-01] انباشت ۲٬۶۴۸ خط کد مرده و حدود ۱۹ مگابایت دارایی بلااستفاده در مخزن و بیلد `dist/`
- **حوزه:** Architecture
- **وضعیت:** مشکل قطعی
- **شدت:** زیاد (P1)
- **اطمینان:** بالا
- **محل:** `src/components/KinematicsExplorer.tsx` (`1,681` خط)، `src/components/productSceneModels.ts` (`543` خط)، `src/components/kinematicsSceneHelpers.ts` (`424` خط)، `src/i18n/translations.ts:96-103, 215, 415-500, 695, 897-982`، `src/components/EyeTrackerScene.tsx:47, 76, 3048`، `src/components/eyeTrackerTextures.ts:1251`، `src/utils/assetPreloader.ts:23`، `public/assets/aistudio/` (`14 MiB`) و `public/models/eye_anatomy.glb` (`3.8 MiB`) + `camera_pod/` (`~1.5 MiB`)
- **شواهد:** جست‌وجوی سراسر `src/` نشان داد ۳ کامپوننت به حجم کل **`2,648` خط** صفر ایمپورت فعال دارند؛ کلیدهای `breakdownStages`، `simulator*` و `camOperatorFace` و شاخه `'operator_face'` و ثابت `WEBSITE_CARDS` بدون مصرف مانده‌اند؛ تصویر `image_2119c23d.webp` فقط در `assetPreloader` کش می‌شود بدون نمایش در UI؛ و پوشه `public/` شامل حدود **`19 MiB`** فایل بدون ارجاع (شامل ویدئوی MP4 با حجم `3.3 MiB`, PNGهای `1.4–2.1 MiB` و مدل‌های `eye_anatomy.glb` و `camera_pod/`) است که همگی مستقیماً وارد `dist/` (`33 MiB`) می‌شوند.
- **شرح:** باقی‌ماندن ماژول‌های منسوخ و دارایی‌های رسانه‌ای حذف‌شده در ریشه مخزن و خروجی عمومی تولید.
- **اثر و پیامد:** افزایش مصنوعی حجم استقرار `dist/` از زیر ۱۰ مگابایت به `33 MiB`، سردرگمی توسعه‌دهندگان درباره ماژول‌های واقعی (همان‌طور که `Info.md:21` هنوز آن‌ها را فعال معرفی می‌کند)، و هدررفت پهنای باند در دانلود `image_2119c23d.webp` و هزینه‌های فضای ابری.
- **روش بازتولید/تأیید:** `grep -rn "KinematicsExplorer\|kinematicsSceneHelpers\|productSceneModels\|eye_anatomy\|camera_pod\|Commercial_Video" src/` هیچ ایمپورت فعالی برنمی‌گرداند؛ `du -sh public/assets/aistudio public/models dist`.
- **راهکار پیشنهادی:** پاک‌سازی کامل ۳ فایل مرده TS/TSX، حذف کلیدهای یتیم از `translations.ts` و `EyeTrackerScene.tsx`، حذف `WEBSITE_CARDS` از `eyeTrackerTextures.ts` و `image_2119c23d.webp` از `assetPreloader.ts`، حذف فایل‌های بلااستفاده از `public/assets/aistudio/` و `public/models/` (یا انتقال آرشیو طراحی به خارج از مخزن بیلد) و به‌روزرسانی `Info.md`.
- **معیار پذیرش اصلاح:** حجم خروجی `dist/` حداقل ۵۵٪ کاهش یابد، هیچ فایل رسانه‌ای درون `public/` بدون ارجاع فعال نماند و `Info.md` با ساختار واقعی کد هم‌تراز شود.
- **وابستگی‌ها:** پاک‌سازی ۹ نماد بلااستفاده از `KinematicsExplorer` و ۱ نماد از `eyeTrackerTextures.ts` هم‌زمان خطاهای `TS6133` در `[ARCH-02]` را کاهش می‌دهد.

### [ARCH-02] ماژول‌های تک‌تکه عظیم (`EyeTrackerScene.tsx` `3,738` خط)، `tsconfig` آسان‌گیر و ساختار ناسازگار با RTL
- **حوزه:** Architecture
- **وضعیت:** مشکل قطعی
- **شدت:** متوسط (P2)
- **اطمینان:** بالا
- **محل:** `src/components/EyeTrackerScene.tsx` (`3,738` خط با `useEffect` خطوط `358-3138`), `src/components/eyeTrackerTextures.ts` (`1,954` خط), `src/i18n/translations.ts` (`1,144` خط), `tsconfig.json`, `src/main.tsx:5`, ساختار flat پوشه `src/components/` و کلاس‌های فیزیکی CSS در کل صفحات
- **شواهد:** ۱) ۴ فایل بالای ۱٬۰۰۰ خط (**`8,517` خط = `56.8%` کل سورس پروژه**) تمام منطق 3D، بافت‌ها، دیالوگ‌ها و ترجمه را متمرکز کرده و اصول SRP/OCP و Separation of Concerns را نقض کرده‌اند. ۲) `tsconfig.json` فاقد `"strict": true`، `"noUnusedLocals": true`، `"noUnusedParameters": true` و `"noUncheckedIndexedAccess": true` است؛ اجرای واقعی `npx tsc --strict --noUnusedLocals --noUnusedParameters --noEmit` دقیقاً **۱۹ خطای `TS6133`** و با `--noUncheckedIndexedAccess` تعداد **۱۱۲ خطای تایپی بالقوه** آشکار کرد. ۳) `src/main.tsx` فاقد `<StrictMode>` است. ۴) منطق سوئیچر زبان و Regex ایمیل در چند فایل تکرار شده، `siteConfig` یکپارچه وجود ندارد، و کلاس‌های جهت‌دار فیزیکی (`left-*`, `right-*`, `pl-*`, `pr-*`) مانع توسعه آینده برای زبان‌های RTL (مانند فارسی/عربی) هستند.
- **شرح:** بدهی فنی و معماری ناشی از فایل‌های غول‌پیکر، تایپ‌چکینگ غیرسخت‌گیرانه، نبود ماژول مرکزی پیکربندی و جداسازی ناکافی دغدغه‌ها.
- **اثر و پیامد:** شکنندگی شدید در تغییرات آینده و ریسک بالای بازگشت باگ‌هایی نظیر حذف تصادفی `<form>` یا عکس‌ها بدون اخطار کامپایلر، دشواری تست‌پذیری واحد، و افزایش هزینه توسعه زبان جدید یا فیچرهای بعدی.
- **روش بازتولید/تأیید:** اجرای `wc -l src/components/*.tsx src/components/*.ts` و اجرای `npx tsc --strict --noUnusedLocals --noUnusedParameters --noEmit` و `npx tsc --strict --noUncheckedIndexedAccess --noEmit`.
- **راهکار پیشنهادی:** شکستن `EyeTrackerScene.tsx` و `eyeTrackerTextures.ts` به پوشه‌های تخصصی (`scene3d/`, `ui/`, `hooks/`, `config/site.ts`, `utils/validation.ts`)؛ تفکیک `translations.ts` به فایل‌های مجزای زبان؛ استخراج کامپوننت مشترک `LanguageToggle` و `EmailSubscribeForm`؛ فعال‌سازی تدریجی `strict`، `noUnusedLocals`، `noUnusedParameters` و `noUncheckedIndexedAccess` در `tsconfig.json` و `<StrictMode>` در `main.tsx`؛ و استفاده تدریجی از ویژگی‌های منطقی CSS (`start`/`end`/`ps`/`pe`).
- **معیار پذیرش اصلاح:** `npx tsc --strict --noUnusedLocals --noUnusedParameters --noUncheckedIndexedAccess --noEmit` با کد خروج `0` بدون خطا پاس شود و هیچ کامپوننتی در `src/` بیش از ~۴۰۰-۵۰۰ خط چندمسئولیتی نداشته باشد.
- **وابستگی‌ها:** با حذف کدهای مرده `[ARCH-01]` و تکمیل `[FE-01]` و `[FE-02]` تعداد خطاهای سخت‌گیرانه بلافاصله به حداقل می‌رسد.

---

## ۸.۵. حوزه Performance (`PERF-01` تا `PERF-05`)

### [PERF-01] ناهمخوانی `<link rel="preload">` در `index.html` و تکرار `4.1 MiB` فایل بدون Hash در `dist/`
- **حوزه:** Performance
- **وضعیت:** مشکل قطعی
- **شدت:** زیاد (P1)
- **اطمینان:** بالا
- **محل:** `index.html:18-49`، `vite.config.ts:16-29`، `src/pages/HomePage.tsx:17,32`، `src/pages/ProductPage.tsx:10,19`
- **شواهد:** `index.html:18-49` تصاویر `hero_home_wavelo_clean.webp` (`17.84 kB`), `hero_product_precision.webp` (`56.38 kB`) و `hero_about_tilburg.webp` (`70.26 kB`) را در ریشه پیش‌لود می‌کند؛ اما در عمل `HomePage` تصویر `home_camera_monitor_top_1797095975580.jpg` (`553 KB` در src / `565.55 kB` در dist) و `ProductPage` تصویر `camera_above_curved_monitor_1797095705748.jpg` (`603 KB` در src / `617.28 kB` در dist) را نمایش می‌دهند! هم‌زمان پلاگین `copy-unbundled-src-assets` در `vite.config.ts:16-29` کل `4.1 MiB` پوشه `src/assets/` را بدون Hash در `dist/src/assets/` کپی می‌کند در حالی که ۴ تصویر JPG بزرگ از همین پوشه توسط Vite با Hash داخل `dist/assets/` هم باندل شده‌اند (**تکرار `3.5 MB`**)، و استفاده از `__dirname` در همین پلاگین هشدار `configLoader: 'native'` را در `vite build` ایجاد می‌کند.
- **شرح:** مرورگر در ورود به سایت فایل‌های اشتباهی را با اولویت بالا دانلود می‌کند در حالی که تصویر واقعی LCP بدون preload مانده است، و فرآیند بیلد فایل‌های `src/assets` را دو بار کپی می‌کند.
- **اثر و پیامد:** هدررفت پهنای باند بحرانی لحظه لود اولیه، تاخیر احتمالی در عنصر اصلی LCP، هشدار مرورگر برای unused preload و نبود Cache-Busting روی مسیرهای رشته‌ای `/src/assets/...`.
- **روش بازتولید/تأیید:** مقایسه مسیرهای `index.html:18-49` با `HomePage.tsx:17` و `ProductPage.tsx:10`، و بررسی محتوای `dist/assets/` در برابر `dist/src/assets/images/`.
- **راهکار پیشنهادی:** تبدیل تمام ایمپورت‌های تصویری به ES `import` استاندارد در `src/` (از جمله در `AboutPage.tsx`, `translations.ts`, `assetPreloader.ts`), اصلاح `index.html` به preload دقیق تصویر واقعی Hero فعال (یا تزریق پلاگین preload برای باندل هَش‌شده)، حذف پلاگین `copy-unbundled-src-assets` و جایگزینی `__dirname` با `import.meta.dirname` در `vite.config.ts`.
- **معیار پذیرش اصلاح:** پوشه تکراری `dist/src/` از خروجی بیلد حذف شود، هیچ تصویر غیرمصرفی‌ای در `index.html` پیش‌لود نشود و بیلد Vite بدون هشدار `__dirname` تمام شود.
- **وابستگی‌ها:** هم‌زمان با `[PERF-03]` (تبدیل تصاویر Hero JPG به WebP) انجام شود تا preload جدید به WebP سبک اشاره کند.

### [PERF-02] پیش‌بارگذاری آنی و نامحدود ۲۱ تصویر + `4.6 MiB` `operator.glb` در لحظه بوت و دانلود تکراری موازی
- **حوزه:** Performance
- **وضعیت:** مشکل قطعی
- **شدت:** زیاد (P1)
- **اطمینان:** بالا
- **محل:** `src/App.tsx:39`، `src/utils/assetPreloader.ts:10-34, 75-95`، `src/components/realisticOperator.ts:212-214`
- **شواهد:** به محض مانت شدن `App.tsx` (حتی اگر کاربر روی `#about` یا `#product` و یا با اینترنت موبایل وارد شود)، تابع `warmSiteAssetsInBackground()` ابتدا ۵ تصویر `CRITICAL_ASSETS` و سپس بدون هیچ صف محدودی **۱۶ تصویر `SECONDARY_ASSETS` (شامل `image_2119c23d.webp` که هیچ جا نمایش داده نمی‌شود) + فایل `4,721,528` بایتی `/models/operator.glb`** را دانلود و در `decodedImageCache` بدون سقف حافظه نگه می‌دارد. در ورود مستقیم به `#home`، `fetch('/models/operator.glb', { cache: 'force-cache' })` و `GLTFLoader` (`realisticOperator.ts:214`) هم‌زمان با هدر `Cache-Control: no-cache` سرور رقابت می‌کنند و احتمال دانلود موازی دوگانه فایل `4.6 MiB` وجود دارد.
- **شرح:** استراتژی پیش‌بارگذاری تهاجمی و بدون اولویت مسیر، که تمامی رسانه‌های کل سایت و مدل بزرگ 3D را از همان ثانیه اول به شبکه و حافظه تحمیل می‌کند.
- **اثر و پیامد:** اشباع پهنای باند کاربر در لحظه بارگذاری، رقابت شبکه با باندل JS و تصویر Hero (تضعیف LCP)، مصرف بیش از `15+ MB` ترافیک اضافی در موبایل، و نگهداری رمزگشایی‌شده ۲۱ تصویر در رم مرورگر بدون LRU Eviction.
- **روش بازتولید/تأیید:** بررسی `assetPreloader.ts:75-95` و فراخوانی آن در `App.tsx:39`.
- **راهکار پیشنهادی:** محدودکردن پیش‌بارگذاری اولیه صرفاً به تصاویر ضروری مسیر فعال و حذف دانلود خودکار تصاویر صفحات دیگر و `operator.glb` در سطح `App.tsx` (یا تعویق آن به `requestIdleCallback` با رعایت `navigator.connection?.saveData` و صف حداکثر ۲-۳ تایی)، حذف `fetch` موازی `operator.glb` وقتی `EyeTrackerScene` فعال است (استفاده از کش/Promise مشترک واحد)، و اعمال سقف حافظه برای کش تصاویر.
- **معیار پذیرش اصلاح:** در ورود به `#product` یا `#about` درخواست `/models/operator.glb` ارسال نشود، در ورود به `#home` فایل `operator.glb` دقیقاً **۱ بار** هنگام نیاز صحنه 3D دانلود شود، و تصاویر صفحات دیگر به‌صورت Lazy بارگذاری شوند.
- **وابستگی‌ها:** هم‌زمان با `[PERF-04]` (`IntersectionObserver` روی صحنه 3D) بیشترین اثر را روی کاهش ترافیک ابتدایی دارد.

### [PERF-03] حجم کل جاوااسکریپت `1,529.52 kB` (۲ هشدار `>500 kB`)، بافت‌های JPG `2.37 MB`، Heroهای JPG و مدل ۴.۶ MiB بدون Draco
- **حوزه:** Performance
- **وضعیت:** مشکل قطعی
- **شدت:** زیاد (P1)
- **اطمینان:** بالا
- **محل:** خروجی `npm run build` (`vite.config.ts:31-42`, `src/App.tsx:6-8`), `public/models/operator.glb` (`4.6 MiB`), `src/assets/images/nature_green_waterfall_*.jpg` (`1,381.53 kB`), `nature_alpine_forest_*.jpg` (`991.93 kB`), `home_camera_monitor_top_*.jpg` (`565.55 kB`), `camera_above_curved_monitor_*.jpg` (`617.28 kB`), `src/components/eyeTrackerTextures.ts:2-3`
- **شواهد:** خروجی واقعی بیلد نشان می‌دهد جمع کل JS برابر **`1,529.52 kB` خام (`424.53 kB` gzip)** است و دو چانک **`index-*.js` (`592.43 kB`)** و **`vendor-three-*.js` (`679.60 kB`)** هر دو از آستانه هشدار `500 kB` Vite فراتر رفته‌اند. دلیل بزرگی چانک اصلی، ایمپورت ایستای هر سه صفحه (`HomePage`, `ProductPage`, `AboutPage`) و باقی ماندن کل `translations.ts` (`50.1 KB`) و منطق مرده `HardwareLoupeShowcase` در باندل است. همچنین دو تصویر JPG طبیعت جمعاً `2.37 MB` فقط روی مانیتورهای کوچک `640×360` داخل بوم Three.js رسم می‌شوند و مدل `operator.glb` (`4.6 MiB`) هیچ فشرده‌سازی هندسه (Draco/Meshopt) یا `DRACOLoader` ندارد.
- **شرح:** عدم فشرده‌سازی مدل 3D و تصاویر کلیدی، و نبود Code Splitting در سطح صفحات و داده‌های زبان.
- **اثر و پیامد:** افزایش زمان دانلود و Parse/Compile جاوااسکریپت روی پردازنده‌های موبایل (اثر مستقیم بر INP/TBT و LCP)، مصرف بالای اینترنت موبایل و فشار شدید بر حافظه تکستچر GPU هنگام آپلود عکس‌های بسیار بزرگ روی بوم‌های کوچک مانیتور.
- **روش بازتولید/تأیید:** اجرای `npm run build` و بررسی جدول اندازه چانک‌ها و پوشه `dist/assets/`.
- **راهکار پیشنهادی:** ۱) تبدیل `ProductPage` و `AboutPage` به `React.lazy()` و جداسازی دیتای `en.ts`/`nl.ts` به‌صورت Dynamic Import. ۲) فشرده‌سازی `operator.glb` با Draco یا Meshopt + WebP (کاهش معمول از `4.6 MiB` به زیر `1.2 MiB`) و افزودن `DRACOLoader`. ۳) تبدیل `nature_*.jpg` به WebP در ابعاد واقعی `640×360` (کاهش `2.37 MB` به `< 150 KB`) و تبدیل دو Hero به WebP/AVIF چندسایزه.
- **معیار پذیرش اصلاح:** اندازه `index-*.js` به زیر `250 kB` خام کاهش یابد، هشدار حجم چانک `index-*.js` از بیلد حذف شود، و مجموع حجم دارایی‌های رسانه‌ای فعال از `~8 MB` به زیر `~2 MB` برسد.
- **وابستگی‌ها:** با `[ARCH-01]` و `[PERF-01]` تکمیل می‌شود.

### [PERF-04] حلقه `requestAnimationFrame` مداوم و آپلود مکرر ۴ بافت `Canvas` در `EyeTrackerScene` بدون `IntersectionObserver`
- **حوزه:** Performance
- **وضعیت:** مشکل قطعی
- **شدت:** زیاد (P1)
- **اطمینان:** بالا
- **محل:** `src/components/EyeTrackerScene.tsx:383-395, 2551-2566, 2745-2803, 2948-2959, 3086-3108` و `src/components/eyeTrackerTextures.ts:1777-1823`
- **شواهد:** حلقه رندر `tick()` در خط `3086` به‌صورت پیوسته `requestAnimationFrame(tick)` را صدا می‌زند و حتی وقتی کاربر صحنه سه‌بعدی را اسکرول کرده و از Viewport خارج شده یا در بخش پایین صفحه (`OpticalAsciiTiles` / `EngineeringAccordion` / فرم خبرنامه) است، متوقف نمی‌شود (**فاقد `IntersectionObserver`**, برخلاف `OpticalAsciiTiles` و `ProductSpecMatrix`). در این حلقه، ۳ بوم `640×360` مانیتور هر `32ms` به‌نوبت (`lines 2745-2803`) و بوم هولوگرام هر `50ms` (`lines 2948-2959`) با آپلود بافت به GPU دوباره ترسیم می‌شوند، و در حالت Software GL مکانیزم `fenceSync` با `setTimeout(..., 5)` یک Polling پیوسته ایجاد می‌کند.
- **شرح:** تداوم محاسبات ماتریسی سه‌بعدی، بازترسیم بوم‌های 2D و ارسال بافت به کارت گرافیک بدون توقف هوشمند هنگام خروج کامپوننت از دید یا مخفی شدن تب (`document.hidden`).
- **اثر و پیامد:** مصرف مداوم CPU/GPU و تخلیه باتری کاربران لپ‌تاپ/موبایل حتی پس از رد کردن صحنه سه‌بعدی، و رقابت پردازشگر با انیمیشن‌ها و تعاملات فرم‌های پایینی صفحه (کاهش INP و نرمی اسکرول).
- **روش بازتولید/تأیید:** بررسی `EyeTrackerScene.tsx:2745-3108` و نبود `IntersectionObserver` و `visibilitychange` برای متوقف کردن `rAF`؛ قابل مشاهده در پروفایلر فریم مرورگر هنگام توقف در فوتر صفحه Home.
- **راهکار پیشنهادی:** افزودن `IntersectionObserver` روی کانتینر صحنه برای توقف کامل `requestAnimationFrame` هنگام خروج از دید (و تاخیر در بارگذاری اولیه تا نزدیک شدن به Viewport)، توقف رندر در رویداد `document.visibilityState === 'hidden'`، و در حالت مکث کامل + ثابت‌ماندن دوربین، توقف حلقه و استفاده از رندر درخواستی (Render-on-demand).
- **معیار پذیرش اصلاح:** هنگام اسکرول به بخش فوتر صفحه `#home` یا سوییچ به تب دیگر مرورگر، اجرای `tick()` و آپلود بافت‌ها متوقف شود (`0` فریم/ثانیه WebGL).
- **وابستگی‌ها:** مستقل؛ همراه با `[PERF-05]` رندر صفحه Home را بسیار سبک‌تر می‌کند.

### [PERF-05] نابودی صحنه WebGL و پاک‌شدن فرم در تغییر زبان (`key`), ری‌رندر `55ms` لودر، نبود `React.memo` و نقص `prefers-reduced-motion`
- **حوزه:** Performance
- **وضعیت:** مشکل قطعی
- **شدت:** متوسط (P2)
- **اطمینان:** بالا
- **محل:** `src/App.tsx:60-73, 130`، `src/components/EyeTrackerScene.tsx`، `src/pages/ProductPage.tsx:58-62`، `HomePage.tsx:52`, `AboutPage.tsx:42`
- **شواهد:** ۱) `App.tsx:130` کل محتوای `<main>` را با کلید `key={`${page}-${language}`}` رندر می‌کند؛ در نتیجه با تغییر زبان در هدر یا فوتر، کل DOM صفحه نابود شده، کانتکست سنگین WebGL صحنه 3D از صفر بازسازی می‌شود و تمام متن‌های تایپ‌شده در فرم‌ها پاک می‌شوند. ۲) `App.tsx:60-73` با `setInterval(..., 55)` در ۸۵۰ میلی‌ثانیه اول بارها کل ریشه `App` را Re-render می‌کند و با پوشش تمام‌صفحه لودر، دیده شدن Hero (LCP) را تا `850ms` به تاخیر می‌اندازد. ۳) هیچ کامپوننتی با `React.memo` بهینه نشده است. ۴) `EyeTrackerScene` و پارالاکس موس Hero در `ProductPage.tsx:58-62` و اسکرول `behavior: 'smooth'` دستور `prefers-reduced-motion` را رعایت نمی‌کنند.
- **شرح:** طراحی نادرست کلید آشتی مسیر، مکانیزم زمان‌بندی بوت که رندر اولیه و LCP را مسدود می‌کند، و بی‌توجهی صحنه 3D/پارالاکس به تنظیم کاهش حرکت سیستم کاربر.
- **اثر و پیامد:** لگ محسوس و بازآفرینی ۵ مگابایتی/GPU صحنه ۳بعدی حین جابه‌جایی زبان، تاخیر حدود ۰.۸۵ ثانیه‌ای در نمایش Hero اولیه و ایجاد حرکت مداوم ناخواسته برای کاربران حساس به حرکت (Motion Sensitivity).
- **روش بازتولید/تأیید:** ۱) وارد کردن متن در فرم تماس/خبرنامه یا چرخاندن مدل 3D و سپس کلیک روی `NL` در فوتر: کل صحنه و ورودی فرم ریست می‌شوند. ۲) بررسی `App.tsx:60-73, 130` و جست‌وجوی `prefers-reduced-motion` در `EyeTrackerScene.tsx`.
- **راهکار پیشنهادی:** تغییر کلید در `App.tsx:130` به `key={page}` تا متون بدون Unmount کردن WebGL و state فرم به‌روز شوند؛ حذف یا کاهش شدید پوشش لودر سراسری `App.tsx` تا تصویر Hero فوراً بدون مانع روی صفحه رندر شود (و استفاده از انیمیشن CSS بدون State `55ms`)؛ و افزودن گارد `prefers-reduced-motion` در `EyeTrackerScene`، پارالاکس `ProductPage` و `scrollIntoView`.
- **معیار پذیرش اصلاح:** با سوییچ زبان `EN <-> NL`، فرم‌های صفحه خالی نشوند و کانتکست WebGL نابود نشود؛ تصویر Hero از فریم اول بدون پوشش `850ms` قابل رویت باشد؛ و با فعال بودن Reduce Motion در سیستم، انیمیشن خودکار صحنه 3D و پارالاکس متوقف شوند.
- **وابستگی‌ها:** هم‌سو با تجربه تغییر زبان در `[I18N-01]` و حذف پوشش لودر به بهبود **LCP** در `[SEO-01]` کمک مستقیم می‌کند.

---

## ۸.۶. حوزه Accessibility (`A11Y-01`)

### [A11Y-01] نقض WCAG 2.1 Level AA: کنترل‌های تعاملی تودرتو، گیمبال بدون کیبورد، نبود `Enter`/`Space` روی کارت تیم و ضعف فرم/ARIA
- **حوزه:** Accessibility
- **وضعیت:** مشکل قطعی
- **شدت:** زیاد (P1)
- **اطمینان:** بالا
- **محل:** `src/components/EngineeringAccordion.tsx:64-78, 151-160`، `src/components/ProductDofBento.tsx:183-216`، `src/components/TeamScrollGallery.tsx:163-196`، `src/components/HeroInteractiveEye.tsx:237-242`، `src/pages/HomePage.tsx:312-331`، `src/pages/AboutPage.tsx:293-351`، `src/components/ProductSpecMatrix.tsx:252-256`، `src/components/EyeTrackerScene.tsx:3457-3460, 3513-3550`
- **شواهد:** ۱) در `EngineeringAccordion.tsx:64-160` یک دکمه `<PrecisionButton>` (`<button>`) درون `<div role="button" tabIndex={0}>` قرار گرفته است (**Nested Interactive Control**؛ نقض مستقیم WCAG 4.1.2). ۲) پد تعاملی گیمبال ۲محوره در `ProductDofBento.tsx:183-216` فقط `onPointerDown`/`onPointerMove` دارد و فاقد `tabIndex={0}`، `role`، `aria-label` و هندلرهای کیبورد (`ArrowUp/Down/Left/Right`) است (نقض WCAG 2.1.1). ۳) کارت‌های `<div role="button">` در `TeamScrollGallery.tsx:163-196` هیچ هندلری برای کلید `Enter` یا `Space` ندارند. ۴) فیلدهای فرم در `HomePage` و `AboutPage` فاقد `autoComplete`، `aria-invalid` و `aria-describedby` برای اتصال به خطا هستند (و ۳ فیلد `AboutPage` همگی یک خطای عمومی مشترک دارند). ۵) دکمه‌های انتخاب در `ProductSpecMatrix.tsx:252-256` و کنترل‌های پیش‌تنظیم دوربین/حرکت در `EyeTrackerScene.tsx` فاقد `aria-pressed` هستند.
- **شرح:** شکست‌های ساختاری متعدد در پشتیبانی صفحه‌کلید (Keyboard Operability) و معناشناسی ARIA برای فناوری‌های کمکی (Screen Readers).
- **اثر و پیامد:** کاربران صفحه‌کلید و نابینایان قادر به کار با کنترل گیمبال، بازکردن کامل آکاردئون بدون تداخل فوکوس، فعال‌سازی کارت‌های تیم یا تشخیص فیلد خطادار در فرم تماس نیستند.
- **روش بازتولید/تأیید:** ۱) حرکت با کلید `Tab` در صفحه Home تا آکاردئون مهندسی و صفحه Product تا گیمبال (`ProductDofBento`): فوکوس وارد گیمبال نمی‌شود و داخل آکاردئون دو کنترل تودرتو وجود دارد. ۲) زدن `Enter`/`Space` روی کارت متمرکزشده تیم در `AboutPage`.
- **راهکار پیشنهادی:** ۱) جایگزینی ساختار تودرتو در `EngineeringAccordion` با الگوی استاندارد WAI-ARIA Accordion (`<h3><button aria-expanded aria-controls>...</button></h3>` و قرار دادن دکمه تعاملی داخل پنل محتوا نه داخل تریگر). ۲) افزودن `tabIndex={0}`، `role="application"` یا کنترل‌های جهت‌دار کیبورد (`ArrowKeys`) به گیمبال `ProductDofBento`. ۳) افزودن هندلر `Enter`/`Space` (یا تبدیل به `<button>`) در `TeamScrollGallery`. ۴) افزودن `autoComplete`، `aria-invalid`، `aria-describedby` و خطای مجزا به فیلدهای فرم، و افزودن `aria-pressed` به تمام دکمه‌های toggle.
- **معیار پذیرش اصلاح:** کل مسیرهای تعاملی در هر ۳ صفحه تنها با کلیدهای `Tab`, `Shift+Tab`, `Enter`, `Space` و `Arrow` قابل انجام باشند و هیچ کنترل تودرتویی در اسکن DOM (`axe-core`) گزارش نشود.
- **وابستگی‌ها:** مستقل از تغییرات دیتابیس؛ هم‌زمان با `[FE-01]` (پین‌های قابل کیبورد) و `[FE-05]` (سلسله‌مراتب `h1->h2->h3`) انجام شود.

---

## ۸.۷. حوزه Responsive (`RES-01` و `RES-02`)

### [RES-01] سرریز و کلیپ‌شدن دکمه‌ها در عرض موبایل کوچک (`320px`)، نبود `overflow-x-clip` و تراکم در تبلت `1024px`
- **حوزه:** Responsive
- **وضعیت:** مشکل قطعی *(استخراج‌شده از تحلیل کلاس‌های CSS/DOM؛ بدون تست واقعی در Chromium)*
- **شدت:** زیاد (P1)
- **اطمینان:** متوسط تا بالا *(نبود رندر مرورگر واقعی در محیط)*
- **محل:** `src/components/OpticalAsciiTiles.tsx:274, 289`، `src/pages/ProductPage.tsx:102-108`، `src/pages/HomePage.tsx:79`، `src/pages/AboutPage.tsx:46`، `src/components/EngineeringAccordion.tsx:59, 191`، `src/components/EyeTrackerScene.tsx:3447`
- **شواهد:** ۱) در عرض `320px` پس از کسر padding، عرض مفید داخلی حدود `224px–288px` است؛ در `OpticalAsciiTiles.tsx:274,289` سه دکمه (`Reticle Field`, `Iris Matrix`, `Beam Vectors`) با کلاس `whitespace-nowrap` در یک ردیف بدون `flex-wrap` چیده شده‌اند که از عرض کادر بیرون زده و دکمه سوم کلیپ می‌شود. ۲) در `ProductPage.tsx:102-108` دکمه `PrecisionButton` با `whitespace-nowrap` (`Explore Interactive 3D on Home` و نسخه بلندتر هلندی `Bekijk interactieve 3D op Home`) در `320px` از کادر می‌زند بیرون. ۳) صفحات `HomePage.tsx:79` و `AboutPage.tsx:46` فاقد کلاس `overflow-x-clip` هستند (برخلاف `ProductPage.tsx:36`). ۴) شبکه ۲ستونه دکمه‌های دوربین در `EyeTrackerScene.tsx:3447` روی `320px` با `whitespace-nowrap` فشرده می‌شود و در `1024px` (`lg`) آکاردئون ۶ستونه افقی `EngineeringAccordion.tsx:59` با `h-[470px]` عرض هر ستون بسته را به `~107px` محدود کرده و متون هلندی را تحت فشار عمودی قرار می‌دهد.
- **شرح:** شکستن تناسب عرضی در ویوپورت‌های باریک موبایل (`320px`) به‌ویژه در زبان هلندی و فشردگی ستون‌ها در آستانه breakpoint `1024px`.
- **اثر و پیامد:** بریده‌شدن دکمه‌های تعاملی در نمایشگرهای کوچک موبایل، ناخوانایی عناوین کوتاه‌شده با `truncate` در آکاردئون موبایل و احتمال ظاهر شدن اسکرول افقی صفحه.
- **روش بازتولید/تأیید:** بررسی کلاس‌های CSS در خطوط ذکرشده؛ برای تایید پیکسلی، باز کردن صفحه در Chrome DevTools روی عرض `320×568` و `1024×768` با زبان `nl`.
- **راهکار پیشنهادی:** افزودن `flex-wrap` و کاهش padding افقی در `OpticalAsciiTiles.tsx:274`؛ حذف `whitespace-nowrap` اجباری روی موبایل در `PrecisionButton` یا اجازه شکستن سطر (`whitespace-normal text-center`) زیر `sm:`؛ افزودن `overflow-x-clip` به `HomePage` و `AboutPage`؛ تک‌ستونه کردن گرید `EyeTrackerScene` در `< 360px` (`grid-cols-1 min-[360px]:grid-cols-2`)؛ و تغییر breakpoint آکاردئون افقی یا تبدیل به `h-auto min-h-[470px]` در `1024px`.
- **معیار پذیرش اصلاح:** در عرض‌های `320px` تا `1920px` در هر دو زبان `en` و `nl`، `document.documentElement.scrollWidth <= window.innerWidth` برقرار باشد و هیچ دکمه‌ای در کادر خود کلیپ نشود.
- **وابستگی‌ها:** بسیار هم‌راستا با اصلاح متون طولانی هلندی در `[I18N-01]`.

### [RES-02] نواحی لمسی زیر ۴۴px، نبود قفل اسکرول/اسکرول افقی منوی موبایل، نبود `safe-area-inset` و ناهماهنگی موبایل
- **حوزه:** Responsive
- **وضعیت:** ریسک بالقوه *(بر پایه تحلیل DOM/CSS؛ نیازمند تایید لمسی در دستگاه واقعی)*
- **شدت:** متوسط (P2)
- **اطمینان:** متوسط تا بالا
- **محل:** `index.html:5`، `src/components/Header.tsx:217-290`، `src/components/Footer.tsx:36-76`، `src/pages/AboutPage.tsx:84-91`، `src/components/EyeTrackerScene.tsx:3455-3720`، `src/components/InteractiveLocationCard.tsx:54-67`، `src/components/ProductSpecMatrix.tsx:238`
- **شواهد:** ۱) دکمه‌های سوئیچ زبان منوی موبایل (`Header.tsx`, `py-1 ~26px`)، لینک‌های فوتر (`Footer.tsx:36-57`, حدود `20px`)، سوئیچرهای نقشه (`~24px`) و ۲۷+ دکمه کنترل صحنه 3D (`26–32px`) زیر حداقل استاندارد لمسی `44×44px` هستند. ۲) منوی کشویی موبایل (`Header.tsx:217-290`) هنگام باز شدن اسکرول `body` را قفل نمی‌کند و فاقد `max-h-[calc(100svh-4rem)] overflow-y-auto` است (بریدگی بخش پایین منو در حالت Landscape گوشی). ۳) `index.html:5` فاقد `viewport-fit=cover` و کامپوننت‌های تمام‌صفحه/ثابت فاقد `env(safe-area-inset-*)` هستند. ۴) در `AboutPage.tsx:84-91` دکمه اسکرول Hero در موبایل با `hidden sm:inline-flex` پنهان شده (ناهمخوان با Home و Product)، و متن راهنمای دسکتاپی `"Move cursor across ASCII field"` (`ProductSpecMatrix.tsx:238`) در موبایل نمایش داده می‌شود. ۵) چندین برچسب تله‌متری/کارت `text-[10px]` و `text-[11px]` زیر `12px` دارند.
- **شرح:** ضعف در ارگونومی لمسی (Touch Target Sizing)، رفتار کشوی ناوبری در ارتفاع کم، پشتیبانی ناچ نمایشگرها و تفاوت راهنماهای Hover بین موبایل و دسکتاپ.
- **اثر و پیامد:** افزایش خطای لمسی (Mis-tap) کاربران موبایل در فوتر، منو و کنترل‌های صحنه 3D؛ بریدگی منو در چرخش افقی گوشی؛ و سردرگمی کاربر لمسی با پیام «حرکت دادن نشانگر موس».
- **روش بازتولید/تأیید:** اندازه‌گیری ارتفاع کلاس‌های Tailwind دکمه‌ها در کد؛ باز کردن کشوی موبایل در ارتفاع `360px` (Landscape).
- **راهکار پیشنهادی:** افزودن `min-h-[44px]` (یا padding لمسی نامرئی) برای کنترل‌های منو، فوتر، نقشه و دکمه‌های اصلی؛ افزودن Body Scroll Lock، Focus Trap و `max-h-[calc(100svh-4rem)] overflow-y-auto` به کشوی `Header`؛ افزودن `viewport-fit=cover` و `safe-area-inset`؛ نمایش دکمه اسکرول در `AboutPage` موبایل؛ و نمایش متن راهنمای متناسب با دستگاه‌های لمسی (`hover: hover`).
- **معیار پذیرش اصلاح:** تمام کنترل‌های ناوبری و تعاملی اصلی دارای ابعاد موثر لمسی حداقل `44×44px` باشند و منوی موبایل در ویوپورت `568×320` بدون بریدگی اسکرول‌پذیر باشد.
- **وابستگی‌ها:** مستقل؛ هماهنگ با بهینه‌سازی شلوغی پنل 3D در `[UI-02]`.

---

## ۸.۸. حوزه SEO (`SEO-01`)

### [SEO-01] مسیریابی Hash، ناوبری `<button>`، متادیتای واحد، CSR خالص، Soft-404 و نبود `robots.txt`/`sitemap.xml`/`canonical`/`og:image`/Schema
- **حوزه:** SEO
- **وضعیت:** مشکل قطعی
- **شدت:** زیاد (P1)
- **اطمینان:** بالا
- **محل:** `src/App.tsx:16-23, 89-95`، `src/components/Header.tsx:97-125, 231-250`، `src/components/Footer.tsx:37-57`، `index.html:2-17`، `public/` و `dist/index.html`
- **شواهد:** ۱) آدرس صفحات به‌صورت `#home`، `#product` و `#about` مدیریت می‌شوند و لینک‌های ناوبری با `<button type="button">` ساخته شده‌اند (`0` لینک داخلی `<a href>` بین صفحات). ۲) `index.html` تنها یک `<title>` و `<meta description>` ثابت برای تمام صفحات و هر دو زبان دارد. ۳) `dist/index.html` تنها شامل `<div id="root"></div>` است (۱۰۰٪ CSR بدون Prerender/SSR). ۴) درخواست به `/robots.txt`، `/sitemap.xml`، `/product` و `/nonexistent-404` در سرور همه پاسخ **`200 OK` با `text/html`** برمی‌گردانند (**Soft-404**). ۵) تگ‌های `<link rel="canonical">`، `og:image` (با وجود `twitter:card="summary_large_image"` در خط `17`)، `og:url`، `og:locale`، `favicon`/`manifest` و اسکیماهای `JSON-LD` (`Organization`/`LocalBusiness` برای ثبت رسمی شرکت در تیلبورگ و `Product`) و فایل‌های `robots.txt`/`sitemap.xml` کاملاً غایب‌اند. ۶) هیچ اثری از تایید Search Console یا آنالیتیکس سازگار با تغییر مسیر SPA نیست.
- **شرح:** نبود زیرساخت فنی پایه برای خزش، ایندکس مجزا و اشتراک‌گذاری صفحات و زبان‌های سایت در موتورهای جست‌وجو و شبکه‌های اجتماعی.
- **اثر و پیامد:** صفحات کلیدی `#product` و `#about` و کل نسخه هلندی سایت از دید خزنده‌های استاندارد HTML عملاً یتیم و غیرقابل تفکیک هستند، اشتراک‌گذاری لینک در شبکه‌های اجتماعی بدون تصویر پیش‌نمایش رندر می‌شود، و فرصت سئوی محلی هلند و نمایش غنی محصول از دست می‌رود.
- **روش بازتولید/تأیید:** بررسی `curl -sI http://127.0.0.1:3000/robots.txt` و `curl -sI http://127.0.0.1:3000/nonexistent-404` (بازگشت `200 text/html`) و خواندن `dist/index.html` و `Header.tsx`.
- **راهکار پیشنهادی:** مهاجرت به مسیریابی واقعی URL (`/`, `/product`, `/about`, `/nl`, `/nl/product`, `/nl/about`) با Pre-rendering (SSG برای مسیرهای ثابت) یا SSR سبک؛ تبدیل دکمه‌های ناوبری به `<a href>` استاندارد؛ تنظیم متادیتای منحصربه‌فرد، `canonical` و `hreflang` به ازای هر مسیر و زبان؛ ایجاد `public/robots.txt`، `public/sitemap.xml`، آیکون `favicon`، تصویر `og:image` اختصاصی و `JSON-LD`؛ و برگرداندن وضعیت واقعی `404` روی سرور برای مسیرهای ناموجود.
- **معیار پذیرش اصلاح:** هر ۶ مسیر اصلی (۳ صفحه × ۲ زبان) دارای HTML ازپیش‌رندرشده با `<title>`، `description`، `canonical` و `hreflang` یکتا باشند؛ `/robots.txt` و `/sitemap.xml` با فرمت صحیح سرو شوند؛ و مسیرهای نامعتبر وضعیت HTTP `404` بدهند.
- **وابستگی‌ها:** نیازمند همکاری با تنظیمات مسیر وب‌سرور در `[DEV-01]` و تفکیک زبان در `[I18N-01]`.

---

## ۸.۹. حوزه UI/UX و چندزبانه (`UI-01`, `UI-02`, `I18N-01`)

### [UI-01] تناقض هویت برند (`WaveloT`/`Waveiot`/`WAVELO`/`Helder`)، تضاد رنگ محصول و داده‌های پراکنده/تاییدنشده
- **حوزه:** UI-UX
- **وضعیت:** مشکل قطعی
- **شدت:** زیاد (P1)
- **اطمینان:** بالا
- **محل:** `metadata.json:2`، `package.json:2`، `Info.md:21`، `src/i18n/translations.ts:198,270,405,421,554,566-595,903`، `src/pages/AboutPage.tsx:233,257`، `src/components/Footer.tsx:74`، `src/components/InteractiveLocationCard.tsx`
- **شواهد:** ۱) `metadata.json:2` نام `"Helder — Product Launch"` و `package.json:2` نام `"react-example"` را نگه داشته‌اند. ۲) در متن UI هم‌زمان سه املای متفاوت برند (`WaveloT.tech`, `Waveiot.tech B.V.`, `WAVELO`) دیده می‌شود. ۳) در `translations.ts:405` واگن دوربین با رنگ **آبی موجی (`Wave Blue`)** معرفی شده اما در خط `421` و نسخه هلندی `903` از **نارنجی سیگنال (`Signal Orange` / `signaaloranje`)** نام برده شده است. ۴) مشخصات شرکت، ایمیل و مختصات به‌صورت پراکنده در چندین فایل کپی شده‌اند و ایمیل رسمی از سرویس رایگان `waveiot.tech@gmail.com` استفاده می‌کند (که در `Footer.tsx:74` قابل کلیک `mailto:` هم نیست). ۵) اسامی اعضای تیم (`translations.ts:566-595`) و برچسب «مقدماتی» جدول مشخصات بدون مدرک تایید کارفرما در کد ثابت شده‌اند.
- **شرح:** ناسازگاری در نام برند، پالت محصول، مستندات و اطلاعات تماس سازمانی که انسجام و اعتماد تجاری را تضعیف می‌کند.
- **اثر و پیامد:** سردرگمی مشتریان سازمانی و مهندسان درباره نام دقیق برند و رنگ سخت‌افزار تحویلی، کاهش اعتبار B2B به دلیل استفاده از جیمیل به‌جای دامنه رسمی، و ریسک انتشار اسامی تیم نمونه یا اطلاعات نادرست.
- **روش بازتولید/تأیید:** جست‌وجوی `Signal Orange\|signaaloranje\|Helder\|gmail\|Waveiot\|WaveloT` در کل مخزن.
- **راهکار پیشنهادی:** ایجاد یک فایل مرکزی `src/config/site.ts` برای نگهداری قطعی نام برند، اطلاعات حقوقی (`KvK`/`BTW`)، آدرس، تلفن و ایمیل دامنه‌ای (مثلاً `hello@wavelot.tech`)؛ تبدیل ایمیل فوتر به لینک `<a href="mailto:...">`؛ یکدست‌سازی `metadata.json`، `package.json` و `Info.md`؛ اصلاح ارجاعات رنگ منسوخ `Signal Orange` به `Wave Blue`؛ و تایید نهایی اسامی تیم و مشخصات با مالک محصول پیش از انتشار.
- **معیار پذیرش اصلاح:** تنها یک منبع اطلاعات شرکت وجود داشته باشد، هیچ اثری از `Helder` یا `Signal Orange` در کد باقی نماند، و تمامی مشخصات/اسامی تیم توسط کارفرما تایید شده باشند.
- **وابستگی‌ها:** اصلاح `metadata.json` باید با حفظ مجوزهای فنی پلتفرم انجام شود؛ ارجاعات `breakdownStages` پس از پاک‌سازی `[ARCH-01]` از بین می‌روند.

### [I18N-01] متون انگلیسی جامانده و دیالوگ‌های 3D تک‌زبانه در نسخه هلندی (`nl`)، نبود ماندگاری زبان و `hreflang`
- **حوزه:** UI-UX
- **وضعیت:** مشکل قطعی
- **شدت:** زیاد (P1)
- **اطمینان:** بالا
- **محل:** `src/components/OpticalAsciiTiles.tsx:273,279-281`، `InteractiveLocationCard.tsx:54,67,79,158`، `ProductSpecMatrix.tsx:215,233`، `ProductDofBento.tsx:76,144,154`، `TeamScrollGallery.tsx:160,290,314,379`، `eyeTrackerTextures.ts:88-180,550-702,1559-1774`، `translations.ts:1129`، `HomePage.tsx:140`، `ProductPage.tsx:141`، `AboutPage.tsx:87`، `src/App.tsx:26`، `index.html:2`
- **شواهد:** با انتخاب زبان هلندی (`nl`): ۱) دکمه‌های `'Reticle Field'` / `'Iris Matrix'` / `'Beam Vectors'`، `'Studio Map'` / `'HQ Building'` / `'Copied Tilburg address'`، `'SPEC 0...'` / `'CNC Anodized'`، `'1,080 mm'` / `'X-AXIS'` (به‌جای `'1.080 mm'` و `'X-as'`)، `'Tilburg Studio'`، تمام `aria-label`های اسکرول Hero، تمام حباب‌های مکالمه/محتوای مانیتور در صحنه 3D (`eyeTrackerTextures.ts`) و انتهای آدرس هلندی (`'Netherlands, Europe'` در خط `1129`) همچنان انگلیسی می‌مانند. ۲) زبان انتخاب‌شده (`useState<Language>('en')`) در URL یا `localStorage` ذخیره نمی‌شود و با Refresh یا باز کردن لینک از طرف کاربر هلندی همیشه به انگلیسی بازمی‌گردد. ۳) `<html lang="en">` در سند اولیه ثابت است و هیچ `hreflang` وجود ندارد.
- **شرح:** پیاده‌سازی ناقص دوزبانه‌سازی (`nl`) در اجزای تعاملی فرعی و 3D و نبود مکانیزم حفظ یا آدرس‌دهی زبان.
- **اثر و پیامد:** تجربه کاربری ترکیبی و غیرحرفه‌ای برای مخاطبان بومی هلند (بازار اصلی شرکت در تیلبورگ)، از دست رفتن زبان کاربر با هر Reload و ناممکن بودن اشتراک‌گذاری لینک مستقیم نسخه هلندی.
- **روش بازتولید/تأیید:** سوییچ زبان به `NL` در هدر و بررسی صفحات `#home`، `#product` و `#about`؛ زدن `F5` (بازگشت اجباری به `EN`).
- **راهکار پیشنهادی:** انتقال تمام رشته‌های هاردکدشده و دیالوگ‌ها/مانیتورهای 3D به دیکشنری `translations` (`en`/`nl`) و پاس دادن `language` به بافت‌های قابل ترجمه؛ نگهداری زبان در URL مسیر (`/nl/...`) و همگام‌سازی اختیاری با `localStorage`؛ و افزودن تگ‌های `hreflang`.
- **معیار پذیرش اصلاح:** در حالت `nl` حتی یک کلمه یا `aria-label` انگلیسی ناخواسته (به‌جز نام‌های برند/استاندارد فنی بین‌المللی) در DOM و بوم 3D باقی نماند و Refresh صفحه زبان `nl` را حفظ کند.
- **وابستگی‌ها:** مستقیماً با رفع نابودی صفحه حین تغییر زبان (`[PERF-05]`) و مسیریابی سئو (`[SEO-01]`) هم‌راستاست.

### [UI-02] تراکم بالای پنل تنظیمات 3D در موبایل (`25+` دکمه)، جفت‌سازی شکننده اندیسی گالری تیم و نبود `Intl.NumberFormat`
- **حوزه:** UI-UX
- **وضعیت:** پیشنهاد بهبود
- **شدت:** کم (P3)
- **اطمینان:** بالا
- **محل:** `src/components/EyeTrackerScene.tsx:3430-3725`، `src/components/TeamScrollGallery.tsx:160`، `src/components/ProductDofBento.tsx:76`
- **شواهد:** ۱) با باز کردن منوی کشویی تنظیمات در `EyeTrackerScene` بیش از ۲۵ دکمه (تنظیمات دوربین، حالت، نشانگر، رنگ بدنه، بک‌گراند و فید هر ۳ مانیتور) یک‌جا باز می‌شوند که در موبایل ارتفاع زیادی اشغال می‌کنند. ۲) در `TeamScrollGallery.tsx:160` آرایه `disciplines[idx]` صرفاً بر اساس شماره اندیس به عضو تیم متصل می‌شود به جای قرار گرفتن در یک شیء واحد. ۳) اعداد و مختصات پویا از `Intl.NumberFormat(locale)` استفاده نمی‌کنند.
- **شرح:** بهبودهای ساختاری رابط کاربری برای کاهش بار شناختی موبایل و مقاوم‌سازی مدل نمایشی داده‌ها و اعداد محلی.
- **اثر و پیامد:** پیمایش راحت‌تر کنترل‌های 3D روی نمایشگرهای کوچک و حذف ریسک جابه‌جایی برچسب‌ها هنگام تغییر ترتیب اعضای تیم.
- **روش بازتولید/تأیید:** باز کردن دکمه Settings در صحنه 3D با عرض موبایل و بررسی خط `160` فایل `TeamScrollGallery.tsx`.
- **راهکار پیشنهادی:** دسته‌بندی تنظیمات 3D در موبایل به ۲-۳ تب کوتاه (مثلاً نماها / نمایشگرها / ظاهر)، ادغام `discipline` درون مدل `TeamMember` و استفاده از `Intl.NumberFormat` برای تمام ارقام نمایشی پویا.
- **معیار پذیرش اصلاح:** ارتفاع داک بازشده در موبایل زیر یک ویوپورت کنترل شود و مدل عضو تیم تمام فیلدهای خود را یک‌جا در خود داشته باشد.
- **وابستگی‌ها:** مرتبط با `[RES-02]` و ساختار مدل داده‌ها در `[ARCH-02]`.

---

## ۸.۱۰. حوزه Testing (`TEST-01`)

### [TEST-01] فقدان کامل Linter (ESLint)، Formatter (Prettier) و تست‌های خودکار واحد، یکپارچگی و E2E
- **حوزه:** Testing
- **وضعیت:** مشکل قطعی
- **شدت:** متوسط (P2)
- **اطمینان:** بالا
- **محل:** `package.json:6-12` و کل درخت پروژه (۰ فایل `*.test.*`/`*.spec.*`، ۰ فایل پیکربندی Lint/Test)
- **شواهد:** اسکریپت `"lint": "tsc --noEmit"` در `package.json:11` تنها بررسی نحوی سست TypeScript را انجام می‌دهد؛ هیچ فریم‌ورک تست (`vitest`, `jest`, `@testing-library/react`, `playwright`), هیچ فایل تست خودکار و هیچ پیکربندی `ESLint` یا `Prettier` نصب و تعریف نشده است.
- **شرح:** نبود شبکه ایمنی خودکار برای کشف باگ‌های منطقی، دسترس‌پذیری، سرریز موبایل و رگرسیون بصری پیش از بیلد.
- **اثر و پیامد:** باگ‌های بحرانی مثل حذف ناگهانی عکس‌های `HardwareLoupeShowcase` و حذف `<form>` از `ProductReleaseDossierCard` و نشت متون انگلیسی بدون هیچ هشداری از دست توسعه عبور کرده‌اند.
- **روش بازتولید/تأیید:** بررسی `package.json` و جست‌وجوی فایل‌های تست/لینت در مخزن.
- **راهکار پیشنهادی:** نصب و پیکربندی `ESLint` (با پلاگین‌های `react-hooks`, `jsx-a11y`, `@typescript-eslint`), `Prettier`, `Vitest + React Testing Library` (برای فرم‌ها، مسیریابی، اعتبارسنجی و همگام‌سازی کلیدهای `en`/`nl`) و `Playwright + axe-core` (برای E2E، تست سرریز `320px–1920px` و WCAG) و اتصال آن‌ها به اسکریپت CI.
- **معیار پذیرش اصلاح:** اجرای `npm run lint` قوانین ESLint + `tsc --strict` را بررسی کند و مجموعه تست‌های واحد و E2E مسیرهای اصلی، فرم‌ها و ریسپانسیو را پوشش دهند.
- **وابستگی‌ها:** با سخت‌سازی `tsconfig.json` در `[ARCH-02]` و پایپ‌لاین CI در `[DEV-02]` کامل می‌شود.

---

## ۸.۱۱. حوزه Backend (`BE-01`)

### [BE-01] نبود زیرساخت اعتبارسنجی سرور (`maxLength`, `\r\n`, Rate Limit)، بقایای متناقض فایل سرور و پاسخ HTML روی `/api/*`
- **حوزه:** Backend
- **وضعیت:** ریسک بالقوه
- **شدت:** کم (P3) *(در معماری فعلی سرور فعال نیست؛ در زمان اتصال بک‌اند حیاتی می‌شود)*
- **اطمینان:** بالا
- **محل:** `package.json:10` (`rm -rf dist server.js`), `.env.example`, `metadata.json:5`, `HomePage.tsx:312-322`, `AboutPage.tsx:293-345`, رفتار سرور روی `/api/health`
- **شواهد:** ۱) بقایای قالب فول‌استک (`server.js` در `clean`، `GEMINI_API_KEY` و `APP_URL` در `.env.example`، `"MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API"` در `metadata.json:5`) بدون وجود سرور واقعی در مخزن مانده‌اند. ۲) مسیر آزمایشی `/api/health` روی سرور محلی پاسخ `200 OK` با `Content-Type: text/html` برمی‌گرداند. ۳) ورودی‌های فرم‌های کلاینت فاقد `maxLength`، محافظت ضداسپم و پاک‌سازی کاراکترهای `\r`/`\n` (جهت پیشگیری از Email Header Injection هنگام اتصال به Mailer سرور) هستند.
- **شرح:** ناسازگاری پیکربندی مخزن با ماهیت استاتیک فعلی و نبود کنترل‌های دفاعی ورودی/روتینگ برای زمان راه‌اندازی Endpointهای فرم.
- **اثر و پیامد:** ابهام معماری برای تیم استقرار، دریافت HTML به‌جای JSON در خطاهای مسیر `/api/*`، و ریسک Mail Bombing / Header Injection / Payload بزرگ هنگام اتصال ساده فرم‌ها در آینده.
- **روش بازتولید/تأیید:** بررسی `curl -sI http://127.0.0.1:3000/api/health` و خواندن `package.json:10` و `.env.example`.
- **راهکار پیشنهادی:** پاک‌سازی ارجاعات `server.js` و `GEMINI_API_KEY` در صورت تداوم معماری استاتیک، یا طراحی لایه `server.ts` استاندارد (با Zod, `maxLength`, حذف `\r\n`, `express-rate-limit`, کلید Idempotency و بازگشت دقیق `404 JSON` برای مسیرهای ناشناخته `/api/*`).
- **معیار پذیرش اصلاح:** درخواست به مسیر نامعتبر `/api/*` پاسخ `404 application/json` برگرداند، فایل‌های `.env.example` و `metadata.json` با معماری واقعی هم‌خوان باشند، و تمام فیلدهای فرم دارای سقف طول (`maxLength`) باشند.
- **وابستگی‌ها:** مستقیم مرتبط با رفع `[FE-03]` و `[DEV-01]`.

---

## ۸.۱۲. حوزه Dependencies & Licenses / Other (`DEP-01` و `DEP-02`)

### [DEP-01] قرارگیری ابزارهای ساخت در `dependencies`، ۶ پکیج بلااستفاده و نبود `package-lock.json` (`npm audit ENOLOCK`)
- **حوزه:** Other *(وابستگی‌ها و مجوزها)*
- **وضعیت:** مشکل قطعی
- **شدت:** زیاد (P1)
- **اطمینان:** بالا
- **محل:** `package.json:13-37` و ریشه مخزن (`bun.lock` بدون `package-lock.json`)
- **شواهد:** ۱) پکیج‌های ابزار ساخت و تایپ‌های کامپایل (`vite@8.4.2`, `@vitejs/plugin-react@6.3.1`, `@tailwindcss/vite@4.3.5`, `@types/three@0.187.0`) به‌اشتباه زیر `dependencies` به‌جای `devDependencies` ثبت شده‌اند (`package.json:15-17, 25`). ۲) ۵ پکیج سرور/AI (`@google/genai@2.32.0`, `express@4.22.3`, `dotenv@17.4.2`, `tsx@4.23.16`, `@types/express@4.17.25`) هیچ مصرفی در کد ندارند؛ همچنین `autoprefixer@10.7.1` کنار Tailwind v4 (`Lightning CSS` داخلی) بلااستفاده است. ۳) اجرای `npm audit --json` به‌دلیل نبود `package-lock.json` با خطای **`ENOLOCK` (کد خروج 1)** شکست خورد، زیرا مخزن فقط `bun.lock` (`70,039` بایت) دارد در حالی که ابزارهای CI متداول ممکن است روی `npm` تکیه کنند.
- **شرح:** مدیریت آشفته دسته‌بندی پکیج‌ها، نگهداری ۶ وابستگی غیرضروری در `node_modules` و ناهماهنگی Lockfile با اکوسیستم `npm`.
- **اثر و پیامد:** گسترش بی‌دلیل سطح حمله زنجیره تامین (`Supply Chain Attack Surface`) و زمان نصب CI، شکست ابزارهای امنیتی `npm audit` یا `npm ci` در محیط‌های استاندارد Node/GitHub Actions و نبود تکرارپذیری نصب با `npm`.
- **روش بازتولید/تأیید:** اجرای `npm audit --json` در ریشه پروژه (بازگشت `ENOLOCK`) و جست‌وجوی ایمپورت‌های `express`, `@google/genai`, `dotenv`, `tsx`, `autoprefixer` در `src/` و `vite.config.ts`.
- **راهکار پیشنهادی:** حذف ۶ پکیج بلااستفاده (در صورت تداوم معماری SPA استاتیک)، انتقال `vite`, `@vitejs/plugin-react`, `@tailwindcss/vite` و `@types/three` به `devDependencies`، و استانداردسازی روی یک مدیر بسته واحد (یا ثبت صریح `bun install --frozen-lockfile` در مستندات/CI و یا تولید `package-lock.json` در صورت استفاده از `npm`).
- **معیار پذیرش اصلاح:** لیست `dependencies` صرفاً شامل پکیج‌های واقعی ران‌تایم کلاینت (`react`, `react-dom`, `three`, `motion`, `lucide-react`) باشد و دستور Audit قفل‌شده متناسب با مدیر بسته پروژه بدون خطا اجرا شود.
- **وابستگی‌ها:** تصمیم‌گیری درباره حذف `express`/`dotenv` وابسته به رویکرد انتخابی برای بک‌اند فرم‌ها در `[FE-03]` و `[BE-01]` است.

### [DEP-02] مجوزهای Build-time غیر-MIT (`MPL-2.0`، `CC-BY-4.0`) و اتکا به نسخه‌های بسیار تازه Toolchain (`typescript@7.0.2`, `vite@8.4.2`)
- **حوزه:** Other *(وابستگی‌ها و مجوزها)*
- **وضعیت:** پیشنهاد بهبود
- **شدت:** کم (P3)
- **اطمینان:** بالا
- **محل:** `node_modules` (`183` دایرکتوری پکیج)، `package.json:25,35` و `tsconfig.json:5`
- **شواهد:** اسکن SPDX روی تمام ۱۸۳ پکیج نصب‌شده نشان داد مجوزها شامل `147` MIT، `13` BSD-3-Clause، `12` Apache-2.0، `5` ISC، `2` **`MPL-2.0`** (`lightningcss@1.33.0`, `lightningcss-linux-x64-gnu@1.33.0`)، `1` BSD-2-Clause (`dotenv`)، `1` BlueOak-1.0.0 (`graceful-fs`)، `1` **`CC-BY-4.0`** (`caniuse-lite@1.0.30001833`) و `1` 0BSD (`tslib`) هستند. همچنین پروژه از **`typescript@^7.0.2`** و **`vite@^8.3.0` (`8.4.2`)** در کنار گزینه legacy `"useDefineForClassFields": false` استفاده می‌کند.
- **شرح:** اگرچه هیچ مجوز Copyleft قوی (`GPL`/`AGPL`) وجود ندارد و `MPL-2.0` / `CC-BY-4.0` صرفاً ابزارهای Build-time هستند و وارد باندل کلاینت نمی‌شوند، نسخه‌های پیشرو Toolchain با دامنه‌های باز (`^`) در `package.json` نیازمند قفل دقیق‌تر در CI هستند.
- **اثر و پیامد:** احتمال بروز تغییرات رفتاری بین نصب‌های با `^` روی نسخه‌های `Vite 8` و `TS 7` و ریسک ناسازگاری گزینه قدیم `useDefineForClassFields: false` با استاندارد جدید کلاس‌های ES2022.
- **روش بازتولید/تأیید:** اسکن فایل‌های `package.json` درون `node_modules` و بررسی نسخه‌های `typescript`/`vite`.
- **راهکار پیشنهادی:** مستندسازی اطلاعیه License ابزارهای ساخت در فایل حقوقی، حذف گزینه منسوخ `useDefineForClassFields: false` پس از تست رگرسیون، و نصب همیشه به‌صورت `frozen-lockfile` در CI.
- **معیار پذیرش اصلاح:** نصب محیط CI با Lockfile قفل‌شده تکرارپذیر باشد و تمام وابستگی‌های ران‌تایم مرورگر تحت مجوزهای مجاز (`MIT`/`ISC`/`BSD`/`Apache-2.0`) مستند شده باشند.
- **وابستگی‌ها:** هم‌راستا با `[DEP-01]` و `[DEV-02]`.

---

## ۸.۱۳. موارد اطلاعاتی (`INFO-01` تا `INFO-03`)

### [INFO-01] معماری Stateless کلاینت بدون سرور اختصاصی، دیتابیس و سیستم احراز هویت
- **حوزه:** Backend *(و ارجاع متقابل از Database و Security)*
- **وضعیت:** بررسی‌نشده *(بخش‌های SQL/Auth در عمل در پروژه وجود ندارند)*
- **شدت:** اطلاعاتی
- **اطمینان:** بالا
- **محل:** کل مخزن (`src/`, `package.json`, `Info.md`)
- **شواهد:** هیچ `server.ts`, فایل Migration, جدول SQL/NoSQL, کوکی، توکن JWT/OAuth، `localStorage` یا API احراز هویت در مخزن نیست؛ همچنین در کل `src/` هیچ `dangerouslySetInnerHTML`/`innerHTML`/`eval` و هیچ Secret واقعی یافت نشد.
- **شرح:** پروژه در وضعیت فعلی به‌صورت یک سایت استاتیک عمومی طراحی شده؛ از این رو آسیب‌پذیری‌های کلاسیک سرور/دیتابیس نظیر SQLi، IDOR، CSRF کوکی‌محور و Session Hijacking در وضعیت فعلی موضوعیت ندارند.
- **اثر و پیامد:** سطح حمله بسیار کوچک سمت سرور، اما در عوض ناتوانی فعلی در پردازش واقعی فرم‌های ثبت سرنخ (`[FE-03]`).
- **روش بازتولید/تأیید:** جست‌وجوی الگوهای سرور، DB، احراز هویت و تزریق DOM در سراسر `src/`.
- **راهکار پیشنهادی:** در صورت تداوم ماهیت استاتیک، از بک‌اند سبک فقط برای فرم‌ها استفاده شود و در صورت افزودن حساب کاربری یا داشبورد در آینده، ممیزی کامل Backend و RBAC دوباره اجرا گردد.
- **معیار پذیرش اصلاح:** مستندسازی شفاف مرز سیستم (کلاینت استاتیک در برابر بک‌اند آتی).
- **وابستگی‌ها:** مرتبط با `[FE-03]` و `[BE-01]`.

### [INFO-02] نتیجه پاک اسکن امنیتی وابستگی‌ها (`bun audit`) و نبود تعارض مجوزهای Copyleft قوی
- **حوزه:** Other *(وابستگی‌ها و مجوزها)*
- **وضعیت:** پیشنهاد بهبود *(مستندسازی نتیجه مثبت و حفظ تداوم اسکن)*
- **شدت:** اطلاعاتی
- **اطمینان:** بالا
- **محل:** `bun.lock` (`70,039` بایت) و `node_modules/`
- **شواهد:** اجرای واقعی **`bun audit`** (`v1.4.5`) نتیجه **`No vulnerabilities found (checked 269 packages) [167.00ms]`** را ثبت کرد و در تمام ۱۸۳ دایرکتوری پکیج، صفر مجوز `GPL` یا `AGPL` دیده شد.
- **شرح:** در زمان ممیزی هیچ آسیب‌پذیری شناخته‌شده‌ای (CVE) در گراف فعلی وابستگی‌های نصب‌شده وجود ندارد.
- **اثر و پیامد:** تایید سلامت فعلی گراف پکیج‌ها (در عین حال نیاز به حذف پکیج‌های بلااستفاده طبق `[DEP-01]` برای کوچک نگه داشتن این گراف).
- **روش بازتولید/تأیید:** اجرای دستور خواندنی `bun audit` در ریشه پروژه.
- **راهکار پیشنهادی:** گنجاندن `bun audit` (یا `osv-scanner` / Dependabot) در برنامه هفتگی و پایپ‌لاین CI پس از هر تغییر `bun.lock`.
- **معیار پذیرش اصلاح:** اجرای خودکار اسکن آسیب‌پذیری در هر Pull Request.
- **وابستگی‌ها:** مکمل `[DEP-01]`.

### [INFO-03] محدودیت‌های اجرایی محیط ممیزی (عدم دسترسی به Chromium/Lighthouse، Cloud Run و Search Console)
- **حوزه:** Performance *(و پوشش‌دهنده محدودیت‌های Responsive، Security و SEO)*
- **وضعیت:** بررسی‌نشده
- **شدت:** اطلاعاتی
- **اطمینان:** بالا
- **محل:** محیط اجرای ممیزی
- **شواهد:** دستور `which chromium google-chrome chromium-browser playwright lighthouse` بدون خروجی بود؛ دسترسی به پنل Cloud Run، Cloudflare/Nginx تولید و Google Search Console وجود نداشت.
- **شرح:** تمام نتایج غیرقابل اندازه‌گیری ران‌تایم، در بخش ۲۱ گزارش به‌طور شفاف فهرست شده‌اند و هیچ عدد ساختگی برای LCP، INP، CLS، FPS واقعی یا رتبه گوگل تولید نشده است.
- **اثر و پیامد:** امتیاز حوزه‌های Performance، Responsive و DevOps باید پس از استقرار روی Staging با اجرای واقعی Lighthouse و مرورگر تکمیل شود.
- **روش بازتولید/تأیید:** بررسی عدم وجود ابزارهای مرورگر Headless در محیط.
- **راهکار پیشنهادی:** اجرای چک‌لیست آزمایشگاهی بخش ۲۴ روی محیط Staging دارای Chromium/Playwright و بررسی مستقیم هدرهای تولید.
- **معیار پذیرش اصلاح:** تکمیل تمام ردیف‌های بخش ۲۱ با داده‌های واقعی پس از نخستین استقرار Staging.
- **وابستگی‌ها:** پس از انجام اقدامات `[DEV-01]` و `[DEV-02]`.

---

# ۹. بررسی جداگانه صفحات و مسیرهای اصلی سایت

| مسیر / بخش | وضعیت پیاده‌سازی و عملکرد | وضعیت موبایل / تبلت / دسکتاپ | مهم‌ترین یافته‌های مرتبط |
|---|---|---|---|
| **مسیر `#home` (پیش‌فرض)** (`HomePage.tsx`) | رندر کامل Hero + دوربین SVG دو‌بعدی (`HeroInteractiveEye`)، نوار `KinematicMarquee`، صحنه 3D (`EyeTrackerScene` به‌صورت lazy)، کارت‌های ۳گانه، شبکه تعاملی `OpticalAsciiTiles`، آکاردئون `EngineeringAccordion`، کارت‌های نکات و فرم خبرنامه. | موبایل `320px`: کلیپ‌شدن دکمه‌های `OpticalAsciiTiles`؛ نبود `overflow-x-clip`. تبلت `1024px`: تراکم آکاردئون ۶ستونه با `h-[470px]`. دسکتاپ: متوازن و جادار. | `[FE-03]` (خبرنامه بدون ارسال)، `[PERF-01/02/03/04]`، `[A11Y-01]`، `[RES-01]`، `[SEO-01]` |
| **مسیر `#product`** (`ProductPage.tsx`) | Hero همراه پارالاکس موس و ۴ کارت آماری، بنچمارک ۲-DOF (`ProductDofBento`)، بخش خراب `HardwareLoupeShowcase`، ماتریس مشخصات (`ProductSpecMatrix`) و کارت بدون فرم `ProductReleaseDossierCard`. | موبایل `320px`: سرریز افقی `PrecisionButton` با `whitespace-nowrap`. تبلت `768–1024px`: گرید ۲/۴ ستونه منظم. دسکتاپ: کامل به‌جز دو بخش ازکارافتاده. | **`[FE-01]` (P0)**، **`[FE-02]` (P0)**، `[A11Y-01]` (گیمبال)، `[RES-01]`، `[UI-01]` (Wave Blue vs Signal Orange) |
| **مسیر `#about`** (`AboutPage.tsx`) | Hero تیلبورگ، آمار شرکت، داستان با تصاویر HQ/استودیو، ۳ اصل، گالری ۴عضوی تیم (`TeamScrollGallery`)، اطلاعات تماس ثبتی (`KvK/BTW`) + نقشه `InteractiveLocationCard` و فرم تماس ۳فیلدی. | موبایل: دکمه اسکرول Hero با `hidden sm:inline-flex` مخفی شده؛ گالری تیم در موبایل تمیز و ۴۴px است. تبلت/دسکتاپ: متوازن و خوانا. | **`[FE-03]` (P0)** (فرم تماس ساختگی)، `[FE-05]` (`alt` غلط Hero)، `[RES-02]`، `[UI-01]` (اسامی تیم و `@gmail.com`) |
| **مسیرهای نامعتبر / 404** (مثل `/product`, `/#pricing`, `/nonexistent-404`) | نبود کامل صفحه 404: تابع `getInitialPage()` در `App.tsx:16-23` هر Hash نامعتبر را بی‌صدا به `'home'` می‌فرستد و سرور برای هر URL ناموجود پاسخ `200 text/html` می‌دهد (**Soft-404**). | یکسان با `#home` (بدون اطلاع به کاربر درباره خطای مسیر). | `[FE-05]`، `[SEO-01]`، `[DEV-01]` |
| **المان‌های مشترک (`Header`, `Footer`, `EyeTrackingLoader`)** | ناوبری ۳صفحه‌ای با `<button>` به‌جای `<a href>`، نوار پیشرفت اسکرول ۲px، منوی همبرگری با پشتیبانی `Escape`، لودر بوت و فوتر با سوئیچر `EN/NL`. | موبایل: منوی کشویی فاقد قفل اسکرول بدنه و `overflow-y-auto` (بریدگی در Landscape)؛ دکمه‌های زبان کشو و لینک فوتر زیر `44px`. تبلت/دسکتاپ: تک‌خطی و مرتب. | `[FE-04]` (ID تکراری SVG در Loader)، `[RES-02]`، `[SEO-01]`، `[PERF-05]` |

---

# ۱۰. بررسی جداگانه Responsive در موبایل، تبلت و دسکتاپ (`320px` تا `1920px`)

> **صراحت وضعیت تست:** در محیط ممیزی فعلی مرورگر Headless (Chromium / Chrome / Playwright) نصب نبود؛ بنابراین **تست رندر واقعی پیکسلی در مرورگر انجام نشده است** (`[INFO-03]`). ارزیابی زیر تماماً بر پایه بازرسی دقیق DOM، کلاس‌های Tailwind CSS v4 (نقاط شکست `sm:640`, `md:768`, `lg:1024`, `xl:1280`)، قواعد `overflow`/`whitespace-nowrap`، ابعاد لمسی و واحدهای ارتفاع (`100svh`) تدوین شده است.

### ۱) ماتریس وضعیت در عرض‌های مرجع استاندارد

| رده عرض | عرض‌های بررسی‌شده | وضعیت | یافته‌های کلیدی از روی کد |
|---|---|---|---|
| **موبایل کوچک** | `320px` | **نقص قطعی (`[RES-01]`)** | فضای مفید داخل کارت `224–288px`؛ دکمه‌های `whitespace-nowrap` بدون `flex-wrap` در `OpticalAsciiTiles.tsx:274` کلیپ می‌شوند؛ دکمه Hero صفحه محصول (`ProductPage.tsx:107`) در هر دو زبان به‌خصوص `nl` سرریز فشار عرضی دارد؛ گرید ۲ستونه دوربین صحنه 3D (`EyeTrackerScene.tsx:3447`) تنگ است. |
| **موبایل استاندارد و بزرگ** | `375px`, `390px`, `430px` | **چیدمان خوب / ضعف لمسی (`[RES-02]`)** | گریدها تک‌ستونه (`grid-cols-1`) و تصاویر Hero با `object-[74%_42%]` / `object-[66%_42%]` / `object-[58%_35%]` تنظیم شده‌اند؛ قفل هوشمند تک‌انگشتی صحنه 3D (`touchAction: 'pan-y'`) مانع تله اسکرول می‌شود. اما دکمه‌های زبان منوی موبایل، فوتر، نقشه و ۲۵+ دکمه صحنه 3D ارتفاع `< 44px` دارند و `viewport-fit=cover`/`safe-area-inset` غایب است. |
| **تبلت** | `768px` (`md`), `1024px` (`lg`) | **خوب در `768px` / ریسک تراکم در `1024px`** | در `768px` نوار ناوبری تک‌خطی فعال و کارت‌های دو/سه‌ستونه متعادل‌اند. در `1024px` آکاردئون ۶ستونه افقی `EngineeringAccordion.tsx:59` (`h-[470px]`) فعال می‌شود که هر ستون بسته `~107px` و متن هلندی بازشده تحت فشار ارتفاع قرار می‌گیرد. |
| **لپ‌تاپ و دسکتاپ عریض** | `1280px`, `1440px`, `1920px` | **مطلوب و متوازن** | کانتینر مرکزی `max-w-[1200px]` عرض خط خوانش را کنترل می‌کند، در حالی که Heroها، `KinematicMarquee`، صحنه 3D (`h-[calc(100svh-4rem)]`) و گالری تیم تمام عرض `1920px` را بدون شکستگی پر می‌کنند. |

### ۲) وضعیت تفکیکی موبایل، تبلت و دسکتاپ برای هر صفحه
- **صفحه `#home`:** در موبایل `HomePage.tsx:79` فاقد `overflow-x-clip` است و در نمایشگر `320×568` باکس `HeroInteractiveEye` زیر دکمه‌های CTA می‌آید و از یک اسکرین فراتر می‌رود؛ داک صحنه 3D هنگام باز کردن تنظیمات به ارتفاع `>1100px` می‌رسد و `OpticalAsciiTiles` کلیپ می‌شود (`[RES-01]`). در تبلت `768px` ستون‌های ۳گانه `pillars`/`tips` خوانا هستند و در `1024px–1920px` Hero دو‌ستونه (`7/5`) و صحنه 3D تمام‌عرض عالی نمایش داده می‌شوند (به‌جز تراکم آکاردئون در `1024px`).
- **صفحه `#product`:** در موبایل دکمه `PrecisionButton` با `whitespace-nowrap` در `320px` سرریز دارد؛ کارت‌های گیمبال/اسلایدر (`ProductDofBento` با ارتفاع اسلایدر `44px`) در لمس کار می‌کنند؛ ماتریس مشخصات به‌جای `<table>` عریض به‌صورت `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4` پیاده شده (نکته مثبت بدون سرریز جدولی)، اما راهنمای `"Move cursor..."` در موبایل بی‌معناست. تبلت و دسکتاپ منظم‌اند، ولی کل صفحه به‌دلیل `[FE-01]` و `[FE-02]` محتوای ناقص دارد.
- **صفحه `#about`:** در موبایل دکمه اسکرول Hero با `hidden sm:inline-flex` پنهان شده و `AboutPage.tsx:46` فاقد `overflow-x-clip` است؛ اما `TeamScrollGallery` (`lg:hidden`) یک کارت بزرگ بالای ۴ تصویر کوچک با دکمه‌های ایده‌آل `44×44px` نمایش می‌دهد و فرم تماس تمام‌عرض و خواناست. در تبلت `768–1024px` آمار و اصول ۳ستونه و در `1024px+` گالری افقی بازشو (`h-[500px]`/`h-[530px]`) فعال می‌شود.

### ۳) جمع‌بندی موارد بررسی ۱۲گانه Responsive
۱. **Horizontal Overflow:** کلیپ دکمه‌ها در `320px` (`[RES-01]`). ۲. **Layout/Grid:** شکستگی و تراکم در `320px` و `1024px`. ۳. **اندازه تعاملی:** دکمه‌های `<44px` در هدر کشویی، فوتر، نقشه و کنترل 3D (`[RES-02]`). ۴. **خوانایی فونت:** تیترهای `clamp(...)` بسیار عالی (`31–57px`)، اما برچسب‌های `10–11px` کوچک هستند. ۵. **Navigation موبایل:** فاقد Body Scroll Lock، Focus Trap و `overflow-y-auto` (`[RES-02]`). ۶. **Media Responsive:** نبود `srcSet`/`sizes` (`[FE-06]`). ۷. **فرم/جدول:** فرم‌ها تک‌ستونه و بدون `<table>` سرریزدهنده (مثبت). ۸. **Drawer/Tooltip:** کشوی 3D روی موبایل طولانی است (`[UI-02]`). ۹. **Safe Area:** نبود `viewport-fit=cover` و `env(safe-area-inset-*)`. ۱۰. **Touch:** محافظ هوشمند اسکرول 3D با دابل‌تپ (مثبت). ۱۱. **پنهان‌شدن محتوا:** حذف عمدی دکمه اسکرول `AboutPage` در `<640px`. ۱۲. **تفاوت موبایل/دسکتاپ:** افکت‌های پارالاکس، گیمبال و هاله ماوس روی موبایل کارایی پویا ندارند.

---

# ۱۱. گزارش SEO

> **تاکید روش‌شناختی:** بدون دسترسی به **Google Search Console**، لاگ خزنده‌ها یا ابزارهای سرچ زنده، هیچ ادعایی درباره رتبه گوگل، ترافیک ارگانیک یا وضعیت واقعی ایندکس صفحات مطرح نمی‌شود.

| ردیف / محور سئو (۱۹ محور کامل) | وضعیت واقعی مشاهده‌شده | ارجاع یا شواهد کد |
|---|---|---|
| **۱. Title و Meta Description یکتا** | **نقص قطعی (`[SEO-01]`)** | تنها یک `<title>` و `<meta description>` ثابت در `index.html:6-10` برای کل سایت و دو زبان (توصیف‌کننده رنگ پالت به‌جای ارزش تجاری). |
| **۲. ساختار Heading (`H1–H6`)** | **نقص قطعی (`[FE-05]`)** | هر صفحه دقیقاً یک `<h1>` دارد؛ اما پرش `h1 -> h3` در `HomePage` (`OpticalAsciiTiles`) و `ProductPage` (`HardwareLoupeShowcase`) وجود دارد. |
| **۳. URLهای خوانا و Canonical** | **نقص قطعی (`[SEO-01]`)** | مسیریابی Hash (`/#home`, `/#product`, `/#about` در `App.tsx:16-23`) بدون URL خوانای `/product` و فاقد تگ `<link rel="canonical">`. |
| **۴. `robots.txt` و `sitemap.xml`** | **نقص قطعی (`[SEO-01]`)** | وجود ندارند؛ درخواست `/robots.txt` و `/sitemap.xml` در سرور پاسخ `200 text/html` برمی‌گرداند. |
| **۵. Indexability و مشکلات Crawl** | **نقص قطعی (`[SEO-01]`)** | وابستگی کامل به JS + Hash باعث می‌شود خزنده‌های غیراجراکننده JS فقط پوسته خالی را ببینند؛ نبود `favicon` و `manifest`. |
| **۶. Meta Robots** | **سالم (نیازمند کنترل Preview)** | تگ اشتباه `noindex` در کد وجود ندارد؛ اما محیط‌های Preview پیش از تولید باید کنترل شوند تا اشتباهی ایندکس نشوند. |
| **۷. Open Graph و Twitter Cards** | **نقص قطعی (`[SEO-01]`)** | با وجود `twitter:card="summary_large_image"` در `index.html:17`، تگ‌های `og:image`, `twitter:image`, `og:url`, `og:locale` کاملاً غایب‌اند. |
| **۸. Structured Data (`Schema.org`)** | **غایب (`[SEO-01]`)** | هیچ بلاک `application/ld+json` برای `Organization`/`LocalBusiness` (ثبت هلند) یا `Product` در سند نیست. |
| **۹. لینک‌سازی داخلی و خارجی** | **نقص درونی (`[SEO-01]`)** | ناوبری داخلی با `<button>` به‌جای `<a href>` پیاده شده؛ لینک‌های خارجی گوگل مپس دارای `rel="noopener noreferrer"` ایمن هستند. |
| **۱۰. Broken Link و Redirect Chain** | **بدون لینک شکسته `<a href>` / Preload غلط** | لینک `<a>` شکسته نیست، ولی `<link rel="preload">`های `index.html` به فایل‌های بلااستفاده اشاره دارند (`[PERF-01]`). |
| **۱۱. تصاویر، `Alt Text` و نام فایل** | **نقص قطعی (`[FE-05]`)** | `alt` غلط روی Hero صفحه About و عنوان تبلیغاتی به جای توصیف تصویر روی Hero خانه؛ نام فایل‌های مبهم و هَش‌دار (`image_bc0b9034.webp`). |
| **۱۲. محتوای تکراری، کم‌ارزش یا ناقص** | **نقص بحرانی (`[FE-01]`, `[FE-02]`, `[UI-01]`)** | صفحه محصول به‌خاطر حذف تصویر بازرس سخت‌افزار و حذف فرم دوزیه ناقص است؛ تضاد نام برند و رنگ هویت معنایی را ضعیف می‌کند. |
| **۱۳. صفحات یتیم و عمق دسترسی** | **یتیم برای خزنده HTML (`[SEO-01]`)** | عمق دسترسی کاربر `۱` کلیک است، اما برای خزنده بدون اجرای JS صفحات `#product` و `#about` فاقد لینک `<a href>` هستند. |
| **۱۴. چندزبانه‌سازی و `hreflang`** | **غایب (`[I18N-01]`, `[SEO-01]`)** | `<html lang="en">` ثابت و یک URL واحد برای هر دو زبان؛ هیچ تگ `hreflang="en"` / `nl` / `x-default` وجود ندارد. |
| **۱۵. SEO محلی (Local SEO)** | **پتانسیل مغفول (`[SEO-01]`, `[UI-01]`)** | NAP شرکت (`Waveiot.tech B.V.`, `Renkumlaan 117 Tilburg`, `KvK/BTW`, `+31647200179`) در UI هست ولی بدون JSON-LD، URL هلندی و با ایمیل `@gmail.com`. |
| **۱۶. رندر قابل ایندکس (SPA/SSR)** | **CSR خالص (`[SEO-01]`)** | فایل `dist/index.html` تنها `<div id="root"></div>` دارد و هیچ Prerendering/SSG/SSR برای مسیرها انجام نمی‌شود. |
| **۱۷. Core Web Vitals و اثر عملکرد** | **گلوگاه‌های قابل اثبات (`[PERF-01..05]`)** | *(بدون اندازه‌گیری عددی)*: لودر `850ms`، Preloadهای نادرست و دانلود `~15 MB` در بوت LCP را تهدید می‌کنند؛ `rAF` بدون توقف INP را تحت فشار می‌گذارد. |
| **۱۸. صفحات `404`، `301` و `302`** | **Soft-404 (`[SEO-01]`, `[FE-05]`)** | همه مسیرهای نامعتبر وضعیت `200 OK` و صفحه خانه برمی‌گردانند؛ هیچ قاعده `301` یا صفحه `404` واقعی تعریف نشده است. |
| **۱۹. Google Search Console و آنالیتیکس** | **غایب (`[DEV-02]`, `[INFO-03]`)** | هیچ تگ تایید `google-site-verification`، `GA4`/`GTM` یا `Plausible` و ردیابی تغییر مسیر Hash وجود ندارد. |

---

# ۱۲. گزارش امنیت

> **صراحت روش‌شناختی:** تمامی یافته‌های امنیتی با روش غیرمخرب، بدون اجرای تست نفوذ زنده روی محیط‌های ابری تولید و بدون افشای هیچ Secret یا دستورالعمل بهره‌برداری مخرب ثبت شده‌اند.

### ۱) ماتریس OWASP Top 10 (۲۰۲۱)

| دسته OWASP | وضعیت در کد فعلی | شدت ریسک | شواهد و ارجاع یافته |
|---|---|---|---|
| **A01: Broken Access Control** | افشا در سرو Dev (`[DEV-01]`) / بدون Auth در کلاینت | زیاد در Dev / پایین در `dist/` | سرور Dev فایل‌های `/report.md`, `/package.json`, `/vite.config.ts` و `/src/*` را با `200 OK` سرو می‌کند (`dist/` بدون فایل منبع است). |
| **A02: Cryptographic Failures** | نبود اجبار HSTS/HTTPS در مخزن + فونت خارجی | متوسط (`[SEC-01]`) | هیچ کلید یا داده حساسی رمزنگاری/ذخیره نمی‌شود، اما پیکربندی HSTS/HTTPS درون مخزن نیست (`[DEV-02]`). |
| **A03: Injection (XSS / SQLi / Header)** | پاک در XSS فعلی / نیاز به محافظ ورودی آتی | پایین فعلی / متوسط آتی (`[BE-01]`) | صفر `dangerouslySetInnerHTML`/`innerHTML`/`eval` و صفر SQL؛ اما فرم‌ها بدون `maxLength` و فیلتر `\r\n` هستند. |
| **A04: Insecure Design** | حذف خاموش داده فرم و نبود ضدربات | بحرانی از نظر محصولی (`[FE-03]`, `[SEC-01]`) | سه فرم بدون ذخیره داده پیام موفقیت می‌دهند و فاقد Rate Limit / Turnstile / Honeypot و رضایت GDPR هستند. |
| **A05: Security Misconfiguration** | نبود Security Headerها + `allowedHosts: true` | زیاد (`[DEV-01]`, `[SEC-01]`) | نبود `CSP`, `frame-ancestors`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`؛ `allowedHosts: true` در `vite.config.ts:49`؛ پاسخ HTML روی `/api/*`. |
| **A06: Vulnerable & Outdated Components** | پاک در `bun audit` / ۶ پکیج اضافی (`[DEP-01]`) | پایین در CVE / متوسط زنجیره تامین | `bun audit` (`۰` آسیب‌پذیری در ۲۶۹ پکیج؛ `[INFO-02]`)، اما نصب ۶ پکیج غیرضروری و خطای `ENOLOCK` در `npm audit`. |
| **A07: Identification & Auth Failures** | موضوعیت ندارد | اطلاعاتی (`[INFO-01]`) | بدون صفحه ورود، سشن، کوکی یا توکن JWT/OAuth. |
| **A08: Software & Data Integrity Failures** | فونت خارجی بدون SRI و فایل‌های بدون Hash | متوسط (`[SEC-01]`, `[PERF-01]`) | فونت گوگل بدون SRI و کپی فایل‌های `dist/src/assets` و `public/` بدون Content Hash. |
| **A09: Security Logging & Monitoring Failures** | نبود `ErrorBoundary` و پایش خطا | متوسط (`[FE-04]`, `[DEV-02]`) | سرکوب خطا در `realisticOperator.ts:377` و نبود ابزار پایش خطای کلاینت/سرور. |
| **A10: SSRF** | موضوعیت ندارد | اطلاعاتی (`[INFO-01]`) | نبود سرور بک‌اند و پروکسی URL سمت سرور. |

### ۲) سایر محورهای امنیتی ۲۲گانه
- **XSS، SQLi، CSRF، Redirects و Secrets:** تزریق DOM یا کوئری SQL وجود ندارد؛ تمام لینک‌های خروجی گوگل مپس (`target="_blank"`) با `rel="noopener noreferrer"` محافظت شده‌اند (`InteractiveLocationCard.tsx:86,171`)؛ کلید API واقعی یا `.env` واقعی در مخزن نیست؛ مسیریابی از لیست سفید ثابت پیروی می‌کند و Open Redirect ندارد. (با این حال لینک `mailto:` و تماس `waveiot.tech@gmail.com` در معرض جمع‌آوری ربات‌های اسپم و ریسک DNS Rebinding روی `vite dev` با `allowedHosts: true` وجود دارد).

---

# ۱۳. گزارش عملکرد و سرعت

> **اصول اندازه‌گیری:** کلیه اعداد زیر مستقیماً از اجرای واقعی `npm run build` (`vite v8.4.2`)، بررسی اندازه فایل‌ها (`du`/`ls`) و درخواست HTTP محلی (`curl`) به دست آمده‌اند. **به‌دلیل نبود Chromium و Lighthouse، هیچ عدد تخمینی برای LCP، INP یا CLS گزارش نمی‌شود** (`[INFO-03]`).

### ۱) متریک‌های واقعی استخراج‌شده از بیلد و دارایی‌ها

| متریک / فایل واقعی | مقدار خام | مقدار Gzip | وضعیت و تحلیل |
|---|---:|---:|---|
| **زمان بیلد (`npm run build`)** | **`1.35s`** (`2,102` ماژول) | — | موفق (`exit 0`) همراه با **۲ هشدار** (`__dirname` در `vite.config` و اندازه چانک‌ها) |
| **حجم کل خروجی `dist/`** | **`33 MiB`** (`60` فایل) | — | متورم از `assets: 19M`, `models: 9.9M`, `src: 4.1M` (`[ARCH-01]`, `[PERF-01]`) |
| **چانک اصلی (`index-*.js`)** | **`592.43 kB`** ⚠️ | **`169.67 kB`** | بالای سقف `500 kB` (شامل کل ۳ صفحه، `50.1 KB` ترجمه و منطق مرده) (`[PERF-03]`) |
| **چانک سه بعدی (`vendor-three-*.js`)** | **`679.60 kB`** ⚠️ | **`170.49 kB`** | بالای سقف `500 kB`؛ بارگذاری هنگام ایمپورت `EyeTrackerScene` (`[PERF-03]`) |
| **چانک `EyeTrackerScene-*.js`** | **`98.52 kB`** | **`30.51 kB`** | Lazy-split شده، اما بدون `IntersectionObserver` در `#home` فوراً لود می‌شود |
| **چانک `vendor-motion-*.js` / `vendor-icons` / `runtime`** | `128.68` / `29.24` / `1.05 kB` | `42.45` / `10.84` / `0.57 kB` | تفکیک‌شده توسط `manualChunks` |
| **جمع کل JavaScript تولیدی** | **`1,529.52 kB`** | **`424.53 kB`** | نیازمند Lazy Split صفحات و زبان‌ها برای افت زیر نصف (`[PERF-03]`) |
| **باندل CSS (`index-*.css`)** | **`72.63 kB`** | **`11.63 kB`** | بهینه و فشرده با Tailwind v4 |
| **مدل 3D فعال (`/models/operator.glb`)** | **`4,721,528` B (`4.6 MiB`)** | — | بدون Draco/Meshopt، کش `no-cache` و احتمال دانلود موازی دوگانه (`[PERF-02]`, `[PERF-03]`) |
| **تصاویر طبیعت 3D و Heroهای `.jpg`** | `1,381` + `991` + `565` + `617 kB` | — | **`3.55 MB`** تصویر JPG سنگین؛ دو عکس طبیعت صرفاً برای بوم کوچک `640×360` هستند (`[PERF-03]`) |

### ۲) خلاصه ۱۴ محور عملکردی
- **بهینه‌سازی شبکه و Preload:** `index.html` تصاویر غلط را preload می‌کند (`[PERF-01]`) و `assetPreloader.ts` بلافاصله ۲۱ تصویر + `4.6 MiB` GLB را در پس‌زمینه می‌گیرد (`[PERF-02]`).
- **Lazy Loading و Cache:** کل صفحات باهم باندل شده‌اند، `ResilientImage` از `loading="eager"` استفاده می‌کند (`[FE-06]`)، پاسخ‌های سرور `Cache-Control: no-cache` و بدون Gzip/Brotli هستند و هیچ CDN اختصاصی‌ای پیکربندی نشده (`[DEV-02]`).
- **Rendering و حافظه:** حلقه `rAF` صحنه 3D خارج از دید متوقف نمی‌شود (`[PERF-04]`)، تغییر زبان کل صحنه WebGL را نابود می‌کند (`[PERF-05]`) و لودر `55ms` کل `App` را در `850ms` اول Re-render می‌کند. با این حال پاک‌سازی `dispose()` منابع WebGL در Unmount (`EyeTrackerScene.tsx:3092-3137`) و محدودسازی `dpr <= 1.5` نقاط قوت کدی پروژه هستند.

---

# ۱۴. گزارش UI/UX و طراحی

- **نقاط قوت طراحی:** هویت بصری آرام، دقیق و علمی با کنتراست مناسب در تم `Dawn Ash` / `Wave Blue`، تایپوگرافی خوانا با مقیاس‌پذیری `clamp()`، تعامل دوربین ۲D در Hero صفحه خانه (`HeroInteractiveEye`)، قفل هوشمند اسکرول در صحنه 3D موبایل با دابل‌تپ، و نمایشگرهای مشخصات غیرجدولی در `ProductSpecMatrix`.
- **نقاط شکست UX و اعتماد تجاری:**
  1. **بن‌بست‌های تعاملی صفحه محصول (`[FE-01]`, `[FE-02]`):** کاربر در `#product` روی بخش بازرس سخت‌افزار بدون عکس/تب متوقف می‌شود و کارت دسترسی زودهنگام هیچ فرمی برای ثبت ایمیل ندارد.
  2. **وعده پیگیری بی‌سرانجام فرم‌ها (`[FE-03]`):** پیام موفقیت دروغین در خبرنامه و تماس، اعتماد مشتریان B2B را از بین می‌برد.
  3. **تناقض هویت برند و رنگ (`[UI-01]`):** تغییر بین `WaveloT.tech`، `Waveiot.tech B.V.`، `WAVELO` و `Helder` و توصیف رنگ «نارنجی سیگنال» برای محصولی که آبی نمایش داده می‌شود.
  4. **اعتبار پایین تماس و شلوغی موبایل (`[UI-01]`, `[UI-02]`):** نمایش جیمیل شخصی (`@gmail.com`) در فوتر/تماس بدون کلیک‌پذیری در فوتر، نبود لینک Privacy Policy در محیط قانونی هلند/اروپا، و شلوغی پنل تنظیمات ۲۵دکمه‌ای در موبایل.

---

# ۱۵. گزارش Frontend و Backend

### ۱) وضعیت Frontend (پوسته React SPA)
بخش کارآمد Frontend شامل ناوبری ۳صفحه‌ای و کامپوننت‌های نمایشی منظم، اما آسیب‌دیده از حذف ناقص JSX در ۲ کامپوننت حیاتی محصول (`[FE-01]`, `[FE-02]`)، نبود `ErrorBoundary` و مدیریت خطای GLB (`[FE-04]`)، ایراد سلسله‌مراتب `h1 -> h3` و `alt` (`[FE-05]`)، و اتکا به `ctx.roundRect` و `100svh` بدون Fallback (`[FE-06]`).

### ۲) وضعیت Backend و API (بررسی ۱۸ محور)
- **وضعیت معماری (`[INFO-01]`):** پروژه فاقد هرگونه سرور Node/Express، مسیر API، Middleware یا کنترل دسترسی سرور است و تمام محتوا به‌صورت استاتیک باندل می‌شود.
- **نقص‌ها در مرز ارتباطی و پیکربندی (`[BE-01]`, `[FE-03]`, `[DEV-01]`):**
  - ۵ پکیج سرور/AI (`express`, `@google/genai`, `dotenv`, `tsx`, `@types/express`) + اسکریپت `rm -rf dist server.js` و `.env.example` بدون هیچ کد سروری در پروژه مانده‌اند.
  - درخواست `/api/health` در سرور توسعه به‌جای `404 JSON` پاسخ `200 text/html` می‌دهد.
  - فرم‌ها برای اتصال آتی به سرور فاقد `maxLength`, فیلتر `\r\n`, قفل `isSubmitting`, کلید Idempotency, Rate Limiting و تایید ضداسپم هستند.

---

# ۱۶. گزارش دیتابیس و API

- **وضعیت فعلی ذخیره‌سازی (`[INFO-01]`):** مخزن فاقد هرگونه دیتابیس (SQL/NoSQL)، ORM، Migration، Row Level Security یا حتی `localStorage`/`IndexedDB`/`Cookie` است. انتخاب زبان کاربر نیز با رفرش صفحه از دست می‌رود (`[I18N-01]`).
- **یافته‌های داده سمت کلاینت (`[FE-03]`, `[ARCH-01]`, `[ARCH-02]`, `[UI-01]`):**
  - **تخریب آنی داده کاربر (`[FE-03]`):** ۱۰۰٪ داده‌های ورودی فرم‌ها در `HomePage` و `AboutPage` پس از سابمیت خالی و نابود می‌شوند.
  - **یکپارچگی ارجاعی شکسته و Over-fetching:** کلیدهای یتیم `breakdownStages`/`camOperatorFace` در `translations.ts`، جفت‌سازی شکننده اندیسی `disciplines[idx]` در `TeamScrollGallery` (`[UI-02]`)، بارگذاری یکجای هر دو زبان (`50.1 KB`) و پیش‌بارگذاری اجباری `21` عکس + `4.6 MiB` GLB در شروع بوت (`[PERF-02]`).
  - **داده‌های دمو و Hard-coded:** مشخصات تیم (`Hendrik van der Meer` و همکاران)، URLهای نمایشی بافت مانیتور (`techpulse.news`, `voyageplate.com`, `oceanatlas.org`) و اعداد تله‌متری شبیه‌سازی‌شده (`eyeTrackerTextures.ts:1364-1553`) که اسامی تیم و برچسب "Preliminary" پیش از انتشار باید تایید کارفرما شوند (`[UI-01]`).
- **معماری پیشنهادی دیتابیس/API آتی:** در صورت اتصال بک‌اند برای جمع‌آوری سرنخ، تعریف دو جدول `newsletter_subscribers` (`id UUID PK`, `email` با `UNIQUE INDEX` روی `LOWER(email)`, `source_page`, `locale`, `consent_given_at`, `unsubscribed_at`) و `contact_inquiries` (`id`, `full_name`, `email`, `message` با سقف `4000`, `idempotency_key`, `retention_expires_at`) همراه با قوانین GDPR و عدم دسترسی `SELECT` عمومی برای کلاینت توصیه می‌شود.

---

# ۱۷. گزارش دسترس‌پذیری و چندزبانه

### ۱) دسترس‌پذیری (WCAG 2.1 Level AA — `[A11Y-01]`, `[FE-05]`)
- **نقاط قوت:** استفاده مناسب از لندمارک‌های `<header>`، `<nav aria-label>`، `<main>`، `<footer>`، `<dl>/<dt>/<dd>`، قرار دادن `aria-hidden="true"` روی آیکون‌های تزئینی Lucide و احترام جزئی به `prefers-reduced-motion` در CSS (`src/index.css:124-136`) و `HeroInteractiveEye`/`OpticalAsciiTiles`.
- **نواقص بحرانی:** کنترل تعاملی تودرتو (`<button>` درون `<div role="button">`) در `EngineeringAccordion.tsx:64-160`، ویجت گیمبال فقط-اشاره‌گر در `ProductDofBento.tsx:183-216` بدون پشتیبانی کیبورد، کارت `<div role="button">` بدون کلید `Enter`/`Space` در `TeamScrollGallery.tsx:163-196`، نبود `aria-invalid`/`aria-describedby`/`autoComplete` در فرم‌ها، نبود `aria-pressed` روی دکمه‌های انتخاب در `ProductSpecMatrix`/`EyeTrackerScene`، و پرش سلسله‌مراتب `h1 -> h3` به همراه `alt` غلط در `AboutPage`.

### ۲) چندزبانه‌سازی، محتوا و بومی‌سازی (تحلیل ۱۰ محور — `[I18N-01]`, `[UI-01]`, `[PERF-05]`)
- **پوشش ترجمه و متن‌های ترکیبی:** زبان هلندی (`nl`) در صفحات اصلی کیفیت خوبی دارد و قالب اعداد آن در متون استاتیک (`1.080 mm`, `< 0,03 mm`) دقیق بومی‌سازی شده است؛ **اما** هنگام فعال بودن `nl` دست‌کم ۷ نقطه مهم همچنان انگلیسی نشان می‌دهند (`Reticle Field`/`Iris Matrix`/`Beam Vectors`، `Studio Map`/`HQ Building`/`Copied Tilburg address`، `SPEC 0...`/`CNC Anodized`، `1,080 mm`/`X-AXIS`، `Tilburg Studio`، `'Netherlands, Europe'` در خط `1129` `translations.ts`، تمام `aria-label`های دکمه اسکرول و کل دیالوگ‌ها و صفحات نمایش 3D در `eyeTrackerTextures.ts`).
- **تغییر زبان، ماندگاری و طول ترجمه:** تعویض زبان با کلید `key={`${page}-${language}`}` کل صحنه 3D را نابود و فرم‌ها را خالی می‌کند (`[PERF-05]`)؛ زبان انتخاب‌شده با رفرش صفحه می‌پرد؛ طولانی‌تر بودن متن هلندی روی دکمه‌های `whitespace-nowrap` باعث کلیپ‌شدن در `320px` می‌شود (`[RES-01]`)؛ `<html lang="en">` ثابت است و `hreflang` وجود ندارد (`[SEO-01]`).
- **سازگاری RTL/LTR:** کل پروژه LTR-محور است (`left-*`/`right-*`/`pl-*`/`pr-*`, بدون تنظیم `document.documentElement.dir`) و پیش از افزودن زبان‌های راست‌به‌چپ (مثل فارسی یا عربی) نیازمند تبدیل به کلاس‌های منطقی CSS (`start`/`end`) است (`[ARCH-02]`).

---

# ۱۸. گزارش تست‌ها و کیفیت کد

### ۱) وضعیت تست و کنترل کیفیت خودکار (`[TEST-01]`)
- **پوشش تست فعلی:** **۰٪** — هیچ تست واحد (Unit)، یکپارچگی (Integration)، کامپوننت یا E2E/Visual در پروژه وجود ندارد و هیچ ابزار Lint/Format (`ESLint`/`Prettier`/`Stylelint`) نصب نشده است.
- **موفقیت‌های پایه ابزار بیلد:** `npm run lint` (`tsc --noEmit` بدون حالت سخت‌گیرانه) و `npm run build` (`vite build` در `1.35s`) هر دو با کد خروج `0` اجرا شدند و هیچ `any` یا `@ts-ignore` در `src/` وجود ندارد.

### ۲) شاخص‌های کیفیت کد و معماری (`[ARCH-01]`, `[ARCH-02]`)
- **حجم و تمرکز:** **`14,982` خط TS/TSX** در ۲۹ فایل؛ تنها ۴ فایل (`EyeTrackerScene.tsx` `3,738`، `eyeTrackerTextures.ts` `1,954`، `KinematicsExplorer.tsx` `1,681` و `translations.ts` `1,144`) بیش از **۵۶.۸٪** کل کدبیس را اشغال کرده‌اند و یک `useEffect` به‌تنهایی **`2,780` خط** پیوسته است.
- **بدهی کد مرده و خطای پنهان TypeScript:**
  - **`2,648` خط** کد تایپ‌اسکریپت و Three.js 100٪ بلااستفاده به همراه `~370` خط منطق حذف‌شده در `HardwareLoupeShowcase`.
  - با اجرای واقعی **`npx tsc --strict --noUnusedLocals --noUnusedParameters --noEmit`** تعداد **`19` خطای `TS6133`** (`9` مورد فقط در `ProductReleaseDossierCard.tsx` پس از حذف `<form>`) و با **`--noUncheckedIndexedAccess`** تعداد **`112` خطای دسترسی کنترل‌نشده آرایه/شیء** (عموماً در `EyeTrackerScene.tsx`) آشکار شد که `tsconfig.json` سست فعلی آن‌ها را پنهان نگه داشته است.
- **بدهی فنی و تکرار:** پراکندگی اطلاعات شرکت در ۵ فایل، تکرار سوئیچر زبان و Regex ایمیل در ۳ نقطه، `۲۱` نقطه استایل inline پویا، ساختار پوشه مسطح در `src/components/` و ریسک بالای رگرسیون در ویرایش صحنه 3D.

---

# ۱۹. گزارش DevOps و استقرار (شامل ممیزی کامل وابستگی‌ها و مجوزها)

### ۱) وضعیت DevOps، استقرار و قابلیت اطمینان (`[DEV-01]`, `[DEV-02]`)
- **Build & Deploy:** اسکریپت `build` سالم است (`vite build`) اما `package.json` فاقد اسکریپت `start` است، `clean` به فایل ناموجود `server.js` اشاره دارد، `.git` و هیچ فایل `Dockerfile` / `.github/workflows/` / `nginx.conf` / `vercel.json` وجود ندارد.
- **افشای محیط Dev و غیبت پیکربندی Production:** اجرای `vite --port=3000 --host=0.0.0.0` با `allowedHosts: true` دسترسی عمومی HTTP `200 OK` به `/report.md`، `/package.json`، `/Info.md` و `/vite.config.ts` می‌دهد. تنظیم کش همه دارایی‌ها (حتی `operator.glb` ۴.۶ مگابایتی) برابر `Cache-Control: no-cache` و بدون فشرده‌سازی `br`/`gzip` است؛ و `/healthz`, پایش خطا (Sentry) و متادیتای دامنه/HSTS/HTTPS در مخزن تعریف نشده‌اند.

### ۲) ممیزی کامل وابستگی‌ها و مجوزها (فاز ۱۵ — `[DEP-01]`, `[DEP-02]`, `[INFO-02]`)
- **گراف واقعی وابستگی‌ها:** `package.json` شامل **`21` پکیج مستقیم** (`12` در `dependencies` + `9` در `devDependencies`) و درخت نصب‌شده شامل **`194` گره در `bun pm ls`** (`183` دایرکتوری یکتای پکیج در `node_modules`) است.
- **جدول وضعیت دقیق پکیج‌های مستقیم (سورس در برابر نسخه نصب‌شده و مجوز):**

| پکیج | محل فعلی در `package.json` | نسخه Manifest | نسخه نصب‌شده واقعی | مجوز (SPDX) | وضعیت کاربرد در کد / اقدام لازم |
|---|---|---|---|---|---|
| `react` | `dependencies` | `^19.0.1` | `19.3.1` | `MIT` | فعال — نگهداری شود |
| `react-dom` | `dependencies` | `^19.0.1` | `19.3.1` | `MIT` | فعال — نگهداری شود |
| `three` | `dependencies` | `^0.187.0` | `0.187.0` | `MIT` | فعال (`EyeTrackerScene`) — نگهداری شود |
| `motion` | `dependencies` | `^12.23.24` | `12.43.0` | `MIT` | فعال (`App.tsx`) — نگهداری شود |
| `lucide-react` | `dependencies` | `^0.546.0` | `0.546.0` | `ISC` | فعال — نگهداری شود |
| `vite` | `dependencies` ⚠️ | `^8.3.0` | `8.4.2` | `MIT` | اشتباه در `dependencies` -> انتقال به `devDependencies` |
| `@vitejs/plugin-react` | `dependencies` ⚠️ | `^6.1.1` | `6.3.1` | `MIT` | اشتباه در `dependencies` -> انتقال به `devDependencies` |
| `@tailwindcss/vite` | `dependencies` ⚠️ | `^4.3.3` | `4.3.5` | `MIT` | اشتباه در `dependencies` -> انتقال به `devDependencies` |
| `@types/three` | `dependencies` ⚠️ | `^0.187.0` | `0.187.0` | `MIT` | اشتباه در `dependencies` -> انتقال به `devDependencies` |
| `@google/genai` | `dependencies` ❌ | `^2.4.0` | `2.32.0` | `Apache-2.0` | **بلااستفاده (`0` ایمپورت)** -> حذف در SPA |
| `express` | `dependencies` ❌ | `^4.21.2` | `4.22.3` | `MIT` | **بلااستفاده (`0` ایمپورت)** -> حذف در SPA یا استفاده در `server.ts` |
| `dotenv` | `dependencies` ❌ | `^17.2.3` | `17.4.2` | `BSD-2-Clause` | **بلااستفاده (`0` ایمپورت)** -> حذف در SPA |
| `tsx` | `devDependencies` ❌ | `^4.21.0` | `4.23.16` | `MIT` | **بلااستفاده** -> حذف (مگر ساخت `server.ts`) |
| `@types/express` | `devDependencies` ❌ | `^4.17.21` | `4.17.25` | `MIT` | **بلااستفاده** -> حذف (مگر ساخت `server.ts`) |
| `autoprefixer` | `devDependencies` ❌ | `^10.4.21` | `10.7.1` | `MIT` | **بلااستفاده/تکراری** با `@tailwindcss/vite` (Lightning CSS) -> حذف |
| `tailwindcss` | `devDependencies` | `^4.3.3` | `4.3.5` | `MIT` | فعال (هم‌نسخه با پلاگین) |
| `typescript` | `devDependencies` | `^7.0.2` | `7.0.2` | `Apache-2.0` | فعال (نسخه بسیار جدید؛ هم‌ترازی با `tsconfig`) |
| `esbuild` | `devDependencies` | `^0.25.0` | `0.25.12` | `MIT` | زیرساخت ابزار بیلد |
| `@types/node` | `devDependencies` | `^22.14.0` | `22.20.8` | `MIT` | فعال (`vite.config.ts`) |
| `@types/react` / `react-dom` | `devDependencies` | `^19.3.0` | `19.3.3` / `19.3.0` | `MIT` | فعال |

- **آسیب‌پذیری‌های شناخته‌شده (CVE) و وضعیت Lockfile:**
  - `bun audit` (`v1.4.5`): **`No vulnerabilities found (checked 269 packages)`** (`[INFO-02]`).
  - `npm audit --json`: **شکست با خطای `ENOLOCK`** به علت نبود `package-lock.json` (`bun.lock` به حجم `70,039` بایت در ریشه است؛ `[DEP-01]`).
- **تحلیل جامع مجوزهای `node_modules` (`183` پکیج غیرمستقیم و مستقیم):**
  - توزیع واقعی SPDX: **`147` MIT**، **`13` BSD-3-Clause**، **`12` Apache-2.0**، **`5` ISC**، **`2` MPL-2.0** (`lightningcss@1.33.0` و `lightningcss-linux-x64-gnu@1.33.0`)، **`1` BSD-2-Clause** (`dotenv`), **`1` BlueOak-1.0.0** (`graceful-fs`), **`1` CC-BY-4.0** (`caniuse-lite`), **`1` 0BSD** (`tslib`).
  - **ارزیابی ریسک حقوقی:** **هیچ مجوز Copyleft قوی (`GPL`, `AGPL`) در پروژه وجود ندارد.** دو مورد `MPL-2.0` و یک مورد `CC-BY-4.0` صرفاً در زمان بیلد (Build-time توسط Tailwind CSS/Browserslist) اجرا می‌شوند و وارد باندل نهایی کلاینت نمی‌شوند (`[DEP-02]`).
- **وابستگی به سرویس‌های خارجی:** `fonts.googleapis.com` / `fonts.gstatic.com` (تنها سرویس بیرونی زمان بارگذاری با ریسک در دسترس بودن و GDPR؛ `[SEC-01]`) و لینک خروجی غیرمسدودکننده Google Maps (`InteractiveLocationCard.tsx`). سایر دارایی‌ها و Three.js کاملاً Self-contained روی Origin هستند.

---

# ۲۰. نقاط قوت و بخش‌های سالم پروژه

1. **کیفیت گرافیکی و مدیریت حافظه GPU در صحنه سه‌بعدی (`EyeTrackerScene.tsx` و `realisticOperator.ts`):** پیاده‌سازی دقیق انیمیشن دو-محوره دوربین، رندر محیطی `PMREM`، تشخیص خودکار Software GL با کاهش بار سایه، هندل کردن رویداد `webglcontextlost` و پاک‌سازی اصولی (`dispose()` روی تمامی هندسه‌ها، متریال‌ها، بافت‌ها و رندرر در Unmount).
2. **محافظت هوشمند از اسکرول لمسی در ویوپورت 3D:** استفاده از قفل پیش‌فرض تک‌انگشتی (`touchAction: 'pan-y'`) و بازکردن کنترل تعاملی صرفاً با دابل‌تپ (`touchLockHint` + دکمه خروج)، که تله اسکرول موبایل (Scroll Trap) را کاملاً خنثی کرده است.
3. **پاک‌بودن از آسیب‌پذیری‌های تزریق و نشت Secret سمت کلاینت:** صفر `dangerouslySetInnerHTML`/`innerHTML`/`eval`، صفر `any` یا `@ts-ignore`، استفاده درست از `rel="noopener noreferrer"` روی تمام لینک‌های بیرونی، و نتیجه پاک **`۰` CVE** در `bun audit` روی ۲۶۹ پکیج.
4. **پیکربندی `manualChunks` و CSS مدرن:** جداسازی کتابخانه‌های سنگین (`vendor-three`, `vendor-motion`, `vendor-icons`) و بخش Lazy چانک صحنه `EyeTrackerScene` (`98.52 kB`) و تولید باندل CSS بسیار سبک (`11.63 kB` gzip) با Tailwind v4.
5. **کامپوننت‌های UI سالم فرعی:** تبدیل جدول مشخصات به کارت‌های بدون سرریز افقی (`ProductSpecMatrix`)، چیدمان تمیز کارت+تامبنیل `TeamScrollGallery` در موبایل با دکمه‌های `44×44px` و حذف خودکار درخت کدهای مرده از باندل JS نهایی به‌کمک Tree Shaking رول‌آپ/رول‌داون.

---

# ۲۱. مواردی که به علت محدودیت ابزار یا دسترسی بررسی نشدند

1. **عملکرد ران‌تایم و Core Web Vitals در مرورگر واقعی:** عدد دقیق **LCP، INP، CLS**، فریم‌ریت реаль (`FPS`) صحنه WebGL و Waterfall شبکه در **Lighthouse** یا **Chromium/Playwright** به‌دلیل نصب نبودن مرورگر Headless قابل اندازه‌گیری نبود (`[INFO-03]`).
2. **رندر واقعی چندمرورگری و دستگاهی:** آزمون واقعی روی سخت‌افزار موبایل (`iOS Safari`, `Android Chrome`) برای بررسی `100svh`، رفتار واقعی لمس و سرریز در عرض‌های `320px–1920px` (به‌خصوص با متون هلندی) و تایید خطای پیش‌بینی‌شده `ctx.roundRect` روی `Firefox < 112` / `Safari < 15.4` انجام نشده است.
3. **اسکن پویای دسترس‌پذیری و صفحه‌خوان واقعی:** اجرای **NVDA / VoiceOver / axe-core** زنده روی DOM رندرشده صورت نگرفته است.
4. **پیکربندی زیرساخت ابری (Cloud Run / Load Balancer / CDN / WAF):** هدرهای واقعی محیط تولید (`CSP`, `HSTS`, `Brotli/Gzip`, `TLS`), محدودیت‌های رم/CPU کانتینر و قوانین ریدایرکت دامنه اصلی در مخزن موجود نیستند و بررسی نشده‌اند.
5. **داده‌های زنده Search Console و آنالیتیکس:** نرخ واقعی خزش، وضعیت Index Coverage، ترافیک ارگانیک و رتبه کلمات کلیدی برند خارج از دسترس ممیزی بوده است.
6. **تست‌های سمت سرور، دیتابیس و DAST:** به‌دلیل نبود لایه بک‌اند و دیتابیس، بررسی کوئری‌ها، نرخ پاسخ API، تست نفوذ پویا و بکاپ عملی موضوعیت و امکان اجرا نداشتند (`[INFO-01]`).

---

# ۲۲. نقشه راه اصلاحات اولویت‌بندی‌شده (در ۳ بازه زمانی)

## بازه ۱: فوری (پیش از هرگونه انتشار — هفته اول)

1. **احیای کامل بازرس سخت‌افزار صفحه محصول**
   - **شناسه یافته مرتبط:** `[FE-01]`
   - **اولویت:** `P0`
   - **اقدام دقیق:** بازگرداندن رندر `<img>`/`ResilientImage`، تب‌های ۴ زاویه، پین‌های تعاملی روی مختصات و لنز ذره‌بین با کنترل کیبورد یا یکسان‌سازی کامل کامپوننت با پراپ‌های `ProductPage`.
   - **فایل‌ها یا بخش‌های درگیر:** `src/components/HardwareLoupeShowcase.tsx`, `src/pages/ProductPage.tsx`.
   - **پیش‌نیازها و ریسک تغییر:** بررسی تناظر پراپ‌های `ProductPage`؛ ریسک پایین و بازگشت‌ناپذیری مثبت بر تجربه صفحه محصول.
   - **معیار پذیرش و روش تست پس از اصلاح:** تست دستی و اسکرین‌شات صفحه `#product`: تغییر بین تمام ۴ زاویه عکس و نمایش بزرگ‌نمایی؛ حذف کامل اخطارهای `noUnusedLocals` این فایل.

2. **بازگرداندن `<form>` در کارت دریافت مستندات و اتصال واقعی کلیه فرم‌های سایت**
   - **شناسه یافته مرتبط:** `[FE-02]`, `[FE-03]`, `[BE-01]`
   - **اولویت:** `P0`
   - **اقدام دقیق:** برگرداندن `<form>` با ورودی ایمیل و وضعیت خطا/ارسال در `ProductReleaseDossierCard` و اتصال تمام ۳ فرم (خبرنامه خانه، دوزیه محصول و تماس درباره ما) به Endpoint واقعی بک‌اند (`POST /api/subscribe` و `POST /api/contact`) همراه با اعتبارسنجی سرور (Zod)، `maxLength`، فیلتر `\r\n`، قفل `isSubmitting` و کلید Idempotency (یا در صورت نبود بک‌اند در بازه فوری، جایگزینی موقت صادقانه با `mailto:`).
   - **فایل‌ها یا بخش‌های درگیر:** `src/components/ProductReleaseDossierCard.tsx`, `src/pages/HomePage.tsx`, `src/pages/AboutPage.tsx`, (در صورت افزودن سرور: `server.ts` / سرویس فرم خارجی).
   - **پیش‌نیازها و ریسک تغییر:** انتخاب سرویس دریافت ایمیل/دیتابیس؛ بدون محافظت ضداسپم خطر سوءاستفاده وجود دارد.
   - **معیار پذیرش و روش تست پس از اصلاح:** ارسال فرم در `#home`، `#product` و `#about` با پیام خطای آزمایشی (ورودی نامعتبر) و ارسال واقعی (ورودی معتبر) و تایید ثبت واقعی در مقصد + بررسی عدم پاک‌شدن داده هنگام خطای شبکه.

3. **امن‌سازی سرو تولید، بستن افشای فایل‌های داخلی Dev و افزودن هدرهای امنیتی پایه**
   - **شناسه یافته مرتبط:** `[DEV-01]`, `[SEC-01]`
   - **اولویت:** `P1` *(مسدودکننده انتشار)*
   - **اقدام دقیق:** افزودن `Dockerfile` چندمرحله‌ای (`nginx:alpine` غیرریشه‌ای روی `dist/`) و پیکربندی `nginx.conf` با سرو انحصاری `dist/`، بلاک فایل‌های مخفی و `/report.md`/`/package.json` (`404`)، ایزوله‌کردن `/api/*`، حذف `allowedHosts: true` برای تولید و تزریق هدرهای `CSP`, `X-Frame-Options: DENY` / `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` و `HSTS`؛ به همراه افزودن لینک/صفحه سیاست حفظ حریم خصوصی (AVG/GDPR) و رضایت‌نامه زیر فرم‌ها.
   - **فایل‌ها یا بخش‌های درگیر:** `vite.config.ts`, `Dockerfile` (جدید), `nginx.conf` (جدید), `src/components/Footer.tsx`, فایل‌های فرم.
   - **پیش‌نیازها و ریسک تغییر:** تنظیم دقیق لیست سفید `CSP` برای شیدرها/فونت و آزمون صحنه 3D تا با `blob:`/`data:` به خطا نخورد.
   - **معیار پذیرش و روش تست پس از اصلاح:** آزمون `curl -I` روی کانتینر تولید: `/report.md` و `/package.json` کد `404` دهند، هدرهای امنیتی کامل در پاسخ باشند و صحنه 3D بدون خطای `CSP` در کنسول مرورگر اجرا شود.

4. **پاک‌سازی کدهای مرده، دارایی‌های بلااستفاده (`~19 MB`) و یکدست‌سازی `asset`/`preload`/`package.json`**
   - **شناسه یافته مرتبط:** `[ARCH-01]`, `[PERF-01]`, `[DEP-01]`
   - **اولویت:** `P1`
   - **اقدام دقیق:** حذف `KinematicsExplorer.tsx`, `productSceneModels.ts`, `kinematicsSceneHelpers.ts`، کلیدهای یتیم `translations.ts`، فایل‌های مصرف‌نشده `public/assets/aistudio/` و `public/models/` (`eye_anatomy.glb`, `camera_pod/`)؛ حذف پلاگین `copy-unbundled-src-assets` و جایگزینی مسیرهای رشته‌ای با ES `import`؛ اصلاح `__dirname` به `import.meta.dirname`؛ تطبیق `<link rel="preload">` در `index.html` با تصاویر واقعی Hero؛ انتقال ابزارهای بیلد به `devDependencies` و پاک‌سازی ۶ پکیج بلااستفاده (در صورت SPA) به همراه هم‌ترازی Lockfile.
   - **فایل‌ها یا بخش‌های درگیر:** `vite.config.ts`, `index.html`, `package.json`, `src/i18n/translations.ts`, `src/pages/AboutPage.tsx`, `src/utils/assetPreloader.ts`, `public/`.
   - **پیش‌نیازها و ریسک تغییر:** نیاز به یک پاس تست تصویر برای اطمینان از عدم حذف تصویر مصرفی.
   - **معیار پذیرش و روش تست پس از اصلاح:** حجم `dist/` به زیر `~10–12 MB` برسد، هشدار `__dirname` در `vite build` محو شود و تمام تصاویر در هر ۳ صفحه بدون Fallback خطا نمایش داده شوند.

---

## بازه ۲: کوتاه‌مدت (هفته ۲ تا ۳ — پایداری، WCAG، ریسپانسیو و بومی‌سازی)

5. **تاب‌آوری ران‌تایم، `ErrorBoundary`، سازگاری مرورگرها و اصلاح چرخه عمر پیش‌بارگذاری**
   - **شناسه یافته مرتبط:** `[FE-04]`, `[FE-06]`, `[PERF-02]`
   - **اولویت:** `P1` / `P2`
   - **اقدام دقیق:** افزودن `ErrorBoundary` ریشه‌ای و اختصاصی اطراف `EyeTrackerScene`؛ نمایش خطا و دکمه Retry در شکست دانلود `operator.glb`؛ تعویض IDهای SVG `EyeTrackingLoader` با `useId()`؛ ریست `imgError` روی تغییر `variant` در `BrandLogo`؛ پاک‌سازی `setTimeout`ها؛ ساخت Helper امن جایگزین `ctx.roundRect` و fallback `min-h-screen` کنار `100svh`؛ و محدودسازی `assetPreloader` (حذف پیش‌بارگذاری فوری `21` تصویر و حذف دانلود موازی دوگانه `operator.glb`).
   - **فایل‌ها یا بخش‌های درگیر:** `src/main.tsx`, `src/App.tsx`, `src/components/realisticOperator.ts`, `src/components/EyeTrackingLoader.tsx`, `src/components/BrandLogo.tsx`, `src/components/InteractiveLocationCard.tsx`, `src/components/eyeTrackerTextures.ts`, `src/utils/assetPreloader.ts`.
   - **پیش‌نیازها و ریسک تغییر:** تست قطع شبکه روی چانک و فایل GLB.
   - **معیار پذیرش و روش تست پس از اصلاح:** با Throttle/Block فایل `.glb` در DevTools، پیام Retry تمیز نشان داده شود؛ ورود به `#home` تنها ۱ درخواست `operator.glb` بزند؛ مرورگر بدون هیچ ID تکراری SVG بارگذاری شود.

6. **اصلاح بحرانی دسترس‌پذیری (WCAG AA)، سلسله‌مراتب HTML و ریسپانسیو موبایل/تبلت**
   - **شناسه یافته مرتبط:** `[A11Y-01]`, `[RES-01]`, `[RES-02]`, `[FE-05]`
   - **اولویت:** `P1` / `P2`
   - **اقدام دقیق:** حذف کنترل‌های تودرتو در `EngineeringAccordion`، افزودن کنترل کیبورد به گیمبال `ProductDofBento` و `Enter`/`Space` به `TeamScrollGallery`، افزودن `aria-invalid`/`aria-describedby`/`autoComplete`/`aria-pressed`، اصلاح پرش `h1 -> h3` و `alt` غلط؛ افزودن `flex-wrap` به `OpticalAsciiTiles`، اصلاح `PrecisionButton` برای `320px`، افزودن `overflow-x-clip` به صفحات، اصلاح ابعاد لمسی `>= 44px`، Body Scroll Lock و `overflow-y-auto` منوی کشویی موبایل، و افزودن `viewport-fit=cover` و `safe-area-inset-*`.
   - **فایل‌ها یا بخش‌های درگیر:** `EngineeringAccordion.tsx`, `ProductDofBento.tsx`, `TeamScrollGallery.tsx`, `OpticalAsciiTiles.tsx`, `PrecisionButton.tsx`, `ProductPage.tsx`, `HomePage.tsx`, `AboutPage.tsx`, `Header.tsx`, `Footer.tsx`, `index.html`.
   - **پیش‌نیازها و ریسک تغییر:** بررسی پیکسلی روی عرض `320px`, `375px`, `1024px` در هر دو زبان.
   - **معیار پذیرش و روش تست پس از اصلاح:** نمره صفر خطای Critical/Serious در `axe-core`، پیمایش کامل سایت فقط با صفحه‌کلید و صفر سرریز افقی (`scrollWidth === innerWidth`) در عرض `320px–1920px`.

7. **یکپارچه‌سازی برند، تکمیل ترجمه هلندی (`nl`) و حفظ وضعیت صفحه حین تغییر زبان**
   - **شناسه یافته مرتبط:** `[UI-01]`, `[I18N-01]`, `[PERF-05]`
   - **اولویت:** `P1` / `P2`
   - **اقدام دقیق:** ساخت `src/config/site.ts` با اطلاعات حقوقی، دامنه و ایمیل رسمی؛ هم‌ترازی نام برند (`WaveloT.tech` / `Waveiot.tech B.V.`) و اصلاح متن `Signal Orange` به `Wave Blue` و اصلاح `metadata.json`/`package.json`/`Info.md`؛ ترجمه کامل تمام رشته‌های انگلیسی جامانده و دیالوگ‌ها/مانیتورهای `eyeTrackerTextures.ts` به `nl`؛ تغییر کلید ریشه از `key={`${page}-${language}`}` به `key={page}` در `App.tsx:130`؛ و ذخیره‌سازی زبان کاربر به همراه احترام به `prefers-reduced-motion` در صحنه 3D/پارالاکس و حذف رندر ۵۵ms لودر پوشاننده Hero.
   - **فایل‌ها یا بخش‌های درگیر:** `src/config/site.ts` (جدید), `metadata.json`, `package.json`, `Info.md`, `src/i18n/translations.ts`, `src/components/eyeTrackerTextures.ts`, `OpticalAsciiTiles.tsx`, `InteractiveLocationCard.tsx`, `ProductSpecMatrix.tsx`, `ProductDofBento.tsx`, `src/App.tsx`, `EyeTrackerScene.tsx`.
   - **پیش‌نیازها و ریسک تغییر:** دریافت تایید کتبی کارفرما درباره اسامی اعضای تیم و ایمیل رسمی جایگزین `@gmail.com`.
   - **معیار پذیرش و روش تست پس از اصلاح:** تست کاربری تغییر زبان وسط فرم تماس و وسط صحنه 3D (بدون پاک شدن ورودی و بدون افت فریم بازآفرینی WebGL)؛ اسکن صفر رشته‌های انگلیسی ناخواسته در DOM حالت `nl`.

---

## بازه ۳: میان‌مدت (ماه اول — SEO چندزبانه، بهینه‌سازی عمیق عملکرد، بازساختاری و تست)

8. **مهاجرت سئو و چندزبانه‌سازی حرفه‌ای (URLهای واقعی، Prerender/SSG، `hreflang` و Schema.org)**
   - **شناسه یافته مرتبط:** `[SEO-01]`, `[FE-05]`
   - **اولویت:** `P1` *(برای رشد ارگانیک)*
   - **اقدام دقیق:** جایگزینی Hash Routing با URLهای تمیز (`/`, `/product`, `/about`, `/nl`, `/nl/product`, `/nl/about`)، تبدیل ناوبری `<button>` به `<a href>`، پیاده‌سازی Prerendering/SSG برای خروجی استاتیک صفحات و زبان‌ها، `<title>`/`<meta description>`/OG/Twitter یکتا با `og:image` اختصاصی و `favicon`/`manifest`، تولید `robots.txt` و `sitemap.xml`، افزودن `JSON-LD` (`Organization`/`LocalBusiness` و `Product`)، افزودن صفحه واقعی `404` و اتصال Search Console/آنالیتیکس سازگار با GDPR.
   - **فایل‌ها یا بخش‌های درگیر:** `src/App.tsx`, `Header.tsx`, `Footer.tsx`, `index.html`, `public/`, تنظیمات بیلد (مثل Vite SSG/Prerender plugin).
   - **پیش‌نیازها و ریسک تغییر:** هم‌ترازی با `nginx.conf` برای سرو دایرکتوری‌های پیش‌رندر و وضعیت `404`.
   - **معیار پذیرش و روش تست پس از اصلاح:** اجرای `curl` روی هر مسیر (بدون اجرای JS) محتوای `<h1>`، متاتگ‌های اختصاصی و `hreflang` همان صفحه و زبان را برگرداند و ابزار Rich Results Test اسکیمای محصول/شرکت را بدون خطا تایید کند.

9. **بهینه‌سازی عمیق رسانه، فونت Self-hosted، توقف `rAF` خارج از دید و Lazy-Split صفحات**
   - **شناسه یافته مرتبط:** `[PERF-03]`, `[PERF-04]`, `[SEC-01]`, `[DEV-02]`, `[UI-02]`
   - **اقدام دقیق:** فشرده‌سازی مدل `operator.glb` (Draco/Meshopt)، تبدیل JPGهای `nature_*.jpg` (`2.37 MB`) به WebP اندازه واقعی (`640×360`) و تبدیل Heroها به WebP/AVIF + `srcSet` و `loading="lazy"` روی `ResilientImage` زیر خط چین؛ Self-hosting فونت‌های WOFF2؛ افزودن `IntersectionObserver` به `EyeTrackerScene` برای توقف `rAF`/آپلود بافت خارج از دید و `document.hidden`؛ Lazy-load کردن `ProductPage`, `AboutPage` و فایل‌های ترجمه؛ دسته‌بندی تب‌دار پنل تنظیمات 3D در موبایل؛ و افزودن `Cache-Control: immutable` + Brotli/Gzip.
   - **فایل‌ها یا بخش‌های درگیر:** `src/App.tsx`, `src/components/EyeTrackerScene.tsx`, `src/components/ResilientImage.tsx`, `public/models/operator.glb`, `src/assets/images/`, `index.html`, `nginx.conf`.
   - **پیش‌نیازها و ریسک تغییر:** بررسی بصری کیفیت تکستچر مدل فشرده‌شده و عدم تغییر زاویه برش عکس‌ها.
   - **معیار پذیرش و روش تست پس از اصلاح:** اجرای واقعی `vite build` با حجم چانک اولیه `< 250 kB` بدون هشدار >500kB (در بخش برنامه) و اجرای واقعی Lighthouse موبایل با نمره Performance `>= 85` و توقف CPU/GPU صحنه هنگام اسکرول به فوتر.

10. **بازساختاری ماژولار کدبیس، سخت‌سازی `tsconfig` و راه‌اندازی کامل Lint، Test و CI/CD**
    - **شناسه یافته مرتبط:** `[ARCH-02]`, `[TEST-01]`, `[DEV-02]`, `[DEP-02]`
    - **اقدام دقیق:** شکستن `EyeTrackerScene.tsx` (`3,738` خط) و `eyeTrackerTextures.ts` (`1,954` خط) به ماژول‌های تخصصی و تقسیم `translations.ts`؛ تبدیل کلاس‌های فیزیکی CSS به منطقی برای آمادگی RTL آتی؛ فعال‌سازی `<StrictMode>`، `strict: true`، `noUnusedLocals`، `noUnusedParameters` و `noUncheckedIndexedAccess` و رفع کامل ۱۹+۱۱۲ خطا؛ راه‌اندازی Git + ESLint + Prettier + Vitest + Playwright + Sentry/RUM + GitHub Actions CI.
    - **فایل‌ها یا بخش‌های درگیر:** `tsconfig.json`, `src/main.tsx`, `package.json`, `src/components/EyeTrackerScene.tsx`, `src/components/eyeTrackerTextures.ts`, `.github/workflows/` (جدید).
    - **پیش‌نیازها و ریسک تغییر:** بزرگ‌ترین بازساختاری فنی؛ باید پس از استقرار تست‌های Playwright دودکش (Smoke Tests) انجام شود تا رگرسیون 3D رخ ندهد.
    - **معیار پذیرش و روش تست پس از اصلاح:** پاس شدن کامل `npx tsc --strict --noUncheckedIndexedAccess --noEmit`، `eslint`، تست‌های واحد و E2E در پایپ‌لاین CI بدون خطا.

---

# ۲۳. چک‌لیست اقدامات فوری پیش از انتشار Production

- [ ] رفع نقص `[FE-01]` و تایید نمایش هر ۴ عکس، تب‌ها و ذره‌بین در صفحه `#product`.
- [ ] رفع نقص `[FE-02]` و `[FE-03]`: بازگرداندن فرم دوزیه و تایید ذخیره/ارسال واقعی سرنخ‌های هر ۳ فرم به سرور/صندوق معتبر بدون حذف خاموش داده.
- [ ] تضمین سرو انحصاری `dist/` با پیکربندی سرور تولید (Nginx/Docker) و بستن هرگونه دسترسی HTTP به `/report.md`، `/package.json`، `/Info.md` و `/vite.config.ts` (`[DEV-01]`).
- [ ] اعمال هدرهای امنیتی تولید (`CSP`, `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `HSTS`)، Self-hosting فونت‌ها و افزودن صفحه **Privacy Policy (AVG/GDPR)** در فوتر و فرم‌ها (`[SEC-01]`).
- [ ] حذف کامل کدهای مرده (`2,648` خط) و `~19 MB` فایل‌های بی‌استفاده + حذف تکرار `copy-unbundled-src-assets` و اصلاح `<link rel="preload">`های `index.html` (`[ARCH-01]`, `[PERF-01]`).
- [ ] اصلاح دوگانگی نام برند (`WaveloT.tech` vs `Waveiot.tech` vs `Helder`)، جایگزینی `Signal Orange` با `Wave Blue`، تایید واقعی‌بودن اسامی تیم با کارفرما و جایگزینی ایمیل `@gmail.com` با ایمیل دامنه‌ای (`[UI-01]`).
- [ ] تکمیل ترجمه رشته‌های انگلیسی جامانده در حالت `nl` و رفع سرریز افقی در موبایل `320px` (`OpticalAsciiTiles` و دکمه `ProductPage`) (`[I18N-01]`, `[RES-01]`).
- [ ] افزودن `ErrorBoundary` پیرامون صحنه 3D، مدیریت خطای دانلود `operator.glb` با Retry و اصلاح `ctx.roundRect` برای مرورگرهای قدیمی (`[FE-04]`, `[FE-06]`).

---

# ۲۴. معیارهای پیشنهادی برای ممیزی مجدد (Re-Audit Exit Criteria)

برای اطمینان از رفع واقعی یافته‌های این گزارش در چرخه ممیزی بعدی (روی محیط Staging دارای ابزارهای تست کامل)، باید شواهد عینی زیر تحقق یابند:

1. **دروازه کد و Type Safety:** خروج موفق (`0` خطا) از دستورهای `npx tsc --strict --noUnusedLocals --noUnusedParameters --noUncheckedIndexedAccess --noEmit`، `npm run lint` (ESLint + `jsx-a11y`) و `vite build` بدون هیچ هشدار `__dirname` یا کد مرده.
2. **دروازه امنیت و DevOps:** امتیاز **A/A+** در بررسی هدرهای پاسخ تولید، پاسخ `404` برای تمام فایل‌های ریشه مخزن و مسیرهای نامعتبر (حذف Soft-404)، کش `immutable` روی `/assets/*` با Brotli/Gzip، صفر آسیب‌پذیری در `bun audit` و `0` درخواست شبکه به CDN خارجی گوگل فونت.
3. **دروازه تست عملی مرورگر و عملکرد (Lighthouse + Playwright واقعی):**
   - اجرای واقعی **Lighthouse Mobile & Desktop** روی هر سه مسیر با ثبت مقادیر واقعی: `LCP <= 2.5s`، `INP <= 200ms`، `CLS <= 0.1`، نمره Accessibility و SEO `>= 90`؛ و کاهش حجم کلی `dist/` از `33 MiB` به **`< 10 MB`**.
   - اجرای تست E2E **Playwright** در عرض‌های `320px`, `375px`, `768px`, `1024px`, `1440px`, `1920px` در هر دو زبان `en`/`nl` با `scrollWidth <= innerWidth`، ابعاد لمسی `>= 44×44px`، صفر خطای کنسول مرورگر، و تست واقعی ارسال هر ۳ فرم تا مقصد.
4. **دروازه سئو و خزش:** تایید دریافت HTML کامل با `<title>`, `description`, `canonical`, `hreflang`, `og:image`, `JSON-LD` و `robots.txt`/`sitemap.xml` پیش از اجرای جاوااسکریپت (`curl`).

---

# ۲۵. واژه‌نامه اصطلاحات تخصصی

- **SPA (Single Page Application):** برنامه تک‌صفحه‌ای وب که جاوااسکریپت در مرورگر رابط کاربری و جابه‌جایی صفحات را مدیریت می‌کند.
- **CSR / SSR / SSG (Prerendering):** رندر در سمت مرورگر کلاینت (CSR)، تولید HTML در سرور هنگام درخواست (SSR)، و تولید HTML آماده صفحات هنگام بیلد پیش از انتشار (SSG).
- **Soft-404:** شرایطی که سرور برای یک نشانی ناموجود به‌جای کد خطای واقعی `404`، وضعیت `200 OK` همراه با محتوای یک صفحه عادی (مثل صفحه خانه) برمی‌گرداند و باعث گمراهی موتورهای جست‌وجو می‌شود.
- **Dead Code / Tree Shaking:** کدها و فایل‌هایی که در برنامه استفاده نمی‌شوند؛ حذف خودکار کدهای ایمپورت‌نشده هنگام باندل‌کردن را Tree Shaking می‌نامند.
- **LCP / INP / CLS (Core Web Vitals):** شاخص‌های کلیدی تجربه کاربری گوگل؛ به‌ترتیب زمان نمایش بزرگ‌ترین المان دیداری (`LCP`)، سرعت پاسخ‌گویی به تعامل کاربر (`INP`) و پایداری بصری بدون پرش چیدمان (`CLS`).
- **CSP / HSTS / Clickjacking:** سیاست امنیت محتوا برای محدودسازی منابع مجاز اجرای اسکریپت/فونت (`CSP`)، اجبار ارتباط امن HTTPS (`HSTS`) و حمله فریب کلیک از طریق جاسازی سایت در یک `iframe` مخرب (`Clickjacking`).
- **WCAG 2.1 Level AA:** استاندارد بین‌المللی دسترس‌پذیری وب برای اطمینان از کارکرد سایت با صفحه‌کلید و صفحه‌خوان برای همه کاربران.
- **Silent Data Loss:** زمانی که رابط کاربری موفقیت ثبت یا ذخیره را نمایش می‌دهد در حالی که داده کاربر در پس‌زمینه هیچ‌جا ذخیره یا ارسال نشده و از بین می‌رود.
- **Draco / Meshopt:** الگوریتم‌های فشرده‌سازی فایل‌های سه‌بعدی `glTF`/`GLB` برای کاهش چندبرابری حجم دانلود مدل‌ها در وب.
- **AVG / GDPR:** مقررات حفاظت از داده‌های شخصی در هلند (`AVG`) و اتحادیه اروپا (`GDPR`) که جمع‌آوری ایمیل، فرم تماس و ارسال IP کاربر به سرویس‌های خارجی را قانون‌مند می‌کند.
- **SPDX / Lockfile (`ENOLOCK`):** فرمت استاندارد شناسایی مجوزهای نرم‌افزار متن‌باز (`MIT`, `Apache-2.0`, `MPL-2.0`) و فایل قفل دقیق نسخه‌های پکیج برای نصب یکسان و اجرای ممیزی امنیتی.
