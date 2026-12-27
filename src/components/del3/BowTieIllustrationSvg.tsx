"use client";

import React, { useId } from "react";
import { RosEvent } from "@/types/ros";

export type BowTieHazardTheme =
  | "flood"
  | "landslide"
  | "fire"
  | "cyber"
  | "power"
  | "health"
  | "transport"
  | "security"
  | "general";

export function detectBowTieHazardTheme(event: Pick<RosEvent, "name" | "category">): BowTieHazardTheme {
  const hay = `${event.category} ${event.name}`.toLocaleLowerCase("nb-NO");
  if (/flom|overvann|stormflo|ekstremvær|uvær|orkan|storm|nedbør|klima/.test(hay)) return "flood";
  if (/skred|ras|kvikkleire|jordskred|snøskred|steinras/.test(hay)) return "landslide";
  if (/brann|eksplosjon|skogbrann|røyk/.test(hay)) return "fire";
  if (/cyber|ikt|data|digital|hack|løsepenge|spionasje|desinformasjon/.test(hay)) return "cyber";
  if (/strøm|kraft|ekom|vannforsyning|forsyning|infrastruktur|mobilnett|fiber/.test(hay)) return "power";
  if (/smitte|pandemi|epidemi|sykdom|helse|legionella|forurensning|kjemikal/.test(hay)) return "health";
  if (/trafikk|vei|tunnel|tog|jernbane|skip|maritim|luftfart|transport|ulykke/.test(hay)) return "transport";
  if (/kriminalitet|sabotasje|terror|vold|trussel|sikkerhetspolit|drone|tilsiktet/.test(hay)) return "security";
  return "general";
}

