import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';

const css = `
  .ai-page {}
  .ai-toolbar { display: flex; gap: 12px; margin-bottom: 24px; flex-wrap: wrap; align-items: center; }
  .status-tabs { display: flex; gap: 8px; }
  .stab { background: #0d1422; border: 1px solid #1a2744; border-radius: 8px; padding: 7px 16px; color: #8ba3c7; font-size: 13px; cursor: pointer; transition: all .15s; }
  .stab.active { background: #1e3a5f; border-color: #3b82f6; color: #60a5fa; font-weight: 600; }
  .stab:hover:not(.active) { border-color: #3b82f6; }
  .assignee-inp { background: #0d1422; border: 1px solid #1a2744; border-radius: 8px; padding: 7px 14px; color: #e2e8f0; font-size: 13px; outline: none; transition: border-color .2s; }
  .assignee-inp:focus { border-color: #3b82f6; }
  .ai-count { margin-left: auto; font-size: 13px; color: #4a6fa5; }

  .ai-sections { display: flex; flex-direction: column; gap: 24px; }
  .ai-group { }
  .ai-group-title { font-size: 12px; font-weight: 600; color: #4a6fa5; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid #1a2744; }
  .ai-cards { display: flex; flex-direction: column; gap: 8px; }
  .ai-card { display: flex; align-items: center; gap: 14px; padding: 14px 18px; background: #0d1422; border: 1px solid #1a2744; border-radius: 12px; transition: border-color .15s; }
  .ai-card:hover { border-color: #2a4a7f; }
  .ai-icon { font-size: 18px; cursor: pointer; flex-shrink: 0; }
  .ai-body { flex: 1; min-width: 0; }
  .ai-task { font-size: 14px; color: #e2e8f0; margin-bottom: 3px; }
  .ai-task.done { text-decoration: line-through; color: #4a6fa5; }
  .ai-task-meta { font-size: 11px; color: #4a6fa5; display: flex; gap: 10px; flex-wrap: wrap; }
  .ai-task-meeting { cursor: pointer; color: #60a5fa; }
  .ai-task-meeting:hover { text-decoration: underline; }
  .ai-task-assignee { color: #a78bfa; }
  .ai-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
  .status-sel { background: #111827; border: 1px solid #1a2744; border-radius: 6px; padding: 4px 10px; color: #e2e8f0; font-size: 12px; outline: none; cursor: pointer; }

  .empty-ai { text-align: center; padding: 60px; color: #4a6fa5; }
  .empty-ai .icon { font-size: 40px; margin-bottom: 10px; }

  .persons-section { background: #0d1422; border: 1px solid #1a2744; border-radius: 14px; padding: 20px 22px; margin-bottom: 24px; }
  .persons-title { font-size: 12px; font-weight: 600; color: #3b82f6; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 14px; }
  .persons-list { display: flex; gap: 10px; flex-wrap: wrap; }
  .person-chip { background: #111827; border: 1px solid #1a2744; border-radius: 20px; padding: 6px 14px; font-size: 13px; color: #e2e8f0; cursor: pointer; transition: all .15s; display: flex; align-items: center; gap: 6px; }
  .person-chip:hover { border-color: #3b82f6; color: #60a5fa; }
  .person-chip.active { background: #1e3a5f; border-color: #3b82f6; color: #60a5fa; }
  .person-count { font-size: 11px; background: #1a2744; border-radius: 10px; padding: 1px 6px; }
`;

const STATUS = [
  { key: '', label: 'Hammasi' },
  { key: 'open', label: '⭕ Ochiq' },
  { key: 'in_progress', label: '🔄 Jarayonda' },
  { key: 'done', label: '✅ Bajarildi' },
];

const STATUS_ICONS = { open: '⭕', in_progress: '🔄', done: '✅' };

const nextStatus = { open: 'in_progress', in_progress: 'done', done: 'open' };

