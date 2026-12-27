export type AnalysisMode = "kommune" | "virksomhet";

export type SizeProfile = "liten" | "middels" | "stor" | "egendefinert";

export type ThreeLevel = "Lav" | "Middels" | "Høy";

export type VulnerabilityLevel = "Lav" | "Middels" | "Høy" | "Svært høy";

export type ProbabilityLevel = 1 | 2 | 3 | 4 | 5;

export type ConsequenceScore = 0 | 1 | 2 | 3 | 4 | 5;

export type OverallConsequenceLevel = 1 | 2 | 3 | 4 | 5;

export type ConsequenceTypeKey =
  | "dodsfall"
  | "skaderSykdom"
  | "grunnleggendeBehov"
  | "dagligliv"
  | "naturmiljo"
  | "kulturmiljo"
  | "direkteOkonomi"
  | "indirekteOkonomi";

export type SocietalValueKey =
  | "livOgHelse"
  | "samfunnsstabilitet"
  | "naturOgMiljo"
  | "materielleVerdier";

export interface CustomThresholdMap {
  dodsfall: [string, string, string, string, string, string];
  skaderSykdom: [string, string, string, string, string, string];
  direkteOkonomi: [string, string, string, string, string, string];
  indirekteOkonomi: [string, string, string, string, string, string];
}

export interface RosProfile {
  organizationName: string;
  organizationNumber?: string;
  analysisTitle?: string;
  mode: AnalysisMode;
  sizeProfile: SizeProfile;
  populationOrSizeNote?: string;
  background: string;
  goals: string;
  guidelines?: string;
  timeframe: string;
  responsibleLead: string;
  versionDate: string;
  policeDistrictSlug?: string;
  logoDataUrl?: string;
  customThresholds: CustomThresholdMap;
}

export interface KnowledgeSourceItem {
  id: string;
  name: string;
  provider: string;
  description: string;
  inKunnskapsbanken: boolean;
  checked: boolean;
  notes: string;
}

export interface OrganizationDescription {
  geographyAndNature: string;
  demographics: string;
  criticalSupplyLines: string;
  businessAndActivities?: string;
  totalDefense?: string;
  externalFactors: string;
  knowledgeSources: KnowledgeSourceItem[];
}

export interface CriticalFunction {
  id: string;
  number: number;
  name: string;
  description: string;
  owner: string;
  active: boolean;
  isDefault?: boolean;
}

export type ActorCategory =
  | "beredskapsrad"
  | "intern"
  | "kritisk_infrastruktur"
  | "nodetat"
  | "frivillig"
  | "naeringsliv"
  | "nabokommune";

export interface RosActor {
  id: string;
  name: string;
  organization: string;
  category: ActorCategory;
  role: string;
  phases?: {
    del1: boolean;
    del2: boolean;
    del3: boolean;
  };
  status: "Invitert" | "Bekreftet" | "Deltatt";
}

export interface ConsequenceEntry {
  score: ConsequenceScore;
  rationale: string;
  helperData?: {
    multiAreaBoost?: boolean;
  };
}

export interface MeasureItem {
  id: string;
  text: string;
  virkemiddel: "Forebygging" | "Beredskap" | "Kvalitetssikring";
}

export interface RosEvent {
  id: string;
  number: number;
  name: string;
  category: string;
  selectionRationale: string;
  climateFactor: boolean;
  climateFactorNote: string;
  securityCrisis: boolean;
  exemptFromPublic: boolean;
  exemptRationale: string;

  // 2.2 Hendelsesbeskrivelse
  description: string;
  contributingFactors: string[];
  existingMeasures: string;

  // 2.3.1 Sårbarhetsvurdering
  vulnerability: {
    aggravatingCharacteristics: string;
    affectedFunctions: string[]; // IDs of CriticalFunction
    cascadingEffects: string;
    longTermImpact?: string;
    governanceImpact: string;
    evacuationNeeded: boolean;
    evacuationDetails: string;
    publicWarningNeeded: boolean;
    publicWarningDetails: string;
    overallLevel: VulnerabilityLevel;
    overallSummary: string;
  };

