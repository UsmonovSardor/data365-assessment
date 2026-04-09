require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bot = require('./bot');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/meetings', require('./routes/meetings'));
app.use('/api/action-items', require('./routes/actionItems'));
app.get('/api/health', (_, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`✅ Meetings API on port ${PORT}`));

bot.launch().then(() => console.log('✅ Meeting Bot started'));
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
