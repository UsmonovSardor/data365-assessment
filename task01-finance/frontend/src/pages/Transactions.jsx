import { useEffect, useState, useCallback } from 'react';
import { api } from '../api/client';

const css = `
  .tx-page { }
  .filters { background: #13131f; border: 1px solid #1e1e30; border-radius: 16px; padding: 20px 24px; margin-bottom: 24px; display: flex; gap: 16px; flex-wrap: wrap; align-items: flex-end; }
  .filter-group { display: flex; flex-direction: column; gap: 6px; }
  .filter-label { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 1px; }
  .filter-input { background: #0f0f13; border: 1px solid #1e1e30; border-radius: 8px; padding: 8px 12px; color: #e2e8f0; font-size: 13px; outline: none; transition: border-color .2s; }
  .filter-input:focus { border-color: #4f46e5; }
  select.filter-input { cursor: pointer; }
  .filter-clear { background: transparent; border: 1px solid #1e1e30; border-radius: 8px; padding: 8px 16px; color: #94a3b8; font-size: 13px; cursor: pointer; transition: all .2s; }
  .filter-clear:hover { border-color: #4f46e5; color: #fff; }

  .tx-table { background: #13131f; border: 1px solid #1e1e30; border-radius: 16px; overflow: hidden; }
  .tx-head { display: grid; grid-template-columns: 120px 1fr 140px 120px 120px 100px; gap: 16px; padding: 14px 24px; border-bottom: 1px solid #1e1e30; }
  .tx-head span { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 1px; font-weight: 600; }
  .tx-row { display: grid; grid-template-columns: 120px 1fr 140px 120px 120px 100px; gap: 16px; padding: 16px 24px; border-bottom: 1px solid #0f0f13; align-items: center; transition: background .15s; }
  .tx-row:hover { background: #0f0f13; }
  .tx-row:last-child { border-bottom: none; }
  .tx-date-cell { font-size: 13px; color: #94a3b8; }
  .tx-type-badge { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 20px; }
  .badge-income { background: rgba(34,197,94,.15); color: #22c55e; }
  .badge-expense { background: rgba(239,68,68,.15); color: #ef4444; }
  .tx-cat-cell { font-size: 13px; color: #e2e8f0; }
  .tx-note-cell { font-size: 12px; color: #64748b; }
  .tx-amt-cell { font-size: 14px; font-weight: 700; }
  .amt-income { color: #22c55e; }
  .amt-expense { color: #ef4444; }
  .tx-actions { display: flex; gap: 8px; }
  .action-btn { background: transparent; border: 1px solid #1e1e30; border-radius: 6px; padding: 4px 10px; font-size: 12px; cursor: pointer; color: #94a3b8; transition: all .2s; }
  .action-btn:hover { border-color: #4f46e5; color: #fff; }
  .action-btn.delete:hover { border-color: #ef4444; color: #ef4444; }

  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.7); z-index: 200; display: flex; align-items: center; justify-content: center; }
  .modal { background: #13131f; border: 1px solid #1e1e30; border-radius: 20px; padding: 32px; width: 480px; }
  .modal-title { font-size: 18px; font-weight: 700; color: #fff; margin-bottom: 24px; }
  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }
  .form-group { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
  .form-label { font-size: 12px; color: #64748b; font-weight: 500; }
  .form-input { background: #0f0f13; border: 1px solid #1e1e30; border-radius: 10px; padding: 10px 14px; color: #e2e8f0; font-size: 14px; outline: none; transition: border-color .2s; width: 100%; }
  .form-input:focus { border-color: #4f46e5; }
  .modal-actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 24px; }
  .btn-cancel { background: transparent; border: 1px solid #1e1e30; border-radius: 10px; padding: 10px 20px; color: #94a3b8; cursor: pointer; font-size: 14px; }
  .btn-save { background: #4f46e5; border: none; border-radius: 10px; padding: 10px 24px; color: #fff; cursor: pointer; font-size: 14px; font-weight: 600; }
  .pagination { display: flex; gap: 8px; justify-content: flex-end; padding: 20px 24px; border-top: 1px solid #1e1e30; }
  .page-btn { background: transparent; border: 1px solid #1e1e30; border-radius: 8px; padding: 6px 14px; color: #94a3b8; cursor: pointer; font-size: 13px; transition: all .2s; }
  .page-btn:hover:not(:disabled) { border-color: #4f46e5; color: #fff; }
  .page-btn:disabled { opacity: .3; cursor: not-allowed; }
  .total-info { padding: 16px 24px; font-size: 13px; color: #64748b; border-top: 1px solid #1e1e30; }
  .source-bot { font-size: 11px; background: rgba(99,102,241,.15); color: #818cf8; border-radius: 4px; padding: 2px 6px; }
`;

function fmt(n) { return Number(n).toLocaleString('uz-UZ') + ' so\'m'; }

