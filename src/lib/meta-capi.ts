import { createHash } from "node:crypto";

export type MetaCapiEventName =
  | "Donate"
  | "Purchase"
  | "Lead"
  | "InitiateCheckout"
  | "ViewContent"
  | "PageView"
  | "Contact";

export interface MetaCapiEventInput {
  eventName: MetaCapiEventName;
  eventId?: string;
  eventTime?: number;
  eventSourceUrl?: string;
  amountInr?: number;
  orderId?: string;
  contentName?: string;
  contentType?: string;
  email?: string | null;
  phone?: string | null;
  name?: string | null;
  externalId?: string | null;
  clientIp?: string | null;
  userAgent?: string | null;
  fbp?: string | null;
  fbc?: string | null;
  mode?: string | null;
}

export interface MetaCapiConfig {
  pixelId: string;
  accessToken: string;
  testEventCode?: string;
}

/**
 * Normalize and SHA-256 hash a PII string per Meta Conversions API requirements.
 */
export function sha256Normalized(value?: string | null): string | undefined {
  if (typeof value !== "string") return undefined;
  const normalized = value.trim().toLowerCase();
  if (!normalized) return undefined;
  return createHash("sha256").update(normalized).digest("hex");
}

/**
 * Normalize an Indian phone number to Meta CAPI digits-only country format (`91XXXXXXXXXX`).
 */
export function normalizeMetaPhone(phone?: string | null): string | undefined {
  if (typeof phone !== "string") return undefined;
  const digits = phone.replace(/\D/g, "");
  if (!digits) return undefined;
  if (digits.length === 10 && /^[6-9]/.test(digits)) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith("0") && /^[6-9]/.test(digits.slice(1))) {
    return `91${digits.slice(1)}`;
  }
  if (digits.length === 12 && digits.startsWith("91") && /^[6-9]/.test(digits.slice(2))) {
    return digits;
  }
  if (digits.length >= 10 && digits.length <= 15) return digits;
  return undefined;
}

/**
 * Split a full name into normalized lowercase first name (`fn`) and last name (`ln`).
 */
export function splitPersonName(fullName?: string | null): { fn?: string; ln?: string } {
  if (typeof fullName !== "string") return {};
  const parts = fullName.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return {};
  if (parts.length === 1) return { fn: parts[0] };
  return { fn: parts[0], ln: parts[parts.length - 1] };
}

/**
 * Build a compliant Meta Graph API `/events` entry with hashed user_data & INR custom_data.
 */
export function buildMetaCapiEventPayload(input: MetaCapiEventInput) {
  const { fn, ln } = splitPersonName(input.name);
  const normalizedPhone = normalizeMetaPhone(input.phone);

  const userData: Record<string, unknown> = {
    country: [sha256Normalized("in")!],
  };

  const hashedEmail = sha256Normalized(input.email);
  if (hashedEmail) userData.em = [hashedEmail];

  const hashedPhone = sha256Normalized(normalizedPhone);
  if (hashedPhone) userData.ph = [hashedPhone];

  const hashedFn = sha256Normalized(fn);
  if (hashedFn) userData.fn = [hashedFn];

  const hashedLn = sha256Normalized(ln);
  if (hashedLn) userData.ln = [hashedLn];

  const hashedExtId = sha256Normalized(input.externalId);
  if (hashedExtId) userData.external_id = [hashedExtId];

  if (input.clientIp && input.clientIp.trim()) {
    userData.client_ip_address = input.clientIp.trim();
  }
  if (input.userAgent && input.userAgent.trim()) {
    userData.client_user_agent = input.userAgent.trim();
  }
  if (input.fbp && input.fbp.trim()) userData.fbp = input.fbp.trim();
  if (input.fbc && input.fbc.trim()) userData.fbc = input.fbc.trim();

  const customData: Record<string, unknown> = {
    currency: "INR",
  };
  if (typeof input.amountInr === "number" && Number.isFinite(input.amountInr) && input.amountInr > 0) {
    customData.value = Number(input.amountInr.toFixed(2));
  }
  if (input.orderId) customData.order_id = input.orderId;
  if (input.contentName) customData.content_name = input.contentName;
  if (input.contentType) customData.content_type = input.contentType;

  return {
    event_name: input.eventName,
    event_time: input.eventTime || Math.floor(Date.now() / 1000),
    ...(input.eventId ? { event_id: input.eventId } : {}),
    action_source: "website",
    event_source_url: input.eventSourceUrl || "https://www.janasevaashrama.org/give",
    user_data: userData,
    custom_data: customData,
  };
}

/**
 * Resolve Meta Pixel ID & Conversions API Token from env vars or DB marketing config.
 */
export async function resolveMetaCapiConfig(): Promise<MetaCapiConfig> {
  const envPixel = (process.env.NEXT_PUBLIC_META_PIXEL_ID || process.env.META_PIXEL_ID || "").trim();
  const envToken = (process.env.META_CAPI_ACCESS_TOKEN || "").trim();
  const envTestCode = (process.env.META_CAPI_TEST_EVENT_CODE || "").trim();

  if (envPixel && envToken) {
    return {
      pixelId: envPixel,
      accessToken: envToken,
      ...(envTestCode ? { testEventCode: envTestCode } : {}),
    };
  }

  try {
    const { getMarketingConfig } = await import("./marketing-agent");
    const dbCfg = await getMarketingConfig();
    return {
      pixelId: envPixel || (dbCfg.metaPixelId || "1048447887552556").trim(),
      accessToken: envToken || (dbCfg.metaCapiToken || "").trim(),
      testEventCode: envTestCode || (dbCfg.metaCapiTestEventCode || "").trim() || undefined,
    };
  } catch {
    return {
      pixelId: envPixel || "1048447887552556",
      accessToken: envToken,
      ...(envTestCode ? { testEventCode: envTestCode } : {}),
    };
  }
}

/**
 * Dispatch one or more server-side Meta Conversions API events (Graph API v21.0).
 * Never throws into payment or lead workflows; skips demo mode automatically.
 */
export async function sendMetaCapiEvents(
  inputs: MetaCapiEventInput[],
  overrideConfig?: Partial<MetaCapiConfig>,
): Promise<{ ok: boolean; skipped?: boolean; status?: number; result?: unknown; error?: string }> {
  const liveInputs = inputs.filter((item) => item.mode !== "demo");
  if (liveInputs.length === 0) {
    return { ok: true, skipped: true };
  }

  const resolved = await resolveMetaCapiConfig();
  const pixelId = (overrideConfig?.pixelId || resolved.pixelId || "").trim();
  const accessToken = (overrideConfig?.accessToken || resolved.accessToken || "").trim();
  const testEventCode = (overrideConfig?.testEventCode ?? resolved.testEventCode ?? "").trim();

  if (!pixelId || !accessToken) {
    return { ok: false, skipped: true, error: "Meta Pixel ID or CAPI access token is not configured." };
  }

  const payloadBody: Record<string, unknown> = {
    data: liveInputs.map((item) => buildMetaCapiEventPayload(item)),
    ...(testEventCode ? { test_event_code: testEventCode } : {}),
  };

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(accessToken)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payloadBody),
      signal: controller.signal,
    });
    clearTimeout(timer);

    const result = await res.json().catch(() => null);
    if (!res.ok) {
      console.warn("[Meta CAPI] Dispatch non-OK status:", res.status, result);
    }
    return { ok: res.ok, status: res.status, result };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown CAPI error";
    console.warn("[Meta CAPI] Dispatch failed:", message);
    return { ok: false, error: message };
  }
}
