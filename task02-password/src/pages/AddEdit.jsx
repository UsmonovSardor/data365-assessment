import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../App';
import { loadVault, addEntry, updateEntry } from '../utils/storage';
import { generatePassword, checkStrength } from '../utils/generator';

const css = `
  .ae-wrap { min-height: 100vh; background: #080b12; display: flex; }
  .ae-sidebar { width: 220px; background: #0d1117; border-right: 1px solid #21262d; padding: 20px; display: flex; flex-direction: column; }
  .ae-brand { font-size: 15px; font-weight: 700; color: #fff; margin-bottom: 20px; }
  .ae-back { background: transparent; border: 1px solid #21262d; border-radius: 8px; padding: 8px 14px; color: #8b949e; cursor: pointer; font-size: 13px; transition: all .2s; }
  .ae-back:hover { border-color: #4f46e5; color: #fff; }
  .ae-main { flex: 1; padding: 40px; max-width: 680px; }
  .ae-title { font-size: 24px; font-weight: 700; color: #e6edf3; margin-bottom: 32px; }
  .form-section { background: #0d1117; border: 1px solid #21262d; border-radius: 16px; padding: 24px; margin-bottom: 20px; }
  .sec-title { font-size: 12px; font-weight: 600; color: #8b949e; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 20px; }
  .form-group { margin-bottom: 16px; }
  .form-label { display: block; font-size: 12px; color: #8b949e; margin-bottom: 6px; font-weight: 500; }
  .form-input { width: 100%; background: #161b22; border: 1px solid #21262d; border-radius: 10px; padding: 10px 14px; color: #e6edf3; font-size: 14px; outline: none; transition: border-color .2s; }
  .form-input:focus { border-color: #4f46e5; }
  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .pw-row { display: flex; gap: 10px; align-items: flex-end; }
  .pw-row .form-group { flex: 1; margin-bottom: 0; }
  .pw-inp-wrap { position: relative; }
  .pw-inp { padding-right: 40px !important; font-family: monospace; }
  .show-btn { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: none; border: none; color: #8b949e; cursor: pointer; font-size: 16px; }
  .gen-btn { background: #161b22; border: 1px solid #21262d; border-radius: 10px; padding: 10px 16px; color: #8b949e; cursor: pointer; font-size: 13px; white-space: nowrap; transition: all .2s; }
  .gen-btn:hover { border-color: #4f46e5; color: #fff; }

  .str-row { display: flex; align-items: center; gap: 12px; margin-top: 8px; }
  .str-bar { flex: 1; height: 4px; background: #21262d; border-radius: 2px; overflow: hidden; }
  .str-fill { height: 100%; border-radius: 2px; transition: width .3s, background .3s; }
  .str-label { font-size: 12px; font-weight: 600; white-space: nowrap; }

  .gen-options { background: #161b22; border: 1px solid #21262d; border-radius: 10px; padding: 14px 16px; margin-top: 10px; display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
  .gen-opt { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #8b949e; cursor: pointer; }
  .gen-opt input { accent-color: #4f46e5; }
  .len-inp { width: 60px; background: #0d1117; border: 1px solid #21262d; border-radius: 6px; padding: 4px 8px; color: #e6edf3; font-size: 13px; text-align: center; outline: none; }

  .tags-input { display: flex; flex-wrap: wrap; gap: 6px; background: #161b22; border: 1px solid #21262d; border-radius: 10px; padding: 8px 10px; min-height: 42px; align-items: center; }
  .tag-pill { background: #21262d; color: #8b949e; border-radius: 4px; padding: 2px 8px; font-size: 12px; display: flex; align-items: center; gap: 4px; }
  .tag-pill button { background: none; border: none; color: #8b949e; cursor: pointer; font-size: 14px; line-height: 1; padding: 0; }
  .tag-inp { background: none; border: none; color: #e6edf3; font-size: 13px; outline: none; flex: 1; min-width: 80px; padding: 2px; }

  .ae-actions { display: flex; gap: 12px; margin-top: 24px; }
  .cancel-btn { flex: 1; background: transparent; border: 1px solid #21262d; border-radius: 12px; padding: 12px; color: #8b949e; cursor: pointer; font-size: 15px; transition: all .2s; }
  .cancel-btn:hover { border-color: #64748b; color: #fff; }
  .save-btn { flex: 2; background: #4f46e5; border: none; border-radius: 12px; padding: 12px; color: #fff; font-size: 15px; font-weight: 700; cursor: pointer; transition: background .2s; }
  .save-btn:hover { background: #4338ca; }
  .save-btn:disabled { opacity: .5; cursor: not-allowed; }
`;

