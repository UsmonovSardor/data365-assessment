import { useEffect, useState } from 'react';
import { api } from '../api/client';

const css = `
  .cat-page {}
  .cat-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
  .cat-header h2 { font-size: 16px; color: #94a3b8; }
  .btn-add { background: #4f46e5; border: none; border-radius: 10px; padding: 10px 20px; color: #fff; font-size: 14px; font-weight: 600; cursor: pointer; }
  .btn-add:hover { background: #4338ca; }
  .cat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
  .cat-section { background: #13131f; border: 1px solid #1e1e30; border-radius: 16px; padding: 24px; }
  .cat-section-title { font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 20px; }
  .income-title { color: #22c55e; }
  .expense-title { color: #ef4444; }
  .cat-list { display: flex; flex-direction: column; gap: 10px; }
  .cat-item { display: flex; align-items: center; gap: 14px; padding: 12px 16px; background: #0f0f13; border-radius: 12px; border: 1px solid #1e1e30; }
  .cat-icon-box { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 20px; }
  .cat-name { flex: 1; font-size: 14px; font-weight: 500; color: #e2e8f0; }
  .cat-default { font-size: 11px; color: #64748b; background: #1e1e30; border-radius: 4px; padding: 2px 6px; }
  .cat-delete { background: transparent; border: 1px solid #1e1e30; border-radius: 6px; padding: 4px 10px; color: #64748b; cursor: pointer; font-size: 12px; transition: all .2s; }
  .cat-delete:hover { border-color: #ef4444; color: #ef4444; }

  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.7); z-index: 200; display: flex; align-items: center; justify-content: center; }
  .modal { background: #13131f; border: 1px solid #1e1e30; border-radius: 20px; padding: 32px; width: 440px; }
  .modal-title { font-size: 18px; font-weight: 700; color: #fff; margin-bottom: 24px; }
  .form-group { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
  .form-label { font-size: 12px; color: #64748b; font-weight: 500; }
  .form-input { background: #0f0f13; border: 1px solid #1e1e30; border-radius: 10px; padding: 10px 14px; color: #e2e8f0; font-size: 14px; outline: none; width: 100%; transition: border-color .2s; }
  .form-input:focus { border-color: #4f46e5; }
  .icon-picker { display: grid; grid-template-columns: repeat(8, 1fr); gap: 8px; margin-top: 4px; }
  .icon-opt { background: #0f0f13; border: 2px solid transparent; border-radius: 8px; padding: 8px; font-size: 20px; cursor: pointer; text-align: center; transition: border-color .2s; }
  .icon-opt.selected { border-color: #4f46e5; background: #1a1a2e; }
  .modal-actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 24px; }
  .btn-cancel { background: transparent; border: 1px solid #1e1e30; border-radius: 10px; padding: 10px 20px; color: #94a3b8; cursor: pointer; font-size: 14px; }
  .btn-save { background: #4f46e5; border: none; border-radius: 10px; padding: 10px 24px; color: #fff; cursor: pointer; font-size: 14px; font-weight: 600; }
`;

const ICONS = ['💰','📈','🛠️','💵','🚚','🏢','👥','📣','⚡','📦','🏛️','💸','🏪','🎯','📱','💡','🔧','🌐','📋','💎'];
const COLORS = ['#22c55e','#ef4444','#4f46e5','#f59e0b','#06b6d4','#ec4899','#8b5cf6','#f97316','#10b981','#84cc16'];

export default function Categories() {
  const [cats, setCats] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'expense', icon: '📁', color: '#4f46e5' });

  const load = () => api.getCategories().then(setCats);
  useEffect(() => { load(); }, []);

  const income = cats.filter(c => c.type === 'income');
  const expense = cats.filter(c => c.type === 'expense');

  const handleSave = async () => {
    if (!form.name.trim()) return;
    await api.addCategory(form);
    setShowModal(false);
    setForm({ name: '', type: 'expense', icon: '📁', color: '#4f46e5' });
    load();
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteCategory(id);
      load();
    } catch {
      alert('Standart kategoriyani o\'chirib bo\'lmaydi.');
    }
  };

  const CatSection = ({ title, items, cls }) => (
    <div className="cat-section">
      <div className={`cat-section-title ${cls}`}>{title}</div>
      <div className="cat-list">
        {items.map(c => (
          <div key={c.id} className="cat-item">
            <div className="cat-icon-box" style={{ background: c.color + '25' }}>{c.icon}</div>
            <div className="cat-name">{c.name}</div>
            {c.is_default ? <span className="cat-default">Standart</span> : (
              <button className="cat-delete" onClick={() => handleDelete(c.id)}>🗑️</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <style>{css}</style>
      <div className="cat-page">
        <div className="cat-header">
          <h2>Jami {cats.length} ta kategoriya</h2>
          <button className="btn-add" onClick={() => setShowModal(true)}>＋ Yangi kategoriya</button>
        </div>
        <div className="cat-grid">
          <CatSection title="💚 Daromad kategoriyalari" items={income} cls="income-title" />
          <CatSection title="🔴 Xarajat kategoriyalari" items={expense} cls="expense-title" />
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-title">🗂️ Yangi kategoriya</div>
            <div className="form-group">
              <label className="form-label">Nomi</label>
              <input className="form-input" placeholder="Masalan: Reklama" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} />
            </div>
            <div className="form-group">
              <label className="form-label">Turi</label>
              <select className="form-input" value={form.type} onChange={e => setForm(f => ({...f, type: e.target.value}))}>
                <option value="income">💚 Daromad</option>
                <option value="expense">🔴 Xarajat</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Icon tanlang</label>
              <div className="icon-picker">
                {ICONS.map(ic => (
                  <div key={ic} className={`icon-opt ${form.icon === ic ? 'selected' : ''}`} onClick={() => setForm(f => ({...f, icon: ic}))}>{ic}</div>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Rang</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                {COLORS.map(col => (
                  <div key={col} onClick={() => setForm(f => ({...f, color: col}))}
                    style={{ width: 28, height: 28, borderRadius: 6, background: col, cursor: 'pointer', border: form.color === col ? '3px solid #fff' : '3px solid transparent', transition: 'border .15s' }} />
                ))}
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowModal(false)}>Bekor</button>
              <button className="btn-save" onClick={handleSave}>✅ Saqlash</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
