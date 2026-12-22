import {
  CONSEQUENCE_LABELS,
  DEFAULT_CRITICAL_FUNCTIONS,
  DEFAULT_DEPENDENCY_MATRIX,
  DEFAULT_KNOWLEDGE_SOURCES,
  PRESET_THRESHOLDS,
  PROBABILITY_SCALE,
  SOCIETAL_VALUE_GROUPS,
} from "@/data/dsbReference";
import {
  ConsequenceEntry,
  ConsequenceScore,
  ConsequenceTypeKey,
  CustomThresholdMap,
  OverallConsequenceLevel,
  ProbabilityLevel,
  RosEvent,
  RosProject,
  SizeProfile,
  SocietalValueKey,
  ThreeLevel,
} from "@/types/ros";

/**
 * Converts annual probability (in %, e.g. 0.5 for 0.5%) to 100-year probability (in %).
 * Formula: P_100 = 1 - (1 - p)^100
 */
export function annualToHundredYearPercent(annualPercent: number): number {
  if (!Number.isFinite(annualPercent) || annualPercent <= 0) return 0;
  if (annualPercent >= 100) return 100;
  const p = annualPercent / 100;
  const p100 = 1 - Math.pow(1 - p, 100);
  return Math.round(p100 * 10) / 10;
}

/**
 * Inverse conversion: 100-year probability (%) to approximate annual probability (%).
 */
export function hundredYearToAnnualPercent(p100Percent: number): number {
  if (!Number.isFinite(p100Percent) || p100Percent <= 0) return 0;
  if (p100Percent >= 100) return 100;
  const p100 = p100Percent / 100;
  const p = 1 - Math.pow(1 - p100, 1 / 100);
  return Math.round(p * 10000) / 100;
}

/**
 * Maps a 100-year probability percentage to DSB's 1-5 scale (A-E).
 */
export function probabilityLevelFromHundredYear(p100Percent: number): ProbabilityLevel {
  if (p100Percent < 10) return 1;
  if (p100Percent < 40) return 2;
  if (p100Percent < 70) return 3;
  if (p100Percent <= 90) return 4;
  return 5;
}

/**
 * DSB Uncertainty rules (Vedlegg 3 s. 50):
 * 0 criteria checked -> Lav
 * 1 criterion checked -> Middels
 * 2+ criteria checked -> Høy
 */
export function suggestUncertaintyLevel(criteria: RosEvent["uncertainty"]["criteria"]): ThreeLevel {
  const count =
    (criteria.limitedData ? 1 : 0) +
    (criteria.poorlyUnderstood ? 1 : 0) +
    (criteria.expertDisagreement ? 1 : 0) +
    (criteria.sensitiveAssumptions ? 1 : 0);
  if (count === 0) return "Lav";
  if (count === 1) return "Middels";
  return "Høy";
}

export function hasAnyConsequenceScore(
  entries: Record<ConsequenceTypeKey, ConsequenceEntry>
): boolean {
  return Object.values(entries).some((e) => (e?.score ?? 0) > 0);
}

export function suggestOverallConsequence(
  entries: Record<ConsequenceTypeKey, ConsequenceEntry>
): OverallConsequenceLevel {
  const max = Math.max(0, ...Object.values(entries).map((e) => e?.score ?? 0));
  return Math.min(5, Math.max(1, max)) as OverallConsequenceLevel;
}

export function getRiskMatrixHeatLevel(probLevel: number, consLevel: number): 1 | 2 | 3 | 4 | 5 {
  const sum = probLevel + consLevel;
  if (sum >= 9 || (consLevel === 5 && probLevel >= 4)) return 5;
  if (sum >= 8 || (consLevel === 5 && probLevel >= 3) || (probLevel === 5 && consLevel >= 4)) {
    return 4;
  }
  if (sum >= 6 || consLevel === 5) return 3;
  if (sum >= 5) return 2;
  return 1;
}

export function suggestRiskLevel(
  probLevel: ProbabilityLevel,
  consLevel: OverallConsequenceLevel,
  takenForGranted: boolean
): ThreeLevel {
  if (takenForGranted) {
    return consLevel >= 4 ? "Høy" : consLevel >= 2 ? "Middels" : "Lav";
  }
  const heat = getRiskMatrixHeatLevel(probLevel, consLevel);
  return heat >= 4 ? "Høy" : heat >= 2 ? "Middels" : "Lav";
}

