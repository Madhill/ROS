"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PRESET_THRESHOLDS } from "@/data/dsbReference";
import {
  getFormStepPath,
  resolveRouteFromPathname,
  SECTION_PATHS,
} from "@/lib/navigation";
import {
  buildTailoredActionPlan,
  buildTailoredActors,
  buildTailoredEvents,
  buildTailoredObjectActionPlan,
  buildTailoredObjectActors,
  buildTailoredObjectEvents,
} from "@/lib/tailoredStarterData";
import { ImportedObjectDraft } from "@/lib/objectImporter";
import { ImportedOrgDraft } from "@/lib/websiteImporter";
import {
  computeProjectProgress,
  createBlankProject,
  createEmptyEvent,
  ProgressSummary,
} from "@/lib/calculations";
import { getTerminology, Terminology } from "@/lib/terminology";
import {
  MAX_IMPORT_JSON_BYTES,
  sanitizeDependencyMatrix,
  sanitizeHttpUrl,
  sanitizeImageDataUrl,
} from "@/lib/security";
import {
  ActionPlanItem,
  AnalysisMode,
  FormStepId,
  NavSectionId,
  PhaseId,
  RosEvent,
  RosProject,
} from "@/types/ros";

const STORAGE_KEY = "helhetlig-ros-dsb-v1";

interface ToastMessage {
  id: number;
  text: string;
  tone: "info" | "success" | "warning";
}

interface RosContextValue {
  project: RosProject;
  hydrated: boolean;
  showLanding: boolean;
  setShowLanding: (show: boolean) => void;
  enterWorkspace: (options?: {
    mode?: AnalysisMode;
    section?: NavSectionId;
  }) => void;
  activePhase: PhaseId;
  activeSection: NavSectionId;
  setActiveSection: (section: NavSectionId) => void;
  activeFormStep: FormStepId;
  setActiveFormStep: (step: FormStepId) => void;
  selectedEventId: string | null;
  setSelectedEventId: (id: string | null) => void;
  openEventForm: (eventId: string) => void;
  updateProject: (updater: (prev: RosProject) => RosProject) => void;
  updateEvent: (eventId: string, updater: (evt: RosEvent) => RosEvent) => void;
  applyImportedOrganization: (
    draft: ImportedOrgDraft,
    options?: {
      targetSection?: NavSectionId;
      populateActors?: boolean;
      populateStarterEvents?: boolean;
    }
  ) => void;
  applyImportedObject: (
    draft: ImportedObjectDraft,
    options?: {
      targetSection?: NavSectionId;
      populateActors?: boolean;
      populateStarterEvents?: boolean;
    }
  ) => void;
  resetProject: (targetSection?: NavSectionId) => void;
  exportJson: () => void;
  importJson: (jsonText: string) => { ok: boolean; error?: string };
  syncMeasuresToActionPlan: () => number;
  progress: ProgressSummary;
  terms: Terminology;
  lastSavedAt: string | null;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: ToastMessage["tone"]) => void;
}

function mergeUniqueText(primary?: string, secondary?: string): string {
  const p = (primary ?? "").trim();
  const s = (secondary ?? "").trim();
  if (!s) return p;
  if (!p) return s;
  if (p.includes(s)) return p;
  return `${p}\n\n${s}`;
}

const MAX_IMPORT_EVENTS = 200;
const MAX_IMPORT_ACTORS = 500;
const MAX_IMPORT_ACTIONS = 500;
const MAX_IMPORT_NEWS = 100;

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val && typeof val === "object" && !Array.isArray(val));
}

