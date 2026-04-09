const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'finance.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL CHECK(type IN ('income','expense','both')),
    icon TEXT DEFAULT '📁',
    color TEXT DEFAULT '#6366f1',
    is_default INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('income','expense')),
    category TEXT NOT NULL,
    date TEXT NOT NULL DEFAULT (date('now')),
    note TEXT,
    source TEXT DEFAULT 'dashboard',
    telegram_user_id TEXT,
    telegram_message_id INTEGER,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

// Seed default categories
const defaultCategories = [
  { name: 'Sotuv', type: 'income', icon: '💰', color: '#22c55e' },
  { name: 'Xizmat', type: 'income', icon: '🛠️', color: '#10b981' },
  { name: 'Investitsiya', type: 'income', icon: '📈', color: '#06b6d4' },
  { name: 'Boshqa daromad', type: 'income', icon: '💵', color: '#84cc16' },
  { name: 'Logistika', type: 'expense', icon: '🚚', color: '#f59e0b' },
  { name: 'Ijara', type: 'expense', icon: '🏢', color: '#ef4444' },
  { name: 'Maosh', type: 'expense', icon: '👥', color: '#8b5cf6' },
  { name: 'Marketing', type: 'expense', icon: '📣', color: '#ec4899' },
  { name: 'Kommunal', type: 'expense', icon: '⚡', color: '#f97316' },
  { name: 'Xom ashyo', type: 'expense', icon: '📦', color: '#64748b' },
  { name: 'Soliq', type: 'expense', icon: '🏛️', color: '#dc2626' },
  { name: 'Boshqa xarajat', type: 'expense', icon: '💸', color: '#6b7280' },
];

const insertCategory = db.prepare(`
  INSERT OR IGNORE INTO categories (name, type, icon, color, is_default)
  VALUES (?, ?, ?, ?, 1)
`);

for (const cat of defaultCategories) {
  insertCategory.run(cat.name, cat.type, cat.icon, cat.color);
}

// Transactions
function saveTransaction({ amount, type, category, date, note, source = 'bot', telegramUserId, telegramMessageId }) {
  const stmt = db.prepare(`
    INSERT INTO transactions (amount, type, category, date, note, source, telegram_user_id, telegram_message_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(amount, type, category, date || new Date().toISOString().split('T')[0], note || null, source, telegramUserId || null, telegramMessageId || null);
  return getTransactionById(result.lastInsertRowid);
}

function getTransactionById(id) {
  return db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);
}

function updateTransaction(id, data) {
  const { amount, type, category, date, note } = data;
  db.prepare(`
    UPDATE transactions 
    SET amount=?, type=?, category=?, date=?, note=?, updated_at=datetime('now')
    WHERE id=?
  `).run(amount, type, category, date, note, id);
  return getTransactionById(id);
}

function deleteTransaction(id) {
  return db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
}

function getTransactions({ startDate, endDate, type, category, limit = 100, offset = 0, search } = {}) {
  let query = 'SELECT * FROM transactions WHERE 1=1';
  const params = [];

  if (startDate) { query += ' AND date >= ?'; params.push(startDate); }
  if (endDate) { query += ' AND date <= ?'; params.push(endDate); }
  if (type) { query += ' AND type = ?'; params.push(type); }
  if (category) { query += ' AND category = ?'; params.push(category); }
  if (search) { query += ' AND (note LIKE ? OR category LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }

  query += ' ORDER BY date DESC, created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const rows = db.prepare(query).all(...params);

  // Count
  let countQuery = 'SELECT COUNT(*) as total FROM transactions WHERE 1=1';
  const countParams = params.slice(0, -2);
  if (startDate) { countQuery += ' AND date >= ?'; }
  if (endDate) { countQuery += ' AND date <= ?'; }
  if (type) { countQuery += ' AND type = ?'; }
  if (category) { countQuery += ' AND category = ?'; }
  if (search) { countQuery += ' AND (note LIKE ? OR category LIKE ?)'; }

  const { total } = db.prepare(countQuery).get(...countParams);
  return { rows, total };
}

function getSummary(startDate, endDate) {
  const params = [];
  let where = 'WHERE 1=1';
  if (startDate) { where += ' AND date >= ?'; params.push(startDate); }
  if (endDate) { where += ' AND date <= ?'; params.push(endDate); }

  const income = db.prepare(`SELECT COALESCE(SUM(amount),0) as total FROM transactions ${where} AND type='income'`).get(...params).total;
  const expense = db.prepare(`SELECT COALESCE(SUM(amount),0) as total FROM transactions ${where} AND type='expense'`).get(...params).total;

  const byCategory = db.prepare(`
    SELECT category, type, SUM(amount) as total, COUNT(*) as count
    FROM transactions ${where}
    GROUP BY category, type
    ORDER BY total DESC
  `).all(...params);

  const dailyTrend = db.prepare(`
    SELECT date, type, SUM(amount) as total
    FROM transactions ${where}
    GROUP BY date, type
    ORDER BY date ASC
  `).all(...params);

  return { income, expense, net: income - expense, byCategory, dailyTrend };
}

function getRecentTransactions(limit = 10) {
  return db.prepare('SELECT * FROM transactions ORDER BY created_at DESC LIMIT ?').all(limit);
}

// Categories
function getCategories() {
  return db.prepare('SELECT * FROM categories ORDER BY type, name').all();
}

function createCategory({ name, type, icon = '📁', color = '#6366f1' }) {
  const stmt = db.prepare('INSERT INTO categories (name, type, icon, color) VALUES (?, ?, ?, ?)');
  const result = stmt.run(name, type, icon, color);
  return db.prepare('SELECT * FROM categories WHERE id = ?').get(result.lastInsertRowid);
}

function deleteCategory(id) {
  return db.prepare('DELETE FROM categories WHERE id = ? AND is_default = 0').run(id);
}

module.exports = {
  saveTransaction, getTransactionById, updateTransaction, deleteTransaction,
  getTransactions, getSummary, getRecentTransactions,
  getCategories, createCategory, deleteCategory,
};
