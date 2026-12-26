import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { Navbar } from "@/components/Navbar";
import { AuthProvider } from "@/context/AuthContext";
import { StoreProvider } from "@/context/StoreContext";
import { fetchSiteContentServer } from "@/lib/server-store";
import {
  DEFAULT_SITE_DESCRIPTION,
  GOOGLE_SITE_VERIFICATION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site-config";
import { buildGraph, buildOrganization, buildWebSite } from "@/lib/structured-data";
import "./globals.css";

const barlow = localFont({
  src: [
    { path: "./fonts/barlow-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/barlow-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/barlow-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/barlow-800.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-barlow",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: "Yozaimpex | Cricket, Football, Running & Training Gear UK",
    template: "%s | Yozaimpex",
  },
  description: DEFAULT_SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Yozaimpex | Cricket, Football, Running & Training Gear UK",
    description: DEFAULT_SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Yozaimpex | Cricket, Football, Running & Training Gear UK",
    description: DEFAULT_SITE_DESCRIPTION,
  },
  ...(GOOGLE_SITE_VERIFICATION
    ? { verification: { google: GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteContent = await fetchSiteContentServer();
  return (
    <html lang="en-GB" className={barlow.variable}>
      <body id="top">
        <AuthProvider>
          <StoreProvider>
            <Suspense fallback={null}>
              <Navbar />
            </Suspense>
            {children}
            <Suspense fallback={null}>
              <Footer />
            </Suspense>
          </StoreProvider>
        </AuthProvider>
        <JsonLd data={buildGraph([buildOrganization(siteContent), buildWebSite()])} />
      </body>
    </html>
  );
}
