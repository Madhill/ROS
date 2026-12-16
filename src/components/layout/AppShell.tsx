"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRos } from "@/context/RosContext";
import { useAuth } from "@/context/AuthContext";
import { NavSectionId } from "@/types/ros";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { AuthControl } from "@/components/auth/AuthControl";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Download,
  FileSpreadsheet,
  FileText,
  GitFork,
  Grid3X3,
  Menu,
  Network,
  RotateCcw,
  Search,
  Shield,
  Sliders,
  Upload,
  Users,
  X,
} from "lucide-react";

interface NavItem {
  id: NavSectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    project,
    setShowLanding,
    activeSection,
    setActiveSection,
    resetProject,
    exportJson,
    importJson,
    progress,
    terms,
    toast,
    showToast,
  } = useRos();
  const { user } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const navGroups: { title: string; phasePercent?: number; items: NavItem[] }[] = [
    {
      title: "Oversikt",
      items: [{ id: "oversikt", label: "Arbeidsflyt og status", icon: Compass }],
    },
    {
      title: "Del 1 · Sette rammer",
      phasePercent: progress.del1Percent,
      items: [
        { id: "del1-profil", label: "1.1 Profil og omfang", icon: Sliders },
        { id: "del1-beskrivelse", label: `1.2 ${terms.descriptionTitle}`, icon: BookOpen },
        {
          id: "del1-funksjoner",
          label: "1.3 Kritiske funksjoner",
          icon: Shield,
          badge: project.criticalFunctions.filter((f) => f.active).length,
        },
        {
          id: "del1-aktorer",
          label: "1.4 Aktører og involvering",
          icon: Users,
          badge: project.actors.length,
        },
      ],
    },
    {
      title: "Del 2 · Gjennomføre ROS",
      phasePercent: progress.del2Percent,
      items: [
        {
          id: "del2-hendelser",
          label: "2.1 Utvalg av hendelser",
          icon: AlertTriangle,
          badge: project.events.length,
        },
        {
          id: "del2-skjema",
          label: "2.2 Digitalt analyseskjema",
          icon: FileSpreadsheet,
          badge: `${progress.completedEvents}/${progress.totalEvents}`,
        },
      ],
    },
    {
      title: "Del 3 · Sammenstilling",
      phasePercent: progress.del3Percent,
      items: [
        { id: "del3-dashbord", label: "3.1 Samlet ROS-dashbord", icon: BarChart3 },
        { id: "del3-sloyfe", label: "3.2 Sløyfemodell (Bow-tie)", icon: GitFork },
        { id: "del3-matriser", label: "3.3 Risikomatrise & Styrbarhet", icon: Grid3X3 },
        { id: "del3-avhengigheter", label: "3.4 Sårbarhet & avhengighet", icon: Network },
        {
          id: "del3-oppfolging",
          label: "3.5 Plan for oppfølging",
          icon: ClipboardCheck,
          badge: project.actionPlan.length,
        },
        { id: "del3-rapport", label: "3.6 Rapport & eksport (PDF)", icon: FileText },
      ],
    },
  ];

  const activeBreadcrumb = (() => {
    for (const g of navGroups) {
      const found = g.items.find((i) => i.id === activeSection);
      if (found) return { phase: g.title, label: found.label };
    }
    return { phase: "Oversikt", label: "Arbeidsflyt og status" };
  })();

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = importJson(String(reader.result || ""));
      if (!result.ok && result.error) {
        showToast(result.error, "warning");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleSelectNav = (id: NavSectionId) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-ax-border bg-ax-surface text-ax-text">
      {/* NAV-inspired Brand Header */}
      <div className="flex items-center justify-between border-b border-ax-border px-4 py-4">
        <button
          type="button"
          onClick={() => {
            setShowLanding(true);
            setMobileMenuOpen(false);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          title="Tilbake til forsiden"
          aria-label="Tilbake til forsiden"
          className="group flex cursor-pointer items-center gap-3 text-left"
        >
          <span className="inline-flex h-[52px] items-center justify-center rounded-[6px] bg-[#C30000] px-2 text-[32px] leading-none font-black tracking-[-0.04em] text-white transition group-hover:opacity-90">
            ROS
          </span>
          <div>
            <div className="text-lg leading-tight font-extrabold tracking-tight text-ax-text">
              Helhetlig ROS
            </div>
            <div className="text-[11px] font-medium text-ax-text-subtle">
              En tjeneste fra Risikofag.no
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="rounded-[4px] p-1 text-ax-text-subtle hover:bg-ax-subtle lg:hidden"
          aria-label="Lukk meny"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Compact Progress & Org Identity */}
      <div className="border-b border-ax-border bg-ax-bg px-4 py-3">
        <div className="flex items-center justify-between text-xs">
          <span className="truncate font-semibold text-ax-text">
            {project.profile.organizationName || `Uten navn (${terms.org})`}
          </span>
          <span className="ml-2 shrink-0 font-mono text-[11px] font-bold text-ax-blue tabular">
            {progress.totalPercent}%
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ax-border">
          <div
            className="h-full rounded-full bg-ax-blue-btn transition-all duration-300"
            style={{ width: `${progress.totalPercent}%` }}
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-ax-text-subtle">
          <span>{project.profile.mode === "kommune" ? "Kommunal modus" : "Virksomhetsmodus"}</span>
          <span className="font-mono tabular">
            {progress.completedEvents}/{progress.totalEvents} skjema
          </span>
        </div>
        {user && (
          <div className="mt-2 flex items-center gap-1.5 truncate rounded-[4px] border border-ax-success-border bg-ax-success-bg px-2 py-1 text-[11px] font-semibold text-ax-success-text">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-ax-success-dot" />
            <span className="truncate">{user.displayName || user.email}</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Hovedmeny">
        {navGroups.map((group) => (
          <div key={group.title}>
            <div className="mb-1.5 flex items-center justify-between px-2">
              <span className="text-[11px] font-bold tracking-wide text-ax-text-subtle uppercase">
                {group.title}
              </span>
              {typeof group.phasePercent === "number" && (
                <span className="font-mono text-[11px] font-bold text-ax-blue tabular">
                  {group.phasePercent}%
                </span>
              )}
            </div>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectNav(item.id)}
                      className={`relative flex w-full items-center justify-between rounded-[6px] px-3 py-2.5 text-left text-sm transition-colors ${
                        isActive
                          ? "bg-ax-blue-soft font-bold text-ax-blue"
                          : "font-semibold text-ax-text hover:bg-ax-subtle"
                      }`}
                    >
                      {isActive && (
                        <span
                          className="absolute inset-y-1 left-0 w-[3px] rounded-r bg-ax-blue"
                          aria-hidden="true"
                        />
                      )}
                      <span className="flex min-w-0 items-center gap-2.5 pl-1">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? "text-ax-blue" : "text-ax-text-subtle"
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={`ml-2 shrink-0 rounded-[4px] px-1.5 py-0.5 font-mono text-[10px] font-bold tabular ${
                            isActive
                              ? "bg-ax-surface text-ax-blue"
                              : "bg-ax-subtle text-ax-text-subtle"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom utility actions */}
      <div className="space-y-2 border-t border-ax-border bg-ax-bg p-3">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={exportJson}
            className="flex items-center justify-center gap-1.5 rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-3 py-2 text-xs font-bold text-ax-text hover:bg-ax-subtle"
          >
            <Download className="h-4 w-4" />
            Eksport
          </button>
          <button
            type="button"
            onClick={handleImportClick}
            className="flex items-center justify-center gap-1.5 rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-3 py-2 text-xs font-bold text-ax-text hover:bg-ax-subtle"
          >
            <Upload className="h-4 w-4" />
            Importer
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            setShowLanding(true);
            setMobileMenuOpen(false);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="flex w-full items-center justify-center gap-1.5 rounded-[6px] border-2 border-ax-border bg-ax-surface px-3 py-2 text-xs font-bold text-ax-blue hover:border-ax-blue hover:bg-ax-blue-soft"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Til forsiden
        </button>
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
          className="flex w-full items-center justify-center gap-1.5 rounded-[6px] px-3 py-2 text-xs font-semibold text-ax-text-subtle hover:bg-ax-subtle hover:text-ax-text"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Nullstill til blank analyse
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-ax-bg">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleFileChange}
        className="hidden"
      />

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />

      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-72 shrink-0 lg:fixed lg:inset-y-0 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/45 dark:bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw]">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-72">
        {/* NAV-style Top Utility Header */}
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-ax-border bg-ax-surface px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-[6px] border-2 border-ax-border-input bg-ax-surface p-2 text-ax-text hover:bg-ax-subtle lg:hidden"
              aria-label="Åpne meny"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setShowLanding(true);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              title="Tilbake til forsiden"
              aria-label="Tilbake til forsiden"
              className="inline-flex h-10 items-center justify-center rounded-[5px] bg-[#C30000] px-2 text-[24px] leading-none font-black tracking-[-0.04em] text-white transition hover:opacity-90 lg:hidden"
            >
              ROS
            </button>
            <span className="hidden truncate text-sm font-bold text-ax-text sm:inline">
              {activeBreadcrumb.label}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Search / Command Palette Trigger */}
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="inline-flex items-center gap-2 rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-3.5 py-2 text-xs font-bold text-ax-text-subtle transition hover:border-ax-blue hover:text-ax-text sm:text-sm"
              title="Åpne hurtignavigasjon (Ctrl+K)"
            >
              <Search className="h-4 w-4 text-ax-blue" />
              <span className="hidden md:inline">Søk</span>
              <kbd className="hidden rounded border border-ax-border bg-ax-subtle px-1.5 py-0.5 font-mono text-[10px] text-ax-text-subtle sm:inline">
                Ctrl K
              </kbd>
            </button>

            <AuthControl compact />
            <ThemeToggle compact />
          </div>
        </header>

        {/* Page Main */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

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
