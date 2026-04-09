require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bot = require('./bot');

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/transactions', require('./routes/transactions'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/analytics', require('./routes/analytics'));

app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`✅ Finance API running on port ${PORT}`);
});

// Start bot
bot.launch()
  .then(() => console.log('✅ Finance Bot started'))
  .catch(err => console.error('Bot error:', err));

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
