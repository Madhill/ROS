"use client";

import React, { useEffect, useMemo, useState } from "react";
import { BoxIllustrationSvg } from "@/components/ui/BoxIllustrationSvg";
import { Check, ExternalLink, RotateCcw } from "lucide-react";

export const SECURITY_LAW_STORAGE_KEY = "helhetlig-ros-sikkerhetsloven-v1";
export const SECURITY_LAW_LOVDATA_URL = "https://lovdata.no/dokument/NL/lov/2018-06-01-24";

type ChapterGroup = "alle" | "kap4" | "kap56" | "kap7" | "kap89";

export interface SecurityLawItem {
  id: string;
  section: string;
  chapterGroup: Exclude<ChapterGroup, "alle">;
  title: string;
  description: string;
}

export const SECURITY_LAW_ITEMS: SecurityLawItem[] = [
  {
    id: "sl-4-1",
    section: "§ 4-1",
    chapterGroup: "kap4",
    title: "Sikkerhetsstyring forankret hos virksomhetsleder",
    description:
      "Forebyggende sikkerhetsarbeid er integrert i virksomhetens styringssystem, med regelmessig kontroll av sikkerhetstilstand og sikkerhetskultur.",
  },
  {
    id: "sl-4-2",
    section: "§ 4-2",
    chapterGroup: "kap4",
    title: "Regelmessig risikovurdering og avhengigheter",
    description:
      "Gjennomfører jevnlige risikovurderinger som grunnlag for sikkerhetstiltak, inkludert kartlegging av avhengigheter til andre virksomheter.",
  },
  {
    id: "sl-4-3",
    section: "§ 4-3",
    chapterGroup: "kap4",
    title: "Gjennomføring av sikkerhetstiltak og øvelser",
    description:
      "Har iverksatt forsvarlige forebyggende tiltak mot uakseptabel risiko og gjennomfører jevnlige sikkerhets- og beredskapsøvelser.",
  },
  {
    id: "sl-4-4",
    section: "§ 4-4",
    chapterGroup: "kap4",
    title: "Dokumentasjon av sikkerhetsarbeidet",
    description:
      "Dokumenterer risikovurderinger, besluttede sikkerhetstiltak, kontroller og avvik etter krav i loven og virksomhetsikkerhetsforskriften.",
  },
  {
    id: "sl-4-5",
    section: "§ 4-5",
    chapterGroup: "kap4",
    title: "Varslingsplikt ved sikkerhetstruende hendelser",
    description:
      "Har etablerte rutiner for umiddelbar varsling til tilsynsmyndighet og NSM ved sikkerhetstruende virksomhet eller alvorlige sikkerhetsbrudd.",
  },
  {
    id: "sl-5-1",
    section: "§ 5-1 / § 5-2",
    chapterGroup: "kap56",
    title: "Beskyttelse av skjermingsverdig informasjon",
    description:
      "Har identifisert, klassifisert og sikret skjermingsverdig informasjon mot tap, uautorisert innsyn, endring og utilgjengelighet.",
  },
  {
    id: "sl-6-1",
    section: "§ 6-1 / § 6-5",
    chapterGroup: "kap56",
    title: "Skjermingsverdige informasjonssystemer og overvåking",
    description:
      "Har oversikt over skjermingsverdige IKT-systemer, sikret forsvarlig sikkerhetsnivå og etablert sikkerhetsovervåking mot inntrenging.",
  },
  {
    id: "sl-6-3",
    section: "§ 6-3",
    chapterGroup: "kap56",
    title: "Godkjenning av skjermingsverdige systemer",
    description:
      "Har rutine for formell sikkerhetsgodkjenning før skjermingsverdige informasjonssystemer tas i bruk eller gjennomgår vesentlige endringer.",
  },
  {
    id: "sl-7-1",
    section: "§ 7-1 / § 7-2",
    chapterGroup: "kap7",
    title: "Utpeking og klassifisering av objekter og infrastruktur",
    description:
      "Har oversikt over skjermingsverdige objekter og infrastruktur samt fastsatt klassifiseringsgrad (VIKTIG, KRITISK eller MEGET KRITISK).",
  },
  {
    id: "sl-7-3",
    section: "§ 7-3",
    chapterGroup: "kap7",
    title: "Fysisk grunnsikring og påbygningstiltak",
    description:
      "Har etablert fysisk grunnsikring (barriere, adgangskontroll, deteksjon og reaksjon) samt forberedte påbygningstiltak ved økt trusselnivå.",
  },
  {
    id: "sl-8-1",
    section: "§ 8-1 / § 8-9",
    chapterGroup: "kap89",
    title: "Personellsikkerhet, klarering og autorisasjon",
    description:
      "Har rutiner for sikkerhetsklarering, adgangsklarering, autorisasjonssamtaler og løpende oppfølging av personell med tilgang til skjermingsverdige verdier.",
  },
  {
    id: "sl-9-1",
    section: "§ 9-1 / § 9-2",
    chapterGroup: "kap89",
    title: "Sikkerhetsgraderte anskaffelser og leverandørkontroll",
    description:
      "Har rutiner for sikkerhetsavtale, leverandørklarering og risikovurdering av leverandørkjede/eierskap før anskaffelser med tilgang til skjermingsverdige verdier.",
  },
];

