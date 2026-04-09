const router = require('express').Router();
const db = require('../db');

router.get('/', (req, res) => {
  const { status, assignee, limit = 100, offset = 0 } = req.query;
  res.json(db.getActionItems({ status, assignee, limit: +limit, offset: +offset }));
});

router.patch('/:id', (req, res) => {
  const item = db.updateActionItem(+req.params.id, req.body);
  res.json(item);
});

module.exports = router;
