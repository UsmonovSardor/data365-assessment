const Anthropic = require('@anthropic-ai/sdk');
const axios = require('axios');
const FormData = require('form-data');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function transcribeAudio(audioBuffer, format = 'ogg') {
  const form = new FormData();
  form.append('file', audioBuffer, { filename: `audio.${format}`, contentType: 'audio/ogg' });
  form.append('model', 'whisper-1');
  form.append('response_format', 'verbose_json');

  const res = await axios.post('https://api.openai.com/v1/audio/transcriptions', form, {
    headers: { ...form.getHeaders(), Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    timeout: 120000,
  });

  return {
    text: res.data.text,
    duration: Math.round(res.data.duration || 0),
    language: res.data.language,
  };
}

async function analyzeMeeting(transcript, adjustRequest = null) {
  const today = new Date().toLocaleDateString('ru-RU');

  const systemPrompt = `Siz professional yig'ilish tahlilchisisiz. Transcript asosida aniq va foydali yig'ilish xulosasini tayyorlaysiz.

Faqat JSON formatida javob bering:
{
  "title": "Qisqa yig'ilish sarlavhasi (5-8 so'z)",
  "summary": "3-5 gap qisqa xulosa. Aniq, professional.",
  "decisions": ["Qaror 1", "Qaror 2"],
  "action_items": [
    { "text": "Vazifa tavsifi", "assignee": "Ism yoki null" }
  ],
  "topics": ["Mavzu 1", "Mavzu 2", "Mavzu 3"]
}`;

  let userMsg = `Bugungi sana: ${today}\n\nYig'ilish transcripti:\n${transcript}`;
  if (adjustRequest) userMsg += `\n\nO'zgartirish so'rovi: ${adjustRequest}`;

  const res = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2000,
    system: systemPrompt,
    messages: [{ role: 'user', content: userMsg }],
  });

  const raw = res.content[0].text.replace(/```json|```/g, '').trim();
  return JSON.parse(raw);
}

async function adjustNotes(currentNotes, request) {
  const prompt = `Quyidagi yig'ilish xulosasini o'zgartiring.

Joriy xulosa:
${JSON.stringify(currentNotes, null, 2)}

So'rov: ${request}

Faqat JSON formatida yangilangan xulosani qaytaring (bir xil tuzilma).`;

  const res = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }],
  });

  const raw = res.content[0].text.replace(/```json|```/g, '').trim();
  return JSON.parse(raw);
}

module.exports = { transcribeAudio, analyzeMeeting, adjustNotes };
