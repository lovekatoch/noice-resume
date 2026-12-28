"use client";

const DEVICE_ID_KEY = "noiceresume_device_id";
const SOURCE_STORAGE_KEY = "noiceresume_source";
let _sessionStarted = false;
let _lastEventKey = "";
let _lastEventAt = 0;

function sanitizeSource(raw: string | null | undefined): string {
  if (!raw) return "";
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split(/[/?#]/)[0]
    .replace(/^www\./, "")
    .replace(/[^a-z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return cleaned;
}

/**
 * First-touch channel for this browser tab: UTM source if present, otherwise
 * the external referrer domain, otherwise "direct". Kept in sessionStorage so
 * builder events can be attributed to the visit source without cookies.
 */
export function getTrafficSource(): string {
  if (typeof window === "undefined") return "direct";
  try {
    const params = new URLSearchParams(window.location.search);
    const utm = sanitizeSource(params.get("utm_source"));
    if (utm) {
      sessionStorage.setItem(SOURCE_STORAGE_KEY, utm);
      return utm;
    }
    const stored = sanitizeSource(sessionStorage.getItem(SOURCE_STORAGE_KEY));
    if (stored) return stored;

    let source = "direct";
    if (document.referrer) {
      const host = sanitizeSource(new URL(document.referrer).hostname);
      if (host && host !== window.location.hostname) source = host;
    }
    sessionStorage.setItem(SOURCE_STORAGE_KEY, source);
    return source;
  } catch {
    return "direct";
  }
}

// Only anonymous, product-level events are sent; keys not listed here are
// dropped before the request leaves the browser (e.g. fileName).
const EVENT_PROPS_WHITELIST: Record<string, readonly string[]> = {
  landing_cta_clicked: ["ctaLabel", "ctaLocation"],
  template_viewed: ["templateSlug"],
  template_selected: ["template"],
  builder_session_started: ["resumed", "fromTemplate", "sessionAgeDays"],
  pdf_generation_started: ["template", "sectionCount"],
  resume_downloaded: ["template", "fileType"],
  ai_enhancement_used: ["sectionType", "fieldCount"],
  ai_enhance_requested: ["sectionType", "isRegenerate"],
  ai_enhance_success: ["sectionType", "isRegenerate", "responseTimeMs"],
  ai_enhance_error: ["sectionType", "isRegenerate", "errorMessage"],
  ai_enhance_accepted: ["sectionType"],
  ai_token_usage: [
    "sectionType",
    "promptTokens",
    "completionTokens",
    "totalTokens",
    "model",
    "cost",
  ],
  form_field_edited: ["sectionType", "fieldName", "action"],
  import_event: ["event"],
  content_page_viewed: ["pageType", "slug"],
  campaign_attribution: [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_term",
    "utm_content",
  ],
  template_browsed: ["templateCount"],
  quick_start_selected: ["role"],
  first_run_prefill: [],
  onboarding_hint_dismissed: [],
  section_auto_shown: ["section"],
  first_section_added: ["sectionType"],
  share_attributed_visit: ["shareId"],
  share_event: ["event"],
};

export function getDeviceId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

export function initAnalytics() {
  if (typeof window === "undefined") return;
  getDeviceId();
  if (!localStorage.getItem("noiceresume_first_visit")) {
    localStorage.setItem("noiceresume_first_visit", String(Date.now()));
  }
  if (!_sessionStarted) {
    _sessionStarted = true;
  }
}

export function capture(event: string, properties?: Record<string, unknown>) {
  if (typeof window === "undefined" || process.env.NODE_ENV === "test") return;
  const allowedKeys = EVENT_PROPS_WHITELIST[event];
  if (!allowedKeys) return;

  const workerUrl = process.env.NEXT_PUBLIC_DOWNLOAD_COUNTER_WORKER_URL;
  if (!workerUrl) return;

  const props: Record<string, string | number | boolean> = {};
  for (const key of allowedKeys) {
    const value = properties?.[key];
    if (typeof value === "string") {
      props[key] = value.slice(0, 120);
    } else if (typeof value === "number" && Number.isFinite(value)) {
      props[key] = value;
    } else if (typeof value === "boolean") {
      props[key] = value;
    }
  }

  const key = `${event}:${JSON.stringify(props)}`;
  const now = Date.now();
  if (key === _lastEventKey && now - _lastEventAt < 1000) return;
  _lastEventKey = key;
  _lastEventAt = now;

  void fetch(`${workerUrl}/event`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: event,
      path: window.location.pathname,
      source: getTrafficSource(),
      props,
    }),
    keepalive: true,
  }).catch(() => {});
}

export function captureLandingCtaClick(opts: {
  ctaLabel: string;
  ctaLocation: string;
}) {
  capture("landing_cta_clicked", opts);
}

export function captureTemplateView(opts: {
  templateSlug: string;
  templateName: string;
}) {
  capture("template_viewed", opts);
}

export function captureImportEvent(event: string, opts?: Record<string, unknown>) {
  capture("import_event", { event, ...opts });
}

export function captureBuilderSession(opts: {
  resumed: boolean;
  fromTemplate?: string;
  sessionAgeDays?: number;
}) {
  capture("builder_session_started", opts);
}

export function captureFirstSectionAdded(opts: { sectionType: string }) {
  capture("first_section_added", opts);
}

export function captureTemplateSelected(opts: { template: string }) {
  capture("template_selected", opts);
}

export function captureAiEnhancementUsed(opts: {
  sectionType: string;
  fieldCount: number;
}) {
  capture("ai_enhancement_used", opts);
}

export function capturePdfGenerationStarted(opts: {
  template: string;
  sectionCount: number;
}) {
  capture("pdf_generation_started", opts);
}

export function captureDownload(opts: {
  template: string;
  fileName: string;
  fileType: string;
}) {
  capture("resume_downloaded", opts);
  const url = process.env.NEXT_PUBLIC_DOWNLOAD_COUNTER_WORKER_URL;
  if (!url) return;
  void fetch(`${url}/increment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      template: opts.template,
      fileType: opts.fileType,
    }),
  }).catch(() => {});
}

export interface DownloadStats {
  total: number;
  today: number;
  thisWeek: number;
  thisMonth: number;
  templates: Record<string, number>;
}

const STATS_STORAGE_KEY = "noiceresume_download_stats_cache_v1";
const STATS_CACHE_TTL_MS = 5 * 60 * 1000;

interface CachedDownloadStats {
  data: DownloadStats;
  expiresAt: number;
}

let memoryStatsCache: CachedDownloadStats | null = null;
let inFlightStatsRequest: Promise<DownloadStats | null> | null = null;

function readStoredStats(): CachedDownloadStats | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedDownloadStats;
    if (
      !parsed ||
      typeof parsed.expiresAt !== "number" ||
      !parsed.data ||
      typeof parsed.data.thisMonth !== "number"
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredStats(entry: CachedDownloadStats): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(entry));
  } catch {
    // Storage may be unavailable or full; memory cache still works.
  }
}

/**
 * Returns download stats from a short-lived memory/sessionStorage cache.
 * Stats only change slowly (worker caches them for 30s), so refetching on
 * every mount is unnecessary. Concurrent callers share one in-flight request,
 * and on network failure the last known snapshot is returned.
 */
export async function fetchDownloadStats(
  options: { force?: boolean } = {}
): Promise<DownloadStats | null> {
  const url = process.env.NEXT_PUBLIC_DOWNLOAD_COUNTER_WORKER_URL;
  if (!url) return null;

  const now = Date.now();
  if (!options.force) {
    if (memoryStatsCache && memoryStatsCache.expiresAt > now) {
      return memoryStatsCache.data;
    }
    const stored = readStoredStats();
    if (stored) {
      memoryStatsCache = stored;
      if (stored.expiresAt > now) {
        return stored.data;
      }
    }
    if (inFlightStatsRequest) {
      return inFlightStatsRequest;
    }
  }

  const request = (async (): Promise<DownloadStats | null> => {
    try {
      const resp = await fetch(`${url}/stats`);
      if (!resp.ok) return memoryStatsCache?.data ?? null;
      const data = (await resp.json()) as DownloadStats;
      const entry: CachedDownloadStats = {
        data,
        expiresAt: Date.now() + STATS_CACHE_TTL_MS,
      };
      memoryStatsCache = entry;
      writeStoredStats(entry);
      return data;
    } catch {
      return memoryStatsCache?.data ?? null;
    }
  })();

  inFlightStatsRequest = request;
  try {
    return await request;
  } finally {
    if (inFlightStatsRequest === request) {
      inFlightStatsRequest = null;
    }
  }
}

export function captureShareUrlGenerated(opts: { url: string }) {
  capture("share_url_generated", opts);
}

export function captureShareEvent(event: string, opts?: Record<string, unknown>) {
  capture(event, opts);
}

export function captureCheckoutStarted(opts: {
  priceId: string;
  planName: string;
  amount: number;
  currency: string;
}) {
  capture("checkout_started", opts);
}

export function captureCheckoutCompleted(opts: {
  sessionId: string;
  customerId?: string;
  amount: number;
  currency: string;
  planName: string;
}) {
  capture("checkout_completed", opts);
}

export function captureCheckoutCancelled(opts: {
  priceId?: string;
  planName?: string;
  step: string;
}) {
  capture("checkout_cancelled", opts);
}

export function captureCheckoutError(opts: {
  error: string;
  priceId?: string;
  planName?: string;
  step: string;
}) {
  capture("checkout_error", opts);
}

export function capturePremiumActivated(opts: {
  sessionId?: string;
  customerId?: string;
}) {
  capture("premium_activated", opts);
}

export function captureCheckoutEvent(
  event: string,
  opts?: Record<string, unknown>
) {
  capture(event, opts);
}

export function captureShareAttributedVisit(opts: {
  shareId: string;
  referrer?: string;
}) {
  capture("share_attributed_visit", opts);
}

export function captureShareFlowDownloaded(opts: {
  shareId: string | null;
}) {
  capture("share_flow_downloaded", opts);
}

const DEEPSEEK_INPUT_COST_PER_1M = 0.27;
const DEEPSEEK_OUTPUT_COST_PER_1M = 1.10;

function calculateCost(
  promptTokens: number,
  completionTokens: number
): number {
  const inputCost =
    (promptTokens / 1_000_000) * DEEPSEEK_INPUT_COST_PER_1M;
  const outputCost =
    (completionTokens / 1_000_000) * DEEPSEEK_OUTPUT_COST_PER_1M;
  return Math.round((inputCost + outputCost) * 1_000_000) / 1_000_000;
}

export function captureAiTokenUsage(opts: {
  sectionType: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  model: string;
}) {
  capture("ai_token_usage", { ...opts, cost: calculateCost(opts.promptTokens, opts.completionTokens) });
}

export function captureAiEnhanceRequested(opts: {
  sectionType: string;
  isRegenerate: boolean;
  globalEnhanceCount: number;
}) {
  capture("ai_enhance_requested", opts);
}

export function captureAiEnhanceSuccess(opts: {
  sectionType: string;
  isRegenerate: boolean;
  responseTimeMs: number;
  globalEnhanceCount: number;
}) {
  capture("ai_enhance_success", opts);
}

export function captureAiEnhanceError(opts: {
  sectionType: string;
  isRegenerate: boolean;
  errorMessage: string;
  globalEnhanceCount: number;
}) {
  capture("ai_enhance_error", opts);
}

export function captureAiEnhanceAccepted(opts: {
  sectionType: string;
  globalEnhanceCount: number;
}) {
  capture("ai_enhance_accepted", opts);
}

export function captureFormFieldEdited(opts: {
  sectionType: string;
  fieldName: string;
  action: "add" | "edit" | "delete";
}) {
  capture("form_field_edited", opts);
}

export function captureTemplateBrowsed(opts: {
  searchTerm?: string;
  templateCount: number;
}) {
  capture("template_browsed", opts);
}

export function captureContentPageViewed(opts: {
  pageType: string;
  slug?: string;
}) {
  capture("content_page_viewed", opts);
}

export function capturePwaInstalled() {
  capture("pwa_installed");
}

export function captureError(opts: {
  errorMessage: string;
  componentStack?: string;
  errorType?: string;
}) {
  capture("error", opts);
}

export function captureFirstRunPreFill() {
  capture("first_run_prefill");
}

export function captureQuickStartSelected(opts: { role: string }) {
  capture("quick_start_selected", opts);
}

export function captureOnboardingHintDismissed() {
  capture("onboarding_hint_dismissed");
}

export function captureSectionAutoShown(opts: { section: string }) {
  capture("section_auto_shown", opts);
}

export function captureCampaignAttribution(opts: {
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  utmTerm?: string | null;
  utmContent?: string | null;
  referrer?: string;
}) {
  capture("campaign_attribution", {
    utm_source: opts.utmSource,
    utm_medium: opts.utmMedium,
    utm_campaign: opts.utmCampaign,
    utm_term: opts.utmTerm,
    utm_content: opts.utmContent,
    referrer: opts.referrer,
  });
}
