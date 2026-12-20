import type { FullAnalyticsPayload } from "@/types";

/**
 * Report downloads are disabled across CRM Analytics for all users.
 */
export function exportAnalyticsToExcel(
  _data: FullAnalyticsPayload,
  _filenamePrefix: string = "startup_crm_analytics"
): void {
  console.warn("Downloading Excel reports from CRM analytics is disabled for all users.");
}
