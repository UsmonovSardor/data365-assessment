const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'meetings.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS meetings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    summary TEXT,
    decisions TEXT,
    topics TEXT,
    transcript TEXT,
    duration_seconds INTEGER,
    source TEXT DEFAULT 'bot',
    telegram_user_id TEXT,
    date TEXT DEFAULT (date('now')),
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS action_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    meeting_id INTEGER NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    assignee TEXT,
    status TEXT DEFAULT 'open' CHECK(status IN ('open','in_progress','done')),
    due_date TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );
`);

// Meetings
function saveMeeting({ title, summary, decisions, topics, transcript, durationSeconds, telegramUserId, source = 'bot', date }) {
  const stmt = db.prepare(`
    INSERT INTO meetings (title, summary, decisions, topics, transcript, duration_seconds, telegram_user_id, source, date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const r = stmt.run(
    title,
    summary,
    JSON.stringify(decisions || []),
    JSON.stringify(topics || []),
    transcript || null,
    durationSeconds || null,
    telegramUserId || null,
    source,
    date || new Date().toISOString().split('T')[0]
  );
  return getMeetingById(r.lastInsertRowid);
}

function getMeetingById(id) {
  const m = db.prepare('SELECT * FROM meetings WHERE id = ?').get(id);
  if (!m) return null;
  return parseMeeting(m);
}

function parseMeeting(m) {
  return {
    ...m,
    decisions: safeJson(m.decisions, []),
    topics: safeJson(m.topics, []),
    action_items: db.prepare('SELECT * FROM action_items WHERE meeting_id = ? ORDER BY created_at').all(m.id),
  };
}

function safeJson(str, fallback) {
  try { return JSON.parse(str); } catch { return fallback; }
}

function getMeetings({ search, startDate, endDate, limit = 20, offset = 0 } = {}) {
  let q = 'SELECT * FROM meetings WHERE 1=1';
  const p = [];
  if (search) { q += ' AND (title LIKE ? OR summary LIKE ? OR transcript LIKE ?)'; p.push(`%${search}%`, `%${search}%`, `%${search}%`); }
  if (startDate) { q += ' AND date >= ?'; p.push(startDate); }
  if (endDate) { q += ' AND date <= ?'; p.push(endDate); }
  q += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  p.push(limit, offset);

  const rows = db.prepare(q).all(...p).map(parseMeeting);

  let cq = 'SELECT COUNT(*) as total FROM meetings WHERE 1=1';
  const cp = p.slice(0, -2);
  if (search) { cq += ' AND (title LIKE ? OR summary LIKE ? OR transcript LIKE ?)'; }
  if (startDate) { cq += ' AND date >= ?'; }
  if (endDate) { cq += ' AND date <= ?'; }

  const { total } = db.prepare(cq).get(...cp);
  return { rows, total };
}

function updateMeeting(id, data) {
  const fields = ['title', 'summary', 'decisions', 'topics', 'transcript'];
  const updates = [];
  const vals = [];
  for (const f of fields) {
    if (data[f] !== undefined) {
      updates.push(`${f} = ?`);
      vals.push(Array.isArray(data[f]) ? JSON.stringify(data[f]) : data[f]);
    }
  }
  if (!updates.length) return getMeetingById(id);
  vals.push(id);
  db.prepare(`UPDATE meetings SET ${updates.join(', ')}, updated_at=datetime('now') WHERE id=?`).run(...vals);
  return getMeetingById(id);
}

function deleteMeeting(id) {
  return db.prepare('DELETE FROM meetings WHERE id = ?').run(id);
}

// Action Items
function saveActionItem({ meetingId, text, assignee, dueDate }) {
  const r = db.prepare('INSERT INTO action_items (meeting_id, text, assignee, due_date) VALUES (?, ?, ?, ?)').run(meetingId, text, assignee || null, dueDate || null);
  return db.prepare('SELECT * FROM action_items WHERE id = ?').get(r.lastInsertRowid);
}

function getActionItems({ status, assignee, limit = 100, offset = 0 } = {}) {
  let q = 'SELECT ai.*, m.title as meeting_title, m.date as meeting_date FROM action_items ai JOIN meetings m ON m.id = ai.meeting_id WHERE 1=1';
  const p = [];
  if (status) { q += ' AND ai.status = ?'; p.push(status); }
  if (assignee) { q += ' AND ai.assignee LIKE ?'; p.push(`%${assignee}%`); }
  q += ' ORDER BY ai.created_at DESC LIMIT ? OFFSET ?';
  p.push(limit, offset);
  return db.prepare(q).all(...p);
}

function updateActionItem(id, data) {
  const { status, assignee, due_date, text } = data;
  db.prepare(`UPDATE action_items SET status=COALESCE(?,status), assignee=COALESCE(?,assignee), due_date=COALESCE(?,due_date), text=COALESCE(?,text), updated_at=datetime('now') WHERE id=?`)
    .run(status || null, assignee || null, due_date || null, text || null, id);
  return db.prepare('SELECT * FROM action_items WHERE id = ?').get(id);
}

function getRecentMeetings(limit = 5) {
  return db.prepare('SELECT * FROM meetings ORDER BY created_at DESC LIMIT ?').all(limit).map(parseMeeting);
}

function getOpenActionItems(limit = 10) {
  return db.prepare(`
    SELECT ai.*, m.title as meeting_title FROM action_items ai
    JOIN meetings m ON m.id = ai.meeting_id
    WHERE ai.status != 'done'
    ORDER BY ai.created_at DESC LIMIT ?
  `).all(limit);
}

module.exports = {
  saveMeeting, getMeetingById, getMeetings, updateMeeting, deleteMeeting,
  saveActionItem, getActionItems, updateActionItem,
  getRecentMeetings, getOpenActionItems,
};