function normalizeLoadedProject(raw: Partial<RosProject>): RosProject {
  const blank = createBlankProject();
  const rawProfile: Partial<RosProject["profile"]> = isPlainObject(raw.profile)
    ? (raw.profile as Partial<RosProject["profile"]>)
    : {};
  const rawDesc: Partial<RosProject["description"]> = isPlainObject(raw.description)
    ? (raw.description as Partial<RosProject["description"]>)
    : {};
  const rawEvents = Array.isArray(raw.events)
    ? raw.events.filter((evt): evt is RosEvent => isPlainObject(evt)).slice(0, MAX_IMPORT_EVENTS)
    : [];

  const migratedEvents: RosEvent[] = rawEvents.map((evt, idx) => {
    const base = createEmptyEvent(
      typeof evt.number === "number" && Number.isFinite(evt.number) ? evt.number : idx + 1,
      typeof evt.name === "string" ? evt.name : "",
      typeof evt.category === "string" ? evt.category : "Annet"
    );
    const rawVuln = isPlainObject(evt.vulnerability) ? evt.vulnerability : base.vulnerability;
    const rawProb = isPlainObject(evt.probability) ? evt.probability : base.probability;
    const rawCons = isPlainObject(evt.consequence) ? evt.consequence : base.consequence;
    const rawUnc = isPlainObject(evt.uncertainty) ? evt.uncertainty : base.uncertainty;
    const rawRisk = isPlainObject(evt.risk) ? evt.risk : base.risk;
    const rawCtrl = isPlainObject(evt.controllability) ? evt.controllability : base.controllability;

    return {
      ...base,
      ...evt,
      id: typeof evt.id === "string" && evt.id.trim() ? evt.id : base.id,
      name: typeof evt.name === "string" ? evt.name : base.name,
      category: typeof evt.category === "string" ? evt.category : base.category,
      description: typeof evt.description === "string" ? evt.description : "",
      existingMeasures: typeof evt.existingMeasures === "string" ? evt.existingMeasures : "",
      selectionRationale: typeof evt.selectionRationale === "string" ? evt.selectionRationale : "",
      exemptRationale: typeof evt.exemptRationale === "string" ? evt.exemptRationale : "",
      contributingFactors: Array.isArray(evt.contributingFactors)
        ? evt.contributingFactors.filter((f): f is string => typeof f === "string")
        : [],
      preventiveMeasures: Array.isArray(evt.preventiveMeasures)
        ? evt.preventiveMeasures.filter((m) => isPlainObject(m))
        : [],
      mitigatingMeasures: Array.isArray(evt.mitigatingMeasures)
        ? evt.mitigatingMeasures.filter((m) => isPlainObject(m))
        : [],
      vulnerability: {
        ...base.vulnerability,
        ...rawVuln,
        affectedFunctions: Array.isArray(rawVuln.affectedFunctions)
          ? rawVuln.affectedFunctions.filter((id): id is string => typeof id === "string")
          : [],
        cascadingEffects: mergeUniqueText(
          typeof rawVuln.cascadingEffects === "string" ? rawVuln.cascadingEffects : "",
          typeof rawVuln.longTermImpact === "string" ? rawVuln.longTermImpact : ""
        ),
        longTermImpact: undefined,
      },
      probability: {
        ...base.probability,
        ...rawProb,
        rationale: mergeUniqueText(
          typeof rawProb.rationale === "string" ? rawProb.rationale : "",
          typeof rawProb.transferability === "string" ? rawProb.transferability : ""
        ),
        transferability: undefined,
      },
      consequence: {
        ...base.consequence,
        ...rawCons,
        entries: isPlainObject(rawCons.entries)
          ? { ...base.consequence.entries, ...rawCons.entries }
          : base.consequence.entries,
      },
      uncertainty: {
        ...base.uncertainty,
        ...rawUnc,
        criteria: isPlainObject(rawUnc.criteria)
          ? { ...base.uncertainty.criteria, ...rawUnc.criteria }
          : base.uncertainty.criteria,
      },
      risk: {
        ...base.risk,
        ...rawRisk,
      },
      controllability: {
        ...base.controllability,
        ...rawCtrl,
      },
    };
  });

  return {
    ...blank,
    ...raw,
    profile: {
      ...blank.profile,
      ...rawProfile,
      background: mergeUniqueText(rawProfile.background, rawProfile.guidelines),
      guidelines: undefined,
      logoDataUrl: sanitizeImageDataUrl(rawProfile.logoDataUrl),
      customThresholds: {
        ...blank.profile.customThresholds,
        ...(isPlainObject(rawProfile.customThresholds) ? rawProfile.customThresholds : {}),
      },
    },
    description: {
      ...blank.description,
      ...rawDesc,
      demographics: mergeUniqueText(rawDesc.demographics, rawDesc.businessAndActivities),
      externalFactors: mergeUniqueText(rawDesc.externalFactors, rawDesc.totalDefense),
      businessAndActivities: undefined,
      totalDefense: undefined,
      knowledgeSources: Array.isArray(rawDesc.knowledgeSources)
        ? rawDesc.knowledgeSources.filter((k) => isPlainObject(k))
        : blank.description.knowledgeSources,
    },
    criticalFunctions: Array.isArray(raw.criticalFunctions)
      ? raw.criticalFunctions.filter((f) => isPlainObject(f))
      : blank.criticalFunctions,
    actors: Array.isArray(raw.actors)
      ? raw.actors.filter((a) => isPlainObject(a)).slice(0, MAX_IMPORT_ACTORS)
      : [],
    events: migratedEvents,
    dependencyMatrix: sanitizeDependencyMatrix(
      raw.dependencyMatrix,
      blank.dependencyMatrix
    ),
    actionPlan: Array.isArray(raw.actionPlan)
      ? raw.actionPlan.filter((a) => isPlainObject(a)).slice(0, MAX_IMPORT_ACTIONS)
      : [],
    savedNews: Array.isArray(raw.savedNews)
      ? raw.savedNews
          .slice(0, MAX_IMPORT_NEWS)
          .map((item) => {
            if (!isPlainObject(item)) return null;
            const safeUrl = sanitizeHttpUrl(item.url);
            if (!safeUrl) return null;
            return { ...item, url: safeUrl };
          })
          .filter((item): item is NonNullable<typeof item> => item !== null)
      : undefined,
    researchMetadata: isPlainObject(raw.researchMetadata)
      ? {
          ...raw.researchMetadata,
          sourceUrl: sanitizeHttpUrl(raw.researchMetadata.sourceUrl) ?? "",
          googleMapsUrl: sanitizeHttpUrl(raw.researchMetadata.googleMapsUrl),
        }
      : undefined,
  };
}

