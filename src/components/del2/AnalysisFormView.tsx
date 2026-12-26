"use client";

import React, { useEffect, useState } from "react";
import { useRos } from "@/context/RosContext";
import { Card, ExemptBadge, LevelBadge, SectionHeader } from "@/components/ui/Badges";
import { ConsequenceHelperPanel } from "@/components/del2/ConsequenceHelperPanel";
import {
  CONSEQUENCE_LABELS,
  CONSEQUENCE_TYPES,
  DSB_ANNUAL_TO_100Y_TABLE,
  DSB_EVENT_LIBRARY,
  OVERALL_CONSEQUENCE_LABELS,
  PROBABILITY_SCALE,
  SOCIETAL_VALUE_GROUPS,
  UNCERTAINTY_CRITERIA,
} from "@/data/dsbReference";
import {
  annualToHundredYearPercent,
  getProbabilityMeta,
  getThresholdTextForType,
  hasAnyConsequenceScore,
  probabilityLevelFromHundredYear,
  suggestOverallConsequence,
  suggestRiskLevel,
  suggestUncertaintyLevel,
} from "@/lib/calculations";
import {
  ConsequenceScore,
  ConsequenceTypeKey,
  OverallConsequenceLevel,
  ProbabilityLevel,
  RosEvent,
  ThreeLevel,
  VulnerabilityLevel,
} from "@/types/ros";
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  GitFork,
  HelpCircle,
  Lock,
  Plus,
  Trash2,
} from "lucide-react";

type FormTabId =
  | "beskrivelse"
  | "sarbarhet"
  | "sannsynlighet"
  | "konsekvens"
  | "usikkerhet"
  | "risiko"
  | "tiltak";

const FORM_TABS: { id: FormTabId; short: string; label: string }[] = [
  { id: "beskrivelse", short: "1", label: "Hendelsesbeskrivelse" },
  { id: "sarbarhet", short: "2", label: "Sårbarhet" },
  { id: "sannsynlighet", short: "3", label: "Sannsynlighet" },
  { id: "konsekvens", short: "4", label: "Konsekvenser (0–5)" },
  { id: "usikkerhet", short: "5", label: "Usikkerhet" },
  { id: "risiko", short: "6", label: "Beskrive risiko" },
  { id: "tiltak", short: "7", label: "Tiltak & styrbarhet" },
];

const inputClass =
  "w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-2 text-sm text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:ring-2 focus:ring-ax-blue/25 focus:outline-none";

