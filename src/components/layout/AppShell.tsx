"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRos } from "@/context/RosContext";
import { useAuth } from "@/context/AuthContext";
import { NavSectionId, PhaseId } from "@/types/ros";
import { HORIZONTAL_PROCESS_FLOW, SECTION_PATHS } from "@/lib/navigation";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { AuthControl } from "@/components/auth/AuthControl";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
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
      subtitle: "Om tjenesten & gratis konto",
      href: "/oversikt",
      percent: progress.totalPercent,
    },
    {
      phase: "del1",
      stepNum: "1",
      title: "Del 1: Rammer",
      subtitle: "4 undersider (1.1–1.4)",
      href: "/del-1",
      percent: progress.del1Percent,
    },
    {
      phase: "del2",
      stepNum: "2",
      title: "Del 2: Gjennomføring",
      subtitle: `${progress.completedEvents}/${progress.totalEvents} skjema (2.1–2.2)`,
      href: "/del-2",
      percent: progress.del2Percent,
    },
    {
      phase: "del3",
      stepNum: "3",
      title: "Del 3: Rapporter",
      subtitle: "6 undersider (3.1–3.6)",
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

      {/* Top Sticky Horizontal Navigation Header */}
      <header className="no-print sticky top-0 z-30 bg-ax-surface shadow-2xs">
        {/* Row 1: Brand + Active Entity + Global Utilities */}
        <div className="border-b border-ax-border">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-4">
              <Link
                href="/oversikt"
                title="Til Oversikt (forsiden)"
                aria-label="Til Oversikt (forsiden)"
                className="group flex shrink-0 items-center gap-3.5 text-left sm:gap-4"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/rosapp-logo.png"
                  alt="ROSapp logo"
                  width={108}
                  height={108}
                  className="h-[88px] w-[88px] shrink-0 rounded-[12px] border border-ax-border-strong/40 object-cover shadow-md transition group-hover:scale-[1.02] group-hover:opacity-95 sm:h-[108px] sm:w-[108px]"
                />
              </Link>
            </div>

            {/* Right Utility Controls */}
            <div className="flex flex-wrap items-center gap-2">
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
                className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-2.5 py-1.5 text-xs font-bold text-ax-text-subtle transition hover:border-ax-danger-border hover:bg-ax-danger-bg hover:text-ax-danger-text"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">Nullstill</span>
              </button>

              {/* Active Project Identity Pill */}
              <div className="hidden items-center gap-2.5 rounded-[6px] border border-ax-border bg-ax-bg px-3 py-1.5 md:flex">
                <span className="h-2 w-2 shrink-0 rounded-full bg-ax-blue-btn" />
                <span className="max-w-[210px] truncate text-xs font-bold text-ax-text">
                  {project.profile.organizationName || `Uten navn (${terms.org})`}
                </span>
                <span className="rounded bg-ax-blue-soft px-1.5 py-0.5 font-mono text-[11px] font-bold text-ax-blue tabular">
                  {progress.totalPercent}%
                </span>
                {user && (
                  <span
                    className="hidden max-w-[140px] truncate rounded border border-ax-success-border bg-ax-success-bg px-1.5 py-0.5 text-[10px] font-semibold text-ax-success-text xl:inline"
                    title={user.email || ""}
                  >
                    {user.displayName || user.email}
                  </span>
                )}
              </div>

              <AuthControl compact />
              <ThemeToggle compact />
            </div>
          </div>
        </div>

        {/* Row 2: Horizontal Main Process Bar (Oversikt | Del 1 -> Del 2 -> Del 3) */}
        <nav
          aria-label="Hovedprosess (Del 1 til Del 3)"
          className="bg-ax-bg/85 backdrop-blur-xs"
        >
          <div className="mx-auto max-w-7xl overflow-x-auto px-4 py-3.5 sm:px-6 lg:px-8">
            <ol className="flex min-w-max items-stretch gap-2.5 lg:min-w-0">
              {mainPhases.map((item, idx) => {
                const isActive = !isPrivacyPage && activePhase === item.phase;
                const isComplete = (item.percent ?? 0) >= 100 && item.phase !== "oversikt";
                const itemFlex =
                  item.phase === "oversikt" ? "min-w-[205px] shrink-0" : "min-w-[240px] flex-1";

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
                        className={`group relative flex h-full w-full items-center justify-between gap-2.5 rounded-[10px] border-2 px-3.5 py-3.5 transition sm:px-4 sm:py-4 ${
                          isActive
                            ? "border-ax-blue bg-ax-blue-soft shadow-xs"
                            : "border-ax-border-strong bg-ax-surface hover:border-ax-blue hover:bg-ax-surface-hover"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          {item.stepNum ? (
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-sm font-extrabold transition sm:h-10 sm:w-10 sm:text-base ${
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
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] sm:h-10 sm:w-10 ${
                                isActive
                                  ? "bg-ax-blue-btn text-white"
                                  : "bg-ax-subtle text-ax-blue"
                              }`}
                            >
                              <Compass className="h-5 w-5" />
                            </span>
                          )}

                          <div className="min-w-0">
                            <div
                              className={`flex items-center gap-1.5 leading-tight font-extrabold whitespace-nowrap text-sm sm:text-[15px] ${
                                isActive
                                  ? "text-ax-blue-deep"
                                  : "text-ax-text group-hover:text-ax-blue"
                              }`}
                            >
                              <span>{item.title}</span>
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
                              className={`font-mono text-sm font-extrabold tabular ${
                                isActive ? "text-ax-blue-deep" : "text-ax-blue"
                              }`}
                            >
                              {item.percent}%
                            </span>
                            <div className="mt-1.5 h-1.5 w-12 overflow-hidden rounded-full bg-ax-border">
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
                      <li
                        aria-hidden="true"
                        className="flex shrink-0 items-center px-0.5 text-ax-border-strong select-none"
                      >
                        |
                      </li>
                    )}

                    {/* Horizontal connector arrow between Del 1 -> Del 2 -> Del 3 */}
                    {idx >= 1 && idx < mainPhases.length - 1 && (
                      <li
                        aria-hidden="true"
                        className="flex shrink-0 items-center justify-center text-ax-blue/70"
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
            <div className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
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
                          className={`inline-flex items-center gap-1.5 rounded-[6px] border-2 px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition ${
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
                              className={`font-mono text-[11px] font-extrabold ${
                                isActive ? "text-white/90" : "text-ax-blue"
                              }`}
                            >
                              {sub.code}
                            </span>
                          )}
                          <span>{sub.label}</span>
                          {sub.badge !== undefined && (
                            <span
                              className={`rounded-[4px] px-1.5 py-0.5 font-mono text-[10px] font-bold tabular ${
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
                            <span className="px-0.5 text-ax-border-strong">|</span>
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
      </header>

      {/* Main Individual Page Content */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex-1">{children}</div>

        {/* Bottom Horizontal Step Paginator across Individual Pages */}
        {!isPrivacyPage && activeSection !== "del2-skjema" && (prevNode || nextNode) && (
          <nav
            aria-label="Forrige og neste side i prosessen"
            className="no-print mt-10 flex flex-wrap items-center justify-between gap-3 rounded-[8px] border-2 border-ax-border-strong bg-ax-surface px-5 py-4 shadow-2xs"
          >
            <div>
              {prevNode ? (
                <Link
                  href={prevNode.path}
                  className="inline-flex items-center gap-2 rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-4 py-2.5 text-xs font-bold text-ax-text transition hover:border-ax-blue hover:bg-ax-blue-soft hover:text-ax-blue sm:text-sm"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Forrige: {prevNode.shortTitle}</span>
                </Link>
              ) : (
                <span className="inline-flex items-center gap-2 text-xs font-bold text-ax-text-subtle">
                  Side 1 i prosessen: Oversikt
                </span>
              )}
            </div>

            <div className="hidden text-center text-xs text-ax-text-subtle md:block">
              <span className="font-mono font-bold text-ax-blue">
                Side {flowIndex + 1} av {HORIZONTAL_PROCESS_FLOW.length}
              </span>
              <span className="mx-2 text-ax-border-strong">·</span>
              <span className="font-semibold text-ax-text">
                {HORIZONTAL_PROCESS_FLOW[flowIndex]?.phaseLabel}
              </span>
            </div>

            <div>
              {nextNode && (
                <Link
                  href={nextNode.path}
                  onClick={(e) => {
                    if (!user && nextNode.path !== "/oversikt") {
                      e.preventDefault();
                      openAccountModal(nextNode.path);
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-[6px] bg-ax-blue-btn px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-ax-blue-btn-hover sm:text-sm"
                >
                  <span>Neste: {nextNode.shortTitle}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </nav>
        )}
      </main>

      {/* Compact Footer with Privacy / GDPR Link */}
      <footer className="no-print border-t border-ax-border bg-ax-surface/80">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-xs text-ax-text-subtle sm:px-6 lg:px-8">
          <span>ROSapp · En tjeneste fra Risikofag.no</span>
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

      {/* Aksel-styled Toast Notification */}
      {toast && (
        <div className="no-print fixed right-4 bottom-4 z-50 max-w-md">
          <div
            className={`flex items-center gap-2.5 rounded-[4px] border border-l-4 px-4 py-3 text-xs font-semibold shadow-lg ${
              toast.tone === "success"
                ? "border-ax-success-border border-l-ax-success-dot bg-ax-success-bg text-ax-success-text"
                : toast.tone === "warning"
                ? "border-ax-warn-border border-l-ax-warn-dot bg-ax-warn-bg text-ax-warn-text"
                : "border-ax-blue-border-strong border-l-ax-blue bg-ax-blue-soft text-ax-blue-deep"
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
