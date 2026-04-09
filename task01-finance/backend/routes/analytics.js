const router = require('express').Router();
const db = require('../db');

// Analytics
router.get('/summary', (req, res) => {
  const now = new Date();
  const { startDate, endDate } = req.query;

  const start = startDate || `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-01`;
  const end = endDate || now.toISOString().split('T')[0];

  // Previous period
  const diff = new Date(end) - new Date(start);
  const prevEnd = new Date(new Date(start) - 86400000).toISOString().split('T')[0];
  const prevStart = new Date(new Date(start) - diff - 86400000).toISOString().split('T')[0];

  const current = db.getSummary(start, end);
  const previous = db.getSummary(prevStart, prevEnd);
  const recent = db.getRecentTransactions(10);

  res.json({ current, previous, recent, period: { start, end } });
});

module.exports = router;
