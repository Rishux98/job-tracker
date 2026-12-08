import { useEffect, useMemo, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlertCircle, CheckCircle2, Copy, Eye, EyeOff, Loader2, Trash2, Upload } from 'lucide-react';
import api, { errorMessage } from '../api';
import { useAuth } from '../context/AuthContext';

const MAX_SIZE = 4 * 1024 * 1024; // Vercel accepts requests up to 4.5 MB

function ResumeThumb() {
  const line = (w, bg = '#e8e6dc', h = 3, extra = {}) => <span style={{ height: h, width: w, borderRadius: 2, background: bg, ...extra }} />;
  return (
    <div aria-hidden="true" style={{ width: 76, height: 98, flex: 'none', borderRadius: 6, background: '#fff', border: '1px solid var(--border)', boxShadow: 'var(--sh-md)', padding: '10px 9px', display: 'flex', flexDirection: 'column', gap: 5, position: 'relative', overflow: 'hidden' }}>
      {line('60%', '#3d3d3a', 6)}{line('80%', '#d1cfc5')}{line('100%', '#e8e6dc', 3, { marginTop: 4 })}{line('90%')}{line('95%')}{line('70%')}{line('85%')}
      <span style={{ position: 'absolute', right: 0, bottom: 0, padding: '2px 6px', borderTopLeftRadius: 5, background: '#c4524b', color: '#fff', fontSize: 9, fontWeight: 800, letterSpacing: '.04em' }}>PDF</span>
    </div>
  );
}

