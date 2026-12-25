<div align="center">

# 🌙 Dreamy To-Do

**اپلیکیشن فارسی و موبایل‌محور مدیریت کارها و تقویم شمسی**

یک PWA سبک و رؤیایی که روی گوشی نصب می‌شود و همهٔ داده‌ها فقط روی دستگاه خودتان می‌مانند؛ بدون حساب کاربری، بدون سرور، بدون ردیابی.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![PWA](https://img.shields.io/badge/PWA-Installable-5A0FC8?logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)
[![Version](https://img.shields.io/badge/version-0.4.0-blue)](package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

### 🚀 [مشاهدهٔ نسخهٔ زنده](https://dreamy-to-do.vercel.app)

</div>

---

## فهرست مطالب

- [اسکرین‌شات‌ها](#اسکرین‌شات‌ها)
- [امکانات](#امکانات)
- [تکنولوژی‌ها](#تکنولوژی‌ها)
- [ساختار پروژه](#ساختار-پروژه)
- [اجرای محلی](#اجرای-محلی)
- [حریم خصوصی و داده‌ها](#حریم-خصوصی-و-داده‌ها)
- [محدودیت‌های شناخته‌شده](#محدودیت‌های-شناخته‌شده)
- [نقشهٔ راه](#نقشهٔ-راه)
- [مشارکت](#مشارکت)
- [مجوز](#مجوز)
- [English summary](#english-summary)

## اسکرین‌شات‌ها

| خانه | تقویم و رویدادها | افزودن رویداد |
|---|---|---|
| ![خانه](docs/screenshots/home.svg) | ![تقویم و رویدادهای پیش رو](docs/screenshots/calendar.svg) | ![افزودن رویداد](docs/screenshots/add-event.svg) |

| افزودن آهنگ | تم‌ها و تنظیمات |
|---|---|
| ![افزودن آهنگ](docs/screenshots/add-song.svg) | ![تم‌ها و تنظیمات](docs/screenshots/settings.svg) |

## امکانات

- 📅 **تقویم شمسی** با برنامهٔ روزانه و رویدادهای تقویمی؛ روزهای دارای رویداد با دایرهٔ طلایی مشخص می‌شوند و رویدادها در باکس «رویدادهای پیش رو» لیست می‌شوند (با ویرایش و حذف).
- 🔔 **مرکز یادآوری** داخل برنامه: بنر یادآوری‌های رسیده/ازدست‌رفته، تعویق (Snooze)، نشان روی آیکون برنامه و اعلان مرورگر با اجازهٔ کاربر.
- 🔁 **تکرار کامل کارها:** روزانه، هفتگی، ماهانه و روزهای مشخص هفته — با مدیریت ماه‌های کوتاه و اسفند (مثلاً روز ۳۱ در ماه ۳۰روزه به آخرین روز ماه منتقل می‌شود).
- 🏷️ **برچسب آزاد و جست‌وجوی فارسی** با نرمال‌سازی ی/ي، ک/ك، نیم‌فاصله و ارقام فارسی/عربی/انگلیسی.
- 💾 **پشتیبان‌گیری و بازیابی JSON** با پیش‌نمایش فایل، انتخاب «ادغام» یا «جایگزینی» و امکان برگشت از بازیابی.
- 🎨 **پنج تم رنگی** (لاوندر مهتابی، آبی آسمانی، سبز نعنایی، غروب هلویی، رز صورتی) با پس‌زمینه‌های پرترهٔ موبایل.
- 🎵 **پخش‌کنندهٔ موسیقی داخلی** با صفحهٔ تمام‌صفحهٔ افزودن آهنگ؛ فایل‌های موسیقی در IndexedDB روی دستگاه ذخیره می‌شوند.
- 📱 **PWA موبایل‌محور:** قابل نصب روی گوشی، راست‌چین و فارسی، با پشتیبانی از safe-area و ارتفاع پویای موبایل (dvh).
- 🛡️ **مهاجرت امن داده:** نسخه‌های قدیمی داده بدون از دست رفتن اطلاعات به‌روز می‌شوند و دادهٔ خراب قبل از هر بازنویسی کنار گذاشته می‌شود.

## تکنولوژی‌ها

| بخش | تکنولوژی |
|---|---|
| رابط کاربری | React 19 |
| ابزار بیلد | Vite 7 |
| زبان | JavaScript (JSX) |
| استایل | CSS سفارشی راست‌چین با متغیرهای تم |
| انیمیشن | Framer Motion |
| آیکون‌ها | Lucide |
| تاریخ شمسی | jalali-moment |
| ذخیره‌سازی | localStorage (داده‌ها) + IndexedDB (فایل‌های موسیقی) |
| تست | تست منطق با Node (`npm test`) |
| انتشار | Vercel |

## ساختار پروژه

```text
dreamy-to-do/
├── docs/screenshots/   # اسکرین‌شات‌های README
├── public/             # فایل‌های استاتیک و پس‌زمینه‌های تم
├── src/
│   ├── components/     # کامپوننت‌های رابط کاربری
│   ├── data/           # داده‌های اولیه و ثابت‌ها
│   ├── hooks/          # هوک‌های سفارشی React
│   ├── pages/          # صفحات برنامه
│   ├── styles/         # استایل‌ها و تم‌ها
│   ├── utils/          # منطق تاریخ شمسی، یادآوری، پشتیبان‌گیری و …
│   ├── App.jsx
│   └── main.jsx
├── tests/              # تست‌های منطق
├── index.html
└── vite.config.js
```

## اجرای محلی

پیش‌نیاز: [Node.js](https://nodejs.org) نسخهٔ ۱۸ یا بالاتر.

```bash
# ۱. کلون کردن مخزن
git clone https://github.com/ghaffaryamirhossein4-spec/dreamy-to-do-design-locked-lavender.git
cd dreamy-to-do-design-locked-lavender

# ۲. نصب وابستگی‌ها
npm install

# ۳. اجرای محیط توسعه
npm run dev
```

| دستور | کاربرد |
|---|---|
| `npm run dev` | اجرای محیط توسعه |
| `npm test` | تست‌های منطق (تاریخ شمسی، یادآوری، پشتیبان‌گیری) |
| `npm run build` | بیلد نهایی |
| `npm run preview` | پیش‌نمایش بیلد نهایی |

## حریم خصوصی و داده‌ها

این برنامه هیچ سرور یا حسابی ندارد. کارها، رویدادها، تنظیمات و فایل‌های موسیقی فقط روی دستگاه خودتان (localStorage و IndexedDB مرورگر) ذخیره می‌شوند و به هیچ‌جا ارسال نمی‌شوند. برای انتقال داده به دستگاه دیگر از خروجی JSON در بخش «پشتیبان و بازیابی» تنظیمات استفاده کنید. (فایل‌های موسیقی داخل فایل پشتیبان نیستند.)

## محدودیت‌های شناخته‌شده

- یادآوری دقیق وقتی برنامه کاملاً بسته است ممکن نیست، چون سرور و Web Push وجود ندارد؛ یادآوری‌ها هنگام باز بودن برنامه یا برگشت به آن نمایش داده می‌شوند.
- داده‌ها بین دستگاه‌ها همگام‌سازی نمی‌شوند؛ انتقال فقط با فایل پشتیبان انجام می‌شود.

## نقشهٔ راه

- [ ] زیرکارها (Subtasks)
- [ ] حالت تمرکز / آرامش
- [ ] مرور هفتگی ملایم
- [ ] میانبرهای PWA و اشتراک‌گذاری سریع

## مشارکت

پیشنهاد و گزارش باگ از طریق [Issues](https://github.com/ghaffaryamirhossein4-spec/dreamy-to-do-design-locked-lavender/issues) خوش‌آمد است. برای تغییر کد، لطفاً اول یک Issue باز کنید تا دربارهٔ تغییر صحبت کنیم.

## دربارهٔ توسعه

این یک پروژهٔ شخصی است که ایده‌اش از خودم بود و با کمک هوش مصنوعی توسعه داده شده و روی موبایل واقعی تست و اصلاح شده است.

## مجوز

این پروژه تحت مجوز [MIT](LICENSE) منتشر شده است.

---

<div dir="ltr">

## English summary

**Dreamy To-Do** is a Persian, right-to-left, mobile-first PWA for task management with a Jalali calendar. It includes calendar events with golden day markers and an upcoming-events list, an in-app reminder center, daily/weekly/monthly/weekday task recurrence, free tags with Persian-normalized search, JSON backup/restore (merge or replace), five color themes, and a built-in music player. Built with React 19 and Vite, deployed on Vercel; all data stays on the user's device (localStorage/IndexedDB). Personal project, developed with AI assistance.

**Live demo:** https://dreamy-to-do.vercel.app

</div>
