const Anthropic = require('@anthropic-ai/sdk');
const db = require('../db');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function parseTransactionIntent(text) {
  const today = new Date().toISOString().split('T')[0];
  const categories = db.getCategories();
  const categoryList = categories.map(c => `${c.name} (${c.type})`).join(', ');

  const prompt = `Siz O'zbekiston kichik biznes moliya botisiz. Foydalanuvchi xabarini tahlil qiling.

Bugungi sana: ${today}
Mavjud kategoriyalar: ${categoryList}

Foydalanuvchi xabari: "${text}"

Quyidagi JSON formatida javob bering (faqat JSON, hech qanday tushuntirish yo'q):
{
  "type": "log_transaction" | "query" | "unknown",
  "transaction_type": "income" | "expense" | null,
  "amount": number | null,
  "category": "kategoriya nomi" | null,
  "date": "YYYY-MM-DD" | null,
  "note": "qo'shimcha izoh" | null,
  "confidence": "high" | "medium" | "low",
  "missing_fields": ["amount", "type", "category"] yoki []
}

Qoidalar:
- "oldi", "tushdi", "keldi", "sotuv" → income
- "xarajat", "to'landi", "sarflandi", "chiqdi" → expense
- "bugun" → ${today}
- "kecha" → bir kun oldin
- Agar so'm yozilmasa ham raqamni amount deb oling
- Agar kategoriya aniq ko'rsatilmasa, eng mos kategoriyani tanlang
- Savol bo'lsa yoki hisobot so'ralsa → "query"`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 500,
    messages: [{ role: 'user', content: prompt }],
  });

  try {
    const raw = response.content[0].text.trim();
    const cleaned = raw.replace(/```json|```/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return { type: 'unknown', confidence: 'low', missing_fields: [] };
  }
}

async function answerFinanceQuestion(question, telegramUserId) {
  const now = new Date();
  const thisMonthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  const thisWeekStart = new Date(now);
  thisWeekStart.setDate(now.getDate() - now.getDay());
  const weekStart = thisWeekStart.toISOString().split('T')[0];
  const today = now.toISOString().split('T')[0];

  const thisMonth = db.getSummary(thisMonthStart, today);
  const thisWeek = db.getSummary(weekStart, today);
  const recent = db.getRecentTransactions(20);

  const context = `
Bugungi sana: ${today}
Bu oylik: Daromad=${thisMonth.income.toLocaleString()} so'm, Xarajat=${thisMonth.expense.toLocaleString()} so'm, Sof=${thisMonth.net.toLocaleString()} so'm
Bu haftalik: Daromad=${thisWeek.income.toLocaleString()} so'm, Xarajat=${thisWeek.expense.toLocaleString()} so'm

Oxirgi tranzaksiyalar:
${recent.map(t => `- ${t.date}: ${t.type === 'income' ? '💚' : '🔴'} ${t.amount.toLocaleString()} so'm (${t.category})${t.note ? ' - ' + t.note : ''}`).join('\n')}

Kategoriyalar bo'yicha (bu oy):
${thisMonth.byCategory.map(c => `- ${c.category}: ${c.total.toLocaleString()} so'm`).join('\n')}
`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 800,
    messages: [{
      role: 'user',
      content: `Siz biznes moliya assistentisiz. Quyidagi ma'lumotlar asosida savolga javob bering.

${context}

Savol: ${question}

Telegram formatida (Markdown) qisqa va aniq javob bering. Emoji ishlating. Raqamlarni o'zbek tili odatida formatlang (masalan: 1,500,000 so'm).`
    }],
  });

  return response.content[0].text;
}

module.exports = { parseTransactionIntent, answerFinanceQuestion };
