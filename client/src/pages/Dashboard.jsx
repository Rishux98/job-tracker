import { useMemo } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Award, Briefcase, Send, TrendingUp, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { STATUS_META, dayDiff, logoColor, initial, monthName, pct, time12, timeAgo } from '../lib/format';
import { summarize, upcomingInterviews } from '../lib/stats';

const ACTIVITY_TEXT = {
  wishlist: 'Added to Wishlist',
  applied: 'Applied',
  interview: 'In Interview',
  offer: 'Received an offer',
  rejected: 'Marked as Rejected',
};

function StatCard({ icon: Icon, tone = 'accent', label, value, delta, deltaCls = 'd-flat', foot, children }) {
  const tones = {
    accent: ['var(--accent-soft)', 'var(--accent-text)'],
    warning: ['var(--warning-soft)', 'var(--warning)'],
    success: ['var(--success-soft)', 'var(--success)'],
  };
  return (
    <div className="card lift stat">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span className="stat-ic" style={{ background: tones[tone][0], color: tones[tone][1] }}><Icon size={16} /></span>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)' }}>{label}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
        <span className="serif" style={{ fontSize: 36, fontWeight: 500, lineHeight: 1 }}>{value}</span>
        {delta && <span className={`delta ${deltaCls}`}>{delta}</span>}
      </div>
      <div style={{ height: 28, display: 'flex', alignItems: 'flex-end' }}>{children}</div>
      <span className="muted" style={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{foot}</span>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { jobs, loading, openJob } = useOutletContext();
  const s = useMemo(() => summarize(jobs), [jobs]);
  const upcoming = useMemo(() => upcomingInterviews(jobs), [jobs]);
  const activity = useMemo(() => [...jobs].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 6), [jobs]);

  const hour = new Date().getHours();
  const first = (user?.name || 'there').split(' ')[0];
  const greeting = `${hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'}, ${first}`;
  const waiting = s.counts.applied;
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const sub = jobs.length
    ? `You have ${plural(upcoming.length, 'interview')} coming up and ${plural(waiting, 'application')} waiting on a reply.`
    : 'Add your first job to start tracking your search.';

  const maxDay = Math.max(1, ...s.perDay);
  const interviewJobs = jobs.filter((j) => j.status === 'interview');
  const offerRate = pct(s.counts.offer, s.sent);
  const wd = s.weekDelta;

  if (loading) {
    return (
      <main className="content" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div className="skeleton" style={{ height: 60, maxWidth: 420 }} />
        <div className="g-stats">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="skeleton" style={{ height: 170 }} />)}</div>
      </main>
    );
  }

  return (
    <main className="content fade" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <h1 className="serif" style={{ fontSize: 28, fontWeight: 500 }}>{greeting}</h1>
        <p style={{ color: 'var(--text-2)', fontSize: 15 }}>{sub}</p>
      </div>

      <div className="g-stats">
        <StatCard icon={Briefcase} label="Total jobs" value={s.total} delta={`+${s.addedThisMonth} this month`} deltaCls={s.addedThisMonth ? 'd-up' : 'd-flat'} foot="Split across 5 stages">
          <div className="meter" style={{ width: '100%' }} role="img" aria-label={Object.entries(s.counts).map(([k, n]) => `${STATUS_META[k].label} ${n}`).join(', ')}>
            {Object.entries(s.counts).filter(([, n]) => n).map(([k, n]) => <span key={k} style={{ width: `${(n / s.total) * 100}%`, background: STATUS_META[k].color }} />)}
          </div>
        </StatCard>

        <StatCard icon={Send} label="Applied this week" value={s.week} delta={`${wd > 0 ? '+' : wd < 0 ? '−' : '±'}${Math.abs(wd)} vs last week`} deltaCls={wd > 0 ? 'd-up' : wd < 0 ? 'd-down' : 'd-flat'} foot="Last 7 days, by day">
          <div style={{ width: '100%', height: 28, display: 'flex', alignItems: 'flex-end', gap: 5 }} role="img" aria-label={`Applications per day, last 7 days: ${s.perDay.join(', ')}`}>
            {s.perDay.map((c, i) => (
              <span key={i} style={{ flex: 1, height: 4 + (c / maxDay) * 24, borderRadius: 4, background: i === 6 ? 'var(--clay)' : c ? 'color-mix(in srgb, var(--clay) 55%, var(--surface-2))' : 'var(--surface-2)' }} />
            ))}
          </div>
        </StatCard>

        <StatCard icon={Users} tone="warning" label="Interviews" value={s.counts.interview} delta={`${upcoming.length} upcoming`}
          foot={upcoming.length ? `Next: ${new Date(upcoming[0].interviewDate).getDate()} ${monthName(new Date(upcoming[0].interviewDate).getMonth())} · ${upcoming[0].company}` : 'No interviews scheduled'}>
          <div style={{ height: 28, display: 'flex', alignItems: 'center' }}>
            {interviewJobs.slice(0, 6).map((j) => (
              <span key={j._id} title={j.company} style={{ width: 28, height: 28, borderRadius: '50%', marginRight: -6, border: '2px solid var(--surface)', background: logoColor(j.company), color: '#fff', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{initial(j.company)}</span>
            ))}
          </div>
        </StatCard>

        <StatCard icon={Award} tone="success" label="Offers" value={s.counts.offer} delta={`${offerRate}% offer rate`} deltaCls="d-up" foot={`Of ${plural(s.sent, 'application')} sent`}>
          <div className="meter" style={{ width: '100%' }}><span style={{ width: `${offerRate}%`, background: 'var(--st-offer)' }} /></div>
        </StatCard>

        <StatCard icon={TrendingUp} tone="success" label="Response rate" value={s.responseRate == null ? '—' : `${s.responseRate}%`} foot={`${s.replied} of ${plural(s.sent, 'application')} got a reply`}>
          <div className="meter" style={{ width: '100%' }}><span style={{ width: `${s.responseRate || 0}%`, background: 'var(--clay)' }} /></div>
        </StatCard>
      </div>

      <div className="g-two">
        <section className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <h2 className="serif" style={{ fontSize: 16, fontWeight: 500 }}>Recent activity</h2>
            <Link className="link" to="/board" style={{ fontSize: 13 }}>Open board</Link>
          </div>
          {activity.length ? (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column' }}>
              {activity.map((j) => (
                <li key={j._id}>
                  <button className="row-btn" onClick={() => openJob(j)} style={{ borderRadius: 0, borderBottom: '1px solid var(--border)', padding: '12px 4px' }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: STATUS_META[j.status].color, flex: 'none' }} />
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{ACTIVITY_TEXT[j.status]}</span>
                      <span className="muted" style={{ display: 'block' }}>{j.position} · {j.company}</span>
                    </span>
                    <span className="muted" style={{ whiteSpace: 'nowrap', fontSize: 12 }}>{timeAgo(j.updatedAt)}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="muted" style={{ padding: 28, textAlign: 'center' }}>No activity yet. Jobs you add or move show up here.</div>
          )}
        </section>

        <section className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <h2 className="serif" style={{ fontSize: 16, fontWeight: 500 }}>Upcoming interviews</h2>
            <span className="badge sc-mid">{upcoming.length} scheduled</span>
          </div>
          {upcoming.map((j) => {
            const d = new Date(j.interviewDate);
            const n = dayDiff(new Date(), d);
            return (
              <button key={j._id} className="row-btn" onClick={() => openJob(j)}>
                <span style={{ width: 52, height: 56, borderRadius: 12, background: 'var(--accent-soft)', color: 'var(--accent-text)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em' }}>{monthName(d.getMonth())}</span>
                  <span style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 500, lineHeight: 1.1 }}>{d.getDate()}</span>
                </span>
                <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{j.position}</span>
                  <span className="muted">{j.company} · {time12(d)}</span>
                  {j.notes && <span className="muted" style={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{j.notes.split('\n')[0]}</span>}
                </span>
                <span className="badge tag">{n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `In ${n} days`}</span>
              </button>
            );
          })}
          {!upcoming.length && (
            <div className="muted" style={{ padding: 28, textAlign: 'center' }}>No interviews scheduled. Move a job to Interview and add a date to see it here.</div>
          )}
        </section>
      </div>
    </main>
  );
}