export function AnalysisFormView() {
  const {
    project,
    selectedEventId,
    setSelectedEventId,
    updateProject,
    updateEvent,
    setActiveSection,
    activeFormStep,
    setActiveFormStep,
    syncMeasuresToActionPlan,
    terms,
    showToast,
  } = useRos();

  const activeTab: FormTabId = activeFormStep;
  const setActiveTab = setActiveFormStep;
  const [newFactor, setNewFactor] = useState("");
  const [newExistingMeasure, setNewExistingMeasure] = useState("");
  const [newPreventive, setNewPreventive] = useState("");
  const [newPreventiveType, setNewPreventiveType] = useState<
    "Forebygging" | "Beredskap" | "Kvalitetssikring"
  >("Forebygging");
  const [newMitigating, setNewMitigating] = useState("");
  const [newMitigatingType, setNewMitigatingType] = useState<
    "Forebygging" | "Beredskap" | "Kvalitetssikring"
  >("Beredskap");
  const [openHelperKey, setOpenHelperKey] = useState<ConsequenceTypeKey | null>(null);
  const [calcAnnualInput, setCalcAnnualInput] = useState<string>("");

  useEffect(() => {
    if (project.events.length > 0 && !project.events.some((e) => e.id === selectedEventId)) {
      setSelectedEventId(project.events[0].id);
    }
  }, [project.events, selectedEventId, setSelectedEventId]);

  const currentEvent = project.events.find((e) => e.id === selectedEventId) ?? project.events[0];

  useEffect(() => {
    if (currentEvent?.probability.annualProbabilityPercent != null) {
      setCalcAnnualInput(String(currentEvent.probability.annualProbabilityPercent));
    } else {
      setCalcAnnualInput("");
    }
    setOpenHelperKey(null);
    // Only reset typed input when switching events — prevents stripping "0," or "0.0" mid-typing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentEvent?.id]);

  if (!currentEvent) {
    return (
      <div className="space-y-6">
        <SectionHeader
          phase="Del 2: Gjennomføre helhetlig ROS · Steg 2 av 2"
          title="Digitalt analyseskjema"
          subtitle="Velg først én eller flere uønskede hendelser i steg 2.1 før du fyller ut analyseskjemaet."
        />
        <Card>
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <AlertTriangle className="h-9 w-9 text-ax-border-input" />
            <p className="mt-2 text-sm font-bold text-ax-text">
              Ingen uønskede hendelser funnet
            </p>
            <button
              type="button"
              onClick={() => setActiveSection("del2-hendelser")}
              className="mt-4 inline-flex items-center gap-2 rounded-[6px] bg-ax-blue-btn px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover"
            >
              Gå til 2.1 Utvalg av hendelser
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </Card>
      </div>
    );
  }

  const activeFunctions = project.criticalFunctions.filter((f) => f.active);
  const tabIndex = FORM_TABS.findIndex((t) => t.id === activeTab);

  const tabDone: Record<FormTabId, boolean> = {
    beskrivelse:
      currentEvent.description.trim().length > 0 ||
      currentEvent.contributingFactors.length > 0 ||
      currentEvent.existingMeasures.trim().length > 0,
    sarbarhet:
      currentEvent.vulnerability.overallSummary.trim().length > 0 ||
      currentEvent.vulnerability.affectedFunctions.length > 0 ||
      currentEvent.vulnerability.aggravatingCharacteristics.trim().length > 0 ||
      currentEvent.vulnerability.cascadingEffects.trim().length > 0,
    sannsynlighet:
      currentEvent.probability.takenForGranted ||
      currentEvent.probability.annualProbabilityPercent !== null ||
      currentEvent.probability.rationale.trim().length > 0,
    konsekvens:
      hasAnyConsequenceScore(currentEvent.consequence.entries) ||
      currentEvent.consequence.overallRationale.trim().length > 0,
    usikkerhet:
      currentEvent.uncertainty.rationale.trim().length > 0 ||
      currentEvent.uncertainty.manualOverride ||
      Object.values(currentEvent.uncertainty.criteria).some(Boolean),
    risiko:
      currentEvent.risk.rationale.trim().length > 0 ||
      currentEvent.risk.manualOverride ||
      (hasAnyConsequenceScore(currentEvent.consequence.entries) &&
        (currentEvent.probability.takenForGranted ||
          currentEvent.probability.annualProbabilityPercent !== null ||
          currentEvent.probability.rationale.trim().length > 0)),
    tiltak:
      currentEvent.preventiveMeasures.length > 0 ||
      currentEvent.mitigatingMeasures.length > 0 ||
      currentEvent.controllability.rationale.trim().length > 0,
  };

  const patchEvent = (fn: (evt: RosEvent) => RosEvent) => {
    updateEvent(currentEvent.id, fn);
  };

  const withAutoRisk = (ev: RosEvent): RosEvent => {
    if (ev.risk.manualOverride) return ev;
    return {
      ...ev,
      risk: {
        ...ev.risk,
        level: suggestRiskLevel(
          ev.probability.level,
          ev.consequence.overallLevel,
          ev.probability.takenForGranted
        ),
      },
    };
  };

  const updateEventIdentity = (patch: { number?: number; name?: string }) => {
    updateProject((prev) => {
      let nextLabel: string | null = null;
      const nextEvents = prev.events.map((ev) => {
        if (ev.id !== currentEvent.id) return ev;
        const nextNum = patch.number ?? ev.number;
        const nextName = patch.name ?? ev.name;
        nextLabel = `${nextNum}. ${nextName}`;
        return { ...ev, number: nextNum, name: nextName };
      });
      return {
        ...prev,
        events: nextEvents,
        actionPlan: nextLabel
          ? prev.actionPlan.map((a) =>
              a.sourceEventId === currentEvent.id ? { ...a, sourceEventName: nextLabel! } : a
            )
          : prev.actionPlan,
      };
    });
  };

  const addFactor = () => {
    if (!newFactor.trim()) return;
    patchEvent((e) => ({
      ...e,
      contributingFactors: [...e.contributingFactors, newFactor.trim()],
    }));
    setNewFactor("");
  };

  const removeFactor = (idx: number) => {
    patchEvent((e) => ({
      ...e,
      contributingFactors: e.contributingFactors.filter((_, i) => i !== idx),
    }));
  };

  const existingMeasuresList = currentEvent.existingMeasures
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*[•\-*]\s*/, "").trim())
    .filter(Boolean);

  const addExistingMeasure = () => {
    const trimmed = newExistingMeasure.trim();
    if (!trimmed) return;
    const nextList = [...existingMeasuresList, trimmed];
    patchEvent((e) => ({
      ...e,
      existingMeasures: nextList.join("\n"),
    }));
    setNewExistingMeasure("");
  };

  const removeExistingMeasure = (idx: number) => {
    const nextList = existingMeasuresList.filter((_, i) => i !== idx);
    patchEvent((e) => ({
      ...e,
      existingMeasures: nextList.join("\n"),
    }));
  };

  const toggleAffectedFunction = (fnId: string) => {
    patchEvent((e) => {
      const exists = e.vulnerability.affectedFunctions.includes(fnId);
      return {
        ...e,
        vulnerability: {
          ...e.vulnerability,
          affectedFunctions: exists
            ? e.vulnerability.affectedFunctions.filter((id) => id !== fnId)
            : [...e.vulnerability.affectedFunctions, fnId],
        },
      };
    });
  };

  const handleAnnualCalcChange = (raw: string) => {
    setCalcAnnualInput(raw);
    const parsed = parseFloat(raw.replace(",", "."));
    if (!Number.isFinite(parsed) || parsed < 0) {
      patchEvent((e) => ({
        ...e,
        probability: {
          ...e.probability,
          annualProbabilityPercent: null,
          hundredYearProbabilityPercent: null,
        },
      }));
      return;
    }
    const p100 = annualToHundredYearPercent(parsed);
    const level = probabilityLevelFromHundredYear(p100);
    patchEvent((e) =>
      withAutoRisk({
        ...e,
        probability: {
          ...e.probability,
          takenForGranted: false,
          annualProbabilityPercent: parsed,
          hundredYearProbabilityPercent: p100,
          level,
        },
      })
    );
  };

  const updateConsequenceScore = (key: ConsequenceTypeKey, score: ConsequenceScore) => {
    patchEvent((e) => {
      const nextEntries = {
        ...e.consequence.entries,
        [key]: { ...e.consequence.entries[key], score },
      };
      const nextOverall = e.consequence.manualOverride
        ? e.consequence.overallLevel
        : suggestOverallConsequence(nextEntries);
      return withAutoRisk({
        ...e,
        consequence: {
          ...e.consequence,
          entries: nextEntries,
          overallLevel: nextOverall,
        },
      });
    });
  };

  const updateConsequenceRationale = (key: ConsequenceTypeKey, rationale: string) => {
    patchEvent((e) => ({
      ...e,
      consequence: {
        ...e.consequence,
        entries: {
          ...e.consequence.entries,
          [key]: { ...e.consequence.entries[key], rationale },
        },
      },
    }));
  };

  const toggleUncertaintyCriterion = (
    key: keyof typeof currentEvent.uncertainty.criteria
  ) => {
    patchEvent((e) => {
      const nextCriteria = {
        ...e.uncertainty.criteria,
        [key]: !e.uncertainty.criteria[key],
      };
      const suggested = suggestUncertaintyLevel(nextCriteria);
      return {
        ...e,
        uncertainty: {
          ...e.uncertainty,
          criteria: nextCriteria,
          level: e.uncertainty.manualOverride ? e.uncertainty.level : suggested,
        },
      };
    });
  };

  const addMeasure = (kind: "preventive" | "mitigating") => {
    const text = kind === "preventive" ? newPreventive.trim() : newMitigating.trim();
    if (!text) return;
    const virkemiddel = kind === "preventive" ? newPreventiveType : newMitigatingType;
    const item = {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text,
      virkemiddel,
    };
    patchEvent((e) => ({
      ...e,
      preventiveMeasures:
        kind === "preventive" ? [...e.preventiveMeasures, item] : e.preventiveMeasures,
      mitigatingMeasures:
        kind === "mitigating" ? [...e.mitigatingMeasures, item] : e.mitigatingMeasures,
    }));
    if (kind === "preventive") setNewPreventive("");
    else setNewMitigating("");
  };

  const removeMeasure = (kind: "preventive" | "mitigating", id: string) => {
    updateProject((prev) => ({
      ...prev,
      events: prev.events.map((e) => {
        if (e.id !== currentEvent.id) return e;
        return {
          ...e,
          preventiveMeasures:
            kind === "preventive"
              ? e.preventiveMeasures.filter((m) => m.id !== id)
              : e.preventiveMeasures,
          mitigatingMeasures:
            kind === "mitigating"
              ? e.mitigatingMeasures.filter((m) => m.id !== id)
              : e.mitigatingMeasures,
        };
      }),
      actionPlan: prev.actionPlan.filter(
        (a) =>
          !(
            a.sourceMeasureId === id &&
            a.status === "Ikke startet" &&
            !a.ansvarlig.trim() &&
            !a.frist.trim()
          )
      ),
    }));
  };

  const suggestedUncertainty = suggestUncertaintyLevel(currentEvent.uncertainty.criteria);
  const suggestedConsequence = suggestOverallConsequence(currentEvent.consequence.entries);
  const hasConsequenceScores = hasAnyConsequenceScore(currentEvent.consequence.entries);
  const suggestedRisk = suggestRiskLevel(
    currentEvent.probability.level,
    currentEvent.consequence.overallLevel,
    currentEvent.probability.takenForGranted
  );
  const activeAffectedCount = currentEvent.vulnerability.affectedFunctions.filter((id) =>
    activeFunctions.some((f) => f.id === id)
  ).length;
  const probMeta = getProbabilityMeta(currentEvent.probability.level);

  return (
    <div className="space-y-5">
      <SectionHeader
        phase="Del 2: Gjennomføre helhetlig ROS · DSB Vedlegg 1"
        title="Digitalt analyseskjema"
        subtitle="Strukturer og dokumenter vurderingene av hver enkelt uønsket hendelse i tråd med DSBs offisielle analyseskjema."
        rightSlot={
          <>
            <button
              type="button"
              onClick={() => setActiveSection("del3-sloyfe")}
              className="inline-flex h-10 items-center gap-2 rounded-[6px] border-2 border-ax-blue bg-ax-surface px-4 text-sm font-bold text-ax-blue shadow-xs hover:bg-ax-blue-soft"
            >
              <GitFork className="h-4 w-4" />
              Se i Sløyfemodell
            </button>
            <button
              type="button"
              onClick={() => setActiveSection("del3-dashbord")}
              className="inline-flex h-10 items-center gap-2 rounded-[6px] bg-ax-blue-btn px-4 text-sm font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover"
            >
              Sammenstilt ROS (Del 3)
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        }
      />

      {/* Event Switcher & 7-Step Aksel Stepper Tabs */}
      <div className="rounded-[8px] border border-ax-border bg-ax-surface p-3.5 shadow-[0_1px_2px_rgba(35,38,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            <span className="shrink-0 text-xs font-bold text-ax-text-subtle">Aktiv hendelse:</span>
            <select
              value={currentEvent.id}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="h-9 w-full rounded-[4px] border border-ax-border-input bg-ax-bg px-3 text-sm font-bold text-ax-text focus:border-ax-blue focus:bg-ax-surface focus:outline-none sm:w-auto sm:min-w-[280px] sm:max-w-xl"
            >
              {project.events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  Nr. {ev.number}: {ev.name} ({ev.category})
                </option>
              ))}
            </select>
            {currentEvent.exemptFromPublic && <ExemptBadge />}
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2 text-xs">
            <span className="text-ax-text-subtle">Risiko:</span>
            <LevelBadge level={currentEvent.risk.level} size="xs" />
            <span className="text-ax-text-subtle">Usikkerhet:</span>
            <LevelBadge level={currentEvent.uncertainty.level} size="xs" />
            <span className="text-ax-text-subtle">Styrbarhet:</span>
            <LevelBadge level={currentEvent.controllability.level} size="xs" />
          </div>
        </div>

        {/* 7-Step Horizontal Sub-Page Bar */}
        <div className="mt-3 flex items-center gap-1 overflow-x-auto border-t border-ax-subtle pt-3 pb-0.5">
          {FORM_TABS.map((tab, idx) => {
            const active = tab.id === activeTab;
            const done = tabDone[tab.id];
            return (
              <React.Fragment key={tab.id}>
                <button
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-[6px] border-2 px-3 text-xs font-semibold transition ${
                    active
                      ? "border-ax-blue bg-ax-blue-btn text-white"
                      : done
                      ? "border-ax-success-border bg-ax-success-bg text-ax-success-text hover:border-ax-success-dot"
                      : "border-ax-border bg-ax-bg text-ax-text hover:border-ax-blue hover:bg-ax-blue-soft"
                  }`}
                >
                  <span
                    className={`inline-flex h-4 w-4 items-center justify-center rounded font-mono text-[10px] font-bold ${
                      active
                        ? "bg-white text-[#0067C5]"
                        : done
                        ? "bg-ax-success-dot text-white"
                        : "bg-ax-subtle text-ax-text-subtle"
                    }`}
                  >
                    {tab.short}
                  </span>
                  <span>{tab.label}</span>
                  {done && (
                    <CheckCircle2
                      className={`h-3.5 w-3.5 shrink-0 ${
                        active ? "text-[#CCF1D6]" : "text-ax-success-dot"
                      }`}
                      aria-label="Gjennomført"
                    />
                  )}
                </button>
                {idx < FORM_TABS.length - 1 && (
                  <ArrowRight
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 text-ax-text-subtle/60"
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* TAB 1: HENDELSESBESKRIVELSE */}
      {activeTab === "beskrivelse" && (
        <Card
          eyebrow="DSB 2.2"
          title="1. Hendelsesbeskrivelse"
          description="Beskriv scenarioet konkret i tid, rom og omfang, samt medvirkende faktorer og eksisterende barrierer."
        >
          <div className="grid gap-4 sm:grid-cols-12">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-ax-text">Hendelse nr.</label>
              <input
                type="number"
                min={1}
                value={currentEvent.number}
                onChange={(e) =>
                  updateEventIdentity({ number: Math.max(1, Number(e.target.value) || 1) })
                }
                className={`${inputClass} font-mono font-bold tabular`}
              />
            </div>
            <div className="sm:col-span-6">
              <label className="mb-1 block text-xs font-bold text-ax-text">
                Navn på uønsket hendelse
              </label>
              <input
                type="text"
                value={currentEvent.name}
                onChange={(e) => updateEventIdentity({ name: e.target.value })}
                className={`${inputClass} font-semibold`}
              />
            </div>
            <div className="sm:col-span-4">
              <label className="mb-1 block text-xs font-bold text-ax-text">DSB-kategori</label>
              <select
                value={currentEvent.category}
                onChange={(e) => patchEvent((ev) => ({ ...ev, category: e.target.value }))}
                className={inputClass}
              >
                {DSB_EVENT_LIBRARY.map((c) => (
                  <option key={c.category} value={c.category}>
                    {c.category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1 block text-xs font-bold text-ax-text">
              Beskrivelse av hendelsen / scenarioet
            </label>
            <textarea
              rows={4}
              value={currentEvent.description}
              onChange={(e) => patchEvent((ev) => ({ ...ev, description: e.target.value }))}
              placeholder="Beskriv hva som skjer, når og hvor hendelsen inntreffer, omfang, og hva som umiddelbart rammes..."
              className={inputClass}
            />
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {/* Contributing factors list */}
            <div className="rounded-[8px] border border-ax-border bg-ax-bg p-4">
              <label className="block text-xs font-bold text-ax-text">
                Medvirkende faktorer (vises på venstre side i Sløyfemodellen)
              </label>
              <p className="mt-0.5 text-[11px] text-ax-text-subtle">
                Årsaker eller bakenforliggende forhold som kan utløse eller forsterke hendelsen.
              </p>
              <div className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  value={newFactor}
                  onChange={(e) => setNewFactor(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addFactor();
                    }
                  }}
                  placeholder="F.eks. Kraftig nedbør, erosjon, anleggsvirksomhet..."
                  className="flex-1 rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-1.5 text-xs text-ax-text focus:border-ax-blue focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addFactor}
                  className="inline-flex items-center gap-1.5 rounded-[6px] bg-ax-blue-btn px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover sm:text-sm"
                >
                  <Plus className="h-4 w-4" />
                  Legg til
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {currentEvent.contributingFactors.length === 0 ? (
                  <span className="text-xs text-ax-text-subtle italic">
                    Ingen medvirkende faktorer lagt til ennå.
                  </span>
                ) : (
                  currentEvent.contributingFactors.map((fac, idx) => (
                    <span
                      key={`${fac}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-[4px] border border-ax-border-strong bg-ax-surface px-2.5 py-1 text-xs font-medium text-ax-text"
                    >
                      {fac}
                      <button
                        type="button"
                        onClick={() => removeFactor(idx)}
                        className="text-ax-text-subtle hover:text-ax-danger-text"
                        aria-label={`Fjern ${fac}`}
                      >
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Existing measures */}
            <div className="rounded-[8px] border border-ax-border bg-ax-bg p-4">
              <label className="block text-xs font-bold text-ax-text">
                Eksisterende tiltak / barrierer og hvordan de fungerer
              </label>
              <p className="mt-0.5 text-[11px] text-ax-text-subtle">
                Naturlige, tekniske eller organisatoriske barrierer som allerede er på plass, samt
                kjente svakheter.
              </p>
              <div className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  value={newExistingMeasure}
                  onChange={(e) => setNewExistingMeasure(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addExistingMeasure();
                    }
                  }}
                  placeholder="F.eks. Evakueringsplan, varslingsrutiner, flomvoll, nødstrøm..."
                  className="flex-1 rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-1.5 text-xs text-ax-text focus:border-ax-blue focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addExistingMeasure}
                  className="inline-flex items-center gap-1.5 rounded-[6px] bg-ax-blue-btn px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover sm:text-sm"
                >
                  <Plus className="h-4 w-4" />
                  Legg til
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {existingMeasuresList.length === 0 ? (
                  <span className="text-xs text-ax-text-subtle italic">
                    Ingen eksisterende tiltak / barrierer lagt til ennå.
                  </span>
                ) : (
                  existingMeasuresList.map((measure, idx) => (
                    <span
                      key={`${measure}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-[4px] border border-ax-border-strong bg-ax-surface px-2.5 py-1 text-xs font-medium text-ax-text"
                    >
                      {measure}
                      <button
                        type="button"
                        onClick={() => removeExistingMeasure(idx)}
                        className="text-ax-text-subtle hover:text-ax-danger-text"
                        aria-label={`Fjern ${measure}`}
                      >
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Climate / Security / Exemption panel */}
          <div className="mt-5 grid gap-3 rounded-[8px] border border-ax-border bg-ax-bg p-4 sm:grid-cols-3">
            <div>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-ax-text">
                <input
                  type="checkbox"
                  checked={currentEvent.climateFactor}
                  onChange={(e) =>
                    patchEvent((ev) => ({ ...ev, climateFactor: e.target.checked }))
                  }
                  className="h-4 w-4 accent-ax-blue-btn"
                />
                Klimapåslag lagt til grunn
              </label>
              {currentEvent.climateFactor && (
                <input
                  type="text"
                  value={currentEvent.climateFactorNote}
                  onChange={(e) =>
                    patchEvent((ev) => ({ ...ev, climateFactorNote: e.target.value }))
                  }
                  placeholder="F.eks. 20 % eller 40 % klimapåslag..."
                  className="mt-2 w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-2.5 py-1 text-xs text-ax-text"
                />
              )}
            </div>

            <div>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-ax-text">
                <input
                  type="checkbox"
                  checked={currentEvent.securityCrisis}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    patchEvent((ev) =>
                      withAutoRisk({
                        ...ev,
                        securityCrisis: checked,
                        probability: {
                          ...ev.probability,
                          takenForGranted: checked,
                        },
                      })
                    );
                  }}
                  className="h-4 w-4 accent-ax-blue-btn"
                />
                Sikkerhetspolitisk krise / væpnet konflikt
              </label>
              <p className="mt-1 text-[11px] text-ax-text-subtle">
                Vurder samtidige/sammensatte hendelser og totalforsvarsoppgaver.
              </p>
            </div>

            <div>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-ax-text">
                <input
                  type="checkbox"
                  checked={currentEvent.exemptFromPublic}
                  onChange={(e) =>
                    patchEvent((ev) => ({ ...ev, exemptFromPublic: e.target.checked }))
                  }
                  className="h-4 w-4 accent-ax-blue-btn"
                />
                <Lock className="h-3.5 w-3.5" />
                Unntatt offentlighet
              </label>
              {currentEvent.exemptFromPublic && (
                <>
                  <input
                    type="text"
                    value={currentEvent.exemptRationale}
                    onChange={(e) =>
                      patchEvent((ev) => ({ ...ev, exemptRationale: e.target.value }))
                    }
                    placeholder="Hjemmel (f.eks. Offentleglova § 24)"
                    className="mt-2 w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-2.5 py-1 text-xs text-ax-text"
                  />
                  <p className="mt-2 rounded-[4px] border border-ax-warn-border bg-ax-warn-bg px-2.5 py-1.5 text-[11px] leading-snug text-ax-warn-text">
                    Merk (sikkerhetsloven): Data lagres lokalt i nettleseren uten serverkryptering. Ikke registrer sikkerhetsgradert informasjon (BEGRENSET eller høyere).
                  </p>
                </>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* TAB 2: SÅRBARHETSVURDERING */}
      {activeTab === "sarbarhet" && (
        <Card
          eyebrow="DSB 2.3.1"
          title="2. Sårbarhetsvurdering"
          description={`Vurder ${terms.orgGen} evne til å fungere gitt hendelsen og følgehendelser, samt hvilke kritiske funksjoner som rammes.`}
        >
          <div className="space-y-5">
            <div>
              <label className="mb-1 block text-xs font-bold text-ax-text">
                {terms.aggravatingQuestion}
              </label>
              <textarea
                rows={3}
                value={currentEvent.vulnerability.aggravatingCharacteristics}
                onChange={(e) =>
                  patchEvent((ev) => ({
                    ...ev,
                    vulnerability: {
                      ...ev.vulnerability,
                      aggravatingCharacteristics: e.target.value,
                    },
                  }))
                }
                placeholder="F.eks. kvikkleire, sårbar alderssammensetning, manglende reservekraft, lange avstander..."
                className={inputClass}
              />
            </div>

            {/* 13 Critical functions checkbox matrix */}
            <div className="rounded-[8px] border border-ax-border bg-ax-bg p-4">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-ax-text">
                    Kritiske samfunnsfunksjoner og -tjenester som blir berørt (fra Del 1)
                  </div>
                  <p className="text-[11px] text-ax-text-subtle">
                    Avkryssingene overføres direkte til Sårbarhetsmatrisen i Del 3 (DSB Figur 17).
                  </p>
                </div>
                <span className="rounded-[4px] bg-ax-navy-fill px-2.5 py-0.5 font-mono text-xs font-bold text-white tabular">
                  {activeAffectedCount}/{activeFunctions.length} berørt
                </span>
              </div>

              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {activeFunctions.map((fn) => {
                  const checked = currentEvent.vulnerability.affectedFunctions.includes(fn.id);
                  return (
                    <label
                      key={fn.id}
                      className={`flex cursor-pointer items-start gap-2 rounded-[4px] border px-3 py-2 text-xs transition ${
                        checked
                          ? "border-ax-blue bg-ax-blue-soft font-semibold text-ax-blue-deep"
                          : "border-ax-border bg-ax-surface text-ax-text hover:border-ax-blue"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAffectedFunction(fn.id)}
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-ax-blue-btn"
                      />
                      <span>
                        <span className="mr-1 font-mono text-ax-text-subtle">{fn.number}.</span>
                        {fn.name}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-ax-text">
                Følgehendelser og langvarig bortfall
              </label>
              <textarea
                rows={4}
                value={currentEvent.vulnerability.cascadingEffects}
                onChange={(e) =>
                  patchEvent((ev) => ({
                    ...ev,
                    vulnerability: { ...ev.vulnerability, cascadingEffects: e.target.value },
                  }))
                }
                placeholder="Beskriv konkrete følgehendelser (f.eks. strømbrudd -> ekom-utfall etter 4 timer -> drivstoffpumper stopper) og hvordan langvarig bortfall over flere døgn påvirker helse, vann og øvrige tjenester..."
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-ax-text">
                {terms.governanceQuestion}
              </label>
              <textarea
                rows={3}
                value={currentEvent.vulnerability.governanceImpact}
                onChange={(e) =>
                  patchEvent((ev) => ({
                    ...ev,
                    vulnerability: { ...ev.vulnerability, governanceImpact: e.target.value },
                  }))
                }
                placeholder="Belastning på kriseledelse, alternative lokaler, nødstrøm, nødnett, krisekommunikasjon og psykososialt kriseteam..."
                className={inputClass}
              />
            </div>

            {/* Evacuation & Public Warning */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-[8px] border border-ax-border bg-ax-bg p-4">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-ax-text">
                  <input
                    type="checkbox"
                    checked={currentEvent.vulnerability.evacuationNeeded}
                    onChange={(e) =>
                      patchEvent((ev) => ({
                        ...ev,
                        vulnerability: {
                          ...ev.vulnerability,
                          evacuationNeeded: e.target.checked,
                        },
                      }))
                    }
                    className="h-4 w-4 accent-ax-blue-btn"
                  />
                  Medfører hendelsen behov for evakuering?
                </label>
                {currentEvent.vulnerability.evacuationNeeded && (
                  <textarea
                    rows={2}
                    value={currentEvent.vulnerability.evacuationDetails}
                    onChange={(e) =>
                      patchEvent((ev) => ({
                        ...ev,
                        vulnerability: { ...ev.vulnerability, evacuationDetails: e.target.value },
                      }))
                    }
                    placeholder="Antall berørte, kapasitet i evakueringsplan/EPS og forpleining..."
                    className="mt-2 w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-1.5 text-xs text-ax-text focus:border-ax-blue focus:outline-none"
                  />
                )}
              </div>

              <div className="rounded-[8px] border border-ax-border bg-ax-bg p-4">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-ax-text">
                  <input
                    type="checkbox"
                    checked={currentEvent.vulnerability.publicWarningNeeded}
                    onChange={(e) =>
                      patchEvent((ev) => ({
                        ...ev,
                        vulnerability: {
                          ...ev.vulnerability,
                          publicWarningNeeded: e.target.checked,
                        },
                      }))
                    }
                    className="h-4 w-4 accent-ax-blue-btn"
                  />
                  Behov for umiddelbar befolkningsvarsling?
                </label>
                {currentEvent.vulnerability.publicWarningNeeded && (
                  <textarea
                    rows={2}
                    value={currentEvent.vulnerability.publicWarningDetails}
                    onChange={(e) =>
                      patchEvent((ev) => ({
                        ...ev,
                        vulnerability: {
                          ...ev.vulnerability,
                          publicWarningDetails: e.target.value,
                        },
                      }))
                    }
                    placeholder="Vurdering av rask varsling (politiet har ansvar ved fare for liv og helse) og egne varslingskanaler..."
                    className="mt-2 w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-1.5 text-xs text-ax-text focus:border-ax-blue focus:outline-none"
                  />
                )}
              </div>
            </div>

            {/* Overall Vulnerability */}
            <div className="rounded-[8px] border border-ax-border-strong bg-ax-bg p-4">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-ax-text">
                  Samlet vurdering av sårbarhet
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(["Lav", "Middels", "Høy", "Svært høy"] as VulnerabilityLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() =>
                        patchEvent((ev) => ({
                          ...ev,
                          vulnerability: { ...ev.vulnerability, overallLevel: lvl },
                        }))
                      }
                      className={`rounded-[6px] border-2 px-3.5 py-1.5 text-xs font-bold transition sm:text-sm ${
                        currentEvent.vulnerability.overallLevel === lvl
                          ? "border-ax-blue bg-ax-blue-btn text-white"
                          : "border-ax-border-input bg-ax-surface text-ax-text hover:bg-ax-blue-soft"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={3}
                value={currentEvent.vulnerability.overallSummary}
                onChange={(e) =>
                  patchEvent((ev) => ({
                    ...ev,
                    vulnerability: { ...ev.vulnerability, overallSummary: e.target.value },
                  }))
                }
                placeholder="Oppsummer samlet sårbarhet og hvilke kapasiteter som utfordres mest..."
                className={inputClass}
              />
            </div>
          </div>
        </Card>
      )}

      {/* TAB 3: SANNSYNLIGHETSVURDERING */}
      {activeTab === "sannsynlighet" && (
        <Card
          eyebrow="DSB 2.3.2 · 100-årsperspektiv"
          title="3. Sannsynlighetsvurdering"
          description="Vurder hvor trolig det er at hendelsen vil inntreffe i løpet av 100 år, eller ta hendelsen for gitt ved sikkerhetspolitisk krise."
        >
          {/* Taken for granted Aksel Warning Alert */}
          <div className="mb-5 rounded-[4px] border border-ax-warn-border bg-ax-warn-bg p-4">
            <label className="flex cursor-pointer items-start gap-2.5">
              <input
                type="checkbox"
                checked={currentEvent.probability.takenForGranted}
                onChange={(e) =>
                  patchEvent((ev) =>
                    withAutoRisk({
                      ...ev,
                      probability: { ...ev.probability, takenForGranted: e.target.checked },
                    })
                  )
                }
                className="mt-0.5 h-4 w-4 accent-ax-warn-dot"
              />
              <div>
                <div className="text-xs font-bold text-ax-warn-text">
                  Ta hendelsen for gitt (ikke sannsynlighetsvurdert)
                </div>
                <p className="mt-0.5 text-[11px] text-ax-warn-text/90">
                  Anbefalt av DSB (kap. 2.3.2) for sikkerhetspolitiske kriser og væpnet konflikt der
                  sannsynlighetsberegning ikke er hensiktsmessig. Hendelsen vises da i egen seksjon
                  ved risikomatrisen.
                </p>
              </div>
            </label>
          </div>

          {/* 5-level scale */}
          <div
            className={
              currentEvent.probability.takenForGranted ? "pointer-events-none opacity-45" : ""
            }
          >
            <div className="mb-2 text-xs font-bold text-ax-text">
              Velg sannsynlighetskategori (100-årsperspektiv)
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {PROBABILITY_SCALE.map((item) => {
                const selected = currentEvent.probability.level === item.level;
                return (
                  <button
                    key={item.level}
                    type="button"
                    onClick={() => {
                      setCalcAnnualInput("");
                      patchEvent((ev) =>
                        withAutoRisk({
                          ...ev,
                          probability: {
                            ...ev.probability,
                            level: item.level as ProbabilityLevel,
                            annualProbabilityPercent: null,
                            hundredYearProbabilityPercent: null,
                          },
                        })
                      );
                    }}
                    className={`rounded-[8px] border p-3 text-left transition ${
                      selected
                        ? "border-ax-blue bg-ax-blue-soft ring-1 ring-ax-blue"
                        : "border-ax-border-strong bg-ax-surface hover:border-ax-blue"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-[4px] font-mono text-xs font-bold ${
                          selected ? "bg-ax-blue-btn text-white" : "bg-ax-ink-surface text-white"
                        }`}
                      >
                        {item.code}
                      </span>
                      <span className="font-mono text-xs font-bold text-ax-blue tabular">
                        {item.range}
                      </span>
                    </div>
                    <div className="mt-2 text-sm font-bold text-ax-text">{item.label}</div>
                    <p className="mt-1 text-[11px] leading-snug text-ax-text-subtle">
                      {item.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Built-in Annual -> 100-year Calculator */}
            <div className="mt-5 rounded-[8px] border border-ax-border bg-ax-bg p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-ax-text">
                <Calculator className="h-4 w-4 text-ax-blue" />
                Sannsynlighetskalkulator: Årlig sannsynlighet (%) → 100-årssannsynlighet
              </div>
              <p className="mt-1 text-[11px] text-ax-text-subtle">
                Formel fra DSB Vedlegg 3:{" "}
                <code className="rounded bg-ax-subtle px-1.5 py-0.5 font-mono text-[11px] text-ax-text">
                  P₁₀₀ = 1 − (1 − p)¹⁰⁰
                </code>
                . Skriv inn årlig sannsynlighet (f.eks. <code className="font-mono">0.5</code> for
                en 200-årshendelse) for automatisk omregning og valg av kategori.
              </p>

              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-ax-text">
                    Årlig sannsynlighet (%)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={calcAnnualInput}
                    onChange={(e) => handleAnnualCalcChange(e.target.value)}
                    placeholder="F.eks. 0.5"
                    className="w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-2 font-mono text-sm font-bold text-ax-text tabular focus:border-ax-blue focus:outline-none"
                  />
                </div>
                <div className="rounded-[4px] border border-ax-border bg-ax-surface px-3 py-2">
                  <div className="text-[11px] font-semibold text-ax-text-subtle">
                    Beregnet 100-årssannsynlighet
                  </div>
                  <div className="mt-0.5 font-mono text-lg font-bold text-ax-blue tabular">
                    {currentEvent.probability.hundredYearProbabilityPercent != null
                      ? `${currentEvent.probability.hundredYearProbabilityPercent} %`
                      : "—"}
                  </div>
                </div>
                <div className="rounded-[4px] border border-ax-border bg-ax-surface px-3 py-2">
                  <div className="text-[11px] font-semibold text-ax-text-subtle">
                    Tilsvarende DSB-kategori
                  </div>
                  <div className="mt-0.5 font-mono text-sm font-bold text-ax-text tabular">
                    {probMeta.code}: {probMeta.label} ({probMeta.range})
                  </div>
                </div>
              </div>

              {/* DSB Quick lookup chips */}
              <div className="mt-3">
                <div className="mb-1.5 text-[11px] font-medium text-ax-text-subtle">
                  Hurtigvalg fra DSBs omregningstabell (Vedlegg 3 s. 46):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {DSB_ANNUAL_TO_100Y_TABLE.map((row) => (
                    <button
                      key={row.annual}
                      type="button"
                      onClick={() => handleAnnualCalcChange(String(row.annual))}
                      className="rounded-[6px] border border-ax-border-input bg-ax-surface px-2.5 py-1.5 font-mono text-xs font-semibold text-ax-text tabular hover:border-ax-blue hover:bg-ax-blue-soft hover:text-ax-blue"
                    >
                      <strong>{row.annual.toString().replace(".", ",")}%/år</strong> →{" "}
                      {row.hundredYear.toString().replace(".", ",")}%/100 år
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-1 block text-xs font-bold text-ax-text">
              Begrunnelse for sannsynlighetsvurdering (inkl. forutsetninger og overførbarhet)
            </label>
            <textarea
              rows={4}
              value={currentEvent.probability.rationale}
              onChange={(e) =>
                patchEvent((ev) => ({
                  ...ev,
                  probability: { ...ev.probability, rationale: e.target.value },
                }))
              }
              placeholder="Vis til statistikk, erfaringer, eksisterende barrierer, eventuelt klimapåslag og om tilsvarende hendelser kan inntreffe andre steder..."
              className={inputClass}
            />
          </div>
        </Card>
      )}

      {/* TAB 4: KONSEKVENSVURDERING (0-5) */}
      {activeTab === "konsekvens" && (
        <Card
          eyebrow="DSB 2.3.3 · Skala 0–5"
          title="4. Konsekvensvurdering"
          description={`Terskelverdiene vises dynamisk basert på valgt størrelsesprofil i Del 1 (${project.profile.sizeProfile.toUpperCase()}). Bruk hjelpematrisene for samfunnsstabilitet og natur/kulturmiljø.`}
        >
          <div className="space-y-4">
            {SOCIETAL_VALUE_GROUPS.map((group) => (
              <div
                key={group.key}
                className="overflow-hidden rounded-[8px] border border-ax-border bg-ax-surface"
              >
                <div className="border-b-2 border-ax-border-strong bg-ax-subtle px-4 py-2 text-xs font-bold tracking-wide text-ax-text uppercase">
                  Samfunnsverdi: {group.label}
                </div>
                <div className="divide-y divide-ax-subtle">
                  {group.types.map((typeKey) => {
                    const def = CONSEQUENCE_TYPES.find((t) => t.key === typeKey)!;
                    const entry = currentEvent.consequence.entries[typeKey];
                    const helperOpen = openHelperKey === typeKey;

                    return (
                      <div key={typeKey} className="p-4">
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                          <div className="lg:w-64 lg:shrink-0">
                            <div className="text-sm font-bold text-ax-text">{def.label}</div>
                            <p className="mt-0.5 text-[11px] text-ax-text-subtle">{def.description}</p>
                            {def.helperMatrixType && (
                              <button
                                type="button"
                                onClick={() => setOpenHelperKey(helperOpen ? null : typeKey)}
                                className="mt-2 inline-flex items-center gap-1.5 rounded-[6px] border-2 border-ax-blue bg-ax-blue-soft px-3 py-1.5 text-xs font-bold text-ax-blue hover:bg-ax-blue-border"
                              >
                                <HelpCircle className="h-4 w-4" />
                                {helperOpen ? "Skjul hjelpematrise" : "Åpne hjelpematrise"}
                              </button>
                            )}
                          </div>

                          {/* 0-5 Score selector with Aksel semantic colors */}
                          <div className="flex-1">
                            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                              {([0, 1, 2, 3, 4, 5] as ConsequenceScore[]).map((scoreVal) => {
                                const selected = entry.score === scoreVal;
                                const thresholdText = getThresholdTextForType(
                                  typeKey,
                                  scoreVal,
                                  project.profile.sizeProfile,
                                  project.profile.customThresholds
                                );
                                const selectedStyle =
                                  scoreVal === 5
                                    ? "border-[#8B0000] bg-[#8B0000] text-white"
                                    : scoreVal === 4
                                    ? "border-ax-danger-dot bg-[#C30000] text-white"
                                    : scoreVal === 3
                                    ? "border-ax-warn-dot bg-[#D97706] text-white"
                                    : "border-ax-blue bg-ax-blue-btn text-white";

                                return (
                                  <button
                                    key={scoreVal}
                                    type="button"
                                    onClick={() => updateConsequenceScore(typeKey, scoreVal)}
                                    className={`flex flex-col items-center justify-center rounded-[4px] border px-1.5 py-2 text-center transition ${
                                      selected
                                        ? selectedStyle
                                        : "border-ax-border bg-ax-bg text-ax-text hover:border-ax-blue hover:bg-ax-surface"
                                    }`}
                                  >
                                    <span className="font-mono text-sm font-bold tabular">
                                      {scoreVal}
                                    </span>
                                    <span
                                      className={`mt-0.5 line-clamp-2 text-[10px] leading-tight ${
                                        selected ? "text-white/95" : "text-ax-text-subtle"
                                      }`}
                                    >
                                      {thresholdText}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>

                            <div className="mt-2">
                              <input
                                type="text"
                                value={entry.rationale}
                                onChange={(e) =>
                                  updateConsequenceRationale(typeKey, e.target.value)
                                }
                                placeholder={`Begrunnelse for ${def.label.toLowerCase()} (f.eks. antall berørte, varighet, beløp)...`}
                                className="w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-1.5 text-xs text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>

                        {helperOpen && def.helperMatrixType && (
                          <ConsequenceHelperPanel
                            helperType={def.helperMatrixType}
                            title={def.label}
                            initialMultiAreaBoost={entry.helperData?.multiAreaBoost}
                            onApply={(score, note, multiAreaBoost) => {
                              patchEvent((ev) => {
                                const cleaned = entry.rationale
                                  .replace(/\s*\((?:≤|>|\d|Utbredelse|Verneverdige|Fredete)[^)]*\)\s*$/u, "")
                                  .trim();
                                const nextRationale = !cleaned
                                  ? note
                                  : cleaned.includes(note)
                                  ? cleaned
                                  : `${cleaned} (${note})`;
                                const nextEntries = {
                                  ...ev.consequence.entries,
                                  [typeKey]: {
                                    score,
                                    rationale: nextRationale,
                                    helperData: { multiAreaBoost },
                                  },
                                };
                                const nextOverall = ev.consequence.manualOverride
                                  ? ev.consequence.overallLevel
                                  : suggestOverallConsequence(nextEntries);
                                return withAutoRisk({
                                  ...ev,
                                  consequence: {
                                    ...ev.consequence,
                                    entries: nextEntries,
                                    overallLevel: nextOverall,
                                  },
                                });
                              });
                              setOpenHelperKey(null);
                              showToast(
                                `Satt ${def.shortLabel} til kategori ${score} (${CONSEQUENCE_LABELS[score]}).`,
                                "info"
                              );
                            }}
                            onClose={() => setOpenHelperKey(null)}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Samlet vurdering av konsekvens */}
            <div className="rounded-[8px] border border-ax-border-strong bg-ax-bg p-4">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <label className="text-xs font-bold text-ax-text">
                    Samlet vurdering av konsekvens (svært lav til svært høy)
                  </label>
                  <p className="text-[11px] text-ax-text-subtle">
                    Beregnet fra delskår:{" "}
                    <strong className="font-mono text-ax-text">
                      {suggestedConsequence}: {OVERALL_CONSEQUENCE_LABELS[suggestedConsequence]}
                    </strong>
                    {currentEvent.consequence.manualOverride && (
                      <>
                        {" "}
                        · Manuelt overstyrt.{" "}
                        <button
                          type="button"
                          onClick={() =>
                            patchEvent((ev) =>
                              withAutoRisk({
                                ...ev,
                                consequence: {
                                  ...ev.consequence,
                                  overallLevel: suggestedConsequence,
                                  manualOverride: false,
                                },
                              })
                            )
                          }
                          className="font-bold text-ax-blue underline"
                        >
                          Bruk beregnet
                        </button>
                      </>
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {([1, 2, 3, 4, 5] as OverallConsequenceLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() =>
                        patchEvent((ev) =>
                          withAutoRisk({
                            ...ev,
                            consequence: {
                              ...ev.consequence,
                              overallLevel: lvl,
                              manualOverride: lvl !== suggestedConsequence,
                            },
                          })
                        )
                      }
                      className={`rounded-[6px] border-2 px-3.5 py-1.5 font-mono text-xs font-bold tabular transition sm:text-sm ${
                        currentEvent.consequence.overallLevel === lvl
                          ? "border-ax-blue bg-ax-blue-btn text-white"
                          : "border-ax-border-input bg-ax-surface text-ax-text hover:bg-ax-blue-soft"
                      }`}
                    >
                      {lvl}: {OVERALL_CONSEQUENCE_LABELS[lvl]}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={3}
                value={currentEvent.consequence.overallRationale}
                onChange={(e) =>
                  patchEvent((ev) => ({
                    ...ev,
                    consequence: { ...ev.consequence, overallRationale: e.target.value },
                  }))
                }
                placeholder="Oppsummer de mest utslagsgivende konsekvensene og verdivalgene bak den samlede vurderingen..."
                className={inputClass}
              />
            </div>
          </div>
        </Card>
      )}

      {/* TAB 5: USIKKERHET */}
      {activeTab === "usikkerhet" && (
        <Card
          eyebrow="DSB 2.3.4 & Vedlegg 3"
          title="5. Vurdering av usikkerhet"
          description="Kryss av hvilke av DSBs 4 kriterier som gjelder. Nivået foreslås automatisk (0 kryss = Lav, 1 = Middels, 2+ = Høy) og kan overstyres manuelt."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {UNCERTAINTY_CRITERIA.map((c) => {
              const checked = currentEvent.uncertainty.criteria[c.key];
              return (
                <label
                  key={c.key}
                  className={`flex cursor-pointer items-start gap-3 rounded-[8px] border p-3.5 transition ${
                    checked
                      ? "border-ax-warn-dot bg-ax-warn-bg"
                      : "border-ax-border bg-ax-surface hover:border-ax-blue"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleUncertaintyCriterion(c.key)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-ax-warn-dot"
                  />
                  <div>
                    <div className="text-xs font-bold text-ax-text">{c.label}</div>
                    <p className="mt-0.5 text-[11px] text-ax-text-subtle">{c.help}</p>
                  </div>
                </label>
              );
            })}
          </div>

          <div className="mt-5 rounded-[8px] border border-ax-border bg-ax-bg p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-ax-text-subtle">
                  DSB-forslag basert på kriterier:
                </span>
                <LevelBadge level={suggestedUncertainty} />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-ax-text-subtle">Valgt nivå:</span>
                {(["Lav", "Middels", "Høy"] as ThreeLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() =>
                      patchEvent((ev) => ({
                        ...ev,
                        uncertainty: {
                          ...ev.uncertainty,
                          level: lvl,
                          manualOverride: lvl !== suggestedUncertainty,
                        },
                      }))
                    }
                    className={`rounded-[6px] border-2 px-3.5 py-1.5 text-xs font-bold transition sm:text-sm ${
                      currentEvent.uncertainty.level === lvl
                        ? "border-ax-blue bg-ax-blue-btn text-white"
                        : "border-ax-border-input bg-ax-surface text-ax-text hover:bg-ax-blue-soft"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {currentEvent.uncertainty.level === "Høy" && (
              <div className="mt-3 rounded-[4px] border border-ax-warn-border bg-ax-warn-bg px-3 py-2 text-xs text-ax-warn-text">
                Hendelser med <strong>Høy usikkerhet</strong> blir automatisk markert med en tydelig
                dobbel ring i risikomatrisen (Del 3, iht. DSB Figur 16).
              </div>
            )}

            <div className="mt-4">
              <label className="mb-1 block text-xs font-bold text-ax-text">
                Begrunnelse for usikkerhetsvurdering
              </label>
              <textarea
                rows={3}
                value={currentEvent.uncertainty.rationale}
                onChange={(e) =>
                  patchEvent((ev) => ({
                    ...ev,
                    uncertainty: { ...ev.uncertainty, rationale: e.target.value },
                  }))
                }
                placeholder="Beskriv kunnskapshull, manglende kartlegging eller hvilke forutsetninger som skaper usikkerhet..."
                className={inputClass}
              />
            </div>
          </div>
        </Card>
      )}

      {/* TAB 6: BESKRIVE RISIKO */}
      {activeTab === "risiko" && (
        <Card
          eyebrow="DSB 2.3.5"
          title="6. Beskrive risiko"
          description="Gjør en samlet risikovurdering basert på sannsynlighet, konsekvenser, sårbarhet og usikkerhet."
        >
          <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-[4px] border border-ax-border bg-ax-bg p-3">
              <div className="text-[11px] font-semibold text-ax-text-subtle">Sannsynlighet</div>
              <div className="mt-1 font-mono text-sm font-bold text-ax-text tabular">
                {currentEvent.probability.takenForGranted
                  ? "Tatt for gitt"
                  : `${probMeta.code}: ${probMeta.label}`}
              </div>
            </div>
            <div className="rounded-[4px] border border-ax-border bg-ax-bg p-3">
              <div className="text-[11px] font-semibold text-ax-text-subtle">Samlet konsekvens</div>
              <div className="mt-1 font-mono text-sm font-bold text-ax-text tabular">
                {currentEvent.consequence.overallLevel}:{" "}
                {OVERALL_CONSEQUENCE_LABELS[currentEvent.consequence.overallLevel]}
              </div>
            </div>
            <div className="rounded-[4px] border border-ax-border bg-ax-bg p-3">
              <div className="text-[11px] font-semibold text-ax-text-subtle">Sårbarhet</div>
              <div className="mt-1">
                <LevelBadge level={currentEvent.vulnerability.overallLevel} />
              </div>
            </div>
            <div className="rounded-[4px] border border-ax-border bg-ax-bg p-3">
              <div className="text-[11px] font-semibold text-ax-text-subtle">Usikkerhet</div>
              <div className="mt-1">
                <LevelBadge level={currentEvent.uncertainty.level} />
              </div>
            </div>
          </div>

          <div className="mb-4">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-ax-border bg-ax-bg px-3.5 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-ax-text-subtle">
                  DSB-forslag (sannsynlighet × konsekvens):
                </span>
                <LevelBadge level={suggestedRisk} size="xs" />
                {currentEvent.risk.manualOverride && (
                  <button
                    type="button"
                    onClick={() =>
                      patchEvent((ev) => ({
                        ...ev,
                        risk: {
                          ...ev.risk,
                          level: suggestedRisk,
                          manualOverride: false,
                        },
                      }))
                    }
                    className="ml-1 font-bold text-ax-blue underline"
                  >
                    Bruk DSB-forslag
                  </button>
                )}
              </div>
              {!hasConsequenceScores && (
                <span className="text-[11px] font-semibold text-ax-warn-text">
                  Tips: Ingen av de 8 konsekvensskårene i 2.2.4 er satt over 0 ennå.
                </span>
              )}
            </div>

            <div className="mb-2 text-xs font-bold text-ax-text">
              Samlet risikonivå (Lav – Middels – Høy)
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {(["Lav", "Middels", "Høy"] as ThreeLevel[]).map((lvl) => {
                const selected = currentEvent.risk.level === lvl;
                const activeTone =
                  lvl === "Høy"
                    ? "border-ax-danger-dot bg-ax-danger-bg text-ax-danger-text ring-1 ring-ax-danger-dot"
                    : lvl === "Middels"
                    ? "border-ax-warn-dot bg-ax-warn-bg text-ax-warn-text ring-1 ring-ax-warn-dot"
                    : "border-ax-success-dot bg-ax-success-bg text-ax-success-text ring-1 ring-ax-success-dot";
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() =>
                      patchEvent((ev) => ({
                        ...ev,
                        risk: {
                          ...ev.risk,
                          level: lvl,
                          manualOverride: lvl !== suggestedRisk,
                        },
                      }))
                    }
                    className={`rounded-[8px] border p-4 text-left transition ${
                      selected
                        ? activeTone
                        : "border-ax-border-strong bg-ax-surface text-ax-text hover:border-ax-blue"
                    }`}
                  >
                    <div className="text-sm font-bold">{lvl} risiko</div>
                    <p className="mt-1 text-[11px] opacity-90">
                      {lvl === "Høy"
                        ? "Stor samlet belastning – krever høy prioritet og målrettede tiltak."
                        : lvl === "Middels"
                        ? "Betydelig risiko – bør følges opp med forebyggende og/eller beredskapstiltak."
                        : "Akseptabel eller lav samlet risiko innenfor dagens barrierer."}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-ax-text">
              Begrunnelse for risikovurderingen
            </label>
            <textarea
              rows={4}
              value={currentEvent.risk.rationale}
              onChange={(e) =>
                patchEvent((ev) => ({
                  ...ev,
                  risk: { ...ev.risk, rationale: e.target.value },
                }))
              }
              placeholder="Forklar hvordan sannsynlighet, konsekvenser, sårbarhet og usikkerhet samlet leder til dette risikonivået..."
              className={inputClass}
            />
          </div>
        </Card>
      )}

      {/* TAB 7: TILTAK OG STYRBARHET */}
      {activeTab === "tiltak" && (
        <div className="space-y-5">
          <Card
            eyebrow="DSB 2.3.6"
            title="7. Mulige tiltak"
            description="Foreslå sannsynlighetsreduserende og konsekvensreduserende tiltak. Tiltakene vises i Sløyfemodellen og kan overføres direkte til Plan for oppfølging."
            headerRight={
              <button
                type="button"
                onClick={syncMeasuresToActionPlan}
                className="inline-flex items-center gap-2 rounded-[6px] bg-ax-blue-btn px-4 py-2 text-sm font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover"
              >
                <ClipboardCheck className="h-4 w-4" />
                Overfør tiltak til Oppfølgingsplan
              </button>
            }
          >
            <div className="grid gap-6 md:grid-cols-2">
              {/* Preventive measures */}
              <div className="rounded-[8px] border border-ax-border bg-ax-bg p-4">
                <h3 className="text-sm font-bold text-ax-text">
                  Sannsynlighetsreduserende tiltak
                </h3>
                <p className="mt-0.5 text-[11px] text-ax-text-subtle">
                  Tiltak som hindrer eller reduserer faren for at hendelsen inntreffer (venstre side
                  i bow-tie).
                </p>

                <div className="mt-3 space-y-2">
                  <textarea
                    rows={2}
                    value={newPreventive}
                    onChange={(e) => setNewPreventive(e.target.value)}
                    placeholder="Beskriv sannsynlighetsreduserende tiltak..."
                    className="w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-1.5 text-xs text-ax-text focus:border-ax-blue focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <select
                      value={newPreventiveType}
                      onChange={(e) =>
                        setNewPreventiveType(
                          e.target.value as "Forebygging" | "Beredskap" | "Kvalitetssikring"
                        )
                      }
                      className="rounded-[4px] border border-ax-border-input bg-ax-surface px-2.5 py-1.5 text-xs text-ax-text"
                    >
                      <option value="Forebygging">Forebygging</option>
                      <option value="Beredskap">Beredskap</option>
                      <option value="Kvalitetssikring">Kvalitetssikring</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => addMeasure("preventive")}
                      className="inline-flex items-center gap-1.5 rounded-[6px] bg-ax-blue-btn px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover sm:text-sm"
                    >
                      <Plus className="h-4 w-4" />
                      Legg til
                    </button>
                  </div>
                </div>

                <ul className="mt-3 space-y-2">
                  {currentEvent.preventiveMeasures.length === 0 ? (
                    <li className="text-xs text-ax-text-subtle italic">Ingen tiltak lagt til ennå.</li>
                  ) : (
                    currentEvent.preventiveMeasures.map((m) => (
                      <li
                        key={m.id}
                        className="flex items-start justify-between gap-2 rounded-[4px] border border-ax-border bg-ax-surface p-2.5 text-xs"
                      >
                        <div>
                          <div className="text-ax-text">{m.text}</div>
                          <span className="mt-1 inline-block rounded-[4px] border border-ax-blue-border-strong bg-ax-blue-soft px-1.5 py-0.5 text-[10px] font-semibold text-ax-blue">
                            {m.virkemiddel}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeMeasure("preventive", m.id)}
                          className="rounded-[4px] p-1 text-ax-text-subtle hover:bg-ax-danger-bg hover:text-ax-danger-text"
                          aria-label="Fjern tiltak"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))
                  )}
                </ul>
              </div>

              {/* Mitigating measures */}
              <div className="rounded-[8px] border border-ax-border bg-ax-bg p-4">
                <h3 className="text-sm font-bold text-ax-text">Konsekvensreduserende tiltak</h3>
                <p className="mt-0.5 text-[11px] text-ax-text-subtle">
                  Tiltak som begrenser skadeomfanget og styrker håndteringsevnen dersom hendelsen
                  inntreffer (høyre side i bow-tie).
                </p>

                <div className="mt-3 space-y-2">
                  <textarea
                    rows={2}
                    value={newMitigating}
                    onChange={(e) => setNewMitigating(e.target.value)}
                    placeholder="Beskriv konsekvensreduserende tiltak..."
                    className="w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-1.5 text-xs text-ax-text focus:border-ax-blue focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <select
                      value={newMitigatingType}
                      onChange={(e) =>
                        setNewMitigatingType(
                          e.target.value as "Forebygging" | "Beredskap" | "Kvalitetssikring"
                        )
                      }
                      className="rounded-[4px] border border-ax-border-input bg-ax-surface px-2.5 py-1.5 text-xs text-ax-text"
                    >
                      <option value="Beredskap">Beredskap</option>
                      <option value="Forebygging">Forebygging</option>
                      <option value="Kvalitetssikring">Kvalitetssikring</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => addMeasure("mitigating")}
                      className="inline-flex items-center gap-1.5 rounded-[6px] bg-ax-blue-btn px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover sm:text-sm"
                    >
                      <Plus className="h-4 w-4" />
                      Legg til
                    </button>
                  </div>
                </div>

                <ul className="mt-3 space-y-2">
                  {currentEvent.mitigatingMeasures.length === 0 ? (
                    <li className="text-xs text-ax-text-subtle italic">Ingen tiltak lagt til ennå.</li>
                  ) : (
                    currentEvent.mitigatingMeasures.map((m) => (
                      <li
                        key={m.id}
                        className="flex items-start justify-between gap-2 rounded-[4px] border border-ax-border bg-ax-surface p-2.5 text-xs"
                      >
                        <div>
                          <div className="text-ax-text">{m.text}</div>
                          <span className="mt-1 inline-block rounded-[4px] border border-ax-border bg-ax-subtle px-1.5 py-0.5 text-[10px] font-semibold text-ax-text">
                            {m.virkemiddel}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeMeasure("mitigating", m.id)}
                          className="rounded-[4px] p-1 text-ax-text-subtle hover:bg-ax-danger-bg hover:text-ax-danger-text"
                          aria-label="Fjern tiltak"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            </div>
          </Card>

          <Card
            eyebrow="DSB 2.3.7"
            title="Styrbarhet"
            description={`Vurder i hvilken grad ${terms.orgDef} selv har virkemidler til å påvirke risiko og sårbarhet ved hendelsen.`}
          >
            <div className="grid gap-3 sm:grid-cols-3">
              {(
                [
                  { level: "Lav" as ThreeLevel, desc: terms.controllabilityLow },
                  { level: "Middels" as ThreeLevel, desc: terms.controllabilityMedium },
                  { level: "Høy" as ThreeLevel, desc: terms.controllabilityHigh },
                ] as const
              ).map((opt) => {
                const selected = currentEvent.controllability.level === opt.level;
                return (
                  <button
                    key={opt.level}
                    type="button"
                    onClick={() =>
                      updateProject((prev) => ({
                        ...prev,
                        events: prev.events.map((ev) =>
                          ev.id === currentEvent.id
                            ? {
                                ...ev,
                                controllability: { ...ev.controllability, level: opt.level },
                              }
                            : ev
                        ),
                        actionPlan: prev.actionPlan.map((a) =>
                          a.sourceEventId === currentEvent.id
                            ? { ...a, styrbarhet: opt.level }
                            : a
                        ),
                      }))
                    }
                    className={`rounded-[8px] border p-4 text-left transition ${
                      selected
                        ? "border-ax-blue bg-ax-blue-soft ring-1 ring-ax-blue"
                        : "border-ax-border-strong bg-ax-surface hover:border-ax-blue"
                    }`}
                  >
                    <div className="text-sm font-bold text-ax-text">{opt.level} styrbarhet</div>
                    <p className="mt-1 text-[11px] leading-relaxed text-ax-text-subtle">{opt.desc}</p>
                  </button>
                );
              })}
            </div>

            <div className="mt-4">
              <label className="mb-1 block text-xs font-bold text-ax-text">
                Begrunnelse for vurdering av styrbarhet
              </label>
              <textarea
                rows={3}
                value={currentEvent.controllability.rationale}
                onChange={(e) =>
                  patchEvent((ev) => ({
                    ...ev,
                    controllability: { ...ev.controllability, rationale: e.target.value },
                  }))
                }
                placeholder="Beskriv hvilke virkemidler, myndighet, samarbeid eller ressurser som er avgjørende..."
                className={inputClass}
              />
            </div>
          </Card>
        </div>
      )}

      {/* Horizontal Sub-Page Footer Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border-2 border-ax-border-strong bg-ax-surface px-5 py-4 shadow-2xs">
        {tabIndex > 0 ? (
          <button
            type="button"
            onClick={() => setActiveTab(FORM_TABS[tabIndex - 1].id)}
            className="rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-4 py-2.5 text-sm font-bold text-ax-text hover:border-ax-blue hover:bg-ax-blue-soft hover:text-ax-blue"
          >
            ← Forrige: 2.2.{tabIndex} {FORM_TABS[tabIndex - 1].label}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setActiveSection("del2-hendelser")}
            className="rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-4 py-2.5 text-sm font-bold text-ax-text hover:border-ax-blue hover:bg-ax-blue-soft hover:text-ax-blue"
          >
            ← Forrige: 2.1 Utvalg av hendelser
          </button>
        )}
        <div className="font-mono text-xs text-ax-text-subtle">
          Underside 2.2.{tabIndex + 1} av 2.2.{FORM_TABS.length}:{" "}
          <strong className="font-sans text-ax-text">{FORM_TABS[tabIndex].label}</strong>
        </div>
        {tabIndex < FORM_TABS.length - 1 ? (
          <button
            type="button"
            onClick={() => setActiveTab(FORM_TABS[tabIndex + 1].id)}
            className="inline-flex items-center gap-1.5 rounded-[6px] bg-ax-blue-btn px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover"
          >
            Neste: 2.2.{tabIndex + 2} {FORM_TABS[tabIndex + 1].label} →
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setActiveSection("del3")}
            className="inline-flex items-center gap-2 rounded-[6px] bg-[#06893A] px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-[#056e2e]"
          >
            <CheckCircle2 className="h-4 w-4" />
            Fullfør til Del 3: Sammenstilling →
          </button>
        )}
      </div>
    </div>
  );
}
