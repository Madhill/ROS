import type { Metadata } from "next";
import { WorkspacePage } from "@/components/RosWorkspace";
import { OverviewView } from "@/components/views/OverviewView";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function OversiktPage() {
  return (
    <WorkspacePage instantRender>
      <OverviewView />
    </WorkspacePage>
  );
}
