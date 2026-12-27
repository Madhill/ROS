"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { RosEvent } from "@/types/ros";
import {
  CONSEQUENCE_LABELS,
  OVERALL_CONSEQUENCE_LABELS,
  SOCIETAL_VALUE_GROUPS,
} from "@/data/dsbReference";
import { getProbabilityMeta } from "@/lib/calculations";
import { Card, ExemptBadge, LevelBadge, SectionHeader } from "@/components/ui/Badges";
import {
  BowTieEventIllustrationSvg,
  BowTieWingIconSvg,
} from "@/components/del3/BowTieIllustrationSvg";
import { useRos } from "@/context/RosContext";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  FileSpreadsheet,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  X,
} from "lucide-react";

export type BowTieVisualTheme =
  | "auto"
  | "nature"
  | "infra"
  | "cyber"
  | "fire-health";

export type BowTieBackdropIntensity = "muted" | "vivid";

type ConcreteBowTieTheme = Exclude<BowTieVisualTheme, "auto">;

export const BOWTIE_THEMES: Record<
  ConcreteBowTieTheme,
  { id: ConcreteBowTieTheme; label: string; src: string; subtitle: string }
> = {
  nature: {
    id: "nature",
    label: "Natur & klima",
    src: "/images/bowtie/nature.jpg",
    subtitle: "Flom, ekstremvær, overvann og skred",
  },
  infra: {
    id: "infra",
    label: "Infrastruktur",
    src: "/images/bowtie/infra.jpg",
    subtitle: "Kraftforsyning, forsyningssvikt og transport",
  },
  cyber: {
    id: "cyber",
    label: "Cyber & sikkerhet",
    src: "/images/bowtie/cyber.jpg",
    subtitle: "Digitale angrep, IKT og sikkerhetspolitikk",
  },
  "fire-health": {
    id: "fire-health",
    label: "Brann & samfunn",
    src: "/images/bowtie/fire-health.jpg",
    subtitle: "Brann, sykdom, akutt forurensning og bygg",
  },
};

export function resolveBowTieTheme(event: RosEvent): ConcreteBowTieTheme {
  const cat = (event.category || "").toLowerCase();
  const name = (event.name || "").toLowerCase();
  const combined = `${cat} ${name}`;

  if (
    cat.includes("flom") ||
    cat.includes("ekstremvær") ||
    cat.includes("skred") ||
    combined.includes("stormflo") ||
    combined.includes("overvann") ||
    combined.includes("flom") ||
    combined.includes("skred") ||
    combined.includes("kvikkleire") ||
    combined.includes("uvær")
  ) {
    return "nature";
  }

  if (
    cat.includes("digitale") ||
    cat.includes("kriminalitet") ||
    cat.includes("sikkerhetspolitiske") ||
    combined.includes("cyber") ||
    combined.includes("løsepenge") ||
    combined.includes("dataangrep") ||
    combined.includes("hacking") ||
    combined.includes("sabotasje")
  ) {
    return "cyber";
  }

  if (
    cat.includes("forsyning") ||
    cat.includes("veitrafikk") ||
    cat.includes("jernbane") ||
    cat.includes("luftfart") ||
    cat.includes("næringsvirksomhet") ||
    combined.includes("strøm") ||
    combined.includes("kraft") ||
    combined.includes("ekom") ||
    combined.includes("vann")
  ) {
    return "infra";
  }

  return "fire-health";
}

function truncate(str: string, max: number) {
  if (str.length <= max) return str;
  return str.slice(0, max - 1) + "…";
}

