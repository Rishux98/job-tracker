import { PDFParse } from 'pdf-parse';
import User from '../models/User.js';
import { findSkills } from '../utils/keywordMatch.js';

const toJson = ({ fileName, uploadedAt, text }) => ({ fileName, uploadedAt, text, skills: findSkills(text) });

const MAX_TEXT = 30000; // characters; a long resume is about 10,000

export async function uploadResume(req, res) {
  if (!req.file) return res.status(400).json({ message: 'Please choose a PDF file' });

  let text;
  const parser = new PDFParse({ data: req.file.buffer });
  try {
    text = (await parser.getText()).text;
  } catch {
    return res.status(400).json({ message: 'Could not read this PDF. Try exporting it again from Word or Google Docs.' });
  } finally {
    await parser.destroy();
  }

  text = text.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  if (text.length < 100) {
    return res.status(400).json({
      message: 'Almost no text was found in this PDF. If it is a scanned image, export your resume as a text-based PDF instead.',
    });
  }
  if (text.length > MAX_TEXT) {
    return res.status(400).json({ message: 'This PDF has too much text for a resume. Please upload a resume of 1-3 pages.' });
  }

  const user = await User.findByIdAndUpdate(
    req.userId,
    { resume: { fileName: req.file.originalname, text, uploadedAt: new Date() } },
    { new: true }
  ).select('+resume.text');

  res.json({ resume: toJson(user.resume) });
}

export async function getResume(req, res) {
  const user = await User.findById(req.userId).select('+resume.text');
  if (!user?.resume?.text) return res.json({ resume: null });
  res.json({ resume: toJson(user.resume) });
}

export async function deleteResume(req, res) {
  await User.findByIdAndUpdate(req.userId, { $unset: { resume: 1 } });
  res.json({ message: 'Resume deleted' });
}
