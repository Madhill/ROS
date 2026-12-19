import {
  ActorCategory,
  ConsequenceTypeKey,
  CriticalFunction,
  CustomThresholdMap,
  KnowledgeSourceItem,
  ProbabilityLevel,
  SizeProfile,
  SocietalValueKey,
} from "@/types/ros";

export interface ProbabilityScaleItem {
  level: ProbabilityLevel;
  code: "A" | "B" | "C" | "D" | "E";
  label: string;
  range: string;
  description: string;
}

export const PROBABILITY_SCALE: ProbabilityScaleItem[] = [
  {
    level: 1,
    code: "A",
    label: "Svært lav",
    range: "< 10 %",
    description: "Svært lite trolig i løpet av 100 år (sjeldnere enn ca. 1 gang per 1 000 år)",
  },
  {
    level: 2,
    code: "B",
    label: "Lav",
    range: "10–39 %",
    description: "Lite trolig i løpet av 100 år (årlig sannsynlighet ca. 0,1–0,5 %)",
  },
  {
    level: 3,
    code: "C",
    label: "Middels",
    range: "40–69 %",
    description: "Moderat trolig i løpet av 100 år (årlig sannsynlighet ca. 0,5–1,2 %)",
  },
  {
    level: 4,
    code: "D",
    label: "Høy",
    range: "70–90 %",
    description: "Trolig i løpet av 100 år (årlig sannsynlighet ca. 1,2–2,3 %)",
  },
  {
    level: 5,
    code: "E",
    label: "Svært høy",
    range: "> 90 %",
    description: "Svært trolig i løpet av 100 år (årlig sannsynlighet over ca. 2,3 %)",
  },
];

export const CONSEQUENCE_LABELS: Record<number, string> = {
  0: "Ingen / ikke relevant",
  1: "Svært små",
  2: "Små",
  3: "Middels",
  4: "Store",
  5: "Svært store",
};

export const OVERALL_CONSEQUENCE_LABELS: Record<number, string> = {
  1: "Svært lav",
  2: "Lav",
  3: "Middels",
  4: "Høy",
  5: "Svært høy",
};

export const DSB_ANNUAL_TO_100Y_TABLE: { annual: number; hundredYear: number }[] = [
  { annual: 0.01, hundredYear: 1.0 },
  { annual: 0.1, hundredYear: 9.5 },
  { annual: 0.2, hundredYear: 18.1 },
  { annual: 0.3, hundredYear: 26.0 },
  { annual: 0.4, hundredYear: 33.0 },
  { annual: 0.5, hundredYear: 39.4 },
  { annual: 1.0, hundredYear: 63.4 },
  { annual: 1.5, hundredYear: 75.1 },
  { annual: 2.0, hundredYear: 86.7 },
  { annual: 3.0, hundredYear: 95.2 },
  { annual: 5.0, hundredYear: 99.4 },
];

export interface ConsequenceTypeDefinition {
  key: ConsequenceTypeKey;
  societalValue: SocietalValueKey;
  societalValueLabel: string;
  label: string;
  shortLabel: string;
  description: string;
  helperMatrixType?: "samfunnsstabilitet" | "naturmiljo" | "kulturmiljo";
}