export function BowTieGraphic({
  event,
  compact = false,
  fullscreen = false,
  visualTheme = "auto",
  backdropIntensity = "vivid",
  onEnterFullscreen,
}: {
  event: RosEvent;
  compact?: boolean;
  fullscreen?: boolean;
  visualTheme?: BowTieVisualTheme;
  backdropIntensity?: BowTieBackdropIntensity;
  onEnterFullscreen?: () => void;
}) {
  const [selectedDetail, setSelectedDetail] = useState<{
    title: string;
    body: string;
  } | null>(null);

  const factors =
    event.contributingFactors.length > 0
      ? event.contributingFactors.slice(0, 5)
      : ["Ingen medvirkende faktorer registrert"];

  const preventivePillars =
    event.preventiveMeasures.length > 0
      ? event.preventiveMeasures.slice(0, 4).map((m) => m.text)
      : event.existingMeasures
      ? [event.existingMeasures]
      : ["Ingen barrierer angitt"];

  const mitigatingPillars =
    event.mitigatingMeasures.length > 0
      ? event.mitigatingMeasures.slice(0, 4).map((m) => m.text)
      : ["Beredskapsplan / kriseledelse"];

  const societalOutcomes = SOCIETAL_VALUE_GROUPS.map((group) => {
    const scores = group.types.map((t) => event.consequence.entries[t]?.score ?? 0);
    const maxScore = Math.max(...scores);
    const notes = group.types
      .map((t) => event.consequence.entries[t]?.rationale)
      .filter(Boolean)
      .join(" · ");
    return {
      label: group.label,
      maxScore,
      notes,
    };
  });

  const probMeta = getProbabilityMeta(event.probability.level);
  const highUncertainty = event.uncertainty.level === "Høy";

  const activeThemeId: ConcreteBowTieTheme =
    visualTheme === "auto" ? resolveBowTieTheme(event) : visualTheme;
  const backdrop = BOWTIE_THEMES[activeThemeId];

  const backdropOverlayClass =
    backdropIntensity === "vivid"
      ? "bg-gradient-to-r from-slate-950/65 via-slate-950/40 to-slate-950/65"
      : "bg-gradient-to-r from-slate-950/85 via-slate-950/70 to-slate-950/85";

  return (
    <div className="space-y-3">
      {/* Main Bow-tie Canvas */}
      <div
        className={`relative overflow-x-auto rounded-[10px] border p-4 sm:p-5 ${
          fullscreen
            ? "border-white/20 bg-slate-950 p-5 shadow-2xl sm:p-7"
            : "border-ax-border bg-ax-bg"
        }`}
      >
        {/* Nano Banana Background Layer (fullscreen mode) */}
        {fullscreen && (
          <>
            <img
              src={backdrop.src}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center select-none"
            />
            <div
              className={`pointer-events-none absolute inset-0 transition-colors duration-300 ${backdropOverlayClass}`}
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_35%,rgba(2,6,23,0.65)_100%)]"
              aria-hidden="true"
            />
          </>
        )}

        <div
          className={`relative z-10 ${
            fullscreen
              ? "min-w-[920px]"
              : compact
              ? "min-w-[680px]"
              : "min-w-[820px]"
          }`}
        >
          {/* Top Wing Headers */}
          <div
            className={`mb-3 grid grid-cols-12 items-center border-b pb-2 text-center text-[11px] font-bold tracking-wide uppercase ${
              fullscreen ? "border-white/20" : "border-ax-border"
            }`}
          >
            <div
              className={`col-span-5 flex items-center justify-center gap-2 ${
                fullscreen ? "text-slate-200" : "text-ax-text-subtle"
              }`}
            >
              <BowTieWingIconSvg wing="causes" className="h-9 w-9 shrink-0" />
              <span>Sannsynlighetsvurdering & forebyggende barrierer</span>
            </div>
            <div
              className={`col-span-2 flex items-center justify-center gap-1.5 ${
                fullscreen ? "text-sky-300" : "text-ax-blue"
              }`}
            >
              <BowTieWingIconSvg wing="event" className="h-9 w-9 shrink-0" />
              <span>Uønsket hendelse</span>
            </div>
            <div
              className={`col-span-5 flex items-center justify-center gap-2 ${
                fullscreen ? "text-slate-200" : "text-ax-text-subtle"
              }`}
            >
              <BowTieWingIconSvg wing="consequences" className="h-9 w-9 shrink-0" />
              <span>Konsekvensreduserende barrierer & samfunnsverdier</span>
              {!fullscreen && onEnterFullscreen && (
                <button
                  type="button"
                  onClick={onEnterFullscreen}
                  className="ml-2 inline-flex items-center gap-1 rounded-[4px] border border-ax-blue-border bg-ax-surface px-2 py-0.5 text-[10px] font-bold text-ax-blue normal-case transition hover:bg-ax-blue-soft"
                  title="Åpne sløyfemodell i fullskjerm med visuell bakgrunn"
                >
                  <Maximize2 className="h-3 w-3" />
                  Fullskjerm
                </button>
              )}
            </div>
          </div>

          {/* Bow-tie core grid */}
          <div
            className={`relative grid grid-cols-12 items-center gap-2 ${
              fullscreen ? "py-6" : "py-3"
            }`}
          >
            {/* Curved Cubic Bézier Flow Paths */}
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 1000 300"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <polygon
                points="10,20 492,146 10,280"
                fill={fullscreen ? "rgba(15, 23, 42, 0.32)" : "var(--ax-subtle)"}
                opacity={fullscreen ? "0.9" : "0.8"}
              />
              <polygon
                points="990,20 508,146 990,280"
                fill={fullscreen ? "rgba(14, 116, 144, 0.22)" : "var(--ax-blue-soft)"}
                opacity={fullscreen ? "0.9" : "0.85"}
              />

              <path
                d="M 190 50 C 310 50, 380 142, 465 148"
                fill="none"
                stroke={fullscreen ? "rgba(226, 232, 240, 0.65)" : "var(--ax-border-input)"}
                strokeWidth={fullscreen ? "1.8" : "1.5"}
              />
              <path
                d="M 190 115 C 300 115, 380 146, 465 150"
                fill="none"
                stroke={fullscreen ? "rgba(226, 232, 240, 0.65)" : "var(--ax-border-input)"}
                strokeWidth={fullscreen ? "1.8" : "1.5"}
              />
              <path
                d="M 190 185 C 300 185, 380 154, 465 150"
                fill="none"
                stroke={fullscreen ? "rgba(226, 232, 240, 0.65)" : "var(--ax-border-input)"}
                strokeWidth={fullscreen ? "1.8" : "1.5"}
              />
              <path
                d="M 190 250 C 310 250, 380 158, 465 152"
                fill="none"
                stroke={fullscreen ? "rgba(226, 232, 240, 0.65)" : "var(--ax-border-input)"}
                strokeWidth={fullscreen ? "1.8" : "1.5"}
              />

              <path
                d="M 535 148 C 620 142, 690 50, 810 50"
                fill="none"
                stroke={fullscreen ? "rgba(125, 211, 252, 0.85)" : "var(--ax-blue)"}
                strokeWidth={fullscreen ? "1.8" : "1.5"}
              />
              <path
                d="M 535 150 C 620 146, 690 115, 810 115"
                fill="none"
                stroke={fullscreen ? "rgba(125, 211, 252, 0.85)" : "var(--ax-blue)"}
                strokeWidth={fullscreen ? "1.8" : "1.5"}
              />
              <path
                d="M 535 150 C 620 154, 690 185, 810 185"
                fill="none"
                stroke={fullscreen ? "rgba(125, 211, 252, 0.85)" : "var(--ax-blue)"}
                strokeWidth={fullscreen ? "1.8" : "1.5"}
              />
              <path
                d="M 535 152 C 620 158, 690 250, 810 250"
                fill="none"
                stroke={fullscreen ? "rgba(125, 211, 252, 0.85)" : "var(--ax-blue)"}
                strokeWidth={fullscreen ? "1.8" : "1.5"}
              />
            </svg>

            {/* LEFT: Medvirkende faktorer (col-span-3) */}
            <div className="relative z-10 col-span-3 space-y-2">
              <div
                className={`text-[10px] font-bold uppercase ${
                  fullscreen ? "text-sky-200 drop-shadow" : "text-ax-text-subtle"
                }`}
              >
                Medvirkende faktorer
              </div>
              {factors.map((fac, idx) => (
                <button
                  key={`${fac}-${idx}`}
                  type="button"
                  onClick={() =>
                    setSelectedDetail({
                      title: "Medvirkende faktor",
                      body: fac,
                    })
                  }
                  className={`block w-full rounded-[6px] border border-l-[3px] px-3 text-left font-semibold shadow-xs transition ${
                    fullscreen
                      ? "border-white/25 border-l-sky-400 bg-slate-950/70 py-2.5 text-xs text-white backdrop-blur-md hover:border-sky-300 hover:bg-slate-900/85"
                      : "border-ax-border-strong border-l-ax-navy-fill bg-ax-surface py-2 text-[11px] text-ax-text hover:border-ax-blue hover:bg-ax-blue-soft"
                  }`}
                  title={fac}
                >
                  {truncate(fac, fullscreen ? 52 : 40)}
                </button>
              ))}
            </div>

            {/* LEFT BARRIERS: Sannsynlighetsreduserende stolper (col-span-2) */}
            <div
              className={`relative z-10 col-span-2 flex items-center justify-center gap-1.5 px-1 ${
                fullscreen ? "h-64" : "h-56"
              }`}
            >
              {preventivePillars.map((text, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setSelectedDetail({
                      title: `Sannsynlighetsreduserende tiltak #${idx + 1}`,
                      body: text,
                    })
                  }
                  title={text}
                  className={`flex flex-col items-center justify-center overflow-hidden rounded-[4px] border px-1 text-white shadow-sm transition hover:-translate-y-0.5 ${
                    fullscreen
                      ? "h-52 w-11 border-sky-300/40 bg-slate-900/80 backdrop-blur-md hover:border-sky-300 hover:bg-sky-700/85"
                      : "h-44 w-9 border-ax-navy-fill bg-ax-navy-fill hover:border-ax-blue-btn hover:bg-ax-blue-btn"
                  }`}
                >
                  <span
                    className={`overflow-hidden text-center leading-tight font-semibold ${
                      fullscreen ? "max-h-44 text-[10.5px]" : "max-h-36 text-[9.5px]"
                    }`}
                    style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                  >
                    {truncate(text, fullscreen ? 42 : 34)}
                  </span>
                </button>
              ))}
            </div>

            {/* CENTER: Uønsket hendelse (col-span-2) */}
            <div className="relative z-10 col-span-2 flex flex-col items-center justify-center">
              <div
                className={`rounded-full p-1 ${
                  highUncertainty
                    ? fullscreen
                      ? "border-2 border-dashed border-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.3)]"
                      : "border-2 border-dashed border-ax-warn-dot"
                    : fullscreen
                    ? "border border-white/35 shadow-[0_0_32px_rgba(56,189,248,0.28)]"
                    : "border border-ax-border-strong"
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    setSelectedDetail({
                      title: `${event.number}. ${event.name}`,
                      body:
                        event.description ||
                        "Ingen detaljert hendelsesbeskrivelse registrert ennå.",
                    })
                  }
                  className={`flex flex-col items-center justify-center rounded-full border p-3.5 text-center text-white shadow-md transition hover:scale-[1.03] ${
                    fullscreen
                      ? "h-60 w-60 border-sky-200/40 bg-slate-950/85 backdrop-blur-md"
                      : "h-52 w-52 border-white/15 bg-ax-ink-surface"
                  }`}
                >
                  <BowTieEventIllustrationSvg
                    event={event}
                    className={fullscreen ? "h-24 w-24 shrink-0" : "h-20 w-20 shrink-0"}
                  />
                  <span className="mt-1 font-mono text-[10px] font-bold tracking-wider text-[#99C3FF] uppercase">
                    Hendelse #{event.number}
                  </span>
                  <span
                    className={`mt-0.5 line-clamp-2 leading-tight font-bold ${
                      fullscreen ? "text-sm" : "text-xs"
                    }`}
                  >
                    {event.name}
                  </span>
                  <span className="mt-1.5 rounded-[4px] border border-white/25 bg-white/10 px-2 py-0.5 font-mono text-[10px] font-semibold">
                    Risiko: {event.risk.level}
                  </span>
                </button>
              </div>
              <div
                className={`mt-2 rounded-[4px] px-2 py-0.5 text-center font-mono text-[10px] font-semibold ${
                  fullscreen
                    ? "bg-slate-950/75 text-slate-100 backdrop-blur-sm"
                    : "text-ax-text-subtle"
                }`}
              >
                {event.probability.takenForGranted
                  ? "Tatt for gitt"
                  : `Sannsynlighet: ${probMeta.code} (${probMeta.label})`}
              </div>
            </div>

            {/* RIGHT BARRIERS: Konsekvensreduserende stolper (col-span-2) */}
            <div
              className={`relative z-10 col-span-2 flex items-center justify-center gap-1.5 px-1 ${
                fullscreen ? "h-64" : "h-56"
              }`}
            >
              {mitigatingPillars.map((text, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setSelectedDetail({
                      title: `Konsekvensreduserende tiltak #${idx + 1}`,
                      body: text,
                    })
                  }
                  title={text}
                  className={`flex flex-col items-center justify-center overflow-hidden rounded-[4px] border px-1 text-white shadow-sm transition hover:-translate-y-0.5 ${
                    fullscreen
                      ? "h-52 w-11 border-sky-300/50 bg-sky-700/80 backdrop-blur-md hover:border-white hover:bg-sky-600/90"
                      : "h-44 w-9 border-ax-blue-btn bg-ax-blue-btn hover:border-ax-navy-fill hover:bg-ax-navy-fill"
                  }`}
                >
                  <span
                    className={`overflow-hidden text-center leading-tight font-semibold ${
                      fullscreen ? "max-h-44 text-[10.5px]" : "max-h-36 text-[9.5px]"
                    }`}
                    style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                  >
                    {truncate(text, fullscreen ? 42 : 34)}
                  </span>
                </button>
              ))}
            </div>

            {/* RIGHT: Samfunnsverdier & Konsekvenser with 5-segment Aksel meter */}
            <div className="relative z-10 col-span-3 space-y-2">
              <div
                className={`text-[10px] font-bold uppercase ${
                  fullscreen ? "text-sky-200 drop-shadow" : "text-ax-text-subtle"
                }`}
              >
                Samfunnsverdier & konsekvenser
              </div>
              {societalOutcomes.map((item) => {
                const segActiveColor =
                  item.maxScore >= 5
                    ? "bg-ax-danger-strong-dot"
                    : item.maxScore === 4
                    ? "bg-ax-danger-dot"
                    : item.maxScore === 3
                    ? "bg-ax-warn-dot"
                    : "bg-sky-400";
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() =>
                      setSelectedDetail({
                        title: `${item.label} (maks nivå ${item.maxScore}: ${CONSEQUENCE_LABELS[item.maxScore]})`,
                        body:
                          item.notes ||
                          "Ingen utdypende begrunnelse registrert for denne samfunnsverdien.",
                      })
                    }
                    className={`block w-full rounded-[6px] border px-3 text-left shadow-xs transition ${
                      fullscreen
                        ? "border-white/25 bg-slate-950/70 py-2.5 text-white backdrop-blur-md hover:border-sky-300 hover:bg-slate-900/85"
                        : "border-ax-border-strong bg-ax-surface py-2 hover:border-ax-blue hover:bg-ax-blue-soft"
                    }`}
                  >
                    <div
                      className={`flex items-center justify-between gap-2 text-[11px] font-bold ${
                        fullscreen ? "text-white" : "text-ax-text"
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      <span
                        className={`shrink-0 font-mono text-[11px] tabular ${
                          fullscreen ? "text-sky-200" : "text-ax-text-subtle"
                        }`}
                      >
                        {item.maxScore}/5
                      </span>
                    </div>
                    <div className="mt-1.5 grid grid-cols-5 gap-1" aria-hidden="true">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span
                          key={n}
                          className={`h-1.5 rounded-[2px] ${
                            n <= item.maxScore
                              ? segActiveColor
                              : fullscreen
                              ? "bg-white/15"
                              : "bg-ax-subtle"
                          }`}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
              <div
                className={`pt-1 text-right font-mono text-[10px] font-semibold ${
                  fullscreen
                    ? "text-slate-200 drop-shadow"
                    : "text-ax-text-subtle"
                }`}
              >
                Samlet konsekvens: {event.consequence.overallLevel} (
                {OVERALL_CONSEQUENCE_LABELS[event.consequence.overallLevel]})
              </div>
            </div>
          </div>

          {/* Bottom Foundation Bars: Sårbarhet & Usikkerhet (DSB Figur 10) */}
          <div
            className={`mt-4 grid grid-cols-2 gap-3 border-t pt-3 ${
              fullscreen ? "border-white/20" : "border-ax-border"
            }`}
          >
            <div
              className={`rounded-[6px] border px-3.5 py-2.5 text-xs ${
                fullscreen
                  ? "border-sky-300/35 bg-slate-950/75 text-white backdrop-blur-md"
                  : "border-ax-blue-border-strong bg-ax-blue-soft"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-[11px] font-bold uppercase ${
                    fullscreen ? "text-sky-300" : "text-ax-blue-deep"
                  }`}
                >
                  Sårbarhet
                </span>
                <LevelBadge level={event.vulnerability.overallLevel} size="xs" />
              </div>
              <p
                className={`mt-1 line-clamp-2 text-[11px] ${
                  fullscreen ? "text-slate-100" : "text-ax-text"
                }`}
              >
                {event.vulnerability.overallSummary ||
                  `${event.vulnerability.affectedFunctions.length} kritiske funksjoner berørt.`}
              </p>
            </div>
            <div
              className={`rounded-[6px] border px-3.5 py-2.5 text-xs ${
                fullscreen
                  ? "border-white/25 bg-slate-950/75 text-white backdrop-blur-md"
                  : "border-ax-border bg-ax-subtle"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-[11px] font-bold uppercase ${
                    fullscreen ? "text-slate-200" : "text-ax-text"
                  }`}
                >
                  Usikkerhet
                </span>
                <LevelBadge level={event.uncertainty.level} size="xs" />
              </div>
              <p
                className={`mt-1 line-clamp-2 text-[11px] ${
                  fullscreen ? "text-slate-200" : "text-ax-text-subtle"
                }`}
              >
                {event.uncertainty.rationale ||
                  "Ingen spesifikk usikkerhetsbegrunnelse registrert."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Selected element detail inspector */}
      {selectedDetail && !compact && (
        <div
          className={`flex items-start justify-between gap-3 rounded-[6px] border px-4 py-3 text-xs ${
            fullscreen
              ? "border-sky-300/40 border-l-sky-400 bg-slate-900/90 text-white backdrop-blur-md"
              : "border-ax-blue-border-strong border-l-ax-blue bg-ax-blue-soft"
          }`}
        >
          <div>
            <div
              className={`font-bold ${
                fullscreen ? "text-sky-300" : "text-ax-blue-deep"
              }`}
            >
              {selectedDetail.title}
            </div>
            <p
              className={`mt-0.5 ${
                fullscreen ? "text-slate-100" : "text-ax-text"
              }`}
            >
              {selectedDetail.body}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedDetail(null)}
            className={`font-semibold hover:underline ${
              fullscreen ? "text-sky-300" : "text-ax-blue"
            }`}
          >
            Lukk
          </button>
        </div>
      )}
    </div>
  );
}

export function BowTieView() {
  const { project, selectedEventId, setSelectedEventId, openEventForm } = useRos();
  const currentEvent =
    project.events.find((e) => e.id === selectedEventId) ?? project.events[0];

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [visualTheme, setVisualTheme] = useState<BowTieVisualTheme>("auto");
  const [backdropIntensity, setBackdropIntensity] =
    useState<BowTieBackdropIntensity>("vivid");
  const fullscreenContainerRef = useRef<HTMLDivElement>(null);
  const enteredNativeFsRef = useRef(false);

  const exitFullscreen = useCallback(() => {
    enteredNativeFsRef.current = false;
    setIsFullscreen(false);
    if (
      typeof document !== "undefined" &&
      document.fullscreenElement
    ) {
      void document.exitFullscreen().catch(() => {});
    }
  }, []);

  const enterFullscreen = useCallback(() => {
    enteredNativeFsRef.current = false;
    setIsFullscreen(true);
    // Request native browser fullscreen after state mounts the overlay
    setTimeout(() => {
      const el = fullscreenContainerRef.current;
      if (el && el.requestFullscreen) {
        el.requestFullscreen()
          .then(() => {
            enteredNativeFsRef.current = true;
          })
          .catch(() => {});
      }
    }, 30);
  }, []);

  const currentIdx = currentEvent
    ? project.events.findIndex((e) => e.id === currentEvent.id)
    : -1;

  const goToRelativeEvent = useCallback(
    (delta: number) => {
      if (project.events.length <= 1 || currentIdx < 0) return;
      const nextIdx =
        (currentIdx + delta + project.events.length) % project.events.length;
      setSelectedEventId(project.events[nextIdx].id);
    },
    [project.events, currentIdx, setSelectedEventId]
  );

  // Sync with browser Escape / fullscreenchange + arrow key navigation
  useEffect(() => {
    if (!isFullscreen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        exitFullscreen();
      } else if (e.key === "ArrowLeft") {
        goToRelativeEvent(-1);
      } else if (e.key === "ArrowRight") {
        goToRelativeEvent(1);
      }
    };

    const onFullscreenChange = () => {
      if (enteredNativeFsRef.current && !document.fullscreenElement) {
        enteredNativeFsRef.current = false;
        setIsFullscreen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
    };
  }, [isFullscreen, exitFullscreen, goToRelativeEvent]);

  const resolvedThemeId = currentEvent ? resolveBowTieTheme(currentEvent) : "nature";
  const activeThemeLabel =
    visualTheme === "auto"
      ? `Auto (${BOWTIE_THEMES[resolvedThemeId].label})`
      : BOWTIE_THEMES[visualTheme].label;

  return (
    <div className="space-y-6">
      <SectionHeader
        phase="Del 3: Sammenstilt helhetlig ROS · Visualisering"
        title="Interaktiv Sløyfemodell (Bow-tie)"
        subtitle="Visuell fremstilling av medvirkende faktorer, forebyggende barrierer, uønsket hendelse, konsekvensreduserende barrierer og samfunnsverdier (DSB Figur 10 og Figur 14)."
        rightSlot={
          currentEvent && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={enterFullscreen}
                className="inline-flex items-center gap-2 rounded-[6px] border-2 border-ax-blue bg-ax-surface px-4 py-2.5 text-sm font-bold text-ax-blue shadow-xs transition hover:bg-ax-blue-soft"
              >
                <Maximize2 className="h-4 w-4" />
                Fullskjerm
              </button>
              <button
                type="button"
                onClick={() => openEventForm(currentEvent.id)}
                className="inline-flex items-center gap-2 rounded-[6px] bg-ax-blue-btn px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover"
              >
                <FileSpreadsheet className="h-4 w-4" />
                Rediger i analyseskjema
              </button>
            </div>
          )
        }
      />

      {!currentEvent ? (
        <Card>
          <p className="py-8 text-center text-sm text-ax-text-subtle">
            Legg til minst én uønsket hendelse i Del 2 for å se sløyfemodellen.
          </p>
        </Card>
      ) : (
        <Card
          eyebrow="DSB Figur 10 & 14"
          title={`Sløyfemodell: ${currentEvent.number}. ${currentEvent.name}`}
          description="Klikk på en faktor, barriere-stolpe, hendelse eller samfunnsverdi for å lese full tekst. Åpne fullskjerm for presentasjonsvisning med visuell bakgrunn."
          headerRight={
            <div className="flex flex-wrap items-center gap-2">
              {currentEvent.exemptFromPublic && <ExemptBadge />}
              <select
                value={currentEvent.id}
                onChange={(e) => setSelectedEventId(e.target.value)}
                className="rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-1.5 text-xs font-bold text-ax-text"
              >
                {project.events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.number}. {ev.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={enterFullscreen}
                className="inline-flex items-center gap-1.5 rounded-[4px] border-2 border-ax-blue bg-ax-surface px-3 py-1.5 text-xs font-bold text-ax-blue hover:bg-ax-blue-soft"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                Fullskjerm
              </button>
            </div>
          }
        >
          <BowTieGraphic
            event={currentEvent}
            onEnterFullscreen={enterFullscreen}
          />
        </Card>
      )}

      {/* Fullscreen Presentation Overlay with Nano Banana Backdrop */}
      {isFullscreen && currentEvent && (
        <div
          ref={fullscreenContainerRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Fullskjerm sløyfemodell: ${currentEvent.name}`}
          className="no-print fixed inset-0 z-50 flex flex-col overflow-hidden bg-slate-950 text-white"
        >
          {/* Top Glass Control Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 bg-slate-950/90 px-4 py-3 backdrop-blur-md sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/rosapp-logo.png"
                alt="ROSapp logo"
                width={48}
                height={48}
                className="h-12 w-12 shrink-0 rounded-[8px] border border-white/15 object-cover shadow-sm"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate text-sm font-bold text-white sm:text-base">
                    {currentEvent.number}. {currentEvent.name}
                  </span>
                  <LevelBadge level={currentEvent.risk.level} size="xs" />
                  <span className="hidden rounded-[4px] border border-sky-400/40 bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold text-sky-200 sm:inline-block">
                    {activeThemeLabel}
                  </span>
                </div>
                <div className="text-[11px] text-slate-300">
                  {project.profile.organizationName || "Aktiv analyse"} ·{" "}
                  {currentEvent.category} · Bruk piltaster (←/→) for å bla, Esc for å lukke
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Event stepper & selector */}
              {project.events.length > 1 && (
                <div className="flex items-center gap-1 rounded-[6px] border border-white/20 bg-white/5 p-1">
                  <button
                    type="button"
                    onClick={() => goToRelativeEvent(-1)}
                    className="rounded p-1 text-slate-200 hover:bg-white/10 hover:text-white"
                    title="Forrige hendelse (Venstre piltast)"
                    aria-label="Forrige hendelse"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <select
                    value={currentEvent.id}
                    onChange={(e) => setSelectedEventId(e.target.value)}
                    className="max-w-[200px] rounded bg-slate-900 px-2 py-1 text-xs font-bold text-white focus:outline-none"
                  >
                    {project.events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.number}. {ev.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => goToRelativeEvent(1)}
                    className="rounded p-1 text-slate-200 hover:bg-white/10 hover:text-white"
                    title="Neste hendelse (Høyre piltast)"
                    aria-label="Neste hendelse"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Nano Banana Backdrop Theme Selector */}
              <div className="flex items-center gap-1.5 rounded-[6px] border border-white/20 bg-white/5 px-2.5 py-1.5">
                <ImageIcon className="h-3.5 w-3.5 text-sky-300" />
                <select
                  value={visualTheme}
                  onChange={(e) =>
                    setVisualTheme(e.target.value as BowTieVisualTheme)
                  }
                  className="rounded bg-slate-900 text-xs font-bold text-white focus:outline-none"
                  title="Velg bakgrunnsbilde"
                >
                  <option value="auto">Bakgrunn: Automatisk</option>
                  {Object.values(BOWTIE_THEMES).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Backdrop Intensity Toggle */}
              <button
                type="button"
                onClick={() =>
                  setBackdropIntensity((prev) =>
                    prev === "vivid" ? "muted" : "vivid"
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-[6px] border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/20"
                title="Bytt kontrast og synlighet på bakgrunnsbildet"
              >
                <Eye className="h-3.5 w-3.5 text-sky-300" />
                {backdropIntensity === "vivid" ? "Tydelig bilde" : "Dempet bilde"}
              </button>

              {/* Exit Fullscreen */}
              <button
                type="button"
                onClick={exitFullscreen}
                className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-white/40 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white transition hover:border-white hover:bg-white/20"
              >
                <Minimize2 className="h-3.5 w-3.5" />
                Lukk fullskjerm
                <X className="h-3.5 w-3.5 opacity-80" />
              </button>
            </div>
          </div>

          {/* Main Fullscreen Stage */}
          <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-8 sm:py-6">
            <div className="mx-auto flex min-h-full max-w-[1440px] flex-col justify-center">
              <BowTieGraphic
                event={currentEvent}
                fullscreen
                visualTheme={visualTheme}
                backdropIntensity={backdropIntensity}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
