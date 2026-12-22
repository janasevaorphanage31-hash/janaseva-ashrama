/**
 * Unified Marketing & Conversion Tracking Library
 * Supports Meta Pixel (Facebook Pixel), Google Ads Tag (gtag.js), Google Analytics 4 (GA4),
 * and Google Tag Manager (GTM).
 *
 * Implements defensive checks to prevent runtime errors with ad blockers or unconfigured IDs.
 */

// Global type declarations for window tracking APIs
declare global {
  interface Window {
    fbq?: ((...args: any[]) => void) & {
      callMethod?: (...args: any[]) => void;
      queue?: any[];
      loaded?: boolean;
      version?: string;
    };
    _fbq?: any;
    dataLayer?: any[];
    gtag?: (...args: any[]) => void;
    __JANASEVA_TRACKING__?: {
      googleAdsId?: string;
      googleAnalyticsId?: string;
      googleAdsConversionLabel?: string;
      googleAdsCallLabel?: string;
      googleAdsDirectionsLabel?: string;
    };
  }
}

export interface DonationTrackingPayload {
  amount: number;
  paymentId?: string;
  orderId?: string;
  subscriptionId?: string;
  frequency?: string;
  donorName?: string;
  donorPhone?: string;
  donorEmail?: string;
  callerRef?: string;
  receiptId?: string;
  mode?: "live" | "demo" | "recurring";
}

export function normalizeGoogleTagId(raw?: string | null): string {
  const cleaned = typeof raw === "string" ? raw.trim().toUpperCase() : "";
  if (!cleaned) return "";
  return /^(AW-\d{6,}|G-[A-Z0-9]{6,}|GT-[A-Z0-9]{6,}|DC-\d+)$/.test(cleaned) ? cleaned : "";
}

export function normalizeGtmId(raw?: string | null): string {
  const cleaned = typeof raw === "string" ? raw.trim().toUpperCase() : "";
  if (!cleaned) return "";
  return /^GTM-[A-Z0-9]{4,}$/.test(cleaned) ? cleaned : "";
}

export function formatIndianE164Phone(raw?: string | null): string {
  const digits = typeof raw === "string" ? raw.replace(/\D/g, "") : "";
  if (!digits) return "";
  if (digits.length === 10 && /^[6-9]/.test(digits)) return `+91${digits}`;
  if (digits.length === 11 && digits.startsWith("0") && /^[6-9]/.test(digits.slice(1))) {
    return `+91${digits.slice(1)}`;
  }
  if (digits.length === 12 && digits.startsWith("91") && /^[6-9]/.test(digits.slice(2))) {
    return `+${digits}`;
  }
  return "";
}

/**
 * Get active tracking configuration from public env vars or runtime fallback.
 */
export function getClientTrackingConfig() {
  const rt = typeof window !== "undefined" ? window.__JANASEVA_TRACKING__ : undefined;
  const metaPixelId =
    typeof process !== "undefined"
      ? process.env.NEXT_PUBLIC_META_PIXEL_ID || "1048447887552556"
      : "1048447887552556";
  const googleAdsId = normalizeGoogleTagId(
    rt?.googleAdsId ||
      (typeof process !== "undefined"
        ? process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || process.env.NEXT_PUBLIC_GTAG_ID || ""
        : ""),
  );
  const googleAnalyticsId = normalizeGoogleTagId(
    rt?.googleAnalyticsId ||
      (typeof process !== "undefined" ? process.env.NEXT_PUBLIC_GA4_ID || "" : ""),
  );
  const googleAdsConversionLabel = (
    rt?.googleAdsConversionLabel ||
    (typeof process !== "undefined" ? process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL || "" : "")
  ).trim();
  const googleAdsCallLabel = (
    rt?.googleAdsCallLabel ||
    (typeof process !== "undefined" ? process.env.NEXT_PUBLIC_GOOGLE_ADS_CALL_LABEL || "" : "")
  ).trim();
  const googleAdsDirectionsLabel = (
    rt?.googleAdsDirectionsLabel ||
    (typeof process !== "undefined" ? process.env.NEXT_PUBLIC_GOOGLE_ADS_DIRECTIONS_LABEL || "" : "")
  ).trim();

  return {
    metaPixelId,
    googleAdsId,
    googleAnalyticsId,
    googleAdsConversionLabel,
    googleAdsCallLabel,
    googleAdsDirectionsLabel,
  };
}

/**
 * Safely dispatch an event to Meta Pixel (fbq) with optional eventID for CAPI deduplication.
 */
