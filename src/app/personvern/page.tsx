import type { Metadata } from "next";
import { WorkspacePage } from "@/components/RosWorkspace";
import { PrivacyView } from "@/components/views/PrivacyView";

export const metadata: Metadata = {
  title: "Personvernerklæring og GDPR",
  description:
    "Les hvordan ROSapp (Risikofag.no) behandler personopplysninger, lokal lagring i nettleseren og Google Firebase-innlogging i tråd med GDPR.",
  alternates: {
    canonical: "/personvern",
  },
};

export default function PersonvernPage() {
  return (
    <WorkspacePage instantRender>
      <PrivacyView />
    </WorkspacePage>
  );
}
