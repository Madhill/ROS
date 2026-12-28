"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRos } from "@/context/RosContext";
import { useAuth } from "@/context/AuthContext";
import { NavSectionId, PhaseId } from "@/types/ros";
import { HORIZONTAL_PROCESS_FLOW, SECTION_PATHS } from "@/lib/navigation";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { PstThreatBar } from "@/components/layout/PstThreatBar";
import { AuthControl } from "@/components/auth/AuthControl";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Compass,
  FileSpreadsheet,
  FileText,
  GitFork,
  Grid3X3,
  Layers,
  Lock,
  Network,
  RotateCcw,
  Shield,
  Sliders,
  Users,
} from "lucide-react";

interface SubNavItem {
  id: NavSectionId;
  code?: string;
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  isHub?: boolean;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    project,
    activePhase,
    activeSection,
    resetProject,
    progress,
    terms,
    toast,
  } = useRos();
  const { user, openAccountModal } = useAuth();
  const pathname = usePathname();
  const isPrivacyPage = pathname === "/personvern";

  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const mainPhases: {
    phase: PhaseId;
    stepNum?: string;
    title: string;
    subtitle: string;
    href: string;
    percent?: number;
  }[] = [
    {
      phase: "oversikt",
      title: "Oversikt",
      subtitle: "Startside",
      href: "/oversikt",
      percent: progress.totalPercent,
    },
    {
      phase: "del1",
      stepNum: "1",
      title: "Del 1: Rammer",
      subtitle: "4 steg",
      href: "/del-1",
      percent: progress.del1Percent,
    },
    {
      phase: "del2",
      stepNum: "2",
      title: "Del 2: Gjennomføring",
      subtitle: "2 steg",
      href: "/del-2",
      percent: progress.del2Percent,
    },
    {
      phase: "del3",
      stepNum: "3",
      title: "Del 3: Rapporter",
      subtitle: "6 steg",
      href: "/del-3",
      percent: progress.del3Percent,
    },
  ];

  const subPagesByPhase: Record<Exclude<PhaseId, "oversikt">, SubNavItem[]> = {
    del1: [
      {
        id: "del1",
        label: "Del 1-oversikt",
        href: SECTION_PATHS.del1,
        icon: Layers,
        isHub: true,
      },
      {
        id: "del1-profil",
        code: "1.1",
        label: "Profil og omfang",
        href: SECTION_PATHS["del1-profil"],
        icon: Sliders,
      },
      {
        id: "del1-beskrivelse",
        code: "1.2",
        label: terms.descriptionTitle,
        href: SECTION_PATHS["del1-beskrivelse"],
        icon: BookOpen,
      },
      {
        id: "del1-funksjoner",
        code: "1.3",
        label: "Kritiske funksjoner",
        href: SECTION_PATHS["del1-funksjoner"],
        icon: Shield,
        badge: project.criticalFunctions.filter((f) => f.active).length,
      },
      {
        id: "del1-aktorer",
        code: "1.4",
        label: "Aktører og involvering",
        href: SECTION_PATHS["del1-aktorer"],
        icon: Users,
        badge: project.actors.length,
      },
    ],
    del2: [
      {
        id: "del2",
        label: "Del 2-oversikt",
        href: SECTION_PATHS.del2,
        icon: Layers,
        isHub: true,
      },
      {
        id: "del2-hendelser",
        code: "2.1",
        label: "Utvalg av hendelser",
        href: SECTION_PATHS["del2-hendelser"],
        icon: AlertTriangle,
        badge: project.events.length,
      },
      {
        id: "del2-skjema",
        code: "2.2",
        label: "Digitalt analyseskjema",
        href: SECTION_PATHS["del2-skjema"],
        icon: FileSpreadsheet,
        badge: `${progress.completedEvents}/${progress.totalEvents}`,
      },
    ],
    del3: [
      {
        id: "del3",
        label: "Del 3-oversikt",
        href: SECTION_PATHS.del3,
        icon: Layers,
        isHub: true,
      },
      {
        id: "del3-dashbord",
        code: "3.1",
        label: "ROS-dashbord",
        href: SECTION_PATHS["del3-dashbord"],
        icon: BarChart3,
      },
      {
        id: "del3-sloyfe",
        code: "3.2",
        label: "Sløyfemodell",
        href: SECTION_PATHS["del3-sloyfe"],
        icon: GitFork,
      },
      {
        id: "del3-matriser",
        code: "3.3",
        label: "Matriser",
        href: SECTION_PATHS["del3-matriser"],
        icon: Grid3X3,
      },
      {
        id: "del3-avhengigheter",
        code: "3.4",
        label: "Avhengigheter",
        href: SECTION_PATHS["del3-avhengigheter"],
        icon: Network,
      },
      {
        id: "del3-oppfolging",
        code: "3.5",
        label: "Oppfølging",
        href: SECTION_PATHS["del3-oppfolging"],
        icon: ClipboardCheck,
        badge: project.actionPlan.length,
      },
      {
        id: "del3-rapport",
        code: "3.6",
        label: "Rapport & PDF",
        href: SECTION_PATHS["del3-rapport"],
        icon: FileText,
      },
    ],
  };

  const activeSubPages =
    activePhase !== "oversikt" ? subPagesByPhase[activePhase] : null;

  // Compute previous & next individual page in the horizontal flow
  const flowIndex = HORIZONTAL_PROCESS_FLOW.findIndex((n) => n.section === activeSection);
  const prevNode = flowIndex > 0 ? HORIZONTAL_PROCESS_FLOW[flowIndex - 1] : null;
  const nextNode =
    flowIndex >= 0 && flowIndex < HORIZONTAL_PROCESS_FLOW.length - 1
      ? HORIZONTAL_PROCESS_FLOW[flowIndex + 1]
      : null;

  return (
    <div className="flex min-h-screen flex-col bg-ax-bg text-ax-text">
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />

      {/* Top Brand Header (scrolls naturally so working area stays generous) */}
      <header className="no-print bg-ax-surface">
        {/* Row 1: Brand + Active Entity + Global Utilities */}
        <div className="border-b border-ax-border">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <Link
                href="/oversikt"
                title="Til Oversikt (forsiden)"
                aria-label="Til Oversikt (forsiden)"
                className="group flex min-w-0 items-center gap-3 text-left sm:gap-3.5"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/rosapp-logo.png"
                  alt="ROSapp logo"
                  width={72}
                  height={72}
                  className="h-12 w-12 shrink-0 rounded-[10px] border border-ax-border-strong/40 object-cover shadow-sm transition group-hover:scale-[1.02] group-hover:opacity-95 sm:h-[72px] sm:w-[72px]"
                />
                <span className="min-w-0 text-sm leading-tight font-bold tracking-[-0.02em] text-ax-text sm:text-xl lg:text-2xl">
                  Helhetlig risiko- og sårbarhetsanalyse
                </span>
              </Link>
            </div>

            {/* Right Utility Controls — uniform h-9 sibling heights */}
            <div className="flex flex-wrap items-center gap-2">
              <PstThreatBar />

              <button
                type="button"
                onClick={() => {
                  if (
                    project.events.length === 0 ||
                    window.confirm(
                      "Vil du starte en helt ny, blank ROS-analyse? Husk å ta JSON-eksport hvis du vil ta vare på nåværende analyse."
                    )
                  ) {
                    resetProject();
                  }
                }}
                title="Nullstill til blank analyse"
                className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-ax-border-input bg-ax-surface px-3 text-xs font-semibold text-ax-text-subtle transition hover:border-ax-danger-border hover:bg-ax-danger-bg hover:text-ax-danger-text"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden xl:inline">Nullstill</span>
              </button>

              {/* Active Project Identity Pill (only shown when relevant) */}
              {(activePhase !== "oversikt" ||
                project.profile.organizationName.trim().length > 0 ||
                project.events.length > 0) && (
                <div className="hidden h-9 items-center gap-2 rounded-[6px] border border-ax-border bg-ax-bg px-3 md:flex">
                  <span className="max-w-[200px] truncate text-xs font-bold text-ax-text">
                    {project.profile.organizationName || `Uten navn (${terms.org})`}
                  </span>
                  <span className="text-xs font-semibold text-ax-blue tabular">
                    {progress.totalPercent}%
                  </span>
                </div>
              )}

              <AuthControl compact />
            </div>
          </div>
        </div>

        {/* Row 2 + Row 3: Sticky Process & Sub-Page Navigation */}
        <div className="sticky top-0 z-30 bg-ax-surface/95 backdrop-blur-xs">
        <nav
          aria-label="Hovedprosess (Del 1 til Del 3)"
          className="bg-ax-bg/85 backdrop-blur-xs"
        >
          <div className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
            <ol className="grid grid-cols-2 gap-2 lg:flex lg:items-stretch lg:gap-2">
              {mainPhases.map((item, idx) => {
                const isActive = !isPrivacyPage && activePhase === item.phase;
                const isComplete = (item.percent ?? 0) >= 100 && item.phase !== "oversikt";
                const itemFlex =
                  item.phase === "oversikt"
                    ? "lg:w-[180px] lg:shrink-0"
                    : "lg:min-w-0 lg:flex-1";

                return (
                  <React.Fragment key={item.phase}>
                    <li className={`flex items-stretch ${itemFlex}`}>
                      <Link
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                        title={
                          !user && item.phase !== "oversikt"
                            ? "Krever gratis konto (Google eller e-post)"
                            : undefined
                        }
                        onClick={(e) => {
                          if (!user && item.phase !== "oversikt") {
                            e.preventDefault();
                            openAccountModal(item.href);
                          }
                        }}
                        className={`group relative flex h-full w-full items-center justify-between gap-2 rounded-[10px] border-2 px-3 py-2.5 transition sm:px-3.5 ${
                          isActive
                            ? "border-ax-blue bg-ax-blue-soft shadow-xs"
                            : "border-ax-border-strong bg-ax-surface hover:border-ax-blue hover:bg-ax-surface-hover"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          {item.stepNum ? (
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold tabular transition sm:h-9 sm:w-9 ${
                                isActive
                                  ? "bg-ax-blue-btn text-white"
                                  : isComplete
                                  ? "bg-[#06893A] text-white"
                                  : "bg-ax-subtle text-ax-text"
                              }`}
                            >
                              {isComplete && !isActive ? (
                                <Check className="h-4 w-4" />
                              ) : (
                                item.stepNum
                              )}
                            </span>
                          ) : (
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] sm:h-9 sm:w-9 ${
                                isActive
                                  ? "bg-ax-blue-btn text-white"
                                  : "bg-ax-subtle text-ax-blue"
                              }`}
                            >
                              <Compass className="h-4 w-4" />
                            </span>
                          )}

                          <div className="min-w-0">
                            <div
                              className={`flex items-center gap-1.5 leading-tight font-bold whitespace-nowrap text-sm ${
                                isActive
                                  ? "text-ax-blue-deep"
                                  : "text-ax-text group-hover:text-ax-blue"
                              }`}
                            >
                              <span className="truncate">{item.title}</span>
                              {!user && item.phase !== "oversikt" && (
                                <Lock
                                  className="h-3.5 w-3.5 shrink-0 text-ax-text-subtle"
                                  aria-label="Krever registrering"
                                />
                              )}
                            </div>
                            <div className="mt-0.5 truncate text-xs text-ax-text-subtle">
                              {item.subtitle}
                            </div>
                          </div>
                        </div>

                        {typeof item.percent === "number" && item.phase !== "oversikt" && (
                          <div className="shrink-0 text-right">
                            <span
                              className={`text-xs font-bold tabular sm:text-sm ${
                                isActive ? "text-ax-blue-deep" : "text-ax-blue"
                              }`}
                            >
                              {item.percent}%
                            </span>
                            <div className="mt-1 h-1.5 w-11 overflow-hidden rounded-full bg-ax-border">
                              <div
                                className="h-full rounded-full bg-ax-blue-btn transition-all duration-300"
                                style={{ width: `${item.percent}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </Link>
                    </li>

                    {idx === 0 && (
                      <li aria-hidden="true" className="hidden w-1 shrink-0 lg:block" />
                    )}

                    {/* Horizontal connector arrow between Del 1 -> Del 2 -> Del 3 */}
                    {idx >= 1 && idx < mainPhases.length - 1 && (
                      <li
                        aria-hidden="true"
                        className="hidden shrink-0 items-center justify-center text-ax-blue/70 lg:flex"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </li>
                    )}
                  </React.Fragment>
                );
              })}
            </ol>
          </div>
        </nav>

        {/* Row 3: Scoped Horizontal Sub-Page Pipeline for the Active Del ONLY */}
        {activeSubPages && (
          <nav
            aria-label={`Undersider for ${activePhase.toUpperCase()}`}
            className="border-t border-ax-border bg-ax-surface"
          >
            <div className="mx-auto max-w-7xl px-4 py-1.5 sm:px-6 lg:px-8">
              <ol className="flex flex-wrap items-center justify-start gap-1.5 xl:flex-nowrap xl:gap-1.5">
                {activeSubPages.map((sub, idx) => {
                  const Icon = sub.icon;
                  const isActive = activeSection === sub.id;

                  return (
                    <React.Fragment key={sub.id}>
                      <li className="shrink-0">
                        <Link
                          href={sub.href}
                          aria-current={isActive ? "page" : undefined}
                          className={`inline-flex h-8 items-center gap-1.5 rounded-[6px] border-2 px-2.5 text-xs font-bold whitespace-nowrap transition ${
                            isActive
                              ? "border-ax-blue bg-ax-blue-btn text-white shadow-2xs"
                              : sub.isHub
                              ? "border-ax-border bg-ax-bg text-ax-text-subtle hover:border-ax-blue hover:text-ax-blue"
                              : "border-ax-border-strong bg-ax-surface text-ax-text hover:border-ax-blue hover:bg-ax-blue-soft hover:text-ax-blue"
                          }`}
                        >
                          <Icon
                            className={`h-3.5 w-3.5 shrink-0 ${
                              isActive ? "text-white" : "text-ax-blue"
                            }`}
                          />
                          {sub.code && (
                            <span
                              className={`text-[11px] font-bold tabular ${
                                isActive ? "text-white/90" : "text-ax-blue"
                              }`}
                            >
                              {sub.code}
                            </span>
                          )}
                          <span>{sub.label}</span>
                          {sub.badge !== undefined && (
                            <span
                              className={`rounded-[4px] px-1.5 py-0.5 text-[11px] font-semibold tabular ${
                                isActive
                                  ? "bg-white/20 text-white"
                                  : "bg-ax-subtle text-ax-text-subtle"
                              }`}
                            >
                              {sub.badge}
                            </span>
                          )}
                        </Link>
                      </li>

                      {idx < activeSubPages.length - 1 && (
                        <li
                          aria-hidden="true"
                          className="hidden shrink-0 text-ax-text-subtle/70 xl:flex xl:items-center"
                        >
                          {sub.isHub ? (
                            <span className="w-2" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5" />
                          )}
                        </li>
                      )}
                    </React.Fragment>
                  );
                })}
              </ol>
            </div>
          </nav>
        )}
        </div>
      </header>

      {/* Main Individual Page Content */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex-1">{children}</div>

        {/* Bottom Horizontal Step Paginator across Individual Pages */}
        {!isPrivacyPage && activeSection !== "del2-skjema" && (prevNode || nextNode) && (
          <nav
            aria-label="Forrige og neste side i prosessen"
            className="no-print mt-8 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-ax-border bg-ax-surface px-4 py-3 shadow-[0_1px_2px_rgba(35,38,42,0.04)]"
          >
            <div className="w-full sm:w-auto">
              {prevNode ? (
                <Link
                  href={prevNode.path}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-4 text-xs font-bold text-ax-text transition hover:border-ax-blue hover:bg-ax-blue-soft hover:text-ax-blue sm:w-auto sm:text-sm"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0" />
                  <span className="truncate">Forrige: {prevNode.shortTitle}</span>
                </Link>
              ) : (
                <span className="inline-flex items-center gap-2 text-xs font-bold text-ax-text-subtle">
                  Side 1 i prosessen: Oversikt
                </span>
              )}
            </div>

            <div className="hidden items-center gap-3 text-xs text-ax-text-subtle md:flex">
              <span className="font-semibold text-ax-blue tabular">
                Side {flowIndex + 1} av {HORIZONTAL_PROCESS_FLOW.length}
              </span>
              <span className="font-semibold text-ax-text">
                {HORIZONTAL_PROCESS_FLOW[flowIndex]?.phaseLabel}
              </span>
            </div>

            <div className="w-full sm:w-auto">
              {nextNode && (
                <Link
                  href={nextNode.path}
                  onClick={(e) => {
                    if (!user && nextNode.path !== "/oversikt") {
                      e.preventDefault();
                      openAccountModal(nextNode.path);
                    }
                  }}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[6px] bg-ax-blue-btn px-5 text-xs font-bold text-white shadow-xs transition hover:bg-ax-blue-btn-hover sm:w-auto sm:text-sm"
                >
                  <span className="truncate">Neste: {nextNode.shortTitle}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
              )}
            </div>
          </nav>
        )}
      </main>

      {/* Compact Footer with Privacy / GDPR Link */}
      <footer className="no-print border-t border-ax-border bg-ax-surface/80">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-xs text-ax-text-subtle sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-bold text-ax-text">ROSapp</span>
            <span>En tjeneste fra Risikofag.no</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/personvern"
              className="font-semibold text-ax-text-subtle transition hover:text-ax-blue hover:underline"
            >
              Personvern og GDPR
            </Link>
          </div>
        </div>
      </footer>

      {/* Toast Notification */}
      {toast && (
        <div className="no-print fixed right-4 bottom-4 z-50 max-w-md">
          <div
            className={`flex items-center gap-2.5 rounded-[6px] border px-4 py-3 text-xs font-semibold shadow-md ${
              toast.tone === "success"
                ? "border-ax-success-border bg-ax-success-bg text-ax-success-text"
                : toast.tone === "warning"
                ? "border-ax-warn-border bg-ax-warn-bg text-ax-warn-text"
                : "border-ax-blue-border-strong bg-ax-blue-soft text-ax-blue-deep"
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toast.text}</span>
          </div>
        </div>
      )}
    </div>
  );
}
