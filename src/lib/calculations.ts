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
  ConsequenceScore,
  ConsequenceTypeKey,
  CustomThresholdMap,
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
      longTermImpact: "",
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
      transferability: "",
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
      overallLevel: 3,
      overallRationale: "",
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
      level: "Middels",
      rationale: "",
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
      populationOrSizeNote: "",
      background: "",
      goals: "",
      guidelines: "",
      timeframe: "4-årig planstrategisyklus (2026–2030)",
      responsibleLead: "",
      versionDate: today,
      customThresholds: structuredClone(PRESET_THRESHOLDS.middels),
    },
    description: {
      geographyAndNature: "",
      demographics: "",
      criticalSupplyLines: "",
      businessAndActivities: "",
      totalDefense: "",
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
  return (
    event.description.trim().length > 10 &&
    event.vulnerability.overallSummary.trim().length > 5 &&
    (event.probability.takenForGranted || event.probability.rationale.trim().length > 5) &&
    event.consequence.overallRationale.trim().length > 5 &&
    event.risk.rationale.trim().length > 5
  );
}

export function computeProjectProgress(project: RosProject): ProgressSummary {
  // Del 1: 4 sub-areas
  const d1Profile =
    project.profile.organizationName.trim().length > 0 && project.profile.goals.trim().length > 0;
  const d1Desc =
    project.description.geographyAndNature.trim().length > 0 ||
    project.description.criticalSupplyLines.trim().length > 0;
  const d1Funcs = project.criticalFunctions.filter((f) => f.active).length >= 5;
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

  // Del 3: analyzed events + action plan items + assigned owners
  const hasEvents = completedEvents > 0;
  const hasActions = project.actionPlan.length > 0;
  const hasAssignedActions = project.actionPlan.some(
    (a) => a.ansvarlig.trim().length > 0 && a.frist.trim().length > 0
  );
  const del3Percent = Math.round(
    (((hasEvents ? 1 : 0) + (hasActions ? 1 : 0) + (hasAssignedActions ? 1 : 0)) / 3) * 100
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
