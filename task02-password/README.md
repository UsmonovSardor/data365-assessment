# 🔐 VaultTeam — Korporativ Parol Menejeri

> Kompaniyaning umumiy loginlarini xavfsiz, shifrlangan holda saqlash va boshqarish uchun veb-ilova.

---

## 🚀 O'rnatish

```bash
cd task02-password
npm install
npm run dev
```

Dashboard `http://localhost:5174` da ochiladi.

**Backend talab qilinmaydi** — barcha ma'lumotlar brauzerda AES-256-GCM bilan shifrlangan holda saqlanadi.

---

## 🔒 Xavfsizlik arxitekturasi

| Komponent | Texnologiya |
|-----------|-------------|
| Shifrlash | AES-256-GCM (Web Crypto API) |
| Kalit hosil qilish | PBKDF2 · 310,000 iteratsiya · SHA-256 |
| Saqlash | `localStorage` (faqat shifrlangan ma'lumot) |
| Kalit | Hech qaerda saqlanmaydi — faqat sessiya xotirasida |

---

## 🖥️ Sahifalar

| Sahifa | Tavsif |
|--------|--------|
| **Qulf ekrani** | Birinchi ochilganda va 15 daqiqa harakatsizlikdan keyin |
| **Seyf** | Barcha credentiallar, qidirish, teglar bo'yicha filter |
| **Qo'shish/Tahrirlash** | Credential formasi + parol generator |
| **Sozlamalar** | Master parol o'zgartirish, eksport, qulflash |

---

## ⚡ Asosiy imkoniyatlar

- 🔑 **Parol generator** — uzunlik, katta harf, raqam, belgi
- 📊 **Kuch ko'rsatgichi** — Zaif / O'rtacha / Yaxshi / Kuchli
- ⚠️ **Takror parol aniqlash** — bir xil parol ishlatilayotgan credentiallarni ogohlantiradi
- 🏷️ **Teglar** — bo'lim yoki loyiha bo'yicha guruhlash
- 📋 **Bir bosishda nusxa** — username va parolni alohida ko'rsatmasdan nusxalash
- 🔒 **Avtomatik qulflash** — 15 daqiqa harakatsizlikdan keyin
- 📥 **Zaxira eksport** — JSON formatida yuklab olish

---

## 📋 Product Brief

**Kim uchun:** Umumiy credentiallarni (CRM, cloud, ijtimoiy tarmoqlar, mijoz portallari) boshqaradigan korporativ jamoalar.

**Muammo:** Parollar Telegram chatlarida uzatiladi, eslatmalarda yoziladi yoki hamma joyda qayta ishlatiladi.

**Yechim:** Shifrlangan seyf — master parol bilan quflangan, barcha parollar xavfsiz, teg bo'yicha guruhlangan.

**V2:** Bulut sinxronizatsiya, ko'p foydalanuvchi (admin + o'qish huquqlari), audit log, TOTP/2FA saqlash.

**3 kun bo'lsa qo'shadigan narsa:** Browser extension (har qanday saytda avtomatik to'ldirish), faollik jurnali (kim qachon qaysi parolga kirgan), va parol muddati eslatmalari.
