const { Telegraf } = require('telegraf');
const axios = require('axios');
const db = require('./db');
const { transcribeAudio, analyzeMeeting, adjustNotes } = require('./utils/ai');

const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN);

// Store last meeting per user for adjustments
const lastMeetings = new Map();

function fmt(notes) {
  const ai = notes.action_items || [];
  return `📋 *${notes.title}*

📝 *Xulosa:*
${notes.summary}

${notes.decisions?.length ? `✅ *Qarorlar:*\n${notes.decisions.map(d => `• ${d}`).join('\n')}\n\n` : ''}${ai.length ? `⚡ *Vazifalar:*\n${ai.map(i => `• ${i.text}${i.assignee ? ` _(${i.assignee})_` : ''}`).join('\n')}\n\n` : ''}${notes.topics?.length ? `🗂 *Muhokama qilingan mavzular:*\n${notes.topics.map(t => `• ${t}`).join('\n')}` : ''}`;
}

bot.start(ctx => ctx.replyWithMarkdown(`👋 *Assalomu alaykum!*

Men yig'ilish yozuvlarini avtomatik tartiblashga yordam beraman.

*Nima qila olaman:*
🎙 Ovozli xabar yoki audio fayl qabul qilish
📝 Yig'ilish transcriptini matn sifatida qabul qilish
🤖 AI yordamida xulosa, qarorlar va vazifalarni aniqlash
📊 Barcha yig'ilishlarni dashboardda saqlash

*Qo'llanma:*
• Yig'ilish yozuvini ovozli xabar sifatida yuboring
• Yoki transcriptni matn sifatida to'g'ridan-to'g'ri yozib yuboring

Boshlang — xabar yuboring! 👆`));

bot.help(ctx => ctx.replyWithMarkdown(`📌 *Qo'llanma:*

*Ovozli xabar:* Yig'ilish yozuvini yuboring
*Matn:* Transcriptni to'g'ridan-to'g'ri yuboring

*Qo'shimcha buyruqlar:*
/adjust — So'nggi yig'ilish xulosasini o'zgartirish
/recent — So'nggi yig'ilishlar
/help — Yordam`));

// Voice message
bot.on('voice', async ctx => {
  const status = await ctx.reply('🎙 Audio qayta ishlanmoqda...');
  try {
    await processAudio(ctx, ctx.message.voice.file_id, ctx.message.voice.duration, status.message_id);
  } catch (e) {
    console.error(e);
    await ctx.telegram.editMessageText(ctx.chat.id, status.message_id, null, '❌ Xato yuz berdi. Qaytadan yuboring.');
  }
});

// Audio file
bot.on('audio', async ctx => {
  const status = await ctx.reply('🎙 Audio fayl qayta ishlanmoqda...');
  try {
    await processAudio(ctx, ctx.message.audio.file_id, ctx.message.audio.duration, status.message_id);
  } catch (e) {
    console.error(e);
    await ctx.telegram.editMessageText(ctx.chat.id, status.message_id, null, '❌ Xato yuz berdi. Qaytadan yuboring.');
  }
});

// Document (audio file uploaded as document)
bot.on('document', async ctx => {
  const doc = ctx.message.document;
  const allowed = ['audio/mpeg', 'audio/ogg', 'audio/wav', 'audio/mp4', 'audio/x-m4a'];
  if (!allowed.includes(doc.mime_type) && !doc.file_name?.match(/\.(mp3|ogg|wav|m4a|mp4)$/i)) {
    return ctx.reply('❌ Faqat audio fayl qabul qilinadi (mp3, ogg, wav, m4a).');
  }
  const status = await ctx.reply('📁 Audio fayl qayta ishlanmoqda...');
  try {
    await processAudio(ctx, doc.file_id, null, status.message_id);
  } catch (e) {
    console.error(e);
    await ctx.telegram.editMessageText(ctx.chat.id, status.message_id, null, '❌ Xato yuz berdi.');
  }
});

async function processAudio(ctx, fileId, duration, statusMsgId) {
  const uid = String(ctx.from.id);
  await ctx.telegram.editMessageText(ctx.chat.id, statusMsgId, null, '⏳ Audio yuklanmoqda...');

  const file = await ctx.telegram.getFile(fileId);
  const url = `https://api.telegram.org/file/bot${process.env.TELEGRAM_BOT_TOKEN}/${file.file_path}`;
  const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 60000 });

  await ctx.telegram.editMessageText(ctx.chat.id, statusMsgId, null, '🔊 Ovoz matnga aylantirilmoqda...');
  const { text: transcript, duration: dur } = await transcribeAudio(Buffer.from(res.data));

  await ctx.telegram.editMessageText(ctx.chat.id, statusMsgId, null, '🤖 AI tahlil qilmoqda...');
  const notes = await analyzeMeeting(transcript);

  // Save to DB
  const meeting = db.saveMeeting({
    title: notes.title,
    summary: notes.summary,
    decisions: notes.decisions,
    topics: notes.topics,
    transcript,
    durationSeconds: duration || dur,
    telegramUserId: uid,
  });

  // Save action items
  for (const ai of notes.action_items || []) {
    db.saveActionItem({ meetingId: meeting.id, text: ai.text, assignee: ai.assignee });
  }

  lastMeetings.set(uid, { meetingId: meeting.id, notes });

  await ctx.telegram.editMessageText(ctx.chat.id, statusMsgId, null,
    fmt(notes) + `\n\n_Dashboard: ${process.env.DASHBOARD_URL || 'localhost:5175'}_\n_Yig'ilish ID: #${meeting.id}_\n\n_Xulosani o'zgartirish uchun /adjust_`,
    { parse_mode: 'Markdown' }
  );
}

