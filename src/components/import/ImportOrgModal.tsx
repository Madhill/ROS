"use client";

import React, { useEffect, useState } from "react";
import { useRos } from "@/context/RosContext";
import {
  fetchSsbMunicipalities,
  formatOrgNumberDisplay,
  SsbMunicipalityCode,
} from "@/lib/ssbMunicipalities";
import {
  BrregCompanySearchHit,
  fetchOrganizationFromOrgNumber,
  fetchOrganizationFromUrl,
  ImportedOrgDraft,
  isLikelyOrgNumber,
  ResearchStepStatus,
  searchBrregCompaniesByName,
} from "@/lib/websiteImporter";
import { AnalysisMode, NavSectionId, SizeProfile } from "@/types/ros";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Circle,
  Globe,
  Hash,
  Landmark,
  Loader2,
  Search,
  X,
} from "lucide-react";

const EXAMPLE_URLS = [
  { label: "bergen.kommune.no", url: "https://www.bergen.kommune.no" },
  { label: "trondheim.kommune.no", url: "https://www.trondheim.kommune.no" },
  { label: "statnett.no", url: "https://www.statnett.no" },
];

const ENTERPRISE_EXAMPLE_URLS = [
  { label: "telenor.no", url: "https://www.telenor.no" },
  { label: "dnb.no", url: "https://www.dnb.no" },
  { label: "equinor.com", url: "https://www.equinor.com" },
];

const ENTERPRISE_EXAMPLE_NAMES = ["Telenor", "DNB Bank", "Equinor"];

const EXAMPLE_ORG_NUMBERS = [
  { label: "964 338 531 · Bergen kommune", value: "964338531" },
  { label: "942 110 464 · Trondheim kommune", value: "942110464" },
  { label: "962 986 633 · Statnett SF", value: "962986633" },
];

const ENTERPRISE_EXAMPLE_ORG_NUMBERS = [
  { label: "982 463 718 · Telenor ASA", value: "982463718" },
  { label: "984 851 006 · DNB Bank ASA", value: "984851006" },
  { label: "923 609 016 · Equinor ASA", value: "923609016" },
];

const SIZE_CHOICES: { id: SizeProfile; label: string; desc: string }[] = [
  { id: "liten", label: "Liten", desc: "~1 000 innb. / liten" },
  { id: "middels", label: "Middels", desc: "~10 000 innb. / mellomstor" },
  { id: "stor", label: "Stor", desc: "~100 000 innb. / stor" },
];

const ENTERPRISE_SIZE_CHOICES: { id: SizeProfile; label: string; desc: string }[] = [
  { id: "liten", label: "Liten", desc: "Liten virksomhet (< 50 ansatte)" },
  { id: "middels", label: "Middels", desc: "Mellomstor virksomhet (50–250 ansatte)" },
  { id: "stor", label: "Stor", desc: "Stor virksomhet (250+ ansatte)" },
];