export default function Resume() {
  const { setUser } = useAuth();
  const { jobs } = useOutletContext();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [showText, setShowText] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const inputRefs = useRef([]);

  useEffect(() => {
    api.get('/resume')
      .then((res) => setResume(res.data.resume))
      .catch((err) => toast.error(errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const syncUser = (r) => setUser((u) => ({ ...u, resume: r ? { fileName: r.fileName, uploadedAt: r.uploadedAt } : null }));

  const upload = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) return setUploadError('Only PDF files are supported.');
    if (file.size > MAX_SIZE) return setUploadError(`That file is ${(file.size / 1048576).toFixed(1)} MB — the limit is 4 MB.`);
    setUploadError('');
    const form = new FormData();
    form.append('resume', file);
    setUploading(true);
    try {
      const { data } = await api.post('/resume', form);
      setResume(data.resume);
      syncUser(data.resume);
      setShowText(false);
      toast.success('Resume uploaded');
    } catch (err) {
      setUploadError(errorMessage(err));
    } finally {
      setUploading(false);
      inputRefs.current.forEach((el) => el && (el.value = ''));
    }
  };

  const remove = async () => {
    if (!confirmDelete) return setConfirmDelete(true);
    try {
      await api.delete('/resume');
      setResume(null);
      syncUser(null);
      setConfirmDelete(false);
      toast.success('Resume deleted');
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const copy = async () => {
    await navigator.clipboard?.writeText(resume.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const overview = useMemo(() => {
    const scores = jobs.map((j) => j.match?.score).filter((x) => x != null);
    const hi = scores.filter((x) => x >= 75).length;
    const mid = scores.filter((x) => x >= 50 && x < 75).length;
    const lo = scores.length - hi - mid;
    const w = (n) => (scores.length ? `${(n / scores.length) * 100}%` : '0%');
    return {
      scored: scores.length,
      avg: scores.length ? `${Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)}%` : '—',
      hi, mid, lo, hiW: w(hi), midW: w(mid), loW: w(lo),
    };
  }, [jobs]);

  // Skills that your analysed jobs ask for and your resume doesn't show.
  const gaps = useMemo(() => {
    const have = new Set((resume?.skills || []).map((s) => s.toLowerCase()));
    const tally = {};
    jobs.forEach((j) => (j.match?.missingSkills || []).forEach((k) => {
      if (!have.has(k.toLowerCase())) tally[k] = (tally[k] || 0) + 1;
    }));
    const top = Object.entries(tally).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5);
    const max = top[0]?.[1] || 1;
    return top.map(([skill, n]) => ({ skill, n, w: `${Math.round((n / max) * 100)}%` }));
  }, [jobs, resume]);

  const fileInput = (i) => (
    <input ref={(el) => (inputRefs.current[i] = el)} className="sr" type="file" accept="application/pdf,.pdf" onChange={(e) => upload(e.target.files[0])} />
  );

  if (loading) return <main className="content"><div className="skeleton" style={{ height: 220, maxWidth: 640 }} /></main>;

  const skills = resume?.skills || [];

  return (
    <main className="content fade" style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1180 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <h1 className="serif" style={{ fontSize: 28, fontWeight: 500 }}>Resume</h1>
        <p style={{ color: 'var(--text-2)', fontSize: 14 }}>Upload your resume once — JobTrackr reads its text to score every job you track.</p>
      </div>

      <div className="g-two" style={{ alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
          {resume && (
            <section className="card pop" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'flex', gap: 18, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <ResumeThumb />
                <div style={{ flex: 1, minWidth: 200, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span className="serif" style={{ fontSize: 19, fontWeight: 500, wordBreak: 'break-all' }}>{resume.fileName}</span>
                  <span className="muted">Uploaded {new Date(resume.uploadedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })} · {resume.text.length.toLocaleString()} characters read</span>
                  <span className="chip chip-ok" style={{ alignSelf: 'flex-start', marginTop: 4 }}><CheckCircle2 size={13} />Active · used for match scores</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                <button className="btn" onClick={() => setShowText(!showText)} aria-expanded={showText}>
                  {showText ? <EyeOff size={16} /> : <Eye size={16} />}{showText ? 'Hide text' : 'View text'}
                </button>
                <label className="btn" style={{ cursor: 'pointer' }}><Upload size={16} />Replace{fileInput(0)}</label>
                <div style={{ flex: 1 }} />
                <button className="btn btn-danger" onClick={remove} onBlur={() => setConfirmDelete(false)}><Trash2 size={16} />{confirmDelete ? 'Click again to delete' : 'Delete'}</button>
              </div>
              {showText && (
                <div className="fade" style={{ border: '1px solid var(--border)', borderRadius: 'var(--r-md)', overflow: 'hidden' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '10px 14px', background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                    <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--text-3)' }}>Extracted text</span>
                    <button className="btn btn-ghost" onClick={copy} style={{ height: 30, padding: '0 10px', fontSize: 13 }}><Copy size={14} />{copied ? 'Copied' : 'Copy text'}</button>
                  </div>
                  <pre style={{ margin: 0, maxHeight: 380, overflow: 'auto', padding: '22px 24px', background: 'var(--surface)', fontFamily: 'inherit', fontSize: 13.5, lineHeight: 1.75, whiteSpace: 'pre-wrap', color: 'var(--text-2)' }}>{resume.text}</pre>
                </div>
              )}
            </section>
          )}

          <label
            className={`drop ${dragOver ? 'on' : ''}`}
            style={{ padding: resume ? '28px 24px' : '56px 24px' }}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); upload(e.dataTransfer.files[0]); }}
          >
            {fileInput(1)}
            <span style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--accent-soft)', color: 'var(--accent-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {uploading ? <Loader2 className="spin" size={24} /> : <Upload size={24} />}
            </span>
            <span className="serif" style={{ fontSize: 18, fontWeight: 500 }}>{uploading ? 'Reading your resume…' : resume ? 'Upload a new version' : 'Upload your resume'}</span>
            <span className="muted">Drag &amp; drop or <span style={{ color: 'var(--accent-text)', fontWeight: 600 }}>click to browse</span></span>
            <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
              <span className="chip tag" style={{ fontWeight: 500 }}>PDF only</span>
              <span className="chip tag" style={{ fontWeight: 500 }}>Max 4 MB</span>
            </span>
          </label>
          {uploadError && (
            <div className="pop" role="alert" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 'var(--r-md)', background: 'var(--danger-soft)', color: 'var(--danger)', fontSize: 14, fontWeight: 500 }}>
              <AlertCircle size={18} style={{ flex: 'none' }} />{uploadError}
            </div>
          )}
        </div>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
          <section className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
              <h2 className="serif" style={{ fontSize: 18, fontWeight: 500 }}>Skills detected</h2>
              <span className="serif" style={{ fontSize: 24, fontWeight: 500 }}>{skills.length}</span>
            </div>
            {resume ? (
              skills.length ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{skills.map((k) => <span key={k} className="chip chip-ok">{k}</span>)}</div>
              ) : <p className="muted">No common tech skills were recognised. AI matching still reads the full text.</p>
            ) : <p className="muted">Upload a resume to see the skills JobTrackr finds in it.</p>}
          </section>

          <section className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
              <h2 className="serif" style={{ fontSize: 18, fontWeight: 500 }}>Match overview</h2>
              <span className="muted" style={{ fontSize: 12 }}>{overview.scored} job{overview.scored === 1 ? '' : 's'} scored</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span className="serif" style={{ fontSize: 36, fontWeight: 500, lineHeight: 1 }}>{overview.avg}</span>
              <span className="muted">average match</span>
            </div>
            <div className="meter" style={{ height: 10 }}>
              <span style={{ width: overview.hiW, background: 'var(--st-offer)' }} />
              <span style={{ width: overview.midW, background: 'var(--st-interview)' }} />
              <span style={{ width: overview.loW, background: 'var(--st-rejected)' }} />
            </div>
            <div className="muted" style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: 12 }}>
              {[['Strong', overview.hi, 'var(--st-offer)'], ['Partial', overview.mid, 'var(--st-interview)'], ['Weak', overview.lo, 'var(--st-rejected)']].map(([l, n, c]) => (
                <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 9, height: 9, borderRadius: 3, background: c }} />{l} {n}</span>
              ))}
            </div>
          </section>

          <section className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <h2 className="serif" style={{ fontSize: 18, fontWeight: 500 }}>Skills to add</h2>
              <p className="muted">Asked for most often in the jobs you analysed, and not on your resume yet.</p>
            </div>
            {gaps.map((g) => (
              <div key={g.skill} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 104, flex: 'none', fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis' }}>{g.skill}</span>
                <div className="meter" style={{ flex: 1 }}><span style={{ width: g.w, background: 'var(--clay)' }} /></div>
                <span className="muted" style={{ fontSize: 12, width: 52, textAlign: 'right' }}>{g.n} job{g.n === 1 ? '' : 's'}</span>
              </div>
            ))}
            {!gaps.length && <p className="muted">{overview.scored ? 'Nothing to add — your resume covers what your analysed jobs ask for.' : 'Analyse a few jobs to see which skills come up most.'}</p>}
          </section>
        </aside>
      </div>
    </main>
  );
}
