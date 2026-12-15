// Set REACT_APP_API_URL at build time to point at the Cloud Run service,
// e.g. REACT_APP_API_URL=https://viv-penguin-backend-xxxxx-uc.a.run.app npm run build
// Falls back to the old App Engine backend.
export const API_URL = (process.env.REACT_APP_API_URL || "https://viv-penguin.uc.r.appspot.com").replace(/\/$/, "");
