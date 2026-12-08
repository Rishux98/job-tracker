import { useEffect, useMemo, useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import toast from 'react-hot-toast';
import api, { STATUSES, errorMessage } from '../api';
import JobCard from '../components/JobCard';
import JobModal from '../components/JobModal';
import { useAuth } from '../context/AuthContext';

export default function Board() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | 'new' | job object

  useEffect(() => {
    api.get('/jobs')
      .then((res) => setJobs(res.data.jobs))
      .catch((err) => toast.error(errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const columns = useMemo(() => {
    const q = search.trim().toLowerCase();
    const visible = q
      ? jobs.filter((j) => [j.company, j.position, j.location].some((f) => f?.toLowerCase().includes(q)))
      : jobs;
    const cols = Object.fromEntries(STATUSES.map((s) => [s.key, []]));
    visible.forEach((j) => cols[j.status]?.push(j));
    Object.values(cols).forEach((c) => c.sort((a, b) => a.order - b.order));
    return cols;
  }, [jobs, search]);

  const onDragEnd = async ({ source, destination, draggableId }) => {
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const prev = jobs;
    // Optimistic update: rebuild orders for the affected columns locally.
    const moved = jobs.find((j) => j._id === draggableId);
    const from = STATUSES.reduce((acc, s) => ({ ...acc, [s.key]: jobs.filter((j) => j.status === s.key).sort((a, b) => a.order - b.order) }), {});
    from[source.droppableId] = from[source.droppableId].filter((j) => j._id !== draggableId);
    from[destination.droppableId].splice(destination.index, 0, { ...moved, status: destination.droppableId });
    setJobs(Object.values(from).flatMap((col) => col.map((j, i) => ({ ...j, order: i }))));

    try {
      const { data } = await api.patch(`/jobs/${draggableId}/move`, {
        status: destination.droppableId,
        index: destination.index,
      });
      setJobs((cur) => cur.map((j) => (j._id === data.job._id ? { ...j, appliedDate: data.job.appliedDate } : j)));
    } catch (err) {
      setJobs(prev);
      toast.error(errorMessage(err));
    }
  };

  const saveJob = async (payload) => {
    try {
      if (modal === 'new') {
        const { data } = await api.post('/jobs', payload);
        setJobs((cur) => [...cur, data.job]);
        toast.success('Job added');
      } else {
        const { data } = await api.patch(`/jobs/${modal._id}`, payload);
        setJobs((cur) => cur.map((j) => (j._id === data.job._id ? data.job : j)));
        toast.success('Job updated');
      }
      setModal(null);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const deleteJob = async (id) => {
    if (!confirm('Delete this job?')) return;
    try {
      await api.delete(`/jobs/${id}`);
      setJobs((cur) => cur.filter((j) => j._id !== id));
      setModal(null);
      toast.success('Job deleted');
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  // Saves any unsaved edits first (e.g. a description just pasted), then runs the match.
  const analyzeJob = async (payload) => {
    try {
      await api.patch(`/jobs/${modal._id}`, payload);
      const { data } = await api.post(`/jobs/${modal._id}/match`);
      setJobs((cur) => cur.map((j) => (j._id === data.job._id ? data.job : j)));
      setModal(data.job);
      if (data.job.match.note) toast(data.job.match.note, { icon: 'ℹ️', duration: 6000 });
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  if (loading) return <div className="center muted">Loading jobs…</div>;

  return (
    <main className="page">
      <div className="toolbar">
        <input className="search" placeholder="Search company, role or location…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn" onClick={() => setModal('new')}>+ Add job</button>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="board">
          {STATUSES.map(({ key, label }) => (
            <Droppable droppableId={key} key={key}>
              {(provided, snapshot) => (
                <section className={`column col-${key} ${snapshot.isDraggingOver ? 'over' : ''}`}>
                  <h3>{label} <span className="count">{columns[key].length}</span></h3>
                  <div className="column-body" ref={provided.innerRef} {...provided.droppableProps}>
                    {columns[key].map((job, index) => (
                      <Draggable draggableId={job._id} index={index} key={job._id} isDragDisabled={!!search}>
                        {(p, s) => <JobCard job={job} provided={p} snapshot={s} onClick={() => setModal(job)} />}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                    {columns[key].length === 0 && <p className="empty muted">No jobs</p>}
                  </div>
                </section>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>
      {search && <p className="muted small">Drag and drop is turned off while searching.</p>}

      {modal && (
        <JobModal
          key={modal === 'new' ? 'new' : modal._id}
          job={modal === 'new' ? null : modal}
          hasResume={!!user?.resume}
          onClose={() => setModal(null)}
          onSave={saveJob}
          onDelete={deleteJob}
          onAnalyze={analyzeJob}
        />
      )}
    </main>
  );
}
