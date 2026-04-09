import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import Home from './pages/Home';
import MeetingsList from './pages/MeetingsList';
import MeetingDetail from './pages/MeetingDetail';
import ActionItems from './pages/ActionItems';

const G = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0a0f1e; color: #e2e8f0; }
  ::-webkit-scrollbar { width: 5px; }
  ::-webkit-scrollbar-thumb { background: #1e3a5f; border-radius: 3px; }
  .layout { display: flex; min-height: 100vh; }
  .sidebar { width: 240px; background: #0d1422; border-right: 1px solid #1a2744; padding: 0; position: fixed; top: 0; left: 0; height: 100vh; display: flex; flex-direction: column; z-index: 100; }
  .s-logo { padding: 24px 20px; border-bottom: 1px solid #1a2744; }
  .s-brand { font-size: 17px; font-weight: 800; color: #fff; letter-spacing: -.3px; }
  .s-tag { font-size: 11px; color: #4a6fa5; margin-top: 2px; }
  .s-nav { flex: 1; padding: 12px 0; }
  .s-link { display: flex; align-items: center; gap: 11px; padding: 11px 20px; color: #8ba3c7; text-decoration: none; font-size: 13.5px; font-weight: 500; transition: all .15s; border-left: 3px solid transparent; }
  .s-link:hover { color: #e2e8f0; background: #111827; }
  .s-link.active { color: #60a5fa; background: #111827; border-left-color: #3b82f6; }
  .s-icon { font-size: 16px; }
  .s-footer { padding: 16px 20px; border-top: 1px solid #1a2744; }
  .s-dot { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #4a6fa5; }
  .dot-live { width: 7px; height: 7px; border-radius: 50%; background: #22c55e; animation: pulse 2s infinite; }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
  .main { flex: 1; margin-left: 240px; }
  .topbar { padding: 18px 32px; border-bottom: 1px solid #1a2744; background: rgba(10,15,30,.95); backdrop-filter: blur(10px); position: sticky; top: 0; z-index: 50; display: flex; align-items: center; justify-content: space-between; }
  .topbar-title { font-size: 19px; font-weight: 700; color: #fff; }
  .topbar-sub { font-size: 12px; color: #4a6fa5; margin-top: 2px; }
  .content { padding: 28px 32px; }
`;

const nav = [
  { path: '/', icon: '🏠', label: 'Bosh sahifa' },
  { path: '/meetings', icon: '📋', label: "Yig'ilishlar" },
  { path: '/actions', icon: '⚡', label: 'Vazifalar' },
];

function Sidebar() {
  return (
    <div className="sidebar">
      <div className="s-logo">
        <div className="s-brand">🎯 MeetingAI</div>
        <div className="s-tag">AI Yig'ilish Tahlilchisi</div>
      </div>
      <nav className="s-nav">
        {nav.map(n => (
          <NavLink key={n.path} to={n.path} end={n.path === '/'}
            className={({ isActive }) => 's-link' + (isActive ? ' active' : '')}>
            <span className="s-icon">{n.icon}</span>{n.label}
          </NavLink>
        ))}
      </nav>
      <div className="s-footer">
        <div className="s-dot"><div className="dot-live" />Telegram bot faol</div>
      </div>
    </div>
  );
}

function Topbar() {
  const today = new Date().toLocaleDateString('uz-UZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  return (
    <div className="topbar">
      <div>
        <div className="topbar-title">MeetingAI Dashboard</div>
        <div className="topbar-sub">{today}</div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <style>{G}</style>
      <div className="layout">
        <Sidebar />
        <div className="main">
          <Topbar />
          <div className="content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/meetings" element={<MeetingsList />} />
              <Route path="/meetings/:id" element={<MeetingDetail />} />
              <Route path="/actions" element={<ActionItems />} />
            </Routes>
          </div>
        </div>
      </div>
    </BrowserRouter>
  );
}
