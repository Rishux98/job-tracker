import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';

const googleClient = new OAuth2Client();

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
      message: existing.googleId ? 'This email is registered with Google. Use "Sign in with Google".' : 'Email already registered',
    });
  }
  const user = await User.create({ name, email, password });
  res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (user && !user.password && user.googleId) {
    return res.status(401).json({ message: 'This account uses Google sign-in. Click "Sign in with Google".' });
  }
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  res.json({ token: signToken(user._id), user: publicUser(user) });
}

// The browser gets an ID token from Google's button and sends it here.
// We check with Google that the token is genuine and meant for our app,
// then log the user in (creating or linking the account) with our own JWT.
export async function googleLogin(req, res) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) return res.status(503).json({ message: 'Google sign-in is not set up on the server' });

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: req.body.credential, audience: clientId });
    payload = ticket.getPayload();
  } catch {
    return res.status(401).json({ message: 'Google sign-in failed. Please try again.' });
  }

  const { sub: googleId, email, email_verified: emailVerified, name, picture } = payload;
  if (!email || !emailVerified) {
    return res.status(401).json({ message: 'Your Google account email is not verified' });
  }

  let user = await User.findOne({ googleId });
  if (!user) {
    user = await User.findOne({ email: email.toLowerCase() });
    if (user) {
      // Same email already signed up with a password: link Google to that account.
      user.googleId = googleId;
      if (!user.avatar && picture) user.avatar = picture;
      await user.save();
    } else {
      user = await User.create({ name: (name || email.split('@')[0]).slice(0, 50), email, googleId, avatar: picture });
    }
  }

  res.json({ token: signToken(user._id), user: publicUser(user) });
}

export async function me(req, res) {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user: publicUser(user) });
}
