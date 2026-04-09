import { useEffect, useState } from 'react';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import { Chart, registerables } from 'chart.js';
import { api } from '../api/client';
Chart.register(...registerables);

const css = `
  .analytics-header { display: flex; gap: 16px; margin-bottom: 32px; align-items: center; }
  .period-btn { background: #13131f; border: 1px solid #1e1e30; border-radius: 10px; padding: 8px 20px; color: #94a3b8; font-size: 13px; cursor: pointer; transition: all .2s; }
  .period-btn.active { background: #4f46e5; border-color: #4f46e5; color: #fff; }
  .analytics-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
  .analytics-card { background: #13131f; border: 1px solid #1e1e30; border-radius: 16px; padding: 24px; }
  .analytics-card.full { grid-column: 1 / -1; }
  .ac-title { font-size: 13px; color: #64748b; text-transform: uppercase; letter-spacing: 1px; font-weight: 600; margin-bottom: 20px; }
  .chart-wrap { position: relative; height: 240px; }
  .chart-wrap.tall { height: 320px; }
  .no-data { text-align: center; padding: 60px 24px; color: #64748b; }
`;

const PERIODS = [
  { label: 'Bu oy', days: 30 },
  { label: '3 oy', days: 90 },
  { label: '6 oy', days: 180 },
  { label: '1 yil', days: 365 },
];

function getDateRange(days) {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - days);
  return {
    startDate: start.toISOString().split('T')[0],
    endDate: end.toISOString().split('T')[0],
  };
}

export default function Analytics() {
  const [period, setPeriod] = useState(0);
  const [data, setData] = useState(null);

  useEffect(() => {
    const range = getDateRange(PERIODS[period].days);
    api.getSummary(range).then(setData);
  }, [period]);

  if (!data) return <div style={{ textAlign: 'center', padding: 80, color: '#64748b' }}>⏳ Yuklanmoqda...</div>;

  const { current: c } = data;

  if (!c.byCategory?.length) {
    return (
      <div>
        <style>{css}</style>
        <div className="no-data"><div style={{ fontSize: 48 }}>📊</div><div style={{ marginTop: 12 }}>Tahlil uchun ma'lumot yo'q</div></div>
      </div>
    );
  }

  // Trend chart data
  const trendMap = {};
  c.dailyTrend?.forEach(d => {
    if (!trendMap[d.date]) trendMap[d.date] = { income: 0, expense: 0 };
    trendMap[d.date][d.type] = d.total;
  });
  const trendDates = Object.keys(trendMap).sort();

  const lineData = {
    labels: trendDates.map(d => new Date(d).toLocaleDateString('ru-RU', { month: 'short', day: 'numeric' })),
    datasets: [
      { label: 'Daromad', data: trendDates.map(d => trendMap[d].income), borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,.1)', fill: true, tension: .4, pointRadius: 3 },
      { label: 'Xarajat', data: trendDates.map(d => trendMap[d].expense), borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,.1)', fill: true, tension: .4, pointRadius: 3 },
    ],
  };

  const incCats = c.byCategory.filter(x => x.type === 'income');
  const expCats = c.byCategory.filter(x => x.type === 'expense');

  const donutIncome = {
    labels: incCats.map(x => x.category),
    datasets: [{ data: incCats.map(x => x.total), backgroundColor: ['#22c55e','#16a34a','#15803d','#166534','#14532d'], borderWidth: 0 }],
  };
  const donutExpense = {
    labels: expCats.map(x => x.category),
    datasets: [{ data: expCats.map(x => x.total), backgroundColor: ['#ef4444','#dc2626','#b91c1c','#991b1b','#7f1d1d','#f97316','#ea580c'], borderWidth: 0 }],
  };

  const barData = {
    labels: c.byCategory.map(x => x.category),
    datasets: [{
      label: 'So\'m',
      data: c.byCategory.map(x => x.total),
      backgroundColor: c.byCategory.map(x => x.type === 'income' ? 'rgba(34,197,94,.7)' : 'rgba(239,68,68,.7)'),
      borderRadius: 6,
    }],
  };

  const chartOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#94a3b8', font: { size: 12 } } } }, scales: { x: { ticks: { color: '#64748b' }, grid: { color: '#1e1e30' } }, y: { ticks: { color: '#64748b' }, grid: { color: '#1e1e30' } } } };
  const donutOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: '#94a3b8', font: { size: 11 }, boxWidth: 12 } } } };

  return (
    <>
      <style>{css}</style>
      <div className="analytics-header">
        {PERIODS.map((p, i) => (
          <button key={i} className={`period-btn ${period === i ? 'active' : ''}`} onClick={() => setPeriod(i)}>{p.label}</button>
        ))}
        <span style={{ marginLeft: 'auto', color: '#64748b', fontSize: 13 }}>
          Daromad: <strong style={{ color: '#22c55e' }}>{c.income.toLocaleString()}</strong> | Xarajat: <strong style={{ color: '#ef4444' }}>{c.expense.toLocaleString()}</strong> | Sof: <strong style={{ color: '#818cf8' }}>{c.net.toLocaleString()}</strong> so'm
        </span>
      </div>
      <div className="analytics-grid">
        <div className="analytics-card full">
          <div className="ac-title">📅 Daromad vs Xarajat Tendensiyasi</div>
          <div className="chart-wrap tall">
            <Line data={lineData} options={chartOpts} />
          </div>
        </div>
        <div className="analytics-card">
          <div className="ac-title">💚 Daromad Manbalari</div>
          <div className="chart-wrap">
            {incCats.length ? <Doughnut data={donutIncome} options={donutOpts} /> : <div className="no-data" style={{padding:40}}>Ma'lumot yo'q</div>}
          </div>
        </div>
        <div className="analytics-card">
          <div className="ac-title">🔴 Xarajat Taqsimoti</div>
          <div className="chart-wrap">
            {expCats.length ? <Doughnut data={donutExpense} options={donutOpts} /> : <div className="no-data" style={{padding:40}}>Ma'lumot yo'q</div>}
          </div>
        </div>
        <div className="analytics-card full">
          <div className="ac-title">📊 Kategoriyalar bo'yicha Taqqoslama</div>
          <div className="chart-wrap tall">
            <Bar data={barData} options={{ ...chartOpts, plugins: { ...chartOpts.plugins, legend: { display: false } } }} />
          </div>
        </div>
      </div>
    </>
  );
}
