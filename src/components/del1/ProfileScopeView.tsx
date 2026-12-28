"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRos } from "@/context/RosContext";
import { useAuth } from "@/context/AuthContext";
import { ImportObjectModal } from "@/components/import/ImportObjectModal";
import { ImportOrgModal } from "@/components/import/ImportOrgModal";
import { Card, SectionHeader } from "@/components/ui/Badges";
import {
  DSB_EXAMPLE_GOALS_KOMMUNE,
  DSB_EXAMPLE_GOALS_VIRKSOMHET,
  PRESET_THRESHOLDS,
} from "@/data/dsbReference";
import { getActiveThresholds } from "@/lib/calculations";
import {
  fetchSsbMunicipalities,
  formatOrgNumberDisplay,
  SsbMunicipalityCode,
} from "@/lib/ssbMunicipalities";
import { fetchOrganizationFromOrgNumber } from "@/lib/websiteImporter";
import { fetchLogoFromWeb } from "@/lib/logoFetcher";
import {
  POLICE_DISTRICT_OPTIONS,
  resolvePoliceDistrictForProject,
} from "@/lib/newsFetcher";
import { MAX_LOGO_DATA_URL_CHARS, sanitizeImageDataUrl } from "@/lib/security";
import { AnalysisMode, CustomThresholdMap, SizeProfile } from "@/types/ros";
import {
  BookMarked,
  Building2,
  Globe,
  Hash,
  ImagePlus,
  Landmark,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";

const LOGO_TARGET_PX = 300;
const MAX_RAW_LOGO_BYTES = 5 * 1024 * 1024;

function resizeImageTo300x300(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = LOGO_TARGET_PX;
        canvas.height = LOGO_TARGET_PX;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Nettleseren støtter ikke bildebehandling (canvas)."));
          return;
        }
        ctx.clearRect(0, 0, LOGO_TARGET_PX, LOGO_TARGET_PX);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        const scale = Math.min(LOGO_TARGET_PX / img.width, LOGO_TARGET_PX / img.height);
        const drawW = Math.round(img.width * scale);
        const drawH = Math.round(img.height * scale);
        const dx = Math.round((LOGO_TARGET_PX - drawW) / 2);
        const dy = Math.round((LOGO_TARGET_PX - drawH) / 2);
        ctx.drawImage(img, dx, dy, drawW, drawH);

        let dataUrl = canvas.toDataURL("image/png");
        if (dataUrl.length > MAX_LOGO_DATA_URL_CHARS) {
          dataUrl = canvas.toDataURL("image/webp", 0.9);
        }
        if (dataUrl.length > MAX_LOGO_DATA_URL_CHARS) {
          dataUrl = canvas.toDataURL("image/jpeg", 0.88);
        }

        const safe = sanitizeImageDataUrl(dataUrl);
        if (!safe) {
          reject(new Error("Bildet kunne ikke lagres i gyldig format."));
          return;
        }
        resolve(safe);
      } catch {
        reject(new Error("Kunne ikke behandle bildet."));
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Kunne ikke lese bildefilen. Bruk PNG, JPG eller WebP."));
    };
    img.src = objectUrl;
  });
}

const SIZE_OPTIONS: { id: SizeProfile; title: string; subtitle: string }[] = [
  { id: "liten", title: "Liten", subtitle: "~1 000 innb. / liten organisasjon" },
  { id: "middels", title: "Middels", subtitle: "~10 000 innb. / mellomstor" },
  { id: "stor", title: "Stor", subtitle: "~100 000 innb. / stor organisasjon" },
  { id: "egendefinert", title: "Egendefinert", subtitle: "Tilpass egne terskelverdier" },
];

const inputClass =
  "w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-2 text-sm text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:ring-2 focus:ring-ax-blue/25 focus:outline-none";

