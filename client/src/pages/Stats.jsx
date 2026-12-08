import { useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Calendar, Sparkles, TrendingUp } from 'lucide-react';
import { STATUSES } from '../api';
import { JOB_TYPE_LABELS, STATUS_META, monthName, pct } from '../lib/format';
import { gotReply, isSubmitted, summarize } from '../lib/stats';

const BAR_AREA = 190; // px of chart height for the tallest bar

export default function Stats() {
  const { jobs, loading } = useOutletContext();
  const s = useMemo(() => summarize(jobs), [jobs]);

  const chart = useMemo(() => {
    const counts = s.months.map((m) => m.count);
    const max = Math.max(4, Math.ceil(Math.max(...counts) / 2) * 2);
    const total = counts.reduce((a, b) => a + b, 0);
    return { max, total, avg: total / 6 };
  }, [s]);

  const funnel = useMemo(() => {
    const reachedInterview = jobs.filter((j) => j.status === 'interview' || j.status === 'offer').length;
    return [
      { label: 'Applications sent', count: s.sent, color: 'var(--st-applied)' },
      { label: 'Got a reply', count: s.replied, color: 'var(--clay)' },
      { label: 'Reached interview', count: reachedInterview, color: 'var(--st-interview)' },
      { label: 'Offer', count: s.counts.offer, color: 'var(--st-offer)' },
    ].map((f) => ({ ...f, pct: pct(f.count, s.sent) }));
  }, [jobs, s]);

  const insight = useMemo(() => {
    const scored = jobs.filter((j) => isSubmitted(j) && j.match?.score != null);
    const hi = scored.filter((j) => j.match.score >= 75);
    const lo = scored.filter((j) => j.match.score < 75);
    const replies = (list) => list.filter(gotReply).length;
    const hiR = hi.length ? replies(hi) / hi.length : null;
    const loR = lo.length ? replies(lo) / lo.length : null;
    let text = 'Analyse the match for more of the jobs you apply to, to see how match scores relate to replies.';
    if (hiR != null && loR) text = `Applications with a strong resume match were ${(hiR / loR).toFixed(1)}× as likely to get a reply. Analyse the match before you apply.`;
    else if (hiR != null && loR === 0 && hiR > 0) text = 'Only applications with a strong resume match have had replies so far. Analyse the match before you apply.';
    return {
      text,
      hiRate: hiR == null ? '—' : `${Math.round(hiR * 100)}%`,
      loRate: loR == null ? '—' : `${Math.round(loR * 100)}%`,
      hiOf: `${replies(hi)} of ${hi.length}`,
      loOf: `${replies(lo)} of ${lo.length}`,
    };
  }, [jobs]);

  const types = useMemo(() => {
    const t = {};
    jobs.forEach((j) => (t[j.jobType] = (t[j.jobType] || 0) + 1));
    return Object.entries(t).sort((a, b) => b[1] - a[1]);
  }, [jobs]);

  if (loading) {
    return <main className="content"><div className="g-tiles">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton" style={{ height: 140 }} />)}</div></main>;
  }

  const first = s.months[0], last = s.months[5];
  const range = `${monthName(first.month)}${first.year !== last.year ? ` ${first.year}` : ''} – ${monthName(last.month)} ${last.year}`;
  const rate = s.responseRate == null ? '—' : `${s.responseRate}%`;
  const ticks = [chart.max, chart.max / 2, 0];

  return (
    <main className="content fade" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <h1 className="serif" style={{ fontSize: 28, fontWeight: 500 }}>Stats</h1>
          <p style={{ color: 'var(--text-2)', fontSize: 14 }}>How your search is going, based on {s.total} tracked job{s.total === 1 ? '' : 's'}.</p>
        </div>
        <span className="badge tag" style={{ height: 32, padding: '0 12px', gap: 6 }}><Calendar size={14} />{range}</span>
      </div>

      <div className="g-tiles">
        {STATUSES.map(({ key, label }) => {
          const p = pct(s.counts[key], s.total);
          return (
            <div key={key} className="card lift stat" style={{ gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: STATUS_META[key].color }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)' }}>{label}</span>
              </div>
              <span className="serif" style={{ fontSize: 34, fontWeight: 500, lineHeight: 1 }}>{s.counts[key]}</span>
              <div className="meter"><span style={{ width: `${p}%`, background: STATUS_META[key].color }} /></div>
              <span className="muted" style={{ fontSize: 12 }}>{p}% of all jobs</span>
            </div>
          );
        })}
        <div className="card lift stat" style={{ gap: 10, background: 'var(--accent-soft)', borderColor: 'color-mix(in srgb, var(--clay) 35%, var(--border))' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent-text)' }}><TrendingUp size={14} /><span style={{ fontSize: 13, fontWeight: 600 }}>Response rate</span></div>
          <span className="serif" style={{ fontSize: 34, fontWeight: 500, lineHeight: 1 }}>{rate}</span>
          <div className="meter" style={{ background: 'color-mix(in srgb, var(--clay) 18%, var(--surface))' }}><span style={{ width: `${s.responseRate || 0}%`, background: 'var(--clay)' }} /></div>
          <span className="muted" style={{ fontSize: 12 }}>{s.sent ? `${s.replied} of ${s.sent} applications got a reply` : 'No applications sent yet'}</span>
        </div>
      </div>

      <div className="g-two">
        <section className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <h2 className="serif" style={{ fontSize: 18, fontWeight: 500 }}>Applications per month</h2>
              <p className="muted">{chart.total} application{chart.total === 1 ? '' : 's'} sent in the last 6 months</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
              <span className="serif" style={{ fontSize: 24, fontWeight: 500, lineHeight: 1 }}>{chart.avg.toFixed(1)}</span>
              <span className="muted" style={{ fontSize: 12 }}>avg per month</span>
            </div>
          </div>
          <div style={{ position: 'relative', height: 250, paddingLeft: 28 }} role="img" aria-label={`Applications per month: ${s.months.map((m) => `${monthName(m.month)} ${m.count}`).join(', ')}`}>
            {ticks.map((v) => (
              <div key={v} style={{ position: 'absolute', left: 0, right: 0, bottom: 24 + (v / chart.max) * BAR_AREA - 7, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="muted" style={{ width: 20, textAlign: 'right', fontSize: 11 }}>{v}</span>
                <span style={{ flex: 1, height: 1, background: 'var(--border)' }} />
              </div>
            ))}
            {chart.total > 0 && <div style={{ position: 'absolute', left: 36, right: 0, bottom: 24 + (chart.avg / chart.max) * BAR_AREA, borderTop: '1.5px dashed var(--clay)', opacity: 0.7 }} />}
            <div style={{ position: 'absolute', left: 36, right: 0, top: 0, bottom: 24, display: 'flex', alignItems: 'flex-end', gap: '4%', padding: '0 2%' }}>
              {s.months.map((m, k) => (
                <div key={`${m.year}-${m.month}`} className="barcol" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: 6, height: '100%', position: 'relative' }}>
                  <span className="bar-v" style={{ fontSize: 12, fontWeight: 700, padding: '2px 7px', borderRadius: 6, background: 'var(--surface-2)' }}>{m.count}</span>
                  <div className="bar" style={{ width: '100%', maxWidth: 56, height: Math.round((m.count / chart.max) * BAR_AREA), borderRadius: '9px 9px 3px 3px', background: k === 5 ? 'var(--clay)' : 'color-mix(in srgb, var(--clay) 40%, var(--surface-2))' }} />
                  <span className="muted" style={{ position: 'absolute', bottom: -22, fontSize: 12, fontWeight: 500 }}>{monthName(m.month)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="muted" style={{ display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: 12 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: 'var(--clay)' }} />This month</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: 'color-mix(in srgb, var(--clay) 40%, var(--surface-2))' }} />Previous months</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 14, borderTop: '1.5px dashed var(--clay)' }} />Average</span>
          </div>
        </section>

        <section className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <h2 className="serif" style={{ fontSize: 18, fontWeight: 500 }}>Pipeline</h2>
            <p className="muted">How far your applications get</p>
          </div>
          {funnel.map((f) => (
            <div key={f.label} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>{f.label}</span>
                <span style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                  <span className="serif" style={{ fontSize: 20, fontWeight: 500 }}>{f.count}</span>
                  <span className="muted" style={{ fontSize: 12, minWidth: 34, textAlign: 'right' }}>{f.pct}%</span>
                </span>
              </div>
              <div style={{ height: 12, borderRadius: 999, background: 'var(--surface-2)', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${Math.max(f.pct, 2)}%`, borderRadius: 999, background: f.color, transition: 'width .8s cubic-bezier(.2,.7,.2,1)' }} />
              </div>
            </div>
          ))}
          <p className="muted" style={{ fontSize: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>Percentages are of the {s.sent} applications you sent.</p>
        </section>
      </div>

      <div className="g-two">
        <section className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <span className="stat-ic" style={{ background: 'var(--accent-soft)', color: 'var(--accent-text)', width: 36, height: 36 }}><Sparkles size={18} /></span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <h2 className="serif" style={{ fontSize: 18, fontWeight: 500 }}>Resume match vs replies</h2>
              <p style={{ fontSize: 14, lineHeight: 1.55, color: 'var(--text-2)' }}>{insight.text}</p>
            </div>
          </div>
          <div className="f2" style={{ gap: 16 }}>
            <div style={{ padding: 16, borderRadius: 'var(--r-md)', background: 'var(--success-soft)', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--success)' }}>75%+ match</span>
              <span className="serif" style={{ fontSize: 30, fontWeight: 500, lineHeight: 1.1 }}>{insight.hiRate}</span>
              <span className="muted" style={{ fontSize: 12 }}>reply rate · {insight.hiOf}</span>
            </div>
            <div style={{ padding: 16, borderRadius: 'var(--r-md)', background: 'var(--surface-2)', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>Below 75% match</span>
              <span className="serif" style={{ fontSize: 30, fontWeight: 500, lineHeight: 1.1 }}>{insight.loRate}</span>
              <span className="muted" style={{ fontSize: 12 }}>reply rate · {insight.loOf}</span>
            </div>
          </div>
        </section>
        <section className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <h2 className="serif" style={{ fontSize: 18, fontWeight: 500 }}>By job type</h2>
            <p className="muted">What you’re applying for</p>
          </div>
          {types.map(([type, n]) => (
            <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ width: 92, fontSize: 13, fontWeight: 600, flex: 'none' }}>{JOB_TYPE_LABELS[type] || type}</span>
              <div className="meter" style={{ flex: 1, height: 10 }}><span style={{ width: `${pct(n, s.total)}%`, background: 'var(--st-applied)' }} /></div>
              <span className="serif" style={{ fontSize: 18, fontWeight: 500, width: 28, textAlign: 'right' }}>{n}</span>
            </div>
          ))}
          {!types.length && <p className="muted">No jobs yet.</p>}
        </section>
      </div>
    </main>
  );
}
