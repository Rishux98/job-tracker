import { Briefcase, Mail, Moon, Sun } from 'lucide-react';
import { useTheme } from '../lib/theme';
import { initial, logoColor } from '../lib/format';
import { SOCIAL } from '../config';

export function Brand({ size = 20, label = true }) {
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'var(--font-serif)', fontWeight: 600, fontSize: size }}>
      <span style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--clay)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
        <Briefcase size={18} />
      </span>
      {label && <span className="lbl">JobTrackr</span>}
    </span>
  );
}

export function ThemeToggle() {
  const { isDark, toggle } = useTheme();
  return (
    <button type="button" className="btn btn-ghost icon-btn" onClick={toggle} aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

export function CompanyLogo({ name, size = 36, radius = 10, font = 15, className = 'logo', style }) {
  return (
    <span
      className={className}
      style={{ width: size, height: size, borderRadius: radius, background: logoColor(name), color: '#fff', fontSize: font, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', ...style }}
    >
      {initial(name)}
    </span>
  );
}

// Small progress ring used inside the score chip on job cards.
export function MiniRing({ score }) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="6" style={{ fill: 'none', stroke: 'currentColor', strokeOpacity: 0.22, strokeWidth: 2.5 }} />
      <circle cx="8" cy="8" r="6" transform="rotate(-90 8 8)" style={{ fill: 'none', stroke: 'currentColor', strokeWidth: 2.5, strokeLinecap: 'round', strokeDasharray: `${((37.7 * score) / 100).toFixed(1)} 99` }} />
    </svg>
  );
}

export const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
);

const GithubIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
  </svg>
);
const LinkedinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
  </svg>
);

export function SocialLinks() {
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      {SOCIAL.github && <a className="social" href={SOCIAL.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><GithubIcon /></a>}
      {SOCIAL.linkedin && <a className="social" href={SOCIAL.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><LinkedinIcon /></a>}
      {SOCIAL.email && <a className="social" href={`mailto:${SOCIAL.email}`} aria-label="Email"><Mail size={17} /></a>}
    </div>
  );
}

export const SectionTitle = ({ children, style }) => (
  <h2 className="serif" style={{ fontSize: 18, fontWeight: 500, ...style }}>{children}</h2>
);