export function ProfileScopeView() {
  const {
    project,
    updateProject,
    applyImportedOrganization,
    terms,
    showToast,
  } = useRos();
  const { user } = useAuth();
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importObjectOpen, setImportObjectOpen] = useState(false);
  const [orgLookupLoading, setOrgLookupLoading] = useState(false);
  const [orgLookupError, setOrgLookupError] = useState<string | null>(null);
  const [municipalities, setMunicipalities] = useState<SsbMunicipalityCode[]>([]);
  const [loadingMunicipalities, setLoadingMunicipalities] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoFetchingWeb, setLogoFetchingWeb] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const { profile } = project;
  const activeThresholds = getActiveThresholds(profile.sizeProfile, profile.customThresholds);

  useEffect(() => {
    if (profile.mode !== "kommune") return;
    let cancelled = false;
    setLoadingMunicipalities(true);
    fetchSsbMunicipalities()
      .then((list) => {
        if (!cancelled) setMunicipalities(list);
      })
      .catch(() => {
        // Keep manual inputs available even if SSB Klass is unreachable
      })
      .finally(() => {
        if (!cancelled) setLoadingMunicipalities(false);
      });
    return () => {
      cancelled = true;
    };
  }, [profile.mode]);

  const setProfileField = <K extends keyof typeof profile>(key: K, value: (typeof profile)[K]) => {
    updateProject((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        [key]: value,
      },
    }));
  };

  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      showToast("Kun PNG, JPG eller WebP støttes for logo / kommuneskjold.", "warning");
      return;
    }
    if (file.size > MAX_RAW_LOGO_BYTES) {
      showToast("Bildefilen er for stor (maks 5 MB før skalering).", "warning");
      return;
    }

    setLogoUploading(true);
    try {
      const resized = await resizeImageTo300x300(file);
      setProfileField("logoDataUrl", resized);
      showToast("Logo / kommuneskjold lastet opp og tilpasset 300×300 px.", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Kunne ikke laste opp logo / kommuneskjold.",
        "warning"
      );
    } finally {
      setLogoUploading(false);
    }
  };

  const handleFetchLogoFromWeb = async () => {
    setLogoFetchingWeb(true);
    try {
      const { blob, sourceLabel } = await fetchLogoFromWeb(
        profile.organizationName,
        profile.mode
      );
      const resized = await resizeImageTo300x300(blob);
      setProfileField("logoDataUrl", resized);
      showToast(`Hentet fra ${sourceLabel} og tilpasset 300×300 px.`, "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Kunne ikke hente kommunevåpen/logo fra nett.",
        "warning"
      );
    } finally {
      setLogoFetchingWeb(false);
    }
  };

  const handleModeChange = (mode: AnalysisMode) => {
    updateProject((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        mode,
      },
    }));
    showToast(
      mode === "kommune"
        ? "Byttet til kommunal modus (standard DSB-terminologi)."
        : "Byttet til virksomhetsmodus (tilpasset virksomhet og egne terskelverdier).",
      "info"
    );
  };

  const handleOrgNumberLookup = async (overrideOrgNumber?: string) => {
    setOrgLookupError(null);
    setOrgLookupLoading(true);
    try {
      const draft = await fetchOrganizationFromOrgNumber(
        overrideOrgNumber ?? profile.organizationNumber ?? ""
      );
      applyImportedOrganization(draft, {
        targetSection: "del1-profil",
        populateActors: project.actors.length === 0,
        populateStarterEvents: project.events.length === 0,
      });
    } catch (err) {
      setOrgLookupError(
        err instanceof Error
          ? err.message
          : "Kunne ikke hente data for organisasjonsnummeret."
      );
    } finally {
      setOrgLookupLoading(false);
    }
  };

  const normalizedProfileOrg = (profile.organizationNumber ?? "").replace(/\s+/g, "");
  const matchedMunicipalityOrg = municipalities.some(
    (m) => m.orgNumber === normalizedProfileOrg
  )
    ? normalizedProfileOrg
    : "";

  const handleSelectMunicipality = (orgNumber: string) => {
    setOrgLookupError(null);
    const chosen = municipalities.find((m) => m.orgNumber === orgNumber);
    if (!chosen) return;
    updateProject((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        organizationName: chosen.name,
        organizationNumber: chosen.orgNumber,
        policeDistrictSlug: undefined,
      },
    }));
  };

  const handleSizeChange = (size: SizeProfile) => {
    updateProject((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        sizeProfile: size,
        customThresholds:
          size === "egendefinert"
            ? prev.profile.customThresholds
            : structuredClone(PRESET_THRESHOLDS[size]),
      },
    }));
  };

  const updateCustomThreshold = (
    typeKey: keyof CustomThresholdMap,
    levelIdx: number,
    val: string
  ) => {
    updateProject((prev) => {
      const next = structuredClone(
        getActiveThresholds(prev.profile.sizeProfile, prev.profile.customThresholds)
      );
      next[typeKey][levelIdx] = val;
      return {
        ...prev,
        profile: {
          ...prev.profile,
          sizeProfile: "egendefinert",
          customThresholds: next,
        },
      };
    });
  };

  const thresholdRows: { key: keyof CustomThresholdMap; label: string }[] = [
    { key: "dodsfall", label: "Liv og helse – Dødsfall" },
    { key: "skaderSykdom", label: "Liv og helse – Skader og sykdom" },
    { key: "direkteOkonomi", label: "Materielle verdier – Direkte økonomiske tap" },
    { key: "indirekteOkonomi", label: "Materielle verdier – Indirekte økonomiske tap" },
  ];

  return (
    <div className="space-y-6">
      <ImportOrgModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        variant={profile.mode === "virksomhet" ? "virksomhet" : "all"}
        initialMode={profile.mode === "virksomhet" ? "navn" : "kommune"}
        targetSection="del1-profil"
      />
      <ImportObjectModal
        open={importObjectOpen}
        onClose={() => setImportObjectOpen(false)}
        targetSection="del1-profil"
      />
      <SectionHeader
        phase="Del 1: Sette rammer · Steg 1 av 4"
        title="Profil, modus og omfang"
        subtitle="Avklar om analysen gjelder en kommune eller en virksomhet, velg størrelsesprofil for konsekvensterskler, og dokumenter bakgrunn, mål og føringer."
      />

      {/* Always-visible User & Active Profile Card with bold frame */}
      {(() => {
        const activePoliceDistrict = resolvePoliceDistrictForProject(project);
        const safeLogo = sanitizeImageDataUrl(profile.logoDataUrl);
        const userName = user?.displayName || profile.responsibleLead || "Ikke angitt";
        const initials = userName
          .split(/\s+/)
          .slice(0, 2)
          .map((p) => p.charAt(0).toUpperCase())
          .join("");
        const modeLabel =
          project.researchMetadata?.importKind === "object"
            ? "Objekt"
            : profile.mode === "kommune"
            ? "Kommune"
            : "Virksomhet";

        return (
          <section
            aria-label="Brukerprofil"
            className="rounded-[10px] border-[3px] border-ax-blue bg-ax-surface p-5"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3.5">
                {safeLogo ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={safeLogo}
                    alt={profile.organizationName || "Logo"}
                    className="h-14 w-14 shrink-0 rounded-[8px] border border-ax-border bg-ax-bg object-contain p-1"
                  />
                ) : user?.photoURL ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={user.photoURL}
                    alt={userName}
                    referrerPolicy="no-referrer"
                    className="h-14 w-14 shrink-0 rounded-full border border-ax-border object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#06893A] text-base font-bold text-white">
                    {initials || "B"}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="text-xs font-bold text-ax-blue">Brukerprofil</div>
                  <h2 className="truncate text-lg font-bold text-ax-text">
                    {profile.organizationName.trim() || `Uten navn (${modeLabel.toLowerCase()})`}
                  </h2>
                  <p className="truncate text-xs text-ax-text-subtle">
                    {userName}
                    {user?.email ? ` · ${user.email}` : ""}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs sm:grid-cols-3">
                <div>
                  <div className="text-[11px] text-ax-text-subtle">Modus</div>
                  <div className="font-bold text-ax-text">{modeLabel}</div>
                </div>
                <div>
                  <div className="text-[11px] text-ax-text-subtle">Org.nummer</div>
                  <div className="font-mono font-bold text-ax-text tabular">
                    {profile.organizationNumber
                      ? formatOrgNumberDisplay(profile.organizationNumber)
                      : "Ikke angitt"}
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <div className="text-[11px] text-ax-text-subtle">Politidistrikt</div>
                  <div className="font-bold text-ax-text">{activePoliceDistrict.label}</div>
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      {/* Prominent Website & Object Import Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[8px] border-2 border-ax-blue-border-strong bg-ax-blue-soft px-5 py-4">
        <div className="flex items-start gap-3">
          <Globe className="mt-0.5 h-5 w-5 shrink-0 text-ax-blue" />
          <div>
            <div className="text-sm font-bold text-ax-text">
              Hent informasjon automatisk fra nettsted, org.nummer eller Google Maps
            </div>
            <p className="mt-0.5 text-xs text-ax-text-subtle">
              Lim inn nettsted-URL eller organisasjonsnummer for kommune/virksomhet, eller søk opp
              et objekt via gateadresse eller koordinater.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setImportModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-[6px] border-2 border-ax-blue bg-ax-surface px-5 py-2.5 text-sm font-bold text-ax-blue shadow-xs transition hover:bg-ax-surface-hover"
          >
            <Globe className="h-4 w-4" />
            Importer virksomhet (URL / org.nr.)
          </button>
          <button
            type="button"
            onClick={() => setImportObjectOpen(true)}
            className="inline-flex items-center gap-2 rounded-[6px] border-2 border-ax-blue bg-ax-surface px-5 py-2.5 text-sm font-bold text-ax-blue shadow-xs transition hover:bg-ax-surface-hover"
          >
            <MapPin className="h-4 w-4" />
            Importer objekt
          </button>
        </div>
      </div>

      {/* Mode Selection */}
      <Card
        eyebrow="1.1 · Modus og identitet"
        title="Analysetype"
        description="Velg modus for å tilpasse begrepsbruk, hjelpetekster og terskelverdier gjennom hele applikasjonen."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handleModeChange("kommune")}
            className={`flex items-start gap-3.5 rounded-[8px] border p-4 text-left transition ${
              profile.mode === "kommune"
                ? "border-ax-blue bg-ax-blue-soft ring-1 ring-ax-blue"
                : "border-ax-border-strong bg-ax-surface hover:border-ax-blue"
            }`}
          >
            <div
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] ${
                profile.mode === "kommune"
                  ? "bg-ax-blue-btn text-white"
                  : "bg-ax-subtle text-ax-text-subtle"
              }`}
            >
              <Landmark className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-bold text-ax-text">
                Kommunal modus (DSB-standard)
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ax-text-subtle">
                Standard DSB-terminologi for kommunal beredskapsplikt (sivilbeskyttelsesloven § 14),
                kommunestørrelser og kommunalt beredskapsråd.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleModeChange("virksomhet")}
            className={`flex items-start gap-3.5 rounded-[8px] border p-4 text-left transition ${
              profile.mode === "virksomhet"
                ? "border-ax-blue bg-ax-blue-soft ring-1 ring-ax-blue"
                : "border-ax-border-strong bg-ax-surface hover:border-ax-blue"
            }`}
          >
            <div
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] ${
                profile.mode === "virksomhet"
                  ? "bg-ax-blue-btn text-white"
                  : "bg-ax-subtle text-ax-text-subtle"
              }`}
            >
              <Building2 className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-bold text-ax-text">Virksomhetsmodus</div>
              <p className="mt-1 text-xs leading-relaxed text-ax-text-subtle">
                Tilpasset private og offentlige virksomheter. «Kommune» erstattes med «virksomhet»
                og konsekvensterskler kan skreddersys fritt.
              </p>
            </div>
          </button>
        </div>

        {/* Municipality Pulldown from SSB Klass 582 (when in kommune mode) */}
        {profile.mode === "kommune" && (
          <div className="mt-5 rounded-[6px] border border-ax-border bg-ax-bg p-3.5">
            <label
              htmlFor="profile-municipality-select"
              className="mb-1.5 block text-xs font-bold text-ax-text"
            >
              Velg kommune fra liste (SSB Klassifikasjon 582)
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Landmark className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-ax-blue" />
                <select
                  id="profile-municipality-select"
                  value={matchedMunicipalityOrg}
                  onChange={(e) => handleSelectMunicipality(e.target.value)}
                  disabled={loadingMunicipalities || orgLookupLoading}
                  className={`${inputClass} pl-9 font-semibold`}
                >
                  <option value="">
                    {loadingMunicipalities
                      ? "Laster kommuner fra SSB…"
                      : municipalities.length > 0
                      ? `Velg kommune (${municipalities.length} kommuner)…`
                      : "Kommuneliste utilgjengelig"}
                  </option>
                  {municipalities.map((m) => (
                    <option key={m.orgNumber} value={m.orgNumber}>
                      {m.name} ({formatOrgNumberDisplay(m.orgNumber)})
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                disabled={!matchedMunicipalityOrg || orgLookupLoading}
                onClick={() => void handleOrgNumberLookup(matchedMunicipalityOrg)}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[4px] bg-ax-blue-btn px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-ax-blue-btn-hover disabled:opacity-60"
              >
                {orgLookupLoading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Henter data…
                  </>
                ) : (
                  <>
                    <Search className="h-3.5 w-3.5" />
                    Hent kommunedata
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Basic identity inputs */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-ax-text">
              Navn på {terms.org}
            </label>
            <input
              type="text"
              value={profile.organizationName}
              onChange={(e) => setProfileField("organizationName", e.target.value)}
              placeholder={
                profile.mode === "kommune" ? "F.eks. Fjordvik kommune" : "F.eks. Nordlys Energi AS"
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-ax-text">
              Organisasjonsnummer (valgfritt)
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Hash className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-ax-text-subtle" />
                <input
                  type="text"
                  inputMode="numeric"
                  value={profile.organizationNumber ?? ""}
                  onChange={(e) => {
                    setOrgLookupError(null);
                    setProfileField("organizationNumber", e.target.value);
                  }}
                  placeholder="F.eks. 964 338 531"
                  className={`${inputClass} pl-9 font-mono tabular`}
                />
              </div>
              <button
                type="button"
                disabled={orgLookupLoading}
                onClick={() => void handleOrgNumberLookup()}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-[4px] border-2 border-ax-blue bg-ax-surface px-3 py-2 text-xs font-bold text-ax-blue transition hover:bg-ax-blue-soft disabled:opacity-60"
                title="Slå opp navn og fakta automatisk i Brønnøysundregistrene"
              >
                {orgLookupLoading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Søker…
                  </>
                ) : (
                  <>
                    <Search className="h-3.5 w-3.5" />
                    Hent fra Brreg
                  </>
                )}
              </button>
            </div>
            {orgLookupError && (
              <p className="mt-1 text-xs font-semibold text-ax-danger-text">{orgLookupError}</p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-ax-text">
              Tidsramme / planstrategisyklus
            </label>
            <input
              type="text"
              value={profile.timeframe}
              onChange={(e) => setProfileField("timeframe", e.target.value)}
              placeholder="F.eks. 4-årig planstrategisyklus (2026–2030)"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-ax-text">
              Ansvarlig leder / koordinator
            </label>
            <input
              type="text"
              value={profile.responsibleLead}
              onChange={(e) => setProfileField("responsibleLead", e.target.value)}
              placeholder="F.eks. Beredskapskoordinator / HMS-leder"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-ax-text">Dato / versjon</label>
            <input
              type="date"
              value={profile.versionDate}
              onChange={(e) => setProfileField("versionDate", e.target.value)}
              className={`${inputClass} font-mono tabular`}
            />
          </div>
          <div>
            <label
              htmlFor="profile-police-district"
              className="mb-1 block text-xs font-bold text-ax-text"
            >
              Politidistrikt
            </label>
            <select
              id="profile-police-district"
              value={profile.policeDistrictSlug ?? ""}
              onChange={(e) =>
                setProfileField("policeDistrictSlug", e.target.value || undefined)
              }
              className={inputClass}
            >
              <option value="">
                Automatisk ({resolvePoliceDistrictForProject(project, true).label})
              </option>
              {POLICE_DISTRICT_OPTIONS.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          {/* Municipality coat of arms / Organization logo upload (300x300 px) */}
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold text-ax-text">
              Kommunevåpen eller logo (300×300 px)
            </label>
            <div className="flex flex-wrap items-center gap-4 rounded-[8px] border border-ax-border bg-ax-bg p-3.5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[8px] border-2 border-dashed border-ax-border-strong bg-ax-surface p-1.5">
                {sanitizeImageDataUrl(profile.logoDataUrl) ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={sanitizeImageDataUrl(profile.logoDataUrl)}
                    alt={`Logo for ${profile.organizationName || terms.org}`}
                    width={72}
                    height={72}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <ImagePlus className="h-7 w-7 text-ax-text-subtle/60" />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <p className="text-xs leading-relaxed text-ax-text-subtle">
                  Last opp bildefil (PNG, JPG eller WebP) eller hent kommunevåpen/logo automatisk
                  fra nett. Bildet tilpasses til{" "}
                  <strong className="text-ax-text">300×300 px</strong> og vises på rapporter og
                  PDF-eksport (Del 3).
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => void handleLogoFileChange(e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={logoUploading || logoFetchingWeb}
                    onClick={() => logoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-ax-blue bg-ax-surface px-3.5 py-1.5 text-xs font-bold text-ax-blue transition hover:bg-ax-blue-soft disabled:opacity-60"
                  >
                    {logoUploading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Behandler bilde…
                      </>
                    ) : (
                      <>
                        <ImagePlus className="h-3.5 w-3.5" />
                        {profile.logoDataUrl ? "Bytt bilde" : "Last opp fil"}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={logoUploading || logoFetchingWeb}
                    onClick={() => void handleFetchLogoFromWeb()}
                    className="inline-flex items-center gap-1.5 rounded-[6px] bg-ax-blue-btn px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-ax-blue-btn-hover disabled:opacity-60"
                    title="Hent kommunevåpen eller offentlig logo automatisk fra Wikimedia Commons"
                  >
                    {logoFetchingWeb ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Henter fra nett…
                      </>
                    ) : (
                      <>
                        <Globe className="h-3.5 w-3.5" />
                        Hent fra nett
                      </>
                    )}
                  </button>
                  {profile.logoDataUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileField("logoDataUrl", undefined);
                        showToast("Kommunevåpen / logo fjernet.", "info");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-[6px] border border-ax-danger-border bg-ax-danger-bg px-3 py-1.5 text-xs font-bold text-ax-danger-text transition hover:bg-ax-danger-strong-bg"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Fjern
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Size Profile & Dynamic Thresholds */}
      <Card
        eyebrow="DSB Vedlegg 3"
        title={terms.sizeLabel}
        description="Størrelsesprofilen styrer hjelpetekster og terskelverdier for konsekvenskategoriene (0–5) i analyseskjemaet og risikomatrisen."
        headerRight={
          profile.sizeProfile === "egendefinert" && (
            <button
              type="button"
              onClick={() => handleSizeChange("middels")}
              className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-3.5 py-1.5 text-xs font-bold text-ax-text hover:bg-ax-subtle"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Tilbakestill til DSB-standard
            </button>
          )
        }
      >
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {SIZE_OPTIONS.map((opt) => {
            const selected = profile.sizeProfile === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSizeChange(opt.id)}
                className={`rounded-[8px] border p-3.5 text-left transition ${
                  selected
                    ? "border-ax-blue bg-ax-blue-soft ring-1 ring-ax-blue"
                    : "border-ax-border-strong bg-ax-surface hover:border-ax-blue"
                }`}
              >
                <div className="text-sm font-bold text-ax-text">{opt.title}</div>
                <div className="mt-0.5 text-[11px] text-ax-text-subtle">{opt.subtitle}</div>
              </button>
            );
          })}
        </div>

        {/* Threshold table preview / editor */}
        <div className="mt-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-ax-text">
              Gjeldende terskelverdier per konsekvenskategori (0–5)
            </span>
            <span className="text-[11px] text-ax-text-subtle">
              {profile.sizeProfile === "egendefinert"
                ? "Rediger feltene direkte – lagres automatisk"
                : "Klikk på et felt eller velg «Egendefinert» for å tilpasse verdiene"}
            </span>
          </div>
          <div className="overflow-x-auto rounded-[4px] border border-ax-border">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b-2 border-ax-border-strong bg-ax-subtle text-[11px] font-bold text-ax-text">
                  <th className="px-3 py-2.5">Konsekvenstype</th>
                  {[0, 1, 2, 3, 4, 5].map((lvl) => (
                    <th key={lvl} className="px-2.5 py-2.5 text-center">
                      Nivå {lvl}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-ax-subtle bg-ax-surface">
                {thresholdRows.map((row) => (
                  <tr key={row.key} className="hover:bg-ax-bg">
                    <td className="px-3 py-2 font-semibold text-ax-text">{row.label}</td>
                    {[0, 1, 2, 3, 4, 5].map((lvl) => (
                      <td key={lvl} className="p-1.5">
                        <input
                          type="text"
                          value={activeThresholds[row.key][lvl]}
                          onChange={(e) => updateCustomThreshold(row.key, lvl, e.target.value)}
                          aria-label={`${row.label} nivå ${lvl}`}
                          className="w-full rounded-[4px] border border-transparent bg-ax-bg px-2 py-1 text-center font-mono text-[11px] text-ax-text tabular hover:border-ax-border-input focus:border-ax-blue focus:bg-ax-surface focus:outline-none"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Card>

      {/* Background, Goals, Guidelines */}
      <Card
        eyebrow="DSB kap. 1.1–1.2"
        title="Bakgrunn, mål og føringer"
        description="Ledelsens mandat og rammer for arbeidet med helhetlig ROS."
        headerRight={
          <button
            type="button"
            onClick={() =>
              setProfileField(
                "goals",
                profile.mode === "kommune"
                  ? DSB_EXAMPLE_GOALS_KOMMUNE
                  : DSB_EXAMPLE_GOALS_VIRKSOMHET
              )
            }
            className="inline-flex items-center gap-2 rounded-[6px] border-2 border-ax-blue bg-ax-surface px-3.5 py-2 text-xs font-bold text-ax-blue hover:bg-ax-blue-soft sm:text-sm"
          >
            <BookMarked className="h-4 w-4" />
            Sett inn DSB-eksempelmål
          </button>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-ax-text">
              Bakgrunn, omfang og føringer
            </label>
            <textarea
              rows={4}
              value={profile.background}
              onChange={(e) => setProfileField("background", e.target.value)}
              placeholder="Beskriv hvorfor analysen gjennomføres, metodevalg, klimapåslag, hvilke samfunnsverdier og kriterier som legges til grunn, samt eventuelle avgrensninger..."
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-ax-text">
              Mål for helhetlig ROS
            </label>
            <textarea
              rows={5}
              value={profile.goals}
              onChange={(e) => setProfileField("goals", e.target.value)}
              placeholder="Definer overordnede mål og ambisjonsnivå for samfunnssikkerhetsarbeidet..."
              className={inputClass}
            />
          </div>
        </div>
      </Card>
    </div>
  );
}
