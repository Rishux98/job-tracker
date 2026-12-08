import { useCallback, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { BarChart3, ChevronDown, FileText, LayoutDashboard, LogOut, Plus, Search, SquareKanban } from 'lucide-react';
import api, { errorMessage } from '../api';
import { useAuth } from '../context/AuthContext';
import { Brand, SocialLinks, ThemeToggle } from './ui';
import JobModal from './JobModal';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/board', label: 'Board', Icon: SquareKanban },
  { to: '/stats', label: 'Stats', Icon: BarChart3 },
  { to: '/resume', label: 'Resume', Icon: FileText },
];

// The signed-in part of the app: sidebar, top bar and footer around each page.
// It loads the jobs once and shares them (and the job modal) with every page through the Outlet context.
export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(null); // null | 'new' | job
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    api.get('/jobs')
      .then((res) => setJobs(res.data.jobs))
      .catch((err) => toast.error(errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e) => !menuRef.current?.contains(e.target) && setMenuOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menuOpen]);

  const replaceJob = useCallback((job) => setJobs((cur) => cur.map((j) => (j._id === job._id ? job : j))), []);

  // Creates or updates a job; returns the saved job.
  const saveJob = async (id, payload) => {
    if (id) {
      const { data } = await api.patch(`/jobs/${id}`, payload);
      replaceJob(data.job);
      return data.job;
    }
    const { data } = await api.post('/jobs', payload);
    setJobs((cur) => [...cur, data.job]);
    return data.job;
  };

  const deleteJob = async (id) => {
    await api.delete(`/jobs/${id}`);
    setJobs((cur) => cur.filter((j) => j._id !== id));
  };

  // Compares the saved job's description with the user's resume.
  const analyzeJob = async (id) => {
    const { data } = await api.post(`/jobs/${id}/match`);
    replaceJob(data.job);
    return data.job;
  };

  const onSearch = (e) => {
    setQuery(e.target.value);
    if (e.target.value && pathname !== '/board') navigate('/board');
  };

  const name = user?.name || 'there';
  const initials = name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="shell">
      <nav className="side" aria-label="Main">
        <div className="brand" style={{ padding: '2px 6px 18px' }}><Brand /></div>
        {NAV.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `nav ${isActive ? 'on' : ''}`} aria-label={label} style={{ textDecoration: 'none' }}>
            <Icon size={20} /><span className="lbl">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="main">
        <header className="top">
          <label className="search">
            <Search size={16} />
            <input className="input" type="search" placeholder="Search jobs or companies…" aria-label="Search jobs" value={query} onChange={onSearch} />
          </label>
          <div style={{ flex: 1 }} />
          <button className="btn btn-primary" onClick={() => setModal('new')} aria-label="Add job">
            <Plus size={18} /><span className="hide-sm">Add job</span>
          </button>
          <ThemeToggle />
          <div style={{ position: 'relative' }} ref={menuRef}>
            <button className="btn btn-ghost" onClick={() => setMenuOpen(!menuOpen)} aria-label="Account menu" aria-expanded={menuOpen} style={{ padding: '0 8px 0 4px' }}>
              {user?.avatar ? (
                <img className="avatar" src={user.avatar} alt="" referrerPolicy="no-referrer" />
              ) : (
                <span style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--accent-soft)', color: 'var(--accent-text)', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{initials}</span>
              )}
              <span className="hide-sm">{name.split(' ')[0]}</span>
              <ChevronDown size={16} />
            </button>
            {menuOpen && (
              <div className="card pop" style={{ position: 'absolute', right: 0, top: 48, zIndex: 40, width: 230, padding: 6, boxShadow: 'var(--sh-lg)' }}>
                <div style={{ padding: '10px 10px 12px', borderBottom: '1px solid var(--border)', marginBottom: 6 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{user?.name}</div>
                  <div className="muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</div>
                </div>
                <button className="menu-item" onClick={logout} style={{ color: 'var(--danger)' }}><LogOut size={16} />Log out</button>
              </div>
            )}
          </div>
        </header>

        <Outlet context={{ jobs, setJobs, loading, query, setQuery, openJob: setModal, openNewJob: () => setModal('new') }} />

        <footer style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', padding: '16px 28px', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <span className="muted">© {new Date().getFullYear()} JobTrackr · Designed &amp; built by Rishav</span>
          <div style={{ flex: 1 }} />
          <SocialLinks />
        </footer>
      </div>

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
    </div>
  );
}
