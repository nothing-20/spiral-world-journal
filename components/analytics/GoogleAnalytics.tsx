"use client";

import {
  Suspense,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import Script from "next/script";
import {
  ANALYTICS_CONSENT_EVENT,
  ANALYTICS_PREFERENCES_EVENT,
  getGaCookieDomains,
  getGaMeasurementCookieNames,
  getGaMeasurementId,
  isTrackablePublicPath,
  readStoredConsent,
  writeStoredConsent,
  type AnalyticsConsentState,
} from "@/lib/analytics/ga4";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function subscribeConsent(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  window.addEventListener("storage", callback);
  window.addEventListener(ANALYTICS_CONSENT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(ANALYTICS_CONSENT_EVENT, callback);
  };
}

function getServerConsentSnapshot(): AnalyticsConsentState {
  return "loading";
}

function clearGaCookies(measurementId: string): void {
  if (typeof document === "undefined") return;
  const targetNames = new Set(getGaMeasurementCookieNames(measurementId));
  const domains = getGaCookieDomains(window.location.hostname);
  const cookies = document.cookie ? document.cookie.split(";") : [];

  for (const rawCookie of cookies) {
    const eqIndex = rawCookie.indexOf("=");
    const name = (eqIndex >= 0 ? rawCookie.slice(0, eqIndex) : rawCookie).trim();
    if (!targetNames.has(name)) continue;

    for (const domain of domains) {
      const domainPart = domain ? `; domain=${domain}` : "";
      document.cookie = `${name}=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0; path=/${domainPart}; SameSite=Lax`;
    }
  }
}

function hasBrowserOptOutSignal(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return (
    nav.doNotTrack === "1" ||
    nav.globalPrivacyControl === true
  );
}

type GaPageViewTrackerProps = {
  measurementId: string;
  consent: AnalyticsConsentState;
  scriptReady: boolean;
};

function GaPageViewTracker({
  measurementId,
  consent,
  scriptReady,
}: GaPageViewTrackerProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedUrlRef = useRef<string | null>(null);

  const searchString = searchParams.toString();
  const fullPath = searchString ? `${pathname}?${searchString}` : pathname;
  const isTrackable = isTrackablePublicPath(pathname);

  useEffect(() => {
    if (consent !== "granted" || !isTrackable) {
      if (consent === "denied") {
        lastTrackedUrlRef.current = null;
      }
      return;
    }

    if (!scriptReady && typeof window.gtag !== "function") {
      return;
    }

    if (typeof window.gtag !== "function") {
      return;
    }

    if (lastTrackedUrlRef.current === fullPath) {
      return;
    }

    lastTrackedUrlRef.current = fullPath;
    window.gtag("event", "page_view", {
      send_to: measurementId,
      page_path: fullPath,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [consent, fullPath, isTrackable, measurementId, scriptReady]);

  return null;
}

export function GoogleAnalytics() {
  const measurementId = getGaMeasurementId();
  const pathname = usePathname();
  const consent = useSyncExternalStore(
    subscribeConsent,
    readStoredConsent,
    getServerConsentSnapshot
  );

  const [scriptReady, setScriptReady] = useState(false);
  const [forceBannerOpen, setForceBannerOpen] = useState(false);

  useEffect(() => {
    function handleOpenPreferences() {
      setForceBannerOpen(true);
    }
    window.addEventListener(ANALYTICS_PREFERENCES_EVENT, handleOpenPreferences);
    return () => {
      window.removeEventListener(
        ANALYTICS_PREFERENCES_EVENT,
        handleOpenPreferences
      );
    };
  }, []);

  if (!measurementId || !isTrackablePublicPath(pathname)) {
    return null;
  }

  const activeMeasurementId = measurementId;
  const showBanner =
    consent === "unset" || (consent !== "loading" && forceBannerOpen);

  function handleAccept() {
    (window as unknown as Record<string, unknown>)[
      `ga-disable-${activeMeasurementId}`
    ] = false;
    writeStoredConsent("granted");
    setForceBannerOpen(false);
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
    }
  }

  function handleDecline() {
    (window as unknown as Record<string, unknown>)[
      `ga-disable-${activeMeasurementId}`
    ] = true;
    writeStoredConsent("denied");
    setForceBannerOpen(false);
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
    }
    clearGaCookies(activeMeasurementId);
  }

  const shouldLoadGaScripts =
    consent === "granted" && isTrackablePublicPath(pathname);

  return (
    <>
      {shouldLoadGaScripts && (
        <>
          <Script
            id="swj-ga4-loader"
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`}
            strategy="afterInteractive"
            onLoad={() => setScriptReady(true)}
          />
          <Script id="swj-ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = window.gtag || gtag;
              gtag('consent', 'default', {
                analytics_storage: 'granted',
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied'
              });
              gtag('set', {
                send_page_view: false
              });
              gtag('js', new Date());
              gtag('config', '${measurementId}', {
                send_page_view: false,
                anonymize_ip: true
              });
            `}
          </Script>
          <Suspense fallback={null}>
            <GaPageViewTracker
              measurementId={measurementId}
              consent={consent}
              scriptReady={scriptReady}
            />
          </Suspense>
        </>
      )}

      {showBanner && (
        <aside
          className="consent-banner"
          aria-label="Analytics consent"
          role="region"
        >
          <div className="container consent-banner-inner">
            <div className="consent-copy">
              <strong>Optional site analytics</strong>
              <p>
                Spiral World Journal would like to use Google Analytics 4 to
                understand which explanations are most helpful. Analytics stays
                off unless you accept, never runs in admin areas, and never uses
                advertising tracking.{" "}
                {hasBrowserOptOutSignal() && (
                  <span>
                    Browser privacy preference detected — analytics remains off
                    unless you opt in.
                  </span>
                )}{" "}
                <Link href="/privacy-policy">Privacy policy</Link>.
              </p>
            </div>
            <div className="consent-actions">
              <button
                type="button"
                onClick={handleDecline}
                className="button consent-decline-btn"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={handleAccept}
                className="button button-primary consent-accept-btn"
              >
                Accept analytics
              </button>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