export default function AddEdit() {
  const { masterPw } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();

  const [form, setForm] = useState({ service: '', url: '', username: '', password: '', notes: '', tags: [] });
  const [show, setShow] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [genOpts, setGenOpts] = useState({ length: 16, upper: true, numbers: true, symbols: true });

  useEffect(() => {
    if (id) {
      loadVault(masterPw).then(entries => {
        const e = entries.find(x => x.id === id);
        if (e) setForm({ service: e.service||'', url: e.url||'', username: e.username||'', password: e.password||'', notes: e.notes||'', tags: e.tags||[] });
      });
    }
  }, [id]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleGenerate = () => set('password', generatePassword(genOpts));

  const addTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      const t = tagInput.trim();
      if (!form.tags.includes(t)) set('tags', [...form.tags, t]);
      setTagInput('');
    }
  };

  const removeTag = (t) => set('tags', form.tags.filter(x => x !== t));

  const handleSave = async () => {
    if (!form.service || !form.password) return;
    if (id) await updateEntry(id, form, masterPw);
    else await addEntry(form, masterPw);
    navigate('/');
  };

  const str = checkStrength(form.password);

  return (
    <>
      <style>{css}</style>
      <div className="ae-wrap">
        <div className="ae-sidebar">
          <div className="ae-brand">🔐 VaultTeam</div>
          <button className="ae-back" onClick={() => navigate('/')}>← Seyfga qaytish</button>
        </div>
        <div className="ae-main">
          <div className="ae-title">{id ? '✏️ Credentialni tahrirlash' : '➕ Yangi credential qo\'shish'}</div>

          <div className="form-section">
            <div className="sec-title">Asosiy ma'lumotlar</div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Xizmat / Platform nomi *</label>
                <input className="form-input" placeholder="masalan: GitHub, AWS, Slack..." value={form.service} onChange={e => set('service', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">URL</label>
                <input className="form-input" placeholder="https://github.com" value={form.url} onChange={e => set('url', e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Foydalanuvchi nomi / Email</label>
              <input className="form-input" placeholder="user@company.com" value={form.username} onChange={e => set('username', e.target.value)} autoComplete="off" />
            </div>
          </div>

          <div className="form-section">
            <div className="sec-title">Parol</div>
            <div className="pw-row">
              <div className="form-group">
                <label className="form-label">Parol *</label>
                <div className="pw-inp-wrap">
                  <input className="form-input pw-inp" type={show ? 'text' : 'password'} placeholder="Parolni kiriting yoki genlang" value={form.password} onChange={e => set('password', e.target.value)} autoComplete="new-password" />
                  <button className="show-btn" onClick={() => setShow(!show)}>{show ? '🙈' : '👁️'}</button>
                </div>
              </div>
              <button className="gen-btn" onClick={handleGenerate}>🔀 Yaratish</button>
            </div>

            {form.password && (
              <div className="str-row">
                <div className="str-bar"><div className="str-fill" style={{ width: `${str.pct}%`, background: str.color }} /></div>
                <span className="str-label" style={{ color: str.color }}>{str.label}</span>
              </div>
            )}

            <div className="gen-options">
              <label className="gen-opt">
                <span style={{ color: '#e6edf3', fontSize: 13 }}>Uzunlik:</span>
                <input type="number" className="len-inp" min={8} max={64} value={genOpts.length} onChange={e => setGenOpts(o => ({...o, length: +e.target.value}))} />
              </label>
              <label className="gen-opt"><input type="checkbox" checked={genOpts.upper} onChange={e => setGenOpts(o => ({...o, upper: e.target.checked}))} /> Katta harf</label>
              <label className="gen-opt"><input type="checkbox" checked={genOpts.numbers} onChange={e => setGenOpts(o => ({...o, numbers: e.target.checked}))} /> Raqamlar</label>
              <label className="gen-opt"><input type="checkbox" checked={genOpts.symbols} onChange={e => setGenOpts(o => ({...o, symbols: e.target.checked}))} /> Belgilar</label>
            </div>
          </div>

          <div className="form-section">
            <div className="sec-title">Guruh va izoh</div>
            <div className="form-group">
              <label className="form-label">Teglar (bo'lim / loyiha)</label>
              <div className="tags-input">
                {form.tags.map(t => (
                  <div key={t} className="tag-pill">{t}<button onClick={() => removeTag(t)}>×</button></div>
                ))}
                <input className="tag-inp" placeholder="DevOps, Marketing..." value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={addTag} />
              </div>
              <div style={{ fontSize: 11, color: '#8b949e', marginTop: 4 }}>Enter bosib teg qo'shing</div>
            </div>
            <div className="form-group">
              <label className="form-label">Izoh</label>
              <textarea className="form-input" rows={3} placeholder="Qo'shimcha ma'lumot, 2FA, muhim eslatmalar..." value={form.notes} onChange={e => set('notes', e.target.value)} style={{ resize: 'vertical' }} />
            </div>
          </div>

          <div className="ae-actions">
            <button className="cancel-btn" onClick={() => navigate('/')}>Bekor qilish</button>
            <button className="save-btn" onClick={handleSave} disabled={!form.service || !form.password}>
              {id ? '✅ O\'zgarishlarni saqlash' : '🔐 Credentialni saqlash'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
