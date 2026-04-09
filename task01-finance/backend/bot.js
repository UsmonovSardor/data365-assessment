const { Telegraf, Markup } = require('telegraf');
const axios = require('axios');
const { parseTransactionIntent, answerFinanceQuestion } = require('./utils/ai');
const { transcribeAudio } = require('./utils/voice');
const db = require('./db');

const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN);

const pendingClarifications = new Map();
const lastTransactions = new Map();

function formatAmount(n) {
  return Number(n).toLocaleString('uz-UZ');
}
function formatDate(d) {
  return new Date(d).toLocaleDateString('ru-RU');
}

bot.start(ctx => ctx.replyWithMarkdown(`👋 *Assalomu alaykum!*

Men — sizning kompaniyangizning moliya yordamchisiman.

*Nima qila olaman:*
🎙 Ovozli xabar orqali tranzaksiya kiritish
💬 Matn orqali daromad/xarajat qayd etish
📊 Moliyaviy hisobot so'rash
❓ Savollarga javob berish

*Misol:*
• _"Bugun logistika uchun 850,000 so'm to'ladik"_
• _"Sotuvdan 2,500,000 so'm tushdi"_
• _"Bu oyda qancha xarajat qildik?"_

Boshlash uchun xabar yuboring ☝️`));

bot.help(ctx => ctx.replyWithMarkdown(`📌 *Buyruqlar:*

/start — Botni qayta ishga tushirish
/report — Oylik hisobot
/today — Bugungi hisobot
/undo — Oxirgi tranzaksiyani o'chirish
/categories — Kategoriyalar ro'yxati

*Qisqa yo'l:*
• Ovozli xabar yuboring → avtomatik qayta ishlanadi
• Yoki matn yozing — bot tushunadi`));

bot.command('report', async ctx => {
  const now = new Date();
  const start = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-01`;
  const end = now.toISOString().split('T')[0];
  const s = db.getSummary(start, end);
  const monthName = now.toLocaleString('ru-RU', { month: 'long' });

  ctx.replyWithMarkdown(`📊 *${monthName} oyi hisoboti*

💚 Daromad: *${formatAmount(s.income)} so'm*
🔴 Xarajat: *${formatAmount(s.expense)} so'm*
${s.net >= 0 ? '✅' : '⚠️'} Sof foyda: *${formatAmount(s.net)} so'm*

📁 *Kategoriyalar bo'yicha:*
${s.byCategory.map(c => `${c.type==='income'?'💚':'🔴'} ${c.category}: ${formatAmount(c.total)} so'm`).join('\n') || 'Ma\'lumot yo\'q'}

_Dashboard: ${process.env.DASHBOARD_URL || 'localhost:5173'}_`);
});

bot.command('today', async ctx => {
  const today = new Date().toISOString().split('T')[0];
  const s = db.getSummary(today, today);

  ctx.replyWithMarkdown(`📅 *Bugungi (${formatDate(today)}) hisobot*

💚 Daromad: *${formatAmount(s.income)} so'm*
🔴 Xarajat: *${formatAmount(s.expense)} so'm*
${s.net >= 0 ? '✅' : '⚠️'} Sof: *${formatAmount(s.net)} so'm*`);
});

bot.command('undo', async ctx => {
  const uid = String(ctx.from.id);
  const lastId = lastTransactions.get(uid);
  if (!lastId) return ctx.reply('❌ O\'chirishga tranzaksiya topilmadi.');
  db.deleteTransaction(lastId);
  lastTransactions.delete(uid);
  ctx.reply('✅ Oxirgi tranzaksiya muvaffaqiyatli o\'chirildi.');
});

bot.command('categories', async ctx => {
  const cats = db.getCategories();
  const income = cats.filter(c => c.type === 'income' || c.type === 'both');
  const expense = cats.filter(c => c.type === 'expense' || c.type === 'both');

  ctx.replyWithMarkdown(`📁 *Kategoriyalar*

💚 *Daromad:*
${income.map(c => `${c.icon} ${c.name}`).join('  |  ')}

🔴 *Xarajat:*
${expense.map(c => `${c.icon} ${c.name}`).join('  |  ')}`);
});

