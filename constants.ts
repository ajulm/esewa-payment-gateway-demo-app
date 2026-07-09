// ponytail: hard-coded sandbox/test credentials — safe because these are
// eSewa/Khalti SANDBOX keys, not production. Swap back to env vars before going live.
// Do NOT import ESEWA_SECRET_KEY / KHALTI_SECRET_KEY into client components —
// only API routes (server-side) may use them, or they leak into the browser bundle.

// --- Server-side secrets (API routes only) ---
export const ESEWA_SECRET_KEY = '8gBm/:&EnhH.1/q'
export const KHALTI_SECRET_KEY = 'live_secret_key_68791341fdd94846a146f0457ff7b455'

// --- Public (safe for browser) ---
export const ESEWA_MERCHANT_CODE = 'EPAYTEST'
export const ESEWA_SANDBOX_URL =
  'https://rc-epay.esewa.com.np/api/epay/main/v2/form'
export const KHALTI_API_BASE = 'https://dev.khalti.com/api/v2'
export const BASE_URL = 'http://localhost:3000'
