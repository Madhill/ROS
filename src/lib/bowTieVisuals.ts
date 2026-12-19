import { resolveBowTieTheme } from "@/components/del3/BowTieDiagram";
import { SOCIETAL_VALUE_GROUPS } from "@/data/dsbReference";
import { RosEvent } from "@/types/ros";

export interface BowTieStoryImage {
  id: string;
  role: "årsak" | "konsekvens";
  slotLabel: string;
  src: string;
  alt: string;
  caption: string;
}

type ThemeKey = "nature" | "infra" | "cyber" | "fire-health";

interface ThemeImageTemplate {
  causes: [
    { src: string; alt: string; fallbackCaption: string },
    { src: string; alt: string; fallbackCaption: string },
  ];
  consequences: [
    { src: string; alt: string; fallbackCaption: string },
    { src: string; alt: string; fallbackCaption: string },
  ];
}

const THEME_TEMPLATES: Record<ThemeKey, ThemeImageTemplate> = {
  nature: {
    causes: [
      {
        src: "/images/bowtie-cc/nature-cause-1.jpg",
        alt: "Kraftig regnvær og vannmettede fjellsider som utløsende naturårsak",
        fallbackCaption: "Intens nedbør, vannmetning og klimapåslag i nedbørsfelt",
      },
      {
        src: "/images/bowtie-cc/nature-cause-2.jpg",
        alt: "Overbelastede stikkrenner og stigende vannstand i vassdrag",
        fallbackCaption: "Begrenset overvannskapasitet og høy vannføring i vassdrag",
      },
    ],
    consequences: [
      {
        src: "/images/bowtie-cc/nature-cons-1.jpg",
        alt: "Oversvømt og skredrammet vei ved norsk bebyggelse",
        fallbackCaption: "Brudd i fremkommelighet, skade på infrastruktur og isolerte soner",
      },
      {
        src: "/images/bowtie-cc/nature-cons-2.jpg",
        alt: "Norsk beredskapsmannskap ved flomrammet bebyggelse",
        fallbackCaption: "Evakuering, skadebegrensning og omfattende gjenoppbygging",
      },
    ],
  },
  infra: {
    causes: [
      {
        src: "/images/bowtie-cc/infra-cause-1.jpg",
        alt: "Ising og uvær mot høyspent kraftnett i nordisk vinterlys",
        fallbackCaption: "Ekstrem værbelastning eller komponentfeil i overføringsnett",
      },
      {
        src: "/images/bowtie-cc/infra-cause-2.jpg",
        alt: "Skadet fibergrøft og strømløs basestasjon i terreng",
        fallbackCaption: "Kabelbrudd eller begrenset batterireserve i telekom og forsyning",
      },
    ],
    consequences: [
      {
        src: "/images/bowtie-cc/infra-cons-1.jpg",
        alt: "Mørklagt norsk nabolag under langvarig strømbrudd vinterstid",
        fallbackCaption: "Samtidig bortfall av lys, varme, elektronisk betaling og ekom",
      },
      {
        src: "/images/bowtie-cc/infra-cons-2.jpg",
        alt: "Mobilt nødstrømsaggregat tilkoblet kommunalt bygg",
        fallbackCaption: "Behov for nødstrøm, drivstofflogistikk og kontinuitetsdrift",
      },
    ],
  },
  cyber: {
    causes: [
      {
        src: "/images/bowtie-cc/cyber-cause-1.jpg",
        alt: "Digitalt innbrudd og kompromittering på arbeidsstasjon",
        fallbackCaption: "Phishing, kompromitterte kontoer eller målrettet innbrudd",
      },
      {
        src: "/images/bowtie-cc/cyber-cause-2.jpg",
        alt: "Serverrom med varsellamper og nettverksrack",
        fallbackCaption: "Sårbarhet i kjernesystemer, ekstern tilgang eller leverandørledd",
      },
    ],
    consequences: [
      {
        src: "/images/bowtie-cc/cyber-cons-1.jpg",
        alt: "Mørklagte skjermer og driftsstans på nordisk kontor",
        fallbackCaption: "Utilgjengelige fagsystemer, stans i tjenesteyting og driftsavbrudd",
      },
      {
        src: "/images/bowtie-cc/cyber-cons-2.jpg",
        alt: "Kriseledelse som koordinerer manuelle nødrutiner rundt møtebord",
        fallbackCaption: "Overgang til manuelle nødrutiner, forensikk og krisehåndtering",
      },
    ],
  },
  "fire-health": {
    causes: [
      {
        src: "/images/bowtie-cc/fire-cause-1.jpg",
        alt: "Varmgang og røykutvikling i elektrisk tavle i teknisk rom",
        fallbackCaption: "Teknisk feil, varmgang eller svikt i sikkerhetsbarrierer",
      },
      {
        src: "/images/bowtie-cc/fire-cause-2.jpg",
        alt: "Røykutvikling fra takkonstruksjon på nordisk næringsbygg",
        fallbackCaption: "Rask brann- eller hendelsesutvikling med røykspredning",
      },
    ],
    consequences: [
      {
        src: "/images/bowtie-cc/fire-cons-1.jpg",
        alt: "Nordisk brannvesen i innsats med slokkeutstyr ved bygg",
        fallbackCaption: "Akutt evakuering, nødetatinnsats og fare for liv og helse",
      },
      {
        src: "/images/bowtie-cc/fire-cons-2.jpg",
        alt: "Avsperret inngang med skadebegrensning og teknisk inspeksjon",
        fallbackCaption: "Direkte materielle skader, sanering og behov for erstatningsdrift",
      },
    ],
  },
};

