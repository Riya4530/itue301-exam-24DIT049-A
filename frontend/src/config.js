// Base URL for the SwiftParcel backend API, configured via Vite env vars
export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '');
