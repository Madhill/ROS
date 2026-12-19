"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRos } from "@/context/RosContext";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { NavSectionId } from "@/types/ros";
import {
  AlertTriangle,
  ArrowUpRight,
  Building2,
  CornerDownLeft,
  Download,
  FileText,
  GitFork,
  Landmark,
  LogIn,
  LogOut,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";

interface CommandItem {
  id: string;
  group: "Navigasjon" | "Hendelser" | "Handlinger";
  title: string;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
  onRun: () => void;
}

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const {
    project,
    setActiveSection,
    openEventForm,
    setSelectedEventId,
    exportJson,
    updateProject,
    terms,
  } = useRos();
  const { theme, toggleTheme } = useTheme();
  const { user, openAccountModal, signOutUser } = useAuth();

  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const navItems: { id: NavSectionId; title: string; subtitle: string }[] = [
      { id: "oversikt", title: "Oversikt og arbeidsflyt", subtitle: "Horisontal prosessoversikt" },
      { id: "del1", title: "Del 1: Sette rammer (oversiktsside)", subtitle: "Del 1 · Egen side" },
      { id: "del1-profil", title: "1.1 Profil og omfang", subtitle: "Del 1: Sette rammer" },
      {
        id: "del1-beskrivelse",
        title: `1.2 ${terms.descriptionTitle}`,
        subtitle: "Del 1: Sette rammer",
      },
      { id: "del1-funksjoner", title: "1.3 Kritiske funksjoner", subtitle: "Del 1: Sette rammer" },
      { id: "del1-aktorer", title: "1.4 Aktører og involvering", subtitle: "Del 1: Sette rammer" },
      {
        id: "del2",
        title: "Del 2: Gjennomføre helhetlig ROS (oversiktsside)",
        subtitle: "Del 2 · Egen side",
      },
      {
        id: "del2-hendelser",
        title: "2.1 Utvalg av hendelser",
        subtitle: "Del 2: Gjennomføre ROS",
      },
      {
        id: "del2-skjema",
        title: "2.2 Digitalt analyseskjema",
        subtitle: "Del 2: Gjennomføre ROS",
      },
      {
        id: "del3",
        title: "Del 3: Sammenstilling og oppfølging (oversiktsside)",
        subtitle: "Del 3 · Egen side",
      },
      {
        id: "del3-dashbord",
        title: "3.1 Samlet ROS-dashbord",
        subtitle: "Del 3: Sammenstilling",
      },
      {
        id: "del3-sloyfe",
        title: "3.2 Sløyfemodell (Bow-tie)",
        subtitle: "Del 3: Sammenstilling",
      },
      {
        id: "del3-matriser",
        title: "3.3 Risikomatrise & Styrbarhet",
        subtitle: "Del 3: Sammenstilling",
      },
      {
        id: "del3-avhengigheter",
        title: "3.4 Sårbarhet & avhengighet (13×13)",
        subtitle: "Del 3: Sammenstilling",
      },
      {
        id: "del3-oppfolging",
        title: "3.5 Plan for oppfølging",
        subtitle: "Del 3: Sammenstilling",
      },
      {
        id: "del3-rapport",
        title: "3.6 Rapport & eksport (PDF)",
        subtitle: "Del 3: Sammenstilling",
      },
    ];

    const list: CommandItem[] = [
      ...navItems.map((n) => ({
        id: `nav-${n.id}`,
        group: "Navigasjon" as const,
        title: n.title,
        subtitle: n.subtitle,
        icon: ArrowUpRight,
        onRun: () => {
          setActiveSection(n.id);
          onClose();
        },
      })),
      ...project.events.flatMap((evt) => [
        {
          id: `evt-form-${evt.id}`,
          group: "Hendelser" as const,
          title: `Analyseskjema: ${evt.number}. ${evt.name}`,
          subtitle: `${evt.category} · Risiko: ${evt.risk.level}`,
          icon: AlertTriangle,
          onRun: () => {
            openEventForm(evt.id);
            onClose();
          },
        },
        {
          id: `evt-bow-${evt.id}`,
          group: "Hendelser" as const,
          title: `Sløyfemodell: ${evt.number}. ${evt.name}`,
          subtitle: `Bow-tie diagram`,
          icon: GitFork,
          onRun: () => {
            setSelectedEventId(evt.id);
            setActiveSection("del3-sloyfe");
            onClose();
          },
        },
      ]),
      {
        id: "act-theme",
        group: "Handlinger",
        title: theme === "dark" ? "Bytt til lyst tema" : "Bytt til mørkt tema",
        subtitle: "Endrer fargetema mellom lyst og mørkt (NAV Aksel)",
        icon: theme === "dark" ? Sun : Moon,
        onRun: () => {
          toggleTheme();
          onClose();
        },
      },
      ...(user
        ? [
            {
              id: "act-logout",
              group: "Handlinger" as const,
              title: "Logg ut av konto",
              subtitle: user.email || user.displayName || "Aktiv sesjon",
              icon: LogOut,
              onRun: () => {
                void signOutUser();
                onClose();
              },
            },
          ]
        : [
            {
              id: "act-signup",
              group: "Handlinger" as const,
              title: "Opprett gratis konto",
              subtitle: "Gratis tilgang til hele Helhetlig ROS-tjenesten",
              icon: LogIn,
              onRun: () => {
                onClose();
                openAccountModal();
              },
            },
          ]),
      {
        id: "act-mode",
        group: "Handlinger",
        title:
          project.profile.mode === "kommune"
            ? "Bytt til Virksomhetsmodus"
            : "Bytt til Kommunal modus",
        subtitle: "Tilpasser terminologi og terskelverdier",
        icon: project.profile.mode === "kommune" ? Building2 : Landmark,
        onRun: () => {
          updateProject((prev) => ({
            ...prev,
            profile: {
              ...prev.profile,
              mode: prev.profile.mode === "kommune" ? "virksomhet" : "kommune",
            },
          }));
          onClose();
        },
      },
      {
        id: "act-json",
        group: "Handlinger",
        title: "Eksporter JSON-sikkerhetskopi",
        subtitle: "Last ned hele prosjektet som JSON-fil",
        icon: Download,
        onRun: () => {
          exportJson();
          onClose();
        },
      },
      {
        id: "act-pdf",
        group: "Handlinger",
        title: "Gå til utskriftsvennlig PDF-rapport",
        subtitle: "Offentlig eller skjermet versjon",
        icon: FileText,
        onRun: () => {
          setActiveSection("del3-rapport");
          onClose();
        },
      },
    ];

    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.subtitle ?? "").toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [
    query,
    project.events,
    project.profile.mode,
    terms.descriptionTitle,
    theme,
    toggleTheme,
    user,
    openAccountModal,
    signOutUser,
    setActiveSection,
    openEventForm,
    setSelectedEventId,
    exportJson,
    updateProject,
    onClose,
  ]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIdx((i) => (items.length === 0 ? 0 : (i + 1) % items.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIdx((i) =>
        items.length === 0 ? 0 : (i - 1 + items.length) % items.length
      );
    } else if (e.key === "Enter" && items[selectedIdx]) {
      e.preventDefault();
      items[selectedIdx].onRun();
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-[12vh] dark:bg-black/70"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-[8px] border border-ax-border-strong bg-ax-surface shadow-[0_16px_48px_rgba(0,0,0,0.28)]"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        role="dialog"
        aria-modal="true"
        aria-label="Hurtignavigasjon"
      >
        <div className="flex items-center gap-2.5 border-b border-ax-border bg-ax-surface px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-ax-blue" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Søk eller hopp til steg, hendelse, matrise eller handling…"
            className="w-full bg-transparent text-sm text-ax-text placeholder:text-ax-text-subtle focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-[4px] border border-ax-border p-1 text-ax-text-subtle hover:bg-ax-subtle"
            aria-label="Lukk hurtignavigasjon"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {items.length === 0 ? (
            <div className="py-10 text-center text-xs text-ax-text-subtle">
              Ingen treff for «{query}».
            </div>
          ) : (
            <ul className="space-y-0.5">
              {items.map((item, idx) => {
                const Icon = item.icon;
                const active = idx === selectedIdx;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setSelectedIdx(idx)}
                      onClick={item.onRun}
                      className={`flex w-full items-center justify-between gap-3 rounded-[4px] px-3 py-2 text-left transition ${
                        active
                          ? "bg-ax-blue-soft text-ax-blue"
                          : "text-ax-text hover:bg-ax-subtle"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? "text-ax-blue" : "text-ax-text-subtle"
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold">{item.title}</div>
                          {item.subtitle && (
                            <div className="truncate text-[11px] text-ax-text-subtle">
                              {item.subtitle}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="rounded-[4px] bg-ax-subtle px-1.5 py-0.5 font-mono text-[10px] font-medium text-ax-text-subtle">
                          {item.group}
                        </span>
                        {active && <CornerDownLeft className="h-3.5 w-3.5 text-ax-blue" />}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-ax-border bg-ax-subtle px-4 py-2 font-mono text-[10px] text-ax-text-subtle">
          <span>↑↓ naviger · Enter åpne · Esc lukk</span>
          <span>Ctrl+K / ⌘K</span>
        </div>
      </div>
    </div>
  );
}
