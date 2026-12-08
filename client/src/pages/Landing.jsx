import { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, BarChart3, LogIn, Sparkles, SquareKanban } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Brand, CompanyLogo, SocialLinks, ThemeToggle } from '../components/ui';

// Sample cards for the board preview in the hero.
const PREVIEW = [
  { label: 'Wishlist', color: 'var(--st-wishlist)', jobs: [['Zomato', 'Product Engineer', 60], ['Stripe', 'Software Engineer', null]] },
  { label: 'Applied', color: 'var(--st-applied)', jobs: [['Swiggy', 'SDE II', 67], ['Google', 'Software Engineer, L3', 71]] },
  { label: 'Interview', color: 'var(--st-interview)', jobs: [['Razorpay', 'Frontend Engineer', 83], ['CRED', 'React Developer', 78]] },
  { label: 'Offer', color: 'var(--st-offer)', jobs: [['Atlassian', 'Frontend Developer', 83]] },
];
const tierCls = (s) => (s == null ? 'sc-none' : s >= 75 ? 'sc-hi' : s >= 50 ? 'sc-mid' : 'sc-lo');

const FEATURES = [
  { Icon: SquareKanban, title: 'Kanban board', text: 'Drag applications between Wishlist, Applied, Interview, Offer and Rejected. Every card shows the company, dates and match score.' },
  { Icon: Sparkles, title: 'AI resume match score', text: 'Paste a job description to get a match score, the skills you have, the ones you’re missing and tips to close the gap.' },
  { Icon: BarChart3, title: 'Stats dashboard', text: 'See your response rate, interviews and offers at a glance, plus how many applications you sent each month.' },
  { Icon: LogIn, title: 'Google sign-in', text: 'Sign in with your Google account in one click, or use email and password. Your board syncs across devices.' },
];

const STEPS = [
  ['Save jobs you like', 'Add a role with its link and description. It lands in your Wishlist until you’re ready to apply.'],
  ['Track every stage', 'Drag the card to Applied, Interview, Offer or Rejected as things move. Dates and notes stay with it.'],
  ['Improve your odds', 'Check your resume match before applying, then use your stats to see which applications get replies.'],
];

// Adds the "in" class once the element scrolls into view.
function Reveal({ as: Tag = 'div', className = '', style, children }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    if (shown) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setShown(true), io.disconnect()), { threshold: 0.18, rootMargin: '0px 0px -60px 0px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [shown]);
  return <Tag ref={ref} className={`reveal ${className} ${shown ? 'in' : ''}`} style={style}>{children}</Tag>;
}