export function trackMetaEvent(eventName: string, params?: Record<string, any>, eventId?: string) {
  if (typeof window === "undefined") return;

  try {
    if (typeof window.fbq === "function") {
      if (eventId) {
        window.fbq("track", eventName, params || {}, { eventID: eventId });
      } else if (params) {
        window.fbq("track", eventName, params);
      } else {
        window.fbq("track", eventName);
      }
      if (process.env.NODE_ENV === "development") {
        console.log(`[Tracking] Meta Pixel fbq('track', '${eventName}')`, params, eventId || "");
      }
    } else {
      if (process.env.NODE_ENV === "development") {
        console.warn(`[Tracking] window.fbq is not defined or blocked by ad-blocker.`);
      }
    }
  } catch (err) {
    console.error("[Tracking] Error calling fbq:", err);
  }
}

/**
 * Safely dispatch an event to Google Ads / GA4 (gtag).
 */
export function trackGoogleEvent(eventName: string, params?: Record<string, any>) {
  if (typeof window === "undefined") return;

  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params || {});
      if (process.env.NODE_ENV === "development") {
        console.log(`[Tracking] Google Tag gtag('event', '${eventName}')`, params);
      }
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: eventName, ...params });
      if (process.env.NODE_ENV === "development") {
        console.log(`[Tracking] Pushed to window.dataLayer: ${eventName}`, params);
      }
    } else {
      if (process.env.NODE_ENV === "development") {
        console.warn(`[Tracking] window.gtag and dataLayer are not available.`);
      }
    }
  } catch (err) {
    console.error("[Tracking] Error calling gtag:", err);
  }
}

const inMemoryTrackedKeys = new Set<string>();

/**
 * Deduplication helper to prevent duplicate purchase/donation event firings in the same browser session.
 */
export function isDonationTracked(dedupKey: string): boolean {
  if (!dedupKey) return false;
  if (inMemoryTrackedKeys.has(dedupKey)) return true;
  if (typeof window === "undefined") return false;
  try {
    if (window.sessionStorage?.getItem(`tracked_donation_${dedupKey}`) === "true") return true;
    if (window.localStorage?.getItem(`tracked_donation_${dedupKey}`) === "true") return true;
  } catch {
    // Storage access may be blocked in strict/private mode
  }
  return false;
}

export function markDonationTracked(dedupKey: string): void {
  if (!dedupKey) return;
  inMemoryTrackedKeys.add(dedupKey);
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage?.setItem(`tracked_donation_${dedupKey}`, "true");
    window.localStorage?.setItem(`tracked_donation_${dedupKey}`, "true");
  } catch {
    // Ignore storage quota or permission errors
  }
}

/**
 * Funnel Step 1: ViewContent / view_item
 * Fired when a donor views an impact tier, campaign, or donation landing page.
 */
export function trackViewContent(params?: {
  content_name?: string;
  content_category?: string;
  value?: number;
  currency?: string;
}) {
  const currency = params?.currency || "INR";
  trackMetaEvent("ViewContent", {
    content_name: params?.content_name || "Janaseva Ashrama Cause",
    content_category: params?.content_category || "Donation",
    value: params?.value || undefined,
    currency,
  });

  trackGoogleEvent("view_item", {
    currency,
    value: params?.value || undefined,
    items: [
      {
        item_name: params?.content_name || "Janaseva Ashrama Cause",
        item_category: params?.content_category || "Donation",
        price: params?.value || undefined,
      },
    ],
  });
}

/**
 * Funnel Step 2: InitiateCheckout / begin_checkout
 * Fired when a donor opens the donation form or begins payment gateway checkout.
 */
export function trackInitiateCheckout(params?: {
  content_name?: string;
  value?: number;
  currency?: string;
  num_items?: number;
}) {
  const currency = params?.currency || "INR";
  trackMetaEvent("InitiateCheckout", {
    content_name: params?.content_name || "Janaseva Ashrama Donation",
    value: params?.value || undefined,
    currency,
    num_items: params?.num_items || 1,
  });

  trackGoogleEvent("begin_checkout", {
    currency,
    value: params?.value || undefined,
    items: [
      {
        item_name: params?.content_name || "Janaseva Ashrama Donation",
        price: params?.value || undefined,
        quantity: params?.num_items || 1,
      },
    ],
  });
}

/**
 * Volunteer, Enquiry, or Donor Lead Tracking: Lead / generate_lead
 */
export function trackLead(params?: {
  content_name?: string;
  lead_type?: string;
  value?: number;
  eventId?: string;
}) {
  trackMetaEvent(
    "Lead",
    {
      content_name: params?.content_name || "Janaseva Ashrama Enquiry",
      content_category: params?.lead_type || "Donor Lead",
      value: params?.value || undefined,
      currency: "INR",
    },
    params?.eventId,
  );

  trackGoogleEvent("generate_lead", {
    currency: "INR",
    value: params?.value || undefined,
    lead_type: params?.lead_type || "Donor Lead",
  });
}

/**
 * Maps, Phone Call & WhatsApp Micro-Conversion Tracking for Local Google Ads / Maps.
 */
