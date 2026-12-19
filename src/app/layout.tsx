import type { Metadata } from "next";
import { RosProviders } from "@/components/RosProviders";
import "./globals.css";

export const metadata: Metadata = {
  title: "Helhetlig ROS-analyse | Risikofag.no (DSB-metodikk)",
  description:
    "Digitalt verktøy for gjennomføring, visualisering og oppfølging av helhetlig risiko- og sårbarhetsanalyse (ROS) for norske kommuner, virksomheter og objekter i tråd med DSBs metodeveileder.",
};

const THEME_BOOT_SCRIPT = `(function(){try{var k="helhetlig-ros-theme-v1";var s=localStorage.getItem(k);var d=s==="dark"||(s!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;if(d){r.classList.add("dark");r.dataset.theme="dark";r.style.colorScheme="dark";}else{r.classList.remove("dark");r.dataset.theme="light";r.style.colorScheme="light";}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="nb" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-ax-bg text-ax-text antialiased">
        <RosProviders>{children}</RosProviders>
      </body>
    </html>
  );
}
