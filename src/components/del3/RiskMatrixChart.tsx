"use client";

import React, { useMemo, useState } from "react";
import {
  CONSEQUENCE_TYPES,
  OVERALL_CONSEQUENCE_LABELS,
  PROBABILITY_SCALE,
  SOCIETAL_VALUE_GROUPS,
} from "@/data/dsbReference";
import {
  getEventConsequenceScoreForFilter,
  getRiskMatrixHeatLevel,
  getThresholdTextForType,
  hasAnyConsequenceScore,
} from "@/lib/calculations";
import {
  ConsequenceScore,
  ConsequenceTypeKey,
  CustomThresholdMap,
  RosEvent,
  SizeProfile,
  SocietalValueKey,
} from "@/types/ros";
import { LevelBadge } from "@/components/ui/Badges";

export type MatrixFilterKey = "overall" | SocietalValueKey | ConsequenceTypeKey;

interface RiskMatrixChartProps {
  events: RosEvent[];
  sizeProfile: SizeProfile;
  customThresholds: CustomThresholdMap;
  onSelectEvent?: (eventId: string) => void;
  defaultFilter?: MatrixFilterKey;
  hideFilterControls?: boolean;
}

const ROWS_DESC = [...PROBABILITY_SCALE].reverse(); // E (5) down to A (1)
const COLS_ASC: (1 | 2 | 3 | 4 | 5)[] = [1, 2, 3, 4, 5];

/**
 * Aksel accessible green/yellow/orange/red matrix cells across light, dark, and print.
 */
function getCellBg(probLevel: number, consLevel: number): string {
  const heat = getRiskMatrixHeatLevel(probLevel, consLevel);
  switch (heat) {
    case 5:
      return "bg-ax-heat-5-bg border-ax-heat-5-border";
    case 4:
      return "bg-ax-heat-4-bg border-ax-heat-4-border";
    case 3:
      return "bg-ax-heat-3-bg border-ax-heat-3-border";
    case 2:
      return "bg-ax-heat-2-bg border-ax-heat-2-border";
    default:
      return "bg-ax-heat-1-bg border-ax-heat-1-border";
  }
}