export const CONSEQUENCE_TYPES: ConsequenceTypeDefinition[] = [
  {
    key: "dodsfall",
    societalValue: "livOgHelse",
    societalValueLabel: "Liv og helse",
    label: "Dødsfall",
    shortLabel: "Dødsfall",
    description: "Antall dødsfall som direkte følge av hendelsen (f.eks. innen ett år).",
  },
  {
    key: "skaderSykdom",
    societalValue: "livOgHelse",
    societalValueLabel: "Liv og helse",
    label: "Skader og sykdom",
    shortLabel: "Skader/sykdom",
    description: "Alvorlig skadde og syke (f.eks. med behov for sykehusinnleggelse).",
  },
  {
    key: "grunnleggendeBehov",
    societalValue: "samfunnsstabilitet",
    societalValueLabel: "Samfunnsstabilitet",
    label: "Manglende dekning av grunnleggende behov",
    shortLabel: "Grunnleggende behov",
    description:
      "Mangelfull tilgang til mat, drikkevann, varme og medisiner på hjemstedet som følge av hendelsen.",
    helperMatrixType: "samfunnsstabilitet",
  },
  {
    key: "dagligliv",
    societalValue: "samfunnsstabilitet",
    societalValueLabel: "Samfunnsstabilitet",
    label: "Forstyrrelser i dagliglivet",
    shortLabel: "Dagliglivet",
    description:
      "Svikt i strømforsyning, elektronisk kommunikasjon/IKT og tilgang til transport, jobb, butikker og skole.",
    helperMatrixType: "samfunnsstabilitet",
  },
  {
    key: "naturmiljo",
    societalValue: "naturOgMiljo",
    societalValueLabel: "Natur og miljø",
    label: "Langtidsskader – naturmiljø",
    shortLabel: "Naturmiljø",
    description:
      "Forringelse av naturmiljø ved forurensning av sjø/vassdrag eller naturhendelser (utbredelse × varighet).",
    helperMatrixType: "naturmiljo",
  },
  {
    key: "kulturmiljo",
    societalValue: "naturOgMiljo",
    societalValueLabel: "Natur og miljø",
    label: "Langtidsskader – kulturmiljø",
    shortLabel: "Kulturmiljø",
    description:
      "Forringelse av kulturminner og kulturmiljø vurdert etter fredningsstatus/verneverdi og grad av ødeleggelse.",
    helperMatrixType: "kulturmiljo",
  },
  {
    key: "direkteOkonomi",
    societalValue: "materielleVerdier",
    societalValueLabel: "Materielle verdier",
    label: "Direkte økonomiske tap",
    shortLabel: "Direkte økon. tap",
    description:
      "Skade på eiendom og infrastruktur, inkludert utgifter til reparasjon og normalisering.",
  },
  {
    key: "indirekteOkonomi",
    societalValue: "materielleVerdier",
    societalValueLabel: "Materielle verdier",
    label: "Indirekte økonomiske tap",
    shortLabel: "Indirekte økon. tap",
    description:
      "Tap av produksjon og inntjening, redusert driftsevne, skadet omdømme og transportproblemer.",
  },
];

export const SOCIETAL_VALUE_GROUPS: {
  key: SocietalValueKey;
  label: string;
  types: ConsequenceTypeKey[];
}[] = [
  {
    key: "livOgHelse",
    label: "Liv og helse",
    types: ["dodsfall", "skaderSykdom"],
  },
  {
    key: "samfunnsstabilitet",
    label: "Samfunnsstabilitet",
    types: ["grunnleggendeBehov", "dagligliv"],
  },
  {
    key: "naturOgMiljo",
    label: "Natur og miljø",
    types: ["naturmiljo", "kulturmiljo"],
  },
  {
    key: "materielleVerdier",
    label: "Materielle verdier",
    types: ["direkteOkonomi", "indirekteOkonomi"],
  },
];

/**
 * Exact DSB Vedlegg 3 thresholds (s. 47–50) per municipality size profile.
 * Index 0..5 corresponds to ConsequenceScore 0..5.
 */
export const PRESET_THRESHOLDS: Record<Exclude<SizeProfile, "egendefinert">, CustomThresholdMap> = {
  liten: {
    dodsfall: ["0", "—", "—", "1", "2", "> 2"],
    skaderSykdom: ["0", "1", "2", "3–4", "5–10", "> 10"],
    direkteOkonomi: [
      "< 0,2 mill. kr",
      "0,2–2,5 mill. kr",
      "2,5–5 mill. kr",
      "5–10 mill. kr",
      "10–15 mill. kr",
      "> 15 mill. kr",
    ],
    indirekteOkonomi: [
      "< 0,2 mill. kr",
      "0,2–2,5 mill. kr",
      "2,5–5 mill. kr",
      "5–10 mill. kr",
      "10–15 mill. kr",
      "> 15 mill. kr",
    ],
  },
  middels: {
    dodsfall: ["0", "—", "1", "2", "3–5", "> 5"],
    skaderSykdom: ["0", "1–2", "3–5", "6–12", "13–25", "> 25"],
    direkteOkonomi: [
      "< 2 mill. kr",
      "2–25 mill. kr",
      "25–50 mill. kr",
      "50–100 mill. kr",
      "100–150 mill. kr",
      "> 150 mill. kr",
    ],
    indirekteOkonomi: [
      "< 2 mill. kr",
      "2–25 mill. kr",
      "25–50 mill. kr",
      "50–100 mill. kr",
      "100–150 mill. kr",
      "> 150 mill. kr",
    ],
  },
  stor: {
    dodsfall: ["0", "1", "2–3", "4–6", "7–10", "> 10"],
    skaderSykdom: ["0", "1–5", "6–12", "13–25", "26–50", "> 50"],
    direkteOkonomi: [
      "< 20 mill. kr",
      "20–250 mill. kr",
      "250–500 mill. kr",
      "500 mill.–1 mrd. kr",
      "1–1,5 mrd. kr",
      "> 1,5 mrd. kr",
    ],
    indirekteOkonomi: [
      "< 20 mill. kr",
      "20–250 mill. kr",
      "250–500 mill. kr",
      "500 mill.–1 mrd. kr",
      "1–1,5 mrd. kr",
      "> 1,5 mrd. kr",
    ],
  },
};

