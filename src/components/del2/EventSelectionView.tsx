"use client";

import React, { useMemo, useState } from "react";
import { useRos } from "@/context/RosContext";
import { LatestNewsPanel } from "@/components/news/LatestNewsPanel";
import { Card, ExemptBadge, LevelBadge, SectionHeader } from "@/components/ui/Badges";
import { BoxIllustrationSvg } from "@/components/ui/BoxIllustrationSvg";
import {
  DSB_AKS_SCENARIOS,
  DsbScenarioSvg,
} from "@/components/ui/DsbScenarioSvg";
import { DSB_EVENT_LIBRARY } from "@/data/dsbReference";
import { isEventCompleted, suggestRiskLevel } from "@/lib/calculations";
import { buildAutofilledEvent } from "@/lib/eventAutofill";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  CloudRain,
  ExternalLink,
  FileSpreadsheet,
  Lock,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";

const inputClass =
  "w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-2 text-xs text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:outline-none";

export function EventSelectionView() {
  const { project, updateProject, openEventForm, showToast, terms } = useRos();

  const [customName, setCustomName] = useState("");
  const [customCategory, setCustomCategory] = useState(DSB_EVENT_LIBRARY[0].category);
  const [customRationale, setCustomRationale] = useState("");
  const [customClimate, setCustomClimate] = useState(false);
  const [customSecurity, setCustomSecurity] = useState(false);
  const [customExempt, setCustomExempt] = useState(false);

  const [librarySearch, setLibrarySearch] = useState("");
  const [selectedLibCat, setSelectedLibCat] = useState<string>("alle");

  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [editNumber, setEditNumber] = useState<number>(1);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState(DSB_EVENT_LIBRARY[0].category);
  const [editRationale, setEditRationale] = useState("");
  const [editClimate, setEditClimate] = useState(false);
  const [editSecurity, setEditSecurity] = useState(false);
  const [editExempt, setEditExempt] = useState(false);

  const startEditingEvent = (evt: (typeof project.events)[number]) => {
    setEditingEventId(evt.id);
    setEditNumber(evt.number);
    setEditName(evt.name);
    setEditCategory(evt.category);
    setEditRationale(evt.selectionRationale);
    setEditClimate(evt.climateFactor);
    setEditSecurity(evt.securityCrisis);
    setEditExempt(evt.exemptFromPublic);
  };

  const cancelEditingEvent = () => {
    setEditingEventId(null);
  };

  const saveEditingEvent = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    const cleanName = editName.trim();
    if (!cleanName) return;
    const cleanNum = Number.isFinite(editNumber) && editNumber > 0 ? Math.floor(editNumber) : 1;

    updateProject((prev) => {
      const nextEvents = prev.events.map((ev) => {
        if (ev.id !== id) return ev;
        const nextTakenForGranted = editSecurity ? true : ev.probability.takenForGranted;
        const nextRiskLevel = ev.risk.manualOverride
          ? ev.risk.level
          : suggestRiskLevel(
              ev.probability.level,
              ev.consequence.overallLevel,
              nextTakenForGranted
            );
        return {
          ...ev,
          number: cleanNum,
          name: cleanName,
          category: editCategory,
          selectionRationale: editRationale.trim(),
          climateFactor: editClimate,
          securityCrisis: editSecurity,
          exemptFromPublic: editExempt,
          probability: {
            ...ev.probability,
            takenForGranted: nextTakenForGranted,
          },
          risk: {
            ...ev.risk,
            level: nextRiskLevel,
          },
        };
      });

      const nextLabel = `${cleanNum}. ${cleanName}`;
      const nextActionPlan = prev.actionPlan.map((a) =>
        a.sourceEventId === id ? { ...a, sourceEventName: nextLabel } : a
      );

      return {
        ...prev,
        events: nextEvents,
        actionPlan: nextActionPlan,
      };
    });

    setEditingEventId(null);
    showToast(`Hendelsen «${cleanName}» er oppdatert.`, "success");
  };

  const filteredLibrary = useMemo(() => {
    const q = librarySearch.trim().toLowerCase();
    return DSB_EVENT_LIBRARY.filter((c) => selectedLibCat === "alle" || c.category === selectedLibCat)
      .map((c) => ({
        ...c,
        examples: q
          ? c.examples.filter(
              (ex) => ex.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)
            )
          : c.examples,
      }))
      .filter((c) => c.examples.length > 0);
  }, [librarySearch, selectedLibCat]);

  const addEventFromLibrary = (
    name: string,
    category: string,
    suggestsClimate?: boolean,
    suggestsSecurity?: boolean
  ) => {
    updateProject((prev) => {
      const nextNum = prev.events.length > 0 ? Math.max(...prev.events.map((e) => e.number)) + 1 : 1;
      const evt = buildAutofilledEvent(prev, {
        number: nextNum,
        name,
        category,
        climateFactor: suggestsClimate,
        securityCrisis: suggestsSecurity,
      });
      return {
        ...prev,
        events: [...prev.events, evt],
      };
    });
    showToast(
      `Hendelsen «${name}» er lagt til og automatisk forhåndsutfylt fra offentlig kunnskapsgrunnlag.`,
      "success"
    );
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const cleanName = customName.trim();
    updateProject((prev) => {
      const nextNum = prev.events.length > 0 ? Math.max(...prev.events.map((ev) => ev.number)) + 1 : 1;
      const evt = buildAutofilledEvent(prev, {
        number: nextNum,
        name: cleanName,
        category: customCategory,
        selectionRationale: customRationale.trim(),
        climateFactor: customClimate,
        securityCrisis: customSecurity,
        exemptFromPublic: customExempt,
      });
      return {
        ...prev,
        events: [...prev.events, evt],
      };
    });
    showToast(
      `Egen hendelse «${cleanName}» opprettet og automatisk fylt ut med relevant offentlig informasjon.`,
      "success"
    );
    setCustomName("");
    setCustomRationale("");
    setCustomClimate(false);
    setCustomSecurity(false);
    setCustomExempt(false);
  };

  const removeEvent = (id: string, name: string) => {
    if (!window.confirm(`Vil du slette hendelsen «${name}» og tilhørende analyseskjema?`)) return;
    updateProject((prev) => {
      const nextEvents = prev.events
        .filter((e) => e.id !== id)
        .map((e, idx) => ({ ...e, number: idx + 1 }));
      const eventLabelMap = new Map(nextEvents.map((e) => [e.id, `${e.number}. ${e.name}`]));

      const nextActionPlan = prev.actionPlan
        .filter((a) => a.sourceEventId !== id)
        .map((a) =>
          a.sourceEventId && eventLabelMap.has(a.sourceEventId)
            ? { ...a, sourceEventName: eventLabelMap.get(a.sourceEventId) }
            : a
        );

      return {
        ...prev,
        events: nextEvents,
        actionPlan: nextActionPlan,
      };
    });
    showToast(`Hendelsen «${name}» ble fjernet.`, "info");
  };

  const toggleEventFlag = (
    id: string,
    field: "climateFactor" | "securityCrisis" | "exemptFromPublic"
  ) => {
    updateProject((prev) => ({
      ...prev,
      events: prev.events.map((e) => {
        if (e.id !== id) return e;
        const nextVal = !e[field];
        if (field === "securityCrisis") {
          return {
            ...e,
            securityCrisis: nextVal,
            probability: {
              ...e.probability,
              takenForGranted: nextVal,
            },
            risk: e.risk.manualOverride
              ? e.risk
              : {
                  ...e.risk,
                  level: suggestRiskLevel(
                    e.probability.level,
                    e.consequence.overallLevel,
                    nextVal
                  ),
                },
          };
        }
        return { ...e, [field]: nextVal };
      }),
    }));
  };

  const updateSelectionRationale = (id: string, selectionRationale: string) => {
    updateProject((prev) => ({
      ...prev,
      events: prev.events.map((e) =>
        e.id === id ? { ...e, selectionRationale } : e
      ),
    }));
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        phase="Del 2: Gjennomføre helhetlig ROS · Steg 1 av 2"
        title="Utvalg av uønskede hendelser"
        subtitle={`Velg relevante, komplekse hendelser som kan utfordre ${terms.orgGen} kapasitet og gi følgehendelser (DSB kap. 2.1 og Vedlegg 5). Begrunn hvorfor hver hendelse er valgt ut.`}
        rightSlot={
          project.events.length > 0 && (
            <button
              type="button"
              onClick={() => openEventForm(project.events[0].id)}
              className="inline-flex items-center gap-2 rounded-[6px] bg-ax-blue-btn px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover"
            >
              Åpne analyseskjema
              <ArrowRight className="h-4 w-4" />
            </button>
          )
        }
      />

      {/* Selected Events List */}
      <Card
        eyebrow="Utvalg"
        title={`Valgte uønskede hendelser (${project.events.length})`}
        description="Klikk «Analyser i skjema» for å fylle ut det komplette digitale DSB-analyseskjemaet for hver hendelse."
        headerLeft={<BoxIllustrationSvg kind="event-selection" className="h-24 w-24 shrink-0" />}
      >
        {project.events.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[4px] border border-dashed border-ax-border-strong bg-ax-bg py-10 text-center">
            <AlertTriangle className="h-8 w-8 text-ax-border-input" />
            <p className="mt-2 text-sm font-bold text-ax-text">
              Ingen uønskede hendelser er valgt ut ennå
            </p>
            <p className="mt-1 max-w-md text-xs text-ax-text-subtle">
              Velg hendelser fra DSB-biblioteket nedenfor eller opprett egne scenarier.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {project.events.map((evt) => {
              const completed = isEventCompleted(evt);
              const isEditing = editingEventId === evt.id;

              if (isEditing) {
                return (
                  <form
                    key={evt.id}
                    onSubmit={(e) => saveEditingEvent(e, evt.id)}
                    className="rounded-[6px] border-2 border-ax-blue bg-ax-blue-soft/35 p-4 shadow-xs"
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold tracking-wide text-ax-blue-deep uppercase">
                        Rediger uønsket hendelse
                      </span>
                      <button
                        type="button"
                        onClick={cancelEditingEvent}
                        className="rounded p-1 text-ax-text-subtle hover:bg-ax-surface hover:text-ax-text"
                        aria-label="Avbryt redigering"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-12">
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] font-bold text-ax-text">
                          Nr.
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={editNumber}
                          onChange={(e) => setEditNumber(Number(e.target.value) || 1)}
                          className={`${inputClass} font-mono tabular`}
                          required
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <label className="mb-1 block text-[11px] font-bold text-ax-text">
                          Navn på uønsket hendelse
                        </label>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className={inputClass}
                          required
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="mb-1 block text-[11px] font-bold text-ax-text">
                          DSB-kategori
                        </label>
                        <select
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value)}
                          className={inputClass}
                        >
                          {DSB_EVENT_LIBRARY.map((c) => (
                            <option key={c.category} value={c.category}>
                              {c.category}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-12">
                        <label className="mb-1 block text-[11px] font-bold text-ax-text">
                          Begrunnelse for utvalg
                        </label>
                        <input
                          type="text"
                          value={editRationale}
                          onChange={(e) => setEditRationale(e.target.value)}
                          placeholder="Beskriv kort hvorfor hendelsen er relevant for helhetlig ROS..."
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 text-ax-text">
                        <input
                          type="checkbox"
                          checked={editClimate}
                          onChange={(e) => setEditClimate(e.target.checked)}
                          className="h-3.5 w-3.5 accent-ax-blue-btn"
                        />
                        <CloudRain className="h-3.5 w-3.5 text-ax-blue" />
                        Klimapåslag
                      </label>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 text-ax-text">
                        <input
                          type="checkbox"
                          checked={editSecurity}
                          onChange={(e) => setEditSecurity(e.target.checked)}
                          className="h-3.5 w-3.5 accent-ax-blue-btn"
                        />
                        <ShieldAlert className="h-3.5 w-3.5 text-ax-warn-text" />
                        Sikkerhetspolitisk krise
                      </label>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 text-ax-text">
                        <input
                          type="checkbox"
                          checked={editExempt}
                          onChange={(e) => setEditExempt(e.target.checked)}
                          className="h-3.5 w-3.5 accent-ax-blue-btn"
                        />
                        <Lock className="h-3.5 w-3.5 text-ax-text-subtle" />
                        Unntatt offentlighet
                      </label>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={cancelEditingEvent}
                        className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-3.5 py-1.5 text-xs font-bold text-ax-text hover:bg-ax-subtle"
                      >
                        <X className="h-3.5 w-3.5" />
                        Avbryt
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-[6px] bg-ax-blue-btn px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Lagre endringer
                      </button>
                    </div>
                  </form>
                );
              }

              return (
                <div
                  key={evt.id}
                  className="rounded-[8px] border border-ax-border-strong bg-ax-surface p-4 transition hover:border-ax-blue"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-ax-navy-fill font-mono text-xs font-bold text-white tabular">
                          {evt.number}
                        </span>
                        <h3 className="text-sm font-bold text-ax-text">{evt.name}</h3>
                        <span className="rounded-[4px] border border-ax-border bg-ax-subtle px-2 py-0.5 text-[11px] font-medium text-ax-text">
                          {evt.category}
                        </span>
                        {completed ? (
                          <span className="inline-flex items-center gap-1 rounded-[4px] border border-ax-success-border bg-ax-success-bg px-2 py-0.5 text-[11px] font-semibold text-ax-success-text">
                            <CheckCircle2 className="h-3 w-3" />
                            Analysert
                          </span>
                        ) : (
                          <span className="rounded-[4px] border border-ax-border bg-ax-bg px-2 py-0.5 text-[11px] font-medium text-ax-text-subtle">
                            Ikke fullført
                          </span>
                        )}
                        {evt.exemptFromPublic && <ExemptBadge />}
                      </div>

                      <div className="mt-2.5">
                        <label className="mb-1 block text-[11px] font-semibold text-ax-text-subtle">
                          Begrunnelse for utvalg (hvorfor er hendelsen valgt ut?)
                        </label>
                        <input
                          type="text"
                          value={evt.selectionRationale}
                          onChange={(e) => updateSelectionRationale(evt.id, e.target.value)}
                          placeholder="Beskriv kort hvorfor hendelsen er relevant for helhetlig ROS..."
                          className="w-full rounded-[4px] border border-ax-border-input bg-ax-bg px-3 py-1.5 text-xs text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:bg-ax-surface focus:outline-none"
                        />
                      </div>

                      {/* Context flags */}
                      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 text-ax-text">
                          <input
                            type="checkbox"
                            checked={evt.climateFactor}
                            onChange={() => toggleEventFlag(evt.id, "climateFactor")}
                            className="h-3.5 w-3.5 accent-ax-blue-btn"
                          />
                          <CloudRain className="h-3.5 w-3.5 text-ax-blue" />
                          Klimapåslag lagt til grunn
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-1.5 text-ax-text">
                          <input
                            type="checkbox"
                            checked={evt.securityCrisis}
                            onChange={() => toggleEventFlag(evt.id, "securityCrisis")}
                            className="h-3.5 w-3.5 accent-ax-blue-btn"
                          />
                          <ShieldAlert className="h-3.5 w-3.5 text-ax-warn-text" />
                          Sikkerhetspolitisk krise / væpnet konflikt
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-1.5 text-ax-text">
                          <input
                            type="checkbox"
                            checked={evt.exemptFromPublic}
                            onChange={() => toggleEventFlag(evt.id, "exemptFromPublic")}
                            className="h-3.5 w-3.5 accent-ax-blue-btn"
                          />
                          <Lock className="h-3.5 w-3.5 text-ax-text-subtle" />
                          Unntatt offentlighet
                        </label>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <LevelBadge level={evt.risk.level} size="xs" />
                        <button
                          type="button"
                          onClick={() => startEditingEvent(evt)}
                          className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-3 py-2 text-xs font-bold text-ax-text transition hover:border-ax-blue hover:bg-ax-blue-soft hover:text-ax-blue"
                          title="Rediger hendelsesnavn, kategori og innstillinger"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Rediger
                        </button>
                        <button
                          type="button"
                          onClick={() => openEventForm(evt.id)}
                          className="inline-flex items-center gap-1.5 rounded-[6px] bg-ax-blue-btn px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover sm:text-sm"
                        >
                          <FileSpreadsheet className="h-4 w-4" />
                          Analyser i skjema
                        </button>
                        <button
                          type="button"
                          onClick={() => removeEvent(evt.id, evt.name)}
                          className="rounded-[6px] border-2 border-ax-border p-2 text-ax-text-subtle hover:border-ax-danger-border hover:bg-ax-danger-bg hover:text-ax-danger-text"
                          title="Slett hendelse"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Two-column: Create Custom Event + DSB Library */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card
          eyebrow="Egendefinert"
          title="Opprett egen uønsket hendelse"
          description="Definer et lokalt tilpasset scenario med begrunnelse og forutsetninger."
          headerLeft={<BoxIllustrationSvg kind="custom-event" className="h-24 w-24 shrink-0" />}
          className="lg:col-span-5"
        >
          <form onSubmit={handleAddCustom} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-bold text-ax-text">
                Navn på uønsket hendelse
              </label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="F.eks. Langvarig bortfall av kraft og ekom"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-ax-text">
                DSB-kategori (Vedlegg 5)
              </label>
              <select
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                className={inputClass}
              >
                {DSB_EVENT_LIBRARY.map((c) => (
                  <option key={c.category} value={c.category}>
                    {c.category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-ax-text">
                Begrunnelse for utvalg
              </label>
              <textarea
                rows={3}
                value={customRationale}
                onChange={(e) => setCustomRationale(e.target.value)}
                placeholder="Hvorfor er hendelsen valgt ut i denne analysen?"
                className={inputClass}
              />
            </div>

            <div className="space-y-2 rounded-[4px] border border-ax-border bg-ax-bg p-3 text-xs">
              <label className="flex cursor-pointer items-center gap-2 text-ax-text">
                <input
                  type="checkbox"
                  checked={customClimate}
                  onChange={(e) => setCustomClimate(e.target.checked)}
                  className="h-3.5 w-3.5 accent-ax-blue-btn"
                />
                Klimapåslag legges til grunn
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-ax-text">
                <input
                  type="checkbox"
                  checked={customSecurity}
                  onChange={(e) => setCustomSecurity(e.target.checked)}
                  className="h-3.5 w-3.5 accent-ax-blue-btn"
                />
                Sikkerhetspolitisk krise / væpnet konflikt
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-ax-text">
                <input
                  type="checkbox"
                  checked={customExempt}
                  onChange={(e) => setCustomExempt(e.target.checked)}
                  className="h-3.5 w-3.5 accent-ax-blue-btn"
                />
                Merk som «Unntatt offentlighet»
              </label>
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-[6px] bg-ax-blue-btn px-5 py-3 text-sm font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover"
            >
              <Plus className="h-4 w-4" />
              Legg til hendelse i utvalget
            </button>
          </form>
        </Card>

        <Card
          eyebrow="DSB Vedlegg 5"
          title="DSBs hendelsesbibliotek (17 kategorier)"
          description="Klikk på en eksempelhendelse for å legge den rett til i analysen."
          className="lg:col-span-7"
          headerRight={
            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-ax-text-subtle">
              <BookOpen className="h-3.5 w-3.5 text-ax-blue" />
              s. 54–55
            </span>
          }
        >
          <div className="mb-3 flex flex-wrap gap-2">
            <div className="relative min-w-[180px] flex-1">
              <Search className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 text-ax-text-subtle" />
              <input
                type="text"
                value={librarySearch}
                onChange={(e) => setLibrarySearch(e.target.value)}
                placeholder="Søk i hendelser og kategorier..."
                className="w-full rounded-[4px] border border-ax-border-input bg-ax-surface py-1.5 pr-3 pl-8 text-xs text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:outline-none"
              />
            </div>
            <select
              value={selectedLibCat}
              onChange={(e) => setSelectedLibCat(e.target.value)}
              className="rounded-[4px] border border-ax-border-input bg-ax-surface px-2.5 py-1.5 text-xs text-ax-text"
            >
              <option value="alle">Alle 17 kategorier</option>
              {DSB_EVENT_LIBRARY.map((c) => (
                <option key={c.category} value={c.category}>
                  {c.category}
                </option>
              ))}
            </select>
          </div>

          <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
            {filteredLibrary.map((cat) => (
              <div
                key={cat.category}
                className="rounded-[4px] border border-ax-border bg-ax-bg p-3"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-ax-text">{cat.category}</span>
                  <div className="flex gap-1.5">
                    {cat.suggestsClimate && (
                      <span className="rounded-[4px] border border-ax-blue-border-strong bg-ax-blue-soft px-1.5 py-0.5 text-[10px] font-semibold text-ax-blue">
                        Klimarelevant
                      </span>
                    )}
                    {cat.suggestsSecurity && (
                      <span className="rounded-[4px] border border-ax-warn-border bg-ax-warn-bg px-1.5 py-0.5 text-[10px] font-semibold text-ax-warn-text">
                        Sikkerhetspolitikk
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {cat.examples.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() =>
                        addEventFromLibrary(
                          ex,
                          cat.category,
                          cat.suggestsClimate,
                          cat.suggestsSecurity
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-3 py-1.5 text-xs font-bold text-ax-text transition hover:border-ax-blue hover:bg-ax-blue-soft hover:text-ax-blue"
                    >
                      <Plus className="h-3.5 w-3.5 text-ax-blue" />
                      {ex}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* DSB Analyser av krisescenarioer (AKS) with custom SVG icons for all 13 scenarios */}
      <Card
        eyebrow="DSB · Analyser av krisescenarioer (AKS)"
        title="Nasjonale krisescenarioer fra DSB (13 katastrofer)"
        description="Klikk for å legge et nasjonalt krisescenario direkte til i din ROS-analyse med forhåndsutfylte vurderinger."
        headerRight={
          <a
            href="https://www.dsb.no/ros-og-beredskap/samfunnssikkerhet-og-samordning/analyser-av-krisescenarioer/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-ax-blue hover:underline"
          >
            <span>dsb.no</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DSB_AKS_SCENARIOS.map((sc) => {
            const alreadyAdded = project.events.some(
              (ev) => ev.name.toLocaleLowerCase("nb-NO") === sc.title.toLocaleLowerCase("nb-NO")
            );
            return (
              <div
                key={sc.id}
                className="flex flex-col justify-between rounded-[8px] border border-ax-border bg-ax-bg p-3.5 transition hover:border-ax-blue"
              >
                <div className="flex items-start gap-3">
                  <DsbScenarioSvg id={sc.id} className="h-16 w-16 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-xs leading-snug font-bold text-ax-text sm:text-sm">
                        {sc.title}
                      </h3>
                      <span className="shrink-0 font-mono text-[11px] font-semibold text-ax-text-subtle tabular">
                        {sc.year}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-ax-text-subtle">
                      {sc.summary}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-ax-border pt-2.5">
                  <a
                    href={sc.dsbUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-ax-text-subtle hover:text-ax-blue hover:underline"
                  >
                    <span>DSB-rapport</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      addEventFromLibrary(
                        sc.title,
                        sc.category,
                        Boolean(sc.climateFactor),
                        Boolean(sc.securityCrisis)
                      )
                    }
                    className={`inline-flex h-7 items-center gap-1 rounded-[6px] border px-2.5 text-xs font-semibold transition ${
                      alreadyAdded
                        ? "border-ax-success-border bg-ax-success-bg text-ax-success-text"
                        : "border-ax-blue bg-ax-surface text-ax-blue hover:bg-ax-blue-soft"
                    }`}
                  >
                    {alreadyAdded ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Lagt til
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        Legg til
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <LatestNewsPanel compact title="Siste nyheter – bruk som grunnlag for hendelser" />
    </div>
  );
}
