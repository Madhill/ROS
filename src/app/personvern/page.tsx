import { WorkspacePage } from "@/components/RosWorkspace";
import { PrivacyView } from "@/components/views/PrivacyView";

export default function PersonvernPage() {
  return (
    <WorkspacePage instantRender>
      <PrivacyView />
    </WorkspacePage>
  );
}
