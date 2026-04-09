import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api/client';

const css = `
  .detail-back { display: inline-flex; align-items: center; gap: 8px; color: #4a6fa5; font-size: 13px; cursor: pointer; margin-bottom: 24px; background: none; border: none; transition: color .15s; padding: 0; }
  .detail-back:hover { color: #60a5fa; }
  .detail-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 28px; }
  .detail-title-wrap { flex: 1; }
  .detail-title { font-size: 24px; font-weight: 800; color: #fff; margin-bottom: 6px; }
  .detail-meta { font-size: 12px; color: #4a6fa5; display: flex; gap: 14px; flex-wrap: wrap; }
  .meta-item { display: flex; align-items: center; gap: 4px; }
  .edit-toggle { background: #0d1422; border: 1px solid #1a2744; border-radius: 10px; padding: 8px 16px; color: #8ba3c7; font-size: 13px; cursor: pointer; transition: all .2s; white-space: nowrap; }
  .edit-toggle:hover { border-color: #3b82f6; color: #fff; }
  .edit-toggle.active { background: #1e3a5f; border-color: #3b82f6; color: #60a5fa; }

  .sections { display: flex; flex-direction: column; gap: 16px; }
  .section { background: #0d1422; border: 1px solid #1a2744; border-radius: 16px; padding: 22px 24px; }
  .sec-head { font-size: 12px; font-weight: 600; color: #3b82f6; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 14px; }
  .sec-text { font-size: 14px; color: #cbd5e1; line-height: 1.7; }
  .sec-textarea { width: 100%; background: #111827; border: 1px solid #1a2744; border-radius: 10px; padding: 12px; color: #e2e8f0; font-size: 14px; line-height: 1.7; outline: none; resize: vertical; min-height: 100px; transition: border-color .2s; }
  .sec-textarea:focus { border-color: #3b82f6; }

  .list-items { display: flex; flex-direction: column; gap: 8px; }
  .list-item { display: flex; gap: 10px; align-items: flex-start; }
  .li-bullet { color: #3b82f6; margin-top: 3px; flex-shrink: 0; }
  .li-text { font-size: 14px; color: #cbd5e1; line-height: 1.6; }
  .li-input { flex: 1; background: #111827; border: 1px solid #1a2744; border-radius: 8px; padding: 6px 10px; color: #e2e8f0; font-size: 13px; outline: none; }
  .li-input:focus { border-color: #3b82f6; }
  .li-remove { background: none; border: none; color: #4a6fa5; cursor: pointer; font-size: 16px; padding: 0 2px; transition: color .15s; }
  .li-remove:hover { color: #ef4444; }
  .add-item-btn { display: flex; align-items: center; gap: 6px; background: none; border: 1px dashed #1a2744; border-radius: 8px; padding: 7px 14px; color: #4a6fa5; font-size: 13px; cursor: pointer; transition: all .2s; margin-top: 6px; }
  .add-item-btn:hover { border-color: #3b82f6; color: #60a5fa; }

  .ai-list { display: flex; flex-direction: column; gap: 10px; }
  .ai-item { display: flex; align-items: center; gap: 12px; padding: 12px 14px; background: #111827; border: 1px solid #1a2744; border-radius: 10px; }
  .ai-status { cursor: pointer; font-size: 16px; flex-shrink: 0; }
  .ai-text { flex: 1; font-size: 13px; color: #cbd5e1; }
  .ai-text.done { text-decoration: line-through; color: #4a6fa5; }
  .ai-assignee { font-size: 12px; color: #60a5fa; white-space: nowrap; }
  .status-select { background: #0d1422; border: 1px solid #1a2744; border-radius: 6px; padding: 3px 8px; color: #e2e8f0; font-size: 12px; outline: none; cursor: pointer; }

  .transcript-wrap { }
  .transcript-toggle { display: flex; align-items: center; gap: 8px; cursor: pointer; background: none; border: none; color: #4a6fa5; font-size: 13px; padding: 0; transition: color .15s; }
  .transcript-toggle:hover { color: #60a5fa; }
  .transcript-body { margin-top: 14px; font-size: 13px; color: #8ba3c7; line-height: 1.8; background: #111827; border-radius: 10px; padding: 16px; white-space: pre-wrap; max-height: 300px; overflow-y: auto; }

  .save-row { display: flex; gap: 10px; margin-top: 20px; }
  .save-btn { background: #3b82f6; border: none; border-radius: 10px; padding: 10px 24px; color: #fff; font-size: 14px; font-weight: 600; cursor: pointer; }
  .save-btn:hover { background: #2563eb; }
  .cancel-btn2 { background: transparent; border: 1px solid #1a2744; border-radius: 10px; padding: 10px 20px; color: #8ba3c7; cursor: pointer; font-size: 14px; }
  .cancel-btn2:hover { border-color: #64748b; }
`;