export const SAMFUNNSSTABILITET_MATRIX = {
  rows: ["> 10 døgn", "5–10 døgn", "2–5 døgn", "1–2 døgn", "< 1 døgn"],
  cols: ["≤ 1 %", "1–5 %", "5–10 %", "10–20 %", "> 20 %"],
  scores: [
    [2, 3, 4, 5, 5],
    [1, 2, 3, 4, 5],
    [1, 1, 2, 3, 4],
    [0, 1, 1, 2, 3],
    [0, 0, 1, 1, 2],
  ] as const,
};

export const NATURMILJO_MATRIX = {
  rows: ["> 10 år", "3–10 år", "< 3 år"],
  cols: ["< 3 km", "3–30 km", "30–100 km", "100–300 km", "> 300 km"],
  scores: [
    [2, 3, 4, 5, 5],
    [2, 2, 3, 4, 5],
    [1, 1, 2, 3, 4],
  ] as const,
};

export const KULTURMILJO_MATRIX = {
  rows: ["Uopprettelig", "Alvorlig", "Begrenset"],
  cols: [
    "Verneverdige kulturminner",
    "Verneverdige kulturmiljø",
    "Fredete kulturminner",
    "Fredete kulturmiljø",
  ],
  scores: [
    [2, 3, 4, 5],
    [1, 2, 3, 4],
    [1, 1, 2, 3],
  ] as const,
};

/**
 * DSBs 13 kritiske samfunnsfunksjoner og -tjenester (Tabell 3 / Figur 17 & 18)
 */
