import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 50 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Not required for accounts created with Google sign-in.
    password: { type: String, minlength: 6, select: false, required: function () { return !this.firebaseUid; } },
    firebaseUid: { type: String, unique: true, sparse: true },
    avatar: { type: String },
    resume: {
      fileName: { type: String },
      text: { type: String, select: false },
      uploadedAt: { type: Date },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function (candidate) {
  if (!this.password) return false;
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model('User', userSchema);
