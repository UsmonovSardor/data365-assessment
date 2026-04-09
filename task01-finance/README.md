# 💹 FinanceBot — Biznes Moliya Boshqaruvi

> O'zbekistondagi kichik va o'rta bizneslar uchun Telegram bot + web dashboard orqali kompaniya moliyasini boshqarish tizimi.

---

## 📦 Loyiha tarkibi

```
task01-finance/
├── backend/        # Express API + Telegram bot
└── frontend/       # React dashboard
```

---

## ⚙️ Talab qilinadigan API kalitlar

| Kalit | Qayerdan olish | Maqsad |
|-------|----------------|--------|
| `ANTHROPIC_API_KEY` | [console.anthropic.com](https://console.anthropic.com) | Matndan intent aniqlash |
| `OPENAI_API_KEY` | [platform.openai.com](https://platform.openai.com) | Ovozni matnga aylantirish (Whisper) |
| `TELEGRAM_BOT_TOKEN` | @BotFather orqali | Telegram bot |

---

## 🚀 O'rnatish va ishga tushirish

### 1. Backend

```bash
cd task01-finance/backend
npm install

# .env faylini sozlang:
cp .env.example .env
# Keyin .env faylini oching va kalitlarni kiriting

npm start
# yoki dev rejimida:
npm run dev
```

Backend `http://localhost:3001` da ishlaydi.

### 2. Frontend

```bash
cd task01-finance/frontend
npm install
npm run dev
```

Dashboard `http://localhost:5173` da ochiladi.

---

## 🤖 Telegram bot imkoniyatlari

### Matnli xabarlar:
```
"Bugun logistika uchun 850,000 so'm to'ladik"
"Sotuvdan 2,500,000 so'm tushdi"
"Marketing xarajati 300,000 so'm, reklama"
```

### Ovozli xabarlar:
Telegram'da mikrofon tugmasini bosib, o'zbek yoki rus tilida gapiring — bot avtomatik tushunadi.

### So'rovlar:
```
"Bu oyda qancha xarajat qildik?"
"Logistika uchun necha so'm sarfladik?"
"Haftalik hisobotni ko'rsat"
```

### Buyruqlar:
| Buyruq | Natija |
|--------|--------|
| `/start` | Botni ishga tushirish |
| `/report` | Oylik hisobot |
| `/today` | Bugungi hisobot |
| `/undo` | Oxirgi tranzaksiyani o'chirish |
| `/categories` | Kategoriyalar ro'yxati |

---

## 🖥️ Dashboard sahifalari

| Sahifa | Manzil | Tavsif |
|--------|--------|--------|
| Ko'rinish | `/` | Asosiy metrikalar, so'nggi tranzaksiyalar |
| Tranzaksiyalar | `/transactions` | To'liq ro'yxat, filter, tahrirlash |
| Tahlil | `/analytics` | Grafiklar, kategoriyalar tahlili |
| Kategoriyalar | `/categories` | Boshqarish va yangi qo'shish |

---

## 🏗️ Texnik arxitektura

- **Backend**: Node.js + Express + SQLite (better-sqlite3)
- **Bot**: Telegraf v4
- **AI**: Anthropic Claude Sonnet (intent parsing + savollarga javob)
- **Ovoz**: OpenAI Whisper-1 (transcription)
- **Frontend**: React 18 + React Router + Chart.js
- **DB**: SQLite (setup talab qilmaydi, avtomatik yaratiladi)

---

## 📊 Standart kategoriyalar

**Daromad**: Sotuv, Xizmat, Investitsiya, Boshqa daromad

**Xarajat**: Logistika, Ijara, Maosh, Marketing, Kommunal, Xom ashyo, Soliq, Boshqa xarajat

---

## 🌟 Qo'shimcha imkoniyat (bonus)

**"Tezkor qo'shish"** — Dashboard'da Telegram ishlatmasdan ham tranzaksiya kiritish.

Bot va dashboard doim sinxron — bot orqali kiritilgan ma'lumotlar 15 soniyada dashboardda ko'rinadi.

---

## 📋 Product Brief

**Kim uchun:** O'zbekistondagi kichik va o'rta korxonalar — savdo nuqtalari, logistika firmalari, xizmat ko'rsatuvchi bizneslar.

**Muammo:** WhatsApp ovozli xabarlar, qog'oz daftar yoki tarqoq Excel fayllar — moliya jamoasi va rahbar uchun yagona ko'rinish yo'q.

**Yechim:** Telegram bot orqali ovoz/matn bilan tranzaksiya kiritish + real vaqt web dashboard.

**V2:** Ko'p foydalanuvchi (jamoa), byudjet rejalashtirish, bank API integratsiyasi, avtomatik hisobot (PDF).

**3 kun bo'lsa qo'shadigan narsa:** SMS/bank to'lovlarini avtomatik import qilish, valyuta konvertatsiyasi (USD/EUR/RUB), va mobil ilovasi (React Native).
