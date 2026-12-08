import { useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import toast from 'react-hot-toast';
import { Inbox, Plus } from 'lucide-react';
import api, { STATUSES, errorMessage } from '../api';
import { STATUS_META } from '../lib/format';
import JobCard from '../components/JobCard';

export default function Board() {
  const { jobs, setJobs, loading, query, setQuery, openJob, openNewJob } = useOutletContext();
  const q = query.trim().toLowerCase();

  const columns = useMemo(() => {
    const visible = q
      ? jobs.filter((j) => [j.company, j.position, j.location].some((f) => f?.toLowerCase().includes(q)))
      : jobs;
    const cols = Object.fromEntries(STATUSES.map((s) => [s.key, []]));
    visible.forEach((j) => cols[j.status]?.push(j));
    Object.values(cols).forEach((c) => c.sort((a, b) => a.order - b.order));
    return cols;
  }, [jobs, q]);

  const onDragEnd = async ({ source, destination, draggableId }) => {
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const prev = jobs;
    // Optimistic update: rebuild the order of the affected columns locally.
    const moved = jobs.find((j) => j._id === draggableId);
    const byStatus = Object.fromEntries(STATUSES.map((s) => [s.key, jobs.filter((j) => j.status === s.key).sort((a, b) => a.order - b.order)]));
    byStatus[source.droppableId] = byStatus[source.droppableId].filter((j) => j._id !== draggableId);
    byStatus[destination.droppableId].splice(destination.index, 0, { ...moved, status: destination.droppableId });
    setJobs(Object.values(byStatus).flatMap((col) => col.map((j, i) => ({ ...j, order: i }))));

    try {
      const { data } = await api.patch(`/jobs/${draggableId}/move`, { status: destination.droppableId, index: destination.index });
      setJobs((cur) => cur.map((j) => (j._id === data.job._id ? { ...j, appliedDate: data.job.appliedDate, updatedAt: data.job.updatedAt } : j)));
    } catch (err) {
      setJobs(prev);
      toast.error(errorMessage(err));
    }
  };

  return (
    <main className="content fade" style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 'none', paddingLeft: 20, paddingRight: 20 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <h1 className="serif" style={{ fontSize: 28, fontWeight: 500 }}>Board</h1>
          <p style={{ color: 'var(--text-2)', fontSize: 14 }}>
            {jobs.length} job{jobs.length === 1 ? '' : 's'} · {q ? 'drag and drop is off while searching' : 'drag cards between columns to update their status'}
          </p>
        </div>
        {q && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="badge tag" style={{ height: 30, padding: '0 12px' }}>Filtered by “{query.trim()}”</span>
            <button className="btn btn-ghost" onClick={() => setQuery('')}>Clear</button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="board">{STATUSES.map((s) => <div key={s.key} className="skeleton" style={{ height: 420 }} />)}</div>
      ) : jobs.length === 0 ? (
        <div className="card empty-state">
          <span style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--accent-soft)', color: 'var(--accent-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Inbox size={24} /></span>
          <h2 className="serif" style={{ fontSize: 20, fontWeight: 500 }}>Your board is empty</h2>
          <p className="muted" style={{ maxWidth: 380 }}>Add the first job you’re interested in. It starts in Wishlist, and you can drag it along as things move.</p>
          <button className="btn btn-primary" onClick={openNewJob}><Plus size={18} />Add your first job</button>
        </div>
      ) : (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="board">
            {STATUSES.map(({ key, label }) => (
              <Droppable droppableId={key} key={key}>
                {(provided, snapshot) => (
                  <section className={`col ${snapshot.isDraggingOver ? 'over' : ''}`} style={{ borderTopColor: STATUS_META[key].color }} aria-label={label}>
                    <header style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '2px 4px 4px' }}>
                      <span style={{ width: 9, height: 9, borderRadius: '50%', background: STATUS_META[key].color }} />
                      <h2 className="serif" style={{ fontSize: 16, fontWeight: 500 }}>{label}</h2>
                      <span className="badge tag" style={{ height: 20, padding: '0 7px', fontSize: 11 }}>{columns[key].length}</span>
                    </header>
                    <div className="col-body" ref={provided.innerRef} {...provided.droppableProps}>
                      {columns[key].map((job, index) => (
                        <Draggable draggableId={job._id} index={index} key={job._id} isDragDisabled={!!q}>
                          {(p, s) => <JobCard job={job} provided={p} snapshot={s} onOpen={openJob} />}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                      {columns[key].length === 0 && !snapshot.isDraggingOver && (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '28px 12px', border: '1.5px dashed var(--border)', borderRadius: 'var(--r-md)', textAlign: 'center', color: 'var(--text-3)' }}>
                          <Inbox size={22} />
                          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)' }}>{q ? 'No matches' : 'No jobs yet'}</span>
                          {!q && <span style={{ fontSize: 12 }}>Drag a card here</span>}
                        </div>
                      )}
                    </div>
                  </section>
                )}
              </Droppable>
            ))}
          </div>
        </DragDropContext>
      )}
    </main>
  );
}
