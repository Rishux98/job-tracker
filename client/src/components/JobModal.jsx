import { useState } from 'react';
import { STATUSES, JOB_TYPES } from '../api';
import MatchPanel from './MatchPanel';

const EMPTY = {
  company: '', position: '', location: '', jobType: 'full-time', status: 'wishlist',
  jobUrl: '', salary: '', description: '', notes: '', appliedDate: '',
};

export default function JobModal({ job, hasResume, onClose, onSave, onDelete, onAnalyze }) {
  const [form, setForm] = useState(() =>
    job ? { ...EMPTY, ...job, appliedDate: job.appliedDate ? job.appliedDate.slice(0, 10) : '' } : EMPTY
  );
  const [saving, setSaving] = useState(false);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, appliedDate: form.appliedDate || undefined };
    try {
      await onSave(payload);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <form className="modal" onMouseDown={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>{job ? 'Edit job' : 'Add job'}</h2>
        <div className="grid">
          <label>Company*<input name="company" value={form.company} onChange={set} required /></label>
          <label>Position*<input name="position" value={form.position} onChange={set} required /></label>
          <label>Location<input name="location" value={form.location} onChange={set} /></label>
          <label>Salary<input name="salary" value={form.salary} onChange={set} placeholder="e.g. 12 LPA" /></label>
          <label>Status
            <select name="status" value={form.status} onChange={set}>
              {STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
          </label>
          <label>Job type
            <select name="jobType" value={form.jobType} onChange={set}>
              {JOB_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label>Job URL<input name="jobUrl" type="url" value={form.jobUrl} onChange={set} /></label>
          <label>Applied on<input name="appliedDate" type="date" value={form.appliedDate} onChange={set} /></label>
        </div>
        <label>Job description<textarea name="description" rows={4} value={form.description} onChange={set} /></label>
        <label>Notes<textarea name="notes" rows={3} value={form.notes} onChange={set} /></label>
        {form.jobUrl && job && <a href={form.jobUrl} target="_blank" rel="noreferrer">Open job posting ↗</a>}
        {job && (
          <MatchPanel
            job={job}
            hasResume={hasResume}
            onAnalyze={() => onAnalyze({ ...form, appliedDate: form.appliedDate || undefined })}
          />
        )}
        <div className="modal-actions">
          {job && <button type="button" className="btn danger" onClick={() => onDelete(job._id)}>Delete</button>}
          <span className="spacer" />
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </div>
  );
}