// Text transcript
bot.on('text', async ctx => {
  if (ctx.message.text.startsWith('/')) return;
  const uid = String(ctx.from.id);
  const text = ctx.message.text;

  // Check if adjusting
  const pending = lastMeetings.get(uid);
  if (text.startsWith('/adjust ') && pending) {
    const req = text.replace('/adjust ', '').trim();
    const status = await ctx.reply('🤖 Xulosa o\'zgartirilmoqda...');
    try {
      const adjusted = await adjustNotes(pending.notes, req);
      db.updateMeeting(pending.meetingId, {
        summary: adjusted.summary,
        decisions: adjusted.decisions,
        topics: adjusted.topics,
      });
      lastMeetings.set(uid, { ...pending, notes: adjusted });
      await ctx.telegram.editMessageText(ctx.chat.id, status.message_id, null,
        '✅ *Yangilandi!*\n\n' + fmt(adjusted), { parse_mode: 'Markdown' });
    } catch (e) {
      await ctx.telegram.editMessageText(ctx.chat.id, status.message_id, null, '❌ O\'zgartirishda xato.');
    }
    return;
  }

  // Treat long text as transcript
  if (text.length > 100) {
    const status = await ctx.reply('📝 Transcript tahlil qilinmoqda...');
    try {
      const notes = await analyzeMeeting(text);
      const meeting = db.saveMeeting({
        title: notes.title,
        summary: notes.summary,
        decisions: notes.decisions,
        topics: notes.topics,
        transcript: text,
        telegramUserId: uid,
        source: 'text',
      });
      for (const ai of notes.action_items || []) {
        db.saveActionItem({ meetingId: meeting.id, text: ai.text, assignee: ai.assignee });
      }
      lastMeetings.set(uid, { meetingId: meeting.id, notes });
      await ctx.telegram.editMessageText(ctx.chat.id, status.message_id, null,
        fmt(notes) + `\n\n_Yig'ilish ID: #${meeting.id}_`, { parse_mode: 'Markdown' });
    } catch (e) {
      console.error(e);
      await ctx.telegram.editMessageText(ctx.chat.id, status.message_id, null, '❌ Tahlilda xato.');
    }
    return;
  }

  ctx.replyWithMarkdown(`💬 Nima yuborishingiz mumkin:\n\n🎙 *Ovozli xabar* — yig'ilish yozuvini yuboring\n📝 *Matn* — transcript matni (100+ belgi)\n📁 *Audio fayl* — .mp3, .ogg, .wav formatlarida`);
});

bot.command('adjust', async ctx => {
  const uid = String(ctx.from.id);
  const pending = lastMeetings.get(uid);
  const req = ctx.message.text.replace('/adjust', '').trim();

  if (!pending) return ctx.reply('❌ O\'zgartirish uchun avval yig\'ilish yozuvini yuboring.');
  if (!req) return ctx.reply('📝 O\'zgartirish so\'rovini kiriting:\n\n/adjust Qisqaroq yozing\n/adjust Faqat vazifalarni ko\'rsat\n/adjust Rasmiyroq uslubda');

  const status = await ctx.reply('🤖 O\'zgartirilmoqda...');
  try {
    const adjusted = await adjustNotes(pending.notes, req);
    db.updateMeeting(pending.meetingId, { summary: adjusted.summary, decisions: adjusted.decisions, topics: adjusted.topics });
    lastMeetings.set(uid, { ...pending, notes: adjusted });
    await ctx.telegram.editMessageText(ctx.chat.id, status.message_id, null,
      '✅ *Yangilandi!*\n\n' + fmt(adjusted), { parse_mode: 'Markdown' });
  } catch {
    await ctx.telegram.editMessageText(ctx.chat.id, status.message_id, null, '❌ Xato.');
  }
});

bot.command('recent', async ctx => {
  const meetings = db.getRecentMeetings(5);
  if (!meetings.length) return ctx.reply('📭 Hali yig\'ilish yo\'q.');
  const text = meetings.map(m => `• *${m.title}* (${m.date}) — ${m.action_items.length} vazifa`).join('\n');
  ctx.replyWithMarkdown(`📋 *So'nggi yig'ilishlar:*\n\n${text}`);
});

module.exports = bot;