const RosContext = createContext<RosContextValue | null>(null);

export function RosProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const routeInfo = useMemo(() => resolveRouteFromPathname(pathname), [pathname]);

  const [project, setProject] = useState<RosProject>(() => createBlankProject());
  const [hydrated, setHydrated] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showLanding = routeInfo.isLanding;
  const activePhase = routeInfo.phase;
  const activeSection = routeInfo.section;
  const activeFormStep = routeInfo.formStep;

  const setActiveSection = useCallback(
    (section: NavSectionId) => {
      const targetPath = SECTION_PATHS[section] ?? "/oversikt";
      router.push(targetPath);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [router]
  );

  const setActiveFormStep = useCallback(
    (step: FormStepId) => {
      router.push(getFormStepPath(step));
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [router]
  );

  const setShowLanding = useCallback(
    (show: boolean) => {
      if (show) {
        router.push("/");
      } else if (routeInfo.isLanding) {
        router.push("/oversikt");
      }
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [router, routeInfo.isLanding]
  );

  const showToast = useCallback((text: string, tone: ToastMessage["tone"] = "info") => {
    const id = Date.now();
    setToast({ id, text, tone });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3800);
  }, []);

  // Load saved state from localStorage on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<RosProject>;
        if (parsed && parsed.profile && Array.isArray(parsed.events)) {
          const normalized = normalizeLoadedProject(parsed);
          setProject(normalized);
          setLastSavedAt(normalized.lastUpdated || new Date().toISOString());
          if (normalized.events.length > 0) {
            setSelectedEventId(normalized.events[0].id);
          }
        }
      }
    } catch {
      // Ignore corrupt localStorage and start fresh
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist state automatically whenever project changes after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
      setLastSavedAt(project.lastUpdated);
    } catch {
      // Storage quota exceeded or unavailable
    }
  }, [project, hydrated]);

  const updateProject = useCallback((updater: (prev: RosProject) => RosProject) => {
    setProject((prev) => {
      const next = updater(prev);
      return {
        ...next,
        lastUpdated: new Date().toISOString(),
      };
    });
  }, []);

  const updateEvent = useCallback(
    (eventId: string, updater: (evt: RosEvent) => RosEvent) => {
      updateProject((prev) => ({
        ...prev,
        events: prev.events.map((e) => (e.id === eventId ? updater(e) : e)),
      }));
    },
    [updateProject]
  );

  const openEventForm = useCallback(
    (eventId: string) => {
      setSelectedEventId(eventId);
      router.push(getFormStepPath("beskrivelse"));
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [router]
  );

  const resetProject = useCallback(
    (targetSection: NavSectionId = "oversikt") => {
      const blank = createBlankProject();
      setProject(blank);
      setSelectedEventId(null);
      router.push(SECTION_PATHS[targetSection]);
      showToast("Analysen er nullstilt.", "info");
    },
    [router, showToast]
  );

  const applyImportedOrganization = useCallback(
    (
      draft: ImportedOrgDraft,
      options?: {
        targetSection?: NavSectionId;
        populateActors?: boolean;
        populateStarterEvents?: boolean;
      }
    ) => {
      const populateActors = options?.populateActors !== false;
      const populateEvents = options?.populateStarterEvents !== false;
      const newEvents = populateEvents ? buildTailoredEvents(draft) : null;
      const newActors = populateActors ? buildTailoredActors(draft) : null;
      const newActionPlan =
        newEvents !== null ? buildTailoredActionPlan(newEvents, draft) : null;

      updateProject((prev) => {
        const nextThresholds =
          draft.sizeProfile !== "egendefinert"
            ? structuredClone(PRESET_THRESHOLDS[draft.sizeProfile])
            : prev.profile.customThresholds;

        const websiteSourceId = "ks-imported-website";
        const brregSourceId = "ks-imported-brreg";
        const baseSources = prev.description.knowledgeSources
          .filter(
            (ks) =>
              ks.id !== websiteSourceId &&
              ks.id !== brregSourceId &&
              ks.id !== "ks-imported-object-maps" &&
              ks.id !== "ks-imported-object-brreg" &&
              ks.id !== "ks-imported-politiet"
          )
          .map((ks) => {
            if (ks.id === "ks-5" && draft.population) {
              return {
                ...ks,
                checked: true,
                notes: `${draft.population.toLocaleString("nb-NO")} innbyggere (SSB Tabell 11342, ${
                  draft.populationYear || "siste år"
                })${
                  draft.areaKm2 ? ` · ${draft.areaKm2.toLocaleString("nb-NO")} km²` : ""
                }`,
              };
            }
            if (ks.id === "ks-7" && (draft.countyName || draft.municipalityCode)) {
              return {
                ...ks,
                checked: true,
                notes: `Kartverket: ${draft.municipalityLocation ?? draft.organizationName} (${
                  draft.municipalityCode ?? ""
                })${draft.countyName ? `, ${draft.countyName}` : ""}`,
              };
            }
            if (ks.id === "ks-2" && (draft.nveFloodLevel || draft.nveLandslideLevel)) {
              return {
                ...ks,
                checked: true,
                notes: `NVE Varsom: flomnivå ${draft.nveFloodLevel ?? "1"}, skrednivå ${
                  draft.nveLandslideLevel ?? "1"
                }`,
              };
            }
            return ks;
          });

        const isBrregDirectOnly = draft.sourceUrl.includes("virksomhet.brreg.no");
        const extraSources = [
          ...(!isBrregDirectOnly
            ? [
                {
                  id: websiteSourceId,
                  name: `Offisielt nettsted (${draft.domain})`,
                  provider: draft.organizationName,
                  description:
                    draft.websiteDescription ||
                    `Grunnlagsinformasjon importert fra ${draft.sourceUrl}`,
                  inKunnskapsbanken: false,
                  checked: true,
                  notes: draft.sourceUrl,
                },
              ]
            : []),
          ...(draft.orgNumber
            ? [
                {
                  id: brregSourceId,
                  name: "Enhetsregisteret (Brønnøysundregistrene)",
                  provider: "Brønnøysundregistrene",
                  description: draft.industry
                    ? `Næringskode: ${draft.industry}`
                    : "Offisielle enhetsdata, roller og underenheter",
                  inKunnskapsbanken: false,
                  checked: true,
                  notes: `Org.nr. ${draft.orgNumber}${
                    draft.employees
                      ? ` · ${draft.employees.toLocaleString("nb-NO")} ansatte`
                      : ""
                  }${draft.subUnitCount ? ` · ${draft.subUnitCount} underenheter` : ""}`,
                },
              ]
            : []),
          ...(draft.policeNews && draft.policeNews.length > 0
            ? [
                {
                  id: "ks-imported-politiet",
                  name: `${draft.policeDistrictName || "Politiet"} – Siste nytt`,
                  provider: "Politiet (politiet.no/siste-nytt)",
                  description: `${draft.policeNews.length} aktuelle meldinger hentet fra politidistriktet ved import`,
                  inKunnskapsbanken: false,
                  checked: true,
                  notes: draft.policeDistrictUrl || "https://www.politiet.no/siste-nytt",
                },
              ]
            : []),
        ];

        return {
          ...prev,
          profile: {
            ...prev.profile,
            mode: draft.mode,
            organizationName: draft.organizationName,
            organizationNumber: draft.orgNumber,
            policeDistrictSlug: undefined,
            sizeProfile: draft.sizeProfile,
            customThresholds: nextThresholds,
            analysisTitle: draft.analysisTitle || prev.profile.analysisTitle,
            responsibleLead: draft.responsibleLead,
            populationOrSizeNote:
              draft.populationOrSizeNote || prev.profile.populationOrSizeNote,
            background:
              mergeUniqueText(draft.background, draft.guidelines) || prev.profile.background,
            goals: draft.goals || prev.profile.goals,
            guidelines: undefined,
          },
          description: {
            ...prev.description,
            geographyAndNature:
              draft.geographyAndNature || prev.description.geographyAndNature,
            demographics:
              mergeUniqueText(draft.demographics, draft.businessAndActivities) ||
              prev.description.demographics,
            criticalSupplyLines:
              draft.criticalSupplyLines || prev.description.criticalSupplyLines,
            businessAndActivities: undefined,
            totalDefense: undefined,
            externalFactors:
              mergeUniqueText(draft.externalFactors, draft.totalDefense) ||
              prev.description.externalFactors,
            knowledgeSources: [...extraSources, ...baseSources],
          },
          actors: newActors ?? prev.actors,
          events: newEvents ?? prev.events,
          actionPlan: newActionPlan ?? prev.actionPlan,
          savedNews: (() => {
            const existing =
              prev.profile.organizationName !== draft.organizationName
                ? []
                : prev.savedNews ?? [];
            const incoming = draft.policeNews ?? [];
            const seenUrls = new Set(existing.map((n) => n.url));
            const merged = [...existing];
            for (const item of incoming) {
              if (!seenUrls.has(item.url)) {
                seenUrls.add(item.url);
                merged.push(item);
              }
            }
            return merged.slice(0, MAX_IMPORT_NEWS);
          })(),
          researchMetadata: {
            importKind: "organization",
            sourceUrl: draft.sourceUrl,
            domain: draft.domain,
            fetchedAt: new Date().toISOString(),
            sourcesUsed: draft.sourcesUsed,
            orgNumber: draft.orgNumber,
            municipalityCode: draft.municipalityCode,
            countyName: draft.countyName,
            population: draft.population,
            populationYear: draft.populationYear,
            areaKm2: draft.areaKm2,
            employees: draft.employees,
            industry: draft.industry,
            neighborMunicipalities: draft.neighborMunicipalities,
            subUnitCount: draft.subUnitCount,
            leaderName: draft.leaderName,
            nveFloodLevel: draft.nveFloodLevel,
            nveLandslideLevel: draft.nveLandslideLevel,
          },
        };
      });

      if (newEvents && newEvents.length > 0) {
        setSelectedEventId(newEvents[0].id);
      }
      router.push(SECTION_PATHS[options?.targetSection ?? "oversikt"]);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      showToast(
        `Importerte reelle data for «${draft.organizationName}» fra ${draft.sourcesUsed.join(
          ", "
        )}.`,
        "success"
      );
    },
    [router, updateProject, showToast]
  );

  const applyImportedObject = useCallback(
    (
      draft: ImportedObjectDraft,
      options?: {
        targetSection?: NavSectionId;
        populateActors?: boolean;
        populateStarterEvents?: boolean;
      }
    ) => {
      const populateActors = options?.populateActors !== false;
      const populateEvents = options?.populateStarterEvents !== false;
      const newEvents = populateEvents ? buildTailoredObjectEvents(draft) : null;
      const newActors = populateActors ? buildTailoredObjectActors(draft) : null;
      const newActionPlan =
        newEvents !== null ? buildTailoredObjectActionPlan(newEvents, draft) : null;

      updateProject((prev) => {
        const nextThresholds =
          draft.sizeProfile !== "egendefinert"
            ? structuredClone(PRESET_THRESHOLDS[draft.sizeProfile])
            : prev.profile.customThresholds;

        const objectMapSourceId = "ks-imported-object-maps";
        const brregObjSourceId = "ks-imported-object-brreg";
        const baseSources = prev.description.knowledgeSources
          .filter(
            (ks) =>
              ks.id !== objectMapSourceId &&
              ks.id !== brregObjSourceId &&
              ks.id !== "ks-imported-website" &&
              ks.id !== "ks-imported-brreg" &&
              ks.id !== "ks-imported-politiet"
          )
          .map((ks) => {
            if (ks.id === "ks-7") {
              return {
                ...ks,
                checked: true,
                notes: `Kartverket/Geonorge: ${draft.streetAddress}${
                  draft.cadastralId ? ` · ${draft.cadastralId}` : ""
                }${
                  draft.elevationMeters !== undefined
                    ? ` · ${draft.elevationMeters.toLocaleString("nb-NO")} moh.`
                    : ""
                }${draft.municipalityName ? ` · ${draft.municipalityName}` : ""}`,
              };
            }
            if (ks.id === "ks-2" && (draft.nveFloodLevel || draft.nveLandslideLevel)) {
              return {
                ...ks,
                checked: true,
                notes: `NVE Varsom: flomnivå ${draft.nveFloodLevel ?? 1}, skrednivå ${
                  draft.nveLandslideLevel ?? 1
                }`,
              };
            }
            return ks;
          });

        const extraSources = [
          {
            id: objectMapSourceId,
            name: "Google Maps & Geonorge (Objektlokasjon og høyde)",
            provider: "Google Maps / Kartverket",
            description: `Punktdata for ${draft.objectName} (${draft.latitude.toFixed(
              5
            )}, ${draft.longitude.toFixed(5)})`,
            inKunnskapsbanken: false,
            checked: true,
            notes: [
              draft.streetAddress,
              draft.cadastralId,
              draft.elevationMeters !== undefined
                ? `${draft.elevationMeters.toLocaleString("nb-NO")} moh.`
                : undefined,
              draft.googleMapsUrl,
            ]
              .filter(Boolean)
              .join(" · "),
          },
          ...(draft.registeredEntities.length > 0
            ? [
                {
                  id: brregObjSourceId,
                  name: "Enhetsregisteret (Virksomheter på adressen)",
                  provider: "Brønnøysundregistrene",
                  description: `${draft.registeredEntities.length} registrerte virksomheter på ${draft.streetAddress}`,
                  inKunnskapsbanken: false,
                  checked: true,
                  notes: draft.registeredEntities
                    .slice(0, 4)
                    .map((e) => `${e.name} (${e.orgNumber})`)
                    .join(", "),
                },
              ]
            : []),
          ...(draft.policeNews && draft.policeNews.length > 0
            ? [
                {
                  id: "ks-imported-politiet",
                  name: `${draft.policeDistrictName || "Politiet"} – Siste nytt`,
                  provider: "Politiet (politiet.no/siste-nytt)",
                  description: `${draft.policeNews.length} aktuelle meldinger hentet fra politidistriktet ved import`,
                  inKunnskapsbanken: false,
                  checked: true,
                  notes: draft.policeDistrictUrl || "https://www.politiet.no/siste-nytt",
                },
              ]
            : []),
        ];

        const addrLabel =
          draft.streetAddress ||
          `${draft.latitude.toFixed(5)}, ${draft.longitude.toFixed(5)}`;

        return {
          ...prev,
          profile: {
            ...prev.profile,
            mode: draft.mode,
            organizationName: draft.objectName,
            organizationNumber: draft.registeredEntities[0]?.orgNumber,
            policeDistrictSlug: undefined,
            responsibleLead: `Objekteier / Sikkerhetsansvarlig, ${draft.objectName}`,
            sizeProfile: draft.sizeProfile,
            customThresholds: nextThresholds,
            analysisTitle: draft.analysisTitle || prev.profile.analysisTitle,
            populationOrSizeNote:
              draft.populationOrSizeNote || prev.profile.populationOrSizeNote,
            background:
              mergeUniqueText(draft.background, draft.guidelines) || prev.profile.background,
            goals: draft.goals || prev.profile.goals,
            guidelines: undefined,
          },
          description: {
            ...prev.description,
            geographyAndNature:
              draft.geographyAndNature || prev.description.geographyAndNature,
            demographics:
              mergeUniqueText(draft.demographics, draft.businessAndActivities) ||
              prev.description.demographics,
            criticalSupplyLines:
              draft.criticalSupplyLines || prev.description.criticalSupplyLines,
            businessAndActivities: undefined,
            totalDefense: undefined,
            externalFactors:
              mergeUniqueText(draft.externalFactors, draft.totalDefense) ||
              prev.description.externalFactors,
            knowledgeSources: [...extraSources, ...baseSources],
          },
          actors: newActors ?? prev.actors,
          events: newEvents ?? prev.events,
          actionPlan: newActionPlan ?? prev.actionPlan,
          savedNews: (() => {
            const existing =
              prev.profile.organizationName !== draft.objectName
                ? []
                : prev.savedNews ?? [];
            const incoming = draft.policeNews ?? [];
            const seenUrls = new Set(existing.map((n) => n.url));
            const merged = [...existing];
            for (const item of incoming) {
              if (!seenUrls.has(item.url)) {
                seenUrls.add(item.url);
                merged.push(item);
              }
            }
            return merged.slice(0, MAX_IMPORT_NEWS);
          })(),
          researchMetadata: {
            importKind: "object",
            sourceUrl: draft.googleMapsUrl,
            domain: addrLabel,
            fetchedAt: new Date().toISOString(),
            sourcesUsed: draft.sourcesUsed,
            municipalityCode: draft.municipalityCode,
            countyName: draft.countyName,
            nveFloodLevel: draft.nveFloodLevel,
            nveLandslideLevel: draft.nveLandslideLevel,
            streetAddress: draft.streetAddress,
            postalCode: draft.postalCode,
            postalCity: draft.postalCity,
            cadastralId: draft.cadastralId,
            latitude: draft.latitude,
            longitude: draft.longitude,
            elevationMeters: draft.elevationMeters,
            terrainType: draft.terrainType,
            googleMapsUrl: draft.googleMapsUrl,
            registeredEntitiesAtAddress: draft.registeredEntities.map(
              (e) => `${e.name} (${e.orgNumber})`
            ),
          },
        };
      });

      if (newEvents && newEvents.length > 0) {
        setSelectedEventId(newEvents[0].id);
      }
      router.push(SECTION_PATHS[options?.targetSection ?? "oversikt"]);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      showToast(
        `Importerte objektdata for «${draft.objectName}» fra ${draft.sourcesUsed.join(
          ", "
        )}.`,
        "success"
      );
    },
    [router, updateProject, showToast]
  );

  const enterWorkspace = useCallback(
    (options?: { mode?: AnalysisMode; section?: NavSectionId }) => {
      if (options?.mode) {
        const targetMode = options.mode;
        updateProject((prev) => ({
          ...prev,
          profile: {
            ...prev.profile,
            mode: targetMode,
          },
        }));
      }
      router.push(SECTION_PATHS[options?.section ?? "oversikt"]);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [router, updateProject]
  );

  const exportJson = useCallback(() => {
    const slug = (project.profile.organizationName || "helhetlig-ros")
      .toLowerCase()
      .replace(/[^a-z0-9æøå]+/gi, "-")
      .replace(/(^-|-$)/g, "");
    const dateStr = new Date().toISOString().slice(0, 10);
    const filename = `${slug || "helhetlig-ros"}-${dateStr}.json`;
    const blob = new Blob([JSON.stringify(project, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`JSON-sikkerhetskopi eksportert (${filename}).`, "success");
  }, [project, showToast]);

  const importJson = useCallback(
    (jsonText: string): { ok: boolean; error?: string } => {
      if (new Blob([jsonText]).size > MAX_IMPORT_JSON_BYTES) {
        return {
          ok: false,
          error: "JSON-filen er for stor (maks 5 MB).",
        };
      }
      try {
        const parsed = JSON.parse(jsonText) as RosProject;
        if (
          !parsed ||
          typeof parsed !== "object" ||
          !parsed.profile ||
          !Array.isArray(parsed.events) ||
          !Array.isArray(parsed.criticalFunctions)
        ) {
          return {
            ok: false,
            error: "Filen har ikke gyldig format for Helhetlig ROS-analyse.",
          };
        }
        const normalized = normalizeLoadedProject({
          ...parsed,
          lastUpdated: new Date().toISOString(),
        });
        setProject(normalized);
        setSelectedEventId(normalized.events[0]?.id ?? null);
        showToast("ROS-analyse importert fra JSON.", "success");
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: "Kunne ikke lese JSON-filen. Kontroller at filen ikke er skadet.",
        };
      }
    },
    [showToast]
  );

  const syncMeasuresToActionPlan = useCallback((): number => {
    const existingKeys = new Set(
      project.actionPlan
        .filter((a) => a.sourceMeasureId)
        .map((a) => `${a.sourceEventId}:${a.sourceMeasureId}`)
    );

    const newItems: ActionPlanItem[] = [];
    const defaultHovedmal =
      project.profile.mode === "virksomhet"
        ? "En robust og forberedt virksomhet"
        : "En robust og forberedt kommune";

    for (const evt of project.events) {
      const allMeasures = [
        ...evt.preventiveMeasures.map((m) => ({
          ...m,
          defaultDelmal:
            "Styrket hensyn til samfunnssikkerhet i det forebyggende arbeidet",
        })),
        ...evt.mitigatingMeasures.map((m) => ({
          ...m,
          defaultDelmal: "God beredskap og krisehåndteringsevne",
        })),
      ];

      for (const m of allMeasures) {
        if (!m.text.trim()) continue;
        const key = `${evt.id}:${m.id}`;
        if (!existingKeys.has(key)) {
          existingKeys.add(key);
          newItems.push({
            id: `ap-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            sourceEventId: evt.id,
            sourceMeasureId: m.id,
            sourceEventName: `${evt.number}. ${evt.name}`,
            hovedmal: defaultHovedmal,
            delmal: m.defaultDelmal,
            tiltak: m.text.trim(),
            virkemiddel: m.virkemiddel,
            styrbarhet: evt.controllability.level,
            ansvarlig: "",
            frist: "",
            status: "Ikke startet",
          });
        }
      }
    }

    if (newItems.length > 0) {
      const newIds = new Set(newItems.map((i) => i.id));
      updateProject((prev) => ({
        ...prev,
        actionPlan: [
          ...prev.actionPlan,
          ...newItems.filter((item) => !prev.actionPlan.some((a) => a.id === item.id)),
        ],
      }));
      showToast(`${newIds.size} nye tiltak hentet fra analyseskjemaene.`, "success");
      return newIds.size;
    }

    showToast("Alle tiltak fra analyseskjemaene finnes allerede i oppfølgingsplanen.", "info");
    return 0;
  }, [project, updateProject, showToast]);

  const progress = useMemo(() => computeProjectProgress(project), [project]);
  const terms = useMemo(() => getTerminology(project.profile.mode), [project.profile.mode]);

  const value = useMemo<RosContextValue>(
    () => ({
      project,
      hydrated,
      showLanding,
      setShowLanding,
      enterWorkspace,
      activePhase,
      activeSection,
      setActiveSection,
      activeFormStep,
      setActiveFormStep,
      selectedEventId,
      setSelectedEventId,
      openEventForm,
      updateProject,
      updateEvent,
      applyImportedOrganization,
      applyImportedObject,
      resetProject,
      exportJson,
      importJson,
      syncMeasuresToActionPlan,
      progress,
      terms,
      lastSavedAt,
      toast,
      showToast,
    }),
    [
      project,
      hydrated,
      showLanding,
      setShowLanding,
      enterWorkspace,
      activePhase,
      activeSection,
      setActiveSection,
      activeFormStep,
      setActiveFormStep,
      selectedEventId,
      openEventForm,
      updateProject,
      updateEvent,
      applyImportedOrganization,
      applyImportedObject,
      resetProject,
      exportJson,
      importJson,
      syncMeasuresToActionPlan,
      progress,
      terms,
      lastSavedAt,
      toast,
      showToast,
    ]
  );

  return <RosContext.Provider value={value}>{children}</RosContext.Provider>;
}

export function useRos() {
  const ctx = useContext(RosContext);
  if (!ctx) throw new Error("useRos must be used within RosProvider");
  return ctx;
}
