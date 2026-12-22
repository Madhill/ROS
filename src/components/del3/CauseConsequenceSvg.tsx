"use client";

import React from "react";
import { resolveBowTieTheme } from "@/components/del3/BowTieDiagram";
import { BowTieStoryImage } from "@/lib/bowTieVisuals";
import { RosEvent } from "@/types/ros";

type SceneKind =
  | "rain_flood"
  | "landslide"
  | "power_grid"
  | "telecom_fiber"
  | "cyber_attack"
  | "server_outage"
  | "fire_smoke"
  | "evacuation_health"
  | "transport_blocked"
  | "pollution_spill"
  | "generator_continuity"
  | "crisis_management";

function pickScene(event: RosEvent, item: BowTieStoryImage): SceneKind {
  const text = `${item.caption} ${event.name} ${event.category}`.toLocaleLowerCase("nb-NO");
  const isCause = item.role === "årsak";

  if (/skred|ras|kvikkleire|stein|fjell|jord/.test(text)) return "landslide";
  if (/flom|overvann|nedbør|regn|vassdrag|vannstand|stormflo|oversvøm|elv/.test(text))
    return "rain_flood";
  if (/forurens|utslipp|olje|kjemikal|gass|avfall/.test(text)) return "pollution_spill";
  if (/phishing|cyber|dataangrep|løsepenge|hacking|innbrudd|kompromitt|sabotasje/.test(text))
    return isCause ? "cyber_attack" : "server_outage";
  if (/server|fagsystem|ikt|digital|nettverk|driftsstans|utilgjengelig/.test(text))
    return isCause ? "server_outage" : "crisis_management";
  if (/ekom|fiber|mobil|telekom|basestasjon|kabel|kommunikasjon/.test(text))
    return "telecom_fiber";
  if (/nødstrøm|aggregat|drivstoff|kontinuitet|batteri|reserve/.test(text))
    return "generator_continuity";
  if (/strøm|kraft|energi|høyspent|mørklagt|varme|nett/.test(text)) return "power_grid";
  if (/brann|røyk|varmgang|flamme|slokk|eksplosjon/.test(text)) return "fire_smoke";
  if (/evakuer|helse|smitte|sykdom|pandemi|omsorg|liv og helse|nødetat|redning/.test(text))
    return "evacuation_health";
  if (/vei|veg|transport|fremkommelighet|trafikk|tunnel|tog|jernbane|bru|isolert/.test(text))
    return "transport_blocked";
  if (/kriseledelse|manuell|koordiner|varsling|beredskap|gjenoppbygg|økonomi/.test(text))
    return "crisis_management";

  const theme = resolveBowTieTheme(event);
  if (theme === "nature") {
    if (item.slotLabel === "Årsak 1") return "rain_flood";
    if (item.slotLabel === "Årsak 2") return "landslide";
    if (item.slotLabel === "Konsekvens 1") return "transport_blocked";
    return "evacuation_health";
  }
  if (theme === "infra") {
    if (item.slotLabel === "Årsak 1") return "power_grid";
    if (item.slotLabel === "Årsak 2") return "telecom_fiber";
    if (item.slotLabel === "Konsekvens 1") return "power_grid";
    return "generator_continuity";
  }
  if (theme === "cyber") {
    if (item.slotLabel === "Årsak 1") return "cyber_attack";
    if (item.slotLabel === "Årsak 2") return "server_outage";
    if (item.slotLabel === "Konsekvens 1") return "server_outage";
    return "crisis_management";
  }
  // fire-health
  if (item.slotLabel === "Årsak 1") return "fire_smoke";
  if (item.slotLabel === "Årsak 2") return "fire_smoke";
  if (item.slotLabel === "Konsekvens 1") return "evacuation_health";
  return "crisis_management";
}

