"use client";

import React from "react";
import { resolveBowTieTheme } from "@/components/del3/BowTieDiagram";
import { BowTieStoryImage } from "@/lib/bowTieVisuals";
import { RosEvent } from "@/types/ros";

type SceneKind =
  | "rain_flood"
  | "landslide"
  | "water_supply"
  | "power_grid"
  | "telecom_fiber"
  | "cyber_attack"
  | "server_outage"
  | "fire_smoke"
  | "evacuation_health"
  | "transport_blocked"
  | "pollution_spill"
  | "security_sabotage"
  | "generator_continuity"
  | "crisis_management";

function pickScene(event: RosEvent, item: BowTieStoryImage): SceneKind {
  const text = `${item.caption} ${event.name} ${event.category}`.toLocaleLowerCase("nb-NO");
  const isCause = item.role === "årsak";

  if (/skred|ras|kvikkleire|stein|fjell|jord/.test(text)) return "landslide";
  if (/drikkevann|vannforsyning|kokevarsel|vannverk|vannledning/.test(text))
    return "water_supply";
  if (/flom|overvann|nedbør|regn|vassdrag|vannstand|stormflo|oversvøm|elv|ekstremvær|storm|orkan/.test(text))
    return "rain_flood";
  if (/forurens|utslipp|olje|kjemikal|gass|avfall/.test(text)) return "pollution_spill";
  if (/sabotasje|drone|terror|trussel|kriminalitet|tilsiktet|sikkerhetspolit|spionasje/.test(text))
    return "security_sabotage";
  if (/phishing|cyber|dataangrep|løsepenge|hacking|innbrudd|kompromitt/.test(text))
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
    if (item.slotLabel === "Konsekvens 1") return "water_supply";
    return "generator_continuity";
  }
  if (theme === "cyber") {
    if (item.slotLabel === "Årsak 1") return "cyber_attack";
    if (item.slotLabel === "Årsak 2") return "server_outage";
    if (item.slotLabel === "Konsekvens 1") return "server_outage";
    return "crisis_management";
  }
  if (item.slotLabel === "Årsak 1") return "fire_smoke";
  if (item.slotLabel === "Årsak 2") return "security_sabotage";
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

  // Flat solid colors only: neutral slate canvas behind, green/yellow/red inside artwork
  const green = "#10B981";
  const greenDark = "#059669";
  const yellow = "#F59E0B";
  const yellowBright = "#FACC15";
  const red = "#EF4444";
  const redDark = "#B91C1C";
  const accent = isCause ? yellow : red;

  return (
    <svg
      viewBox="0 0 320 200"
      role="img"
      aria-label={item.alt || item.caption}
      className="block aspect-[16/10] w-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Clean flat neutral background */}
      <rect width="320" height="200" fill="#F8FAFC" />

      {/* Subtle neutral blueprint grid */}
      <g stroke="#CBD5E1" strokeOpacity="0.45" strokeWidth="0.8">
        <line x1="0" y1="40" x2="320" y2="40" />
        <line x1="0" y1="80" x2="320" y2="80" />
        <line x1="0" y1="120" x2="320" y2="120" />
        <line x1="0" y1="160" x2="320" y2="160" />
        <line x1="64" y1="0" x2="64" y2="200" />
        <line x1="128" y1="0" x2="128" y2="200" />
        <line x1="192" y1="0" x2="192" y2="200" />
        <line x1="256" y1="0" x2="256" y2="200" />
      </g>

      {/* Neutral pill with colorful Cause/Consequence direction icon top-right */}
      <g transform="translate(274, 12)">
        <rect x="0" y="0" width="34" height="22" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
        {isCause ? (
          <g>
            <circle cx="9.5" cy="11" r="3" fill={green} />
            <path d="M15 11 H25 M21.5 7.5 L25.5 11 L21.5 14.5" stroke={yellow} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ) : (
          <g>
            <circle cx="17" cy="11" r="3.4" fill={red} />
            <circle cx="17" cy="11" r="7.2" stroke={yellow} strokeWidth="1.4" strokeDasharray="2.5 2" />
          </g>
        )}
      </g>

      {/* 1. RAIN & FLOOD */}
      {scene === "rain_flood" && (
        <g>
          {/* Storm cloud */}
          <path
            d="M78 62 C78 47 93 38 108 42 C117 29 144 29 155 42 C172 38 190 48 188 64 C199 68 197 84 182 84 H90 C74 84 70 71 78 62 Z"
            fill="#475569"
          />
          <polygon points="136,80 127,102 137,102 130,122 148,96 138,96" fill={yellowBright} stroke={yellow} strokeWidth="1.2" />
          <g stroke={green} strokeWidth="2.4" strokeLinecap="round">
            <line x1="96" y1="90" x2="88" y2="116" />
            <line x1="114" y1="90" x2="106" y2="120" />
            <line x1="160" y1="90" x2="152" y2="120" />
            <line x1="178" y1="90" x2="170" y2="114" />
          </g>
          {/* House & green tree */}
          <rect x="44" y="138" width="6" height="22" fill="#78350F" />
          <circle cx="47" cy="130" r="14" fill={green} />
          <polygon points="200,130 242,102 284,130" fill={redDark} />
          <rect x="210" y="130" width="64" height="42" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.8" />
          <rect x="220" y="138" width="14" height="14" rx="1.5" fill={yellowBright} stroke={yellow} strokeWidth="1" />
          <rect x="248" y="138" width="14" height="14" rx="1.5" fill={red} />
          <rect x="236" y="154" width="12" height="18" rx="1" fill="#334155" />
          {/* Rising flood water with green->yellow->red level gauge */}
          <path d="M0 158 Q40 144 80 158 T160 158 T240 158 T320 158 L320 200 L0 200 Z" fill="#0284C7" fillOpacity="0.82" />
          <path d="M0 172 Q40 162 80 172 T160 172 T240 172 T320 172 L320 200 L0 200 Z" fill="#38BDF8" fillOpacity="0.6" />
          <rect x="184" y="118" width="8" height="46" rx="3" fill="#FFFFFF" stroke="#475569" strokeWidth="1.2" />
          <rect x="186" y="148" width="4" height="14" fill={green} />
          <rect x="186" y="134" width="4" height="14" fill={yellowBright} />
          <rect x="186" y="120" width="4" height="14" fill={red} />
        </g>
      )}

      {/* 2. LANDSLIDE */}
      {scene === "landslide" && (
        <g>
          <polygon points="0,184 0,38 178,184" fill="#475569" />
          <polygon points="0,184 0,72 142,184" fill={greenDark} fillOpacity="0.85" />
          {/* Trajectory arrow in green -> yellow -> red */}
          <path d="M62 76 Q126 106 184 152" stroke={yellow} strokeWidth="4" strokeDasharray="7 4" fill="none" />
          <polygon points="186,154 174,151 181,141" fill={red} />
          {/* Rolling boulders */}
          <circle cx="110" cy="108" r="12" fill={yellow} stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="142" cy="132" r="10" fill={red} stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="168" cy="154" r="14" fill={redDark} stroke="#FFFFFF" strokeWidth="1.5" />
          {/* Threatened house */}
          <rect x="220" y="132" width="62" height="48" rx="2" fill="#FFFFFF" stroke="#475569" strokeWidth="1.8" />
          <polygon points="212,132 251,106 290,132" fill={red} />
          <rect x="232" y="144" width="13" height="13" rx="1.5" fill={yellowBright} />
          <rect x="256" y="144" width="13" height="13" rx="1.5" fill={green} />
          <rect x="0" y="180" width="320" height="20" fill="#CBD5E1" />
        </g>
      )}

      {/* 3. WATER SUPPLY */}
      {scene === "water_supply" && (
        <g>
          {/* Water tower & treatment plant */}
          <rect x="58" y="64" width="76" height="54" rx="10" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
          <rect x="64" y="76" width="64" height="36" rx="6" fill="#0284C7" fillOpacity="0.22" />
          <path d="M64 96 Q80 88 96 96 T128 96 V112 H64 Z" fill={green} />
          <line x1="76" y1="118" x2="70" y2="168" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <line x1="116" y1="118" x2="122" y2="168" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          {/* Pipeline with warning valve & leak */}
          <path d="M134 94 H218 V142 H276" stroke="#334155" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M134 94 H218 V142 H276" stroke={yellow} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="218" cy="116" r="14" fill={yellowBright} stroke={red} strokeWidth="2.5" />
          <line x1="218" y1="109" x2="218" y2="117" stroke={redDark} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="218" cy="121.5" r="1.6" fill={redDark} />
          {/* Droplet */}
          <path d="M262 76 C262 76 248 94 248 104 C248 112 254.2 118 262 118 C269.8 118 276 112 276 104 C276 94 262 76 262 76 Z" fill={red} />
          <circle cx="258" cy="103" r="3" fill="#FFFFFF" fillOpacity="0.7" />
        </g>
      )}

      {/* 4. POWER GRID */}
      {scene === "power_grid" && (
        <g>
          <g stroke="#334155" strokeWidth="2.6" fill="none" strokeLinejoin="round">
            <path d="M84 176 L104 56 L124 176" />
            <line x1="78" y1="82" x2="130" y2="82" />
            <line x1="84" y1="110" x2="124" y2="110" />
            <line x1="90" y1="140" x2="118" y2="140" />
            <path d="M206 176 L222 72 L238 176" />
            <line x1="200" y1="96" x2="244" y2="96" />
            <line x1="206" y1="126" x2="238" y2="126" />
          </g>
          <path d="M130 82 Q154 108 162 104" stroke={green} strokeWidth="3" fill="none" />
          <path d="M182 108 Q196 116 200 96" stroke={red} strokeWidth="3" fill="none" />
          <circle cx="172" cy="96" r="28" fill={yellowBright} fillOpacity="0.25" />
          <polygon points="174,50 152,98 170,98 156,140 196,84 175,84" fill={yellow} stroke={red} strokeWidth="2" strokeLinejoin="round" />
          <rect x="0" y="176" width="320" height="24" fill="#CBD5E1" />
        </g>
      )}

      {/* 5. TELECOM & FIBER */}
      {scene === "telecom_fiber" && (
        <g>
          <path d="M84 174 L104 54 L124 174" stroke="#334155" strokeWidth="3" fill="none" />
          <line x1="92" y1="126" x2="116" y2="126" stroke="#334155" strokeWidth="2" />
          <line x1="96" y1="96" x2="112" y2="96" stroke="#334155" strokeWidth="2" />
          <circle cx="104" cy="50" r="6" fill={green} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M84 36 A26 26 0 0 0 84 68" stroke={green} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M74 30 A36 36 0 0 0 74 74" stroke={yellow} strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M124 36 A26 26 0 0 1 124 68" stroke={green} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M134 30 A36 36 0 0 1 134 74" stroke={yellow} strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* Fiber break */}
          <path d="M142 140 H198" stroke={green} strokeWidth="6" strokeLinecap="round" />
          <path d="M224 140 H286" stroke={red} strokeWidth="6" strokeLinecap="round" />
          <circle cx="211" cy="140" r="16" fill={yellowBright} fillOpacity="0.45" stroke={red} strokeWidth="1.8" />
          <path d="M204 132 L218 148 M218 132 L204 148" stroke={redDark} strokeWidth="3" strokeLinecap="round" />
          <rect x="0" y="174" width="320" height="26" fill="#CBD5E1" />
        </g>
      )}

      {/* 6. CYBER ATTACK */}
      {scene === "cyber_attack" && (
        <g>
          <rect x="58" y="52" width="144" height="94" rx="8" fill="#1E293B" stroke="#475569" strokeWidth="2.2" />
          <rect x="58" y="52" width="144" height="16" rx="7" fill="#334155" />
          <circle cx="70" cy="60" r="2.8" fill={red} />
          <circle cx="80" cy="60" r="2.8" fill={yellowBright} />
          <circle cx="90" cy="60" r="2.8" fill={green} />
          <rect x="44" y="148" width="172" height="10" rx="4" fill="#94A3B8" />
          <rect x="72" y="80" width="60" height="7" rx="2" fill={green} />
          <rect x="72" y="95" width="92" height="7" rx="2" fill={yellowBright} />
          <rect x="72" y="110" width="76" height="7" rx="2" fill={yellow} />
          <rect x="72" y="125" width="52" height="7" rx="2" fill={red} />
          {/* Colorful alert shield */}
          <path d="M240 56 L276 69 V104 C276 127 258 142 240 150 C222 142 204 127 204 104 V69 Z" fill={red} stroke="#FFFFFF" strokeWidth="2.4" />
          <line x1="240" y1="80" x2="240" y2="108" stroke={yellowBright} strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="240" cy="121" r="3.5" fill="#FFFFFF" />
        </g>
      )}

      {/* 7. SERVER OUTAGE */}
      {scene === "server_outage" && (
        <g>
          <rect x="78" y="44" width="74" height="122" rx="6" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
          <rect x="168" y="44" width="74" height="122" rx="6" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
          {[58, 82, 106, 130].map((y, idx) => (
            <g key={y}>
              <rect x="88" y={y} width="54" height="16" rx="3" fill="#1E293B" />
              <circle cx="98" cy={y + 8} r="3.2" fill={idx === 0 ? green : idx === 1 ? yellowBright : red} />
              <rect x="108" y={y + 6} width="26" height="4" rx="1" fill="#64748B" />
              <rect x="178" y={y} width="54" height="16" rx="3" fill="#1E293B" />
              <circle cx="188" cy={y + 8} r="3.2" fill={idx === 0 ? green : idx === 1 ? yellow : red} />
              <rect x="198" y={y + 6} width="26" height="4" rx="1" fill="#64748B" />
            </g>
          ))}
          <polygon points="160,76 138,116 182,116" fill={yellow} stroke={red} strokeWidth="2.4" strokeLinejoin="round" />
          <line x1="160" y1="89" x2="160" y2="103" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
          <circle cx="160" cy="109" r="2.2" fill="#1E293B" />
        </g>
      )}

      {/* 8. FIRE & SMOKE */}
      {scene === "fire_smoke" && (
        <g>
          <circle cx="138" cy="52" r="20" fill="#94A3B8" fillOpacity="0.65" />
          <circle cx="166" cy="42" r="24" fill="#CBD5E1" fillOpacity="0.7" />
          <circle cx="194" cy="56" r="18" fill="#94A3B8" fillOpacity="0.55" />
          <rect x="88" y="98" width="144" height="76" rx="4" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
          <rect x="102" y="112" width="22" height="18" rx="2" fill={yellowBright} />
          <rect x="196" y="112" width="22" height="18" rx="2" fill={green} />
          <rect x="102" y="140" width="22" height="18" rx="2" fill={red} fillOpacity="0.8" />
          <rect x="196" y="140" width="22" height="18" rx="2" fill={yellow} />
          {/* Multi-layered bright flame */}
          <path d="M160 72 C180 94 188 118 178 142 C170 156 150 156 142 142 C132 120 144 94 160 72 Z" fill={red} />
          <path d="M160 92 C173 108 176 124 170 139 C165 148 155 148 150 139 C144 124 148 108 160 92 Z" fill={yellow} />
          <path d="M160 112 C166 120 168 130 164 139 C162 143 158 143 156 139 C152 130 154 120 160 112 Z" fill={yellowBright} />
          <rect x="0" y="174" width="320" height="26" fill="#CBD5E1" />
        </g>
      )}

      {/* 9. EVACUATION & HEALTH */}
      {scene === "evacuation_health" && (
        <g>
          <path d="M110 46 L154 62 V106 C154 137 134 155 110 164 C86 155 66 137 66 106 V62 Z" fill="#FFFFFF" stroke={greenDark} strokeWidth="2.4" />
          <rect x="103" y="82" width="14" height="40" rx="2.5" fill={red} />
          <rect x="90" y="95" width="40" height="14" rx="2.5" fill={red} />
          <path d="M168 104 H208 M196 92 L208 104 L196 116" stroke={yellow} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="216,100 252,72 288,100" fill={green} />
          <rect x="224" y="100" width="56" height="48" rx="3" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
          <rect x="244" y="120" width="16" height="28" rx="2" fill={greenDark} />
          <circle cx="252" cy="87" r="4.5" fill={yellowBright} />
        </g>
      )}

      {/* 10. TRANSPORT BLOCKED */}
      {scene === "transport_blocked" && (
        <g>
          <polygon points="52,182 128,68 192,68 268,182" fill="#475569" />
          <line x1="160" y1="78" x2="160" y2="174" stroke={yellowBright} strokeWidth="3.5" strokeDasharray="10 8" />
          <circle cx="108" cy="102" r="6" fill={yellowBright} stroke={yellow} strokeWidth="2" />
          <circle cx="212" cy="102" r="6" fill={yellowBright} stroke={yellow} strokeWidth="2" />
          <rect x="92" y="112" width="136" height="24" rx="4" fill={red} stroke="#FFFFFF" strokeWidth="2" />
          <line x1="114" y1="112" x2="104" y2="136" stroke="#FFFFFF" strokeWidth="5.5" />
          <line x1="146" y1="112" x2="136" y2="136" stroke="#FFFFFF" strokeWidth="5.5" />
          <line x1="178" y1="112" x2="168" y2="136" stroke="#FFFFFF" strokeWidth="5.5" />
          <line x1="210" y1="112" x2="200" y2="136" stroke="#FFFFFF" strokeWidth="5.5" />
          <line x1="110" y1="136" x2="110" y2="166" stroke="#334155" strokeWidth="4.5" />
          <line x1="210" y1="136" x2="210" y2="166" stroke="#334155" strokeWidth="4.5" />
          {/* Detour sign */}
          <rect x="244" y="64" width="26" height="26" rx="4" fill={green} stroke="#FFFFFF" strokeWidth="1.8" />
          <path d="M251 77 H263 M259 73 L263 77 L259 81" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {/* 11. POLLUTION SPILL */}
      {scene === "pollution_spill" && (
        <g>
          <rect x="82" y="58" width="62" height="88" rx="8" fill="#334155" stroke="#1E293B" strokeWidth="2" />
          <line x1="82" y1="84" x2="144" y2="84" stroke={yellowBright} strokeWidth="3" />
          <line x1="82" y1="118" x2="144" y2="118" stroke={yellowBright} strokeWidth="3" />
          <polygon points="113,89 100,112 126,112" fill={yellowBright} stroke={red} strokeWidth="1.6" />
          <line x1="113" y1="96" x2="113" y2="104" stroke={redDark} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="113" cy="108" r="1.4" fill={redDark} />
          {/* Spill into green nature */}
          <path d="M144 126 Q172 126 184 152" stroke={red} strokeWidth="5" fill="none" strokeLinecap="round" />
          <ellipse cx="218" cy="160" rx="64" ry="18" fill={yellow} fillOpacity="0.6" />
          <ellipse cx="218" cy="160" rx="38" ry="10" fill={red} fillOpacity="0.82" />
          <circle cx="268" cy="126" r="14" fill={green} />
          <rect x="265" y="138" width="6" height="16" fill="#78350F" />
        </g>
      )}

      {/* 12. SECURITY & SABOTAGE */}
      {scene === "security_sabotage" && (
        <g>
          {/* Radar perimeter */}
          <circle cx="160" cy="104" r="56" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
          <circle cx="160" cy="104" r="38" stroke={green} strokeWidth="1.8" strokeDasharray="4 3" />
          <circle cx="160" cy="104" r="20" stroke={yellow} strokeWidth="1.8" />
          <line x1="160" y1="48" x2="160" y2="160" stroke="#CBD5E1" strokeWidth="1.2" />
          <line x1="104" y1="104" x2="216" y2="104" stroke="#CBD5E1" strokeWidth="1.2" />
          {/* Sweep sector */}
          <path d="M160 104 L198 66 A54 54 0 0 1 214 104 Z" fill={red} fillOpacity="0.28" />
          {/* Detected threat blip */}
          <circle cx="192" cy="84" r="8" fill={red} stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="136" cy="126" r="6" fill={green} stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="160" cy="104" r="5.5" fill={yellow} stroke="#1E293B" strokeWidth="1.5" />
        </g>
      )}

      {/* 13. GENERATOR & CONTINUITY */}
      {scene === "generator_continuity" && (
        <g>
          <rect x="68" y="76" width="102" height="74" rx="8" fill="#FFFFFF" stroke="#334155" strokeWidth="2.2" />
          <rect x="82" y="90" width="42" height="28" rx="4" fill="#1E293B" />
          <polygon points="105,93 96,107 104,107 100,116 112,103 104,103" fill={yellowBright} />
          <line x1="136" y1="95" x2="158" y2="95" stroke={green} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="136" y1="105" x2="158" y2="105" stroke={yellow} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="136" y1="115" x2="158" y2="115" stroke={red} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="90" cy="134" r="4" fill={green} />
          <path d="M170 124 Q194 146 216 124" stroke={green} strokeWidth="4" fill="none" strokeLinecap="round" />
          <rect x="216" y="70" width="60" height="80" rx="4" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
          <rect x="226" y="84" width="15" height="15" rx="2" fill={yellowBright} />
          <rect x="249" y="84" width="15" height="15" rx="2" fill={green} />
          <rect x="226" y="107" width="15" height="15" rx="2" fill={yellowBright} />
          <rect x="249" y="107" width="15" height="15" rx="2" fill={red} />
          <rect x="240" y="130" width="12" height="20" rx="1.5" fill="#334155" />
        </g>
      )}

      {/* 14. CRISIS MANAGEMENT */}
      {scene === "crisis_management" && (
        <g>
          <rect x="82" y="44" width="156" height="114" rx="8" fill="#FFFFFF" stroke="#334155" strokeWidth="2.2" />
          <rect x="82" y="44" width="156" height="18" rx="7" fill="#1E293B" />
          <rect x="96" y="50" width="20" height="6" rx="2" fill={green} />
          <rect x="120" y="50" width="20" height="6" rx="2" fill={yellowBright} />
          <rect x="144" y="50" width="20" height="6" rx="2" fill={red} />
          <circle cx="104" cy="84" r="7" fill={red} />
          <rect x="118" y="80" width="100" height="8" rx="2" fill="#334155" />
          <circle cx="104" cy="108" r="7" fill={yellow} />
          <rect x="118" y="104" width="84" height="8" rx="2" fill="#64748B" />
          <circle cx="104" cy="132" r="7" fill={green} />
          <rect x="118" y="128" width="92" height="8" rx="2" fill="#94A3B8" />
          <circle cx="46" cy="100" r="12" fill={accent} stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="274" cy="100" r="12" fill={green} stroke="#FFFFFF" strokeWidth="2" />
          <line x1="58" y1="100" x2="82" y2="100" stroke="#475569" strokeWidth="2.2" strokeDasharray="4 3" />
          <line x1="238" y1="100" x2="262" y2="100" stroke="#475569" strokeWidth="2.2" strokeDasharray="4 3" />
        </g>
      )}
    </svg>
  );
}
