import { createAuthClient } from "better-auth/react";

const serverBaseURL = (
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
  process.env.BETTER_AUTH_URL ||
  "http://localhost:3000"
)
  .trim()
  .replace(/\/+$/, "");

// In the browser, always call the auth endpoints on the origin that served the
// page (localhost in development, the deployed/preview host in production).
// Server-only env vars like BETTER_AUTH_URL are not inlined into client bundles,
// so relying on them here previously produced a hardcoded localhost origin.
const baseURL =
  typeof window !== "undefined" ? window.location.origin : serverBaseURL;

export const authClient = createAuthClient({
  baseURL,
});

export const { signIn, signUp, signOut, useSession } = authClient;