const STATUS_ICONS = { open: '⭕', in_progress: '🔄', done: '✅' };
const STATUS_LABELS = { open: 'Ochiq', in_progress: 'Jarayonda', done: 'Bajarildi' };

export default function MeetingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [showTranscript, setShowTranscript] = useState(false);
  const [newAction, setNewAction] = useState('');

  const load = () => api.getMeeting(id).then(m => { setMeeting(m); setDraft({ ...m }); });
  useEffect(() => { load(); }, [id]);

  if (!meeting) return <div style={{ textAlign: 'center', padding: 80, color: '#4a6fa5' }}>⏳ Yuklanmoqda...</div>;

  const handleSave = async () => {
    await api.updateMeeting(id, {
      title: draft.title,
      summary: draft.summary,
      decisions: draft.decisions,
      topics: draft.topics,
    });
    setEditing(false);
    load();
  };

  const handleStatusChange = async (aiId, status) => {
    await api.updateActionItem(aiId, { status });
    load();
  };

  const handleAddAction = async () => {
    if (!newAction.trim()) return;
    await api.addActionItem(id, { text: newAction.trim() });
    setNewAction('');
    load();
  };

  const updateDecision = (i, v) => setDraft(d => ({ ...d, decisions: d.decisions.map((x, j) => j === i ? v : x) }));
  const removeDecision = (i) => setDraft(d => ({ ...d, decisions: d.decisions.filter((_, j) => j !== i) }));
  const updateTopic = (i, v) => setDraft(d => ({ ...d, topics: d.topics.map((x, j) => j === i ? v : x) }));
  const removeTopic = (i) => setDraft(d => ({ ...d, topics: d.topics.filter((_, j) => j !== i) }));

  return (
    <>
      <style>{css}</style>
      <button className="detail-back" onClick={() => navigate('/meetings')}>← Yig'ilishlar ro'yxatiga qaytish</button>

      <div className="detail-header">
        <div className="detail-title-wrap">
          {editing
            ? <input style={{ background: '#111827', border: '1px solid #3b82f6', borderRadius: 10, padding: '8px 14px', color: '#fff', fontSize: 22, fontWeight: 800, width: '100%', outline: 'none' }}
                value={draft.title} onChange={e => setDraft(d => ({ ...d, title: e.target.value }))} />
            : <div className="detail-title">{meeting.title}</div>
          }
          <div className="detail-meta">
            <span className="meta-item">📅 {new Date(meeting.date).toLocaleDateString('ru-RU')}</span>
            <span className="meta-item">{meeting.source === 'bot' ? '🤖 Telegram bot' : '📝 Matn'}</span>
            <span className="meta-item">⚡ {meeting.action_items?.length || 0} ta vazifa</span>
            {meeting.duration_seconds && <span className="meta-item">⏱ {Math.round(meeting.duration_seconds / 60)} daqiqa</span>}
          </div>
        </div>
        <button className={`edit-toggle ${editing ? 'active' : ''}`} onClick={() => { setEditing(!editing); setDraft({ ...meeting }); }}>
          {editing ? '✕ Bekor' : '✏️ Tahrirlash'}
        </button>
      </div>

      <div className="sections">
        {/* Summary */}
        <div className="section">
          <div className="sec-head">📝 Xulosa</div>
          {editing
            ? <textarea className="sec-textarea" value={draft.summary} onChange={e => setDraft(d => ({ ...d, summary: e.target.value }))} />
            : <div className="sec-text">{meeting.summary}</div>
          }
        </div>

        {/* Decisions */}
        {(meeting.decisions?.length > 0 || editing) && (
          <div className="section">
            <div className="sec-head">✅ Qarorlar</div>
            <div className="list-items">
              {(editing ? draft.decisions : meeting.decisions)?.map((d, i) => (
                <div key={i} className="list-item">
                  <span className="li-bullet">✅</span>
                  {editing
                    ? <><input className="li-input" value={d} onChange={e => updateDecision(i, e.target.value)} /><button className="li-remove" onClick={() => removeDecision(i)}>×</button></>
                    : <span className="li-text">{d}</span>
                  }
                </div>
              ))}
              {editing && (
                <button className="add-item-btn" onClick={() => setDraft(d => ({ ...d, decisions: [...(d.decisions || []), ''] }))}>
                  ＋ Qaror qo'shish
                </button>
              )}
            </div>
          </div>
        )}

        {/* Action Items */}
        <div className="section">
          <div className="sec-head">⚡ Vazifalar</div>
          <div className="ai-list">
            {meeting.action_items?.map(item => (
              <div key={item.id} className="ai-item">
                <span className="ai-status" title={STATUS_LABELS[item.status]}>{STATUS_ICONS[item.status]}</span>
                <span className={`ai-text ${item.status === 'done' ? 'done' : ''}`}>{item.text}</span>
                {item.assignee && <span className="ai-assignee">👤 {item.assignee}</span>}
                <select className="status-select" value={item.status} onChange={e => handleStatusChange(item.id, e.target.value)}>
                  <option value="open">Ochiq</option>
                  <option value="in_progress">Jarayonda</option>
                  <option value="done">Bajarildi</option>
                </select>
              </div>
            ))}
            <div className="list-item" style={{ marginTop: 6 }}>
              <input
                style={{ flex: 1, background: '#111827', border: '1px dashed #1a2744', borderRadius: 8, padding: '8px 12px', color: '#e2e8f0', fontSize: 13, outline: 'none' }}
                placeholder="Yangi vazifa qo'shish..."
                value={newAction}
                onChange={e => setNewAction(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddAction()}
              />
              <button onClick={handleAddAction} style={{ background: '#3b82f6', border: 'none', borderRadius: 8, padding: '8px 14px', color: '#fff', cursor: 'pointer', fontSize: 13 }}>＋</button>
            </div>
          </div>
        </div>

        {/* Topics */}
        {(meeting.topics?.length > 0 || editing) && (
          <div className="section">
            <div className="sec-head">🗂 Muhokama qilingan mavzular</div>
            <div className="list-items">
              {(editing ? draft.topics : meeting.topics)?.map((t, i) => (
                <div key={i} className="list-item">
                  <span className="li-bullet">•</span>
                  {editing
                    ? <><input className="li-input" value={t} onChange={e => updateTopic(i, e.target.value)} /><button className="li-remove" onClick={() => removeTopic(i)}>×</button></>
                    : <span className="li-text">{t}</span>
                  }
                </div>
              ))}
              {editing && (
                <button className="add-item-btn" onClick={() => setDraft(d => ({ ...d, topics: [...(d.topics || []), ''] }))}>
                  ＋ Mavzu qo'shish
                </button>
              )}
            </div>
          </div>
        )}

        {/* Transcript */}
        {meeting.transcript && (
          <div className="section">
            <div className="sec-head">🎙 Transcript</div>
            <div className="transcript-wrap">
              <button className="transcript-toggle" onClick={() => setShowTranscript(!showTranscript)}>
                {showTranscript ? '▲ Yashirish' : '▼ To\'liq transcriptni ko\'rish'}
              </button>
              {showTranscript && <div className="transcript-body">{meeting.transcript}</div>}
            </div>
          </div>
        )}

        {editing && (
          <div className="save-row">
            <button className="cancel-btn2" onClick={() => { setEditing(false); setDraft({ ...meeting }); }}>Bekor qilish</button>
            <button className="save-btn" onClick={handleSave}>✅ O'zgarishlarni saqlash</button>
          </div>
        )}
      </div>
    </>
  );
}