export const DEFAULT_CRITICAL_FUNCTIONS: CriticalFunction[] = [
  {
    id: "cf-1",
    number: 1,
    name: "Forsyning av mat, varme og medisiner",
    description: "Sikre tilgang på dagligvarer, oppvarming og livsviktige legemidler.",
    owner: "Næringsliv / Apotek / Helse",
    active: true,
    isDefault: true,
  },
  {
    id: "cf-2",
    number: 2,
    name: "Evne til å ta imot evakuerte",
    description: "Etablering og drift av evakuerte- og pårørendesenter (EPS), innkvartering og forpleining.",
    owner: "Beredskapsledelse / Frivillige",
    active: true,
    isDefault: true,
  },
  {
    id: "cf-3",
    number: 3,
    name: "Forsyning av energi",
    description: "Kraftforsyning, lokal strømnettdrift, fjernvarme og nødstrømskapasitet.",
    owner: "Nettselskap / Energileverandør",
    active: true,
    isDefault: true,
  },
  {
    id: "cf-4",
    number: 4,
    name: "Forsyning av drivstoff",
    description: "Tilgang til diesel/bensin og lading for beredskapskjøretøy, aggregater og transport.",
    owner: "Drivstoffleverandør / Kommunalteknikk",
    active: true,
    isDefault: true,
  },
  {
    id: "cf-5",
    number: 5,
    name: "Elektronisk kommunikasjon og IKT",
    description: "Mobilnett, internett, fastnett, nødnett og kritiske IKT-/fagsystemer.",
    owner: "Ekom-tilbydere / IKT-avdeling",
    active: true,
    isDefault: true,
  },
  {
    id: "cf-6",
    number: 6,
    name: "Drikkevann og avløpshåndtering",
    description: "Sikker leveranse av hygienisk betryggende drikkevann, slokkevann og avløpshåndtering.",
    owner: "Vann- og avløpsenhet",
    active: true,
    isDefault: true,
  },
  {
    id: "cf-7",
    number: 7,
    name: "Oppfølging av særlig sårbare grupper",
    description: "Hjemmeboende eldre, brukere med omsorgsbehov, barn/unge og psykososialt kriseteam.",
    owner: "Helse og omsorg / Kriseteam",
    active: true,
    isDefault: true,
  },
  {
    id: "cf-8",
    number: 8,
    name: "Fremkommelighet og transport",
    description: "Vei, bruer, kollektivtransport, bane, sjø og tilgang for utrykningskjøretøy.",
    owner: "Veimyndighet / Samferdsel",
    active: true,
    isDefault: true,
  },
  {
    id: "cf-9",
    number: 9,
    name: "Nødvendige helse- og omsorgstjenester",
    description: "Legevakt, sykehjem, hjemmetjenester, smittevern og samhandling med sykehus.",
    owner: "Helse- og omsorgssektor",
    active: true,
    isDefault: true,
  },
  {
    id: "cf-10",
    number: 10,
    name: "Kritiske velferdstjenester / sosialtjenester",
    description: "Økonomisk nødhjelp, midlertidig botilbud, barnevern og NAV-tjenester.",
    owner: "NAV / Velferd og sosial",
    active: true,
    isDefault: true,
  },
  {
    id: "cf-11",
    number: 11,
    name: "Nød- og redningstjeneste",
    description: "Brann og redning, politi, ambulanse/AMK, Sivilforsvaret og frivillige redningsressurser.",
    owner: "Brann / Politi / AMK",
    active: true,
    isDefault: true,
  },
  {
    id: "cf-12",
    number: 12,
    name: "Styringsevne og kriseledelse",
    description: "Strategisk ledelse, situasjonsforståelse, beslutningsevne og samordning i kriser.",
    owner: "Ledelse / Kriseledelse",
    active: true,
    isDefault: true,
  },
  {
    id: "cf-13",
    number: 13,
    name: "Krisekommunikasjon",
    description: "Varsling og løpende informasjon til befolkning, ansatte, medier og samarbeidspartnere.",
    owner: "Kommunikasjon / Kriseledelse",
    active: true,
    isDefault: true,
  },
];

/**
 * Official DSB Figur 18 (s. 59): Avhengigheter mellom samfunnsfunksjonene.
 * Key = row (Svikt i funksjon X) -> Array of impacted columns (Følgehendelser/svikt i funksjon Y).
 */
export const DEFAULT_DEPENDENCY_MATRIX: Record<string, string[]> = {
  "cf-1": ["cf-2", "cf-7", "cf-9", "cf-10", "cf-12", "cf-13"],
  "cf-2": ["cf-7", "cf-9", "cf-10"],
  "cf-3": ["cf-2", "cf-4", "cf-5", "cf-6", "cf-9", "cf-10", "cf-11", "cf-12", "cf-13"],
  "cf-4": ["cf-2", "cf-6", "cf-9", "cf-11", "cf-12", "cf-13"],
  "cf-5": ["cf-3", "cf-4", "cf-5", "cf-9", "cf-10", "cf-11", "cf-12", "cf-13"],
  "cf-6": ["cf-2", "cf-6", "cf-9", "cf-11"],
  "cf-7": ["cf-1", "cf-2", "cf-5", "cf-8", "cf-9", "cf-10", "cf-12", "cf-13"],
  "cf-8": ["cf-2", "cf-9", "cf-10", "cf-11"],
  "cf-9": ["cf-1", "cf-2", "cf-7", "cf-9", "cf-11", "cf-12", "cf-13"],
  "cf-10": ["cf-2", "cf-9", "cf-10", "cf-12", "cf-13"],
  "cf-11": ["cf-7", "cf-9", "cf-12", "cf-13"],
  "cf-12": ["cf-13"],
  "cf-13": ["cf-1", "cf-2", "cf-6", "cf-7", "cf-9", "cf-10", "cf-12"],
};

