import { useState } from 'react';
import { Link } from 'react-router-dom';

export const scoreLevel = (score) => (score >= 75 ? 'high' : score >= 50 ? 'mid' : 'low');

export default function MatchPanel({ job, hasResume, onAnalyze }) {
  const [busy, setBusy] = useState(false);
  const match = job.match;

  const run = async () => {
    setBusy(true);
    try {
      await onAnalyze();
    } finally {
      setBusy(false);
    }
  };

  if (!hasResume) {
    return (
      <section className="match-panel">
        <h3>Resume match</h3>
        <p className="muted small">
          <Link to="/resume">Upload your resume</Link> to see how well it matches this job.
        </p>
      </section>
    );
  }

  return (
    <section className="match-panel">
      <div className="match-header">
        <h3>Resume match</h3>
        <button type="button" className="btn small-btn" onClick={run} disabled={busy}>
          {busy ? 'Analysing…' : match?.score != null ? 'Re-analyse' : 'Analyse match'}
        </button>
      </div>

      {!match?.score && match?.score !== 0 && !busy && (
        <p className="muted small">Compare your resume with this job's description to get a match score and tips.</p>
      )}
      {busy && <p className="muted small">Comparing your resume with the job description…</p>}

      {match?.score != null && !busy && (
        <>
          <div className="match-top">
            <div className={`score-ring ${scoreLevel(match.score)}`} style={{ '--p': match.score }}>
              <span>{match.score}%</span>
            </div>
            <div>
              <p className="match-summary">{match.summary}</p>
              <p className="muted small">
                {match.source === 'ai' ? 'AI analysis' : 'Keyword match'} · {new Date(match.analyzedAt).toLocaleString()}
              </p>
            </div>
          </div>
          {match.note && <p className="match-note small">{match.note}</p>}

          {match.matchedSkills?.length > 0 && (
            <div className="skill-group">
              <div className="skill-label">You have</div>
              <div className="chips">{match.matchedSkills.map((s) => <span key={s} className="chip ok">{s}</span>)}</div>
            </div>
          )}
          {match.missingSkills?.length > 0 && (
            <div className="skill-group">
              <div className="skill-label">Missing</div>
              <div className="chips">{match.missingSkills.map((s) => <span key={s} className="chip miss">{s}</span>)}</div>
            </div>
          )}
          {match.suggestions?.length > 0 && (
            <div className="skill-group">
              <div className="skill-label">Tips</div>
              <ul className="tips">{match.suggestions.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          )}
        </>
      )}
    </section>
  );
}
