# 🎯 MeetingAI — AI Yig'ilish Eslatmalari

> Yig'ilish yozuvlarini AI yordamida avtomatik tahlil qiluvchi Telegram bot va jamoa uchun web dashboard.

---

## 🚀 O'rnatish

### Backend

```bash
cd task03-meetings/backend
npm install
cp .env.example .env    # API kalitlarni kiriting
npm start
```

### Frontend

```bash
cd task03-meetings/frontend
npm install
npm run dev             # http://localhost:5175
```

---

## ⚙️ Kerakli API kalitlar

| Kalit | Maqsad |
|-------|--------|
| `TELEGRAM_BOT_TOKEN` | Bot (berilgan token) |
| `ANTHROPIC_API_KEY` | Claude AI — tahlil va tuzilma |
| `OPENAI_API_KEY` | Whisper — audio → matn |

---

## 🤖 Telegram bot qo'llanmasi

**Ovozli xabar yuboring** → bot avtomatik:
1. Audionga "Qayta ishlanmoqda..." javob beradi
2. Whisper bilan matnga aylantiradi
3. Claude bilan tahlil qiladi
4. Xulosa, qarorlar, vazifalar qaytaradi
5. Dashboardga saqlaydi

**Matn transcript yuboring** (100+ belgi) → bir xil natija

**Xulosani o'zgartirish:**
```
/adjust Qisqaroq yozing
/adjust Faqat vazifalar kerak
/adjust Rasmiyroq uslubda
```

---

## 🖥️ Dashboard sahifalari

| Sahifa | URL | Tavsif |
|--------|-----|--------|
| Bosh sahifa | `/` | So'nggi yig'ilishlar + ochiq vazifalar |
| Yig'ilishlar | `/meetings` | To'liq ro'yxat, qidirish, filter |
| Yig'ilish tafsiloti | `/meetings/:id` | To'liq notes, inline tahrirlash |
| Vazifalar | `/actions` | Barcha vazifalar, status tracking |

---

## 🌟 Qo'shimcha imkoniyatlar

- **Mas'ul shaxslar bo'yicha filter** — bir shaxsga tegishli barcha vazifalar
- **Bir bosishda status o'zgartirish** — Ochiq → Jarayonda → Bajarildi
- **Inline tahrirlash** — AI noto'g'ri tushunsa, to'g'ridan-to'g'ri tahrirlang
- **Transcript saqlash** — to'liq original matn ham saqlanadi
- **Real vaqt sinxronizatsiya** — bot yuborganlar 15 soniyada dashboardda

---

## 📋 Product Brief

**Kim uchun:** Qarorlar va vazifalar ko'pincha yig'ilishdan keyin yo'qolib ketadigan biznes jamoalar.

**Muammo:** Har bir yig'ilish qarorlar, vazifalar va majburiyatlar ishlab chiqaradi — va hammasi xonadan chiqishda unutiladi.

**Yechim:** Telegram botga yig'ilish yozuvini yuboring → AI xulosani, qarorlarni va mas'ul shaxslarni ajratib chiqaradi → jamoa dashboarddan ko'radi va kuzatadi.

**V2:** Ko'p foydalanuvchi boshqaruvi, loyiha/mijoz bo'yicha guruhlash, vaqt chegarali eslatmalar (deadline), Jira/Notion integratsiyasi.

**3 kun bo'lsa qo'shadigan narsa:** Google Calendar bilan integratsiya (yig'ilish avtomatik yaratiladi), PDF hisobot eksporti, va emailga avtomatik yig'ilish xulosasini jo'natish.
