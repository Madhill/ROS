import { WorkspacePage } from "@/components/RosWorkspace";
import { AnalysisFormView } from "@/components/del2/AnalysisFormView";
import { FORM_STEPS } from "@/lib/navigation";

export const dynamicParams = false;

export function generateStaticParams() {
  return FORM_STEPS.map((s) => ({ step: s.id }));
}

export default function Del2SkjemaStepPage() {
  return (
    <WorkspacePage>
      <AnalysisFormView />
    </WorkspacePage>
  );
}
