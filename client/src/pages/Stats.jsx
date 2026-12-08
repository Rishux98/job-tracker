import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';
import api, { STATUSES, errorMessage } from '../api';

export default function Stats() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/jobs/stats').then((res) => setStats(res.data)).catch((err) => toast.error(errorMessage(err)));
  }, []);

  if (!stats) return <div className="center muted">Loading stats…</div>;

  return (
    <main className="page">
      <div className="tiles">
        <div className="tile"><div className="tile-label">Total jobs</div><div className="tile-value">{stats.total}</div></div>
        {STATUSES.map((s) => (
          <div className={`tile tile-${s.key}`} key={s.key}>
            <div className="tile-label">{s.label}</div>
            <div className="tile-value">{stats.counts[s.key]}</div>
          </div>
        ))}
        <div className="tile"><div className="tile-label">Response rate</div><div className="tile-value">{stats.responseRate}%</div></div>
      </div>

      <section className="panel">
        <h3>Applications per month</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={stats.monthly} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
            <Tooltip cursor={{ fill: 'rgba(79,70,229,0.08)' }} />
            <Bar dataKey="count" name="Applications" fill="#4f46e5" radius={[4, 4, 0, 0]} maxBarSize={48} />
          </BarChart>
        </ResponsiveContainer>
      </section>
    </main>
  );
}
