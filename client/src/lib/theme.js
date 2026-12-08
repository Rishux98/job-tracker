import { useEffect, useState } from 'react';

// Dark mode: remembers the choice, and follows the system setting until the user picks one.
const initialDark = () => {
  const saved = localStorage.getItem('theme');
  if (saved) return saved === 'dark';
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
};

let listeners = [];
let dark = initialDark();
document.documentElement.classList.toggle('dark', dark);

export function useTheme() {
  const [isDark, setDark] = useState(dark);
  useEffect(() => {
    listeners.push(setDark);
    return () => { listeners = listeners.filter((l) => l !== setDark); };
  }, []);
  const toggle = () => {
    dark = !dark;
    localStorage.setItem('theme', dark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', dark);
    listeners.forEach((l) => l(dark));
  };
  return { isDark, toggle };
}
