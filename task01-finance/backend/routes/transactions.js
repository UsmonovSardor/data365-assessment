const router = require('express').Router();
const db = require('../db');

router.get('/', (req, res) => {
  const { startDate, endDate, type, category, search, limit = 50, offset = 0 } = req.query;
  const result = db.getTransactions({ startDate, endDate, type, category, search, limit: +limit, offset: +offset });
  res.json(result);
});

router.post('/', (req, res) => {
  const { amount, type, category, date, note } = req.body;
  if (!amount || !type || !category) return res.status(400).json({ error: 'amount, type, category required' });
  const tx = db.saveTransaction({ amount: +amount, type, category, date, note, source: 'dashboard' });
  res.status(201).json(tx);
});

router.put('/:id', (req, res) => {
  const { amount, type, category, date, note } = req.body;
  const tx = db.updateTransaction(+req.params.id, { amount: +amount, type, category, date, note });
  res.json(tx);
});

router.delete('/:id', (req, res) => {
  db.deleteTransaction(+req.params.id);
  res.json({ success: true });
});

module.exports = router;
