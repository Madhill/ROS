"use client";

import React from "react";

export type BoxIllustrationKind =
  | "import-org"
  | "import-object"
  | "start-analysis"
  | "registry-data"
  | "dsb-method"
  | "bowtie-matrix"
  | "pdf-export"
  | "phase-1"
  | "phase-2"
  | "phase-3"
  | "audience-municipality"
  | "audience-enterprise"
  | "audience-object"
  | "step-1-1"
  | "step-1-2"
  | "step-1-3"
  | "step-1-4"
  | "step-2-1"
  | "step-2-2"
  | "step-3-1"
  | "step-3-2"
  | "step-3-3"
  | "step-3-4"
  | "step-3-5"
  | "step-3-6"
  | "event-selection"
  | "custom-event"
  | "security-law";

export function BoxIllustrationSvg({
  kind,
  className = "h-20 w-20 shrink-0 sm:h-24 sm:w-24",
}: {
  kind: BoxIllustrationKind;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Clean flat neutral container plate — flat solid colors only */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="12"
        fill="var(--ax-surface)"
        stroke="var(--ax-border)"
        strokeWidth="1.5"
      />
      <rect
        x="5"
        y="5"
        width="54"
        height="54"
        rx="9.5"
        stroke="var(--ax-border)"
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />
      {/* Subtle neutral blueprint micro-grid */}
      <path
        d="M20 8 V56 M32 8 V56 M44 8 V56 M8 20 H56 M8 32 H56 M8 44 H56"
        stroke="var(--ax-border)"
        strokeOpacity="0.32"
        strokeWidth="0.7"
      />

      {kind === "import-org" && (
        <g>
          {/* Ground shadow & baseline */}
          <ellipse cx="26" cy="52" rx="16" ry="2.2" fill="#00347D" fillOpacity="0.14" />
          {/* Main building facade */}
          <rect x="12" y="20" width="26" height="31" rx="3" fill="#FFFFFF" stroke="#0056B4" strokeWidth="1.8" />
          <rect x="16" y="15" width="18" height="5" rx="1.5" fill="#94A3B8" />
          <line x1="25" y1="10" x2="25" y2="15" stroke="#00347D" strokeWidth="1.6" strokeLinecap="round" />
          <polygon points="25,10 31,12 25,14" fill="#14B8A6" />
          {/* Architectural windows */}
          <rect x="16" y="24" width="4.5" height="4.5" rx="1" fill="#0067C5" />
          <rect x="22.75" y="24" width="4.5" height="4.5" rx="1" fill="#99C3FF" />
          <rect x="29.5" y="24" width="4.5" height="4.5" rx="1" fill="#0067C5" />
          <rect x="16" y="31" width="4.5" height="4.5" rx="1" fill="#99C3FF" />
          <rect x="22.75" y="31" width="4.5" height="4.5" rx="1" fill="#14B8A6" />
          <rect x="29.5" y="31" width="4.5" height="4.5" rx="1" fill="#0067C5" />
          <rect x="16" y="38" width="4.5" height="4.5" rx="1" fill="#0067C5" />
          <rect x="29.5" y="38" width="4.5" height="4.5" rx="1" fill="#99C3FF" />
          {/* Entrance canopy & door */}
          <rect x="22" y="40" width="6" height="11" rx="1" fill="#94A3B8" />
          <line x1="20.5" y1="39.5" x2="29.5" y2="39.5" stroke="#0067C5" strokeWidth="1.5" strokeLinecap="round" />
          {/* Import download badge */}
          <circle cx="44" cy="23" r="10.5" fill="#FFFFFF" />
          <circle cx="44" cy="23" r="9" fill="#06893A" />
          <path d="M44 17.5 V26.5 M40.2 23.2 L44 27 L47.8 23.2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="40" y1="28.8" x2="48" y2="28.8" stroke="#99C3FF" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}

      {kind === "import-object" && (
        <g>
          {/* Folded topographic map */}
          <path d="M10 42 L22 36 L42 41 L54 35 V50 L42 54 L22 49 L10 53 Z" fill="#FFFFFF" stroke="#0056B4" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M22 36 V49 M42 41 V54" stroke="#99C3FF" strokeWidth="1.3" strokeDasharray="2 2" />
          <path d="M14 47 C20 43 28 46 36 44 C42 43 47 45 51 42" stroke="#14B8A6" strokeWidth="1.5" strokeLinecap="round" />
          {/* Radar pulse rings */}
          <ellipse cx="32" cy="43" rx="10" ry="3.2" fill="#0067C5" fillOpacity="0.16" />
          <ellipse cx="32" cy="43" rx="5" ry="1.6" fill="#0067C5" fillOpacity="0.3" />
          {/* Detailed location pin */}
          <path d="M32 10 C24.2 10 18.8 15.8 18.8 22.8 C18.8 31.8 32 43 32 43 C32 43 45.2 31.8 45.2 22.8 C45.2 15.8 39.8 10 32 10 Z" fill="#06893A" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="32" cy="22.5" r="6.2" fill="#FFFFFF" />
          <circle cx="32" cy="22.5" r="3" fill="#14B8A6" />
          <line x1="32" y1="14.5" x2="32" y2="16.2" stroke="#99C3FF" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="32" y1="28.8" x2="32" y2="30.5" stroke="#99C3FF" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="24" y1="22.5" x2="25.7" y2="22.5" stroke="#99C3FF" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="38.3" y1="22.5" x2="40" y2="22.5" stroke="#99C3FF" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      )}

      {kind === "start-analysis" && (
        <g>
          {/* Back stacked page */}
          <rect x="17" y="13" width="26" height="36" rx="4" fill="#E6F0FF" stroke="#99C3FF" strokeWidth="1.4" />
          {/* Front ROS document */}
          <rect x="12" y="10" width="27" height="37" rx="4" fill="#FFFFFF" stroke="#0056B4" strokeWidth="1.8" />
          <rect x="12" y="10" width="27" height="8" rx="3.5" fill="#94A3B8" />
          <circle cx="16.5" cy="14" r="1.2" fill="#14B8A6" />
          <circle cx="20.5" cy="14" r="1.2" fill="#CBD5E1" />
          <rect x="16" y="22" width="14" height="2.6" rx="1.3" fill="#0067C5" />
          <rect x="16" y="27.5" width="18" height="2.2" rx="1.1" fill="#99C3FF" />
          <rect x="16" y="32.5" width="13" height="2.2" rx="1.1" fill="#99C3FF" />
          <rect x="16" y="38" width="9" height="4.5" rx="1.2" fill="#E6F7EB" stroke="#06893A" strokeWidth="1" />
          {/* Green start button badge */}
          <circle cx="43" cy="41" r="12" fill="#FFFFFF" />
          <circle cx="43" cy="41" r="10.2" fill="#06893A" />
          <polygon points="40,35.8 49.2,41 40,46.2" fill="#FFFFFF" />
        </g>
      )}

      {kind === "registry-data" && (
        <g>
          {/* 3-tier database cylinders */}
          <path d="M12 36 V44 C12 47.2 19.2 49.5 28 49.5 C36.8 49.5 44 47.2 44 44 V36" fill="#FFFFFF" stroke="#0056B4" strokeWidth="1.8" />
          <path d="M12 27 V36 C12 39.2 19.2 41.5 28 41.5 C36.8 41.5 44 39.2 44 36 V27" fill="#FFFFFF" stroke="#0056B4" strokeWidth="1.8" />
          <path d="M12 18 V27 C12 30.2 19.2 32.5 28 32.5 C36.8 32.5 44 30.2 44 27 V18" fill="#FFFFFF" stroke="#0056B4" strokeWidth="1.8" />
          <ellipse cx="28" cy="18" rx="16" ry="5.5" fill="#06893A" stroke="#00347D" strokeWidth="1.4" />
          <ellipse cx="28" cy="18" rx="9" ry="2.4" fill="#99C3FF" fillOpacity="0.45" />
          {/* Status indicator LEDs */}
          <circle cx="17" cy="25.5" r="1.9" fill="#06893A" />
          <circle cx="22" cy="26.5" r="1.9" fill="#FFD000" />
          <circle cx="17" cy="34.5" r="1.9" fill="#FFD000" />
          <circle cx="22" cy="35.5" r="1.9" fill="#FF1A1A" />
          <circle cx="17" cy="43.5" r="1.9" fill="#FF1A1A" />
          <circle cx="22" cy="44.5" r="1.9" fill="#FFD000" />
          {/* Verified sync badge */}
          <circle cx="46" cy="43" r="10" fill="#FFFFFF" />
          <circle cx="46" cy="43" r="8.5" fill="#06893A" />
          <path d="M42.2 43 L44.8 45.6 L50 40.4" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {kind === "dsb-method" && (
        <g>
          {/* Outer shield with bevel split */}
          <path d="M32 9 L50 15.5 V31.5 C50 42.5 42.2 50 32 54 C21.8 50 14 42.5 14 31.5 V15.5 Z" fill="#94A3B8" />
          <path d="M32 9 L50 15.5 V31.5 C50 42.5 42.2 50 32 54 Z" fill="#FFFFFF" fillOpacity="0.08" />
          {/* Inner crisp plate */}
          <path d="M32 13.5 L45.5 18.4 V31 C45.5 39.4 39.6 45.4 32 48.8 C24.4 45.4 18.5 39.4 18.5 31 V18.4 Z" fill="#FFFFFF" />
          {/* Subtle 4-quadrant societal value lines */}
          <line x1="32" y1="16" x2="32" y2="46" stroke="#E6F0FF" strokeWidth="1.2" />
          <line x1="21" y1="30" x2="43" y2="30" stroke="#E6F0FF" strokeWidth="1.2" />
          {/* Checkmark emblem */}
          <circle cx="32" cy="30.5" r="9.5" fill="#E6F7EB" stroke="#06893A" strokeWidth="1.5" />
          <path d="M27.2 30.5 L30.5 33.8 L37.2 27" stroke="#06893A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {(kind === "bowtie-matrix" || kind === "step-3-2") && (
        <g>
          {/* Connector flow lines */}
          <path d="M13 18 L32 32 L13 46 M13 32 H32" stroke="#00347D" strokeWidth="1.6" strokeOpacity="0.4" />
          <path d="M51 18 L32 32 L51 46 M32 32 H51" stroke="#0067C5" strokeWidth="1.6" strokeOpacity="0.4" />
          {/* Bow-tie wings */}
          <polygon points="10,16 31,32 10,48" fill="#94A3B8" fillOpacity="0.82" />
          <polygon points="54,16 33,32 54,48" fill="#06893A" fillOpacity="0.82" />
          {/* Threat & consequence nodes */}
          <circle cx="11" cy="18" r="2.6" fill="#FFFFFF" stroke="#00347D" strokeWidth="1.5" />
          <circle cx="11" cy="32" r="2.6" fill="#FFFFFF" stroke="#00347D" strokeWidth="1.5" />
          <circle cx="11" cy="46" r="2.6" fill="#FFFFFF" stroke="#00347D" strokeWidth="1.5" />
          <circle cx="53" cy="18" r="2.6" fill="#FFFFFF" stroke="#0067C5" strokeWidth="1.5" />
          <circle cx="53" cy="32" r="2.6" fill="#FFFFFF" stroke="#0067C5" strokeWidth="1.5" />
          <circle cx="53" cy="46" r="2.6" fill="#FFFFFF" stroke="#0067C5" strokeWidth="1.5" />
          {/* Preventive & mitigating barrier walls */}
          <rect x="19.5" y="20" width="4" height="24" rx="1.8" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="1.2" />
          <rect x="40.5" y="20" width="4" height="24" rx="1.8" fill="#CBD5E1" stroke="#FFFFFF" strokeWidth="1.2" />
          {/* Central hazard knot */}
          <circle cx="32" cy="32" r="9.5" fill="#C30000" fillOpacity="0.2" />
          <circle cx="32" cy="32" r="7" fill="#C30000" stroke="#FFFFFF" strokeWidth="2" />
          <line x1="32" y1="28.5" x2="32" y2="32.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="32" cy="35" r="1" fill="#FFFFFF" />
        </g>
      )}

      {(kind === "pdf-export" || kind === "step-3-6") && (
        <g>
          {/* Document sheet with dog-ear fold */}
          <path d="M14 10 H36 L46 20 V52 H14 Z" fill="#FFFFFF" stroke="#00347D" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M36 10 V20 H46" fill="#CCE1FF" stroke="#00347D" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Header & mini chart preview */}
          <rect x="19" y="15" width="12" height="3" rx="1.5" fill="#0067C5" />
          <rect x="19" y="22" width="12" height="10" rx="1.5" fill="#E6F0FF" stroke="#99C3FF" strokeWidth="1" />
          <rect x="21" y="27" width="2.2" height="3.5" fill="#14B8A6" />
          <rect x="24.2" y="25" width="2.2" height="5.5" fill="#0067C5" />
          <rect x="27.4" y="23.5" width="2.2" height="7" fill="#00347D" />
          <rect x="34" y="23" width="8" height="2.2" rx="1.1" fill="#99C3FF" />
          <rect x="34" y="27.5" width="7" height="2.2" rx="1.1" fill="#99C3FF" />
          <rect x="19" y="36" width="14" height="2.2" rx="1.1" fill="#99C3FF" />
          <rect x="19" y="41" width="11" height="2.2" rx="1.1" fill="#99C3FF" />
          {/* PDF tag */}
          <rect x="17" y="45.5" width="13" height="5" rx="1.2" fill="#C30000" />
          <line x1="19.5" y1="48" x2="27.5" y2="48" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
          {/* Security padlock badge */}
          <rect x="34" y="35" width="18" height="16" rx="4" fill="#FFFFFF" />
          <path d="M39 38 V34.5 C39 32.3 40.8 30.5 43 30.5 C45.2 30.5 47 32.3 47 34.5 V38" stroke="#06893A" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="36" y="37" width="14" height="12" rx="2.5" fill="#06893A" />
          <circle cx="43" cy="42.2" r="1.7" fill="#FFFFFF" />
          <line x1="43" y1="43.8" x2="43" y2="46.2" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}

      {kind === "phase-1" && (
        <g>
          {/* Blueprint frame with corner brackets */}
          <rect x="11" y="11" width="42" height="42" rx="6" fill="#FFFFFF" stroke="#00347D" strokeWidth="1.8" strokeDasharray="4 3" />
          <path d="M15 19 V15 H19 M45 15 H49 V19 M49 45 V49 H45 M19 49 H15 V45" stroke="#0067C5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Precision compass rose */}
          <circle cx="32" cy="32" r="13.5" fill="#E6F0FF" stroke="#0067C5" strokeWidth="1.8" />
          <circle cx="32" cy="32" r="9.5" fill="#06893A" />
          <line x1="32" y1="18.5" x2="32" y2="21.2" stroke="#00347D" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="32" y1="42.8" x2="32" y2="45.5" stroke="#00347D" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="18.5" y1="32" x2="21.2" y2="32" stroke="#00347D" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="42.8" y1="32" x2="45.5" y2="32" stroke="#00347D" strokeWidth="1.5" strokeLinecap="round" />
          <polygon points="32,23.5 35.8,32 32,40.5 28.2,32" fill="#FFFFFF" />
          <polygon points="32,23.5 35.8,32 32,32" fill="#14B8A6" />
          <circle cx="32" cy="32" r="2" fill="#00347D" />
        </g>
      )}

      {kind === "phase-2" && (
        <g>
          {/* Clipboard form */}
          <rect x="11" y="13" width="32" height="39" rx="4" fill="#FFFFFF" stroke="#0056B4" strokeWidth="1.8" />
          <rect x="20" y="9" width="14" height="6.5" rx="2" fill="#94A3B8" />
          <circle cx="27" cy="12.2" r="1.2" fill="#99C3FF" />
          {/* Evaluated criteria rows */}
          <circle cx="17" cy="23" r="2.2" fill="#06893A" />
          <line x1="22" y1="23" x2="37" y2="23" stroke="#0067C5" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="17" cy="31" r="2.2" fill="#CBD5E1" />
          <line x1="22" y1="31" x2="34" y2="31" stroke="#99C3FF" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="17" cy="39" r="2.2" fill="#C30000" />
          <line x1="22" y1="39" x2="31" y2="39" stroke="#99C3FF" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="15" y1="46" x2="29" y2="46" stroke="#E6F0FF" strokeWidth="2.4" strokeLinecap="round" />
          {/* Hazard triangle badge */}
          <polygon points="44,26 55,48 33,48" fill="#FFD000" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
          <line x1="44" y1="33.5" x2="44" y2="40" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="44" cy="43.8" r="1.4" fill="#0F172A" />
        </g>
      )}

      {kind === "phase-3" && (
        <g>
          {/* Analytics report card */}
          <rect x="10" y="12" width="44" height="40" rx="5" fill="#FFFFFF" stroke="#00347D" strokeWidth="1.8" />
          <rect x="10" y="12" width="44" height="7" rx="4.5" fill="#E6F0FF" />
          <circle cx="15" cy="15.5" r="1.3" fill="#0067C5" />
          <circle cx="19" cy="15.5" r="1.3" fill="#14B8A6" />
          <circle cx="23" cy="15.5" r="1.3" fill="#CBD5E1" />
          {/* Chart gridlines */}
          <line x1="15" y1="26" x2="49" y2="26" stroke="#E6F0FF" strokeWidth="1" />
          <line x1="15" y1="34" x2="49" y2="34" stroke="#E6F0FF" strokeWidth="1" />
          <line x1="15" y1="42" x2="49" y2="42" stroke="#E6F0FF" strokeWidth="1" />
          {/* Bars */}
          <rect x="16" y="36" width="6" height="11" rx="1.5" fill="#14B8A6" />
          <rect x="25" y="30" width="6" height="17" rx="1.5" fill="#0067C5" />
          <rect x="34" y="33" width="6" height="14" rx="1.5" fill="#CBD5E1" />
          <rect x="43" y="24" width="6" height="23" rx="1.5" fill="#94A3B8" />
          {/* Ascending trend line with nodes */}
          <path d="M19 31 L28 25 L37 27 L46 19.5" stroke="#06893A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="19" cy="31" r="2" fill="#FFFFFF" stroke="#06893A" strokeWidth="1.5" />
          <circle cx="28" cy="25" r="2" fill="#FFFFFF" stroke="#06893A" strokeWidth="1.5" />
          <circle cx="46" cy="19.5" r="2.2" fill="#06893A" />
        </g>
      )}

      {kind === "audience-municipality" && (
        <g>
          {/* Town hall pediment with crest medallion */}
          <polygon points="32,10 53,22 11,22" fill="#94A3B8" />
          <circle cx="32" cy="17.5" r="2.6" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="1" />
          {/* Facade & 4 fluted columns */}
          <rect x="14" y="22" width="36" height="25" fill="#FFFFFF" stroke="#0056B4" strokeWidth="1.8" />
          <rect x="18" y="26" width="4.5" height="17" rx="1" fill="#0067C5" />
          <rect x="25.8" y="26" width="4.5" height="17" rx="1" fill="#0067C5" />
          <rect x="33.7" y="26" width="4.5" height="17" rx="1" fill="#0067C5" />
          <rect x="41.5" y="26" width="4.5" height="17" rx="1" fill="#0067C5" />
          {/* Column capitals */}
          <line x1="17" y1="25.5" x2="23.5" y2="25.5" stroke="#00347D" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="24.8" y1="25.5" x2="31.3" y2="25.5" stroke="#00347D" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="32.7" y1="25.5" x2="39.2" y2="25.5" stroke="#00347D" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="40.5" y1="25.5" x2="47" y2="25.5" stroke="#00347D" strokeWidth="1.6" strokeLinecap="round" />
          {/* Stepped base */}
          <rect x="11" y="47" width="42" height="3.5" rx="1.2" fill="#0067C5" />
          <rect x="9" y="50.5" width="46" height="3.5" rx="1.2" fill="#94A3B8" />
        </g>
      )}

      {kind === "audience-enterprise" && (
        <g>
          {/* Rooftop mast */}
          <line x1="21" y1="10" x2="21" y2="15" stroke="#00347D" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="21" cy="10" r="1.5" fill="#14B8A6" />
          {/* Primary tower */}
          <rect x="12" y="15" width="22" height="36" rx="2.5" fill="#94A3B8" />
          <rect x="16" y="20" width="4.5" height="4.5" rx="1" fill="#FFFFFF" />
          <rect x="23.5" y="20" width="4.5" height="4.5" rx="1" fill="#14B8A6" />
          <rect x="16" y="27.5" width="4.5" height="4.5" rx="1" fill="#99C3FF" />
          <rect x="23.5" y="27.5" width="4.5" height="4.5" rx="1" fill="#FFD000" />
          <rect x="16" y="35" width="4.5" height="4.5" rx="1" fill="#FF1A1A" />
          <rect x="23.5" y="35" width="4.5" height="4.5" rx="1" fill="#99C3FF" />
          <rect x="19" y="43" width="8" height="8" rx="1" fill="#0067C5" />
          {/* Secondary glass wing */}
          <rect x="34" y="24" width="18" height="27" rx="2.5" fill="#FFFFFF" stroke="#0056B4" strokeWidth="1.8" />
          <rect x="38" y="29" width="10" height="3.5" rx="1" fill="#0067C5" />
          <rect x="38" y="35.5" width="10" height="3.5" rx="1" fill="#99C3FF" />
          <rect x="38" y="42" width="10" height="3.5" rx="1" fill="#14B8A6" />
          {/* Ground line */}
          <line x1="9" y1="51.5" x2="55" y2="51.5" stroke="#00347D" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {kind === "audience-object" && (
        <g>
          {/* Parcel perimeter */}
          <path d="M10 49 L19 44 H45 L54 49" stroke="#99C3FF" strokeWidth="1.5" strokeDasharray="3 2" />
          {/* Building with pitched roof & solar panel */}
          <polygon points="13,33 30,19 47,33" fill="#06893A" stroke="#00347D" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="26" y="25" width="8" height="4" rx="0.8" fill="#99C3FF" fillOpacity="0.6" />
          <rect x="17" y="33" width="26" height="17" rx="1.5" fill="#FFFFFF" stroke="#00347D" strokeWidth="1.8" />
          <rect x="20.5" y="37" width="5" height="5" rx="1" fill="#99C3FF" stroke="#0067C5" strokeWidth="1" />
          <rect x="34.5" y="37" width="5" height="5" rx="1" fill="#99C3FF" stroke="#0067C5" strokeWidth="1" />
          <rect x="27" y="39" width="6" height="11" rx="1" fill="#94A3B8" />
          {/* Floating geo-pin badge */}
          <circle cx="46" cy="20" r="9.5" fill="#FFFFFF" />
          <circle cx="46" cy="20" r="8" fill="#14B8A6" />
          <circle cx="46" cy="20" r="3.2" fill="#FFFFFF" />
          <circle cx="46" cy="20" r="1.4" fill="#00347D" />
        </g>
      )}

      {kind === "step-1-1" && (
        <g>
          <rect x="11" y="12" width="42" height="40" rx="5" fill="#FFFFFF" stroke="#0056B4" strokeWidth="1.8" />
          <rect x="11" y="12" width="42" height="7" rx="4.5" fill="#E6F0FF" />
          <circle cx="16" cy="15.5" r="1.3" fill="#00347D" />
          <circle cx="20" cy="15.5" r="1.3" fill="#0067C5" />
          {/* Calibrated slider 1 */}
          <line x1="17" y1="26" x2="47" y2="26" stroke="#CCE1FF" strokeWidth="3" strokeLinecap="round" />
          <line x1="17" y1="26" x2="27" y2="26" stroke="#00347D" strokeWidth="3" strokeLinecap="round" />
          <circle cx="27" cy="26" r="4.2" fill="#00347D" stroke="#FFFFFF" strokeWidth="1.6" />
          {/* Calibrated slider 2 */}
          <line x1="17" y1="35.5" x2="47" y2="35.5" stroke="#CCE1FF" strokeWidth="3" strokeLinecap="round" />
          <line x1="17" y1="35.5" x2="39" y2="35.5" stroke="#0067C5" strokeWidth="3" strokeLinecap="round" />
          <circle cx="39" cy="35.5" r="4.2" fill="#0067C5" stroke="#FFFFFF" strokeWidth="1.6" />
          {/* Calibrated slider 3 */}
          <line x1="17" y1="45" x2="47" y2="45" stroke="#CCE1FF" strokeWidth="3" strokeLinecap="round" />
          <line x1="17" y1="45" x2="31" y2="45" stroke="#14B8A6" strokeWidth="3" strokeLinecap="round" />
          <circle cx="31" cy="45" r="4.2" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="1.6" />
        </g>
      )}

      {kind === "step-1-2" && (
        <g>
          {/* Open atlas / knowledge handbook */}
          <path d="M10 17 C18 14.5 26 15 32 18.5 C38 15 46 14.5 54 17 V47 C46 44.5 38 45 32 48.5 C26 45 18 44.5 10 47 Z" fill="#FFFFFF" stroke="#0056B4" strokeWidth="1.8" strokeLinejoin="round" />
          <line x1="32" y1="18.5" x2="32" y2="48.5" stroke="#00347D" strokeWidth="1.8" />
          {/* Left page: mountain & fjord landscape */}
          <polygon points="14,39 20.5,27 26.5,39" fill="#14B8A6" />
          <polygon points="21,39 25.5,31 29.5,39" fill="#0067C5" />
          <circle cx="17.5" cy="23.5" r="2.2" fill="#CBD5E1" />
          <path d="M14 42 C18 40.5 23 43 29 41.5" stroke="#99C3FF" strokeWidth="1.8" strokeLinecap="round" />
          {/* Right page: structured knowledge lines & bookmark */}
          <path d="M44 15.5 V24 L46.5 22 L49 24 V16" fill="#06893A" />
          <line x1="36" y1="27" x2="49" y2="27" stroke="#0067C5" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="36" y1="33" x2="49" y2="33" stroke="#99C3FF" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="36" y1="39" x2="46" y2="39" stroke="#99C3FF" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {kind === "step-1-3" && (
        <g>
          {/* Infrastructure shield */}
          <path d="M32 10 L49 16 V31.5 C49 41.8 41.8 49.2 32 53 C22.2 49.2 15 41.8 15 31.5 V16 Z" fill="#FFFFFF" stroke="#00347D" strokeWidth="2" />
          <path d="M32 14 L45 18.6 V31 C45 38.8 39.5 44.8 32 48 C24.5 44.8 19 38.8 19 31 V18.6 Z" fill="#E6F0FF" />
          {/* Power lightning bolt */}
          <polygon points="34,18 24.5,32.5 31.5,32.5 29,44.5 39.5,29 32.5,29" fill="#06893A" />
          {/* Signal arc accents */}
          <path d="M41.5 22.5 C43.2 24.2 43.2 27 41.5 28.7" stroke="#14B8A6" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M22.5 35 C20.8 36.7 20.8 39.5 22.5 41.2" stroke="#CBD5E1" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}

      {kind === "step-1-4" && (
        <g>
          {/* Collaboration network arc */}
          <path d="M16 26 C21 15 43 15 48 26" stroke="#99C3FF" strokeWidth="1.5" strokeDasharray="3 2.5" />
          {/* Flanking actors */}
          <circle cx="16.5" cy="28" r="5" fill="#14B8A6" />
          <path d="M9.5 46 C9.5 40.5 12.5 37 16.5 37 C20.5 37 23.5 40.5 23.5 46" fill="#14B8A6" fillOpacity="0.85" />
          <circle cx="47.5" cy="28" r="5" fill="#14B8A6" />
          <path d="M40.5 46 C40.5 40.5 43.5 37 47.5 37 C51.5 37 54.5 40.5 54.5 46" fill="#14B8A6" fillOpacity="0.85" />
          {/* Central lead coordinator */}
          <circle cx="32" cy="23.5" r="7" fill="#94A3B8" stroke="#FFFFFF" strokeWidth="1.8" />
          <path d="M20 48 C20 39.8 25.2 35 32 35 C38.8 35 44 39.8 44 48 Z" fill="#06893A" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Base divider */}
          <line x1="12" y1="50" x2="52" y2="50" stroke="#00347D" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {kind === "step-2-1" && (
        <g>
          {/* Radiating alert arcs */}
          <path d="M15 24 C12.5 27.5 12.5 32.5 15 36" stroke="#CBD5E1" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M49 24 C51.5 27.5 51.5 32.5 49 36" stroke="#CBD5E1" strokeWidth="1.6" strokeLinecap="round" />
          {/* Double-bevel hazard triangle */}
          <polygon points="32,12 52,48 12,48" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="32,17.5 46.8,44.5 17.2,44.5" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1" strokeLinejoin="round" />
          <line x1="32" y1="24.5" x2="32" y2="35.5" stroke="#64748B" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="32" cy="40.8" r="2.2" fill="#64748B" />
          {/* Severity spectrum bar */}
          <rect x="16" y="51.5" width="10" height="3" rx="1.5" fill="#06893A" />
          <rect x="27" y="51.5" width="10" height="3" rx="1.5" fill="#CBD5E1" />
          <rect x="38" y="51.5" width="10" height="3" rx="1.5" fill="#C30000" />
        </g>
      )}

      {kind === "step-2-2" && (
        <g>
          {/* Digital form clipboard */}
          <rect x="14" y="13" width="34" height="40" rx="4.5" fill="#FFFFFF" stroke="#00347D" strokeWidth="1.8" />
          <rect x="23" y="9" width="16" height="7" rx="2.2" fill="#06893A" />
          <circle cx="31" cy="12.5" r="1.3" fill="#FFFFFF" />
          {/* 7-step mini progress dots */}
          <circle cx="20" cy="21" r="1.5" fill="#06893A" />
          <circle cx="24.5" cy="21" r="1.5" fill="#06893A" />
          <circle cx="29" cy="21" r="1.5" fill="#0067C5" />
          <circle cx="33.5" cy="21" r="1.5" fill="#CCE1FF" />
          <circle cx="38" cy="21" r="1.5" fill="#CCE1FF" />
          <circle cx="42.5" cy="21" r="1.5" fill="#CCE1FF" />
          {/* Structured fields */}
          <rect x="19" y="26" width="24" height="4" rx="1.5" fill="#0067C5" />
          <rect x="19" y="33" width="16" height="4" rx="1.5" fill="#14B8A6" />
          <rect x="37" y="33" width="6" height="4" rx="1.5" fill="#E6F7EB" stroke="#06893A" strokeWidth="1" />
          <rect x="19" y="40" width="20" height="4" rx="1.5" fill="#CBD5E1" />
          <rect x="19" y="47" width="12" height="2.5" rx="1.2" fill="#99C3FF" />
          {/* Stylus pen accent */}
          <path d="M44 43 L52 35 L55 38 L47 46 L43 47 Z" fill="#00347D" stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
        </g>
      )}

      {kind === "step-3-1" && (
        <g>
          {/* Dashboard viewport */}
          <rect x="10" y="12" width="44" height="40" rx="5" fill="#FFFFFF" stroke="#0056B4" strokeWidth="1.8" />
          <rect x="10" y="12" width="44" height="6.5" rx="4.5" fill="#94A3B8" />
          <circle cx="15" cy="15.2" r="1.2" fill="#14B8A6" />
          <circle cx="19" cy="15.2" r="1.2" fill="#CBD5E1" />
          <circle cx="23" cy="15.2" r="1.2" fill="#99C3FF" />
          {/* Two KPI summary tiles */}
          <rect x="14" y="21.5" width="16" height="9.5" rx="2" fill="#E6F0FF" stroke="#0067C5" strokeWidth="1.2" />
          <path d="M16.5 28 L20 25 L23 26.8 L27.5 23.8" stroke="#0067C5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="34" y="21.5" width="16" height="9.5" rx="2" fill="#E6F7EB" stroke="#06893A" strokeWidth="1.2" />
          <path d="M38.5 26.2 L40.8 28.5 L45.5 24" stroke="#06893A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Bottom bar chart */}
          <line x1="14" y1="47.5" x2="50" y2="47.5" stroke="#CCE1FF" strokeWidth="1.2" />
          <rect x="16" y="39" width="5.5" height="8.5" rx="1.2" fill="#14B8A6" />
          <rect x="24.5" y="35" width="5.5" height="12.5" rx="1.2" fill="#0067C5" />
          <rect x="33" y="37" width="5.5" height="10.5" rx="1.2" fill="#CBD5E1" />
          <rect x="41.5" y="33.5" width="5.5" height="14" rx="1.2" fill="#94A3B8" />
        </g>
      )}

      {kind === "step-3-3" && (
        <g>
          {/* Axis lines */}
          <path d="M12 11 V51 H52" stroke="#00347D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          {/* 4x4 heat-mapped matrix cells */}
          <rect x="15" y="13" width="8" height="8" rx="1.5" fill="#CBD5E1" />
          <rect x="24.5" y="13" width="8" height="8" rx="1.5" fill="#EF4444" />
          <rect x="34" y="13" width="8" height="8" rx="1.5" fill="#C30000" />
          <rect x="43.5" y="13" width="8" height="8" rx="1.5" fill="#990000" />

          <rect x="15" y="22.5" width="8" height="8" rx="1.5" fill="#84CC16" />
          <rect x="24.5" y="22.5" width="8" height="8" rx="1.5" fill="#CBD5E1" />
          <rect x="34" y="22.5" width="8" height="8" rx="1.5" fill="#EF4444" />
          <rect x="43.5" y="22.5" width="8" height="8" rx="1.5" fill="#C30000" />

          <rect x="15" y="32" width="8" height="8" rx="1.5" fill="#06893A" />
          <rect x="24.5" y="32" width="8" height="8" rx="1.5" fill="#84CC16" />
          <rect x="34" y="32" width="8" height="8" rx="1.5" fill="#CBD5E1" />
          <rect x="43.5" y="32" width="8" height="8" rx="1.5" fill="#EF4444" />

          <rect x="15" y="41.5" width="8" height="8" rx="1.5" fill="#06893A" />
          <rect x="24.5" y="41.5" width="8" height="8" rx="1.5" fill="#06893A" />
          <rect x="34" y="41.5" width="8" height="8" rx="1.5" fill="#84CC16" />
          <rect x="43.5" y="41.5" width="8" height="8" rx="1.5" fill="#CBD5E1" />

          {/* Plotted events with crisp halo rings */}
          <circle cx="38" cy="17" r="3.2" fill="#FFFFFF" stroke="#00347D" strokeWidth="1.4" />
          <circle cx="47.5" cy="26.5" r="3.2" fill="#FFFFFF" stroke="#00347D" strokeWidth="1.4" />
          <circle cx="28.5" cy="36" r="3.2" fill="#FFFFFF" stroke="#00347D" strokeWidth="1.4" />
        </g>
      )}

      {kind === "step-3-4" && (
        <g>
          {/* Outer dependency orbit */}
          <circle cx="32" cy="32" r="19" stroke="#99C3FF" strokeWidth="1.2" strokeDasharray="3 3" />
          {/* Interconnecting dependency edges */}
          <line x1="18" y1="20" x2="46" y2="20" stroke="#0067C5" strokeWidth="2" />
          <line x1="18" y1="20" x2="32" y2="44" stroke="#0067C5" strokeWidth="2" />
          <line x1="46" y1="20" x2="32" y2="44" stroke="#0067C5" strokeWidth="2" />
          <line x1="18" y1="20" x2="15" y2="40" stroke="#99C3FF" strokeWidth="1.6" />
          <line x1="46" y1="20" x2="49" y2="40" stroke="#99C3FF" strokeWidth="1.6" />
          {/* Secondary nodes */}
          <circle cx="15" cy="40" r="3.8" fill="#FFFFFF" stroke="#0067C5" strokeWidth="1.6" />
          <circle cx="49" cy="40" r="3.8" fill="#FFFFFF" stroke="#0067C5" strokeWidth="1.6" />
          {/* Primary infrastructure nodes */}
          <circle cx="18" cy="20" r="6.5" fill="#94A3B8" stroke="#FFFFFF" strokeWidth="1.6" />
          <circle cx="18" cy="20" r="2.2" fill="#99C3FF" />
          <circle cx="46" cy="20" r="6.5" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="1.6" />
          <circle cx="46" cy="20" r="2.2" fill="#FFFFFF" />
          {/* Cascade impact node */}
          <circle cx="32" cy="44" r="9.2" fill="#CBD5E1" fillOpacity="0.22" />
          <circle cx="32" cy="44" r="6.8" fill="#CBD5E1" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="32" cy="44" r="2.4" fill="#FFFFFF" />
        </g>
      )}

      {kind === "step-3-5" && (
        <g>
          {/* Action plan board */}
          <rect x="11" y="12" width="42" height="40" rx="5" fill="#FFFFFF" stroke="#00347D" strokeWidth="1.8" />
          <rect x="11" y="12" width="42" height="7" rx="4.5" fill="#E6F0FF" />
          <line x1="16" y1="15.5" x2="31" y2="15.5" stroke="#00347D" strokeWidth="2" strokeLinecap="round" />
          {/* Row 1: completed */}
          <rect x="16" y="23" width="7.5" height="7.5" rx="2" fill="#E6F7EB" stroke="#06893A" strokeWidth="1.4" />
          <path d="M18 26.8 L19.4 28.3 L22 25.3" stroke="#06893A" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="27" y1="25.5" x2="43" y2="25.5" stroke="#0067C5" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="27" y1="29" x2="38" y2="29" stroke="#CCE1FF" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="46.5" cy="26.8" r="2.2" fill="#06893A" />
          {/* Row 2: in progress */}
          <rect x="16" y="33.5" width="7.5" height="7.5" rx="2" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.4" />
          <circle cx="19.8" cy="37.2" r="1.6" fill="#94A3B8" />
          <line x1="27" y1="36" x2="42" y2="36" stroke="#0067C5" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="27" y1="39.5" x2="36" y2="39.5" stroke="#CCE1FF" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="46.5" cy="37.2" r="2.2" fill="#CBD5E1" />
          {/* Row 3: planned */}
          <rect x="16" y="43.5" width="7.5" height="5.5" rx="1.8" fill="#E6F0FF" stroke="#0067C5" strokeWidth="1.2" />
          <line x1="27" y1="46.2" x2="40" y2="46.2" stroke="#99C3FF" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="46.5" cy="46.2" r="2.2" fill="#99C3FF" />
        </g>
      )}

      {kind === "event-selection" && (
        <g>
          {/* Curated list of selected unwanted events */}
          <rect x="10" y="11" width="38" height="42" rx="5" fill="#FFFFFF" stroke="#00347D" strokeWidth="1.8" />
          <rect x="10" y="11" width="38" height="7" rx="4.5" fill="#94A3B8" />
          <circle cx="15" cy="14.5" r="1.2" fill="#14B8A6" />
          <circle cx="19" cy="14.5" r="1.2" fill="#CBD5E1" />
          <circle cx="23" cy="14.5" r="1.2" fill="#EF4444" />
          {/* Event row 1 */}
          <rect x="14" y="21.5" width="30" height="8" rx="2" fill="#E6F0FF" stroke="#99C3FF" strokeWidth="1" />
          <polygon points="18.5,23.2 21.5,27.8 15.5,27.8" fill="#EF4444" />
          <line x1="24" y1="25.5" x2="36" y2="25.5" stroke="#00347D" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="40.5" cy="25.5" r="1.8" fill="#06893A" />
          {/* Event row 2 */}
          <rect x="14" y="32" width="30" height="8" rx="2" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1" />
          <polygon points="18.5,33.7 21.5,38.3 15.5,38.3" fill="#CBD5E1" />
          <line x1="24" y1="36" x2="34" y2="36" stroke="#0067C5" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="40.5" cy="36" r="1.8" fill="#06893A" />
          {/* Event row 3 */}
          <rect x="14" y="42.5" width="22" height="7" rx="2" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1" />
          <line x1="17" y1="46" x2="31" y2="46" stroke="#99C3FF" strokeWidth="2" strokeLinecap="round" />
          {/* Selection verified badge */}
          <circle cx="46" cy="44" r="10.5" fill="#FFFFFF" />
          <circle cx="46" cy="44" r="8.8" fill="#06893A" />
          <path d="M42 44 L44.7 46.8 L50.2 41.2" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {kind === "custom-event" && (
        <g>
          {/* Custom scenario blueprint card */}
          <rect x="10" y="11" width="37" height="42" rx="5" fill="#FFFFFF" stroke="#0056B4" strokeWidth="1.8" />
          <rect x="10" y="11" width="37" height="7" rx="4.5" fill="#E6F0FF" />
          <line x1="15" y1="14.5" x2="29" y2="14.5" stroke="#0067C5" strokeWidth="2" strokeLinecap="round" />
          {/* Hazard emblem inside custom card */}
          <polygon points="24,22 33,37 15,37" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.8" strokeLinejoin="round" />
          <line x1="24" y1="27" x2="24" y2="31.8" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
          <circle cx="24" cy="34.5" r="1.1" fill="#64748B" />
          {/* Editable text lines */}
          <line x1="36" y1="25" x2="43" y2="25" stroke="#0067C5" strokeWidth="2" strokeLinecap="round" />
          <line x1="36" y1="30" x2="42" y2="30" stroke="#99C3FF" strokeWidth="2" strokeLinecap="round" />
          <line x1="36" y1="35" x2="41" y2="35" stroke="#99C3FF" strokeWidth="2" strokeLinecap="round" />
          <rect x="15" y="42" width="22" height="5.5" rx="1.5" fill="#E6F0FF" stroke="#99C3FF" strokeWidth="1" />
          {/* Plus & drafting badge */}
          <circle cx="46" cy="44" r="10.5" fill="#FFFFFF" />
          <circle cx="46" cy="44" r="8.8" fill="#06893A" />
          <line x1="46" y1="39.5" x2="46" y2="48.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="41.5" y1="44" x2="50.5" y2="44" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}

      {kind === "security-law" && (
        <g>
          {/* National security shield + law paragraph & compliance checklist (flat solid colors) */}
          <path
            d="M27 10 L44 16 V30 C44 40.5 36.8 48 27 52 C17.2 48 10 40.5 10 30 V16 Z"
            fill="#00347D"
          />
          <path
            d="M27 14.5 L40 19.2 V29.8 C40 37.8 34.4 43.8 27 47 C19.6 43.8 14 37.8 14 29.8 V19.2 Z"
            fill="#FFFFFF"
          />
          {/* Law balance / compliance bars inside shield */}
          <rect x="19" y="22" width="16" height="3" rx="1.5" fill="#06893A" />
          <rect x="19" y="28" width="13" height="3" rx="1.5" fill="#CBD5E1" />
          <rect x="19" y="34" width="10" height="3" rx="1.5" fill="#EF4444" />
          {/* Verified checklist badge bottom-right */}
          <circle cx="46" cy="44" r="11" fill="#FFFFFF" />
          <circle cx="46" cy="44" r="9.2" fill="#06893A" />
          <path
            d="M41.8 44 L44.6 46.8 L50.4 41"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
}
