const router = require('express').Router();
const db = require('../db');

router.get('/', (req, res) => {
  const { search, startDate, endDate, limit = 20, offset = 0 } = req.query;
  res.json(db.getMeetings({ search, startDate, endDate, limit: +limit, offset: +offset }));
});

router.get('/recent', (req, res) => res.json(db.getRecentMeetings(5)));
router.get('/open-actions', (req, res) => res.json(db.getOpenActionItems(10)));

router.get('/:id', (req, res) => {
  const m = db.getMeetingById(+req.params.id);
  if (!m) return res.status(404).json({ error: 'Not found' });
  res.json(m);
});

router.put('/:id', (req, res) => {
  const m = db.updateMeeting(+req.params.id, req.body);
  res.json(m);
});

router.delete('/:id', (req, res) => {
  db.deleteMeeting(+req.params.id);
  res.json({ success: true });
});

router.post('/:id/action-items', (req, res) => {
  const { text, assignee, dueDate } = req.body;
  const item = db.saveActionItem({ meetingId: +req.params.id, text, assignee, dueDate });
  res.status(201).json(item);
});

module.exports = router;