export const DEFAULT_KNOWLEDGE_SOURCES: KnowledgeSourceItem[] = [
  {
    id: "ks-1",
    name: "Kunnskapsbanken (DSB)",
    provider: "DSB",
    description: "Samlet portal med statistikk, farekart, naturhendelser og rapporter.",
    inKunnskapsbanken: true,
    checked: false,
    notes: "",
  },
  {
    id: "ks-2",
    name: "Flom- og skredkart, kraftforsyning og dammer",
    provider: "NVE",
    description: "Fare- og aktsomhetssoner for flom og skred, historiske hendelser og kraftanlegg.",
    inKunnskapsbanken: true,
    checked: false,
    notes: "",
  },
  {
    id: "ks-3",
    name: "Marin grense og kartlagt kvikkleire",
    provider: "NGU",
    description: "Geologiske grunnforhold, løsmassekart og kvikkleiresoner.",
    inKunnskapsbanken: true,
    checked: false,
    notes: "",
  },
  {
    id: "ks-4",
    name: "Fylkesvise klimaprofiler og klimapåslag",
    provider: "Klimaservicesenteret / MET",
    description: "Dagens klima, klimaframskrivninger, ekstremvær og anbefalt klimapåslag.",
    inKunnskapsbanken: true,
    checked: false,
    notes: "",
  },
  {
    id: "ks-5",
    name: "Demografi, bosettingsmønster og statistikk",
    provider: "SSB",
    description: "Befolkningssammensetning, sårbare aldersgrupper og sesongvariasjon.",
    inKunnskapsbanken: false,
    checked: false,
    notes: "",
  },
  {
    id: "ks-6",
    name: "Nasjonale trussel- og risikovurderinger",
    provider: "PST / NSM / E-tjenesten",
    description: "Sikkerhetspolitisk situasjon, digitale trusler, sabotasje og terror.",
    inKunnskapsbanken: false,
    checked: false,
    notes: "",
  },
  {
    id: "ks-7",
    name: "Havnivåstigning, stormflo og kartgrunnlag",
    provider: "Kartverket / Kystverket",
    description: "Kart over stormflo, havnivåstigning, transportinfrastruktur og befolkningsfordeling.",
    inKunnskapsbanken: true,
    checked: false,
    notes: "",
  },
  {
    id: "ks-8",
    name: "Storulykkevirksomheter, farlig gods og brannstatistikk",
    provider: "DSB / Statens vegvesen",
    description: "Oversikt over anlegg med farlig stoff, eksplosiver og ulykkestrekninger.",
    inKunnskapsbanken: true,
    checked: false,
    notes: "",
  },
  {
    id: "ks-9",
    name: "Fredet natur, kulturminner og skogbrannpotensial",
    provider: "Miljødirektoratet / Riksantikvaren / NIBIO",
    description: "Verneverdig natur, fredete kulturmiljøer og skogbrannfare.",
    inKunnskapsbanken: false,
    checked: false,
    notes: "",
  },
  {
    id: "ks-10",
    name: "FylkesROS, lokale fag-ROS og evalueringer",
    provider: "Statsforvalteren / Egen virksomhet",
    description: "Tidligere øvelser, hendelsesevalueringer, vannverk-ROS, helse-ROS og plan-ROS.",
    inKunnskapsbanken: true,
    checked: false,
    notes: "",
  },
];

export interface EventLibraryCategory {
  category: string;
  examples: string[];
  suggestsClimate?: boolean;
  suggestsSecurity?: boolean;
}

/**
 * All 17 DSB Vedlegg 5 categories (s. 54–55)
 */
