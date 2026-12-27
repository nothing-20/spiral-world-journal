export type AnalyticsConsentState = "loading" | "unset" | "granted" | "denied";

export const ANALYTICS_CONSENT_STORAGE_KEY = "swj_analytics_consent";
export const ANALYTICS_CONSENT_EVENT = "swj-analytics-consent-change";
export const ANALYTICS_PREFERENCES_EVENT = "swj-analytics-preferences-open";

const GA_MEASUREMENT_ID_REGEX = /^G-[A-Z0-9]{6,16}$/;

export function getGaMeasurementId(): string | null {
  const raw = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  if (!raw) return null;
  return GA_MEASUREMENT_ID_REGEX.test(raw) ? raw : null;
}

export function isTrackablePublicPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return false;
  if (pathname === "/api" || pathname.startsWith("/api/")) return false;
  return true;
}

export function readStoredConsent(): Exclude<AnalyticsConsentState, "loading"> {
  if (typeof window === "undefined") {
    return "unset";
  }

  try {
    const stored = window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY);
    if (stored === "granted" || stored === "denied") {
      return stored;
    }
  } catch {
    // Storage access may be restricted by browser privacy settings.
  }

  return "unset";
}

export function writeStoredConsent(decision: "granted" | "denied"): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ANALYTICS_CONSENT_STORAGE_KEY, decision);
  } catch {
    // Ignore storage write errors in restricted browsing modes.
  }
  window.dispatchEvent(new Event(ANALYTICS_CONSENT_EVENT));
}

export function clearStoredConsent(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ANALYTICS_CONSENT_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
  window.dispatchEvent(new Event(ANALYTICS_CONSENT_EVENT));
}

export function openAnalyticsPreferences(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(ANALYTICS_PREFERENCES_EVENT));
}

export function getGaMeasurementCookieNames(measurementId: string): string[] {
  const normalized = measurementId.trim();
  const suffix = normalized.replace(/^G-/, "");
  return suffix ? ["_ga", `_ga_${suffix}`] : ["_ga"];
}

export function getGaCookieDomains(hostname: string): Array<string | undefined> {
  const cleanHost = hostname.trim().toLowerCase().replace(/^\.+|\.+$/g, "");
  if (
    !cleanHost ||
    cleanHost === "localhost" ||
    /^\d{1,3}(\.\d{1,3}){3}$/.test(cleanHost) ||
    cleanHost.includes(":")
  ) {
    return [undefined];
  }

  const labels = cleanHost.split(".").filter(Boolean);
  if (labels.length < 2) {
    return [undefined];
  }

  const domains: Array<string | undefined> = [undefined];
  for (let i = 0; i <= labels.length - 2; i += 1) {
    domains.push(`.${labels.slice(i).join(".")}`);
  }
  return domains;
}
