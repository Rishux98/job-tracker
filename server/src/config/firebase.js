import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

// Verifying Firebase ID tokens only needs the project ID (no service account key):
// firebase-admin checks the token's signature against Google's public keys.
export function firebaseAuth() {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) return null;
  const app = getApps()[0] ?? initializeApp({ projectId });
  return getAuth(app);
}
