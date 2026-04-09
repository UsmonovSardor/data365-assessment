import { useEffect, useState } from 'react';
import { api } from '../api/client';

const css = `
  .overview { }
  .metrics { display: grid; grid-template-columns: repeat(3,1fr); gap: 20px; margin-bottom: 32px; }
  .metric-card { background: #13131f; border: 1px solid #1e1e30; border-radius: 16px; padding: 24px; position: relative; overflow: hidden; }
  .metric-card::before { content:''; position:absolute; top:0; left:0; right:0; height:3px; }
  .metric-income::before { background: linear-gradient(90deg,#22c55e,#16a34a); }
  .metric-expense::before { background: linear-gradient(90deg,#ef4444,#dc2626); }
  .metric-net::before { background: linear-gradient(90deg,#818cf8,#4f46e5); }
  .metric-label { font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
  .metric-value { font-size: 28px; font-weight: 700; color: #fff; margin-bottom: 6px; }
  .metric-change { font-size: 12px; display: flex; align-items: center; gap: 4px; }
  .change-up { color: #22c55e; }
  .change-down { color: #ef4444; }

  .row2 { display: grid; grid-template-columns: 1fr 380px; gap: 20px; }
  .card { background: #13131f; border: 1px solid #1e1e30; border-radius: 16px; padding: 24px; }
  .card-title { font-size: 14px; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 20px; }

  .tx-list { display: flex; flex-direction: column; gap: 12px; }
  .tx-item { display: flex; align-items: center; gap: 16px; padding: 12px; border-radius: 12px; background: #0f0f13; }
  .tx-icon { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
  .tx-icon.income { background: rgba(34,197,94,.15); }
  .tx-icon.expense { background: rgba(239,68,68,.15); }
  .tx-info { flex: 1; }
  .tx-cat { font-size: 14px; font-weight: 600; color: #e2e8f0; }
  .tx-date { font-size: 12px; color: #64748b; }
  .tx-note { font-size: 12px; color: #94a3b8; }
  .tx-amount { font-size: 15px; font-weight: 700; }
  .tx-amount.income { color: #22c55e; }
  .tx-amount.expense { color: #ef4444; }

  .bar-chart { display: flex; flex-direction: column; gap: 12px; }
  .bar-item { }
  .bar-header { display: flex; justify-content: space-between; margin-bottom: 4px; }
  .bar-label { font-size: 13px; color: #94a3b8; }
  .bar-val { font-size: 13px; font-weight: 600; color: #e2e8f0; }
  .bar-track { height: 8px; background: #1e1e30; border-radius: 4px; overflow: hidden; }
  .bar-fill { height: 100%; border-radius: 4px; transition: width .8s ease; }
  .bar-fill.income { background: linear-gradient(90deg,#22c55e,#16a34a); }
  .bar-fill.expense { background: linear-gradient(90deg,#ef4444,#dc2626); }

  .empty { text-align: center; padding: 48px 24px; }
  .empty-icon { font-size: 48px; margin-bottom: 12px; }
  .empty-title { font-size: 18px; font-weight: 600; color: #e2e8f0; margin-bottom: 8px; }
  .empty-sub { font-size: 14px; color: #64748b; }
  .empty-hint { margin-top: 16px; background: #1a1a2e; border-radius: 12px; padding: 12px 16px; display: inline-block; text-align: left; }
  .empty-hint p { font-size: 13px; color: #94a3b8; margin-bottom: 4px; }
  .empty-hint code { font-size: 12px; color: #818cf8; background: #0f0f13; padding: 2px 6px; border-radius: 4px; }
`;

function fmt(n) { return Math.abs(n).toLocaleString('uz-UZ') + ' so\'m'; }
function pct(cur, prev) {
  if (!prev) return null;
  const p = ((cur - prev) / prev * 100).toFixed(1);
  return { value: Math.abs(p), up: +p >= 0 };
}

