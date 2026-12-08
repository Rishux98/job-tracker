import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlertCircle, Check, ExternalLink, Loader2, Sparkles, Trash2, X } from 'lucide-react';
import { STATUSES, JOB_TYPES, errorMessage } from '../api';
import { JOB_TYPE_LABELS, tier, tierLabel, toLocalInput } from '../lib/format';
import { CompanyLogo } from './ui';

const EMPTY = {
  company: '', position: '', location: '', jobType: 'full-time', status: 'wishlist',
  jobUrl: '', salary: '', description: '', notes: '', appliedDate: '', interviewDate: '',
};

const toForm = (job) => ({
  ...EMPTY,
  ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, job[k] ?? EMPTY[k]])),
  appliedDate: job.appliedDate ? job.appliedDate.slice(0, 10) : '',
  interviewDate: toLocalInput(job.interviewDate),
});

const toPayload = (form) => ({
  ...form,
  interviewDate: form.interviewDate ? new Date(form.interviewDate).toISOString() : '',
});

const RING = 251.3; // circumference of the r=40 score ring
const ringColor = { hi: 'var(--success)', mid: 'var(--warning)', lo: 'var(--danger)' };
const H4 = ({ children }) => (
  <h4 style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--text-3)' }}>{children}</h4>
);

export default function JobModal({ job, hasResume, onClose, onSave, onDelete, onAnalyze }) {
  const [current, setCurrent] = useState(job); // the saved job (null until a new job is saved)
  const [form, setForm] = useState(() => (job ? toForm(job) : EMPTY));
  const [saving, setSaving] = useState(false);
  const [analysing, setAnalysing] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const set = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const valid = () => {
    if (!form.company.trim() || !form.position.trim()) {
      setError('Company and position are required.');
      return false;
    }
    return true;
  };

  const save = async (e) => {
    e?.preventDefault();
    if (!valid()) return;
    setSaving(true);
    try {
      await onSave(current?._id, toPayload(form));
      toast.success(current ? 'Job updated' : 'Job added');
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const analyse = async () => {
    if (!valid()) return;
    if (form.description.trim().length < 50) {
      setMsg('Paste the job description (at least 50 characters) first.');
      return;
    }
    setMsg('');
    setAnalysing(true);
    try {
      // Save first, so a description that was just pasted is the one compared.
      const saved = await onSave(current?._id, toPayload(form));
      setCurrent(saved);
      const updated = await onAnalyze(saved._id);
      setCurrent(updated);
      if (updated.match?.note) setMsg(updated.match.note);
    } catch (err) {
      setMsg(errorMessage(err));
    } finally {
      setAnalysing(false);
    }
  };

  const remove = async () => {
    if (!confirmDelete) return setConfirmDelete(true);
    try {
      await onDelete(current._id);
      toast.success('Job deleted');
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const match = current?.match?.score != null ? current.match : null;
  const t = match && tier(match.score);
  const title = current ? 'Edit job' : 'Add job';

  return (
    <div className="fade" onMouseDown={(e) => e.target === e.currentTarget && onClose()} style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'var(--overlay)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="card pop modal" role="dialog" aria-modal="true" aria-label={title} style={{ width: '100%', maxWidth: 1040, maxHeight: 'calc(100% - 16px)', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: 'var(--sh-lg)', borderRadius: 'var(--r-xl)' }}>
        <header style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '18px 22px', borderBottom: '1px solid var(--border)' }}>
          {form.company ? <CompanyLogo name={form.company} size={40} radius={11} font={16} className="" /> : (
            <span style={{ width: 40, height: 40, borderRadius: 11, background: 'var(--accent)', color: '#fff', fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>?</span>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 className="serif" style={{ fontSize: 17, fontWeight: 500 }}>{title}</h2>
            <p className="muted">{current ? `${form.position || 'Untitled'} at ${form.company || '—'}` : 'Track a new application'}</p>
          </div>
          {current?.jobUrl && (
            <a className="btn btn-ghost hide-sm" href={current.jobUrl} target="_blank" rel="noopener noreferrer" style={{ height: 34, fontSize: 13 }}>
              <ExternalLink size={15} />Open posting
            </a>
          )}
          <button className="btn btn-ghost icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </header>

        <div className="m-grid" style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
          <form id="job-form" onSubmit={save} style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="f2">
              <label className="field">Company *<input className="input" name="company" value={form.company} onChange={set} placeholder="e.g. Razorpay" autoFocus={!current} /></label>
              <label className="field">Position *<input className="input" name="position" value={form.position} onChange={set} placeholder="e.g. Frontend Engineer" /></label>
              <label className="field">Location<input className="input" name="location" value={form.location} onChange={set} placeholder="City or Remote" /></label>
              <label className="field">Salary<input className="input" name="salary" value={form.salary} onChange={set} placeholder="e.g. ₹24–30 LPA" /></label>
              <label className="field">Status
                <select className="input" name="status" value={form.status} onChange={set}>
                  {STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                </select>
              </label>
              <label className="field">Job type
                <select className="input" name="jobType" value={form.jobType} onChange={set}>
                  {JOB_TYPES.map((t) => <option key={t} value={t}>{JOB_TYPE_LABELS[t]}</option>)}
                </select>
              </label>
              <label className="field">Job URL<input className="input" name="jobUrl" type="url" value={form.jobUrl} onChange={set} placeholder="https://" /></label>
              <label className="field">Applied date<input className="input" name="appliedDate" type="date" value={form.appliedDate} onChange={set} /></label>
            </div>
            {form.status === 'interview' && (
              <label className="field">Interview date &amp; time<input className="input" name="interviewDate" type="datetime-local" value={form.interviewDate} onChange={set} /></label>
            )}
            <label className="field">Job description<textarea className="input" name="description" rows={6} value={form.description} onChange={set} placeholder="Paste the full job description here" /></label>
            <label className="field">Notes<textarea className="input" name="notes" rows={3} value={form.notes} onChange={set} placeholder="Recruiter name, referral, prep notes…" /></label>
            {error && <p role="alert" style={{ color: 'var(--danger)', fontSize: 13, fontWeight: 500 }}>{error}</p>}
          </form>

          <aside style={{ padding: 22, background: 'var(--surface-2)', borderLeft: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <h3 className="serif" style={{ fontSize: 15, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8 }}><Sparkles size={18} />Resume match</h3>
              {match && hasResume && !analysing && <button className="btn" onClick={analyse} style={{ height: 34, fontSize: 13 }}>Re-analyse</button>}
            </div>

            {!hasResume && (
              <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--text-2)' }}>
                <Link className="link" to="/resume" onClick={onClose}>Upload your resume</Link> to see how well it matches this job.
              </p>
            )}

            {analysing && (
              <div className="muted" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '48px 0', textAlign: 'center' }}>
                <Loader2 className="spin" size={28} />Comparing the job description with your resume…
              </div>
            )}

            {hasResume && !match && !analysing && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start', padding: '8px 0' }}>
                <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--text-2)' }}>
                  Compare this job’s description with your resume to see a match score, the skills you have, what’s missing and how to improve.
                </p>
                <button className="btn btn-primary" onClick={analyse}><Sparkles size={16} />Analyse match</button>
              </div>
            )}

            {msg && (
              <div role="status" style={{ display: 'flex', gap: 8, alignItems: 'flex-start', padding: '10px 12px', borderRadius: 'var(--r-sm)', background: 'var(--warning-soft)', color: 'var(--warning)', fontSize: 13, fontWeight: 500 }}>
                <AlertCircle size={16} style={{ flex: 'none', marginTop: 1 }} /><span>{msg}</span>
              </div>
            )}

            {match && !analysing && (
              <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ position: 'relative', width: 96, height: 96, flex: 'none' }}>
                    <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
                      <circle cx="48" cy="48" r="40" style={{ fill: 'none', stroke: 'var(--border)', strokeWidth: 9 }} />
                      <circle className="ring" cx="48" cy="48" r="40" transform="rotate(-90 48 48)" style={{ fill: 'none', strokeWidth: 9, strokeLinecap: 'round', strokeDasharray: `${((RING * match.score) / 100).toFixed(1)} 999`, stroke: ringColor[t] }} />
                    </svg>
                    <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-serif)', fontSize: 24, fontWeight: 500 }}>{match.score}%</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span className={`badge sc-${t}`}>{tierLabel[t]}</span>
                      <span className="badge tag">{match.source === 'ai' ? 'AI analysis' : 'Keyword match'}</span>
                    </span>
                    <p style={{ fontSize: 13, lineHeight: 1.55, color: 'var(--text-2)' }}>{match.summary}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <H4>You have</H4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {match.matchedSkills?.length ? match.matchedSkills.map((k) => <span key={k} className="badge chip-ok" style={{ gap: 4 }}><Check size={12} />{k}</span>) : <span className="muted">None found yet.</span>}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <H4>Missing</H4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {match.missingSkills?.length ? match.missingSkills.map((k) => <span key={k} className="badge chip-miss" style={{ gap: 4 }}><X size={12} />{k}</span>) : <span className="muted">Nothing missing — nice.</span>}
                  </div>
                </div>
                {match.suggestions?.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <H4>Tips to improve</H4>
                    <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, lineHeight: 1.55, color: 'var(--text-2)' }}>
                      {match.suggestions.map((tip) => <li key={tip}>{tip}</li>)}
                    </ol>
                  </div>
                )}
                {match.analyzedAt && <p className="muted" style={{ fontSize: 12 }}>Analysed {new Date(match.analyzedAt).toLocaleString()}</p>}
              </div>
            )}
          </aside>
        </div>

        <footer style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 22px', borderTop: '1px solid var(--border)', flexWrap: 'wrap' }}>
          {current && <button className="btn btn-danger" onClick={remove} onBlur={() => setConfirmDelete(false)}><Trash2 size={16} />{confirmDelete ? 'Click again to delete' : 'Delete'}</button>}
          <div style={{ flex: 1 }} />
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" type="submit" form="job-form" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </footer>
      </div>
    </div>
  );
}
