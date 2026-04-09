const router = require('express').Router();
const db = require('../db');

router.get('/', (req, res) => res.json(db.getCategories()));

router.post('/', (req, res) => {
  const { name, type, icon, color } = req.body;
  if (!name || !type) return res.status(400).json({ error: 'name and type required' });
  const cat = db.createCategory({ name, type, icon, color });
  res.status(201).json(cat);
});

router.delete('/:id', (req, res) => {
  const result = db.deleteCategory(+req.params.id);
  if (result.changes === 0) return res.status(400).json({ error: 'Cannot delete default category' });
  res.json({ success: true });
});

module.exports = router;
