# دليل النشر على GitHub Pages

## 📋 الخطوات الكاملة للنشر

### الخطوة 1: إضافة اللوجو
1. احفظ صورة اللوجو باسم `logo.png`
2. ضعها في مجلد `public/`
3. تأكد أن الخلفية شفافة (PNG)
4. الأبعاد الموصى بها: 400x100 بكسل

---

### الخطوة 2: إنشاء مستودع GitHub

1. سجّل دخولك على [GitHub](https://github.com)
2. اضغط على **+** → **New repository**
3. اسم المستودع: `it-qan-track` (أو أي اسم تريده)
4. اجعله **Public**
5. **لا** تضف README أو .gitignore الآن
6. اضغط **Create repository**

---

### الخطوة 3: رفع المشروع

افتح Terminal/Command Prompt في مجلد المشروع ونفّذ:

```bash
# 1. تهيئة Git
git init

# 2. إضافة جميع الملفات
git add .

# 3. أول commit
git commit -m "IT Qan Track - Initial commit"

# 4. تغيير الفرع إلى main
git branch -M main

# 5. ربط المستودع (استبدل YOUR_USERNAME باسمك)
git remote add origin https://github.com/YOUR_USERNAME/it-qan-track.git

# 6. الرفع على GitHub
git push -u origin main
```

---

### الخطوة 4: إعداد GitHub Pages

1. اذهب إلى مستودعك على GitHub
2. اضغط على **Settings** (الإعدادات)
3. من القائمة الجانبية، اضغط على **Pages**
4. تحت **Build and deployment**:
   - **Source:** Deploy from a branch
   - **Branch:** main → `/ (root)`
5. اضغط **Save**

**انتظر 2-3 دقائق** حتى يكتمل النشر.

---

### الخطوة 5: الحصول على الرابط

بعد اكتمال النشر، ستظهر رسالة في أعلى صفحة Pages:

```
Your site is live at https://YOUR_USERNAME.github.io/it-qan-track/
```

**هذا هو رابط موقعك!** 🎉

---

## 🌐 استخدام دومين خاص (اختياري)

إذا أردت دومين مثل `track.itqan.com`:

### 1. شراء الدومين
- من [Namecheap](https://namecheap.com) أو [GoDaddy](https://godaddy.com)
- سعر تقريبى: $10-15/سنة

### 2. إعداد DNS
في إعدادات الدومين، أضف:

**CNAME Record:**
```
Host: track (أو www)
Value: YOUR_USERNAME.github.io
TTL: Automatic
```

### 3. في GitHub
1. اذهب إلى Settings → Pages
2. تحت **Custom domain**، اكتب: `track.itqan.com`
3. اضغط **Save**
4. فعّل **Enforce HTTPS**

### 4. في المشروع
عدّل ملف `vite.config.ts`:
```javascript
base: '/', // للدومين الخاص، اتركه '/'
```

---

## 🔄 تحديث الموقع

عند إجراء أي تعديل:

```bash
# 1. احفظ التغييرات
git add .
git commit -m "وصف التحديث"

# 2. ارفع على GitHub
git push

# 3. سينشر تلقائياً خلال 2-3 دقائق
```

أو استخدم أمر النشر المباشر:
```bash
npm run deploy
```

---

## ⚙️ إعداد EmailJS (للإشعارات)

1. أنشئ حساب على [emailjs.com](https://www.emailjs.com)
2. أضف Email Service (Gmail مثلاً)
3. أنشئ Template للمهام وإعادة تعيين كلمة المرور
4. في المنصة: الإعدادات → إعدادات الإيميل
5. أدخل:
   - Service ID
   - Template ID
   - Public Key

---

## 🔐 بيانات الدخول

**المدير الافتراضي:**
- المستخدم: `admin`
- كلمة المرور: `01010988730@Mm`

**تغيير كلمة المرور:**
1. سجّل دخولك كمدير
2. الإعدادات → الأمان
3. غيّر كلمة المرور

---

## 📊 حجم الموقع

- **الحجم النهائي:** ~335 KB (مضغوط)
- **وقت التحميل:** < 2 ثانية
- **متجاوب:** يعمل على جميع الأجهزة

---

## 🎯 روابط مهمة

- **GitHub Pages:** https://docs.github.com/en/pages
- **EmailJS:** https://www.emailjs.com/docs/
- **Custom Domains:** https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site

---

##  نصائح

1. ✅ احتفظ بنسخة احتياطية من البيانات
2. ✅ غيّر كلمة مرور المدير فوراً
3. ✅ فعّل EmailJS للإشعارات
4. ✅ استخدم صوراً مضغوطة للوجو والافatars
5. ✅ حدّث المشروع بانتظام

---

**IT Qan - Technical Solutions & Innovation © 2026**
