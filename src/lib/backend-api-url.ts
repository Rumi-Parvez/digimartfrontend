const PRODUCTION_FALLBACK_API_URL = "https://serverbackenddigimart.vercel.app/api/v1";
const DEVELOPMENT_FALLBACK_API_URL = "http://localhost:5000/api/v1";

function normalizeApiBase(value: string): string {
  let raw = value.trim();
  if (
    (raw.startsWith('"') && raw.endsWith('"')) ||
    (raw.startsWith("'") && raw.endsWith("'"))
  ) {
    raw = raw.slice(1, -1).trim();
  }
  raw = raw.replace(/\/+$/, "");
  if (!raw) return "";

  const withProtocol = /^https?:\/\//i.test(raw)
    ? raw
    : `${/^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(raw) ? "http" : "https"}://${raw}`;

  return /\/api\/v1$/i.test(withProtocol) ? withProtocol : `${withProtocol}/api/v1`;
}

/**
 * Absolute Express backend API base URL for server-side code (Next.js rewrites
 * and server components). Browser code always calls same-origin `/api/v1`,
 * which `next.config.ts` proxies here — keeping the HttpOnly Better Auth
 * session cookie first-party on localhost, previews and production.
 */
export function getBackendApiBaseUrl(): string {
  const configured =
    process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL || "";
  const fallback = process.env.VERCEL
    ? PRODUCTION_FALLBACK_API_URL
    : DEVELOPMENT_FALLBACK_API_URL;
  return normalizeApiBase(configured || fallback) || fallback;
}
