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
  | "step-3-6";

export function BoxIllustrationSvg({
  kind,
  className = "h-12 w-12 shrink-0 sm:h-14 sm:w-14",
}: {
  kind: BoxIllustrationKind;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden="true"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Crisp soft container plate */}
      <rect
        x="2"
        y="2"
        width="52"
        height="52"
        rx="12"
        fill="var(--ax-blue-soft)"
        stroke="var(--ax-blue-border)"
        strokeWidth="1.5"
      />

      {kind === "import-org" && (
        <g>
          <rect x="11" y="18" width="22" height="26" rx="3" fill="#FFFFFF" stroke="#0067C5" strokeWidth="2" />
          <rect x="16" y="23" width="4" height="4" rx="1" fill="#0067C5" />
          <rect x="24" y="23" width="4" height="4" rx="1" fill="#0067C5" />
          <rect x="16" y="30" width="4" height="4" rx="1" fill="#0067C5" />
          <rect x="24" y="30" width="4" height="4" rx="1" fill="#14B8A6" />
          <rect x="19" y="37" width="6" height="7" rx="1" fill="#00347D" />
          <circle cx="38" cy="20" r="9" fill="#0067C5" />
          <path d="M38 15 V24 M34.5 21 L38 24.5 L41.5 21" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {kind === "import-object" && (
        <g>
          <path d="M10 38 L20 33 L36 37 L46 32 V44 L36 47 L20 43 L10 46 Z" fill="#FFFFFF" stroke="#0067C5" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M28 11 C21.5 11 17 15.8 17 21.8 C17 29.4 28 39 28 39 C28 39 39 29.4 39 21.8 C39 15.8 34.5 11 28 11 Z" fill="#0067C5" />
          <circle cx="28" cy="21.5" r="4.5" fill="#FFFFFF" />
          <circle cx="28" cy="21.5" r="2" fill="#14B8A6" />
        </g>
      )}

      {kind === "start-analysis" && (
        <g>
          <rect x="13" y="11" width="24" height="32" rx="4" fill="#FFFFFF" stroke="#0067C5" strokeWidth="2" />
          <line x1="18" y1="19" x2="32" y2="19" stroke="#99C3FF" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="18" y1="25" x2="29" y2="25" stroke="#99C3FF" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="18" y1="31" x2="25" y2="31" stroke="#99C3FF" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="37" cy="36" r="10" fill="#06893A" />
          <polygon points="34.5,31.5 42.5,36 34.5,40.5" fill="#FFFFFF" />
        </g>
      )}

      {kind === "registry-data" && (
        <g>
          <ellipse cx="25" cy="17" rx="13" ry="5" fill="#0067C5" />
          <path d="M12 17 V27 C12 29.8 17.8 32 25 32 C32.2 32 38 29.8 38 27 V17" fill="#FFFFFF" stroke="#0067C5" strokeWidth="2" />
          <path d="M12 27 V37 C12 39.8 17.8 42 25 42 C32.2 42 38 39.8 38 37 V27" fill="#FFFFFF" stroke="#0067C5" strokeWidth="2" />
          <circle cx="40" cy="36" r="8" fill="#14B8A6" />
          <path d="M36.5 36 L39 38.5 L44 33.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {kind === "dsb-method" && (
        <g>
          <path d="M28 10 L43 15.5 V28 C43 37 36.5 43.2 28 46.5 C19.5 43.2 13 37 13 28 V15.5 Z" fill="#00347D" />
          <path d="M28 14 L39.5 18.2 V27.8 C39.5 34.6 34.5 39.6 28 42.3 C21.5 39.6 16.5 34.6 16.5 27.8 V18.2 Z" fill="#FFFFFF" />
          <path d="M22 28 L26.2 32.2 L34.5 23.5" stroke="#06893A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {(kind === "bowtie-matrix" || kind === "step-3-2") && (
        <g>
          <polygon points="10,16 27,28 10,40" fill="#00347D" fillOpacity="0.85" />
          <polygon points="46,16 29,28 46,40" fill="#0067C5" fillOpacity="0.85" />
          <rect x="19" y="19" width="3.5" height="18" rx="1.5" fill="#14B8A6" />
          <rect x="33.5" y="19" width="3.5" height="18" rx="1.5" fill="#F59E0B" />
          <circle cx="28" cy="28" r="7" fill="#C30000" stroke="#FFFFFF" strokeWidth="2" />
        </g>
      )}

      {(kind === "pdf-export" || kind === "step-3-6") && (
        <g>
          <path d="M15 11 H32 L41 20 V45 H15 Z" fill="#FFFFFF" stroke="#00347D" strokeWidth="2" strokeLinejoin="round" />
          <path d="M32 11 V20 H41" fill="#CCE1FF" stroke="#00347D" strokeWidth="2" strokeLinejoin="round" />
          <rect x="20" y="25" width="16" height="3" rx="1.5" fill="#0067C5" />
          <rect x="20" y="31" width="12" height="3" rx="1.5" fill="#99C3FF" />
          <rect x="20" y="37" width="14" height="3" rx="1.5" fill="#99C3FF" />
          <rect x="31" y="32" width="13" height="11" rx="2.5" fill="#06893A" />
          <path d="M34.5 32 V29.5 C34.5 27.8 35.8 26.5 37.5 26.5 C39.2 26.5 40.5 27.8 40.5 29.5 V32" stroke="#06893A" strokeWidth="2" />
          <circle cx="37.5" cy="37.5" r="1.8" fill="#FFFFFF" />
        </g>
      )}

      {kind === "phase-1" && (
        <g>
          <rect x="11" y="11" width="34" height="34" rx="6" fill="#FFFFFF" stroke="#00347D" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx="28" cy="28" r="10" fill="#0067C5" />
          <polygon points="28,21 31.5,28 28,35 24.5,28" fill="#FFFFFF" />
          <circle cx="28" cy="28" r="2" fill="#14B8A6" />
        </g>
      )}

      {kind === "phase-2" && (
        <g>
          <rect x="12" y="13" width="26" height="32" rx="4" fill="#FFFFFF" stroke="#0067C5" strokeWidth="2" />
          <line x1="17" y1="22" x2="33" y2="22" stroke="#0067C5" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="17" y1="29" x2="30" y2="29" stroke="#99C3FF" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="17" y1="36" x2="26" y2="36" stroke="#99C3FF" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="38,24 47,42 29,42" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
          <line x1="38" y1="30" x2="38" y2="35.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <circle cx="38" cy="38.5" r="1.2" fill="#FFFFFF" />
        </g>
      )}

      {kind === "phase-3" && (
        <g>
          <rect x="11" y="12" width="34" height="32" rx="5" fill="#FFFFFF" stroke="#00347D" strokeWidth="2" />
          <rect x="17" y="29" width="5" height="10" rx="1.5" fill="#14B8A6" />
          <rect x="25.5" y="23" width="5" height="16" rx="1.5" fill="#0067C5" />
          <rect x="34" y="18" width="5" height="21" rx="1.5" fill="#00347D" />
          <path d="M17 24 L27 18 L36 14" stroke="#06893A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {kind === "audience-municipality" && (
        <g>
          <polygon points="28,11 45,21 11,21" fill="#00347D" />
          <rect x="13" y="21" width="30" height="21" fill="#FFFFFF" stroke="#0067C5" strokeWidth="2" />
          <rect x="18" y="25" width="4" height="13" rx="1" fill="#0067C5" />
          <rect x="26" y="25" width="4" height="13" rx="1" fill="#0067C5" />
          <rect x="34" y="25" width="4" height="13" rx="1" fill="#0067C5" />
          <rect x="10" y="42" width="36" height="4" rx="1.5" fill="#00347D" />
        </g>
      )}

      {kind === "audience-enterprise" && (
        <g>
          <rect x="12" y="15" width="18" height="29" rx="2.5" fill="#00347D" />
          <rect x="30" y="23" width="14" height="21" rx="2.5" fill="#FFFFFF" stroke="#0067C5" strokeWidth="2" />
          <rect x="16" y="20" width="4" height="4" rx="1" fill="#FFFFFF" />
          <rect x="22" y="20" width="4" height="4" rx="1" fill="#14B8A6" />
          <rect x="16" y="27" width="4" height="4" rx="1" fill="#FFFFFF" />
          <rect x="22" y="27" width="4" height="4" rx="1" fill="#FFFFFF" />
          <rect x="34" y="28" width="6" height="4" rx="1" fill="#0067C5" />
          <rect x="34" y="35" width="6" height="4" rx="1" fill="#0067C5" />
        </g>
      )}

      {kind === "audience-object" && (
        <g>
          <polygon points="14,29 28,18 42,29" fill="#0067C5" />
          <rect x="17" y="29" width="22" height="15" rx="1.5" fill="#FFFFFF" stroke="#00347D" strokeWidth="2" />
          <rect x="25" y="34" width="6" height="10" rx="1" fill="#00347D" />
          <circle cx="40" cy="18" r="7" fill="#14B8A6" />
          <circle cx="40" cy="18" r="2.5" fill="#FFFFFF" />
        </g>
      )}

      {kind === "step-1-1" && (
        <g>
          <rect x="12" y="13" width="32" height="30" rx="5" fill="#FFFFFF" stroke="#0067C5" strokeWidth="2" />
          <line x1="18" y1="22" x2="38" y2="22" stroke="#99C3FF" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="24" cy="22" r="3.5" fill="#00347D" />
          <line x1="18" y1="30" x2="38" y2="30" stroke="#99C3FF" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="33" cy="30" r="3.5" fill="#0067C5" />
          <line x1="18" y1="38" x2="38" y2="38" stroke="#99C3FF" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="26" cy="38" r="3.5" fill="#14B8A6" />
        </g>
      )}

      {kind === "step-1-2" && (
        <g>
          <path d="M12 16 C18 14 24 14 28 17 C32 14 38 14 44 16 V41 C38 39 32 39 28 42 C24 39 18 39 12 41 Z" fill="#FFFFFF" stroke="#0067C5" strokeWidth="2" strokeLinejoin="round" />
          <line x1="28" y1="17" x2="28" y2="42" stroke="#00347D" strokeWidth="2" />
          <path d="M16 32 L21 25 L25 32 Z" fill="#14B8A6" />
          <line x1="32" y1="23" x2="40" y2="23" stroke="#99C3FF" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="32" y1="29" x2="40" y2="29" stroke="#99C3FF" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="32" y1="35" x2="38" y2="35" stroke="#99C3FF" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {kind === "step-1-3" && (
        <g>
          <path d="M28 11 L42 16 V28 C42 36.2 36 42.2 28 45 C20 42.2 14 36.2 14 28 V16 Z" fill="#FFFFFF" stroke="#00347D" strokeWidth="2" />
          <polygon points="29,18 22,29 28,29 26,38 34,26 28,26" fill="#0067C5" />
        </g>
      )}

      {kind === "step-1-4" && (
        <g>
          <circle cx="28" cy="21" r="6" fill="#00347D" />
          <path d="M18 40 C18 33.5 22.5 30 28 30 C33.5 30 38 33.5 38 40" fill="#0067C5" />
          <circle cx="15" cy="25" r="4.2" fill="#14B8A6" />
          <circle cx="41" cy="25" r="4.2" fill="#14B8A6" />
          <path d="M10 39 C10 35 12.5 33 16 33" stroke="#14B8A6" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M46 39 C46 35 43.5 33 40 33" stroke="#14B8A6" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {kind === "step-2-1" && (
        <g>
          <polygon points="28,12 45,42 11,42" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="28" y1="22" x2="28" y2="32" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
          <circle cx="28" cy="37" r="2" fill="#92400E" />
        </g>
      )}

      {kind === "step-2-2" && (
        <g>
          <rect x="14" y="13" width="28" height="33" rx="4" fill="#FFFFFF" stroke="#00347D" strokeWidth="2" />
          <rect x="22" y="9" width="12" height="7" rx="2" fill="#0067C5" />
          <rect x="19" y="22" width="18" height="3.5" rx="1.5" fill="#0067C5" />
          <rect x="19" y="29" width="13" height="3.5" rx="1.5" fill="#14B8A6" />
          <rect x="19" y="36" width="16" height="3.5" rx="1.5" fill="#F59E0B" />
        </g>
      )}

      {kind === "step-3-1" && (
        <g>
          <rect x="11" y="12" width="34" height="32" rx="4" fill="#FFFFFF" stroke="#0067C5" strokeWidth="2" />
          <rect x="15" y="16" width="11" height="8" rx="2" fill="#E6F0FF" stroke="#0067C5" strokeWidth="1.5" />
          <rect x="30" y="16" width="11" height="8" rx="2" fill="#E6F7EB" stroke="#06893A" strokeWidth="1.5" />
          <rect x="16" y="32" width="4" height="8" rx="1" fill="#14B8A6" />
          <rect x="23" y="28" width="4" height="12" rx="1" fill="#0067C5" />
          <rect x="30" y="30" width="4" height="10" rx="1" fill="#F59E0B" />
          <rect x="37" y="26" width="4" height="14" rx="1" fill="#00347D" />
        </g>
      )}

      {kind === "step-3-3" && (
        <g>
          <rect x="12" y="12" width="10" height="10" rx="2" fill="#F59E0B" />
          <rect x="23" y="12" width="10" height="10" rx="2" fill="#EF4444" />
          <rect x="34" y="12" width="10" height="10" rx="2" fill="#C30000" />
          <rect x="12" y="23" width="10" height="10" rx="2" fill="#06893A" />
          <rect x="23" y="23" width="10" height="10" rx="2" fill="#F59E0B" />
          <rect x="34" y="23" width="10" height="10" rx="2" fill="#EF4444" />
          <rect x="12" y="34" width="10" height="10" rx="2" fill="#06893A" />
          <rect x="23" y="34" width="10" height="10" rx="2" fill="#06893A" />
          <rect x="34" y="34" width="10" height="10" rx="2" fill="#F59E0B" />
          <circle cx="28" cy="17" r="3" fill="#FFFFFF" />
          <circle cx="39" cy="28" r="3" fill="#FFFFFF" />
        </g>
      )}

      {kind === "step-3-4" && (
        <g>
          <line x1="17" y1="18" x2="39" y2="18" stroke="#0067C5" strokeWidth="2" />
          <line x1="17" y1="18" x2="28" y2="38" stroke="#0067C5" strokeWidth="2" />
          <line x1="39" y1="18" x2="28" y2="38" stroke="#0067C5" strokeWidth="2" />
          <circle cx="17" cy="18" r="5.5" fill="#00347D" />
          <circle cx="39" cy="18" r="5.5" fill="#14B8A6" />
          <circle cx="28" cy="38" r="6" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />
        </g>
      )}

      {kind === "step-3-5" && (
        <g>
          <rect x="12" y="12" width="32" height="32" rx="5" fill="#FFFFFF" stroke="#00347D" strokeWidth="2" />
          <path d="M17 21 L20 24 L25 18.5" stroke="#06893A" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="29" y1="21.5" x2="39" y2="21.5" stroke="#0067C5" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M17 31 L20 34 L25 28.5" stroke="#06893A" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="29" y1="31.5" x2="39" y2="31.5" stroke="#99C3FF" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