export function BowTieEventIllustrationSvg({
  event,
  className = "h-14 w-14 shrink-0",
}: {
  event: Pick<RosEvent, "name" | "category">;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const theme = detectBowTieHazardTheme(event);
  const bgId = `bt-bg-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id={bgId} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#1E3A5F" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0.95" />
        </radialGradient>
      </defs>

      <circle cx="32" cy="32" r="30" fill={`url(#${bgId})`} stroke="#99C3FF" strokeOpacity="0.45" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="26.5" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="0.9" strokeDasharray="3 3" />

      {theme === "flood" && (
        <g>
          {/* Storm cloud & rain streaks */}
          <path d="M18 26 C18 22.5 20.8 20 24.2 20 C25.6 17.5 28.4 16 31.6 16 C36 16 39.6 19.2 40 23.2 C43 23.5 45.5 25.8 45.5 28.8 C45.5 31.8 43 34 39.8 34 H21.5 C19.5 34 18 32.3 18 30.2 Z" fill="#99C3FF" fillOpacity="0.9" />
          <line x1="24" y1="36" x2="22" y2="41" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
          <line x1="31" y1="36" x2="29" y2="42" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
          <line x1="38" y1="36" x2="36" y2="41" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
          {/* Flood waves */}
          <path d="M12 45 C16 42 20 42 24 45 C28 48 32 48 36 45 C40 42 44 42 48 45 C50 46.5 51.5 46.5 53 45.5" stroke="#14B8A6" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M15 51 C19 48.5 23 48.5 27 51 C31 53.5 35 53.5 39 51 C43 48.5 46.5 48.5 50 50.5" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {theme === "landslide" && (
        <g>
          {/* Steep mountain slope */}
          <polygon points="10,49 26,18 40,49" fill="#64748B" />
          <polygon points="26,18 33,33 26,30 20,33" fill="#E2E8F0" />
          {/* Sliding boulders & debris */}
          <path d="M31 28 L49 46" stroke="#F59E0B" strokeWidth="2" strokeDasharray="3 2.5" strokeLinecap="round" />
          <circle cx="38" cy="35" r="3.6" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.2" />
          <circle cx="45" cy="42" r="4.2" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.2" />
          <circle cx="49" cy="48" r="2.6" fill="#F59E0B" />
          <rect x="13" y="47" width="38" height="3" rx="1.5" fill="#94A3B8" />
        </g>
      )}

      {theme === "fire" && (
        <g>
          {/* Outer flame */}
          <path d="M32 12 C38 20 46 26.5 46 36.5 C46 44.5 39.8 50.5 32 50.5 C24.2 50.5 18 44.5 18 36.5 C18 30 21.8 25.2 25.5 21 C25.2 25.2 27.5 27.5 29 28.2 C28.2 21.8 30 16 32 12 Z" fill="#EF4444" />
          {/* Mid flame */}
          <path d="M32 23 C36.2 28.2 40.5 32.2 40.5 38.5 C40.5 43.8 36.7 47.8 32 47.8 C27.3 47.8 23.5 43.8 23.5 38.5 C23.5 34.2 26 30.8 28.5 28.2 C28.5 31 30 32.5 31 33 C30.5 29 31 25.8 32 23 Z" fill="#F59E0B" />
          {/* Core glow */}
          <ellipse cx="32" cy="42" rx="4.2" ry="5" fill="#FEF08A" />
          {/* Sparks */}
          <circle cx="21" cy="20" r="1.6" fill="#F59E0B" />
          <circle cx="44" cy="22" r="1.4" fill="#FEF08A" />
        </g>
      )}

      {theme === "cyber" && (
        <g>
          {/* Terminal / server shield */}
          <rect x="14" y="16" width="36" height="26" rx="4" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.8" />
          <line x1="14" y1="22" x2="50" y2="22" stroke="#38BDF8" strokeOpacity="0.5" strokeWidth="1.2" />
          <circle cx="18.5" cy="19" r="1.2" fill="#EF4444" />
          <circle cx="22.5" cy="19" r="1.2" fill="#F59E0B" />
          <circle cx="26.5" cy="19" r="1.2" fill="#14B8A6" />
          {/* Code & breach alert */}
          <path d="M21 29 L18 32 L21 35 M29 29 L32 32 L29 35" stroke="#14B8A6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="26" y1="28" x2="24" y2="36" stroke="#99C3FF" strokeWidth="1.5" strokeLinecap="round" />
          {/* Padlock warning */}
          <rect x="35" y="29" width="10" height="8" rx="1.8" fill="#EF4444" />
          <path d="M37.5 29 V26.8 C37.5 25.4 38.6 24.3 40 24.3 C41.4 24.3 42.5 25.4 42.5 26.8 V29" stroke="#F59E0B" strokeWidth="1.8" />
          <rect x="24" y="45" width="16" height="3.5" rx="1.5" fill="#38BDF8" />
          <line x1="32" y1="42" x2="32" y2="45" stroke="#38BDF8" strokeWidth="2" />
        </g>
      )}

      {theme === "power" && (
        <g>
          {/* Transmission tower / grid rings */}
          <circle cx="32" cy="32" r="18" stroke="#F59E0B" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="4 3" />
          <polygon points="35,12 20,34 31,34 28,52 44,29 33,29" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.5" strokeLinejoin="round" />
          {/* Broken signal arcs */}
          <path d="M15 24 C12.5 28 12.5 36 15 40" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M49 24 C51.5 28 51.5 36 49 40" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {theme === "health" && (
        <g>
          {/* Medical / biohazard shield */}
          <path d="M32 12 L48 18 V32 C48 41.5 41.2 48.5 32 52 C22.8 48.5 16 41.5 16 32 V18 Z" fill="#1E293B" stroke="#14B8A6" strokeWidth="1.8" />
          <rect x="28.5" y="22" width="7" height="20" rx="2" fill="#EF4444" />
          <rect x="22" y="28.5" width="20" height="7" rx="2" fill="#EF4444" />
          <circle cx="46" cy="43" r="5" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.5" />
          <line x1="46" y1="40.5" x2="46" y2="43.8" stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="46" cy="45.6" r="0.9" fill="#0F172A" />
        </g>
      )}

      {theme === "transport" && (
        <g>
          {/* Roadway perspective */}
          <polygon points="22,49 28,22 36,22 42,49" fill="#475569" />
          <line x1="32" y1="25" x2="32" y2="47" stroke="#F8FAFC" strokeWidth="1.8" strokeDasharray="4 3" />
          {/* Warning triangle over corridor */}
          <polygon points="32,12 46,35 18,35" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round" />
          <line x1="32" y1="20" x2="32" y2="27.5" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="32" cy="31" r="1.5" fill="#0F172A" />
        </g>
      )}

      {theme === "security" && (
        <g>
          {/* Security radar / perimeter shield */}
          <circle cx="32" cy="32" r="18" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1.4" />
          <circle cx="32" cy="32" r="11" stroke="#38BDF8" strokeOpacity="0.65" strokeWidth="1.4" />
          <line x1="32" y1="12" x2="32" y2="52" stroke="#38BDF8" strokeOpacity="0.35" strokeWidth="1.2" />
          <line x1="12" y1="32" x2="52" y2="32" stroke="#38BDF8" strokeOpacity="0.35" strokeWidth="1.2" />
          <path d="M32 32 L45 19 A18 18 0 0 1 50 32 Z" fill="#EF4444" fillOpacity="0.4" />
          <circle cx="41" cy="24" r="3" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.2" />
          <circle cx="32" cy="32" r="3.2" fill="#F59E0B" />
        </g>
      )}

      {theme === "general" && (
        <g>
          {/* Classic crisis & risk alert emblem */}
          <polygon points="32,13 51,47 13,47" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="32,19 45.5,43.5 18.5,43.5" fill="#FEF3C7" />
          <line x1="32" y1="25" x2="32" y2="35" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="39.8" r="2" fill="#B45309" />
        </g>
      )}
    </svg>
  );
}

export function BowTieWingIconSvg({
  wing,
  className = "h-6 w-6 shrink-0",
}: {
  wing: "causes" | "event" | "consequences";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {wing === "causes" && (
        <g>
          <rect x="1.5" y="1.5" width="29" height="29" rx="7" fill="#E6F0FF" stroke="#0067C5" strokeWidth="1.5" />
          <circle cx="8" cy="10" r="2.2" fill="#00347D" />
          <circle cx="8" cy="16" r="2.2" fill="#0067C5" />
          <circle cx="8" cy="22" r="2.2" fill="#00347D" />
          <path d="M10.5 10 L18 16 L10.5 22 M10.5 16 H18" stroke="#0067C5" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="19" y="8" width="3.5" height="16" rx="1.4" fill="#14B8A6" />
          <path d="M24 16 H27 M25.2 13.8 L27.5 16 L25.2 18.2" stroke="#00347D" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {wing === "event" && (
        <g>
          <rect x="1.5" y="1.5" width="29" height="29" rx="7" fill="#FFE6E6" stroke="#C30000" strokeWidth="1.5" />
          <circle cx="16" cy="16" r="9" fill="#C30000" fillOpacity="0.18" />
          <circle cx="16" cy="16" r="6.5" fill="#C30000" />
          <line x1="16" y1="12.5" x2="16" y2="16.8" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <circle cx="16" cy="19.5" r="1.1" fill="#FFFFFF" />
        </g>
      )}

      {wing === "consequences" && (
        <g>
          <rect x="1.5" y="1.5" width="29" height="29" rx="7" fill="#FFF4D6" stroke="#D97706" strokeWidth="1.5" />
          <path d="M5 16 H8" stroke="#D97706" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="9.5" y="8" width="3.5" height="16" rx="1.4" fill="#F59E0B" />
          <path d="M14 16 L21.5 10 M14 16 H21.5 M14 16 L21.5 22" stroke="#D97706" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="24" cy="10" r="2.2" fill="#C30000" />
          <circle cx="24" cy="16" r="2.2" fill="#F59E0B" />
          <circle cx="24" cy="22" r="2.2" fill="#06893A" />
        </g>
      )}
    </svg>
  );
}
