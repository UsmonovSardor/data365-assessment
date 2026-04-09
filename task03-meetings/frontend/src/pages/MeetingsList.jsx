import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';

const css = `
  .ml-filters { display: flex; gap: 14px; margin-bottom: 24px; flex-wrap: wrap; align-items: flex-end; }
  .fi { display: flex; flex-direction: column; gap: 5px; }
  .fi label { font-size: 11px; color: #4a6fa5; text-transform: uppercase; letter-spacing: 1px; }
  .fi input, .fi select { background: #0d1422; border: 1px solid #1a2744; border-radius: 9px; padding: 9px 13px; color: #e2e8f0; font-size: 13px; outline: none; transition: border-color .2s; }
  .fi input:focus, .fi select:focus { border-color: #3b82f6; }
  .fi input[type=text] { width: 260px; }
  .clear-btn { background: transparent; border: 1px solid #1a2744; border-radius: 9px; padding: 9px 16px; color: #8ba3c7; font-size: 13px; cursor: pointer; transition: all .2s; }
  .clear-btn:hover { border-color: #3b82f6; color: #fff; }

  .ml-grid { display: flex; flex-direction: column; gap: 12px; }
  .ml-card { background: #0d1422; border: 1px solid #1a2744; border-radius: 14px; padding: 18px 22px; cursor: pointer; transition: border-color .15s, transform .1s; display: grid; grid-template-columns: 60px 1fr auto; gap: 18px; align-items: start; }
  .ml-card:hover { border-color: #3b82f6; transform: translateX(3px); }
  .ml-date { background: #111827; border-radius: 10px; padding: 8px; text-align: center; }
  .ml-day { font-size: 22px; font-weight: 800; color: #60a5fa; line-height: 1; }
  .ml-mon { font-size: 10px; color: #4a6fa5; text-transform: uppercase; }
  .ml-title { font-size: 15px; font-weight: 700; color: #e2e8f0; margin-bottom: 5px; }
  .ml-summary { font-size: 13px; color: #8ba3c7; line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 8px; }
  .ml-tags { display: flex; gap: 6px; flex-wrap: wrap; }
  .ml-tag { font-size: 11px; border-radius: 4px; padding: 2px 8px; font-weight: 500; }
  .tag-source-bot { background: rgba(59,130,246,.12); color: #60a5fa; }
  .tag-source-text { background: rgba(16,185,129,.12); color: #34d399; }
  .ml-meta { text-align: right; flex-shrink: 0; }
  .ml-ai-count { font-size: 13px; font-weight: 600; color: #f59e0b; }
  .ml-ai-label { font-size: 11px; color: #4a6fa5; }
  .ml-del { background: transparent; border: 1px solid #1a2744; border-radius: 7px; padding: 5px 10px; color: #4a6fa5; font-size: 12px; cursor: pointer; margin-top: 8px; display: block; transition: all .2s; }
  .ml-del:hover { border-color: #ef4444; color: #ef4444; }
  .total-count { font-size: 13px; color: #4a6fa5; margin-bottom: 14px; }
  .pg { display: flex; gap: 8px; justify-content: center; margin-top: 20px; }
  .pg-btn { background: #0d1422; border: 1px solid #1a2744; border-radius: 8px; padding: 7px 16px; color: #8ba3c7; cursor: pointer; font-size: 13px; transition: all .2s; }
  .pg-btn:hover:not(:disabled) { border-color: #3b82f6; color: #fff; }
  .pg-btn:disabled { opacity: .3; cursor: not-allowed; }
`;

const LIMIT = 15;

export default function MeetingsList() {
  const [data, setData] = useState({ rows: [], total: 0 });
  const [search, setSearch] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [page, setPage] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const p = { limit: LIMIT, offset: page * LIMIT };
    if (search) p.search = search;
    if (start) p.startDate = start;
    if (end) p.endDate = end;
    api.getMeetings(p).then(setData);
  }, [search, start, end, page]);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!confirm("Yig'ilishni o'chirishni tasdiqlaysizmi?")) return;
    await api.deleteMeeting(id);
    api.getMeetings({ limit: LIMIT, offset: page * LIMIT }).then(setData);
  };

  return (
    <>
      <style>{css}</style>
      <div className="ml-filters">
        <div className="fi">
          <label>Qidirish</label>
          <input type="text" placeholder="Sarlavha, xulosa..." value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} />
        </div>
        <div className="fi">
          <label>Boshlanish</label>
          <input type="date" value={start} onChange={e => { setStart(e.target.value); setPage(0); }} />
        </div>
        <div className="fi">
          <label>Tugash</label>
          <input type="date" value={end} onChange={e => { setEnd(e.target.value); setPage(0); }} />
        </div>
        <button className="clear-btn" onClick={() => { setSearch(''); setStart(''); setEnd(''); setPage(0); }}>Tozalash</button>
      </div>

      <div className="total-count">Jami: {data.total} ta yig'ilish</div>

      <div className="ml-grid">
        {data.rows.length === 0 && (
          <div style={{ textAlign: 'center', padding: 60, color: '#4a6fa5' }}>
            🔍 Yig'ilish topilmadi
          </div>
        )}
        {data.rows.map(m => {
          const d = new Date(m.date);
          const openItems = m.action_items?.filter(a => a.status !== 'done').length || 0;
          return (
            <div key={m.id} className="ml-card" onClick={() => navigate(`/meetings/${m.id}`)}>
              <div className="ml-date">
                <div className="ml-day">{d.getDate()}</div>
                <div className="ml-mon">{d.toLocaleString('ru-RU', { month: 'short' })}</div>
              </div>
              <div>
                <div className="ml-title">{m.title}</div>
                <div className="ml-summary">{m.summary}</div>
                <div className="ml-tags">
                  <span className={`ml-tag tag-source-${m.source}`}>
                    {m.source === 'bot' ? '🤖 Bot' : '📝 Matn'}
                  </span>
                  {m.decisions?.length > 0 && (
                    <span className="ml-tag" style={{ background: 'rgba(139,92,246,.1)', color: '#a78bfa' }}>
                      ✅ {m.decisions.length} qaror
                    </span>
                  )}
                </div>
              </div>
              <div className="ml-meta">
                <div className="ml-ai-count">{openItems}</div>
                <div className="ml-ai-label">ochiq vazifa</div>
                <button className="ml-del" onClick={(e) => handleDelete(e, m.id)}>🗑️</button>
              </div>
            </div>
          );
        })}
      </div>

      {data.total > LIMIT && (
        <div className="pg">
          <button className="pg-btn" disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Oldingi</button>
          <span style={{ color: '#4a6fa5', fontSize: 13, padding: '7px 8px' }}>{page + 1} / {Math.ceil(data.total / LIMIT)}</span>
          <button className="pg-btn" disabled={(page + 1) * LIMIT >= data.total} onClick={() => setPage(p => p + 1)}>Keyingi →</button>
        </div>
      )}
    </>
  );
}
