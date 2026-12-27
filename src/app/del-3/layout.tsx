import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Del 3: Rapporter",
  robots: { index: false, follow: false },
};

export default function Del3Layout({ children }: { children: React.ReactNode }) {
  return children;
}
