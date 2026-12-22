"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useRos } from "@/context/RosContext";
import { AnalysisMode } from "@/types/ros";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Landmark,
  Mail,
  ShieldCheck,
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

export function FreeAccountModal() {
  const router = useRouter();
  const {
    accountModalOpen,
    closeAccountModal,
    consumePendingRedirectPath,
    configured,
    loading,
    error,
    registerFreeAccount,
    signInWithGoogle,
  } = useAuth();
  const { project, updateProject, showToast } = useRos();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [mode, setMode] = useState<AnalysisMode>("kommune");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (accountModalOpen) {
      setFormError(null);
      setMode(project.profile.mode);
      if (!organization && project.profile.organizationName) {
        setOrganization(project.profile.organizationName);
      }
      if (!displayName && project.profile.responsibleLead) {
        setDisplayName(project.profile.responsibleLead);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountModalOpen]);

  useEffect(() => {
    if (!accountModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAccountModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [accountModalOpen, closeAccountModal]);

  if (!accountModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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

    const targetPath = consumePendingRedirectPath() || "/del-1/profil";
    closeAccountModal();
    showToast(
      `Gratis konto opprettet for ${cleanName}! Du er nå klar til å sette rammer i Del 1.`,
      "success"
    );
    router.push(targetPath);
  };

  const handleGoogleSignup = async () => {
    const ok = await signInWithGoogle();
    if (ok) {
      const targetPath = consumePendingRedirectPath() || "/del-1/profil";
      showToast("Innlogget med Google-konto!", "success");
      router.push(targetPath);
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
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-ax-blue-border bg-ax-blue-soft px-6 py-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-ax-surface px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide text-ax-blue uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              100 % gratis konto · Ingen betalingskort
            </span>
            <h2
              id="free-account-modal-title"
              className="mt-2 text-xl font-extrabold tracking-tight text-ax-text"
            >
              Opprett gratis konto på ROSapp
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ax-text-subtle">
              Få full tilgang til DSB-analyseskjema, SSB/Brreg/Kartverket-import, Sløyfemodell,
              5×5 risikomatrise og PDF-eksport.
            </p>
          </div>
          <button
            type="button"
            onClick={closeAccountModal}
            aria-label="Lukk vindu"
            className="rounded-[6px] border border-ax-border bg-ax-surface p-1.5 text-ax-text-subtle transition hover:border-ax-blue hover:text-ax-text"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Google Sign-in option */}
          <div className="space-y-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => void handleGoogleSignup()}
              className="flex w-full items-center justify-center gap-2.5 rounded-[8px] border-2 border-ax-border-strong bg-ax-bg px-4 py-3 text-sm font-extrabold text-ax-text shadow-2xs transition hover:border-ax-blue hover:bg-ax-blue-soft hover:text-ax-blue disabled:opacity-60"
            >
              <GoogleMark />
              <span>{loading ? "Kobler til Google…" : "Logg inn med Google"}</span>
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

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Mode Selector */}
            <div>
              <label className="mb-1.5 block text-xs font-extrabold text-ax-text">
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

            <div>
              <label
                htmlFor="free-acc-name"
                className="mb-1 block text-xs font-extrabold text-ax-text"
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
                className="mb-1 block text-xs font-extrabold text-ax-text"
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

            <div>
              <label
                htmlFor="free-acc-org"
                className="mb-1 block text-xs font-extrabold text-ax-text"
              >
                {mode === "kommune"
                  ? "Kommune (valgfritt)"
                  : "Virksomhet eller objekt (valgfritt)"}
              </label>
              <input
                id="free-acc-org"
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder={
                  mode === "kommune"
                    ? "F.eks. Trondheim kommune"
                    : "F.eks. Nordlys Energi AS"
                }
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2.5 rounded-[8px] bg-[#06893A] px-6 py-4 text-base font-extrabold text-white shadow-md transition hover:bg-[#056e2e]"
            >
              <span>Opprett gratis konto og start</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-ax-border pt-3 text-[11px] font-semibold text-ax-text-subtle">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#06893A]" />
              Gratis tilgang til Del 1–3
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#06893A]" />
              PDF- og JSON-eksport inkludert
            </span>
          </div>
          <p className="text-center text-[11px] leading-snug text-ax-text-subtle">
            Les hvordan vi behandler opplysninger i vår{" "}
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
              Kontoprofil og ROS-analyser lagres lokalt i din nettleser (localStorage). Bruk JSON-eksport for sikkerhetskopiering og ikke registrer sikkerhetsgradert informasjon.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
