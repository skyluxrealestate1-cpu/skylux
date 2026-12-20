/**
 * Report downloads are disabled across CRM Analytics for all users.
 */
export async function exportElementToPdf(
  _element: HTMLElement,
  _filename: string = "startup_crm_executive_report.pdf"
): Promise<void> {
  console.warn("Downloading PDF reports from CRM analytics is disabled for all users.");
}
