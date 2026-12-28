"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthIntent, useAuth } from "@/context/AuthContext";
import { useRos } from "@/context/RosContext";
import { BoxIllustrationKind, BoxIllustrationSvg } from "@/components/ui/BoxIllustrationSvg";
import {
  fetchSsbMunicipalities,
  formatOrgNumberDisplay,
  SsbMunicipalityCode,
} from "@/lib/ssbMunicipalities";
import { AnalysisMode } from "@/types/ros";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Landmark,
  Loader2,
  Mail,
  Search,
  UserCheck,
  X,
} from "lucide-react";

function GoogleMark() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.22 1.16-3.24 0-5.98-2.19-6.96-5.13H1.04v3.14C3.05 21.15 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.04 14.02A7.2 7.2 0 0 1 4.66 12c0-.7.13-1.39.38-2.02V6.84H1.04A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.04 5.16l4-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.85c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.85 1.04 6.84l4 3.14c.98-2.94 3.72-5.13 6.96-5.13Z"
      />
    </svg>
  );
}

interface IntentCopy {
  illustration: BoxIllustrationKind;
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  googleLabel: string;
  defaultMode?: AnalysisMode;
  lockMode?: boolean;
  orgLabel?: string;
  orgPlaceholder?: string;
}

const INTENT_CONFIG: Record<AuthIntent, IntentCopy> = {
  "import-kommune": {
    illustration: "audience-municipality",
    badge: "Importer kommune",
    title: "Logg inn for å importere kommune",
    subtitle: "Velg kommune fra SSB nå eller etter innlogging — grunnlagsdata hentes automatisk.",
    ctaLabel: "Fortsett til kommuneimport",
    googleLabel: "Logg inn med Google",
    defaultMode: "kommune",
    lockMode: true,
  },
  "import-virksomhet": {
    illustration: "audience-enterprise",
    badge: "Importer virksomhet",
    title: "Logg inn for å importere",
    subtitle: "Hent virksomhetsdata automatisk fra Brønnøysundregistrene eller nettstedet deres.",
    ctaLabel: "Fortsett til virksomhetsimport",
    googleLabel: "Logg inn med Google",
    defaultMode: "virksomhet",
    lockMode: true,
    orgLabel: "Virksomhetsnavn (valgfritt)",
    orgPlaceholder: "F.eks. Nordlys Energi AS",
  },
  "import-objekt": {
    illustration: "import-object",
    badge: "Importer objekt",
    title: "Logg inn for å importere bygg eller objekt",
    subtitle: "Slå opp gateadresse eller koordinater for matrikkel, terrenghøyde og NVE-varsler.",
    ctaLabel: "Fortsett til objektimport",
    googleLabel: "Logg inn med Google",
    defaultMode: "virksomhet",
    lockMode: true,
    orgLabel: "Bygg eller objektnavn (valgfritt)",
    orgPlaceholder: "F.eks. Rådhuskvartalet / Storgata 12",
  },
  "start-blank": {
    illustration: "start-analysis",
    badge: "Start ny ROS-analyse",
    title: "Logg inn for å starte ny ROS-analyse",
    subtitle: "Opprett gratis konto og gå rett til Del 1: Rammer for manuell utfylling.",
    ctaLabel: "Start ny ROS-analyse",
    googleLabel: "Logg inn med Google",
  },
  default: {
    illustration: "dsb-method",
    badge: "Gratis konto",
    title: "Opprett gratis konto",
    subtitle: "Logg inn med Google eller registrer med e-post for full tilgang til Del 1–3.",
    ctaLabel: "Opprett gratis konto",
    googleLabel: "Logg inn med Google",
  },
};