export default function Transactions() {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [cats, setCats] = useState([]);
  const [filters, setFilters] = useState({ type: '', category: '', startDate: '', endDate: '', search: '' });
  const [page, setPage] = useState(0);
  const [editTx, setEditTx] = useState(null);
  const LIMIT = 20;

  const load = useCallback(async () => {
    const params = { ...filters, limit: LIMIT, offset: page * LIMIT };
    Object.keys(params).forEach(k => !params[k] && delete params[k]);
    const r = await api.getTransactions(params);
    setRows(r.rows); setTotal(r.total);
  }, [filters, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { api.getCategories().then(setCats); }, []);

  const handleDelete = async (id) => {
    if (!confirm('O\'chirishni tasdiqlaysizmi?')) return;
    await api.deleteTransaction(id);
    load();
  };

  const handleSave = async () => {
    await api.updateTransaction(editTx.id, {
      amount: editTx.amount, type: editTx.type, category: editTx.category,
      date: editTx.date, note: editTx.note
    });
    setEditTx(null);
    load();
  };

  const setFilter = (k, v) => { setFilters(f => ({ ...f, [k]: v })); setPage(0); };

  const filteredCats = cats.filter(c => !filters.type || c.type === filters.type || c.type === 'both');

  return (
    <>
      <style>{css}</style>
      <div className="tx-page">
        <div className="filters">
          <div className="filter-group">
            <div className="filter-label">Boshlanish</div>
            <input type="date" className="filter-input" value={filters.startDate} onChange={e => setFilter('startDate', e.target.value)} />
          </div>
          <div className="filter-group">
            <div className="filter-label">Tugash</div>
            <input type="date" className="filter-input" value={filters.endDate} onChange={e => setFilter('endDate', e.target.value)} />
          </div>
          <div className="filter-group">
            <div className="filter-label">Tur</div>
            <select className="filter-input" value={filters.type} onChange={e => setFilter('type', e.target.value)}>
              <option value="">Hammasi</option>
              <option value="income">Daromad</option>
              <option value="expense">Xarajat</option>
            </select>
          </div>
          <div className="filter-group">
            <div className="filter-label">Kategoriya</div>
            <select className="filter-input" value={filters.category} onChange={e => setFilter('category', e.target.value)}>
              <option value="">Hammasi</option>
              {cats.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <div className="filter-label">Qidirish</div>
            <input type="text" className="filter-input" placeholder="Izoh yoki kategoriya..." value={filters.search} onChange={e => setFilter('search', e.target.value)} />
          </div>
          <button className="filter-clear" onClick={() => { setFilters({ type:'', category:'', startDate:'', endDate:'', search:'' }); setPage(0); }}>Tozalash</button>
        </div>

        <div className="tx-table">
          <div className="tx-head">
            <span>Sana</span><span>Kategoriya / Izoh</span><span>Tur</span><span>Manba</span><span>Miqdor</span><span>Amallar</span>
          </div>
          {rows.map(tx => (
            <div key={tx.id} className="tx-row">
              <div className="tx-date-cell">{new Date(tx.date).toLocaleDateString('ru-RU')}</div>
              <div>
                <div className="tx-cat-cell">{tx.category}</div>
                {tx.note && <div className="tx-note-cell">{tx.note}</div>}
              </div>
              <div><span className={`tx-type-badge ${tx.type === 'income' ? 'badge-income' : 'badge-expense'}`}>{tx.type === 'income' ? '💚 Daromad' : '🔴 Xarajat'}</span></div>
              <div>{tx.source === 'bot' ? <span className="source-bot">🤖 Bot</span> : <span style={{fontSize:11,color:'#64748b'}}>💻 Panel</span>}</div>
              <div className={`tx-amt-cell ${tx.type === 'income' ? 'amt-income' : 'amt-expense'}`}>
                {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
              </div>
              <div className="tx-actions">
                <button className="action-btn" onClick={() => setEditTx({ ...tx })}>✏️</button>
                <button className="action-btn delete" onClick={() => handleDelete(tx.id)}>🗑️</button>
              </div>
            </div>
          ))}
          {rows.length === 0 && (
            <div style={{ textAlign: 'center', padding: 48, color: '#64748b' }}>
              🔍 Tranzaksiyalar topilmadi
            </div>
          )}
          <div className="total-info">Jami: {total} ta tranzaksiya</div>
          {total > LIMIT && (
            <div className="pagination">
              <button className="page-btn" disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Oldingi</button>
              <span style={{ color: '#64748b', fontSize: 13, padding: '6px 8px' }}>{page + 1} / {Math.ceil(total / LIMIT)}</span>
              <button className="page-btn" disabled={(page + 1) * LIMIT >= total} onClick={() => setPage(p => p + 1)}>Keyingi →</button>
            </div>
          )}
        </div>
      </div>

      {editTx && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setEditTx(null)}>
          <div className="modal">
            <div className="modal-title">✏️ Tranzaksiyani tahrirlash</div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Miqdor (so'm)</label>
                <input type="number" className="form-input" value={editTx.amount} onChange={e => setEditTx(t => ({ ...t, amount: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Tur</label>
                <select className="form-input" value={editTx.type} onChange={e => setEditTx(t => ({ ...t, type: e.target.value }))}>
                  <option value="income">💚 Daromad</option>
                  <option value="expense">🔴 Xarajat</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Kategoriya</label>
                <select className="form-input" value={editTx.category} onChange={e => setEditTx(t => ({ ...t, category: e.target.value }))}>
                  {cats.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Sana</label>
                <input type="date" className="form-input" value={editTx.date} onChange={e => setEditTx(t => ({ ...t, date: e.target.value }))} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Izoh</label>
              <input type="text" className="form-input" value={editTx.note || ''} onChange={e => setEditTx(t => ({ ...t, note: e.target.value }))} placeholder="Ixtiyoriy izoh..." />
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setEditTx(null)}>Bekor qilish</button>
              <button className="btn-save" onClick={handleSave}>✅ Saqlash</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
