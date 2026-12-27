"use client";

import React from "react";
import { ThreeLevel, VulnerabilityLevel } from "@/types/ros";
import { Lock } from "lucide-react";

export function LevelBadge({
  level,
  size = "sm",
}: {
  level: ThreeLevel | VulnerabilityLevel | string;
  size?: "xs" | "sm";
}) {
  const styles: Record<string, { badge: string; dot: string }> = {
    Lav: {
      badge: "border-ax-success-border bg-ax-success-bg text-ax-success-text",
      dot: "bg-ax-success-dot",
    },
    "Svært lav": {
      badge: "border-ax-success-border bg-ax-success-bg text-ax-success-text",
      dot: "bg-ax-success-dot",
    },
    Middels: {
      badge: "border-ax-warn-border bg-ax-warn-bg text-ax-warn-text",
      dot: "bg-ax-warn-dot",
    },
    Høy: {
      badge: "border-ax-danger-border bg-ax-danger-bg text-ax-danger-text",
      dot: "bg-ax-danger-dot",
    },
    "Svært høy": {
      badge:
        "border-ax-danger-strong-border bg-ax-danger-strong-bg text-ax-danger-strong-text",
      dot: "bg-ax-danger-strong-dot",
    },
  };
  const chosen = styles[level] ?? {
    badge: "border-ax-border-strong bg-ax-subtle text-ax-text",
    dot: "bg-ax-text-subtle",
  };
  const pad = size === "xs" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-0.5 text-xs";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[4px] border font-semibold ${pad} ${chosen.badge}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${chosen.dot}`} />
      {level}
    </span>
  );
}

export function ExemptBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-[4px] border border-ax-border-strong bg-ax-ink-surface px-2 py-0.5 text-[11px] font-semibold text-white">
      <Lock className="h-3 w-3 text-[#FF8A8A]" />
      Unntatt offentlighet
    </span>
  );
}

export function SectionHeader({
  phase,
  title,
  subtitle,
  rightSlot,
}: {
  phase?: string;
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 border-b border-ax-border pb-3.5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 flex-1">
        {phase && (
          <div className="mb-1 text-xs font-bold tracking-wide text-ax-blue">
            {phase}
          </div>
        )}
        <h1 className="text-xl leading-tight font-bold tracking-[-0.02em] text-ax-text sm:text-2xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm leading-relaxed text-ax-text-subtle">
            {subtitle}
          </p>
        )}
      </div>
      {rightSlot && <div className="flex shrink-0 flex-wrap items-center gap-2">{rightSlot}</div>}
    </div>
  );
}

export function Card({
  eyebrow,
  title,
  description,
  children,
  className = "",
  headerLeft,
  headerRight,
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  headerLeft?: React.ReactNode;
  headerRight?: React.ReactNode;
}) {
  return (
    <section
      className={`rounded-[10px] border border-ax-border bg-ax-surface shadow-[0_1px_2px_rgba(35,38,42,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.3)] ${className}`}
    >
      {(eyebrow || title || description || headerLeft || headerRight) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ax-subtle px-5 py-3.5">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            {headerLeft && <div className="shrink-0">{headerLeft}</div>}
            <div className="min-w-0 flex-1">
              {eyebrow && (
                <div className="mb-0.5 text-[11px] font-bold tracking-[0.05em] text-ax-blue uppercase">
                  {eyebrow}
                </div>
              )}
              {title && (
                <h2 className="text-base font-bold tracking-[-0.01em] text-ax-text">
                  {title}
                </h2>
              )}
              {description && (
                <p className="mt-0.5 text-xs leading-relaxed text-ax-text-subtle">
                  {description}
                </p>
              )}
            </div>
          </div>
          {headerRight && <div className="flex shrink-0 items-center gap-2">{headerRight}</div>}
        </div>
      )}
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}
