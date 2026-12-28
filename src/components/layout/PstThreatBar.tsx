"use client";

import React, { useEffect, useState } from "react";
import {
  fetchPstThreatLevel,
  getCachedPstThreat,
  PST_AKTUELT_URL,
  PstThreatAssessment,
} from "@/lib/pstThreatFetcher";

const SCALE_SEGMENTS: { step: number; color: string }[] = [
  { step: 1, color: "#16A34A" }, // 0–1 Grønn (Ingen)
  { step: 2, color: "#84CC16" }, // 1–2 Gulgrønn (Lav)
  { step: 3, color: "#EAB308" }, // 2–3 Gul (Moderat)
  { step: 4, color: "#FF3B30" }, // 3–4 Sterk rød (Høy)
  { step: 5, color: "#FF0000" }, // 4–5 Knallrød (Kritisk)
];

export function PstThreatBar() {
  const [assessment, setAssessment] = useState<PstThreatAssessment>({
    level: 3,
    label: "Moderat",
    sourceUrl: PST_AKTUELT_URL,
    fetchedAt: "",
    isLive: false,
  });

  useEffect(() => {
    const cached = getCachedPstThreat();
    if (cached) {
      setAssessment(cached);
      return;
    }

    let cancelled = false;
    fetchPstThreatLevel()
      .then((res) => {
        if (!cancelled) setAssessment(res);
      })
      .catch(() => {
        // Keep baseline fallback
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const clampedLevel = Math.max(0, Math.min(5, assessment.level));
  const markerPercent = (clampedLevel / 5) * 100;

  return (
    <a
      href={PST_AKTUELT_URL}
      target="_blank"
      rel="noopener noreferrer"
      title={`PST terrortrusselnivå: ${clampedLevel} av 5 (${assessment.label}) — ${
        assessment.isLive ? "sanntidsdata fra pst.no/aktuelt" : "pst.no/aktuelt"
      }. Klikk for å åpne.`}
      aria-label={`PST trusselvurdering: nivå ${clampedLevel} av 5 (${assessment.label})`}
      className="group inline-flex h-9 items-center gap-2.5 rounded-[6px] border border-ax-border-input bg-ax-bg px-2.5 transition hover:border-ax-blue hover:bg-ax-surface-hover"
    >
      <div className="flex flex-col justify-center leading-none">
        <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
          <span className="text-ax-text-subtle group-hover:text-ax-text">Trusselnivå</span>
          <span className="text-ax-text tabular">
            {clampedLevel}/5 {assessment.label}
          </span>
        </div>

        {/* Horizontal 0–5 bar: green (left) -> yellow -> red (right) */}
        <div className="relative mt-1 flex w-36 items-center sm:w-44">
          <div className="grid h-2 w-full grid-cols-5 gap-[1px] overflow-hidden rounded-[2px] bg-ax-border">
            {SCALE_SEGMENTS.map((seg) => {
              const filled = clampedLevel >= seg.step;
              return (
                <span
                  key={seg.step}
                  style={{ backgroundColor: seg.color }}
                  className={filled ? "opacity-100" : "opacity-80"}
                />
              );
            })}
          </div>
          {/* Live level marker */}
          <span
            aria-hidden="true"
            style={{ left: `calc(${markerPercent}% - 2px)` }}
            className="pointer-events-none absolute -top-[2px] h-3 w-1 rounded-[1px] bg-white shadow-xs ring-1 ring-black/60"
          />
        </div>

        {/* 0–5 scale ticks */}
        <div
          aria-hidden="true"
          className="mt-0.5 flex w-36 justify-between font-mono text-[8px] leading-none text-ax-text-subtle tabular sm:w-44"
        >
          <span>0</span>
          <span>1</span>
          <span>2</span>
          <span>3</span>
          <span>4</span>
          <span>5</span>
        </div>
      </div>
    </a>
  );
}
