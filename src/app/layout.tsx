import type { Metadata, Viewport } from "next";
import { RosProviders } from "@/components/RosProviders";
import "./globals.css";

const SITE_URL = "https://rosapp.risikofag.no";
const SITE_NAME = "ROSapp – Risikofag.no";
const DEFAULT_TITLE = "ROSapp – Helhetlig ROS-analyse etter DSB-metodikk | Risikofag.no";
const DEFAULT_DESCRIPTION =
  "Gjennomfør, visualiser og følg opp helhetlig ROS-analyse for norske kommuner, virksomheter og objekter etter Sivilbeskyttelsesloven § 14 og DSBs metodeveileder.";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0067c5" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1116" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: "%s | ROSapp – Risikofag.no",
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: "ROSapp",
  authors: [{ name: "Risikofag.no", url: "https://risikofag.no" }],
  creator: "Risikofag.no",
  publisher: "Risikofag.no",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/images/rosapp-logo.png", type: "image/png", sizes: "384x384" }],
    apple: [{ url: "/images/rosapp-logo.png", type: "image/png", sizes: "384x384" }],
  },
  alternates: {
    canonical: "/",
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
  openGraph: {
    type: "website",
    locale: "nb_NO",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [
      {
        url: "/images/rosapp-logo.png",
        width: 384,
        height: 384,
        alt: "ROSapp – Helhetlig risiko- og sårbarhetsanalyse fra Risikofag.no",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: ["/images/rosapp-logo.png"],
  },
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "ROSapp",
      alternateName: "Helhetlig ROS-analyse",
      url: SITE_URL,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      inLanguage: "nb",
      description: DEFAULT_DESCRIPTION,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "NOK",
      },
      publisher: {
        "@type": "Organization",
        name: "Risikofag.no",
        url: "https://risikofag.no",
        logo: `${SITE_URL}/images/rosapp-logo.png`,
      },
    },
    {
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: "nb",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="nb" className="dark" data-theme="dark" suppressHydrationWarning>
      <head>
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/theme-boot.js" />
        <script type="application/ld+json">{JSON.stringify(STRUCTURED_DATA)}</script>
      </head>
      <body className="min-h-screen bg-ax-bg text-ax-text antialiased">
        <RosProviders>{children}</RosProviders>
      </body>
    </html>
  );
}