  // 2.3.2 Sannsynlighetsvurdering
  probability: {
    takenForGranted: boolean;
    level: ProbabilityLevel;
    annualProbabilityPercent: number | null;
    hundredYearProbabilityPercent: number | null;
    rationale: string;
    transferability?: string;
  };

  // 2.3.3 Konsekvensvurdering
  consequence: {
    entries: Record<ConsequenceTypeKey, ConsequenceEntry>;
    overallLevel: OverallConsequenceLevel;
    overallRationale: string;
    manualOverride?: boolean;
  };

  // 2.3.4 Usikkerhet
  uncertainty: {
    criteria: {
      limitedData: boolean;
      poorlyUnderstood: boolean;
      expertDisagreement: boolean;
      sensitiveAssumptions: boolean;
    };
    manualOverride: boolean;
    level: ThreeLevel;
    rationale: string;
  };

  // 2.3.5 Beskrive risiko
  risk: {
    level: ThreeLevel;
    rationale: string;
    manualOverride?: boolean;
  };

  // 2.3.6 Mulige tiltak
  preventiveMeasures: MeasureItem[];
  mitigatingMeasures: MeasureItem[];

  // 2.3.7 Styrbarhet
  controllability: {
    level: ThreeLevel;
    rationale: string;
  };
}

export type ActionStatus = "Ikke startet" | "Pågår" | "Fullført" | "Utsatt";

export interface ActionPlanItem {
  id: string;
  sourceEventId?: string;
  sourceMeasureId?: string;
  sourceEventName?: string;
  hovedmal: string;
  delmal: string;
  tiltak: string;
  virkemiddel: "Forebygging" | "Beredskap" | "Kvalitetssikring";
  styrbarhet: ThreeLevel;
  ansvarlig: string;
  frist: string;
  status: ActionStatus;
}

export interface ResearchMetadata {
  importKind?: "organization" | "object";
  sourceUrl: string;
  domain: string;
  fetchedAt: string;
  sourcesUsed: string[];
  orgNumber?: string;
  municipalityCode?: string;
  countyName?: string;
  population?: number;
  populationYear?: string;
  areaKm2?: number;
  employees?: number;
  industry?: string;
  neighborMunicipalities?: string[];
  subUnitCount?: number;
  leaderName?: string;
  nveFloodLevel?: number;
  nveLandslideLevel?: number;
  streetAddress?: string;
  postalCode?: string;
  postalCity?: string;
  cadastralId?: string;
  latitude?: number;
  longitude?: number;
  elevationMeters?: number;
  terrainType?: string;
  googleMapsUrl?: string;
  registeredEntitiesAtAddress?: string[];
}

export interface RosNewsItem {
  id: string;
  title: string;
  source: string;
  url: string;
  publishedAt: string;
  summary?: string;
  categoryHint?: string;
}

export interface RosProject {
  schemaVersion: number;
  lastUpdated: string;
  profile: RosProfile;
  description: OrganizationDescription;
  criticalFunctions: CriticalFunction[];
  actors: RosActor[];
  events: RosEvent[];
  /**
   * Dependency matrix: map of failingFunctionId -> list of impactedFunctionIds
   * Matches DSB Figur 18 (row = Svikt, col = Følgehendelser/svikt)
   */
  dependencyMatrix: Record<string, string[]>;
  actionPlan: ActionPlanItem[];
  researchMetadata?: ResearchMetadata;
  savedNews?: RosNewsItem[];
}

export type FormStepId =
  | "beskrivelse"
  | "sarbarhet"
  | "sannsynlighet"
  | "konsekvens"
  | "usikkerhet"
  | "risiko"
  | "tiltak";

export type PhaseId = "oversikt" | "del1" | "del2" | "del3";

export type NavSectionId =
  | "oversikt"
  | "del1"
  | "del1-profil"
  | "del1-beskrivelse"
  | "del1-funksjoner"
  | "del1-aktorer"
  | "del2"
  | "del2-hendelser"
  | "del2-skjema"
  | "del3"
  | "del3-dashbord"
  | "del3-sloyfe"
  | "del3-matriser"
  | "del3-avhengigheter"
  | "del3-oppfolging"
  | "del3-rapport";
