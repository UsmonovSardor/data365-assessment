import { useState } from 'react';
import { useAuth } from '../App';
import { checkMasterPassword, setupMasterPassword } from '../utils/storage';

const css = `
  .lock-wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #080b12; position: relative; overflow: hidden; }
  .lock-bg { position: absolute; inset: 0; background: radial-gradient(ellipse 80% 60% at 50% 0%, rgba(79,70,229,.12) 0%, transparent 60%); pointer-events: none; }
  .lock-grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.02) 1px, transparent 1px); background-size: 40px 40px; pointer-events: none; }
  .lock-card { position: relative; z-index: 10; width: 400px; }
  .lock-logo { text-align: center; margin-bottom: 40px; }
  .lock-icon { font-size: 52px; margin-bottom: 12px; animation: float 3s ease-in-out infinite; }
  @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
  .lock-brand { font-size: 26px; font-weight: 800; color: #fff; letter-spacing: -0.5px; }
  .lock-tagline { font-size: 13px; color: #475569; margin-top: 4px; }
  .lock-box { background: rgba(13,17,23,.9); border: 1px solid #1e2d3d; border-radius: 24px; padding: 36px; backdrop-filter: blur(20px); }
  .lock-title { font-size: 17px; font-weight: 600; color: #94a3b8; text-align: center; margin-bottom: 28px; }
  .pw-wrap { position: relative; margin-bottom: 16px; }
  .pw-input { width: 100%; background: #0d1117; border: 1px solid #21262d; border-radius: 12px; padding: 14px 48px 14px 16px; color: #fff; font-size: 16px; outline: none; letter-spacing: 2px; transition: border-color .2s; }
  .pw-input:focus { border-color: #4f46e5; box-shadow: 0 0 0 3px rgba(79,70,229,.1); }
  .pw-toggle { position: absolute; right: 14px; top: 50%; transform: translateY(-50%); background: none; border: none; color: #64748b; cursor: pointer; font-size: 18px; padding: 4px; }
  .lock-btn { width: 100%; background: linear-gradient(135deg, #4f46e5, #7c3aed); border: none; border-radius: 12px; padding: 14px; color: #fff; font-size: 16px; font-weight: 700; cursor: pointer; transition: opacity .2s, transform .1s; letter-spacing: .5px; }
  .lock-btn:hover { opacity: .9; }
  .lock-btn:active { transform: scale(.98); }
  .lock-btn:disabled { opacity: .5; cursor: not-allowed; }
  .lock-err { color: #ef4444; font-size: 13px; text-align: center; margin-top: 12px; padding: 10px; background: rgba(239,68,68,.08); border-radius: 8px; }
  .lock-sub { font-size: 12px; color: #475569; text-align: center; margin-top: 20px; }
  .setup-note { background: rgba(79,70,229,.08); border: 1px solid rgba(79,70,229,.2); border-radius: 12px; padding: 12px 16px; margin-bottom: 20px; font-size: 13px; color: #94a3b8; line-height: 1.5; }
  .setup-note strong { color: #818cf8; }
  .pw-strength { margin-bottom: 16px; }
  .pw-str-bar { height: 3px; background: #1e2d3d; border-radius: 2px; overflow: hidden; margin-top: 8px; }
  .pw-str-fill { height: 100%; border-radius: 2px; transition: width .3s, background .3s; }
  .pw-str-label { font-size: 11px; margin-top: 4px; }
`;

export default function LockScreen() {
  const { unlock, onSetup, setup } = useAuth();
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUnlock = async () => {
    if (!pw) return;
    setLoading(true); setErr('');
    try {
      const ok = await checkMasterPassword(pw);
      if (ok) unlock(pw);
      else { setErr('❌ Noto\'g\'ri parol. Qaytadan urinib ko\'ring.'); setPw(''); }
    } catch { setErr('Xato yuz berdi.'); }
    setLoading(false);
  };

  const handleSetup = async () => {
    if (pw.length < 8) { setErr('Parol kamida 8 ta belgi bo\'lishi kerak.'); return; }
    if (pw !== pw2) { setErr('Parollar mos kelmadi.'); return; }
    setLoading(true);
    try {
      await setupMasterPassword(pw);
      onSetup();
      unlock(pw);
    } catch (e) { setErr('Xato: ' + e.message); }
    setLoading(false);
  };

  return (
    <>
      <style>{css}</style>
      <div className="lock-wrap">
        <div className="lock-bg"></div>
        <div className="lock-grid"></div>
        <div className="lock-card">
          <div className="lock-logo">
            <div className="lock-icon">🔐</div>
            <div className="lock-brand">VaultTeam</div>
            <div className="lock-tagline">Korporativ parol seyfingiz</div>
          </div>
          <div className="lock-box">
            {!setup ? (
              <>
                <div className="lock-title">Yangi seyf yaratish</div>
                <div className="setup-note">
                  <strong>Birinchi marta kirish.</strong> Master-parolni yaxshilab eslab qoling — uni tiklash imkoni bo'lmaydi. Barcha ma'lumotlar shu parol bilan shifrlangan saqlanadi.
                </div>
                <div className="pw-wrap">
                  <input className="pw-input" type={show ? 'text' : 'password'} placeholder="Master parol (min. 8 belgi)"
                    value={pw} onChange={e => { setPw(e.target.value); setErr(''); }}
                    onKeyDown={e => e.key === 'Enter' && handleSetup()} />
                  <button className="pw-toggle" onClick={() => setShow(!show)}>{show ? '🙈' : '👁️'}</button>
                </div>
                <div className="pw-wrap">
                  <input className="pw-input" type={show ? 'text' : 'password'} placeholder="Tasdiqlash"
                    value={pw2} onChange={e => { setPw2(e.target.value); setErr(''); }}
                    onKeyDown={e => e.key === 'Enter' && handleSetup()} />
                </div>
                {err && <div className="lock-err">{err}</div>}
                <button className="lock-btn" onClick={handleSetup} disabled={loading}>
                  {loading ? '⏳ Yaratilmoqda...' : '🔒 Seyfni yaratish'}
                </button>
              </>
            ) : (
              <>
                <div className="lock-title">Master parolni kiriting</div>
                <div className="pw-wrap">
                  <input className="pw-input" type={show ? 'text' : 'password'} placeholder="••••••••••••"
                    value={pw} onChange={e => { setPw(e.target.value); setErr(''); }}
                    onKeyDown={e => e.key === 'Enter' && handleUnlock()} autoFocus />
                  <button className="pw-toggle" onClick={() => setShow(!show)}>{show ? '🙈' : '👁️'}</button>
                </div>
                {err && <div className="lock-err">{err}</div>}
                <button className="lock-btn" onClick={handleUnlock} disabled={loading || !pw}>
                  {loading ? '⏳ Tekshirilmoqda...' : '🔓 Kirish'}
                </button>
                <div className="lock-sub">Seyf 15 daqiqa harakatsizlikdan so'ng avtomatik qulflanadi</div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
