import { useEffect, useState } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { useAuth } from '../App';
import { loadVault, deleteEntry, findReusedPasswords } from '../utils/storage';
import { checkStrength } from '../utils/generator';

const css = `
  .vault-layout { display: flex; min-height: 100vh; }
  .sidebar { width: 220px; background: #0d1117; border-right: 1px solid #21262d; padding: 20px 0; display: flex; flex-direction: column; position: fixed; top: 0; left: 0; height: 100vh; }
  .s-logo { padding: 0 20px 20px; border-bottom: 1px solid #21262d; }
  .s-brand { font-size: 16px; font-weight: 700; color: #fff; display: flex; align-items: center; gap: 8px; }
  .s-nav { flex: 1; padding: 16px 0; }
  .s-link { display: flex; align-items: center; gap: 10px; padding: 10px 20px; color: #8b949e; text-decoration: none; font-size: 13px; font-weight: 500; transition: all .15s; border-left: 2px solid transparent; }
  .s-link:hover { color: #e6edf3; background: #161b22; }
  .s-link.active { color: #58a6ff; border-left-color: #58a6ff; background: #161b22; }
  .s-footer { padding: 16px 20px; border-top: 1px solid #21262d; }
  .lock-btn2 { width: 100%; background: transparent; border: 1px solid #21262d; border-radius: 8px; padding: 8px; color: #8b949e; cursor: pointer; font-size: 13px; transition: all .2s; }
  .lock-btn2:hover { border-color: #ef4444; color: #ef4444; }

  .vault-main { flex: 1; margin-left: 220px; }
  .vault-header { padding: 20px 28px; border-bottom: 1px solid #21262d; display: flex; align-items: center; gap: 16px; background: #0d1117; position: sticky; top: 0; z-index: 50; }
  .search-wrap { flex: 1; position: relative; }
  .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); font-size: 14px; color: #8b949e; }
  .search-inp { width: 100%; background: #161b22; border: 1px solid #21262d; border-radius: 10px; padding: 9px 12px 9px 34px; color: #e6edf3; font-size: 14px; outline: none; transition: border-color .2s; }
  .search-inp:focus { border-color: #4f46e5; }
  .filter-sel { background: #161b22; border: 1px solid #21262d; border-radius: 10px; padding: 9px 12px; color: #e6edf3; font-size: 13px; outline: none; cursor: pointer; }
  .add-btn { background: #4f46e5; border: none; border-radius: 10px; padding: 9px 18px; color: #fff; font-size: 14px; font-weight: 600; cursor: pointer; white-space: nowrap; transition: background .2s; }
  .add-btn:hover { background: #4338ca; }

  .vault-body { padding: 24px 28px; }
  .reused-warn { background: rgba(245,158,11,.08); border: 1px solid rgba(245,158,11,.25); border-radius: 12px; padding: 12px 16px; margin-bottom: 20px; font-size: 13px; color: #fbbf24; display: flex; align-items: center; gap: 8px; }
  .tags-row { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 20px; }
  .tag-btn { background: #161b22; border: 1px solid #21262d; border-radius: 20px; padding: 5px 14px; color: #8b949e; font-size: 12px; cursor: pointer; transition: all .15s; }
  .tag-btn:hover, .tag-btn.active { background: #4f46e5; border-color: #4f46e5; color: #fff; }

  .cred-grid { display: flex; flex-direction: column; gap: 10px; }
  .cred-card { background: #0d1117; border: 1px solid #21262d; border-radius: 14px; padding: 16px 20px; display: grid; grid-template-columns: 44px 1fr auto; gap: 16px; align-items: center; transition: border-color .15s, transform .1s; cursor: default; }
  .cred-card:hover { border-color: #30363d; }
  .cred-card.reused { border-color: rgba(245,158,11,.3); }
  .cred-avatar { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 20px; background: #161b22; border: 1px solid #21262d; flex-shrink: 0; overflow: hidden; }
  .cred-avatar img { width: 100%; height: 100%; object-fit: cover; border-radius: 10px; }
  .cred-info { min-width: 0; }
  .cred-name { font-size: 15px; font-weight: 600; color: #e6edf3; margin-bottom: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .cred-user { font-size: 13px; color: #8b949e; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .cred-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .cred-tag { font-size: 11px; background: #161b22; color: #8b949e; border-radius: 4px; padding: 2px 6px; border: 1px solid #21262d; }
  .str-badge { font-size: 11px; font-weight: 600; border-radius: 4px; padding: 2px 6px; }
  .cred-actions { display: flex; gap: 8px; align-items: center; flex-shrink: 0; }
  .icon-btn { background: transparent; border: 1px solid #21262d; border-radius: 8px; width: 32px; height: 32px; color: #8b949e; cursor: pointer; font-size: 14px; display: flex; align-items: center; justify-content: center; transition: all .15s; }
  .icon-btn:hover { border-color: #4f46e5; color: #e6edf3; }
  .icon-btn.del:hover { border-color: #ef4444; color: #ef4444; }
  .copied-tip { font-size: 11px; color: #22c55e; }
  .empty-vault { text-align: center; padding: 80px 24px; }
  .empty-icon { font-size: 56px; margin-bottom: 16px; }
  .empty-title { font-size: 20px; font-weight: 700; color: #e6edf3; margin-bottom: 8px; }
  .empty-sub { font-size: 14px; color: #8b949e; margin-bottom: 24px; }
  .empty-btn { background: #4f46e5; border: none; border-radius: 12px; padding: 12px 28px; color: #fff; font-size: 15px; font-weight: 600; cursor: pointer; }
`;

function getFavicon(url) {
  try { const u = new URL(url.startsWith('http') ? url : 'https://' + url); return `https://www.google.com/s2/favicons?sz=64&domain=${u.hostname}`; }
  catch { return null; }
}