export default function Landing() {
  const { user, loading } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!loading && user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="fade">
      <header className={`lnav ${scrolled ? 'scrolled' : ''}`}>
        <div className="wrap" style={{ display: 'flex', alignItems: 'center', gap: 8, height: 68 }}>
          <Brand />
          <a className="btn btn-ghost hide-sm" href="#features" style={{ marginLeft: 16 }}>Features</a>
          <div style={{ flex: 1 }} />
          <ThemeToggle />
          <Link className="btn btn-ghost" to="/login">Log in</Link>
          <Link className="btn btn-primary" to="/signup">Get started</Link>
        </div>
      </header>

      <section className="wrap hero" style={{ paddingTop: 72, paddingBottom: 80 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <span className="badge rise" style={{ animationDelay: '.05s', alignSelf: 'flex-start', height: 28, padding: '0 12px', background: 'var(--accent-soft)', color: 'var(--accent-text)' }}>Job application tracker</span>
          <h1 className="serif rise" style={{ animationDelay: '.12s', fontSize: 'clamp(38px, 6vw, 56px)', lineHeight: 1.1, fontWeight: 500 }}>Track every application, from wishlist to offer.</h1>
          <p className="rise" style={{ animationDelay: '.2s', fontSize: 18, lineHeight: 1.6, color: 'var(--text-2)', maxWidth: 520 }}>
            JobTrackr keeps your whole job search on one Kanban board, scores how well your resume matches each role, and shows you what’s working — so you spend less time in spreadsheets and more time preparing.
          </p>
          <div className="rise" style={{ animationDelay: '.28s', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link className="btn btn-primary btn-lg" to="/signup">Get started<ArrowRight className="arr" size={18} /></Link>
            <Link className="btn btn-lg" to="/login">Log in</Link>
          </div>
          <p className="muted rise" style={{ animationDelay: '.36s' }}>Sign in with Google or email — your board is ready in seconds.</p>
        </div>

        <div className="card float" style={{ borderRadius: 'var(--r-xl)', boxShadow: 'var(--sh-lg)', overflow: 'hidden' }} role="img" aria-label="Preview of the JobTrackr Kanban board">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--surface-2)' }}>
            {['#f26d6d', '#f4be4f', '#4fca7a'].map((c) => <span key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />)}
            <span className="muted" style={{ marginLeft: 12, fontSize: 12 }}>jobtrackr / board</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 10, padding: 16, background: 'var(--bg)' }}>
            {PREVIEW.map((c, ci) => (
              <div key={c.label} style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 8, borderRadius: 12, background: 'var(--surface-2)', borderTop: `3px solid ${c.color}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700 }}><span>{c.label}</span><span className="muted" style={{ fontSize: 12 }}>{c.jobs.length}</span></div>
                {c.jobs.map(([company, position, score], n) => (
                  <div key={company} className="mini" style={{ animationDelay: `${0.7 + ci * 0.12 + n * 0.08}s`, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 9, padding: 9, display: 'flex', flexDirection: 'column', gap: 7 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <CompanyLogo name={company} size={22} radius={6} font={11} className="" />
                      <span style={{ fontSize: 11, fontWeight: 600, lineHeight: 1.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{company}</span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-2)', lineHeight: 1.3 }}>{position}</div>
                    <span className={`badge ${tierCls(score)}`} style={{ alignSelf: 'flex-start', height: 18, fontSize: 10, padding: '0 6px' }}>{score == null ? '—' : `${score}%`}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '80px 0' }}>
        <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
          <Reveal style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 640 }}>
            <h2 className="serif" style={{ fontSize: 36, fontWeight: 500 }}>Everything you need to run your job search</h2>
            <p style={{ fontSize: 17, color: 'var(--text-2)', lineHeight: 1.6 }}>Four focused tools. No setup, no spreadsheets.</p>
          </Reveal>
          <div className="g-feat">
            {FEATURES.map(({ Icon, title, text }, i) => (
              <Reveal key={title} className="zoom" style={{ transitionDelay: `${i * 0.1}s`, display: 'flex' }}>
                <div className="card lift" style={{ flex: 1, padding: 24, display: 'flex', flexDirection: 'column', gap: 12, background: 'var(--bg)' }}>
                  <span className="fi" style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--accent-soft)', color: 'var(--accent-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon size={22} /></span>
                  <h3 className="serif" style={{ fontSize: 20, fontWeight: 500 }}>{title}</h3>
                  <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--text-2)' }}>{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: '96px 0' }}>
        <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
          <Reveal style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center', textAlign: 'center' }}>
            <span className="badge" style={{ height: 28, padding: '0 12px', background: 'var(--accent-soft)', color: 'var(--accent-text)' }}>How it works</span>
            <h2 className="serif" style={{ fontSize: 36, fontWeight: 500, maxWidth: 620 }}>From saved posting to signed offer in three steps</h2>
          </Reveal>
          <Reveal className="steps">
            <div className="step-line" aria-hidden="true"><span /></div>
            {STEPS.map(([title, text], i) => (
              <div key={title} style={{ display: 'flex', flexDirection: 'column', gap: 14, position: 'relative' }}>
                <span className="serif" style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--surface)', border: '2px solid var(--clay)', color: 'var(--accent-text)', fontSize: 24, fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
                <h3 className="serif" style={{ fontSize: 22, fontWeight: 500 }}>{title}</h3>
                <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--text-2)' }}>{text}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 88 }}>
        <Reveal className="zoom" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, textAlign: 'center', padding: '64px 28px', borderRadius: 'var(--r-xl)', background: 'var(--cta-bg)', color: '#faf9f5' }}>
          <h2 className="serif" style={{ fontSize: 40, fontWeight: 500, lineHeight: 1.15, maxWidth: 640 }}>Ready to organise your job search?</h2>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: '#c2c0b6', maxWidth: 520 }}>Create your board in under a minute and bring every application into one place.</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link className="btn btn-primary btn-lg" to="/signup">Get started<ArrowRight className="arr" size={18} /></Link>
            <Link className="btn btn-lg" to="/login" style={{ background: 'transparent', color: '#faf9f5', borderColor: '#5e5d59' }}>Log in</Link>
          </div>
        </Reveal>
      </section>

      <footer style={{ borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
        <div className="wrap" style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap', paddingTop: 28, paddingBottom: 28 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="serif" style={{ fontWeight: 600, fontSize: 18 }}>JobTrackr</span>
            <span className="muted">© {new Date().getFullYear()} JobTrackr · Designed &amp; built by Rishav</span>
          </div>
          <div style={{ flex: 1 }} />
          <SocialLinks />
        </div>
      </footer>
    </div>
  );
}
