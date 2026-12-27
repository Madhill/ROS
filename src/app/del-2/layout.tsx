import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Del 2: Gjennomføring",
  robots: { index: false, follow: false },
};

export default function Del2Layout({ children }: { children: React.ReactNode }) {
  return children;
}
