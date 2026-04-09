import { useEffect, useState } from 'react';
import { api } from '../api/client';

const css = `
  .qa-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.75); z-index: 300; display: flex; align-items: center; justify-content: center; animation: fadeIn .15s; }
  @keyframes fadeIn { from{opacity:0} to{opacity:1} }
  .qa-modal { background: #13131f; border: 1px solid #1e1e30; border-radius: 24px; padding: 36px; width: 520px; animation: slideUp .2s; }
  @keyframes slideUp { from{transform:translateY(20px);opacity:0} to{transform:none;opacity:1} }
  .qa-title { font-size: 20px; font-weight: 700; color: #fff; margin-bottom: 8px; }
  .qa-sub { font-size: 13px; color: #64748b; margin-bottom: 28px; }
  .type-tabs { display: flex; gap: 12px; margin-bottom: 24px; }
  .type-tab { flex: 1; padding: 12px; border-radius: 12px; border: 2px solid #1e1e30; cursor: pointer; font-size: 15px; font-weight: 600; text-align: center; transition: all .2s; background: #0f0f13; color: #64748b; }
  .type-tab.income.active { border-color: #22c55e; background: rgba(34,197,94,.1); color: #22c55e; }
  .type-tab.expense.active { border-color: #ef4444; background: rgba(239,68,68,.1); color: #ef4444; }
  .type-tab:hover { border-color: #4f46e5; }
  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .form-group { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
  .form-label { font-size: 12px; color: #64748b; font-weight: 500; text-transform: uppercase; letter-spacing: .5px; }
  .form-input { background: #0f0f13; border: 1px solid #1e1e30; border-radius: 12px; padding: 12px 16px; color: #e2e8f0; font-size: 14px; outline: none; width: 100%; transition: border-color .2s; }
  .form-input:focus { border-color: #4f46e5; }
  select.form-input { cursor: pointer; }
  .qa-actions { display: flex; gap: 12px; margin-top: 8px; }
  .qa-cancel { flex: 1; background: transparent; border: 1px solid #1e1e30; border-radius: 12px; padding: 12px; color: #94a3b8; cursor: pointer; font-size: 15px; transition: all .2s; }
  .qa-cancel:hover { border-color: #64748b; color: #fff; }
  .qa-submit { flex: 2; border: none; border-radius: 12px; padding: 12px; color: #fff; cursor: pointer; font-size: 15px; font-weight: 700; transition: background .2s; }
  .qa-submit.income { background: #16a34a; }
  .qa-submit.income:hover { background: #15803d; }
  .qa-submit.expense { background: #dc2626; }
  .qa-submit.expense:hover { background: #b91c1c; }
  .success-msg { text-align: center; padding: 32px; }
  .success-icon { font-size: 48px; margin-bottom: 12px; }
  .success-text { font-size: 18px; font-weight: 700; color: #22c55e; }
`;

export default function QuickAdd({ onClose }) {
  const [type, setType] = useState('expense');
  const [form, setForm] = useState({ amount: '', category: '', date: new Date().toISOString().split('T')[0], note: '' });
  const [cats, setCats] = useState([]);
  const [success, setSuccess] = useState(false);

  useEffect(() => { api.getCategories().then(setCats); }, []);

  const filteredCats = cats.filter(c => c.type === type || c.type === 'both');

  const handleSubmit = async () => {
    if (!form.amount || !form.category) return;
    await api.addTransaction({ ...form, type, amount: +form.amount });
    setSuccess(true);
    setTimeout(onClose, 1200);
  };

  return (
    <>
      <style>{css}</style>
      <div className="qa-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
        <div className="qa-modal">
          {success ? (
            <div className="success-msg">
              <div className="success-icon">✅</div>
              <div className="success-text">Saqlandi!</div>
            </div>
          ) : (
            <>
              <div className="qa-title">⚡ Tezkor qo'shish</div>
              <div className="qa-sub">Telegram bot ishlatmasdan ham tranzaksiya kiriting</div>
              <div className="type-tabs">
                <div className={`type-tab income ${type==='income'?'active':''}`} onClick={() => setType('income')}>💚 Daromad</div>
                <div className={`type-tab expense ${type==='expense'?'active':''}`} onClick={() => setType('expense')}>🔴 Xarajat</div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Miqdor (so'm)</label>
                  <input type="number" className="form-input" placeholder="0" value={form.amount} onChange={e => setForm(f => ({...f, amount: e.target.value}))} autoFocus />
                </div>
                <div className="form-group">
                  <label className="form-label">Kategoriya</label>
                  <select className="form-input" value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))}>
                    <option value="">Tanlang...</option>
                    {filteredCats.map(c => <option key={c.id} value={c.name}>{c.icon} {c.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Sana</label>
                  <input type="date" className="form-input" value={form.date} onChange={e => setForm(f => ({...f, date: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Izoh (ixtiyoriy)</label>
                  <input type="text" className="form-input" placeholder="Qo'shimcha ma'lumot..." value={form.note} onChange={e => setForm(f => ({...f, note: e.target.value}))} />
                </div>
              </div>
              <div className="qa-actions">
                <button className="qa-cancel" onClick={onClose}>Bekor</button>
                <button className={`qa-submit ${type}`} onClick={handleSubmit}>
                  {type === 'income' ? '💚 Daromad qo\'shish' : '🔴 Xarajat qo\'shish'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
