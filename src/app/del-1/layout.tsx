import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Del 1: Rammer",
  robots: { index: false, follow: false },
};

export default function Del1Layout({ children }: { children: React.ReactNode }) {
  return children;
}