function truncateText(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trim()}…`;
}

function getTopConsequenceRationale(event: RosEvent): string | undefined {
  let bestScore = 0;
  let bestText: string | undefined;
  for (const group of SOCIETAL_VALUE_GROUPS) {
    for (const typeKey of group.types) {
      const entry = event.consequence.entries[typeKey];
      if (entry && entry.score >= bestScore && entry.rationale.trim()) {
        bestScore = entry.score;
        bestText = entry.rationale.trim();
      }
    }
  }
  return bestText;
}

export function getEventCauseConsequenceImages(
  event: RosEvent
): BowTieStoryImage[] {
  const theme = resolveBowTieTheme(event);
  const tpl = THEME_TEMPLATES[theme];

  const cause1 =
    event.contributingFactors[0]?.trim() || tpl.causes[0].fallbackCaption;
  const cause2 =
    event.contributingFactors[1]?.trim() ||
    event.existingMeasures.trim() ||
    tpl.causes[1].fallbackCaption;

  const cons1 =
    event.vulnerability.cascadingEffects.trim() ||
    getTopConsequenceRationale(event) ||
    tpl.consequences[0].fallbackCaption;
  const cons2 =
    event.consequence.overallRationale.trim() ||
    event.vulnerability.overallSummary.trim() ||
    tpl.consequences[1].fallbackCaption;

  return [
    {
      id: `${event.id}-c1`,
      role: "årsak",
      slotLabel: "Årsak 1",
      src: tpl.causes[0].src,
      alt: tpl.causes[0].alt,
      caption: truncateText(cause1, 115),
    },
    {
      id: `${event.id}-c2`,
      role: "årsak",
      slotLabel: "Årsak 2",
      src: tpl.causes[1].src,
      alt: tpl.causes[1].alt,
      caption: truncateText(cause2, 115),
    },
    {
      id: `${event.id}-k1`,
      role: "konsekvens",
      slotLabel: "Konsekvens 1",
      src: tpl.consequences[0].src,
      alt: tpl.consequences[0].alt,
      caption: truncateText(cons1, 115),
    },
    {
      id: `${event.id}-k2`,
      role: "konsekvens",
      slotLabel: "Konsekvens 2",
      src: tpl.consequences[1].src,
      alt: tpl.consequences[1].alt,
      caption: truncateText(cons2, 115),
    },
  ];
}