export const DSB_EVENT_LIBRARY: EventLibraryCategory[] = [
  {
    category: "Forsyningssvikt",
    examples: [
      "Svikt i kraftforsyningen (langvarig strømbrudd)",
      "Svikt i elektronisk kommunikasjon (ekom/mobil/internett)",
      "Svikt i vannforsyning",
      "Svikt i matforsyning",
      "Svikt i drivstofforsyning",
      "Svikt i legemiddelforsyning",
      "Svikt i helse- og velferdstjenester",
      "Svikt i tilgang på kompetanse og arbeidskraft",
      "Svikt i tilgang på kritiske innsatsfaktorer",
    ],
  },
  {
    category: "Sikkerhetspolitiske hendelser",
    suggestsSecurity: true,
    examples: [
      "Sammensatte hendelser / hybridangrep",
      "Sabotasje mot kritisk infrastruktur",
      "Trusler mot kritiske samfunnsfunksjoner",
      "Forstyrrelser i kritiske forsyninger",
      "Påvirkningsoperasjoner og desinformasjon",
      "Økt militær aktivitet",
      "Militært angrep eller trusler om militært angrep",
      "Befolkningsforflytninger i krise/konflikt",
    ],
  },
  {
    category: "Branner o.l.",
    suggestsClimate: true,
    examples: [
      "Brann på sykehjem, skole, hotell eller boligkompleks",
      "Skog- og lyngbrann",
      "Tunnelbrann",
      "Brann i tett trehusbebyggelse",
      "Industribrann",
      "Eksplosjon i fyrverkeri eller sprengstoff",
      "Brann i ferje / passasjerfartøy",
    ],
  },
  {
    category: "Sykdommer",
    examples: [
      "Pandemi / omfattende smitteutbrudd",
      "Sykdom som følge av mat- eller vannbåren smitte",
      "Sykdom med antibiotikaresistente bakterier",
      "Andre smittsomme sykdommer",
      "Forgiftninger",
      "Dyresykdommer / epizooti",
    ],
  },
  {
    category: "Næringsvirksomhet/industri",
    examples: [
      "Gassutslipp fra industrianlegg",
      "Utslipp av andre farlige stoffer",
      "Eksplosjon i industrianlegg",
      "Ulykke med farlig gods (vei, bane, sjø)",
      "Ulykker i forbindelse med store arrangementer",
      "Ulykker i forbindelse med turisme og cruisetrafikk",
    ],
  },
  {
    category: "Digitale hendelser",
    examples: [
      "Digitale angrep (løsepengevirus / sabotasje)",
      "Bortfall av viktige IT- og fagsystemer",
      "Innbrudd i datasystemer med taushetsbelagte personopplysninger",
    ],
  },
  {
    category: "Flom",
    suggestsClimate: true,
    examples: [
      "Flom i store vassdrag",
      "Regnflom i mindre vassdrag og urbane områder (overvann)",
      "Stormflo",
      "Dambrudd",
    ],
  },
  {
    category: "Ekstremvær",
    suggestsClimate: true,
    examples: [
      "Sterk vind / ekstremvær (storm/orkan)",
      "Store nedbørsmengder (regn, snø og hagl)",
      "Lynnedslag",
      "Langvarig tørke",
      "Varmebølge",
      "Kuldebølge",
    ],
  },
  {
    category: "Akutt forurensning",
    examples: [
      "Forurensning av drikkevannskilde",
      "Skipsulykke med olje- eller kjemikalieutslipp",
      "Utslipp fra industri til luft, sjø eller vassdrag",
    ],
  },
  {
    category: "Kriminalitet og tilsiktede handlinger",
    examples: [
      "Terrorangrep / masseskadehendelse",
      "Alvorlige tilsiktede handlinger (f.eks. skyteepisode på skole)",
      "Kapring, kidnapping eller sabotasje",
    ],
  },
  {
    category: "Atomulykker",
    examples: [
      "Stort radioaktivt utslipp fra utenlandsk anlegg",
      "Lokalt utslipp fra reaktordrevet skip",
      "Marint radioaktivt utslipp",
    ],
  },
  {
    category: "Luftfartsulykker",
    examples: ["Flystyrt", "Kollisjon mellom fly på bakken", "Helikopterulykke"],
  },
  {
    category: "Skred",
    suggestsClimate: true,
    examples: ["Kvikkleireskred i boligområde", "Stein- og jordskred", "Snøskred", "Fjellskred"],
  },
  {
    category: "Veitrafikkulykker",
    examples: ["Bussulykke i tunnel", "Større trafikkulykke", "Ulykke i tunnel"],
  },
  {
    category: "Jernbaneulykker",
    examples: ["Togkollisjon", "Avsporing av passasjer- eller godstog", "Planovergangsulykke"],
  },
  {
    category: "Migrasjon",
    examples: ["Ankomst av et stort antall migranter og flyktninger på kort tid"],
  },
  {
    category: "Annet",
    examples: ["Jordskjelv", "Kollaps av bygninger, bruer etc.", "Taubaneulykke"],
  },
];

