import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageContext";
import { ThemeProvider } from "@/components/ThemeContext";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1.0,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0B1428" },
    { media: "(prefers-color-scheme: light)", color: "#F6F2E8" }
  ]
};

export const metadata: Metadata = {
  title: "SkyLux CRM — Every lead, unit and deal, in one place",
  description:
    "SkyLux Properties × B-Blox Bilingual Real Estate CRM: 9 Sales Stages, Buyer Pipeline, Unit Inventory, Deals & Commissions, Tasks, Reports, HR & Finance.",
  icons: {
    icon: "/bblox-logo.png",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem('skylux_theme');var t=(s==='light'||s==='dark')?s:'light';var r=document.documentElement;r.classList.remove('light','dark');r.classList.add(t);r.setAttribute('data-theme',t);r.style.colorScheme=t;}catch(e){}})();`,
          }}
        />
      </head>
      <body className="antialiased bg-page text-ink selection:bg-[#D4AF37]/30 selection:text-[#0B1428]">
        <ThemeProvider>
          <LanguageProvider>
            {children}
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
