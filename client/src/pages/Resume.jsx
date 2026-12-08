import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Resume() {
  const { setUser } = useAuth();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [showText, setShowText] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    api.get('/resume')
      .then((res) => setResume(res.data.resume))
      .catch((err) => toast.error(errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const syncUser = (r) =>
    setUser((u) => ({ ...u, resume: r ? { fileName: r.fileName, uploadedAt: r.uploadedAt } : null }));

  const upload = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf') return toast.error('Please choose a PDF file');
    if (file.size > 5 * 1024 * 1024) return toast.error('File is too large (max 5 MB)');
    const form = new FormData();
    form.append('resume', file);
    setUploading(true);
    try {
      const { data } = await api.post('/resume', form);
      setResume(data.resume);
      syncUser(data.resume);
      toast.success('Resume uploaded');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const remove = async () => {
    if (!confirm('Delete your resume?')) return;
    try {
      await api.delete('/resume');
      setResume(null);
      syncUser(null);
      toast.success('Resume deleted');
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  if (loading) return <div className="center muted">Loading…</div>;

  return (
    <main className="page narrow">
      <h2>Your resume</h2>
      <p className="muted">
        Upload your resume once. Then open any job on the board and click <b>Analyse match</b> to compare them.
      </p>

      {resume && (
        <section className="panel resume-current">
          <div className="resume-file">
            <div className="file-icon">PDF</div>
            <div>
              <div className="card-title">{resume.fileName}</div>
              <div className="muted small">
                Uploaded {new Date(resume.uploadedAt).toLocaleString()} · {resume.text.length.toLocaleString()} characters read
              </div>
            </div>
            <span className="spacer" />
            <button className="btn ghost" onClick={() => setShowText(!showText)}>{showText ? 'Hide text' : 'View text'}</button>
            <button className="btn danger" onClick={remove}>Delete</button>
          </div>
          {showText && <pre className="resume-text">{resume.text}</pre>}
        </section>
      )}

      <label
        className={`dropzone ${dragOver ? 'over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); upload(e.dataTransfer.files[0]); }}
      >
        <input ref={inputRef} type="file" accept="application/pdf" hidden onChange={(e) => upload(e.target.files[0])} />
        <div className="dropzone-title">{uploading ? 'Uploading…' : resume ? 'Replace resume' : 'Upload your resume'}</div>
        <div className="muted small">Drag a PDF here or click to choose · max 5 MB</div>
      </label>
    </main>
  );
}