export const UNCERTAINTY_CRITERIA = [
  {
    key: "limitedData" as const,
    label: "Lite relevante data og erfaringer",
    help: "Begrenset historikk, manglende kartlegging eller tynt statistisk kunnskapsgrunnlag.",
  },
  {
    key: "poorlyUnderstood" as const,
    label: "Hendelsen er ukjent og dårlig forstått",
    help: "Komplekse årsakssammenhenger, nye trusler eller uoversiktlige kaskadeeffekter.",
  },
  {
    key: "expertDisagreement" as const,
    label: "Faglig uenighet om risiko",
    help: "Deltakerne eller fagmiljøene vurderer sannsynlighet eller konsekvenser ulikt.",
  },
  {
    key: "sensitiveAssumptions" as const,
    label: "Sensitiv for endrede forutsetninger",
    help: "Små endringer i f.eks. tidspunkt på døgnet, vær eller varighet gir store utslag i risiko.",
  },
];

export const ACTOR_CATEGORY_LABELS: Record<ActorCategory, string> = {
  beredskapsrad: "Beredskapsråd / beredskapsgruppe",
  intern: "Interne fagområder og tjenester",
  kritisk_infrastruktur: "Kritiske samfunnsfunksjoner / infrastruktur",
  nodetat: "Nød- og redningsetater",
  frivillig: "Frivillige organisasjoner",
  naeringsliv: "Lokalt næringsliv / leverandører",
  nabokommune: "Nabokommuner / eksterne partnere",
};

export const DSB_EXAMPLE_GOALS_KOMMUNE = `Hovedformålet med den helhetlige risiko- og sårbarhetsanalysen er å etablere et strukturert, kunnskapsbasert og ledelsesforankret beslutningsgrunnlag for kommunens samfunnssikkerhets- og beredskapsstyring.

Analysen skal særlig oppfylle følgende strategiske målsetninger:
• Vesentlighet og risikobilde: Identifisere og kvantifisere scenarier med betydelig skadepotensial som kan overstige kommunens ordinære styrings- og håndteringskapasitet.
• Kritiske avhengighetskjeder: Avdekke systemiske sårbarheter, enkeltpunktsfeil (SPOF) og kaskadeeffekter på tvers av kritiske samfunnsfunksjoner og nøkkelpersonell.
• Målrettet barrierestyring: Prioritere forebyggende og konsekvensreduserende tiltak basert på risikoreduksjon, styrbarhet og gjennomførbarhet.
• Etterlevelse og styringssyklus: Sikre dokumentert etterlevelse av sivilbeskyttelsesloven § 14 og direkte kobling mot kommuneplanens samfunns- og arealdel samt overordnet beredskapsplan.`;

export const DSB_EXAMPLE_GOALS_VIRKSOMHET = `Hovedformålet med den helhetlige risiko- og sårbarhetsanalysen er å styrke virksomhetens operasjonelle robusthet, leveransesikkerhet og kontinuitetsevne gjennom et etterprøvbart risikostyringsgrunnlag.

Analysen skal særlig oppfylle følgende strategiske målsetninger:
• Risikoeksponering og vesentlighet: Kartlegge og vurdere uønskede hendelser som kan true liv og helse, kjerneleveranser, finansielle verdier eller regulatorisk etterlevelse.
• Verdikjede- og infrastrukturavhengigheter: Avdekke sårbarheter mot kritiske underleverandører, kraft, ekom/IKT, skyplattformer og nøkkelkompetanse.
• Kontinuitet og gjenoppretting: Definere realistiske barrierer, beredskapsplaner (BCP/DRP) og akseptable gjenopprettingstider (RTO) med tydelig eierskap i linjeledelsen.
• Beslutningsstøtte og styring: Etablere en prioritert tiltaksportefølje med ansvar, tidsfrister og oppfølgingsmekanismer for ledelse og styre.`;
