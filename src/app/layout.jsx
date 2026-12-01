import { DM_Sans } from "next/font/google";
import "./globals.css";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { LocationProvider } from "@/components/LocationContext";
import { AuthProvider } from "@/components/AuthContext";
import { CartProvider } from "@/components/CartContext";
import CartDrawer from "@/components/CartDrawer";
import { DEFAULT_OG_IMAGE, SITE_LOGO, SITE_NAME, SITE_URL } from "@/lib/seo";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Estind | Buy & Rent Verified Properties, Projects & Home Services",
    template: "%s | Estind",
  },
  description:
    "Discover verified flats, builder floors, villas, new residential projects, local home services, and property legal documentation across Noida & NCR on Estind.",
  keywords: [
    "Estind",
    "flats for sale in Noida",
    "flats for rent in Noida",
    "verified properties",
    "real estate projects",
    "home services",
    "property legal support",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: SITE_NAME,
    title: "Estind | Buy & Rent Verified Properties, Projects & Home Services",
    description:
      "Discover verified flats, builder floors, villas, new residential projects, home services, and property legal support on Estind.",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Estind Real Estate & Home Services",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Estind | Verified Properties, Projects & Home Services",
    description:
      "Buy or rent verified properties, explore projects, book home services, and handle legal documentation on Estind.",
    images: [DEFAULT_OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  logo: SITE_LOGO,
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/sale/properties-for-sale-in-noida`,
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${dmSans.variable}`}
    >
      <body className={`min-h-full flex flex-col text-slate-900 ${dmSans.className}`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <LocationProvider>
          <AuthProvider>
            <CartProvider>
              <Navbar />
              <main className="flex-1 flex flex-col">
                {children}
              </main>
              <Footer />
              <CartDrawer />
            </CartProvider>
          </AuthProvider>
        </LocationProvider>
      </body>
    </html>
  );
}
