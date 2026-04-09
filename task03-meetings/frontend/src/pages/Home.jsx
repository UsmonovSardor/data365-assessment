import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';

const css = `
  .home {}
  .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 28px; }
  .stat-card { background: #0d1422; border: 1px solid #1a2744; border-radius: 16px; padding: 20px 24px; }
  .stat-card::before { content:''; display:block; height:3px; border-radius:2px; margin-bottom:16px; }
  .stat-blue::before { background: linear-gradient(90deg,#3b82f6,#60a5fa); }
  .stat-orange::before { background: linear-gradient(90deg,#f59e0b,#fbbf24); }
  .stat-green::before { background: linear-gradient(90deg,#10b981,#34d399); }
  .stat-num { font-size: 32px; font-weight: 800; color: #fff; }
  .stat-label { font-size: 12px; color: #4a6fa5; margin-top: 4px; text-transform: uppercase; letter-spacing: 1px; }

  .home-grid { display: grid; grid-template-columns: 1fr 380px; gap: 20px; }
  .card { background: #0d1422; border: 1px solid #1a2744; border-radius: 16px; padding: 22px 24px; }
  .card-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
  .card-title { font-size: 13px; font-weight: 600; color: #60a5fa; text-transform: uppercase; letter-spacing: 1px; }
  .view-all { font-size: 12px; color: #4a6fa5; text-decoration: none; cursor: pointer; background: none; border: none; }
  .view-all:hover { color: #60a5fa; }

  .meeting-list { display: flex; flex-direction: column; gap: 10px; }
  .meeting-item { display: flex; align-items: flex-start; gap: 14px; padding: 14px 16px; background: #111827; border: 1px solid #1a2744; border-radius: 12px; cursor: pointer; transition: border-color .15s; }
  .meeting-item:hover { border-color: #3b82f6; }
  .m-date-box { background: #1a2744; border-radius: 8px; padding: 6px 10px; text-align: center; min-width: 44px; flex-shrink: 0; }
  .m-day { font-size: 18px; font-weight: 800; color: #60a5fa; line-height: 1; }
  .m-month { font-size: 10px; color: #4a6fa5; text-transform: uppercase; }
  .m-info { flex: 1; min-width: 0; }
  .m-title { font-size: 14px; font-weight: 600; color: #e2e8f0; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .m-summary { font-size: 12px; color: #8ba3c7; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .m-badge { font-size: 11px; color: #f59e0b; background: rgba(245,158,11,.1); border-radius: 4px; padding: 2px 7px; margin-top: 6px; display: inline-block; }

  .action-list { display: flex; flex-direction: column; gap: 8px; }
  .action-item { padding: 12px 14px; background: #111827; border: 1px solid #1a2744; border-radius: 10px; }
  .a-text { font-size: 13px; color: #e2e8f0; margin-bottom: 4px; }
  .a-meta { font-size: 11px; color: #4a6fa5; display: flex; gap: 8px; flex-wrap: wrap; }
  .a-assignee { color: #60a5fa; }
  .a-meeting { color: #8ba3c7; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 200px; }

  .empty-home { text-align: center; padding: 60px 20px; }
  .empty-home .icon { font-size: 48px; margin-bottom: 12px; }
  .empty-home h3 { font-size: 18px; font-weight: 700; color: #e2e8f0; margin-bottom: 8px; }
  .empty-home p { font-size: 13px; color: #4a6fa5; margin-bottom: 20px; line-height: 1.6; }
  .hint-box { background: #111827; border: 1px solid #1a2744; border-radius: 12px; padding: 16px 20px; display: inline-block; text-align: left; }
  .hint-box p { font-size: 12px; color: #8ba3c7; margin-bottom: 6px; }
  .hint-box code { font-size: 12px; color: #60a5fa; background: #0a0f1e; padding: 2px 8px; border-radius: 4px; display: block; margin-top: 4px; }
`;

export default function Home() {
  const [recent, setRecent] = useState([]);
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([api.getRecent(), api.getOpenActions()])
      .then(([r, a]) => { setRecent(r); setActions(a); })
      .finally(() => setLoading(false));
    const iv = setInterval(() => {
      api.getRecent().then(setRecent);
      api.getOpenActions().then(setActions);
    }, 15000);
    return () => clearInterval(iv);
  }, []);

  if (loading) return <div style={{ textAlign: 'center', padding: 80, color: '#4a6fa5' }}>⏳ Yuklanmoqda...</div>;

  if (recent.length === 0) {
    return (
      <>
        <style>{css}</style>
        <div className="empty-home">
          <div className="icon">🎯</div>
          <h3>Hali yig'ilish yo'q</h3>
          <p>Telegram botga yig'ilish yozuvini yuboring<br />— u avtomatik tahlil qilinib bu yerda paydo bo'ladi.</p>
          <div className="hint-box">
            <p>🤖 Telegram botga:</p>
            <code>🎙 Ovozli xabar yuboring — yig'ilish yozuvi</code>
            <code style={{ marginTop: 4 }}>📝 Yoki transcript matnini yuboring</code>
          </div>
        </div>
      </>
    );
  }

  const openCount = actions.length;
  const totalMeetings = recent.length;

  return (
    <>
      <style>{css}</style>
      <div className="home">
        <div className="stats-row">
          <div className="stat-card stat-blue">
            <div className="stat-num">{totalMeetings}</div>
            <div className="stat-label">So'nggi yig'ilishlar</div>
          </div>
          <div className="stat-card stat-orange">
            <div className="stat-num">{openCount}</div>
            <div className="stat-label">Ochiq vazifalar</div>
          </div>
          <div className="stat-card stat-green">
            <div className="stat-num">{recent.reduce((s, m) => s + (m.action_items?.length || 0), 0)}</div>
            <div className="stat-label">Jami vazifalar</div>
          </div>
        </div>

        <div className="home-grid">
          <div className="card">
            <div className="card-head">
              <div className="card-title">📋 So'nggi yig'ilishlar</div>
              <button className="view-all" onClick={() => navigate('/meetings')}>Barchasini ko'rish →</button>
            </div>
            <div className="meeting-list">
              {recent.map(m => {
                const d = new Date(m.date);
                const open = m.action_items?.filter(a => a.status !== 'done').length || 0;
                return (
                  <div key={m.id} className="meeting-item" onClick={() => navigate(`/meetings/${m.id}`)}>
                    <div className="m-date-box">
                      <div className="m-day">{d.getDate()}</div>
                      <div className="m-month">{d.toLocaleString('ru-RU', { month: 'short' })}</div>
                    </div>
                    <div className="m-info">
                      <div className="m-title">{m.title}</div>
                      <div className="m-summary">{m.summary}</div>
                      {open > 0 && <div className="m-badge">⚡ {open} ta ochiq vazifa</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">⚡ Ochiq vazifalar</div>
              <button className="view-all" onClick={() => navigate('/actions')}>Barchasini ko'rish →</button>
            </div>
            {actions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 32, color: '#4a6fa5', fontSize: 13 }}>
                ✅ Barcha vazifalar bajarilgan!
              </div>
            ) : (
              <div className="action-list">
                {actions.slice(0, 8).map(a => (
                  <div key={a.id} className="action-item">
                    <div className="a-text">{a.text}</div>
                    <div className="a-meta">
                      {a.assignee && <span className="a-assignee">👤 {a.assignee}</span>}
                      <span className="a-meeting">📋 {a.meeting_title}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
