"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  captureCampaignAttribution,
  captureShareAttributedVisit,
  getTrafficSource,
} from "lib/analytics";

// document.referrer survives client-side navigation, so only the first page
// view in this JS runtime should claim the external referrer. Later views are
// internal navigation, not extra referrals.
let referrerCaptured = false;

function takeInitialReferrer(): string {
  if (referrerCaptured) return "internal";
  referrerCaptured = true;

  try {
    if (!document.referrer) return "direct";
    const host = new URL(document.referrer).hostname
      .toLowerCase()
      .replace(/^www\./, "");
    if (host && host !== window.location.hostname) return host;
    return host ? "internal" : "direct";
  } catch {
    return "other";
  }
}

export function PageViewTracker() {
  const pathname = usePathname();
  const hasTrackedAttribution = useRef(false);
  const hasTrackedCampaign = useRef(false);
  const lastView = useRef<{ path: string; at: number } | null>(null);

  useEffect(() => {
    if (!pathname || typeof window === "undefined") return;
    const now = Date.now();
    if (
      lastView.current &&
      lastView.current.path === pathname &&
      now - lastView.current.at < 1500
    ) {
      return;
    }
    lastView.current = { path: pathname, at: now };

    const workerUrl = process.env.NEXT_PUBLIC_DOWNLOAD_COUNTER_WORKER_URL;
    if (!workerUrl) return;

    const referrer = takeInitialReferrer();

    void fetch(`${workerUrl}/view`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: pathname,
        referrer,
        source: getTrafficSource(),
      }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  useEffect(() => {
    if (hasTrackedAttribution.current) return;
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const shareId = params.get("share_id");
    const utmSource = params.get("utm_source");
    if (shareId && utmSource === "share") {
      hasTrackedAttribution.current = true;
      captureShareAttributedVisit({
        shareId,
        referrer: document.referrer || undefined,
      });
    }
  }, [pathname]);

  useEffect(() => {
    if (hasTrackedCampaign.current) return;
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source");
    if (utmSource && utmSource !== "share") {
      hasTrackedCampaign.current = true;
      captureCampaignAttribution({
        utmSource,
        utmMedium: params.get("utm_medium"),
        utmCampaign: params.get("utm_campaign"),
        utmTerm: params.get("utm_term"),
        utmContent: params.get("utm_content"),
        referrer: document.referrer,
      });
    }
  }, [pathname]);

  return null;
}
