// env.js: loads local settings and makes a private per-run JWT key when none is configured.
import crypto from "node:crypto";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

// This fallback keeps a local demo usable without editing the user's .env file.
// Restarting the API creates a new key, so the user signs in again after a restart.
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = crypto.randomBytes(48).toString("base64url");
}