export function trackContactAction(
  channel: "phone_call" | "whatsapp" | "directions",
  context?: string,
) {
  trackMetaEvent("Contact", {
    content_name: `Janaseva Ashrama ${channel}`,
    content_category: channel,
    location_context: context || "site",
  });

  trackGoogleEvent("contact_action", {
    channel,
    context: context || "site",
  });

  trackGoogleEvent("generate_lead", {
    currency: "INR",
    lead_type: channel === "directions" ? "map_directions" : channel,
    context: context || "site",
  });

  const { googleAdsId, googleAdsCallLabel, googleAdsDirectionsLabel } = getClientTrackingConfig();
  if (!googleAdsId) return;

  const label =
    channel === "phone_call"
      ? googleAdsCallLabel
      : channel === "directions"
        ? googleAdsDirectionsLabel
        : "";
  if (label) {
    trackGoogleEvent("conversion", {
      send_to: `${googleAdsId}/${label}`,
    });
  }
}

/**
 * Core Donation Tracking Trigger:
 * Executes the exact user-specified Razorpay success tracking logic:
 * 1. fbq('track', 'Donate', { value: donationAmount, currency: 'INR' })
 * 2. fbq('track', 'Purchase', { value: donationAmount, currency: 'INR' })
 * 3. Google Ads Purchase, Enhanced Conversions user_data & Conversion Events (live donations only)
 */
export function trackDonationSuccess(data: DonationTrackingPayload): {
  success: boolean;
  deduplicated: boolean;
} {
  const donationAmount = Number(data.amount) || 0;
  if (donationAmount <= 0) {
    return { success: false, deduplicated: false };
  }

  const dedupKey =
    data.paymentId ||
    data.subscriptionId ||
    data.orderId ||
    data.receiptId ||
    `amt_${donationAmount}_${Date.now()}`;

  // Check if this transaction was already tracked in this session
  if (data.paymentId && isDonationTracked(dedupKey)) {
    if (process.env.NODE_ENV === "development") {
      console.log(`[Tracking] Donation ${dedupKey} already tracked; skipping duplicate.`);
    }
    return { success: true, deduplicated: true };
  }

  const eventBaseId =
    data.paymentId || data.subscriptionId || data.orderId || data.receiptId || undefined;

  // 1. Meta Pixel: Fire 'Donate' (with eventID matching server-side CAPI)
  trackMetaEvent(
    "Donate",
    {
      value: donationAmount,
      currency: "INR",
      content_name: "Janaseva Ashrama Donation",
      order_id: data.orderId || undefined,
      transaction_id: data.paymentId || undefined,
      caller_ref: data.callerRef || undefined,
    },
    eventBaseId ? `donate_${eventBaseId}` : undefined,
  );

  // 2. Meta Pixel: Fire 'Purchase' for Value Optimization & ROAS (with eventID matching CAPI)
  trackMetaEvent(
    "Purchase",
    {
      value: donationAmount,
      currency: "INR",
      content_type: "donation",
      content_name: "Janaseva Ashrama Resident Boys Welfare",
      order_id: data.orderId || undefined,
      transaction_id: data.paymentId || undefined,
    },
    eventBaseId ? `purchase_${eventBaseId}` : undefined,
  );

  // Never send sandbox/demo donations into real Google Ads conversion bidding
  if (data.mode !== "demo") {
    const transactionId = data.paymentId || data.orderId || `txn_${Date.now()}`;

    // Google Ads Enhanced Conversions: attach normalized user_data before conversion event
    const email = data.donorEmail?.trim().toLowerCase();
    const phone = formatIndianE164Phone(data.donorPhone);
    if (typeof window !== "undefined" && typeof window.gtag === "function" && (email || phone)) {
      try {
        window.gtag("set", "user_data", {
          ...(email ? { email } : {}),
          ...(phone ? { phone_number: phone } : {}),
        });
      } catch {
        // Ignore gtag user_data errors when blocked
      }
    }

    // 3. Google Ads / GA4: Fire 'purchase'
    trackGoogleEvent("purchase", {
      transaction_id: transactionId,
      value: donationAmount,
      currency: "INR",
      items: [
        {
          item_id: "donation_general",
          item_name: "Janaseva Ashrama Child Welfare Donation",
          price: donationAmount,
          quantity: 1,
        },
      ],
    });

    // 4. Google Ads: Fire 'conversion' if AW-/GT- tag ID is configured
    const { googleAdsId, googleAdsConversionLabel } = getClientTrackingConfig();
    if (googleAdsId) {
      const sendTo = googleAdsConversionLabel
        ? `${googleAdsId}/${googleAdsConversionLabel}`
        : googleAdsId;

      trackGoogleEvent("conversion", {
        send_to: sendTo,
        value: donationAmount,
        currency: "INR",
        transaction_id: transactionId,
      });
    }
  }

  // Mark as tracked
  markDonationTracked(dedupKey);

  return { success: true, deduplicated: false };
}
