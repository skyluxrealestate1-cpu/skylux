import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    // Preserve bookmarks, notifications and filtered links from the original CRM.
    return [
      { source: "/admin/reports", destination: "/admin/analytics", permanent: false },
      ...(process.env.NEXT_PUBLIC_SHOW_BUYER_INQUIRIES === "true" ? [] : [
        { source: "/admin/buyer-inquiries", destination: "/admin/dashboard", permanent: false },
      ]),
      { source: "/admin", destination: "/admin/dashboard", permanent: true },
      { source: "/admin/offices", destination: "/admin/units", permanent: true },
      { source: "/admin/admins", destination: "/admin/staff-permissions", permanent: true },
      { source: "/admin/contacts", destination: "/admin/buyer-inquiries", permanent: true },
      { source: "/admin/audits", destination: "/admin/audit-trail", permanent: true },
      { source: "/admin/notifications/audit", destination: "/admin/notification-audit", permanent: true },
      { source: "/admin/hr", destination: "/admin/hr-payroll", permanent: true },
      { source: "/admin/finance", destination: "/admin/finance-installments", permanent: true },
      { source: "/admin/overview", destination: "/admin/team-overview", permanent: true },
      { source: "/admin/buyers", destination: "/admin/buyer-workspace", permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
