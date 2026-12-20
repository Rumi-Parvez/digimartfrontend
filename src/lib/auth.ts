import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";

const mongoGlobal = globalThis as typeof globalThis & {
  __digimartMongoClient?: MongoClient;
};

const client =
  mongoGlobal.__digimartMongoClient ??
  new MongoClient(process.env.MONGODB_CLIENT_URL as string);
mongoGlobal.__digimartMongoClient = client;

const db = client.db(process.env.DATABASE_NAME || "DigiMart_DB");

/** Normalise a host or URL env value to the host pattern Better Auth expects. */
function normalizeHostEntry(value: string | undefined): string | null {
  if (!value) return null;
  let entry = value.trim().toLowerCase();
  if (!entry) return null;
  entry = entry.replace(/^https?:\/\//, "");
  entry = entry.replace(/[/?#].*$/, "");
  return entry || null;
}

function normalizeHttpUrl(value: string | undefined): string | undefined {
  const raw = value?.trim().replace(/\/+$/, "");
  if (!raw) return undefined;
  if (/^https?:\/\//i.test(raw)) return raw;
  return `${/^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(raw) ? "http" : "https"}://${raw}`;
}

/**
 * Hosts Better Auth may be reached on. Every host is validated against this
 * list before the per-request base URL is built, so the same code serves
 * localhost, Vercel previews and the production domain without hardcoding one
 * origin.
 */
function resolveAllowedHosts(): string[] {
  const hosts = new Set<string>();
  const vercelEnv = process.env.VERCEL_ENV;
  // Loopback hosts are only needed for local development (and `vercel dev`);
  // deployed production/preview builds validate against their real hosts.
  if (vercelEnv !== "production" && vercelEnv !== "preview") {
    for (const host of [
      "localhost",
      "localhost:*",
      "127.0.0.1",
      "127.0.0.1:*",
      "[::1]",
      "[::1]:*",
    ]) {
      hosts.add(host);
    }
  }

  const candidates = [
    ...(process.env.AUTH_ALLOWED_HOSTS || "").split(","),
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
  ];

  for (const candidate of candidates) {
    const host = normalizeHostEntry(candidate);
    if (host) hosts.add(host);
  }

  return [...hosts];
}

const fallbackBaseUrl =
  normalizeHttpUrl(process.env.BETTER_AUTH_URL) ||
  normalizeHttpUrl(process.env.NEXT_PUBLIC_BETTER_AUTH_URL) ||
  "http://localhost:3000";

export const auth = betterAuth({
  baseURL: {
    allowedHosts: resolveAllowedHosts(),
    protocol: "auto",
    fallback: fallbackBaseUrl,
  },
  advanced: {
    trustedProxyHeaders: true,
  },
  secret: process.env.BETTER_AUTH_SECRET,
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {}),
    ...(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
      ? {
          github: {
            clientId: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
          },
        }
      : {}),
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "buyer",
        input: false,
      },
      blocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  database: mongodbAdapter(db),
});