const START_CHOICE_OPTIONS: {
  intent: Exclude<AuthIntent, "default">;
  label: string;
  illustration: BoxIllustrationKind;
  defaultMode: AnalysisMode;
}[] = [
  {
    intent: "import-kommune",
    label: "Importer kommune",
    illustration: "audience-municipality",
    defaultMode: "kommune",
  },
  {
    intent: "import-virksomhet",
    label: "Importer virksomhet",
    illustration: "audience-enterprise",
    defaultMode: "virksomhet",
  },
  {
    intent: "import-objekt",
    label: "Importer objekt",
    illustration: "import-object",
    defaultMode: "virksomhet",
  },
  {
    intent: "start-blank",
    label: "Start ny ROS-analyse",
    illustration: "start-analysis",
    defaultMode: "kommune",
  },
];

export function FreeAccountModal() {
  const router = useRouter();
  const {
    accountModalOpen,
    accountModalIntent,
    closeAccountModal,
    consumePendingRedirectPath,
    setPendingPostAuthAction,
    configured,
    loading,
    error,
    registerFreeAccount,
    signInWithGoogle,
  } = useAuth();
  const { project, updateProject, showToast } = useRos();

  const [selectedIntent, setSelectedIntent] = useState<AuthIntent>(accountModalIntent);
  const effectiveIntent: AuthIntent =
    accountModalIntent === "default" ? selectedIntent : accountModalIntent;
  const intentCfg = INTENT_CONFIG[effectiveIntent] ?? INTENT_CONFIG.default;

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [orgNumberInput, setOrgNumberInput] = useState("");
  const [mode, setMode] = useState<AnalysisMode>("kommune");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [municipalities, setMunicipalities] = useState<SsbMunicipalityCode[]>([]);
  const [municipalitiesLoading, setMunicipalitiesLoading] = useState(false);
  const [municipalitiesError, setMunicipalitiesError] = useState<string | null>(null);
  const [municipalitySearch, setMunicipalitySearch] = useState("");
  const [selectedMunicipalityOrg, setSelectedMunicipalityOrg] = useState("");

  useEffect(() => {
    if (accountModalOpen) {
      const initialIntent =
        accountModalIntent === "default" ? "import-virksomhet" : accountModalIntent;
      const initialCfg = INTENT_CONFIG[initialIntent] ?? INTENT_CONFIG.default;
      setSelectedIntent(initialIntent);
      setFormError(null);
      setSubmitting(false);
      setOrgNumberInput(project.profile.organizationNumber || "");
      setMode(initialCfg.defaultMode ?? project.profile.mode);
      if (!organization && project.profile.organizationName) {
        setOrganization(project.profile.organizationName);
      }
      if (!displayName && project.profile.responsibleLead) {
        setDisplayName(project.profile.responsibleLead);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountModalOpen, accountModalIntent]);

  useEffect(() => {
    if (!accountModalOpen || mode !== "kommune") return;
    if (municipalities.length > 0) return;

    let cancelled = false;
    setMunicipalitiesLoading(true);
    setMunicipalitiesError(null);

    fetchSsbMunicipalities()
      .then((list) => {
        if (cancelled) return;
        setMunicipalities(list);
        if (organization.trim()) {
          const match = list.find(
            (m) =>
              m.name.toLocaleLowerCase("nb-NO") ===
              organization.trim().toLocaleLowerCase("nb-NO")
          );
          if (match) setSelectedMunicipalityOrg(match.orgNumber);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setMunicipalitiesError(
          err instanceof Error ? err.message : "Kunne ikke laste kommunelisten fra SSB."
        );
      })
      .finally(() => {
        if (!cancelled) setMunicipalitiesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [accountModalOpen, mode, municipalities.length, organization]);

  const filteredMunicipalities = useMemo(() => {
    const q = municipalitySearch.trim().toLocaleLowerCase("nb-NO");
    if (!q) return municipalities;
    return municipalities.filter(
      (m) =>
        m.name.toLocaleLowerCase("nb-NO").includes(q) ||
        m.orgNumber.includes(q.replace(/\s+/g, ""))
    );
  }, [municipalities, municipalitySearch]);

  useEffect(() => {
    if (!accountModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAccountModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [accountModalOpen, closeAccountModal]);

  if (!accountModalOpen) return null;

  const isImportIntent =
    effectiveIntent === "import-kommune" ||
    effectiveIntent === "import-virksomhet" ||
    effectiveIntent === "import-objekt";

  const finalizePostAuthNavigation = (toastMessage: string) => {
    const targetPath = consumePendingRedirectPath();
    if (isImportIntent) {
      const cleanOrgNo = orgNumberInput.replace(/\s+/g, "").trim();
      setPendingPostAuthAction({
        intent: effectiveIntent,
        municipalityOrg: selectedMunicipalityOrg || undefined,
        enterpriseOrgNumber: cleanOrgNo || undefined,
      });
      closeAccountModal();
      showToast(toastMessage, "success");
      router.push("/oversikt");
      return;
    }

    closeAccountModal();
    showToast(toastMessage, "success");
    router.push(targetPath || "/del-1/profil");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);

    const cleanName = displayName.trim();
    const cleanEmail = email.trim();
    const cleanOrg = organization.trim();

    if (cleanName.length < 2) {
      setFormError("Skriv inn navnet ditt (minst 2 tegn).");
      return;
    }
    if (!cleanEmail.includes("@") || !cleanEmail.includes(".")) {
      setFormError("Skriv inn en gyldig e-postadresse.");
      return;
    }

    setSubmitting(true);

    registerFreeAccount({
      displayName: cleanName,
      email: cleanEmail,
      organization: cleanOrg,
      mode,
    });

    updateProject((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        mode,
        organizationName: prev.profile.organizationName.trim()
          ? prev.profile.organizationName
          : cleanOrg,
        responsibleLead: prev.profile.responsibleLead.trim()
          ? prev.profile.responsibleLead
          : cleanName,
      },
    }));

    finalizePostAuthNavigation(
      isImportIntent
        ? `Innlogget som ${cleanName} — åpner ${intentCfg.badge.toLowerCase()}…`
        : `Gratis konto opprettet for ${cleanName}! Du er nå klar for Del 1.`
    );
  };

  const handleGoogleSignup = async () => {
    const ok = await signInWithGoogle();
    if (ok) {
      const cleanOrg = organization.trim();
      if (cleanOrg || mode !== project.profile.mode) {
        updateProject((prev) => ({
          ...prev,
          profile: {
            ...prev.profile,
            mode,
            organizationName: prev.profile.organizationName.trim()
              ? prev.profile.organizationName
              : cleanOrg,
          },
        }));
      }
      finalizePostAuthNavigation(
        isImportIntent
          ? `Innlogget med Google — åpner ${intentCfg.badge.toLowerCase()}…`
          : "Innlogget med Google-konto!"
      );
    }
  };

  const inputClass =
    "w-full rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-3.5 py-2.5 text-sm font-medium text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:ring-2 focus:ring-ax-blue/25 focus:outline-none";

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-2xs dark:bg-black/75"
      onClick={closeAccountModal}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="free-account-modal-title"
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[10px] border-2 border-ax-border-strong bg-ax-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Tailored Intent Header */}
        <div className="flex items-start justify-between gap-3 border-b border-ax-blue-border bg-ax-blue-soft px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3.5">
            <BoxIllustrationSvg kind={intentCfg.illustration} className="h-14 w-14 shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] font-bold tracking-wide text-ax-blue uppercase">
                {intentCfg.badge}
              </div>
              <h2
                id="free-account-modal-title"
                className="mt-0.5 text-lg leading-tight font-bold tracking-tight text-ax-text sm:text-xl"
              >
                {intentCfg.title}
              </h2>
              <p className="mt-1 text-xs leading-snug text-ax-text-subtle">
                {intentCfg.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAccountModal}
            aria-label="Lukk vindu"
            className="shrink-0 rounded-[6px] border border-ax-border bg-ax-surface p-1.5 text-ax-text-subtle transition hover:border-ax-blue hover:text-ax-text"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          {/* Same 4 start choices as under the Overview hero button when opened via "Opprett gratis konto" */}
          {accountModalIntent === "default" && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ax-text">
                Velg hvordan du vil starte
              </label>
              <div className="grid grid-cols-2 gap-2">
                {START_CHOICE_OPTIONS.map((opt) => {
                  const active = effectiveIntent === opt.intent;
                  return (
                    <button
                      key={opt.intent}
                      type="button"
                      onClick={() => {
                        setSelectedIntent(opt.intent);
                        setMode(opt.defaultMode);
                      }}
                      className={`flex items-center gap-2.5 rounded-[8px] border px-2.5 py-2 text-left transition ${
                        active
                          ? "border-ax-blue bg-ax-blue-soft text-ax-blue"
                          : "border-ax-border-input bg-ax-bg text-ax-text hover:border-ax-blue hover:bg-ax-surface-hover"
                      }`}
                    >
                      <BoxIllustrationSvg
                        kind={opt.illustration}
                        className="h-10 w-10 shrink-0"
                      />
                      <span className="text-xs leading-tight font-bold">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Google Sign-in option */}
          <div className="space-y-2">
            <button
              type="button"
              disabled={loading || submitting}
              onClick={() => void handleGoogleSignup()}
              className="flex w-full items-center justify-center gap-2.5 rounded-[8px] border-2 border-ax-border-strong bg-ax-bg px-4 py-3 text-sm font-semibold text-ax-text shadow-2xs transition hover:border-ax-blue hover:bg-ax-blue-soft hover:text-ax-blue disabled:opacity-60"
            >
              <GoogleMark />
              <span>{loading ? "Kobler til Google…" : intentCfg.googleLabel}</span>
            </button>

            <div className="relative flex items-center py-0.5">
              <div className="flex-grow border-t border-ax-border" />
              <span className="mx-3 shrink-0 text-[11px] font-bold tracking-wide text-ax-text-subtle uppercase">
                eller registrer med e-post
              </span>
              <div className="flex-grow border-t border-ax-border" />
            </div>
          </div>

          {(formError || error) && (
            <div className="flex items-start gap-2 rounded-[6px] border border-ax-danger-border bg-ax-danger-bg p-3 text-xs font-semibold text-ax-danger-text">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError || error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Mode Selector (shown when intent doesn't already lock the mode) */}
            {!intentCfg.lockMode && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ax-text">
                  Hva skal du analysere?
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMode("kommune")}
                    className={`flex items-center gap-2 rounded-[6px] border-2 px-3.5 py-2.5 text-left text-xs font-bold transition ${
                      mode === "kommune"
                        ? "border-ax-blue bg-ax-blue-soft text-ax-blue-deep"
                        : "border-ax-border-input bg-ax-bg text-ax-text hover:border-ax-blue"
                    }`}
                  >
                    <Landmark className="h-4 w-4 shrink-0 text-ax-blue" />
                    <span>Kommune</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("virksomhet")}
                    className={`flex items-center gap-2 rounded-[6px] border-2 px-3.5 py-2.5 text-left text-xs font-bold transition ${
                      mode === "virksomhet"
                        ? "border-ax-blue bg-ax-blue-soft text-ax-blue-deep"
                        : "border-ax-border-input bg-ax-bg text-ax-text hover:border-ax-blue"
                    }`}
                  >
                    <Building2 className="h-4 w-4 shrink-0 text-ax-blue" />
                    <span>Virksomhet / objekt</span>
                  </button>
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="free-acc-name"
                className="mb-1 block text-xs font-semibold text-ax-text"
              >
                Fullt navn *
              </label>
              <div className="relative">
                <UserCheck className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-ax-text-subtle" />
                <input
                  id="free-acc-name"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="F.eks. Kari Nordmann"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="free-acc-email"
                className="mb-1 block text-xs font-semibold text-ax-text"
              >
                E-postadresse *
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-ax-text-subtle" />
                <input
                  id="free-acc-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="navn@virksomhet.no"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            {effectiveIntent === "import-virksomhet" && (
              <div>
                <label
                  htmlFor="free-acc-orgnr"
                  className="mb-1 block text-xs font-semibold text-ax-text"
                >
                  Organisasjonsnummer (9 sifre)
                </label>
                <input
                  id="free-acc-orgnr"
                  type="text"
                  inputMode="numeric"
                  maxLength={11}
                  value={orgNumberInput}
                  onChange={(e) => setOrgNumberInput(e.target.value.replace(/[^\d\s]/g, ""))}
                  placeholder="F.eks. 923 609 016"
                  className={`${inputClass} font-mono tabular`}
                />
              </div>
            )}

            <div>
              <label
                htmlFor="free-acc-org"
                className="mb-1 block text-xs font-semibold text-ax-text"
              >
                {intentCfg.orgLabel ??
                  (mode === "kommune"
                    ? "Velg kommune (fra SSB)"
                    : "Virksomhet eller objekt (valgfritt)")}
              </label>

              {mode === "kommune" && !municipalitiesError ? (
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ax-text-subtle" />
                    <input
                      type="text"
                      value={municipalitySearch}
                      onChange={(e) => setMunicipalitySearch(e.target.value)}
                      placeholder="Søk etter kommune eller org.nr.…"
                      aria-label="Søk i SSBs kommuneliste"
                      className="h-9 w-full rounded-[6px] border border-ax-border-input bg-ax-bg pr-3 pl-9 text-xs text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:bg-ax-surface focus:outline-none"
                    />
                  </div>
                  <div className="relative">
                    <select
                      id="free-acc-org"
                      value={selectedMunicipalityOrg}
                      disabled={municipalitiesLoading}
                      onChange={(e) => {
                        const orgNo = e.target.value;
                        setSelectedMunicipalityOrg(orgNo);
                        const chosen = municipalities.find((m) => m.orgNumber === orgNo);
                        setOrganization(chosen ? chosen.name : "");
                      }}
                      className={`${inputClass} disabled:opacity-60`}
                    >
                      <option value="">
                        {municipalitiesLoading
                          ? "Laster kommuner fra SSB…"
                          : `Velg kommune (${filteredMunicipalities.length} treff)`}
                      </option>
                      {filteredMunicipalities.map((m) => (
                        <option key={m.orgNumber} value={m.orgNumber}>
                          {m.name} ({formatOrgNumberDisplay(m.orgNumber)})
                        </option>
                      ))}
                    </select>
                    {municipalitiesLoading && (
                      <Loader2 className="pointer-events-none absolute top-1/2 right-8 h-4 w-4 -translate-y-1/2 animate-spin text-ax-blue" />
                    )}
                  </div>
                </div>
              ) : (
                <input
                  id="free-acc-org"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder={
                    intentCfg.orgPlaceholder ??
                    (mode === "kommune"
                      ? "F.eks. Trondheim kommune"
                      : "F.eks. Nordlys Energi AS")
                  }
                  className={inputClass}
                />
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || loading}
              className="flex w-full items-center justify-center gap-2.5 rounded-[8px] bg-[#06893A] px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-[#056e2e] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{submitting ? "Logger inn…" : intentCfg.ctaLabel}</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </form>

          <p className="border-t border-ax-border pt-3 text-center text-[11px] leading-snug text-ax-text-subtle">
            Les vår{" "}
            <Link
              href="/personvern"
              onClick={closeAccountModal}
              className="font-bold text-ax-blue underline hover:text-ax-blue-deep"
            >
              personvernerklæring (GDPR)
            </Link>
            .
          </p>
          {!configured && (
            <p className="rounded-[6px] border border-ax-border bg-ax-bg px-3 py-2 text-[11px] leading-snug text-ax-text-subtle">
              Kontoprofil og ROS-analyser lagres lokalt i nettleseren din. Bruk JSON-eksport for
              sikkerhetskopi og ikke registrer sikkerhetsgradert informasjon.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
