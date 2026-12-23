"use client";

import React, { useEffect, useState } from "react";
import { useRos } from "@/context/RosContext";
import {
  fetchObjectFromInput,
  ImportedObjectDraft,
  ObjectCandidate,
  ObjectResearchStep,
} from "@/lib/objectImporter";
import { NavSectionId, SizeProfile } from "@/types/ros";
import { sanitizeGoogleMapsEmbedUrl, sanitizeHttpUrl } from "@/lib/security";
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  ExternalLink,
  Loader2,
  MapPin,
  Search,
  X,
} from "lucide-react";

const EXAMPLE_OBJECTS = [
  { label: "Karl Johans gate 22, Oslo", query: "Karl Johans gate 22, Oslo" },
  { label: "Bryggen 15, Bergen", query: "Bryggen 15, Bergen" },
  { label: "60.3967, 5.3243 (Google Maps)", query: "60.3967, 5.3243" },
];

const SIZE_CHOICES: { id: SizeProfile; label: string; desc: string }[] = [
  { id: "liten", label: "Liten", desc: "~1 000 innb. / liten" },
  { id: "middels", label: "Middels", desc: "~10 000 innb. / mellomstor" },
  { id: "stor", label: "Stor", desc: "~100 000 innb. / stor" },
];

export function ImportObjectModal({
  open,
  onClose,
  targetSection = "oversikt",
}: {
  open: boolean;
  onClose: () => void;
  targetSection?: NavSectionId;
}) {
  const { applyImportedObject } = useRos();

  const [locationInput, setLocationInput] = useState("");
  const [objectNameInput, setObjectNameInput] = useState("");
  const [fetching, setFetching] = useState(false);
  const [steps, setSteps] = useState<ObjectResearchStep[]>([]);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [draft, setDraft] = useState<ImportedObjectDraft | null>(null);
  const [populateActors, setPopulateActors] = useState(true);
  const [populateStarterEvents, setPopulateStarterEvents] = useState(true);
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      setFetchError(null);
      setDraft(null);
      setSteps([]);
      setLocationInput("");
      setObjectNameInput("");
      setPopulateActors(true);
      setPopulateStarterEvents(true);
      setShowMap(false);
    }
  }, [open]);

  if (!open) return null;

  const runObjectLookup = async (
    rawQuery: string,
    selectedCandidate?: ObjectCandidate
  ) => {
    setFetchError(null);
    setShowMap(false);
    if (!selectedCandidate) {
      setDraft(null);
    }
    setFetching(true);
    try {
      const result = await fetchObjectFromInput(rawQuery, {
        objectNameOverride: objectNameInput,
        selectedCandidate,
        onStepUpdate: (nextSteps) => setSteps(nextSteps),
      });
      setDraft(result);
    } catch (err) {
      setFetchError(
        err instanceof Error
          ? err.message
          : "Kunne ikke finne objektdata for adressen eller koordinatene."
      );
    } finally {
      setFetching(false);
    }
  };

  const handleSubmitLookup = (e: React.FormEvent) => {
    e.preventDefault();
    void runObjectLookup(locationInput);
  };

  const handleSelectCandidate = (candidate: ObjectCandidate) => {
    void runObjectLookup(locationInput || candidate.streetAddress, candidate);
  };

  const handleConfirmImport = () => {
    if (!draft) return;
    applyImportedObject(draft, {
      targetSection,
      populateActors,
      populateStarterEvents,
    });
    onClose();
  };

  const isLowElevation =
    draft?.elevationMeters !== undefined && draft.elevationMeters <= 4;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6 dark:bg-black/75"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Importer objekt fra gateadresse eller Google Maps"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[8px] border-2 border-ax-border-strong bg-ax-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-ax-border bg-ax-blue-soft px-6 py-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] bg-ax-blue-btn text-white">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-ax-text">
                Importer objekt (adresse eller Google Maps)
              </h2>
              <p className="mt-0.5 text-xs text-ax-text-subtle">
                Henter automatisk matrikkeladresse, kommune, høyde (moh.), NVE-varsler og
                virksomheter fra Kartverket, Geonorge, NVE og Brønnøysundregistrene.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[6px] border border-ax-border bg-ax-surface p-1.5 text-ax-text-subtle hover:text-ax-text"
            aria-label="Lukk objektimport"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Search Form */}
          <form onSubmit={handleSubmitLookup} className="space-y-3">
            <div>
              <label
                htmlFor="object-import-location"
                className="mb-1 block text-sm font-bold text-ax-text"
              >
                Gateadresse, koordinater eller Google Maps-lenke
              </label>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <div className="relative flex-1">
                  <MapPin className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-ax-blue" />
                  <input
                    id="object-import-location"
                    type="text"
                    value={locationInput}
                    onChange={(e) => setLocationInput(e.target.value)}
                    placeholder="F.eks. Karl Johans gate 22, Oslo eller 60.3967, 5.3243 eller Google Maps-lenke"
                    className="w-full rounded-[6px] border-2 border-ax-border-input bg-ax-surface py-2.5 pr-3 pl-10 text-sm font-semibold text-ax-text placeholder:font-normal placeholder:text-ax-text-subtle focus:border-ax-blue focus:outline-none"
                    autoFocus
                  />
                </div>
                <button
                  type="submit"
                  disabled={fetching}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[6px] bg-ax-blue-btn px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-ax-blue-btn-hover disabled:opacity-60"
                >
                  {fetching ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Søker opp…
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4" />
                      Søk og hent objektdata
                    </>
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="object-import-name"
                className="mb-1 block text-xs font-bold text-ax-text-subtle"
              >
                Navn på objektet (valgfritt)
              </label>
              <input
                id="object-import-name"
                type="text"
                value={objectNameInput}
                onChange={(e) => setObjectNameInput(e.target.value)}
                placeholder="F.eks. Rådhuset, Hovedkontor, Vannverk – ellers brukes adressen"
                className="w-full rounded-[6px] border border-ax-border-input bg-ax-surface px-3 py-2 text-sm text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:outline-none"
              />
            </div>

            {/* Quick examples */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="font-semibold text-ax-text-subtle">Eksempler:</span>
              {EXAMPLE_OBJECTS.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  disabled={fetching}
                  onClick={() => {
                    setLocationInput(ex.query);
                    void runObjectLookup(ex.query);
                  }}
                  className="rounded-[6px] border border-ax-border-input bg-ax-bg px-2.5 py-1 font-mono text-xs font-semibold text-ax-blue transition hover:border-ax-blue hover:bg-ax-blue-soft"
                >
                  {ex.label}
                </button>
              ))}
            </div>

            <p className="text-[11px] leading-relaxed text-ax-text-subtle">
              Tips: Høyreklikk et punkt i Google Maps og klikk på koordinatene for å kopiere
              dem, eller lim inn hele Google Maps-lenken fra nettleseren.
            </p>
          </form>

          {/* Live multi-source progress */}
          {steps.length > 0 && (fetching || !draft) && (
            <div className="space-y-2 rounded-[8px] border border-ax-border bg-ax-bg p-4">
              <div className="text-xs font-bold text-ax-text">
                Innhenting av fakta fra offentlige kilder:
              </div>
              <ul className="space-y-1.5 text-xs">
                {steps.map((step) => (
                  <li key={step.id} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-ax-text">
                      {step.status === "running" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-ax-blue" />
                      ) : step.status === "done" ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-ax-success-dot" />
                      ) : step.status === "error" ? (
                        <AlertTriangle className="h-3.5 w-3.5 text-ax-danger-dot" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 text-ax-border-input" />
                      )}
                      <span className="font-semibold">{step.label}</span>
                    </span>
                    {step.detail && (
                      <span className="truncate font-mono text-[11px] text-ax-text-subtle">
                        {step.detail}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {fetchError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[6px] border border-ax-danger-border border-l-4 border-l-ax-danger-dot bg-ax-danger-bg p-3.5 text-xs font-semibold text-ax-danger-text"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{fetchError}</span>
            </div>
          )}

          {/* Candidate picker when multiple Geonorge hits */}
          {draft && draft.candidates.length > 1 && (
            <div className="space-y-2 rounded-[8px] border border-ax-border bg-ax-bg p-3.5">
              <div className="text-xs font-bold text-ax-text">
                Flere adressetreff funnet ({draft.candidates.length}) – velg riktig adresse:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {draft.candidates.map((cand) => {
                  const isCurrent =
                    cand.streetAddress === draft.streetAddress &&
                    Math.abs(cand.latitude - draft.latitude) < 0.0001;
                  return (
                    <button
                      key={`${cand.label}-${cand.latitude}-${cand.longitude}`}
                      type="button"
                      disabled={fetching}
                      onClick={() => handleSelectCandidate(cand)}
                      className={`rounded-[6px] border px-2.5 py-1.5 text-left text-xs font-semibold transition ${
                        isCurrent
                          ? "border-ax-blue bg-ax-blue-btn text-white"
                          : "border-ax-border-input bg-ax-surface text-ax-text hover:border-ax-blue hover:bg-ax-blue-soft"
                      }`}
                    >
                      {cand.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Editable Preview with Google Maps Embed & Real Retrieved Facts */}
          {draft && (
            <div className="space-y-4 rounded-[8px] border-2 border-ax-blue-border bg-ax-bg p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ax-border pb-3">
                <div className="flex items-center gap-2 text-xs font-bold text-ax-text">
                  <CheckCircle2 className="h-4 w-4 text-ax-success-dot" />
                  Objektdata hentet – gjennomgå før import
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {draft.sourcesUsed.map((src) => (
                    <span
                      key={src}
                      className="rounded-[4px] border border-ax-success-border bg-ax-success-bg px-2 py-0.5 text-[11px] font-bold text-ax-success-text"
                    >
                      {src}
                    </span>
                  ))}
                </div>
              </div>

              {draft.warnings.map((w) => (
                <div
                  key={w}
                  className="flex items-start gap-2 rounded-[6px] border border-ax-warn-border border-l-4 border-l-ax-warn-dot bg-ax-warn-bg p-3 text-xs text-ax-warn-text"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{w}</span>
                </div>
              ))}

              {/* Embedded Google Maps preview */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-ax-text">
                    Kartplassering (Google Maps)
                  </span>
                  {sanitizeHttpUrl(draft.googleMapsUrl) && (
                    <a
                      href={sanitizeHttpUrl(draft.googleMapsUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-ax-blue hover:underline"
                    >
                      Åpne i Google Maps
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
                {sanitizeGoogleMapsEmbedUrl(draft.googleMapsEmbedUrl) &&
                  (showMap ? (
                    <iframe
                      src={sanitizeGoogleMapsEmbedUrl(draft.googleMapsEmbedUrl)}
                      title="Kartforhåndsvisning i Google Maps"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      sandbox="allow-scripts allow-same-origin"
                      className="h-52 w-full rounded-[6px] border border-ax-border bg-ax-surface"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-2.5 rounded-[6px] border border-dashed border-ax-border-strong bg-ax-bg px-4 py-6 text-center">
                      <MapPin className="h-5 w-5 text-ax-blue" />
                      <p className="max-w-md text-xs leading-relaxed text-ax-text-subtle">
                        Av hensyn til personvern (GDPR) lastes ikke Google Maps automatisk. Ved å
                        vise kartet sendes IP-adressen din og valgt lokasjon til Google.
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowMap(true)}
                        className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-ax-blue bg-ax-surface px-3.5 py-1.5 text-xs font-bold text-ax-blue transition hover:bg-ax-blue-soft"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        Vis kart fra Google Maps
                      </button>
                    </div>
                  ))}
              </div>

              {/* Key Object Metrics Grid */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <div className="rounded-[6px] border border-ax-border bg-ax-surface px-3 py-2">
                  <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                    Adresse
                  </div>
                  <div className="truncate text-xs font-bold text-ax-text" title={draft.streetAddress}>
                    {draft.streetAddress}
                  </div>
                  {(draft.postalCode || draft.postalCity) && (
                    <div className="truncate text-[11px] text-ax-text-subtle">
                      {[draft.postalCode, draft.postalCity].filter(Boolean).join(" ")}
                    </div>
                  )}
                </div>

                {draft.cadastralId && (
                  <div className="rounded-[6px] border border-ax-border bg-ax-surface px-3 py-2">
                    <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                      Matrikkel
                    </div>
                    <div className="font-mono text-xs font-bold text-ax-text tabular">
                      {draft.cadastralId}
                    </div>
                  </div>
                )}

                {draft.municipalityName && (
                  <div className="rounded-[6px] border border-ax-border bg-ax-surface px-3 py-2">
                    <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                      Kommune / Fylke
                    </div>
                    <div className="truncate text-xs font-bold text-ax-text">
                      {draft.municipalityName}
                    </div>
                    {draft.countyName && (
                      <div className="truncate text-[11px] text-ax-text-subtle">
                        {draft.countyName}
                      </div>
                    )}
                  </div>
                )}

                <div className="rounded-[6px] border border-ax-border bg-ax-surface px-3 py-2">
                  <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                    Koordinater (WGS84)
                  </div>
                  <div className="font-mono text-xs font-bold text-ax-text tabular">
                    {draft.latitude.toFixed(5)}, {draft.longitude.toFixed(5)}
                  </div>
                </div>

                {draft.elevationMeters !== undefined && (
                  <div
                    className={`rounded-[6px] border px-3 py-2 ${
                      isLowElevation
                        ? "border-ax-warn-border bg-ax-warn-bg"
                        : "border-ax-border bg-ax-surface"
                    }`}
                  >
                    <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                      Høyde / Terreng
                    </div>
                    <div className="font-mono text-xs font-bold text-ax-text tabular">
                      {draft.elevationMeters.toLocaleString("nb-NO")} moh.
                      {isLowElevation ? " · Lav kote" : ""}
                    </div>
                    {draft.terrainType && (
                      <div className="truncate text-[11px] text-ax-text-subtle">
                        {draft.terrainType}
                      </div>
                    )}
                  </div>
                )}

                {draft.registeredEntities.length > 0 && (
                  <div className="rounded-[6px] border border-ax-border bg-ax-surface px-3 py-2">
                    <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                      Virksomheter (Brreg)
                    </div>
                    <div className="font-mono text-xs font-bold text-ax-text tabular">
                      {draft.registeredEntities.length} på adressen
                    </div>
                    <div
                      className="truncate text-[11px] text-ax-text-subtle"
                      title={draft.registeredEntities.map((e) => e.name).join(", ")}
                    >
                      {draft.registeredEntities.map((e) => e.name).join(", ")}
                    </div>
                  </div>
                )}
              </div>

              {/* Editable object fields */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-ax-text">
                    Navn på objektet
                  </label>
                  <input
                    type="text"
                    value={draft.objectName}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        objectName: e.target.value,
                        analysisTitle: `Objekt-ROS – ${e.target.value}`,
                      })
                    }
                    className="w-full rounded-[6px] border border-ax-border-input bg-ax-surface px-3 py-2 text-sm font-semibold text-ax-text focus:border-ax-blue focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ax-text">
                    Størrelse / nøkkelinfo
                  </label>
                  <input
                    type="text"
                    value={draft.populationOrSizeNote}
                    onChange={(e) =>
                      setDraft({ ...draft, populationOrSizeNote: e.target.value })
                    }
                    className="w-full rounded-[6px] border border-ax-border-input bg-ax-surface px-3 py-2 text-sm text-ax-text focus:border-ax-blue focus:outline-none"
                  />
                </div>
              </div>

              {/* Size profile */}
              <div>
                <span className="mb-1.5 block text-xs font-bold text-ax-text">
                  Foreslått størrelsesprofil (terskelverdier i Del 1)
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {SIZE_CHOICES.map((sz) => {
                    const selected = draft.sizeProfile === sz.id;
                    return (
                      <button
                        key={sz.id}
                        type="button"
                        onClick={() => setDraft({ ...draft, sizeProfile: sz.id })}
                        className={`rounded-[6px] border-2 px-3 py-2 text-left transition ${
                          selected
                            ? "border-ax-blue bg-ax-blue-soft text-ax-blue"
                            : "border-ax-border-input bg-ax-surface text-ax-text hover:border-ax-blue"
                        }`}
                      >
                        <div className="text-xs font-bold">{sz.label}</div>
                        <div className="text-[11px] text-ax-text-subtle">{sz.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-ax-text">
                  Geografi og naturforhold fra kildene
                </label>
                <textarea
                  rows={3}
                  value={draft.geographyAndNature}
                  onChange={(e) =>
                    setDraft({ ...draft, geographyAndNature: e.target.value })
                  }
                  className="w-full rounded-[6px] border border-ax-border-input bg-ax-surface px-3 py-2 text-xs leading-relaxed text-ax-text focus:border-ax-blue focus:outline-none"
                />
              </div>

              {/* Auto-population options */}
              <div className="space-y-2 rounded-[6px] border border-ax-border bg-ax-surface p-3 text-xs">
                <label className="flex cursor-pointer items-center gap-2 font-semibold text-ax-text">
                  <input
                    type="checkbox"
                    checked={populateActors}
                    onChange={(e) => setPopulateActors(e.target.checked)}
                    className="h-4 w-4 accent-ax-blue-btn"
                  />
                  Fyll ut relevante aktører for objektet i Del 1.4
                </label>
                <label className="flex cursor-pointer items-center gap-2 font-semibold text-ax-text">
                  <input
                    type="checkbox"
                    checked={populateStarterEvents}
                    onChange={(e) => setPopulateStarterEvents(e.target.checked)}
                    className="h-4 w-4 accent-ax-blue-btn"
                  />
                  Opprett 3 objektspesifikke starthendelser i Del 2 og tiltak i Del 3.5
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-ax-border pt-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-4 py-2 text-sm font-bold text-ax-text hover:bg-ax-subtle"
                >
                  Avbryt
                </button>
                <button
                  type="button"
                  onClick={handleConfirmImport}
                  className="inline-flex items-center gap-2 rounded-[6px] bg-ax-blue-btn px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Bruk objektdata i ROS-analysen
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
