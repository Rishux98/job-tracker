import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { firebaseEnabled, verifyFirebaseToken } from '../config/firebase.js';

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  avatar: u.avatar || null,
  resume: u.resume?.fileName ? { fileName: u.resume.fileName, uploadedAt: u.resume.uploadedAt } : null,
});

export async function register(req, res) {
  const { name, email, password } = req.body;
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({
      message: existing.firebaseUid ? 'This email is registered with Google. Use "Sign in with Google".' : 'Email already registered',
    });
  }
  const user = await User.create({ name, email, password });
  res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (user && !user.password && user.firebaseUid) {
    return res.status(401).json({ message: 'This account uses Google sign-in. Click "Sign in with Google".' });
  }
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  res.json({ token: signToken(user._id), user: publicUser(user) });
}

// The browser signs in with Google through Firebase and sends us the Firebase ID token.
// We verify the token with Firebase, then log the user in (creating or linking
// the account in MongoDB) and return our own JWT, like a normal login.
export async function googleLogin(req, res) {
  if (!firebaseEnabled()) return res.status(503).json({ message: 'Google sign-in is not set up on the server' });

  let decoded;
  try {
    decoded = await verifyFirebaseToken(req.body.idToken);
  } catch {
    return res.status(401).json({ message: 'Google sign-in failed. Please try again.' });
  }

  const { uid, email, email_verified: emailVerified, name, picture } = decoded;
  if (!email || !emailVerified) {
    return res.status(401).json({ message: 'Your Google account email is not verified' });
  }

  let user = await User.findOne({ firebaseUid: uid });
  if (!user) {
    user = await User.findOne({ email: email.toLowerCase() });
    if (user) {
      // Same email already signed up with a password: link Google to that account.
      user.firebaseUid = uid;
      if (!user.avatar && picture) user.avatar = picture;
      await user.save();
    } else {
      user = await User.create({ name: (name || email.split('@')[0]).slice(0, 50), email, firebaseUid: uid, avatar: picture });
    }
  }

  res.json({ token: signToken(user._id), user: publicUser(user) });
}

export async function me(req, res) {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user: publicUser(user) });
}
