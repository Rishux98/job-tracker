import mongoose from 'mongoose';

export const STATUSES = ['wishlist', 'applied', 'interview', 'offer', 'rejected'];

const jobSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: true, trim: true, maxlength: 100 },
    position: { type: String, required: true, trim: true, maxlength: 100 },
    location: { type: String, trim: true, default: '' },
    jobType: { type: String, enum: ['full-time', 'part-time', 'internship', 'contract', 'remote'], default: 'full-time' },
    status: { type: String, enum: STATUSES, default: 'wishlist' },
    order: { type: Number, default: 0 },
    jobUrl: { type: String, trim: true, default: '' },
    salary: { type: String, trim: true, default: '' },
    description: { type: String, default: '' },
    notes: { type: String, default: '' },
    appliedDate: { type: Date },
    interviewDate: { type: Date },
    match: {
      score: { type: Number, min: 0, max: 100 },
      summary: { type: String },
      matchedSkills: [String],
      missingSkills: [String],
      suggestions: [String],
      source: { type: String, enum: ['ai', 'keyword'] },
      note: { type: String },
      analyzedAt: { type: Date },
    },
  },
  { timestamps: true }
);

export default mongoose.model('Job', jobSchema);
