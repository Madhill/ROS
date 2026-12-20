import type { Metadata } from "next";
import { RosProviders } from "@/components/RosProviders";
import "./globals.css";

export const metadata: Metadata = {
  title: "Helhetlig ROS-analyse | Risikofag.no (DSB-metodikk)",
  description:
    "Digitalt verktøy for gjennomføring, visualisering og oppfølging av helhetlig risiko- og sårbarhetsanalyse (ROS) for norske kommuner, virksomheter og objekter i tråd med DSBs metodeveileder.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="nb" suppressHydrationWarning>
      <head>
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/theme-boot.js" />
      </head>
      <body className="min-h-screen bg-ax-bg text-ax-text antialiased">
        <RosProviders>{children}</RosProviders>
      </body>
    </html>
  );
}
