"use client";

import React, { useMemo, useState } from "react";
import { RosEvent, ThreeLevel } from "@/types/ros";
import { LevelBadge } from "@/components/ui/Badges";

interface RiskControllabilityChartProps {
  events: RosEvent[];
  orgGenitive: string;
  onSelectEvent?: (eventId: string) => void;
}

const LEVEL_TO_COORD: Record<ThreeLevel, number> = {
  Lav: 0,
  Middels: 1,
  Høy: 2,
};

export function RiskControllabilityChart({
  events,
  orgGenitive,
  onSelectEvent,
}: RiskControllabilityChartProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const points = useMemo(() => {
    const groups = new Map<string, RosEvent[]>();
    for (const evt of events) {
      const key = `${evt.controllability.level}-${evt.risk.level}`;
      const list = groups.get(key) ?? [];
      list.push(evt);
      groups.set(key, list);
    }

    const xPositions = [150, 340, 530];
    const yPositions = [275, 175, 75];

    const result: {
      event: RosEvent;
      cx: number;
      cy: number;
    }[] = [];

    for (const [, list] of groups) {
      list.forEach((evt, idx) => {
        const baseX = xPositions[LEVEL_TO_COORD[evt.controllability.level]];
        const baseY = yPositions[LEVEL_TO_COORD[evt.risk.level]];
        const spreadAngle = (idx / Math.max(1, list.length)) * Math.PI * 2;
        const radius = list.length > 1 ? 26 : 0;
        const cx = baseX + Math.cos(spreadAngle) * radius;
        const cy = baseY + Math.sin(spreadAngle) * (radius * 0.7);
        result.push({ event: evt, cx, cy });
      });
    }

    return result;
  }, [events]);

  const hovered = events.find((e) => e.id === hoveredId);

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-[8px] border border-ax-border bg-ax-surface p-3">
        <svg
          viewBox="0 0 660 360"
          className="h-auto w-full min-w-[520px]"
          role="img"
          aria-label="Diagram over risiko mot styrbarhet"
        >
          {/* Subtle Aksel quadrant fills */}
          <rect x="75" y="25" width="265" height="150" fill="var(--ax-danger-bg)" opacity="0.75" />
          <rect x="340" y="25" width="275" height="150" fill="var(--ax-warn-bg)" opacity="0.8" />
          <rect x="75" y="175" width="265" height="145" fill="var(--ax-bg)" opacity="0.95" />
          <rect
            x="340"
            y="175"
            width="275"
            height="145"
            fill="var(--ax-success-bg)"
            opacity="0.75"
          />

          {/* Quadrant helper captions */}
          <text x="86" y="42" fontSize="10" fill="var(--ax-danger-text)" fontWeight="700">
            Høy risiko · Lav styrbarhet (Pådriver &amp; beredskap)
          </text>
          <text
            x="605"
            y="42"
            textAnchor="end"
            fontSize="10"
            fill="var(--ax-warn-text)"
            fontWeight="700"
          >
            Høy risiko · Høy styrbarhet (Prioriter tiltak)
          </text>
          <text
            x="605"
            y="310"
            textAnchor="end"
            fontSize="10"
            fill="var(--ax-success-text)"
            fontWeight="700"
          >
            Lav risiko · Høy styrbarhet (Løpende vedlikehold)
          </text>

          {/* Grid lines */}
          <line x1="245" y1="25" x2="245" y2="320" stroke="var(--ax-border)" strokeDasharray="3 3" />
          <line x1="435" y1="25" x2="435" y2="320" stroke="var(--ax-border)" strokeDasharray="3 3" />
          <line x1="75" y1="125" x2="615" y2="125" stroke="var(--ax-border)" strokeDasharray="3 3" />
          <line x1="75" y1="225" x2="615" y2="225" stroke="var(--ax-border)" strokeDasharray="3 3" />

          {/* Axes */}
          <line x1="75" y1="320" x2="620" y2="320" stroke="var(--ax-text)" strokeWidth="1.5" />
          <polygon points="620,316.5 628,320 620,323.5" fill="var(--ax-text)" />

          <line x1="75" y1="320" x2="75" y2="20" stroke="var(--ax-text)" strokeWidth="1.5" />
          <polygon points="71.5,22 75,14 78.5,22" fill="var(--ax-text)" />

          {/* Y axis labels */}
          <text x="20" y="16" fontSize="11" fontWeight="700" fill="var(--ax-text)">
            Risiko
          </text>
          <text
            x="65"
            y="79"
            textAnchor="end"
            fontSize="10"
            fontWeight="700"
            fill="var(--ax-danger-text)"
          >
            HØY
          </text>
          <text
            x="65"
            y="179"
            textAnchor="end"
            fontSize="10"
            fontWeight="700"
            fill="var(--ax-warn-text)"
          >
            MIDDELS
          </text>
          <text
            x="65"
            y="279"
            textAnchor="end"
            fontSize="10"
            fontWeight="700"
            fill="var(--ax-success-text)"
          >
            LAV
          </text>

          {/* X axis labels */}
          <text
            x="150"
            y="340"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill="var(--ax-text-subtle)"
          >
            LAV
          </text>
          <text
            x="340"
            y="340"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill="var(--ax-text-subtle)"
          >
            MIDDELS
          </text>
          <text
            x="530"
            y="340"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill="var(--ax-blue)"
          >
            HØY
          </text>
          <text x="615" y="355" textAnchor="end" fontSize="11" fontWeight="700" fill="var(--ax-text)">
            {orgGenitive.charAt(0).toUpperCase() + orgGenitive.slice(1)} styrbarhet →
          </text>

          {/* Event points */}
          {points.map(({ event, cx, cy }) => {
            const isHighUnc = event.uncertainty.level === "Høy";
            const isHovered = hoveredId === event.id;
            const shortName =
              event.name.length > 26 ? event.name.slice(0, 25) + "…" : event.name;
            const labelOnLeft = cx > 460;

            return (
              <g
                key={event.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredId(event.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectEvent?.(event.id)}
              >
                {isHighUnc && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={18}
                    fill="none"
                    stroke="var(--ax-red)"
                    strokeWidth="2"
                    strokeDasharray="3 2"
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 15 : 13}
                  fill={
                    event.risk.level === "Høy"
                      ? "var(--ax-navy-fill)"
                      : event.risk.level === "Middels"
                      ? "var(--ax-blue-btn)"
                      : "var(--ax-text-subtle)"
                  }
                  stroke="var(--ax-surface)"
                  strokeWidth="2"
                />
                <text
                  x={cx}
                  y={cy + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#FFFFFF"
                >
                  {event.number}
                </text>
                <text
                  x={labelOnLeft ? cx - 22 : cx + 22}
                  y={cy + 4}
                  textAnchor={labelOnLeft ? "end" : "start"}
                  fontSize="11"
                  fontWeight={isHovered ? "700" : "600"}
                  fill="var(--ax-text)"
                >
                  {shortName}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {hovered && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-ax-blue-border-strong border-l-4 border-l-ax-blue bg-ax-blue-soft px-3.5 py-2 text-xs">
          <div>
            <strong className="text-ax-text">
              <span className="font-mono">{hovered.number}.</span> {hovered.name}
            </strong>
            <div className="text-[11px] text-ax-text-subtle">{hovered.controllability.rationale}</div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-ax-text-subtle">Risiko:</span>
            <LevelBadge level={hovered.risk.level} size="xs" />
            <span className="text-ax-text-subtle">Styrbarhet:</span>
            <LevelBadge level={hovered.controllability.level} size="xs" />
          </div>
        </div>
      )}
    </div>
  );
}