// Text messages
bot.on('text', async ctx => {
  if (ctx.message.text.startsWith('/')) return;
  const uid = String(ctx.from.id);

  if (pendingClarifications.has(uid)) {
    const pending = pendingClarifications.get(uid);
    pendingClarifications.delete(uid);
    return processIntent(ctx, pending.originalText + '. ' + ctx.message.text, pending.intent);
  }

  await processMessage(ctx, ctx.message.text);
});

// Voice messages
bot.on('voice', async ctx => {
  const statusMsg = await ctx.reply('🎙 Ovoz eshitilmoqda...');

  try {
    const fileId = ctx.message.voice.file_id;
    const file = await ctx.telegram.getFile(fileId);
    const url = `https://api.telegram.org/file/bot${process.env.TELEGRAM_BOT_TOKEN}/${file.file_path}`;

    const audioResponse = await axios.get(url, { responseType: 'arraybuffer', timeout: 30000 });
    const buffer = Buffer.from(audioResponse.data);

    const text = await transcribeAudio(buffer, 'ogg');

    await ctx.telegram.editMessageText(ctx.chat.id, statusMsg.message_id, null,
      `🎙 *Eshitildi:* "${text}"\n\n⏳ Qayta ishlanmoqda...`,
      { parse_mode: 'Markdown' }
    );

    await processMessage(ctx, text, statusMsg.message_id);
  } catch (err) {
    console.error('Voice error:', err.message);
    await ctx.telegram.editMessageText(ctx.chat.id, statusMsg.message_id, null,
      '❌ Ovozni qayta ishlashda xato. Iltimos, qaytadan yuboring.'
    );
  }
});

async function processMessage(ctx, text, editMsgId = null) {
  const uid = String(ctx.from.id);

  try {
    const intent = await parseTransactionIntent(text);

    if (intent.type === 'log_transaction') {
      if (!intent.amount || !intent.transaction_type) {
        pendingClarifications.set(uid, { originalText: text, intent });

        const questions = [];
        if (!intent.amount) questions.push('💬 Qancha miqdor?');
        if (!intent.transaction_type) questions.push('💬 Bu daromadmi yoki xarajatmi?');

        const msg = `🎙 *"${text}"*\n\n❓ ${questions.join(' ')}`;
        return editOrSend(ctx, editMsgId, msg);
      }

      return processIntent(ctx, text, intent, editMsgId);

    } else if (intent.type === 'query') {
      const answer = await answerFinanceQuestion(text, uid);
      return editOrSend(ctx, editMsgId, answer);

    } else {
      const msg = `🤔 Tushunmadim. Quyidagicha yozing:\n\n• _"Sotuv uchun 500,000 so'm tushdi"_\n• _"Marketing xarajati 200,000 so'm"_\n• _"Bu oylik hisobot"_`;
      return editOrSend(ctx, editMsgId, msg);
    }
  } catch (err) {
    console.error('Process error:', err.message);
    return editOrSend(ctx, editMsgId, '❌ Xato yuz berdi. Qaytadan urinib ko\'ring.');
  }
}

async function processIntent(ctx, originalText, intent, editMsgId = null) {
  const uid = String(ctx.from.id);
  const today = new Date().toISOString().split('T')[0];

  const tx = db.saveTransaction({
    amount: intent.amount,
    type: intent.transaction_type,
    category: intent.category || (intent.transaction_type === 'income' ? 'Boshqa daromad' : 'Boshqa xarajat'),
    date: intent.date || today,
    note: intent.note,
    source: 'bot',
    telegramUserId: uid,
  });

  lastTransactions.set(uid, tx.id);

  const typeEmoji = tx.type === 'income' ? '💚' : '🔴';
  const typeText = tx.type === 'income' ? 'Daromad' : 'Xarajat';

  const reply = `✅ *Saqlandi!*

${typeEmoji} *${typeText}:* ${formatAmount(tx.amount)} so'm
📁 *Kategoriya:* ${tx.category}
📅 *Sana:* ${formatDate(tx.date)}${tx.note ? `\n📝 *Izoh:* ${tx.note}` : ''}

_O'chirish uchun /undo_`;

  return editOrSend(ctx, editMsgId, reply);
}

async function editOrSend(ctx, msgId, text) {
  if (msgId) {
    try {
      await ctx.telegram.editMessageText(ctx.chat.id, msgId, null, text, { parse_mode: 'Markdown' });
      return;
    } catch {}
  }
  await ctx.replyWithMarkdown(text);
}

module.exports = bot;