export function RiskMatrixChart({
  events,
  sizeProfile,
  customThresholds,
  onSelectEvent,
  defaultFilter = "overall",
  hideFilterControls = false,
}: RiskMatrixChartProps) {
  const [filter, setFilter] = useState<MatrixFilterKey>(defaultFilter);
  const [hoveredEventId, setHoveredEventId] = useState<string | null>(null);

  const columnHeaders = useMemo(() => {
    const isSpecificType = CONSEQUENCE_TYPES.some((t) => t.key === filter);
    return COLS_ASC.map((col) => {
      if (isSpecificType) {
        const thresh = getThresholdTextForType(
          filter as ConsequenceTypeKey,
          col as ConsequenceScore,
          sizeProfile,
          customThresholds
        );
        return { level: col, label: `${col}: ${thresh}` };
      }
      return { level: col, label: `${col}: ${OVERALL_CONSEQUENCE_LABELS[col]}` };
    });
  }, [filter, sizeProfile, customThresholds]);

  const { plottedEvents, takenForGrantedEvents, zeroConsequenceEvents } = useMemo(() => {
    const plotted: { event: RosEvent; prob: number; cons: number }[] = [];
    const tfg: { event: RosEvent; cons: number }[] = [];
    const zero: RosEvent[] = [];

    for (const evt of events) {
      const isUnscoredOverall =
        filter === "overall" &&
        !hasAnyConsequenceScore(evt.consequence.entries) &&
        !evt.consequence.manualOverride &&
        !evt.consequence.overallRationale.trim();
      const cons = isUnscoredOverall ? 0 : getEventConsequenceScoreForFilter(evt, filter);
      if (evt.probability.takenForGranted) {
        tfg.push({ event: evt, cons });
      } else if (cons === 0) {
        zero.push(evt);
      } else {
        plotted.push({
          event: evt,
          prob: evt.probability.level,
          cons: Math.min(5, Math.max(1, cons)),
        });
      }
    }
    return {
      plottedEvents: plotted,
      takenForGrantedEvents: tfg,
      zeroConsequenceEvents: zero,
    };
  }, [events, filter]);

  const hoveredEvent = events.find((e) => e.id === hoveredEventId);

  return (
    <div className="space-y-4">
      {!hideFilterControls && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs font-bold text-ax-text">
              Vis konsekvensakse for:
            </label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as MatrixFilterKey)}
              className="rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-1.5 text-xs font-semibold text-ax-text focus:border-ax-blue focus:outline-none"
            >
              <option value="overall">Samlet konsekvensvurdering</option>
              <optgroup label="Samfunnsverdier (høyeste delskår)">
                {SOCIETAL_VALUE_GROUPS.map((g) => (
                  <option key={g.key} value={g.key}>
                    {g.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Enkeltstående konsekvenstyper">
                {CONSEQUENCE_TYPES.map((t) => (
                  <option key={t.key} value={t.key}>
                    {t.societalValueLabel}: {t.label}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-ax-text-subtle">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/25 bg-ax-navy-fill font-mono text-[10px] font-bold text-white">
                #
              </span>
              Hendelse
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border-2 border-ax-blue-deep bg-ax-surface font-mono text-[10px] font-bold text-ax-blue-deep ring-2 ring-ax-red ring-offset-2 ring-offset-ax-surface">
                #
              </span>
              <strong>Høy usikkerhet</strong> (DSB Figur 16)
            </span>
          </div>
        </div>
      )}

      {/* 5x5 Matrix Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] border-separate border-spacing-1 text-xs">
          <thead>
            <tr>
              <th className="w-36 rounded-[4px] border border-ax-border-strong bg-ax-subtle px-3 py-2 text-left text-[11px] font-bold text-ax-text">
                Sannsynl. \ Konsekv.
              </th>
              {columnHeaders.map((col) => (
                <th
                  key={col.level}
                  className="rounded-[4px] border border-ax-border-strong bg-ax-subtle px-2 py-2 text-center font-mono text-[11px] font-bold text-ax-text tabular"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS_DESC.map((row) => (
              <tr key={row.code}>
                <td className="rounded-[4px] border border-ax-border-strong bg-ax-subtle px-3 py-2.5 text-ax-text">
                  <div className="font-mono text-xs font-bold tabular">
                    {row.code}: {row.label}
                  </div>
                  <div className="font-mono text-[10px] text-ax-text-subtle tabular">
                    {row.range}
                  </div>
                </td>
                {COLS_ASC.map((col) => {
                  const cellEvents = plottedEvents.filter(
                    (p) => p.prob === row.level && p.cons === col
                  );
                  return (
                    <td
                      key={`${row.code}-${col}`}
                      className={`h-16 rounded-[4px] border p-1.5 align-middle ${getCellBg(
                        row.level,
                        col
                      )}`}
                    >
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {cellEvents.map(({ event }) => {
                          const isHighUnc = event.uncertainty.level === "Høy";
                          return (
                            <button
                              key={event.id}
                              type="button"
                              onMouseEnter={() => setHoveredEventId(event.id)}
                              onMouseLeave={() => setHoveredEventId(null)}
                              onClick={() => onSelectEvent?.(event.id)}
                              title={`${event.number}. ${event.name} (Risiko: ${event.risk.level}, Usikkerhet: ${event.uncertainty.level})`}
                              className={`inline-flex h-8 w-8 items-center justify-center rounded-full font-mono text-xs font-bold shadow-xs tabular transition hover:scale-110 ${
                                isHighUnc
                                  ? "border-2 border-ax-blue-deep bg-ax-surface text-ax-blue-deep ring-2 ring-ax-red ring-offset-2 ring-offset-ax-surface"
                                  : "border border-white/25 bg-ax-navy-fill text-white"
                              }`}
                            >
                              {event.number}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Hover detail banner */}
      {hoveredEvent && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-ax-blue-border-strong border-l-4 border-l-ax-blue bg-ax-blue-soft px-3.5 py-2 text-xs">
          <div>
            <strong className="text-ax-text">
              <span className="font-mono">{hoveredEvent.number}.</span> {hoveredEvent.name}
            </strong>{" "}
            <span className="text-ax-text-subtle">({hoveredEvent.category})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-ax-text-subtle">Risiko:</span>
            <LevelBadge level={hoveredEvent.risk.level} size="xs" />
            <span className="text-ax-text-subtle">Usikkerhet:</span>
            <LevelBadge level={hoveredEvent.uncertainty.level} size="xs" />
          </div>
        </div>
      )}

      {/* Taken-for-granted (Security crisis) events strip */}
      {takenForGrantedEvents.length > 0 && (
        <div className="rounded-[4px] border border-ax-warn-border border-l-4 border-l-ax-warn-dot bg-ax-warn-bg p-3.5 text-xs">
          <div className="font-bold text-ax-warn-text">
            Hendelser tatt for gitt (ikke sannsynlighetsvurdert – sikkerhetspolitisk krise):
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {takenForGrantedEvents.map(({ event, cons }) => {
              const isHighUnc = event.uncertainty.level === "Høy";
              return (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => onSelectEvent?.(event.id)}
                  className="inline-flex items-center gap-2 rounded-[4px] border border-ax-warn-border bg-ax-surface px-3 py-1.5 text-left text-xs hover:border-ax-blue"
                >
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-[11px] font-bold tabular ${
                      isHighUnc
                        ? "border-2 border-ax-blue-deep bg-ax-surface text-ax-blue-deep ring-2 ring-ax-red ring-offset-1 ring-offset-ax-surface"
                        : "border border-white/25 bg-ax-navy-fill text-white"
                    }`}
                  >
                    {event.number}
                  </span>
                  <span className="font-bold text-ax-text">{event.name}</span>
                  <span className="rounded-[4px] bg-ax-subtle px-1.5 py-0.5 font-mono text-[10px] font-bold text-ax-text tabular">
                    Konsekvens: {cons}/5
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Legend of events */}
      <div className="rounded-[4px] border border-ax-border bg-ax-bg p-3">
        <div className="mb-1.5 text-[11px] font-bold tracking-wide text-ax-text-subtle uppercase">
          Hendelsesoversikt i matrisen
        </div>
        <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((evt) => (
            <button
              key={evt.id}
              type="button"
              onClick={() => onSelectEvent?.(evt.id)}
              className="flex items-center gap-2 rounded-[4px] px-1.5 py-1 text-left text-xs text-ax-text hover:bg-ax-surface hover:text-ax-blue"
            >
              <span
                className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold tabular ${
                  evt.uncertainty.level === "Høy"
                    ? "border-2 border-ax-blue-deep bg-ax-surface text-ax-blue-deep ring-1 ring-ax-red ring-offset-1 ring-offset-ax-surface"
                    : "border border-white/25 bg-ax-navy-fill text-white"
                }`}
              >
                {evt.number}
              </span>
              <span className="truncate font-semibold">{evt.name}</span>
            </button>
          ))}
        </div>
        {zeroConsequenceEvents.length > 0 && (
          <p className="mt-2 text-[11px] text-ax-text-subtle">
            Merk: {zeroConsequenceEvents.map((e) => `${e.number}. ${e.name}`).join(", ")} har skår 0
            (ingen/ikke relevant) for valgt konsekvensfilter og vises derfor ikke i cellene 1–5.
          </p>
        )}
      </div>
    </div>
  );
}
