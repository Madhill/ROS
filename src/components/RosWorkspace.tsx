"use client";

import React from "react";
import { RosProvider, useRos } from "@/context/RosContext";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { AppShell } from "@/components/layout/AppShell";
import { LandingPage } from "@/components/views/LandingPage";
import { OverviewView } from "@/components/views/OverviewView";
import { ProfileScopeView } from "@/components/del1/ProfileScopeView";
import { OrgDescriptionView } from "@/components/del1/OrgDescriptionView";
import { CriticalFunctionsView } from "@/components/del1/CriticalFunctionsView";
import { ActorsView } from "@/components/del1/ActorsView";
import { EventSelectionView } from "@/components/del2/EventSelectionView";
import { AnalysisFormView } from "@/components/del2/AnalysisFormView";
import { DashboardView } from "@/components/del3/DashboardView";
import { BowTieView } from "@/components/del3/BowTieDiagram";
import { MatricesView } from "@/components/del3/MatricesView";
import { VulnerabilityDependencyView } from "@/components/del3/VulnerabilityDependencyView";
import { ActionPlanView } from "@/components/del3/ActionPlanView";
import { ReportExportView } from "@/components/del3/ReportExportView";

function ActiveSectionRenderer() {
  const { activeSection, hydrated } = useRos();

  if (!hydrated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="rounded-[8px] border border-ax-border bg-ax-surface px-6 py-4 text-sm font-semibold text-ax-text shadow-xs">
          Laster Helhetlig ROS-analyse…
        </div>
      </div>
    );
  }

  switch (activeSection) {
    case "oversikt":
      return <OverviewView />;
    case "del1-profil":
      return <ProfileScopeView />;
    case "del1-beskrivelse":
      return <OrgDescriptionView />;
    case "del1-funksjoner":
      return <CriticalFunctionsView />;
    case "del1-aktorer":
      return <ActorsView />;
    case "del2-hendelser":
      return <EventSelectionView />;
    case "del2-skjema":
      return <AnalysisFormView />;
    case "del3-dashbord":
      return <DashboardView />;
    case "del3-sloyfe":
      return <BowTieView />;
    case "del3-matriser":
      return <MatricesView />;
    case "del3-avhengigheter":
      return <VulnerabilityDependencyView />;
    case "del3-oppfolging":
      return <ActionPlanView />;
    case "del3-rapport":
      return <ReportExportView />;
    default:
      return <OverviewView />;
  }
}

function WorkspaceGate() {
  const { showLanding } = useRos();

  if (showLanding) {
    return <LandingPage />;
  }

  return (
    <AppShell>
      <ActiveSectionRenderer />
    </AppShell>
  );
}

export function RosWorkspace() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RosProvider>
          <WorkspaceGate />
        </RosProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
