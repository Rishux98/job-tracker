import { scoreLevel } from './MatchPanel';

export default function JobCard({ job, onClick, provided, snapshot }) {
  return (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      {...provided.dragHandleProps}
      className={`card ${snapshot.isDragging ? 'dragging' : ''}`}
      onClick={onClick}
    >
      <div className="card-head">
        <div className="card-title">{job.position}</div>
        {job.match?.score != null && (
          <span className={`score-badge ${scoreLevel(job.match.score)}`} title="Resume match score">
            {job.match.score}%
          </span>
        )}
      </div>
      <div className="card-company">{job.company}</div>
      <div className="card-meta">
        {job.location && <span>{job.location}</span>}
        <span className="tag">{job.jobType}</span>
      </div>
      {job.appliedDate && (
        <div className="card-date muted">Applied {new Date(job.appliedDate).toLocaleDateString()}</div>
      )}
    </div>
  );
}
