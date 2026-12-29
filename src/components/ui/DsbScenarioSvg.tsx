"use client";

import React from "react";

export type DsbScenarioId =
  | "manipulering-av-satellittbaserte-tidssignaler"
  | "skoleskyting"
  | "cyberangrep-mot-ekom-infrastruktur"
  | "storm-i-indre-oslofjord"
  | "regnflom-i-by"
  | "fjellskred-i-aknes"
  | "matbaren-smitte"
  | "antibiotikaresistens"
  | "legemiddelmangel"
  | "stromrasjonering"
  | "skogbrann"
  | "brann-i-tunnel"
  | "utvalgte-ce-hendelser";

export interface DsbScenarioDefinition {
  id: DsbScenarioId;
  title: string;
  year: number;
  category: string;
  summary: string;
  dsbUrl: string;
  climateFactor?: boolean;
  securityCrisis?: boolean;
}

export const DSB_AKS_SCENARIOS: DsbScenarioDefinition[] = [
  {
    id: "manipulering-av-satellittbaserte-tidssignaler",
    title: "Manipulering av satellittbaserte tidssignaler",
    year: 2026,
    category: "Digitale hendelser",
    summary: "Risikoanalyse av manipulering og forstyrrelse av satellittbaserte tidssignaler (GNSS).",
    dsbUrl:
      "https://www.dsb.no/ros-og-beredskap/samfunnssikkerhet-og-samordning/analyser-av-krisescenarioer/manipulering-av-satellittbaserte-tidssignaler/",
    securityCrisis: true,
  },
  {
    id: "utvalgte-ce-hendelser",
    title: "Utvalgte CE-hendelser",
    year: 2024,
    category: "Akutt forurensning",
    summary: "Analyser av kjemiske og eksplosive hendelser (CE) med fare for liv, helse og miljø.",
    dsbUrl:
      "https://www.dsb.no/ros-og-beredskap/samfunnssikkerhet-og-samordning/analyser-av-krisescenarioer/utvalgte-ce-hendelser/",
  },
  {
    id: "stromrasjonering",
    title: "Strømrasjonering",
    year: 2023,
    category: "Forsyningssvikt",
    summary: "Følgehendelser og konsekvenser for kritiske samfunnsfunksjoner ved kvoterasjonering av strøm.",
    dsbUrl:
      "https://www.dsb.no/ros-og-beredskap/samfunnssikkerhet-og-samordning/analyser-av-krisescenarioer/stromrasjonering/",
    climateFactor: true,
  },
  {
    id: "storm-i-indre-oslofjord",
    title: "Storm i indre Oslofjord",
    year: 2021,
    category: "Ekstremvær",
    summary: "Beredskapsanalyse av kraftige stormscenarioer med høy vindstyrke og stormflo.",
    dsbUrl:
      "https://www.dsb.no/ros-og-beredskap/samfunnssikkerhet-og-samordning/analyser-av-krisescenarioer/storm-i-indre-oslofjord/",
    climateFactor: true,
  },
  {
    id: "skogbrann",
    title: "Skogbrann",
    year: 2019,
    category: "Branner",
    summary: "Flere samtidige skogbranner ute av kontroll under langvarig tørke og sterk vind.",
    dsbUrl:
      "https://www.dsb.no/ros-og-beredskap/samfunnssikkerhet-og-samordning/analyser-av-krisescenarioer/skogbrann/",
    climateFactor: true,
  },
  {
    id: "legemiddelmangel",
    title: "Legemiddelmangel",
    year: 2018,
    category: "Forsyningssvikt",
    summary: "Svikt i forsyningen av livsviktige legemidler som antibiotika og insulin.",
    dsbUrl:
      "https://www.dsb.no/ros-og-beredskap/samfunnssikkerhet-og-samordning/analyser-av-krisescenarioer/legemiddelmangel/",
  },
  {
    id: "antibiotikaresistens",
    title: "Antibiotikaresistens",
    year: 2017,
    category: "Sykdommer",
    summary: "Smitteutbrudd med antibiotikaresistente bakterier i sykehus og helsetjeneste.",
    dsbUrl:
      "https://www.dsb.no/ros-og-beredskap/samfunnssikkerhet-og-samordning/analyser-av-krisescenarioer/antibiotikaresistens/",
  },
  {
    id: "regnflom-i-by",
    title: "Regnflom i by",
    year: 2016,
    category: "Flom",
    summary: "Kraftig styrtregn og overvannsflom i tettbygd urbant område.",
    dsbUrl:
      "https://www.dsb.no/ros-og-beredskap/samfunnssikkerhet-og-samordning/analyser-av-krisescenarioer/regnflom-i-by/",
    climateFactor: true,
  },
  {
    id: "fjellskred-i-aknes",
    title: "Fjellskred i Åknes",
    year: 2016,
    category: "Skred",
    summary: "Varslet fjellskred i fjord som utløser en destruktiv flodbølge.",
    dsbUrl:
      "https://www.dsb.no/ros-og-beredskap/samfunnssikkerhet-og-samordning/analyser-av-krisescenarioer/fjellskred-i-aknes/",
    climateFactor: true,
  },
  {
    id: "skoleskyting",
    title: "Skoleskyting",
    year: 2016,
    category: "Kriminalitet/tilsiktede handlinger",
    summary: "Alvorlig voldshendelse og skoleskyting rettet mot elever og ansatte ved skole.",
    dsbUrl:
      "https://www.dsb.no/ros-og-beredskap/samfunnssikkerhet-og-samordning/analyser-av-krisescenarioer/skoleskyting/",
  },
  {
    id: "cyberangrep-mot-ekom-infrastruktur",
    title: "Cyberangrep mot ekom-infrastruktur",
    year: 2015,
    category: "Digitale hendelser",
    summary: "Cyberangrep som fører til landsdekkende bortfall av telefoni og internett.",
    dsbUrl:
      "https://www.dsb.no/ros-og-beredskap/samfunnssikkerhet-og-samordning/analyser-av-krisescenarioer/cyberangrep-mot-ekom-infrastruktur/",
    securityCrisis: true,
  },
  {
    id: "matbaren-smitte",
    title: "Matbåren smitte",
    year: 2015,
    category: "Sykdommer",
    summary: "Utbrudd med alvorlig matbåren E. coli-smitte med ukjent smittekilde.",
    dsbUrl:
      "https://www.dsb.no/ros-og-beredskap/samfunnssikkerhet-og-samordning/analyser-av-krisescenarioer/matbaren-smitte/",
  },
  {
    id: "brann-i-tunnel",
    title: "Brann i tunnel",
    year: 2014,
    category: "Branner",
    summary: "Vogntog med brennbar last tar fyr inne i trafikkert vegtunnel.",
    dsbUrl:
      "https://www.dsb.no/ros-og-beredskap/samfunnssikkerhet-og-samordning/analyser-av-krisescenarioer/brann-i-tunnel/",
  },
];

