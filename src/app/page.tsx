import type { Metadata } from "next";
import { WorkspacePage } from "@/components/RosWorkspace";
import { OverviewView } from "@/components/views/OverviewView";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <WorkspacePage instantRender>
      <OverviewView />
    </WorkspacePage>
  );
}
