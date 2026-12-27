"use client";

import { usePathname } from "next/navigation";
import {
  getGaMeasurementId,
  isTrackablePublicPath,
  openAnalyticsPreferences,
} from "@/lib/analytics/ga4";

type AnalyticsPreferencesButtonProps = {
  className?: string;
  label?: string;
};

export function AnalyticsPreferencesButton({
  className = "footer-pref-btn",
  label = "Analytics preferences",
}: AnalyticsPreferencesButtonProps) {
  const measurementId = getGaMeasurementId();
  const pathname = usePathname();

  if (!measurementId || !isTrackablePublicPath(pathname)) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={openAnalyticsPreferences}
      className={className}
    >
      {label}
    </button>
  );
}
