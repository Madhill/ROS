import { WorkspacePage } from "@/components/RosWorkspace";
import { OverviewView } from "@/components/views/OverviewView";

export default function HomePage() {
  return (
    <WorkspacePage instantRender>
      <OverviewView />
    </WorkspacePage>
  );
}
