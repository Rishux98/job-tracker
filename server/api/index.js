// Entry point when the backend runs on Vercel as a serverless function.
// (Locally and on Render, src/index.js starts a normal server instead.)
// The PDF reader needs this package for DOMMatrix. It loads it on its own, which Vercel's
// bundler cannot see, so import it here to make sure it is shipped with the function.
import '@napi-rs/canvas';
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';

// Reuse one database connection across requests while the function stays warm.
let connection;

export default async function handler(req, res) {
  if (!connection) {
    connection = connectDB(process.env.MONGO_URI).catch((err) => {
      connection = null;
      throw err;
    });
  }
  try {
    await connection;
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ message: 'Could not connect to the database' }));
  }
  return app(req, res);
}