export default function Overview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getSummary().then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));
    const iv = setInterval(() => api.getSummary().then(setData), 15000);
    return () => clearInterval(iv);
  }, []);

  if (loading) return <div style={{ textAlign: 'center', padding: 80, color: '#64748b' }}>⏳ Yuklanmoqda...</div>;

  const isEmpty = !data || data.recent.length === 0;

  if (isEmpty) {
    return (
      <>
        <style>{css}</style>
        <div className="empty">
          <div className="empty-icon">💹</div>
          <div className="empty-title">Hali ma'lumot yo'q</div>
          <div className="empty-sub">Birinchi tranzaksiyangizni qo'shing — Telegram bot yoki "Tezkor qo'shish" tugmasi orqali</div>
          <div className="empty-hint">
            <p>🤖 Telegram botda yozing:</p>
            <code>"Bugun sotuv uchun 500,000 so'm tushdi"</code>
          </div>
        </div>
      </>
    );
  }

  const { current: c, previous: p, recent } = data;
  const incomeChg = pct(c.income, p.income);
  const expChg = pct(c.expense, p.expense);
  const netChg = pct(c.net, p.net);

  const maxCat = Math.max(...(c.byCategory?.map(x => x.total) || [1]));

  return (
    <>
      <style>{css}</style>
      <div className="overview">
        <div className="metrics">
          <div className="metric-card metric-income">
            <div className="metric-label">Jami Daromad</div>
            <div className="metric-value" style={{color:'#22c55e'}}>+{fmt(c.income)}</div>
            {incomeChg && <div className={`metric-change ${incomeChg.up ? 'change-up' : 'change-down'}`}>
              {incomeChg.up ? '↑' : '↓'} {incomeChg.value}% o'tgan davrga nisbatan
            </div>}
          </div>
          <div className="metric-card metric-expense">
            <div className="metric-label">Jami Xarajat</div>
            <div className="metric-value" style={{color:'#ef4444'}}>-{fmt(c.expense)}</div>
            {expChg && <div className={`metric-change ${expChg.up ? 'change-down' : 'change-up'}`}>
              {expChg.up ? '↑' : '↓'} {expChg.value}% o'tgan davrga nisbatan
            </div>}
          </div>
          <div className="metric-card metric-net">
            <div className="metric-label">Sof Foyda</div>
            <div className="metric-value" style={{color: c.net >= 0 ? '#818cf8' : '#ef4444'}}>
              {c.net >= 0 ? '+' : '-'}{fmt(c.net)}
            </div>
            {netChg && <div className={`metric-change ${netChg.up ? 'change-up' : 'change-down'}`}>
              {netChg.up ? '↑' : '↓'} {netChg.value}% o'tgan davrga nisbatan
            </div>}
          </div>
        </div>

        <div className="row2">
          <div className="card">
            <div className="card-title">So'nggi Tranzaksiyalar</div>
            <div className="tx-list">
              {recent.slice(0, 8).map(tx => (
                <div key={tx.id} className="tx-item">
                  <div className={`tx-icon ${tx.type}`}>
                    {tx.type === 'income' ? '💚' : '🔴'}
                  </div>
                  <div className="tx-info">
                    <div className="tx-cat">{tx.category}</div>
                    <div className="tx-date">{new Date(tx.date).toLocaleDateString('ru-RU')} · {tx.source === 'bot' ? '🤖 Bot' : '💻 Dashboard'}</div>
                    {tx.note && <div className="tx-note">{tx.note}</div>}
                  </div>
                  <div className={`tx-amount ${tx.type}`}>
                    {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-title">Kategoriyalar bo'yicha</div>
            <div className="bar-chart">
              {c.byCategory?.slice(0, 8).map(cat => (
                <div key={cat.category + cat.type} className="bar-item">
                  <div className="bar-header">
                    <span className="bar-label">{cat.category}</span>
                    <span className="bar-val">{fmt(cat.total)}</span>
                  </div>
                  <div className="bar-track">
                    <div className={`bar-fill ${cat.type}`} style={{ width: `${(cat.total / maxCat * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