export function getActiveThresholds(
  sizeProfile: SizeProfile,
  customThresholds: CustomThresholdMap
): CustomThresholdMap {
  if (sizeProfile === "egendefinert") {
    return customThresholds;
  }
  return PRESET_THRESHOLDS[sizeProfile];
}

export function getThresholdTextForType(
  typeKey: ConsequenceTypeKey,
  score: ConsequenceScore,
  sizeProfile: SizeProfile,
  customThresholds: CustomThresholdMap
): string {
  const thresholds = getActiveThresholds(sizeProfile, customThresholds);
  if (typeKey === "dodsfall") return thresholds.dodsfall[score];
  if (typeKey === "skaderSykdom") return thresholds.skaderSykdom[score];
  if (typeKey === "direkteOkonomi") return thresholds.direkteOkonomi[score];
  if (typeKey === "indirekteOkonomi") return thresholds.indirekteOkonomi[score];
  return CONSEQUENCE_LABELS[score];
}

export function getEventConsequenceScoreForFilter(
  event: RosEvent,
  filter: "overall" | ConsequenceTypeKey | SocietalValueKey
): number {
  if (filter === "overall") {
    return event.consequence.overallLevel;
  }
  const group = SOCIETAL_VALUE_GROUPS.find((g) => g.key === filter);
  if (group) {
    return Math.max(...group.types.map((t) => event.consequence.entries[t]?.score ?? 0));
  }
  return event.consequence.entries[filter as ConsequenceTypeKey]?.score ?? 0;
}

export function getProbabilityMeta(level: ProbabilityLevel) {
  return PROBABILITY_SCALE.find((p) => p.level === level) ?? PROBABILITY_SCALE[0];
}

/**
 * Calculates 1st-order and 2nd-order cascading failures when a critical function fails.
 */
export function getCascadeImpact(
  failingId: string,
  dependencyMatrix: Record<string, string[]>,
  activeFunctionIds?: Set<string>
): { direct: string[]; secondary: string[] } {
  const isAllowed = (id: string) => !activeFunctionIds || activeFunctionIds.has(id);
  if (!isAllowed(failingId)) {
    return { direct: [], secondary: [] };
  }
  const direct = (dependencyMatrix[failingId] ?? []).filter(
    (id) => id !== failingId && isAllowed(id)
  );
  const directSet = new Set([failingId, ...direct]);
  const secondarySet = new Set<string>();

  for (const depId of direct) {
    const secondHop = dependencyMatrix[depId] ?? [];
    for (const target of secondHop) {
      if (!directSet.has(target) && isAllowed(target)) {
        secondarySet.add(target);
      }
    }
  }

  return {
    direct,
    secondary: Array.from(secondarySet),
  };
}

