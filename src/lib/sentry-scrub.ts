import type { ErrorEvent } from "@sentry/nextjs";

const SENSITIVE_KEY_PATTERN = /(email|phone|mobile|pan|password|secret|token|authorization|cookie|upi)/i;

function scrubRecord(value: unknown): unknown {
  if (!value || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map(scrubRecord);

  const output: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      output[key] = "[Filtered]";
    } else if (entry && typeof entry === "object") {
      output[key] = scrubRecord(entry);
    } else {
      output[key] = entry;
    }
  }
  return output;
}

/**
 * Strips donor PII (PAN, email, phone, auth headers, cookies) before any event leaves the app.
 */
export function scrubSentryEvent(event: ErrorEvent): ErrorEvent {
  const next = { ...event };
  if (next.user) {
    next.user = { id: next.user.id };
  }
  if (next.request?.headers) {
    next.request = {
      ...next.request,
      headers: scrubRecord(next.request.headers) as Record<string, string>,
    };
  }
  if (next.request?.data) {
    next.request = {
      ...next.request,
      data: scrubRecord(next.request.data),
    };
  }
  if (next.extra) {
    next.extra = scrubRecord(next.extra) as Record<string, unknown>;
  }
  return next;
}
