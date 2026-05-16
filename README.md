# IT Qan Track | نظام متابعة الدراسة

<div align="center">

![IT Qan Logo](public/logo.png)

**نظام متابعة الدراسة المتكامل**

[![Size](https://img.shields.io/badge/size-335KB-blue)]()
[![Build](https://img.shields.io/badge/build-passing-green)]()
[![License](https://img.shields.io/badge/license-private-red)]()

</div>

---

## 🚀 النشر السريع

### الطريقة الأسهل (تلقائي):

```bash
# 1. تثبيت المكتبات
npm install

# 2. بناء المشروع
npm run build

# 3. رفع على GitHub Pages مباشرة
npm run deploy
```

### الطريقة اليدوية:

```bash
# 1. تهيئة Git
git init
git add .
git commit -m "IT Qan Track"

# 2. ربط المستودع (غيّر YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/it-qan-track.git
git branch -M main
git push -u origin main

# 3. من GitHub: Settings → Pages → Deploy from main branch
```

**الرابط النهائي:**
```
https://YOUR_USERNAME.github.io/it-qan-track/
```

---

## 📋 المتطلبات

- **Node.js** 18+ ([تحميل](https://nodejs.org))
- **npm** (يأتي مع Node.js)
- حساب **GitHub**

---

## ️ التطوير المحلي

```bash
# تثبيت المكتبات
npm install

# تشغيل وضع التطوير
npm run dev

# فتح المتصفح على
http://localhost:5173
```

---

## 📦 البناء

```bash
# بناء للإنتاج
npm run build

# معاينة قبل النشر
npm run preview
```

الملفات النهائية في مجلد `dist/`

---

## 🔐 بيانات الدخول

### المدير الافتراضي:
| الحقل | القيمة |
|-------|--------|
| اسم المستخدم | `admin` |
| كلمة المرور | `01010988730@Mm` |

### الطالب:
- يسجّل حساب جديد → ينتظر موافقة المدير → يدخل

---

## ✨ المميزات

### للطلاب:
- ✅ تسجيل حساب جديد
- ✅ تقديم أعذار
- ✅ متابعة الكورسات والمهام
- ✅ تسجيل الحضور اليومي
- ✅ استعادة كلمة المرور

### للمدير:
- ✅ مراجعة طلبات التسجيل
- ✅ مراجعة الأعذار
- ✅ إدارة المستخدمين
- ✅ إدارة الكورسات والمهام
- ✅ متابعة شاملة

---

##  هيكل المشروع

```
it-qan-track/
├── public/
│   ├── logo.png          # ضع اللوجو هنا
│   └── images/
│       └── default-avatar.png
├── src/
│   ├── components/       # المكونات
│   ├── services/         # الخدمات (DB, Email)
│   ├── types/           # TypeScript types
│   ├── App.tsx          # المكون الرئيسي
│   └── index.css        # التنسيقات
├── dist/                # الملفات النهائية (بعد البناء)
├── package.json
├── vite.config.ts
── README.md
```

---

## ️ الإعدادات

### إضافة اللوجو:
1. احفظ اللوجو كـ `public/logo.png`
2. خلفية شفافة (PNG)
3. أبعاد: 400x100 بكسل (موصى به)

### إعداد الإيميلات (EmailJS):
1. أنشئ حساب على [emailjs.com](https://emailjs.com)
2. احصل على Service ID و Template ID و Public Key
3. في المنصة: الإعدادات → إعدادات الإيميل

### دومين خاص (اختياري):
1. اشترِ دومين (Namecheap/GoDaddy)
2. أضف CNAME في DNS
3. في GitHub: Settings → Pages → Custom domain

---

## 📊 التقنيات المستخدمة

| التقنية | الإصدار |
|---------|---------|
| React | 19.2.6 |
| Vite | 7.3.2 |
| Tailwind CSS | 4.1.17 |
| TypeScript | 5.9.3 |
| EmailJS | 4.4.1 |
| Lucide Icons | 1.16.0 |

---

## 🎨 الهوية البصرية

- **اللون الأساسي:** `#0a1128` (كحلي غامق)
- **اللون الثانوي:** `#11183a` (كحلي فاتح)
- **الخط:** Cairo (Google Fonts)
- **الشعار:** إتقان للحلول التقنية والابتكار

---

##  الدعم

للمساعدة أو الإبلاغ عن مشاكل:
- افتح Issue في المستودع
- تواصل عبر الإيميل

---

## 📝 الترخيص

جميع الحقوق محفوظة © 2026

**IT Qan - Technical Solutions & Innovation**

---

<div align="center">

**صُمم ♥ بواسطة IT Qan**

</div>
