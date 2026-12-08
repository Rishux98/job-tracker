// Numbers for the dashboard and stats pages, worked out from the job list.
import { dayDiff } from './format';

export const isSubmitted = (j) => j.status !== 'wishlist';
// Any status past "applied" means the company replied.
export const gotReply = (j) => j.status !== 'wishlist' && j.status !== 'applied';
const sentOn = (j) => j.appliedDate || j.createdAt;

export function upcomingInterviews(jobs) {
  const now = new Date();
  return jobs
    .filter((j) => j.status === 'interview' && j.interviewDate && dayDiff(now, j.interviewDate) >= 0)
    .sort((a, b) => new Date(a.interviewDate) - new Date(b.interviewDate));
}

export function summarize(jobs) {
  const count = (s) => jobs.filter((j) => j.status === s).length;
  const sent = jobs.filter(isSubmitted);
  const replied = sent.filter(gotReply).length;
  const now = new Date();
  const ageOf = (j) => dayDiff(sentOn(j), now);

  const week = sent.filter((j) => ageOf(j) >= 0 && ageOf(j) < 7).length;
  const lastWeek = sent.filter((j) => ageOf(j) >= 7 && ageOf(j) < 14).length;
  const perDay = [6, 5, 4, 3, 2, 1, 0].map((n) => sent.filter((j) => ageOf(j) === n).length);
  const addedThisMonth = jobs.filter((j) => {
    const d = new Date(j.createdAt);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }).length;

  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      year: d.getFullYear(),
      month: d.getMonth(),
      count: sent.filter((j) => {
        const x = new Date(sentOn(j));
        return x.getFullYear() === d.getFullYear() && x.getMonth() === d.getMonth();
      }).length,
    });
  }

  return {
    total: jobs.length,
    counts: Object.fromEntries(['wishlist', 'applied', 'interview', 'offer', 'rejected'].map((s) => [s, count(s)])),
    sent: sent.length,
    replied,
    responseRate: sent.length ? Math.round((replied / sent.length) * 100) : null,
    week,
    weekDelta: week - lastWeek,
    perDay,
    addedThisMonth,
    months,
  };
}
