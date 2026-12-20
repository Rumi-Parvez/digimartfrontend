import axios, { AxiosError } from "axios";

import { getBackendApiBaseUrl } from "@/lib/backend-api-url";

// Browsers hit the same-origin `/api/v1` rewrite proxy (see next.config.ts) so
// the HttpOnly Better Auth cookie is sent to our own host and no CORS is needed.
export const API_BASE_URL =
  typeof window === "undefined" ? getBackendApiBaseUrl() : "/api/v1";

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
  unreadCount?: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export function getErrorMessage(err: unknown, fallback = "Something went wrong"): string {
  if (err instanceof AxiosError) {
    const data = err.response?.data as
      | {
          message?: string;
          error?: { message?: string };
          details?: Array<{ message?: string }>;
          errors?: Array<{ message?: string }>;
        }
      | undefined;
    const fieldErrors = data?.errors || data?.details;
    if (fieldErrors?.length && fieldErrors[0]?.message) {
      return fieldErrors[0].message;
    }
    if (data?.message) return data.message;
    if (data?.error?.message) return data.error.message;
    if (err.message) return err.message;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}
