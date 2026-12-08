import mongoose from 'mongoose';
import Job, { STATUSES } from '../models/Job.js';
import User from '../models/User.js';
import { aiMatch, AiMatchError } from '../services/aiMatch.js';
import { keywordMatch } from '../utils/keywordMatch.js';

const EDITABLE = ['company', 'position', 'location', 'jobType', 'status', 'jobUrl', 'salary', 'description', 'notes', 'appliedDate', 'interviewDate'];
// An empty date field from the form clears the date.
const DATES = ['appliedDate', 'interviewDate'];
const pick = (body) =>
  Object.fromEntries(
    EDITABLE.filter((k) => body[k] !== undefined).map((k) => [k, DATES.includes(k) && body[k] === '' ? null : body[k]])
  );

export async function getJobs(req, res) {
  const { search, status, jobType } = req.query;
  const filter = { user: req.userId };
  if (status && STATUSES.includes(status)) filter.status = status;
  if (jobType) filter.jobType = jobType;
  if (search) {
    const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ company: rx }, { position: rx }, { location: rx }];
  }
  const jobs = await Job.find(filter).sort({ status: 1, order: 1, createdAt: -1 });
  res.json({ jobs });
}

export async function getJob(req, res) {
  const job = await Job.findOne({ _id: req.params.id, user: req.userId });
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json({ job });
}

export async function createJob(req, res) {
  const data = pick(req.body);
  if (data.status === 'applied' && !data.appliedDate) data.appliedDate = new Date();
  const status = data.status || 'wishlist';
  const count = await Job.countDocuments({ user: req.userId, status });
  const job = await Job.create({ ...data, user: req.userId, order: count });
  res.status(201).json({ job });
}

export async function updateJob(req, res) {
  const job = await Job.findOne({ _id: req.params.id, user: req.userId });
  if (!job) return res.status(404).json({ message: 'Job not found' });
  const data = pick(req.body);
  if (data.status === 'applied' && !job.appliedDate && !data.appliedDate) data.appliedDate = new Date();
  if (data.status && data.status !== job.status) {
    data.order = await Job.countDocuments({ user: req.userId, status: data.status });
  }
  Object.assign(job, data);
  await job.save();
  res.json({ job });
}

export async function deleteJob(req, res) {
  const job = await Job.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json({ message: 'Job deleted' });
}

// Called after a drag-and-drop: moves one job to a column + position,
// and rewrites the order of every job in the affected columns.
export async function moveJob(req, res) {
  const { status, index } = req.body;
  const job = await Job.findOne({ _id: req.params.id, user: req.userId });
  if (!job) return res.status(404).json({ message: 'Job not found' });

  const from = job.status;
  const fromCol = await Job.find({ user: req.userId, status: from, _id: { $ne: job._id } }).sort({ order: 1 });
  const toCol = from === status ? fromCol : await Job.find({ user: req.userId, status }).sort({ order: 1 });

  const target = [...toCol];
  target.splice(Math.max(0, Math.min(index, target.length)), 0, job);

  job.status = status;
  if (status === 'applied' && !job.appliedDate) job.appliedDate = new Date();

  const ops = target.map((j, i) => ({
    updateOne: { filter: { _id: j._id }, update: { $set: { order: i, status } } },
  }));
  if (from !== status) {
    fromCol.forEach((j, i) => ops.push({ updateOne: { filter: { _id: j._id }, update: { $set: { order: i } } } }));
  }
  await Job.bulkWrite(ops);
  if (job.isModified('appliedDate')) await Job.updateOne({ _id: job._id }, { appliedDate: job.appliedDate });

  res.json({ job: await Job.findById(job._id) });
}

export async function getStats(req, res) {
  const userId = new mongoose.Types.ObjectId(req.userId);

  const byStatus = await Job.aggregate([
    { $match: { user: userId } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  byStatus.forEach(({ _id, count }) => (counts[_id] = count));

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5, 1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const monthlyRaw = await Job.aggregate([
    { $match: { user: userId, appliedDate: { $gte: sixMonthsAgo } } },
    { $group: { _id: { y: { $year: '$appliedDate' }, m: { $month: '$appliedDate' } }, count: { $sum: 1 } } },
  ]);
  const monthly = [];
  for (let i = 0; i < 6; i++) {
    const d = new Date(sixMonthsAgo);
    d.setMonth(d.getMonth() + i);
    const hit = monthlyRaw.find((r) => r._id.y === d.getFullYear() && r._id.m === d.getMonth() + 1);
    monthly.push({ month: d.toLocaleString('en', { month: 'short', year: '2-digit' }), count: hit ? hit.count : 0 });
  }

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const submitted = total - counts.wishlist;
  const responded = counts.interview + counts.offer;
  res.json({
    counts,
    total,
    responseRate: submitted ? Math.round((responded / submitted) * 100) : 0,
    monthly,
  });
}

// Compares the user's resume with the job description.
// Uses Claude when it is set up, otherwise (or if the AI call fails) a free keyword match.
export async function matchJob(req, res) {
  const job = await Job.findOne({ _id: req.params.id, user: req.userId });
  if (!job) return res.status(404).json({ message: 'Job not found' });

  const user = await User.findById(req.userId).select('+resume.text');
  if (!user?.resume?.text) {
    return res.status(400).json({ message: 'Upload your resume first (Resume page).' });
  }
  if (!job.description || job.description.trim().length < 50) {
    return res.status(400).json({ message: 'Add the job description (at least 50 characters) before analysing the match.' });
  }

  let result;
  if (process.env.AI_MATCHING === 'off') {
    result = keywordMatch(user.resume.text, job.description);
  } else {
    try {
      result = await aiMatch(user.resume.text, job);
    } catch (err) {
      if (!(err instanceof AiMatchError)) throw err;
      console.warn(`AI match unavailable: ${err.message}. Using keyword match.`);
      result = { ...keywordMatch(user.resume.text, job.description), note: `AI analysis unavailable: ${err.message}. Showing a keyword match instead.` };
    }
  }

  job.match = { ...result, analyzedAt: new Date() };
  await job.save();
  res.json({ job });
}
