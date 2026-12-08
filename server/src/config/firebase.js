import { createRemoteJWKSet, jwtVerify } from 'jose';

// Firebase signs its ID tokens with Google's keys, published at this address.
// Checking the token ourselves (as Firebase's docs describe) only needs the project ID,
// and avoids firebase-admin, which does not load on Vercel.
const FIREBASE_KEYS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')
);

export const firebaseEnabled = () => Boolean(process.env.FIREBASE_PROJECT_ID);

// Returns the token's claims, with uid set to the Firebase user id. Throws if the token is not valid.
export async function verifyFirebaseToken(idToken) {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const { payload } = await jwtVerify(String(idToken), FIREBASE_KEYS, {
    algorithms: ['RS256'],
    audience: projectId,
    issuer: `https://securetoken.google.com/${projectId}`,
  });
  if (!payload.sub) throw new Error('Token has no user id');
  if (typeof payload.auth_time !== 'number' || payload.auth_time > Date.now() / 1000 + 60) {
    throw new Error('Token has an invalid sign-in time');
  }
  return { ...payload, uid: payload.sub };
}