export function ImportOrgModal({
  open,
  onClose,
  targetSection = "del1-profil",
  initialMode = "kommune",
  initialMunicipalityOrg = "",
  initialOrgNumber = "",
  variant = "all",
}: {
  open: boolean;
  onClose: () => void;
  targetSection?: NavSectionId;
  initialMode?: "kommune" | "navn" | "url" | "orgnr";
  initialMunicipalityOrg?: string;
  initialOrgNumber?: string;
  variant?: "all" | "kommune" | "virksomhet";
}) {
  const { applyImportedOrganization } = useRos();
  const isEnterpriseOnly = variant === "virksomhet";

  const [inputMode, setInputMode] = useState<"kommune" | "navn" | "url" | "orgnr">(
    isEnterpriseOnly ? "navn" : "kommune"
  );
  const [nameInput, setNameInput] = useState("");
  const [nameSearching, setNameSearching] = useState(false);
  const [nameResults, setNameResults] = useState<BrregCompanySearchHit[]>([]);
  const [nameSearchDone, setNameSearchDone] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [orgInput, setOrgInput] = useState("");
  const [municipalities, setMunicipalities] = useState<SsbMunicipalityCode[]>([]);
  const [loadingMunicipalities, setLoadingMunicipalities] = useState(false);
  const [municipalitiesError, setMunicipalitiesError] = useState<string | null>(null);
  const [selectedMunicipalityOrg, setSelectedMunicipalityOrg] = useState("");
  const [fetching, setFetching] = useState(false);
  const [researchSteps, setResearchSteps] = useState<ResearchStepStatus[]>([]);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [draft, setDraft] = useState<ImportedOrgDraft | null>(null);
  const [populateActors, setPopulateActors] = useState(true);
  const [populateStarterEvents, setPopulateStarterEvents] = useState(true);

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
      const resolvedMode =
        isEnterpriseOnly && initialMode === "kommune"
          ? initialOrgNumber
            ? "orgnr"
            : "navn"
          : initialMode;
      setFetchError(null);
      setDraft(null);
      setResearchSteps([]);
      setInputMode(resolvedMode);
      setNameInput("");
      setNameResults([]);
      setNameSearchDone(false);
      setUrlInput("");
      setOrgInput(resolvedMode === "orgnr" ? initialOrgNumber : "");
      setSelectedMunicipalityOrg(
        resolvedMode === "kommune" ? initialMunicipalityOrg : ""
      );
      setPopulateActors(true);
      setPopulateStarterEvents(true);
    }
  }, [open, initialMode, initialMunicipalityOrg, initialOrgNumber, isEnterpriseOnly]);

  useEffect(() => {
    if (!open || isEnterpriseOnly) return;
    let cancelled = false;
    setLoadingMunicipalities(true);
    setMunicipalitiesError(null);
    fetchSsbMunicipalities()
      .then((list) => {
        if (!cancelled) {
          setMunicipalities(list);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setMunicipalitiesError(
            err instanceof Error
              ? err.message
              : "Kunne ikke laste kommunelisten fra SSB."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingMunicipalities(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, isEnterpriseOnly]);

  if (!open) return null;

  const runCompanyNameSearch = async (rawQuery: string) => {
    const q = rawQuery.trim();
    if (q.length < 2) {
      setFetchError("Skriv inn minst 2 tegn for å søke på selskapsnavn.");
      return;
    }
    setFetchError(null);
    setDraft(null);
    setNameSearching(true);
    setNameSearchDone(false);
    try {
      const hits = await searchBrregCompaniesByName(q, isEnterpriseOnly);
      setNameResults(hits);
      setNameSearchDone(true);
    } catch {
      setFetchError("Kunne ikke søke i Brønnøysundregistrene akkurat nå.");
    } finally {
      setNameSearching(false);
    }
  };

  const runImportLookup = async (
    raw: string,
    forcedMode?: "kommune" | "navn" | "url" | "orgnr"
  ) => {
    const modeToUse = forcedMode ?? inputMode;
    setFetchError(null);
    setDraft(null);
    setFetching(true);
    try {
      const result =
        modeToUse === "kommune" || modeToUse === "orgnr" || isLikelyOrgNumber(raw)
          ? await fetchOrganizationFromOrgNumber(raw, (steps) => {
              setResearchSteps(steps);
            })
          : await fetchOrganizationFromUrl(raw, (steps) => {
              setResearchSteps(steps);
            });
      setDraft(isEnterpriseOnly ? { ...result, mode: "virksomhet" } : result);
    } catch (err) {
      setFetchError(
        err instanceof Error
          ? err.message
          : modeToUse === "orgnr" || modeToUse === "kommune"
          ? isEnterpriseOnly
            ? "Kunne ikke slå opp organisasjonsnummeret i Brønnøysundregistrene."
            : "Kunne ikke slå opp kommunen eller organisasjonsnummeret."
          : "Kunne ikke lese nettadressen."
      );
    } finally {
      setFetching(false);
    }
  };

  const handleSubmitLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputMode === "kommune") {
      if (!selectedMunicipalityOrg) {
        setFetchError("Velg en kommune fra nedtrekkslisten først.");
        return;
      }
      void runImportLookup(selectedMunicipalityOrg, "kommune");
      return;
    }
    if (inputMode === "navn") {
      void runCompanyNameSearch(nameInput);
      return;
    }
    void runImportLookup(inputMode === "orgnr" ? orgInput : urlInput, inputMode);
  };

  const handleConfirmImport = () => {
    if (!draft) return;
    applyImportedOrganization(draft, {
      targetSection,
      populateActors,
      populateStarterEvents,
    });
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6 dark:bg-black/75"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={
          isEnterpriseOnly
            ? "Importer virksomhet"
            : "Importer kommune eller virksomhet fra nettsted"
        }
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[8px] border-2 border-ax-border-strong bg-ax-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-ax-border bg-ax-blue-soft px-6 py-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] bg-ax-blue-btn text-white">
              {isEnterpriseOnly ? (
                <Building2 className="h-5 w-5" />
              ) : (
                <Globe className="h-5 w-5" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-bold text-ax-text">
                {isEnterpriseOnly
                  ? "Importer privat virksomhet"
                  : "Importer kommune eller virksomhet"}
              </h2>
              <p className="mt-0.5 text-xs text-ax-text-subtle">
                {isEnterpriseOnly
                  ? "Søk på selskapsnavn, skriv inn organisasjonsnummer (9 siffer) eller nettsted (URL) for å hente virksomhetsdata fra Brønnøysundregistrene, Kartverket og NVE Varsom."
                  : "Velg fra SSBs kommuneliste (Klass 582), skriv inn nettsted (URL) eller organisasjonsnummer for å hente data fra Brønnøysundregistrene, Kartverket, SSB og NVE Varsom."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[6px] border border-ax-border bg-ax-surface p-1.5 text-ax-text-subtle hover:text-ax-text"
            aria-label="Lukk importvindu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-4 sm:p-6">
          {/* Input Method Switcher */}
          <div className="grid grid-cols-1 gap-1.5 rounded-[8px] border border-ax-border bg-ax-bg p-1.5 sm:grid-cols-3">
            {!isEnterpriseOnly && (
              <button
                type="button"
                disabled={fetching}
                onClick={() => {
                  setInputMode("kommune");
                  setFetchError(null);
                }}
                className={`flex items-center justify-center gap-1.5 rounded-[6px] px-2.5 py-2 text-xs font-bold transition sm:text-sm ${
                  inputMode === "kommune"
                    ? "bg-ax-blue-btn text-white shadow-xs"
                    : "text-ax-text hover:bg-ax-surface"
                }`}
              >
                <Landmark className="h-4 w-4 shrink-0" />
                Velg kommune
              </button>
            )}
            {isEnterpriseOnly && (
              <>
                <button
                  type="button"
                  disabled={fetching}
                  onClick={() => {
                    setInputMode("navn");
                    setFetchError(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-[6px] px-2.5 py-2 text-xs font-bold transition sm:text-sm ${
                    inputMode === "navn"
                      ? "bg-ax-blue-btn text-white shadow-xs"
                      : "text-ax-text hover:bg-ax-surface"
                  }`}
                >
                  <Search className="h-4 w-4 shrink-0" />
                  Selskapsnavn
                </button>
                <button
                  type="button"
                  disabled={fetching}
                  onClick={() => {
                    setInputMode("orgnr");
                    setFetchError(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-[6px] px-2.5 py-2 text-xs font-bold transition sm:text-sm ${
                    inputMode === "orgnr"
                      ? "bg-ax-blue-btn text-white shadow-xs"
                      : "text-ax-text hover:bg-ax-surface"
                  }`}
                >
                  <Hash className="h-4 w-4 shrink-0" />
                  Org.nummer
                </button>
              </>
            )}
            <button
              type="button"
              disabled={fetching}
              onClick={() => {
                setInputMode("url");
                setFetchError(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-[6px] px-2.5 py-2 text-xs font-bold transition sm:text-sm ${
                inputMode === "url"
                  ? "bg-ax-blue-btn text-white shadow-xs"
                  : "text-ax-text hover:bg-ax-surface"
              }`}
            >
              <Globe className="h-4 w-4 shrink-0" />
              Nettsted (URL)
            </button>
            {!isEnterpriseOnly && (
              <button
                type="button"
                disabled={fetching}
                onClick={() => {
                  setInputMode("orgnr");
                  setFetchError(null);
                }}
                className={`flex items-center justify-center gap-1.5 rounded-[6px] px-2.5 py-2 text-xs font-bold transition sm:text-sm ${
                  inputMode === "orgnr"
                    ? "bg-ax-blue-btn text-white shadow-xs"
                    : "text-ax-text hover:bg-ax-surface"
                }`}
              >
                <Hash className="h-4 w-4 shrink-0" />
                Org.nummer
              </button>
            )}
          </div>

          {/* Search Form */}
          <form onSubmit={handleSubmitLookup} className="space-y-3">
            {inputMode === "kommune" ? (
              <>
                <label
                  htmlFor="org-import-municipality"
                  className="block text-sm font-bold text-ax-text"
                >
                  Velg norsk kommune (SSB Klassifikasjon 582)
                </label>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <div className="relative flex-1">
                    <Landmark className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-ax-blue" />
                    <select
                      id="org-import-municipality"
                      value={selectedMunicipalityOrg}
                      onChange={(e) => {
                        setSelectedMunicipalityOrg(e.target.value);
                        setFetchError(null);
                      }}
                      disabled={fetching || loadingMunicipalities}
                      className="w-full rounded-[6px] border-2 border-ax-border-input bg-ax-surface py-2.5 pr-3 pl-10 text-sm font-semibold text-ax-text focus:border-ax-blue focus:outline-none disabled:opacity-60"
                    >
                      <option value="">
                        {loadingMunicipalities
                          ? "Laster inn 357 kommuner fra SSB…"
                          : municipalities.length > 0
                          ? `Velg kommune (${municipalities.length} kommuner fra SSB)…`
                          : "Ingen kommuner lastet"}
                      </option>
                      {municipalities.map((m) => (
                        <option key={m.orgNumber} value={m.orgNumber}>
                          {m.name} ({formatOrgNumberDisplay(m.orgNumber)})
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={fetching || !selectedMunicipalityOrg}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[6px] bg-ax-blue-btn px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-ax-blue-btn-hover disabled:opacity-60"
                  >
                    {fetching ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Henter data…
                      </>
                    ) : (
                      <>Hent kommunedata</>
                    )}
                  </button>
                </div>
                {municipalitiesError ? (
                  <p className="text-xs font-semibold text-ax-danger-text">
                    {municipalitiesError}
                  </p>
                ) : (
                  <p className="text-[11px] text-ax-text-subtle">
                    Kilde: SSB Klassifikasjon 582 (
                    {municipalities.length > 0
                      ? `${municipalities.length} norske kommuner med org.nummer`
                      : "laster…"}
                    )
                  </p>
                )}
              </>
            ) : inputMode === "navn" ? (
              <>
                <label htmlFor="org-import-name" className="block text-sm font-bold text-ax-text">
                  Søk på selskapsnavn i Brønnøysundregistrene
                </label>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-ax-blue" />
                    <input
                      id="org-import-name"
                      type="text"
                      value={nameInput}
                      onChange={(e) => {
                        setNameInput(e.target.value);
                        setFetchError(null);
                      }}
                      placeholder="F.eks. Telenor, DNB Bank, Equinor, Rema 1000…"
                      className="w-full rounded-[6px] border-2 border-ax-border-input bg-ax-surface py-2.5 pr-3 pl-10 text-sm font-semibold text-ax-text placeholder:font-normal placeholder:text-ax-text-subtle focus:border-ax-blue focus:outline-none"
                      autoFocus
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={fetching || nameSearching}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[6px] bg-ax-blue-btn px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-ax-blue-btn-hover disabled:opacity-60"
                  >
                    {nameSearching ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Søker…
                      </>
                    ) : (
                      <>Søk selskap</>
                    )}
                  </button>
                </div>

                {/* Quick company name examples */}
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                  <span className="font-semibold text-ax-text-subtle">Eksempler:</span>
                  {ENTERPRISE_EXAMPLE_NAMES.map((exName) => (
                    <button
                      key={exName}
                      type="button"
                      disabled={fetching || nameSearching}
                      onClick={() => {
                        setNameInput(exName);
                        void runCompanyNameSearch(exName);
                      }}
                      className="rounded-[6px] border border-ax-border-input bg-ax-bg px-2.5 py-1 text-xs font-semibold text-ax-blue transition hover:border-ax-blue hover:bg-ax-blue-soft"
                    >
                      {exName}
                    </button>
                  ))}
                </div>

                {/* Matching companies from Brreg */}
                {nameResults.length > 0 && !draft && (
                  <div className="mt-2 divide-y divide-ax-border overflow-hidden rounded-[6px] border border-ax-border bg-ax-bg">
                    {nameResults.map((hit) => (
                      <button
                        key={hit.orgNumber}
                        type="button"
                        disabled={fetching}
                        onClick={() => {
                          setOrgInput(hit.orgNumber);
                          void runImportLookup(hit.orgNumber, "orgnr");
                        }}
                        className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition hover:bg-ax-surface-hover disabled:opacity-60"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-bold text-ax-text">
                              {hit.name}
                            </span>
                            {hit.orgForm && (
                              <span className="rounded-[4px] border border-ax-border bg-ax-surface px-1.5 py-0.5 font-mono text-[10px] font-bold text-ax-text-subtle">
                                {hit.orgForm}
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-ax-text-subtle">
                            <span className="font-mono tabular">
                              Org.nr. {formatOrgNumberDisplay(hit.orgNumber)}
                            </span>
                            {hit.city && <span>{hit.city}</span>}
                            {typeof hit.employees === "number" && hit.employees > 0 && (
                              <span className="tabular">
                                {hit.employees.toLocaleString("nb-NO")} ansatte
                              </span>
                            )}
                            {hit.industry && (
                              <span className="truncate">{hit.industry}</span>
                            )}
                          </div>
                        </div>
                        <span className="shrink-0 rounded-[6px] border border-ax-blue bg-ax-surface px-2.5 py-1 text-xs font-semibold text-ax-blue">
                          Velg
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {nameSearchDone && nameResults.length === 0 && !nameSearching && (
                  <p className="rounded-[6px] border border-dashed border-ax-border-strong bg-ax-bg px-3.5 py-3 text-xs text-ax-text-subtle">
                    Ingen virksomheter funnet for «{nameInput}». Prøv et annet navn eller søk med
                    9-sifret organisasjonsnummer.
                  </p>
                )}
              </>
            ) : inputMode === "url" ? (
              <>
                <label htmlFor="org-import-url" className="block text-sm font-bold text-ax-text">
                  {isEnterpriseOnly
                    ? "Nettadresse (URL) til virksomhet"
                    : "Nettadresse (URL) til kommune eller virksomhet"}
                </label>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <div className="relative flex-1">
                    <Globe className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-ax-blue" />
                    <input
                      id="org-import-url"
                      type="text"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder={
                        isEnterpriseOnly
                          ? "https://www.telenor.no eller https://www.dnb.no"
                          : "https://www.bergen.kommune.no eller https://www.statnett.no"
                      }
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
                        Undersøker kilder…
                      </>
                    ) : (
                      <>Hent og undersøk</>
                    )}
                  </button>
                </div>

                {/* Quick URL examples */}
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                  <span className="font-semibold text-ax-text-subtle">Eksempler:</span>
                  {(isEnterpriseOnly ? ENTERPRISE_EXAMPLE_URLS : EXAMPLE_URLS).map((ex) => (
                    <button
                      key={ex.label}
                      type="button"
                      disabled={fetching}
                      onClick={() => {
                        setUrlInput(ex.url);
                        void runImportLookup(ex.url, "url");
                      }}
                      className="rounded-[6px] border border-ax-border-input bg-ax-bg px-2.5 py-1 font-mono text-xs font-semibold text-ax-blue transition hover:border-ax-blue hover:bg-ax-blue-soft"
                    >
                      {ex.label}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <label htmlFor="org-import-orgnr" className="block text-sm font-bold text-ax-text">
                  Organisasjonsnummer (9 siffer)
                </label>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <div className="relative flex-1">
                    <Hash className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-ax-blue" />
                    <input
                      id="org-import-orgnr"
                      type="text"
                      inputMode="numeric"
                      value={orgInput}
                      onChange={(e) => setOrgInput(e.target.value)}
                      placeholder={
                        isEnterpriseOnly
                          ? "F.eks. 982 463 718 (Telenor ASA) eller 984 851 006 (DNB Bank ASA)"
                          : "F.eks. 964 338 531 (Bergen kommune) eller 962 986 633 (Statnett)"
                      }
                      className="w-full rounded-[6px] border-2 border-ax-border-input bg-ax-surface py-2.5 pr-3 pl-10 font-mono text-sm font-semibold text-ax-text tabular placeholder:font-sans placeholder:font-normal placeholder:text-ax-text-subtle focus:border-ax-blue focus:outline-none"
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
                        Slår opp i Brreg…
                      </>
                    ) : (
                      <>Søk med org.nr.</>
                    )}
                  </button>
                </div>

                {/* Quick org.number examples */}
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                  <span className="font-semibold text-ax-text-subtle">Eksempler:</span>
                  {(isEnterpriseOnly
                    ? ENTERPRISE_EXAMPLE_ORG_NUMBERS
                    : EXAMPLE_ORG_NUMBERS
                  ).map((ex) => (
                    <button
                      key={ex.value}
                      type="button"
                      disabled={fetching}
                      onClick={() => {
                        setOrgInput(ex.value);
                        void runImportLookup(ex.value, "orgnr");
                      }}
                      className="rounded-[6px] border border-ax-border-input bg-ax-bg px-2.5 py-1 font-mono text-xs font-semibold text-ax-blue transition hover:border-ax-blue hover:bg-ax-blue-soft"
                    >
                      {ex.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </form>

          {/* Live multi-source research progress */}
          {researchSteps.length > 0 && (fetching || !draft) && (
            <div className="space-y-2 rounded-[8px] border border-ax-border bg-ax-bg p-4">
              <div className="text-xs font-bold text-ax-text">
                Innhenting av fakta fra offentlige kilder:
              </div>
              <ul className="space-y-1.5 text-xs">
                {researchSteps.map((step) => (
                  <li key={step.id} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-ax-text">
                      {step.state === "loading" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-ax-blue" />
                      ) : step.state === "done" ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-ax-success-dot" />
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
              className="flex items-start gap-2.5 rounded-[6px] border border-ax-danger-border bg-ax-danger-bg p-3.5 text-xs font-semibold text-ax-danger-text"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{fetchError}</span>
            </div>
          )}

          {/* Editable Preview with Real Retrieved Facts */}
          {draft && (
            <div className="space-y-4 rounded-[8px] border-2 border-ax-blue-border bg-ax-bg p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ax-border pb-3">
                <div className="flex items-center gap-2 text-xs font-bold text-ax-text">
                  <CheckCircle2 className="h-4 w-4 text-ax-success-dot" />
                  Reelle data hentet — gjennomgå før import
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

              {draft.warning && (
                <div className="flex items-start gap-2 rounded-[6px] border border-ax-warn-border bg-ax-warn-bg p-3 text-xs text-ax-warn-text">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{draft.warning}</span>
                </div>
              )}

              {/* Retrieved Real Metrics Strip */}
              {((!isEnterpriseOnly && draft.population) ||
                draft.employees ||
                draft.orgNumber ||
                draft.countyName ||
                (!isEnterpriseOnly && draft.neighborMunicipalities.length > 0) ||
                draft.subUnitCount) && (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {!isEnterpriseOnly && draft.population && (
                    <div className="rounded-[6px] border border-ax-border bg-ax-surface px-3 py-2">
                      <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                        Innbyggere (SSB {draft.populationYear ?? ""})
                      </div>
                      <div className="font-mono text-sm font-bold text-ax-text tabular">
                        {draft.population.toLocaleString("nb-NO")}
                      </div>
                    </div>
                  )}
                  {!isEnterpriseOnly && draft.areaKm2 && (
                    <div className="rounded-[6px] border border-ax-border bg-ax-surface px-3 py-2">
                      <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                        Areal (SSB)
                      </div>
                      <div className="font-mono text-sm font-bold text-ax-text tabular">
                        {draft.areaKm2.toLocaleString("nb-NO")} km²
                      </div>
                    </div>
                  )}
                  {draft.employees && (
                    <div className="rounded-[6px] border border-ax-border bg-ax-surface px-3 py-2">
                      <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                        Ansatte (Brreg)
                      </div>
                      <div className="font-mono text-sm font-bold text-ax-text tabular">
                        {draft.employees.toLocaleString("nb-NO")}
                      </div>
                    </div>
                  )}
                  {draft.orgNumber && (
                    <div className="rounded-[6px] border border-ax-border bg-ax-surface px-3 py-2">
                      <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                        Org.nr.
                      </div>
                      <div className="font-mono text-sm font-bold text-ax-text tabular">
                        {draft.orgNumber}
                      </div>
                    </div>
                  )}
                  {draft.countyName && (
                    <div className="rounded-[6px] border border-ax-border bg-ax-surface px-3 py-2">
                      <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                        Fylke (Kartverket)
                      </div>
                      <div className="truncate text-sm font-bold text-ax-text">
                        {draft.countyName}
                      </div>
                    </div>
                  )}
                  {draft.subUnitCount ? (
                    <div className="rounded-[6px] border border-ax-border bg-ax-surface px-3 py-2">
                      <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                        Underenheter
                      </div>
                      <div className="font-mono text-sm font-bold text-ax-text tabular">
                        {draft.subUnitCount}
                      </div>
                    </div>
                  ) : !isEnterpriseOnly && draft.neighborMunicipalities.length > 0 ? (
                    <div className="rounded-[6px] border border-ax-border bg-ax-surface px-3 py-2">
                      <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                        Nabokommuner
                      </div>
                      <div className="truncate text-xs font-bold text-ax-text">
                        {draft.neighborMunicipalities.length} stk ({draft.neighborMunicipalities.slice(0, 2).join(", ")}…)
                      </div>
                    </div>
                  ) : null}
                </div>
              )}

              {/* Mode toggle (hidden when importing private enterprise) */}
              {!isEnterpriseOnly && (
                <div>
                  <span className="mb-1.5 block text-xs font-bold text-ax-text">Analysetype</span>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(
                      [
                        { id: "kommune" as AnalysisMode, label: "Kommune", Icon: Landmark },
                        { id: "virksomhet" as AnalysisMode, label: "Virksomhet", Icon: Building2 },
                      ] as const
                    ).map(({ id, label, Icon }) => {
                      const active = draft.mode === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setDraft({ ...draft, mode: id })}
                          className={`flex items-center justify-center gap-2 rounded-[6px] border-2 px-4 py-2 text-sm font-bold transition ${
                            active
                              ? "border-ax-blue bg-ax-blue-btn text-white"
                              : "border-ax-border-input bg-ax-surface text-ax-text hover:border-ax-blue"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-ax-text">
                    Navn på {draft.mode === "kommune" ? "kommune" : "virksomhet"}
                  </label>
                  <input
                    type="text"
                    value={draft.organizationName}
                    onChange={(e) =>
                      setDraft({ ...draft, organizationName: e.target.value })
                    }
                    className="w-full rounded-[6px] border border-ax-border-input bg-ax-surface px-3 py-2 text-sm font-semibold text-ax-text focus:border-ax-blue focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ax-text">
                    Org.nummer (valgfritt)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={draft.orgNumber ?? ""}
                    onChange={(e) => setDraft({ ...draft, orgNumber: e.target.value })}
                    placeholder="9 siffer"
                    className="w-full rounded-[6px] border border-ax-border-input bg-ax-surface px-3 py-2 font-mono text-sm text-ax-text tabular focus:border-ax-blue focus:outline-none"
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
                    placeholder={
                      isEnterpriseOnly
                        ? "F.eks. antall ansatte og bransje"
                        : "F.eks. antall innbyggere / ansatte"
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
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(isEnterpriseOnly ? ENTERPRISE_SIZE_CHOICES : SIZE_CHOICES).map((sz) => {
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
                  Bakgrunn og beskrivelse fra kildene
                </label>
                <textarea
                  rows={3}
                  value={draft.background}
                  onChange={(e) => setDraft({ ...draft, background: e.target.value })}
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
                  {isEnterpriseOnly
                    ? "Fyll ut relevante aktører i Del 1.4 (ledelse, tilsyn, leverandører og nødetater)"
                    : "Fyll ut relevante aktører i Del 1.4 (ledelse, Statsforvalter/tilsyn, nabokommuner)"}
                </label>
                <label className="flex cursor-pointer items-center gap-2 font-semibold text-ax-text">
                  <input
                    type="checkbox"
                    checked={populateStarterEvents}
                    onChange={(e) => setPopulateStarterEvents(e.target.checked)}
                    className="h-4 w-4 accent-ax-blue-btn"
                  />
                  Opprett 3 skreddersydde hendelser i Del 2 og handlingsplan i Del 3 basert på funnene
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
                  Bruk hentede data i ROS-analysen
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
