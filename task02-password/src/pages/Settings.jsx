import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { checkMasterPassword, changeMasterPassword, exportVault, loadVault } from '../utils/storage';

const css = `
  .settings-wrap { min-height: 100vh; display: flex; background: #080b12; }
  .settings-sidebar { width: 220px; background: #0d1117; border-right: 1px solid #21262d; padding: 20px; }
  .s-brand { font-size: 15px; font-weight: 700; color: #fff; margin-bottom: 20px; }
  .back-btn { background: transparent; border: 1px solid #21262d; border-radius: 8px; padding: 8px 14px; color: #8b949e; cursor: pointer; font-size: 13px; transition: all .2s; }
  .back-btn:hover { border-color: #4f46e5; color: #fff; }
  .settings-main { flex: 1; padding: 40px; max-width: 600px; }
  .settings-title { font-size: 24px; font-weight: 700; color: #e6edf3; margin-bottom: 32px; }
  .settings-section { background: #0d1117; border: 1px solid #21262d; border-radius: 16px; padding: 24px; margin-bottom: 20px; }
  .sec-head { font-size: 14px; font-weight: 600; color: #e6edf3; margin-bottom: 4px; }
  .sec-desc { font-size: 13px; color: #8b949e; margin-bottom: 20px; }
  .form-group { margin-bottom: 14px; }
  .form-label { display: block; font-size: 12px; color: #8b949e; margin-bottom: 5px; font-weight: 500; }
  .form-input { width: 100%; background: #161b22; border: 1px solid #21262d; border-radius: 10px; padding: 10px 14px; color: #e6edf3; font-size: 14px; outline: none; transition: border-color .2s; }
  .form-input:focus { border-color: #4f46e5; }
  .action-btn { background: #4f46e5; border: none; border-radius: 10px; padding: 10px 20px; color: #fff; font-size: 14px; font-weight: 600; cursor: pointer; transition: background .2s; }
  .action-btn:hover { background: #4338ca; }
  .action-btn:disabled { opacity: .5; cursor: not-allowed; }
  .export-btn { background: #161b22; border: 1px solid #21262d; border-radius: 10px; padding: 10px 20px; color: #8b949e; font-size: 14px; cursor: pointer; transition: all .2s; }
  .export-btn:hover { border-color: #22c55e; color: #22c55e; }
  .danger-btn { background: transparent; border: 1px solid #ef444430; border-radius: 10px; padding: 10px 20px; color: #ef4444; font-size: 14px; cursor: pointer; transition: all .2s; }
  .danger-btn:hover { background: rgba(239,68,68,.08); border-color: #ef4444; }
  .success-msg { color: #22c55e; font-size: 13px; margin-top: 10px; }
  .err-msg { color: #ef4444; font-size: 13px; margin-top: 10px; }
  .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 16px; }
  .stat-box { background: #161b22; border-radius: 10px; padding: 14px; text-align: center; }
  .stat-num { font-size: 24px; font-weight: 700; color: #e6edf3; }
  .stat-label { font-size: 11px; color: #8b949e; margin-top: 2px; }
`;

export default function Settings() {
  const { masterPw, lock } = useAuth();
  const navigate = useNavigate();
  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [newPw2, setNewPw2] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [stats, setStats] = useState(null);

  useState(() => {
    loadVault(masterPw).then(entries => {
      setStats({ total: entries.length, tags: [...new Set(entries.flatMap(e => e.tags||[]))].length });
    });
  });

  const handleChangePw = async () => {
    setMsg(''); setErr('');
    if (newPw.length < 8) { setErr('Yangi parol kamida 8 ta belgi bo\'lishi kerak.'); return; }
    if (newPw !== newPw2) { setErr('Yangi parollar mos kelmadi.'); return; }
    const ok = await checkMasterPassword(oldPw);
    if (!ok) { setErr('Joriy parol noto\'g\'ri.'); return; }
    await changeMasterPassword(oldPw, newPw);
    setMsg('✅ Parol muvaffaqiyatli o\'zgartirildi. Qayta kirish kerak.');
    setTimeout(() => lock(), 2000);
  };

  const handleExport = async () => {
    await exportVault(masterPw);
  };

  return (
    <>
      <style>{css}</style>
      <div className="settings-wrap">
        <div className="settings-sidebar">
          <div className="s-brand">🔐 VaultTeam</div>
          <button className="back-btn" onClick={() => navigate('/')}>← Seyfga qaytish</button>
        </div>
        <div className="settings-main">
          <div className="settings-title">⚙️ Sozlamalar</div>

          {stats && (
            <div className="settings-section">
              <div className="sec-head">Seyf statistikasi</div>
              <div className="sec-desc">Hozirgi seyf holati</div>
              <div className="stats-row">
                <div className="stat-box"><div className="stat-num">{stats.total}</div><div className="stat-label">Credential</div></div>
                <div className="stat-box"><div className="stat-num">{stats.tags}</div><div className="stat-label">Guruh</div></div>
                <div className="stat-box"><div className="stat-num">AES-256</div><div className="stat-label">Shifrlash</div></div>
              </div>
            </div>
          )}

          <div className="settings-section">
            <div className="sec-head">Master parolni o'zgartirish</div>
            <div className="sec-desc">Joriy parolni kiritib, yangi parol o'rnating</div>
            <div className="form-group">
              <label className="form-label">Joriy parol</label>
              <input className="form-input" type="password" value={oldPw} onChange={e => setOldPw(e.target.value)} placeholder="••••••••" />
            </div>
            <div className="form-group">
              <label className="form-label">Yangi parol</label>
              <input className="form-input" type="password" value={newPw} onChange={e => setNewPw(e.target.value)} placeholder="••••••••" />
            </div>
            <div className="form-group">
              <label className="form-label">Yangi parolni tasdiqlang</label>
              <input className="form-input" type="password" value={newPw2} onChange={e => setNewPw2(e.target.value)} placeholder="••••••••" />
            </div>
            {err && <div className="err-msg">{err}</div>}
            {msg && <div className="success-msg">{msg}</div>}
            <button className="action-btn" onClick={handleChangePw}>Parolni o'zgartirish</button>
          </div>

          <div className="settings-section">
            <div className="sec-head">Ma'lumotlarni eksport qilish</div>
            <div className="sec-desc">Barcha credentiallarni JSON formatida yuklab oling (zaxira nusxa)</div>
            <button className="export-btn" onClick={handleExport}>📥 JSON formatida eksport</button>
          </div>

          <div className="settings-section">
            <div className="sec-head" style={{ color: '#ef4444' }}>Seyfi qulflash</div>
            <div className="sec-desc">Sessiyani tugatib, qulf ekraniga qaytish</div>
            <button className="danger-btn" onClick={lock}>🔒 Hozir qulflash</button>
          </div>
        </div>
      </div>
    </>
  );
}