export default function ActionItems() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('');
  const [assignee, setAssignee] = useState('');
  const navigate = useNavigate();

  const load = () => {
    const p = {};
    if (status) p.status = status;
    if (assignee) p.assignee = assignee;
    api.getActionItems(p).then(setItems);
  };

  useEffect(() => { load(); }, [status, assignee]);

  const handleStatusClick = async (item) => {
    await api.updateActionItem(item.id, { status: nextStatus[item.status] });
    load();
  };

  const handleStatusSelect = async (id, s) => {
    await api.updateActionItem(id, { status: s });
    load();
  };

  // Group by assignee
  const persons = [...new Set(items.filter(i => i.assignee).map(i => i.assignee))];
  const personCounts = {};
  persons.forEach(p => { personCounts[p] = items.filter(i => i.assignee === p && i.status !== 'done').length; });

  // Group by status for display
  const open = items.filter(i => i.status === 'open');
  const inProgress = items.filter(i => i.status === 'in_progress');
  const done = items.filter(i => i.status === 'done');

  const groups = [];
  if (open.length) groups.push({ label: `⭕ Ochiq (${open.length})`, items: open });
  if (inProgress.length) groups.push({ label: `🔄 Jarayonda (${inProgress.length})`, items: inProgress });
  if (done.length) groups.push({ label: `✅ Bajarildi (${done.length})`, items: done });

  return (
    <>
      <style>{css}</style>

      {persons.length > 0 && (
        <div className="persons-section">
          <div className="persons-title">👥 Mas'ul shaxslar bo'yicha</div>
          <div className="persons-list">
            <div className={`person-chip ${!assignee ? 'active' : ''}`} onClick={() => setAssignee('')}>
              Hammasi
            </div>
            {persons.map(p => (
              <div key={p} className={`person-chip ${assignee === p ? 'active' : ''}`} onClick={() => setAssignee(assignee === p ? '' : p)}>
                👤 {p}
                {personCounts[p] > 0 && <span className="person-count">{personCounts[p]}</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="ai-toolbar">
        <div className="status-tabs">
          {STATUS.map(s => (
            <button key={s.key} className={`stab ${status === s.key ? 'active' : ''}`} onClick={() => setStatus(s.key)}>
              {s.label}
            </button>
          ))}
        </div>
        <input className="assignee-inp" placeholder="👤 Ism bo'yicha qidirish..." value={assignee} onChange={e => setAssignee(e.target.value)} />
        <div className="ai-count">Jami: {items.length} ta</div>
      </div>

      {items.length === 0 ? (
        <div className="empty-ai">
          <div className="icon">✅</div>
          <div>Vazifa topilmadi</div>
        </div>
      ) : (
        <div className="ai-sections">
          {groups.map(g => (
            <div key={g.label} className="ai-group">
              <div className="ai-group-title">{g.label}</div>
              <div className="ai-cards">
                {g.items.map(item => (
                  <div key={item.id} className="ai-card">
                    <div className="ai-icon" onClick={() => handleStatusClick(item)} title="Statusni o'zgartirish">
                      {STATUS_ICONS[item.status]}
                    </div>
                    <div className="ai-body">
                      <div className={`ai-task ${item.status === 'done' ? 'done' : ''}`}>{item.text}</div>
                      <div className="ai-task-meta">
                        {item.assignee && <span className="ai-task-assignee">👤 {item.assignee}</span>}
                        <span className="ai-task-meeting" onClick={() => navigate(`/meetings/${item.meeting_id}`)}>
                          📋 {item.meeting_title}
                        </span>
                        <span>{new Date(item.meeting_date).toLocaleDateString('ru-RU')}</span>
                      </div>
                    </div>
                    <div className="ai-right">
                      <select className="status-sel" value={item.status} onChange={e => handleStatusSelect(item.id, e.target.value)}>
                        <option value="open">Ochiq</option>
                        <option value="in_progress">Jarayonda</option>
                        <option value="done">Bajarildi</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