export function createEmptyEvent(number: number, name = "", category = "Annet"): RosEvent {
  const id = `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const emptyEntry = () => ({ score: 0 as ConsequenceScore, rationale: "" });
  return {
    id,
    number,
    name: name || `Ny uønsket hendelse ${number}`,
    category,
    selectionRationale: "",
    climateFactor: false,
    climateFactorNote: "",
    securityCrisis: false,
    exemptFromPublic: false,
    exemptRationale: "",
    description: "",
    contributingFactors: [],
    existingMeasures: "",
    vulnerability: {
      aggravatingCharacteristics: "",
      affectedFunctions: [],
      cascadingEffects: "",
      governanceImpact: "",
      evacuationNeeded: false,
      evacuationDetails: "",
      publicWarningNeeded: false,
      publicWarningDetails: "",
      overallLevel: "Middels",
      overallSummary: "",
    },
    probability: {
      takenForGranted: false,
      level: 2,
      annualProbabilityPercent: null,
      hundredYearProbabilityPercent: null,
      rationale: "",
    },
    consequence: {
      entries: {
        dodsfall: emptyEntry(),
        skaderSykdom: emptyEntry(),
        grunnleggendeBehov: emptyEntry(),
        dagligliv: emptyEntry(),
        naturmiljo: emptyEntry(),
        kulturmiljo: emptyEntry(),
        direkteOkonomi: emptyEntry(),
        indirekteOkonomi: emptyEntry(),
      },
      overallLevel: 1,
      overallRationale: "",
      manualOverride: false,
    },
    uncertainty: {
      criteria: {
        limitedData: false,
        poorlyUnderstood: false,
        expertDisagreement: false,
        sensitiveAssumptions: false,
      },
      manualOverride: false,
      level: "Lav",
      rationale: "",
    },
    risk: {
      level: "Lav",
      rationale: "",
      manualOverride: false,
    },
    preventiveMeasures: [],
    mitigatingMeasures: [],
    controllability: {
      level: "Middels",
      rationale: "",
    },
  };
}

export function createBlankProject(): RosProject {
  const today = new Date().toISOString().slice(0, 10);
  return {
    schemaVersion: 1,
    lastUpdated: new Date().toISOString(),
    profile: {
      organizationName: "",
      analysisTitle: "Helhetlig risiko- og sårbarhetsanalyse",
      mode: "kommune",
      sizeProfile: "middels",
      background: "",
      goals: "",
      timeframe: "4-årig planstrategisyklus (2026–2030)",
      responsibleLead: "",
      versionDate: today,
      customThresholds: structuredClone(PRESET_THRESHOLDS.middels),
    },
    description: {
      geographyAndNature: "",
      demographics: "",
      criticalSupplyLines: "",
      externalFactors: "",
      knowledgeSources: structuredClone(DEFAULT_KNOWLEDGE_SOURCES),
    },
    criticalFunctions: structuredClone(DEFAULT_CRITICAL_FUNCTIONS),
    actors: [],
    events: [],
    dependencyMatrix: structuredClone(DEFAULT_DEPENDENCY_MATRIX),
    actionPlan: [],
  };
}

export interface ProgressSummary {
  del1Percent: number;
  del2Percent: number;
  del3Percent: number;
  totalPercent: number;
  completedEvents: number;
  totalEvents: number;
}

export function isEventCompleted(event: RosEvent): boolean {
  const hasScenario =
    event.description.trim().length > 0 ||
    event.contributingFactors.length > 0 ||
    event.existingMeasures.trim().length > 0;
  const hasConsequence =
    hasAnyConsequenceScore(event.consequence.entries) ||
    event.consequence.overallRationale.trim().length > 0;
  const hasAssessmentDepth =
    event.risk.rationale.trim().length > 0 ||
    event.probability.takenForGranted ||
    event.probability.annualProbabilityPercent !== null ||
    event.probability.rationale.trim().length > 0 ||
    event.vulnerability.affectedFunctions.length > 0 ||
    event.vulnerability.overallSummary.trim().length > 0 ||
    event.preventiveMeasures.length > 0 ||
    event.mitigatingMeasures.length > 0;

  return hasScenario && hasConsequence && hasAssessmentDepth;
}

export function computeProjectProgress(project: RosProject): ProgressSummary {
  // Del 1: 4 sub-areas
  const d1Profile =
    project.profile.organizationName.trim().length > 0 && project.profile.goals.trim().length > 0;
  const d1Desc =
    project.description.geographyAndNature.trim().length > 0 ||
    project.description.demographics.trim().length > 0 ||
    project.description.criticalSupplyLines.trim().length > 0 ||
    project.description.externalFactors.trim().length > 0;
  const d1Funcs =
    project.profile.organizationName.trim().length > 0 &&
    project.criticalFunctions.some((f) => f.active);
  const d1Actors = project.actors.length >= 1;
  const del1Percent = Math.round(
    (((d1Profile ? 1 : 0) + (d1Desc ? 1 : 0) + (d1Funcs ? 1 : 0) + (d1Actors ? 1 : 0)) / 4) * 100
  );

  // Del 2: selected events + completion of forms
  const totalEvents = project.events.length;
  const completedEvents = project.events.filter(isEventCompleted).length;
  const del2Percent =
    totalEvents === 0
      ? 0
      : Math.round(25 + (completedEvents / totalEvents) * 75);

  // Del 3: synchronized with Del 3 step cards (events, active functions, action plan, report ready)
  const hasEvents = project.events.length > 0;
  const hasActiveFuncs = hasEvents && project.criticalFunctions.some((f) => f.active);
  const hasActions = project.actionPlan.length > 0;
  const isReportReady = hasEvents && hasActions;
  const del3Percent = Math.round(
    (((hasEvents ? 1 : 0) +
      (hasActiveFuncs ? 1 : 0) +
      (hasActions ? 1 : 0) +
      (isReportReady ? 1 : 0)) /
      4) *
      100
  );

  const totalPercent = Math.round((del1Percent + del2Percent + del3Percent) / 3);

  return {
    del1Percent,
    del2Percent,
    del3Percent,
    totalPercent,
    completedEvents,
    totalEvents,
  };
}
