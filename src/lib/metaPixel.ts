import { SITE_URL } from "@/lib/site";

/**
 * Meta (Facebook) Pixel, for Meta Ads that optimise for sign-ups. ConsentBanner loads it only after
 * the visitor accepts cookies, and sends a PageView for each route. Nothing loads without
 * VITE_META_PIXEL_ID, in development, or on any host but the live site (localhost, previews).
 *
 * Only PageView and CompleteRegistration are sent, with no parameters: never add an email, name,
 * phone, CV text or advanced matching here. Every call does nothing when window.fbq is missing.
 */
const PIXEL_ID = (import.meta.env.VITE_META_PIXEL_ID || "").trim();

interface Fbq {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Fbq;
  loaded: boolean;
  version: string;
  disablePushState: boolean;
  allowDuplicatePageViews: boolean;
}

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

// The pixel reports the full page URL, so it stays off where the URL itself is private: shared CVs
// (/r/<CV title>, usually a person's name), the one-time tokens in emailed links, and admin searches.
const PRIVATE_PATHS = /^\/(r|reset-password|verify-email|admin)(\/|$)/;
const onPrivatePage = () => PRIVATE_PATHS.test(window.location.pathname);

const track = (event: "PageView" | "CompleteRegistration") => {
  try {
    window.fbq?.("track", event);
  } catch {
    /* analytics must never break the page */
  }
};

/** Meta's standard base code, without its first PageView (see pageview). Safe to call repeatedly. */
export function loadMetaPixel() {
  if (!import.meta.env.PROD || !PIXEL_ID || window.fbq || onPrivatePage()) return;
  if (window.location.hostname !== new URL(SITE_URL).hostname) return;

  const fbq = ((...args: unknown[]) => {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  }) as Fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  // By default Meta's script sends its own PageView on every history change (private pages and query
  // changes included) and drops any later one sent by the page. ConsentBanner sends them instead.
  fbq.disablePushState = true;
  fbq.allowDuplicatePageViews = true;
  window.fbq = fbq;
  window._fbq ??= fbq;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);

  // No automatic events: they report clicked buttons' text and page metadata
  fbq("set", "autoConfig", false, PIXEL_ID);
  fbq("init", PIXEL_ID);
}

export const pageview = () => {
  if (!onPrivatePage()) track("PageView");
};

/** Call once, only after the server confirms it created a NEW account (never on login). */
export const completeRegistration = () => track("CompleteRegistration");
