import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { useState } from 'react';
import Overview from './pages/Overview';
import Transactions from './pages/Transactions';
import Analytics from './pages/Analytics';
import Categories from './pages/Categories';
import QuickAdd from './components/QuickAdd';

const nav = [
  { path: '/', icon: '📊', label: 'Ko\'rinish' },
  { path: '/transactions', icon: '💳', label: 'Tranzaksiyalar' },
  { path: '/analytics', icon: '📈', label: 'Tahlil' },
  { path: '/categories', icon: '🗂️', label: 'Kategoriyalar' },
];

const css = `
  .app { display: flex; min-height: 100vh; }
  .sidebar { width: 240px; background: #13131f; border-right: 1px solid #1e1e30; display: flex; flex-direction: column; padding: 24px 0; position: fixed; top: 0; left: 0; height: 100vh; z-index: 100; }
  .logo { padding: 0 24px 24px; border-bottom: 1px solid #1e1e30; }
  .logo h1 { font-size: 18px; font-weight: 700; color: #fff; }
  .logo span { font-size: 12px; color: #64748b; }
  .nav { flex: 1; padding: 16px 0; }
  .nav-link { display: flex; align-items: center; gap: 12px; padding: 12px 24px; color: #94a3b8; text-decoration: none; font-size: 14px; font-weight: 500; transition: all .2s; border-left: 3px solid transparent; }
  .nav-link:hover { color: #fff; background: #1a1a2e; }
  .nav-link.active { color: #818cf8; background: #1a1a2e; border-left-color: #818cf8; }
  .nav-icon { font-size: 18px; }
  .sidebar-footer { padding: 16px 24px; border-top: 1px solid #1e1e30; }
  .tg-badge { display: flex; align-items: center; gap: 8px; color: #64748b; font-size: 12px; }
  .tg-dot { width: 8px; height: 8px; border-radius: 50%; background: #22c55e; animation: pulse 2s infinite; }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
  .main { flex: 1; margin-left: 240px; }
  .header { position: sticky; top: 0; background: rgba(15,15,19,.95); backdrop-filter: blur(10px); border-bottom: 1px solid #1e1e30; padding: 16px 32px; display: flex; justify-content: space-between; align-items: center; z-index: 50; }
  .header-title { font-size: 20px; font-weight: 700; color: #fff; }
  .header-sub { font-size: 13px; color: #64748b; }
  .quick-add-btn { background: #4f46e5; color: #fff; border: none; border-radius: 10px; padding: 10px 20px; font-size: 14px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 8px; transition: background .2s; }
  .quick-add-btn:hover { background: #4338ca; }
  .content { padding: 32px; }
`;

function Sidebar() {
  return (
    <div className="sidebar">
      <div className="logo">
        <h1>💹 FinanceBot</h1>
        <span>Biznes Moliya Boshqaruvi</span>
      </div>
      <nav className="nav">
        {nav.map(n => (
          <NavLink key={n.path} to={n.path} end={n.path==='/'} className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
            <span className="nav-icon">{n.icon}</span>
            {n.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="tg-badge">
          <div className="tg-dot"></div>
          Telegram bot faol
        </div>
      </div>
    </div>
  );
}

function Header({ onQuickAdd }) {
  const loc = useLocation();
  const current = nav.find(n => n.path === loc.pathname) || nav[0];
  const today = new Date().toLocaleDateString('uz-UZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="header">
      <div>
        <div className="header-title">{current.icon} {current.label}</div>
        <div className="header-sub">{today}</div>
      </div>
      <button className="quick-add-btn" onClick={onQuickAdd}>
        ＋ Tezkor qo'shish
      </button>
    </div>
  );
}

export default function App() {
  const [quickAdd, setQuickAdd] = useState(false);

  return (
    <BrowserRouter>
      <style>{css}</style>
      <div className="app">
        <Sidebar />
        <div className="main">
          <Header onQuickAdd={() => setQuickAdd(true)} />
          <div className="content">
            <Routes>
              <Route path="/" element={<Overview />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/categories" element={<Categories />} />
            </Routes>
          </div>
        </div>
        {quickAdd && <QuickAdd onClose={() => setQuickAdd(false)} />}
      </div>
    </BrowserRouter>
  );
}