export function CauseConsequenceSvg({
  event,
  item,
}: {
  event: RosEvent;
  item: BowTieStoryImage;
}) {
  const scene = pickScene(event, item);
  const isCause = item.role === "årsak";
  const gradId = `cc-bg-${item.id.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const bgTop = isCause ? "#0E2440" : "#102A43";
  const bgBottom = isCause ? "#1D3E63" : "#1C4F7A";
  const accent = isCause ? "#F59E0B" : "#EF4444";
  const accentSoft = isCause ? "#FDE68A" : "#FCA5A5";
  const teal = "#14B8A6";

  return (
    <svg
      viewBox="0 0 320 200"
      role="img"
      aria-label={item.alt || item.caption}
      className="block aspect-[16/10] w-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={bgTop} />
          <stop offset="100%" stopColor={bgBottom} />
        </linearGradient>
      </defs>

      {/* Background */}
      <rect width="320" height="200" fill={`url(#${gradId})`} />

      {/* Subtle technical grid */}
      <g stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="1">
        <line x1="0" y1="50" x2="320" y2="50" />
        <line x1="0" y1="100" x2="320" y2="100" />
        <line x1="0" y1="150" x2="320" y2="150" />
        <line x1="80" y1="0" x2="80" y2="200" />
        <line x1="160" y1="0" x2="160" y2="200" />
        <line x1="240" y1="0" x2="240" y2="200" />
      </g>

      {/* Directional indicator arrow top-right */}
      <g transform="translate(274, 16)" opacity="0.85">
        <rect x="0" y="0" width="32" height="20" rx="4" fill="#FFFFFF" fillOpacity="0.12" />
        <path
          d={isCause ? "M9 10 H21 M17 6 L21 10 L17 14" : "M11 10 H23 M19 6 L23 10 L19 14"}
          stroke={accentSoft}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </g>

      {/* Scene Artwork */}
      {scene === "rain_flood" && (
        <g>
          {/* Storm cloud */}
          <path
            d="M92 66 C92 52 106 44 120 48 C128 36 150 36 160 48 C176 44 192 54 190 68 C200 72 198 86 184 86 H102 C88 86 84 74 92 66 Z"
            fill="#94A3B8"
            fillOpacity="0.9"
          />
          {/* Rain streaks */}
          <g stroke="#7DD3FC" strokeWidth="2.5" strokeLinecap="round">
            <line x1="108" y1="94" x2="100" y2="116" />
            <line x1="128" y1="94" x2="120" y2="120" />
            <line x1="148" y1="94" x2="140" y2="116" />
            <line x1="168" y1="94" x2="160" y2="120" />
            <line x1="184" y1="94" x2="176" y2="114" />
          </g>
          {/* House silhouette partially flooded */}
          <polygon points="212,134 246,110 280,134" fill="#E2E8F0" />
          <rect x="220" y="134" width="52" height="34" fill="#CBD5E1" />
          <rect x="232" y="142" width="12" height="12" rx="1" fill="#1E293B" />
          <rect x="250" y="142" width="12" height="12" rx="1" fill={accent} />
          {/* Rising water waves */}
          <path
            d="M0 156 Q40 144 80 156 T160 156 T240 156 T320 156 L320 200 L0 200 Z"
            fill="#0284C7"
            fillOpacity="0.75"
          />
          <path
            d="M0 172 Q40 162 80 172 T160 172 T240 172 T320 172 L320 200 L0 200 Z"
            fill="#38BDF8"
            fillOpacity="0.45"
          />
        </g>
      )}

      {scene === "landslide" && (
        <g>
          {/* Steep hillside */}
          <polygon points="0,185 0,48 165,185" fill="#334155" />
          <polygon points="0,185 0,72 135,185" fill="#475569" />
          {/* Sliding boulders */}
          <circle cx="118" cy="112" r="12" fill="#94A3B8" />
          <circle cx="144" cy="134" r="9" fill="#CBD5E1" />
          <circle cx="166" cy="152" r="14" fill="#64748B" />
          <circle cx="192" cy="166" r="8" fill="#94A3B8" />
          {/* Slide motion arcs */}
          <path
            d="M78 88 Q128 112 174 148"
            stroke={accent}
            strokeWidth="3"
            strokeDasharray="6 4"
            fill="none"
          />
          {/* Threatened building */}
          <rect x="224" y="138" width="54" height="44" rx="2" fill="#E2E8F0" />
          <polygon points="216,138 251,114 286,138" fill="#94A3B8" />
          <rect x="236" y="150" width="12" height="12" fill="#0F172A" />
          <rect x="256" y="150" width="12" height="12" fill={accent} />
          {/* Ground */}
          <rect x="0" y="180" width="320" height="20" fill="#1E293B" />
        </g>
      )}

      {scene === "power_grid" && (
        <g>
          {/* Left transmission tower */}
          <g stroke="#E2E8F0" strokeWidth="2.5" fill="none">
            <path d="M96 176 L112 62 L128 176" />
            <line x1="90" y1="86" x2="134" y2="86" />
            <line x1="96" y1="112" x2="128" y2="112" />
            <line x1="102" y1="142" x2="122" y2="142" />
            {/* Right tower */}
            <path d="M214 176 L228 76 L242 176" />
            <line x1="208" y1="98" x2="248" y2="98" />
            <line x1="214" y1="126" x2="242" y2="126" />
          </g>
          {/* Sagging / broken power lines */}
          <path d="M134 86 Q160 112 168 106" stroke="#94A3B8" strokeWidth="2" fill="none" />
          <path d="M180 108 Q198 118 208 98" stroke="#94A3B8" strokeWidth="2" fill="none" />
          {/* Lightning bolt */}
          <polygon
            points="174,56 156,96 172,96 160,132 192,86 174,86"
            fill={accent}
            stroke="#FFFBEB"
            strokeWidth="1.5"
          />
          <rect x="0" y="176" width="320" height="24" fill="#0F172A" fillOpacity="0.6" />
        </g>
      )}

      {scene === "telecom_fiber" && (
        <g>
          {/* Telecom mast */}
          <path d="M92 174 L108 58 L124 174" stroke="#E2E8F0" strokeWidth="3" fill="none" />
          <line x1="98" y1="126" x2="118" y2="126" stroke="#E2E8F0" strokeWidth="2" />
          <line x1="102" y1="96" x2="114" y2="96" stroke="#E2E8F0" strokeWidth="2" />
          <circle cx="108" cy="54" r="5" fill={teal} />
          {/* Signal arcs */}
          <path d="M84 44 A28 28 0 0 0 84 74" stroke={teal} strokeWidth="2.5" fill="none" />
          <path d="M132 44 A28 28 0 0 1 132 74" stroke={teal} strokeWidth="2.5" fill="none" />
          {/* Severed fiber cable */}
          <path d="M150 144 H202" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
          <path d="M224 144 H284" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
          {/* Break spark */}
          <circle cx="213" cy="144" r="14" fill={accent} fillOpacity="0.25" />
          <path
            d="M206 134 L220 154 M220 134 L206 154"
            stroke={accent}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <rect x="0" y="174" width="320" height="26" fill="#0F172A" fillOpacity="0.55" />
        </g>
      )}

      {scene === "cyber_attack" && (
        <g>
          {/* Laptop / workstation */}
          <rect
            x="74"
            y="58"
            width="136"
            height="86"
            rx="6"
            fill="#0F172A"
            stroke="#64748B"
            strokeWidth="2.5"
          />
          <rect x="58" y="146" width="168" height="10" rx="4" fill="#94A3B8" />
          {/* Code / alert lines */}
          <rect x="88" y="74" width="54" height="6" rx="2" fill={teal} />
          <rect x="88" y="88" width="84" height="6" rx="2" fill="#475569" />
          <rect x="88" y="102" width="66" height="6" rx="2" fill="#475569" />
          <rect x="88" y="116" width="44" height="6" rx="2" fill={accent} />
          {/* Alert shield */}
          <path
            d="M236 62 L268 74 V104 C268 124 252 138 236 144 C220 138 204 124 204 104 V74 Z"
            fill={accent}
            fillOpacity="0.22"
            stroke={accent}
            strokeWidth="3"
          />
          <line x1="236" y1="84" x2="236" y2="108" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          <circle cx="236" cy="120" r="3" fill="#FFFFFF" />
        </g>
      )}

      {scene === "server_outage" && (
        <g>
          {/* Server racks */}
          <rect x="84" y="46" width="68" height="118" rx="6" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
          <rect x="168" y="46" width="68" height="118" rx="6" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
          {[62, 86, 110, 134].map((y, idx) => (
            <g key={y}>
              <rect x="94" y={y} width="48" height="14" rx="2" fill="#0F172A" />
              <circle cx="102" cy={y + 7} r="3" fill={idx === 1 ? accent : teal} />
              <rect x="110" y={y + 5} width="24" height="4" rx="1" fill="#475569" />
              <rect x="178" y={y} width="48" height="14" rx="2" fill="#0F172A" />
              <circle cx="186" cy={y + 7} r="3" fill={idx >= 2 ? accent : "#64748B"} />
              <rect x="194" y={y + 5} width="24" height="4" rx="1" fill="#475569" />
            </g>
          ))}
          {/* Warning badge */}
          <polygon points="160,82 142,114 178,114" fill={accent} stroke="#FFFFFF" strokeWidth="2" />
          <line x1="160" y1="93" x2="160" y2="104" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="160" cy="109" r="1.8" fill="#FFFFFF" />
        </g>
      )}

      {scene === "fire_smoke" && (
        <g>
          {/* Smoke plumes */}
          <circle cx="144" cy="56" r="18" fill="#94A3B8" fillOpacity="0.45" />
          <circle cx="168" cy="46" r="22" fill="#CBD5E1" fillOpacity="0.35" />
          <circle cx="192" cy="60" r="16" fill="#94A3B8" fillOpacity="0.3" />
          {/* Building */}
          <rect x="96" y="102" width="128" height="72" rx="3" fill="#334155" stroke="#94A3B8" strokeWidth="2" />
          <rect x="112" y="118" width="20" height="18" rx="2" fill="#0F172A" />
          <rect x="188" y="118" width="20" height="18" rx="2" fill="#0F172A" />
          {/* Flame */}
          <path
            d="M160 80 C176 98 182 118 174 138 C168 150 152 150 146 138 C138 120 148 98 160 80 Z"
            fill="#F97316"
          />
          <path
            d="M160 104 C168 114 170 126 166 136 C163 142 157 142 154 136 C150 126 153 114 160 104 Z"
            fill="#FDE047"
          />
          <rect x="0" y="174" width="320" height="26" fill="#0F172A" fillOpacity="0.55" />
        </g>
      )}

      {scene === "evacuation_health" && (
        <g>
          {/* Medical / emergency shield */}
          <path
            d="M116 52 L156 66 V106 C156 134 138 152 116 160 C94 152 76 134 76 106 V66 Z"
            fill="#FFFFFF"
            fillOpacity="0.14"
            stroke="#E2E8F0"
            strokeWidth="2.5"
          />
          <rect x="110" y="84" width="12" height="36" rx="2" fill={accent} />
          <rect x="98" y="96" width="36" height="12" rx="2" fill={accent} />
          {/* Evacuation direction arrows + shelter */}
          <path d="M174 104 H212 M200 92 L212 104 L200 116" stroke={teal} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <polygon points="222,102 254,78 286,102" fill="#E2E8F0" />
          <rect x="230" y="102" width="48" height="44" rx="2" fill="#CBD5E1" />
          <rect x="246" y="120" width="16" height="26" rx="2" fill="#0F172A" />
        </g>
      )}

      {scene === "transport_blocked" && (
        <g>
          {/* Road perspective */}
          <polygon points="60,180 132,74 188,74 260,180" fill="#334155" />
          <line x1="160" y1="84" x2="160" y2="172" stroke="#FDE047" strokeWidth="3" strokeDasharray="10 8" />
          {/* Roadblock barrier */}
          <rect x="98" y="114" width="124" height="20" rx="3" fill={accent} stroke="#FFFFFF" strokeWidth="2" />
          <line x1="118" y1="114" x2="108" y2="134" stroke="#FFFFFF" strokeWidth="5" />
          <line x1="150" y1="114" x2="140" y2="134" stroke="#FFFFFF" strokeWidth="5" />
          <line x1="182" y1="114" x2="172" y2="134" stroke="#FFFFFF" strokeWidth="5" />
          <line x1="210" y1="114" x2="200" y2="134" stroke="#FFFFFF" strokeWidth="5" />
          <line x1="114" y1="134" x2="114" y2="162" stroke="#CBD5E1" strokeWidth="4" />
          <line x1="206" y1="134" x2="206" y2="162" stroke="#CBD5E1" strokeWidth="4" />
        </g>
      )}

      {scene === "pollution_spill" && (
        <g>
          {/* Industrial drum / tank */}
          <rect x="92" y="64" width="56" height="82" rx="8" fill="#475569" stroke="#CBD5E1" strokeWidth="2.5" />
          <line x1="92" y1="90" x2="148" y2="90" stroke="#94A3B8" strokeWidth="2" />
          <line x1="92" y1="120" x2="148" y2="120" stroke="#94A3B8" strokeWidth="2" />
          <polygon points="120,94 108,114 132,114" fill={accent} />
          {/* Spill droplets and slick */}
          <path d="M148 128 Q174 128 184 152" stroke={accent} strokeWidth="4" fill="none" strokeLinecap="round" />
          <ellipse cx="214" cy="160" rx="58" ry="16" fill={accent} fillOpacity="0.45" />
          <ellipse cx="214" cy="160" rx="34" ry="8" fill={accent} fillOpacity="0.7" />
        </g>
      )}

      {scene === "generator_continuity" && (
        <g>
          {/* Mobile generator unit */}
          <rect x="78" y="82" width="96" height="68" rx="8" fill="#334155" stroke="#E2E8F0" strokeWidth="2.5" />
          <rect x="92" y="96" width="38" height="24" rx="3" fill="#0F172A" />
          <polygon points="113,99 105,110 112,110 108,118 119,107 112,107" fill={teal} />
          <line x1="142" y1="98" x2="162" y2="98" stroke="#94A3B8" strokeWidth="3" />
          <line x1="142" y1="108" x2="162" y2="108" stroke="#94A3B8" strokeWidth="3" />
          <line x1="142" y1="118" x2="162" y2="118" stroke="#94A3B8" strokeWidth="3" />
          {/* Cable to building */}
          <path d="M174 124 Q198 144 216 124" stroke={teal} strokeWidth="3.5" fill="none" />
          <rect x="216" y="76" width="54" height="74" rx="3" fill="#CBD5E1" />
          <rect x="226" y="90" width="14" height="14" fill="#FDE047" />
          <rect x="246" y="90" width="14" height="14" fill="#FDE047" />
          <rect x="226" y="112" width="14" height="14" fill="#FDE047" />
          <rect x="246" y="112" width="14" height="14" fill="#0F172A" />
        </g>
      )}

      {scene === "crisis_management" && (
        <g>
          {/* Command board / checklist */}
          <rect x="86" y="48" width="148" height="106" rx="8" fill="#1E293B" stroke="#94A3B8" strokeWidth="2.5" />
          <rect x="102" y="64" width="64" height="8" rx="2" fill={teal} />
          <circle cx="108" cy="92" r="6" fill={accent} />
          <rect x="122" y="88" width="92" height="7" rx="2" fill="#CBD5E1" />
          <circle cx="108" cy="114" r="6" fill={teal} />
          <rect x="122" y="110" width="76" height="7" rx="2" fill="#94A3B8" />
          <circle cx="108" cy="136" r="6" fill={teal} />
          <rect x="122" y="132" width="84" height="7" rx="2" fill="#94A3B8" />
          {/* Coordination nodes */}
          <circle cx="54" cy="100" r="10" fill={accent} fillOpacity="0.8" />
          <circle cx="266" cy="100" r="10" fill={teal} fillOpacity="0.8" />
          <line x1="64" y1="100" x2="86" y2="100" stroke="#E2E8F0" strokeWidth="2" strokeDasharray="4 3" />
          <line x1="234" y1="100" x2="256" y2="100" stroke="#E2E8F0" strokeWidth="2" strokeDasharray="4 3" />
        </g>
      )}
    </svg>
  );
}