const CHAPTER_TABS: { id: ChapterGroup; label: string }[] = [
  { id: "alle", label: "Alle krav (12)" },
  { id: "kap4", label: "Kap. 4 Styring & risiko" },
  { id: "kap56", label: "Kap. 5–6 Info & IKT" },
  { id: "kap7", label: "Kap. 7 Objekt" },
  { id: "kap89", label: "Kap. 8–9 Personell & anskaffelser" },
];

export function loadSecurityLawCheckedIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SECURITY_LAW_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(SECURITY_LAW_ITEMS.map((i) => i.id));
    return parsed.filter((id): id is string => typeof id === "string" && validIds.has(id));
  } catch {
    return [];
  }
}

export function SecurityLawChecklistCard() {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [activeGroup, setActiveGroup] = useState<ChapterGroup>("alle");
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    setCheckedIds(loadSecurityLawCheckedIds());
  }, []);

  const persistChecked = (next: string[]) => {
    setCheckedIds(next);
    try {
      window.localStorage.setItem(SECURITY_LAW_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage failures
    }
  };

  const toggleItem = (id: string) => {
    const exists = checkedIds.includes(id);
    const next = exists ? checkedIds.filter((item) => item !== id) : [...checkedIds, id];
    persistChecked(next);
  };

  const resetChecklist = () => {
    persistChecked([]);
  };

  const filteredItems = useMemo(
    () =>
      activeGroup === "alle"
        ? SECURITY_LAW_ITEMS
        : SECURITY_LAW_ITEMS.filter((item) => item.chapterGroup === activeGroup),
    [activeGroup]
  );

  const visibleItems =
    activeGroup === "alle" && !showAll ? filteredItems.slice(0, 6) : filteredItems;

  const completedCount = checkedIds.length;
  const totalCount = SECURITY_LAW_ITEMS.length;
  const percent = Math.round((completedCount / totalCount) * 100);

  return (
    <section
      aria-labelledby="security-law-checklist-heading"
      className="rounded-[10px] border-2 border-ax-border-strong bg-ax-surface p-5 shadow-xs sm:p-7"
    >
      {/* Top Header with Large 96x96 SVG Illustration */}
      <div className="flex flex-col justify-between gap-4 border-b border-ax-border pb-5 lg:flex-row lg:items-center">
        <div className="flex min-w-0 items-start gap-4">
          <BoxIllustrationSvg kind="security-law" className="h-24 w-24 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-bold tracking-wide text-ax-blue uppercase">
              Lov om nasjonal sikkerhet · LOV-2018-06-01-24
            </div>
            <h2
              id="security-law-checklist-heading"
              className="mt-1 text-xl font-bold tracking-[-0.02em] text-ax-text sm:text-2xl"
            >
              Sjekkliste for å innfri sikkerhetsloven
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ax-text-subtle sm:text-sm">
              Gå gjennom virksomhetens sentrale plikter etter kapittel 4–9 og kryss av etter hvert
              som kravene er dokumentert og oppfylt.
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-3">
              <a
                href={SECURITY_LAW_LOVDATA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-ax-blue hover:underline"
              >
                <span>Åpne sikkerhetsloven på Lovdata.no</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
              {completedCount > 0 && (
                <button
                  type="button"
                  onClick={resetChecklist}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-ax-text-subtle transition-colors hover:text-ax-danger-text"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Nullstill avkrysning</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Live Compliance Progress Summary */}
        <div className="shrink-0 rounded-[8px] border border-ax-border bg-ax-bg px-4 py-3 lg:w-56">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-semibold text-ax-text-subtle">Status</span>
            <span className="text-lg font-bold text-ax-blue tabular">{percent}%</span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-ax-border">
            <div
              className="h-full rounded-full bg-[#06893A] transition-all duration-200"
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className="mt-1.5 text-xs text-ax-text-subtle tabular">
            <strong className="text-ax-text">{completedCount}</strong> av{" "}
            <strong className="text-ax-text">{totalCount}</strong> lovkrav oppfylt
          </div>
        </div>
      </div>

      {/* Chapter Filter Pills */}
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {CHAPTER_TABS.map((tab) => {
          const active = activeGroup === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveGroup(tab.id)}
              className={`h-8 rounded-[6px] border px-3 text-xs font-semibold transition-colors ${
                active
                  ? "border-ax-blue bg-ax-blue-btn text-white"
                  : "border-ax-border-input bg-ax-bg text-ax-text hover:border-ax-blue hover:bg-ax-blue-soft"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Checklist Grid */}
      <ul className="mt-4 grid gap-2.5 md:grid-cols-2">
        {visibleItems.map((item) => {
          const checked = checkedIds.includes(item.id);
          return (
            <li key={item.id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggleItem(item.id)}
                className={`flex h-full w-full items-start gap-3 rounded-[8px] border p-3.5 text-left transition-colors ${
                  checked
                    ? "border-ax-success-border bg-ax-success-bg/70"
                    : "border-ax-border bg-ax-bg hover:border-ax-blue hover:bg-ax-surface-hover"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border-2 transition-colors ${
                    checked
                      ? "border-[#06893A] bg-[#06893A] text-white"
                      : "border-ax-border-input bg-ax-surface text-transparent"
                  }`}
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-2">
                    <span className="rounded-[4px] border border-ax-border bg-ax-surface px-1.5 py-0.5 font-mono text-[11px] font-bold text-ax-blue">
                      {item.section}
                    </span>
                    <span
                      className={`text-xs font-bold sm:text-sm ${
                        checked ? "text-ax-success-text line-through" : "text-ax-text"
                      }`}
                    >
                      {item.title}
                    </span>
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-ax-text-subtle">
                    {item.description}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Show More / Less toggle when viewing All */}
      {activeGroup === "alle" && filteredItems.length > 6 && (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="rounded-[6px] border border-ax-border-input bg-ax-bg px-4 py-1.5 text-xs font-semibold text-ax-blue transition-colors hover:border-ax-blue hover:bg-ax-blue-soft"
          >
            {showAll
              ? "Vis færre krav"
              : `Vis alle ${filteredItems.length} lovkrav (+${filteredItems.length - 6} flere)`}
          </button>
        </div>
      )}

      {/* Local-only & unclassified reminder */}
      <p className="mt-4 border-t border-ax-border pt-3 text-[11px] text-ax-text-subtle">
        Avkrysninger lagres kun lokalt i din nettleser og tømmes automatisk ved utlogging. Ikke
        registrer sikkerhetsgradert informasjon i nettleserverktøyet.
      </p>
    </section>
  );
}
