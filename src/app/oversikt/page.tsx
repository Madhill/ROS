import { WorkspacePage } from "@/components/RosWorkspace";
import { OverviewView } from "@/components/views/OverviewView";

export default function OversiktPage() {
  return (
    <WorkspacePage instantRender>
      <OverviewView />
    </WorkspacePage>
  );
}
