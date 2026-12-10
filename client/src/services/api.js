// api.js: one shared Axios connection for account and transaction requests.
import axios from "axios";

const localHosts = ["localhost", "127.0.0.1"];
const browserHost = window.location.hostname;
// In local development, point at this project's API port even if an older local
// Vite setting still points to a stale server on port 5001.
const configuredApiUrl = import.meta.env.DEV && localHosts.includes(browserHost)
  ? `${window.location.protocol}//${browserHost}:5011/api`
  : (import.meta.env.VITE_API_URL || `${window.location.protocol}//${browserHost}:5011/api`);
const apiUrl = new URL(configuredApiUrl, window.location.origin);

// Keep the client and API on the same local hostname so the secure session cookie is sent.
if (localHosts.includes(browserHost) && localHosts.includes(apiUrl.hostname)) {
  apiUrl.hostname = browserHost;
}

const api = axios.create({
  baseURL: apiUrl.toString().replace(/\/$/, ""),
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

export default api;
