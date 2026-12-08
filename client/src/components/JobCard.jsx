import { ArrowUpRight, Calendar, Clock, MapPin } from 'lucide-react';
import { JOB_TYPE_LABELS, daysAgo, shortDate, tier, time12 } from '../lib/format';
import { CompanyLogo, MiniRing } from './ui';

export default function JobCard({ job, onOpen, provided, snapshot }) {
  const score = job.match?.score;
  const hasScore = score != null;
  const sent = job.status !== 'wishlist';
  const open = () => onOpen(job);
  // While dragging, the card's own hover transition must not fight the drag library's movement.
  const dragStyle = snapshot.isDragging && !snapshot.isDropAnimating ? { transition: 'none', animation: 'none' } : {};

  return (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      {...provided.dragHandleProps}
      role="button"
      tabIndex={0}
      aria-label={`${job.position} at ${job.company}`}
      className={`job ${snapshot.isDragging ? 'dragging' : ''}`}
      onClick={open}
      onKeyDown={(e) => e.key === 'Enter' && open()}
      style={{ ...provided.draggableProps.style, ...dragStyle }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%' }}>
        <CompanyLogo name={job.company} />
        <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{job.company}</span>
          <span className="muted" style={{ fontSize: 12 }}>{daysAgo(job.appliedDate || job.createdAt)}</span>
        </span>
        <ArrowUpRight className="go" size={16} />
      </span>
      <span className="pos serif" style={{ fontSize: 16, fontWeight: 500, lineHeight: 1.3 }}>{job.position}</span>
      {job.location && (
        <span className="muted" style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, minWidth: 0 }}>
          <MapPin size={13} style={{ flex: 'none' }} /><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{job.location}</span>
        </span>
      )}
      <span style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        <span className={`chip sc-${hasScore ? tier(score) : 'none'}`} title="Resume match score">
          {hasScore && <MiniRing score={score} />}{hasScore ? `${score}% match` : 'Not analysed'}
        </span>
        <span className="chip tag" style={{ fontWeight: 500 }}>{JOB_TYPE_LABELS[job.jobType] || job.jobType}</span>
        {job.salary && <span className="chip tag" style={{ fontWeight: 500 }}>{job.salary}</span>}
      </span>
      {job.status === 'interview' && job.interviewDate && (
        <span className="chip" style={{ alignSelf: 'flex-start', background: 'var(--warning-soft)', color: 'var(--warning)' }}>
          <Clock size={13} />{shortDate(job.interviewDate)} · {time12(job.interviewDate)}
        </span>
      )}
      <span className="muted" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, paddingTop: 10, borderTop: '1px solid var(--border)', width: '100%' }}>
        <Calendar size={13} />{sent && job.appliedDate ? `Applied ${shortDate(job.appliedDate)}` : `Saved ${shortDate(job.createdAt)}`}
      </span>
    </div>
  );
}