export function DsbScenarioSvg({
  id,
  className = "h-16 w-16 shrink-0",
}: {
  id: DsbScenarioId;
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
      {/* Flat neutral icon plate — zero gradients */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="12"
        fill="#F1F5F9"
        stroke="#CBD5E1"
        strokeWidth="1.5"
      />

      {id === "manipulering-av-satellittbaserte-tidssignaler" && (
        <g>
          {/* Satellite body & solar wings */}
          <rect x="11" y="13" width="11" height="6" rx="1.5" fill="#0067C5" />
          <rect x="33" y="13" width="11" height="6" rx="1.5" fill="#0067C5" />
          <rect x="23" y="11" width="9" height="10" rx="2" fill="#00347D" />
          <circle cx="27.5" cy="16" r="2" fill="#FFD000" />
          {/* Jammed signal arcs */}
          <path d="M21 25 C25 28 30 28 34 25" stroke="#FF1A1A" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M18 30 C24 34 31 34 37 30" stroke="#FFD000" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="3 2.5" />
          {/* Disrupted clock face */}
          <circle cx="38" cy="44" r="11" fill="#FFFFFF" stroke="#00347D" strokeWidth="2" />
          <line x1="38" y1="37.5" x2="38" y2="44" stroke="#00347D" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="38" y1="44" x2="43.5" y2="46.5" stroke="#FF1A1A" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="38" cy="44" r="1.6" fill="#FF1A1A" />
          {/* Red alert cross */}
          <circle cx="49" cy="35" r="5.5" fill="#FF1A1A" stroke="#FFFFFF" strokeWidth="1.5" />
          <line x1="49" y1="32.2" x2="49" y2="35.6" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="49" cy="37.6" r="0.9" fill="#FFFFFF" />
        </g>
      )}

      {id === "skoleskyting" && (
        <g>
          {/* School building facade */}
          <polygon points="11,26 32,14 53,26" fill="#00347D" />
          <rect x="14" y="26" width="36" height="24" rx="1.5" fill="#FFFFFF" stroke="#00347D" strokeWidth="1.8" />
          {/* School windows */}
          <rect x="18" y="31" width="5.5" height="5.5" rx="1" fill="#99C3FF" />
          <rect x="29.2" y="31" width="5.5" height="5.5" rx="1" fill="#FFD000" />
          <rect x="40.5" y="31" width="5.5" height="5.5" rx="1" fill="#99C3FF" />
          {/* Entrance door */}
          <rect x="28" y="40" width="8" height="10" rx="1" fill="#94A3B8" />
          {/* Emergency alert badge */}
          <polygon points="47,34 56,51 38,51" fill="#FF1A1A" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
          <line x1="47" y1="40" x2="47" y2="45" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <circle cx="47" cy="47.8" r="1.2" fill="#FFFFFF" />
        </g>
      )}

      {id === "cyberangrep-mot-ekom-infrastruktur" && (
        <g>
          {/* Telecom mast */}
          <polygon points="27,51 32,22 37,51" fill="#FFFFFF" stroke="#00347D" strokeWidth="2" strokeLinejoin="round" />
          <line x1="29" y1="34" x2="35" y2="34" stroke="#0067C5" strokeWidth="1.8" />
          <line x1="27.8" y1="43" x2="36.2" y2="43" stroke="#0067C5" strokeWidth="1.8" />
          <circle cx="32" cy="19" r="3.2" fill="#0067C5" />
          {/* Radio waves */}
          <path d="M23 14 C18 18 18 24 23 28" stroke="#14B8A6" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M41 14 C46 18 46 24 41 28" stroke="#14B8A6" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M17 11 C11 17 11 25 17 31" stroke="#99C3FF" strokeWidth="2" strokeLinecap="round" />
          <path d="M47 11 C53 17 53 25 47 31" stroke="#99C3FF" strokeWidth="2" strokeLinecap="round" />
          {/* Red cyber disruption X badge */}
          <circle cx="46" cy="44" r="9.5" fill="#FF1A1A" stroke="#FFFFFF" strokeWidth="2" />
          <line x1="42.2" y1="40.2" x2="49.8" y2="47.8" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="49.8" y1="40.2" x2="42.2" y2="47.8" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}

      {id === "storm-i-indre-oslofjord" && (
        <g>
          {/* Storm cloud */}
          <path
            d="M17 29 H47 C51.5 29 54 26 54 22.5 C54 19 51 16.5 47.5 16.5 C46 12 41.5 9.5 36.5 10.5 C33 8 27 9 24.5 13 C20 12.5 15.5 15.5 15 20 C12 20.5 10 23 10 25.5 C10 27.8 12.8 29 17 29 Z"
            fill="#475569"
          />
          {/* Lightning bolt */}
          <polygon points="33,27 27,38 33,38 29,48 41,34 34.5,34 38,27" fill="#FFD000" stroke="#0F172A" strokeWidth="1" strokeLinejoin="round" />
          {/* Wind gusts */}
          <path d="M10 36 H22" stroke="#0067C5" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M43 37 H54" stroke="#0067C5" strokeWidth="2.2" strokeLinecap="round" />
          {/* Choppy fjord waves */}
          <path d="M9 48 Q16 42 23 48 T37 48 T55 48" stroke="#00347D" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M12 53 Q19 48 26 53 T40 53 T53 53" stroke="#0067C5" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {id === "regnflom-i-by" && (
        <g>
          {/* Rain streaks */}
          <line x1="16" y1="11" x2="13" y2="18" stroke="#0067C5" strokeWidth="2" strokeLinecap="round" />
          <line x1="28" y1="9" x2="25" y2="16" stroke="#0067C5" strokeWidth="2" strokeLinecap="round" />
          <line x1="40" y1="10" x2="37" y2="17" stroke="#0067C5" strokeWidth="2" strokeLinecap="round" />
          <line x1="51" y1="11" x2="48" y2="18" stroke="#0067C5" strokeWidth="2" strokeLinecap="round" />
          {/* City buildings */}
          <rect x="12" y="23" width="14" height="22" rx="1.5" fill="#94A3B8" />
          <rect x="15" y="27" width="3.5" height="3.5" rx="0.6" fill="#FFFFFF" />
          <rect x="20" y="27" width="3.5" height="3.5" rx="0.6" fill="#FFD000" />
          <rect x="15" y="33" width="3.5" height="3.5" rx="0.6" fill="#FFFFFF" />
          <rect x="29" y="19" width="16" height="26" rx="1.5" fill="#00347D" />
          <rect x="33" y="24" width="3.5" height="3.5" rx="0.6" fill="#FFD000" />
          <rect x="38.5" y="24" width="3.5" height="3.5" rx="0.6" fill="#99C3FF" />
          <rect x="33" y="31" width="3.5" height="3.5" rx="0.6" fill="#99C3FF" />
          <rect x="38.5" y="31" width="3.5" height="3.5" rx="0.6" fill="#FFFFFF" />
          <rect x="47" y="28" width="8" height="17" rx="1.5" fill="#64748B" />
          {/* Rising floodwater */}
          <path d="M8 44 Q16 39 24 44 T40 44 T56 44 V54 H8 Z" fill="#0067C5" />
          <path d="M10 49 Q18 45 26 49 T42 49 T54 49" stroke="#99C3FF" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {id === "fjellskred-i-aknes" && (
        <g>
          {/* Steep fjord mountain */}
          <polygon points="8,50 8,14 26,18 33,36 30,50" fill="#475569" />
          <path d="M22 18 L28 32" stroke="#FFD000" strokeWidth="2" strokeLinecap="round" />
          {/* Falling boulders */}
          <circle cx="33" cy="24" r="3.2" fill="#94A3B8" stroke="#0F172A" strokeWidth="1.2" />
          <circle cx="39" cy="31" r="2.6" fill="#64748B" stroke="#0F172A" strokeWidth="1.2" />
          <circle cx="35" cy="37" r="2.2" fill="#FF1A1A" />
          {/* Giant tsunami wave */}
          <path
            d="M28 50 C34 38 44 33 54 37 C48 40 48 45 55 47 V53 H8 V50 Z"
            fill="#0067C5"
          />
          <path d="M35 45 C40 40 46 39 52 41" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {id === "matbaren-smitte" && (
        <g>
          {/* Plate */}
          <circle cx="32" cy="34" r="18" fill="#FFFFFF" stroke="#00347D" strokeWidth="2" />
          <circle cx="32" cy="34" r="12" fill="#E6F0FF" stroke="#99C3FF" strokeWidth="1.5" />
          {/* Bacteria / pathogen clusters */}
          <circle cx="28" cy="31" r="3.8" fill="#FF1A1A" />
          <circle cx="37" cy="36" r="4.2" fill="#06893A" />
          <circle cx="35" cy="28" r="2.6" fill="#FFD000" stroke="#0F172A" strokeWidth="0.9" />
          <circle cx="27" cy="39" r="2.4" fill="#FFD000" stroke="#0F172A" strokeWidth="0.9" />
          {/* Spikes on pathogen */}
          <line x1="28" y1="25.5" x2="28" y2="27" stroke="#FF1A1A" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="22.5" y1="31" x2="24" y2="31" stroke="#FF1A1A" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="41.5" y1="36" x2="43" y2="36" stroke="#06893A" strokeWidth="1.6" strokeLinecap="round" />
          {/* Top alert bar */}
          <circle cx="48" cy="17" r="6" fill="#FF1A1A" stroke="#FFFFFF" strokeWidth="1.5" />
          <line x1="48" y1="14" x2="48" y2="17.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="48" cy="19.8" r="1" fill="#FFFFFF" />
        </g>
      )}

      {id === "antibiotikaresistens" && (
        <g>
          {/* Petri dish */}
          <circle cx="30" cy="34" r="18" fill="#FFFFFF" stroke="#0067C5" strokeWidth="2" />
          <circle cx="30" cy="34" r="14" fill="#E2E8F0" />
          {/* Resistant bacteria rods */}
          <rect x="21" y="26" width="9" height="4" rx="2" transform="rotate(-20 21 26)" fill="#FF1A1A" />
          <rect x="31" y="34" width="10" height="4.2" rx="2.1" transform="rotate(25 31 34)" fill="#FF1A1A" />
          <rect x="22" y="38" width="8" height="3.6" rx="1.8" transform="rotate(-10 22 38)" fill="#FFD000" stroke="#0F172A" strokeWidth="0.8" />
          {/* Blocked capsule pill */}
          <g transform="translate(36, 13) rotate(30)">
            <rect x="0" y="0" width="16" height="8" rx="4" fill="#0067C5" stroke="#00347D" strokeWidth="1.4" />
            <rect x="8" y="0" width="8" height="8" rx="4" fill="#FFFFFF" stroke="#00347D" strokeWidth="1.4" />
          </g>
          <line x1="36" y1="24" x2="52" y2="12" stroke="#FF1A1A" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )}

      {id === "legemiddelmangel" && (
        <g>
          {/* Medicine bottle */}
          <rect x="18" y="13" width="18" height="6" rx="2" fill="#00347D" />
          <rect x="15" y="19" width="24" height="33" rx="4" fill="#FFFFFF" stroke="#00347D" strokeWidth="2" />
          {/* Empty level dashed line */}
          <line x1="19" y1="44" x2="35" y2="44" stroke="#94A3B8" strokeWidth="1.8" strokeDasharray="3 2.5" />
          {/* Pharmacy cross */}
          <rect x="25" y="25" width="4" height="12" rx="0.8" fill="#06893A" />
          <rect x="21" y="29" width="12" height="4" rx="0.8" fill="#06893A" />
          {/* Red shortage warning triangle */}
          <polygon points="46,32 56,51 36,51" fill="#FFD000" stroke="#FF1A1A" strokeWidth="2" strokeLinejoin="round" />
          <line x1="46" y1="38.5" x2="46" y2="44" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
          <circle cx="46" cy="47.2" r="1.2" fill="#0F172A" />
        </g>
      )}

      {id === "stromrasjonering" && (
        <g>
          {/* Power pylon */}
          <polygon points="22,52 29,14 35,14 42,52" fill="#FFFFFF" stroke="#00347D" strokeWidth="2" strokeLinejoin="round" />
          <line x1="14" y1="22" x2="50" y2="22" stroke="#00347D" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="17" y1="31" x2="47" y2="31" stroke="#0067C5" strokeWidth="2" strokeLinecap="round" />
          <line x1="25" y1="40" x2="39" y2="40" stroke="#94A3B8" strokeWidth="1.8" />
          {/* Yellow lightning bolt */}
          <polygon points="34,20 27,34 33,34 29,46 41,31 35,31" fill="#FFD000" stroke="#0F172A" strokeWidth="1.1" strokeLinejoin="round" />
          {/* Red rationing/cutoff circle */}
          <circle cx="48" cy="44" r="9" fill="#FF1A1A" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="43.5" y="42.5" width="9" height="3" rx="1" fill="#FFFFFF" />
        </g>
      )}

      {id === "skogbrann" && (
        <g>
          {/* Pine trees */}
          <polygon points="18,18 10,34 26,34" fill="#06893A" />
          <polygon points="18,26 9,44 27,44" fill="#06893A" />
          <rect x="16.5" y="44" width="3" height="7" fill="#64748B" />
          <polygon points="48,22 41,36 55,36" fill="#06893A" />
          <polygon points="48,30 40,45 56,45" fill="#06893A" />
          <rect x="46.5" y="45" width="3" height="6" fill="#64748B" />
          {/* Large wildfire flame */}
          <path
            d="M33 14 C39 22 44 28 44 37 C44 45 39 51 32 51 C25 51 20 45 20 37 C20 31 24 27 26 23 C27 27 29 28 30 27 C31 22 31 18 33 14 Z"
            fill="#FF1A1A"
          />
          <path
            d="M32 27 C36 32 38 36 38 41 C38 46 35.5 49 32 49 C28.5 49 26 46 26 41 C26 37 28.5 34 32 27 Z"
            fill="#FFD000"
          />
        </g>
      )}

      {id === "brann-i-tunnel" && (
        <g>
          {/* Mountain & tunnel portal */}
          <path d="M8 51 V28 C8 16 19 10 32 10 C45 10 56 16 56 28 V51 Z" fill="#64748B" />
          <path d="M16 51 V32 C16 23 23 18 32 18 C41 18 48 23 48 32 V51 Z" fill="#0F172A" />
          {/* Road & dashed center line */}
          <polygon points="18,51 25,40 39,40 46,51" fill="#475569" />
          <line x1="32" y1="43" x2="32" y2="49" stroke="#FFD000" strokeWidth="2" strokeDasharray="2.5 2" />
          {/* Fire inside tunnel */}
          <path
            d="M32 22 C37 28 41 32 41 38 C41 43 37 46 32 46 C27 46 23 43 23 38 C23 33 27 28 32 22 Z"
            fill="#FF1A1A"
          />
          <path
            d="M32 30 C35 34 36.5 37 36.5 40 C36.5 43 34.5 44.5 32 44.5 C29.5 44.5 27.5 43 27.5 40 C27.5 37 29.5 34 32 30 Z"
            fill="#FFD000"
          />
        </g>
      )}

      {id === "utvalgte-ce-hendelser" && (
        <g>
          {/* Hazard diamond */}
          <polygon
            points="32,8 55,31 32,54 9,31"
            fill="#FFD000"
            stroke="#FF1A1A"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Chemical flask (C) + explosion burst (E) */}
          <path
            d="M27 21 H37 M29 21 V28 L22 39 C21 40.8 22.2 42.5 24 42.5 H40 C41.8 42.5 43 40.8 42 39 L35 28 V21"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M24.5 36.5 H39.5 L41 39.5 C41.4 40.3 40.8 41 40 41 H24 C23.2 41 22.6 40.3 23 39.5 Z" fill="#FF1A1A" />
          {/* Explosive starburst rays */}
          <line x1="32" y1="13" x2="32" y2="17" stroke="#FF1A1A" strokeWidth="2" strokeLinecap="round" />
          <line x1="43" y1="22" x2="46" y2="19" stroke="#FF1A1A" strokeWidth="2" strokeLinecap="round" />
          <line x1="21" y1="22" x2="18" y2="19" stroke="#FF1A1A" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