function StrBadge({ password }) {
  const s = checkStrength(password);
  return <span className="str-badge" style={{ color: s.color, background: s.color + '18' }}>{s.label}</span>;
}

export default function Vault() {
  const { masterPw, lock } = useAuth();
  const navigate = useNavigate();
  const [entries, setEntries] = useState([]);
  const [search, setSearch] = useState('');
  const [tag, setTag] = useState('');
  const [copied, setCopied] = useState({});
  const [shown, setShown] = useState({});
  const [reused, setReused] = useState([]);

  const load = async () => {
    const e = await loadVault(masterPw);
    setEntries(e);
    setReused(findReusedPasswords(e));
  };

  useEffect(() => { load(); }, []);

  const allTags = [...new Set(entries.flatMap(e => e.tags || []))];

  const filtered = entries.filter(e => {
    const q = search.toLowerCase();
    const matchQ = !q || e.service?.toLowerCase().includes(q) || e.username?.toLowerCase().includes(q) || e.url?.toLowerCase().includes(q) || e.notes?.toLowerCase().includes(q);
    const matchTag = !tag || (e.tags || []).includes(tag);
    return matchQ && matchTag;
  });

  const copy = async (id, text, field) => {
    await navigator.clipboard.writeText(text);
    setCopied(c => ({ ...c, [`${id}-${field}`]: true }));
    setTimeout(() => setCopied(c => ({ ...c, [`${id}-${field}`]: false })), 1500);
  };

  const handleDelete = async (id) => {
    if (!confirm('Bu credentialni o\'chirishni tasdiqlaysizmi?')) return;
    await deleteEntry(id, masterPw);
    load();
  };

  return (
    <>
      <style>{css}</style>
      <div className="vault-layout">
        <div className="sidebar">
          <div className="s-logo"><div className="s-brand">🔐 VaultTeam</div></div>
          <nav className="s-nav">
            <NavLink to="/" end className={({ isActive }) => 's-link' + (isActive ? ' active' : '')}>🗄️ Barcha parollar</NavLink>
            <NavLink to="/add" className={({ isActive }) => 's-link' + (isActive ? ' active' : '')}>➕ Yangi qo'shish</NavLink>
            <NavLink to="/settings" className={({ isActive }) => 's-link' + (isActive ? ' active' : '')}>⚙️ Sozlamalar</NavLink>
          </nav>
          <div className="s-footer">
            <button className="lock-btn2" onClick={lock}>🔒 Qulflash</button>
          </div>
        </div>

        <div className="vault-main">
          <div className="vault-header">
            <div className="search-wrap">
              <span className="search-icon">🔍</span>
              <input className="search-inp" placeholder="Xizmat, foydalanuvchi, URL bo'yicha qidirish..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button className="add-btn" onClick={() => navigate('/add')}>＋ Qo'shish</button>
          </div>

          <div className="vault-body">
            {reused.length > 0 && (
              <div className="reused-warn">
                ⚠️ <strong>{reused.length} ta credential</strong> takroran bir xil parol ishlatmoqda — bu xavfli!
              </div>
            )}

            {allTags.length > 0 && (
              <div className="tags-row">
                <button className={`tag-btn ${!tag ? 'active' : ''}`} onClick={() => setTag('')}>Hammasi</button>
                {allTags.map(t => (
                  <button key={t} className={`tag-btn ${tag === t ? 'active' : ''}`} onClick={() => setTag(t)}>{t}</button>
                ))}
              </div>
            )}

            {filtered.length === 0 ? (
              <div className="empty-vault">
                <div className="empty-icon">🗄️</div>
                <div className="empty-title">{entries.length === 0 ? 'Seyf bo\'sh' : 'Hech narsa topilmadi'}</div>
                <div className="empty-sub">{entries.length === 0 ? 'Birinchi parolingizni qo\'shing' : 'Qidiruv shartlarini o\'zgartiring'}</div>
                {entries.length === 0 && <button className="empty-btn" onClick={() => navigate('/add')}>＋ Birinchi parol qo'shish</button>}
              </div>
            ) : (
              <div className="cred-grid">
                {filtered.map(e => {
                  const fav = getFavicon(e.url || e.service);
                  const isReused = reused.includes(e.id);
                  return (
                    <div key={e.id} className={`cred-card ${isReused ? 'reused' : ''}`}>
                      <div className="cred-avatar">
                        {fav ? <img src={fav} alt="" onError={ev => ev.target.style.display='none'} /> : '🔑'}
                      </div>
                      <div className="cred-info">
                        <div className="cred-name">{e.service}</div>
                        <div className="cred-user">{e.username}</div>
                        <div className="cred-meta">
                          {(e.tags || []).map(t => <span key={t} className="cred-tag">{t}</span>)}
                          <StrBadge password={e.password} />
                          {isReused && <span style={{ fontSize: 11, color: '#f59e0b' }}>⚠️ Takror parol</span>}
                        </div>
                      </div>
                      <div className="cred-actions">
                        {copied[`${e.id}-user`]
                          ? <span className="copied-tip">✓ Nusxa</span>
                          : <button className="icon-btn" title="Foydalanuvchini nusxalash" onClick={() => copy(e.id, e.username, 'user')}>👤</button>}
                        {copied[`${e.id}-pass`]
                          ? <span className="copied-tip">✓ Nusxa</span>
                          : <button className="icon-btn" title="Parolni nusxalash" onClick={() => copy(e.id, e.password, 'pass')}>📋</button>}
                        <button className="icon-btn" title="Tahrirlash" onClick={() => navigate(`/edit/${e.id}`)}>✏️</button>
                        <button className="icon-btn del" title="O'chirish" onClick={() => handleDelete(e.id)}>🗑️</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
