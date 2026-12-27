"use client";

import React, { useEffect, useState } from "react";
import { useRos } from "@/context/RosContext";
import { useAuth } from "@/context/AuthContext";
import { SECTION_PATHS } from "@/lib/navigation";
import { NavSectionId } from "@/types/ros";
import { ImportObjectModal } from "@/components/import/ImportObjectModal";
import { ImportOrgModal } from "@/components/import/ImportOrgModal";
import { BoxIllustrationKind, BoxIllustrationSvg } from "@/components/ui/BoxIllustrationSvg";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Info,
  UserPlus,
} from "lucide-react";

export function OverviewView() {
  const {
    project,
    hydrated,
    setActiveSection,
    resetProject,
    progress,
    terms,
  } = useRos();
  const {
    user,
    openAccountModal,
    pendingPostAuthAction,
    consumePendingPostAuthAction,
  } = useAuth();

  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importOrgMode, setImportOrgMode] = useState<"kommune" | "url" | "orgnr">("kommune");
  const [importMunicipalityOrg, setImportMunicipalityOrg] = useState("");
  const [importEnterpriseOrgNumber, setImportEnterpriseOrgNumber] = useState("");
  const [importObjectOpen, setImportObjectOpen] = useState(false);

  // Immediately launch the requested import modal right after login completes
  useEffect(() => {
    if (!user || !pendingPostAuthAction) return;
    const action = consumePendingPostAuthAction();
    if (!action) return;

    if (action.intent === "import-kommune") {
      setImportOrgMode("kommune");
      setImportMunicipalityOrg(action.municipalityOrg || "");
      setImportEnterpriseOrgNumber("");
      setImportModalOpen(true);
    } else if (action.intent === "import-virksomhet") {
      setImportOrgMode("orgnr");
      setImportMunicipalityOrg("");
      setImportEnterpriseOrgNumber(action.enterpriseOrgNumber || "");
      setImportModalOpen(true);
    } else if (action.intent === "import-objekt") {
      setImportObjectOpen(true);
    }
  }, [user, pendingPostAuthAction, consumePendingPostAuthAction]);

  const hasSavedWork =
    hydrated &&
    (project.events.length > 0 || project.profile.organizationName.trim().length > 0);

  const goToSection = (section: NavSectionId) => {
    if (!user && section !== "oversikt") {
      openAccountModal(SECTION_PATHS[section], "default");
      return;
    }
    setActiveSection(section);
  };

  const openImportMunicipality = () => {
    if (!user) {
      openAccountModal("/oversikt", "import-kommune");
      return;
    }
    setImportOrgMode("kommune");
    setImportMunicipalityOrg("");
    setImportModalOpen(true);
  };

  const openImportOrg = () => {
    if (!user) {
      openAccountModal("/oversikt", "import-virksomhet");
      return;
    }
    setImportOrgMode("orgnr");
    setImportMunicipalityOrg("");
    setImportModalOpen(true);
  };

  const openImportObject = () => {
    if (!user) {
      openAccountModal("/oversikt", "import-objekt");
      return;
    }
    setImportObjectOpen(true);
  };

  const handleStartBlank = () => {
    if (!user) {
      openAccountModal("/del-1/profil", "start-blank");
      return;
    }
    if (hasSavedWork) {
      const ok = window.confirm(
        `Vil du starte en ny, blank ROS-analyse? Nåværende lagrede analyse (${
          project.profile.organizationName || "Aktivt prosjekt"
        }) blir nullstilt.`
      );
      if (!ok) return;
      resetProject("del1-profil");
      return;
    }
    setActiveSection("del1-profil");
  };

  const valuePillars: {
    illustration: BoxIllustrationKind;
    title: string;
    text: string;
  }[] = [
    {
      illustration: "registry-data",
      title: "Hent data fra norske registre",
      text: "Slå opp kommune, virksomhet eller adresse og hent grunnlagsdata fra SSB, Brønnøysundregistrene, Kartverket og NVE.",
    },
    {
      illustration: "dsb-method",
      title: "DSB-metodikk",
      text: "Analyseskjema med 100-årskalkulator, konsekvensterskler for fire samfunnsverdier og usikkerhetsvurdering.",
    },
    {
      illustration: "bowtie-matrix",
      title: "Sløyfemodell og matriser",
      text: "Visualiser årsaker, barrierer og konsekvenser i sløyfemodell, risikomatrise og avhengighetsmatrise.",
    },
    {
      illustration: "pdf-export",
      title: "Offentlig og skjermet PDF",
      text: "Skjerm sensitive hendelser som «Unntatt offentlighet» og eksporter både åpen og intern PDF-rapport.",
    },
  ];

  const horizontalSteps: {
    num: string;
    illustration: BoxIllustrationKind;
    section: "del1" | "del2" | "del3";
    title: string;
    subtitle: string;
    description: string;
    subLinks: { label: string; section: NavSectionId }[];
  }[] = [
    {
      num: "1",
      illustration: "phase-1",
      section: "del1",
      title: "Del 1: Rammer",
      subtitle: "4 steg",
      description:
        "Fastsett profil, terskelverdier, kunnskapskilder, kritiske funksjoner og involverte aktører.",
      subLinks: [
        { label: "1.1 Profil og omfang", section: "del1-profil" },
        { label: `1.2 ${terms.descriptionTitle}`, section: "del1-beskrivelse" },
        { label: "1.3 Kritiske funksjoner", section: "del1-funksjoner" },
        { label: "1.4 Aktører og involvering", section: "del1-aktorer" },
      ],
    },
    {
      num: "2",
      illustration: "phase-2",
      section: "del2",
      title: "Del 2: Gjennomføring",
      subtitle: "2 steg",
      description:
        "Velg uønskede hendelser og vurder sårbarhet, sannsynlighet, konsekvens, usikkerhet, risiko og tiltak.",
      subLinks: [
        { label: "2.1 Utvalg av hendelser", section: "del2-hendelser" },
        { label: "2.2 Digitalt analyseskjema", section: "del2-skjema" },
      ],
    },
    {
      num: "3",
      illustration: "phase-3",
      section: "del3",
      title: "Del 3: Rapporter",
      subtitle: "6 steg",
      description:
        "Sammenstill risikobildet i dashbord, sløyfemodell, matriser, handlingsplan og PDF-rapport.",
      subLinks: [
        { label: "3.1 ROS-dashbord", section: "del3-dashbord" },
        { label: "3.2 Sløyfemodell", section: "del3-sloyfe" },
        { label: "3.3 Matriser", section: "del3-matriser" },
        { label: "3.4 Avhengigheter", section: "del3-avhengigheter" },
        { label: "3.5 Oppfølging", section: "del3-oppfolging" },
        { label: "3.6 Rapport & PDF", section: "del3-rapport" },
      ],
    },
  ];

  const audiences: {
    illustration: BoxIllustrationKind;
    title: string;
    points: string[];
    ctaLabel: string;
    onClick: () => void;
  }[] = [
    {
      illustration: "audience-municipality",
      title: "Kommuner",
      points: [
        "Støtter Sivilbeskyttelsesloven § 14",
        "Oppslag mot alle 357 norske kommuner",
        "13 kritiske samfunnsfunksjoner ferdig oppsatt",
      ],
      ctaLabel: "Importer kommune",
      onClick: openImportMunicipality,
    },
    {
      illustration: "audience-enterprise",
      title: "Virksomheter",
      points: [
        "Oppslag på organisasjonsnummer",
        "Tilpassede terskelverdier for økonomi og drift",
        "For energi, industri, IKT, helse og eiendom",
      ],
      ctaLabel: "Importer virksomhet",
      onClick: openImportOrg,
    },
    {
      illustration: "audience-object",
      title: "Bygg og objekter",
      points: [
        "Søk på gateadresse eller koordinater",
        "Henter matrikkel, terrenghøyde og NVE-varsler",
        "Objekttilpassede hendelser og tiltak",
      ],
      ctaLabel: "Importer objekt",
      onClick: openImportObject,
    },
  ];

  return (
    <div className="space-y-8 pb-4">
      <ImportOrgModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        initialMode={importOrgMode}
        initialMunicipalityOrg={importMunicipalityOrg}
        initialOrgNumber={importEnterpriseOrgNumber}
        targetSection="del1-profil"
      />
      <ImportObjectModal
        open={importObjectOpen}
        onClose={() => setImportObjectOpen(false)}
        targetSection="del1-profil"
      />

      {/* 1. HERO: Dominant visual element visible above the fold on 14" laptops */}
      <section className="relative overflow-visible rounded-[10px] border-2 border-ax-blue-border bg-ax-blue-soft px-5 py-7 shadow-xs sm:px-8 sm:py-9">
        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <div className="inline-flex flex-col items-center justify-center gap-0.5 rounded-[10px] border border-ax-blue-border-strong bg-ax-surface px-4 py-1.5 text-center tracking-wide text-ax-blue-deep uppercase">
            <span className="text-xs font-bold sm:text-sm">En tjeneste fra Risikofag.no</span>
            <span className="text-[11px] font-semibold text-ax-blue-deep/90">
              Basert på Sivilbeskyttelsesloven § 14 og metodeveileder fra DSB
            </span>
          </div>

          <h1 className="mx-auto mt-4 max-w-3xl text-lg leading-snug font-bold text-balance text-ax-text sm:text-2xl">
            Gjennomfør, visualiser og følg opp ROS-analyser
          </h1>

          {/* HUGE PRIMARY CTA: GRATIS KONTO */}
          <div className="mt-6 flex flex-col items-center justify-center gap-2.5">
            {!user ? (
              <button
                type="button"
                onClick={() => openAccountModal("/del-1")}
                className="group inline-flex w-full max-w-lg items-center justify-center gap-3 rounded-[10px] bg-[#06893A] px-7 py-3.5 text-lg font-bold tracking-tight text-white shadow-sm transition hover:bg-[#056e2e] sm:px-9 sm:py-4 sm:text-xl"
              >
                <UserPlus className="h-6 w-6 shrink-0" />
                <span>Opprett gratis konto</span>
                <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
              </button>
            ) : (
              <div className="flex w-full max-w-lg flex-col items-center gap-2.5">
                <div className="inline-flex items-center gap-2 rounded-full border border-ax-success-border bg-ax-success-bg px-4 py-1 text-xs font-semibold text-ax-success-text">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    Gratis konto aktiv for {user.displayName || user.email}
                    {user.organization ? ` (${user.organization})` : ""}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSection("del1")}
                  className="group inline-flex w-full items-center justify-center gap-3 rounded-[10px] bg-ax-blue-btn px-7 py-4 text-lg font-bold text-white shadow-md transition hover:bg-ax-blue-btn-hover sm:text-xl"
                >
                  <span>Gå til arbeidsområdet (Del 1)</span>
                  <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs font-bold text-ax-text-subtle sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#06893A]" />
                100 % gratis å opprette
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#06893A]" />
                Ingen betalingskort påkrevd
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#06893A]" />
                Klar til bruk på 30 sekunder
              </span>
            </div>
          </div>

          {/* Saved Analysis Resume Banner (if browser already has saved work) */}
          {hasSavedWork && (
            <button
              type="button"
              onClick={() => goToSection("del1")}
              className="group mx-auto mt-6 flex w-full max-w-2xl cursor-pointer items-center justify-between gap-3 rounded-[8px] border border-ax-blue-border-strong bg-ax-surface px-4 py-3 text-left transition hover:border-ax-blue hover:bg-ax-surface-hover"
            >
              <span className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-ax-blue" />
                <span className="text-xs sm:text-sm">
                  <span className="font-bold text-ax-text group-hover:text-ax-blue group-hover:underline">
                    Fortsett på lagret analyse i nettleseren:
                  </span>{" "}
                  <span className="text-ax-text-subtle">
                    {project.profile.organizationName || "Aktivt prosjekt"} (
                    <span className="tabular">{project.events.length}</span> hendelser ·{" "}
                    <span className="font-semibold text-ax-blue tabular">
                      {progress.totalPercent}%
                    </span>
                    )
                  </span>
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-ax-blue transition-transform group-hover:translate-x-1" />
            </button>
          )}

          {/* Direct 4-Entry Funnel: Importer kommune | Importer virksomhet | Importer objekt | Start ny ROS-analyse */}
          <div className="mx-auto mt-5 grid max-w-5xl gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={openImportMunicipality}
              className="group flex items-center justify-between gap-2 rounded-[10px] border-2 border-ax-blue bg-ax-surface px-3 py-3 text-left transition hover:bg-ax-surface-hover"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <BoxIllustrationSvg kind="audience-municipality" className="h-14 w-14 shrink-0" />
                <span className="min-w-0">
                  <span className="block text-sm leading-tight font-bold text-ax-blue group-hover:underline">
                    Importer
                    <br />
                    kommune
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-ax-text-subtle">
                    SSB, Kartverket, NVE
                  </span>
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-ax-blue" />
            </button>

            <button
              type="button"
              onClick={openImportOrg}
              className="group flex items-center justify-between gap-2 rounded-[10px] border-2 border-ax-blue bg-ax-surface px-3 py-3 text-left transition hover:bg-ax-surface-hover"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <BoxIllustrationSvg kind="audience-enterprise" className="h-14 w-14 shrink-0" />
                <span className="min-w-0">
                  <span className="block text-sm leading-tight font-bold text-ax-blue group-hover:underline">
                    Importer
                    <br />
                    virksomhet
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-ax-text-subtle">
                    Org.nr., Brreg, URL
                  </span>
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-ax-blue" />
            </button>

            <button
              type="button"
              onClick={openImportObject}
              className="group flex items-center justify-between gap-2 rounded-[10px] border-2 border-ax-blue bg-ax-surface px-3 py-3 text-left transition hover:bg-ax-surface-hover"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <BoxIllustrationSvg kind="import-object" className="h-14 w-14 shrink-0" />
                <span className="min-w-0">
                  <span className="block text-sm leading-tight font-bold text-ax-blue group-hover:underline">
                    Importer
                    <br />
                    objekt
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-ax-text-subtle">
                    Adresse / koordinater
                  </span>
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-ax-blue" />
            </button>

            <button
              type="button"
              onClick={handleStartBlank}
              className="group flex items-center justify-between gap-2 rounded-[10px] border border-ax-border-strong bg-ax-surface px-3 py-3 text-left transition hover:border-ax-blue hover:bg-ax-surface-hover"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <BoxIllustrationSvg kind="start-analysis" className="h-14 w-14 shrink-0" />
                <span className="min-w-0">
                  <span className="block text-sm leading-tight font-bold text-ax-text group-hover:text-ax-blue group-hover:underline">
                    Start ny
                    <br />
                    ROS-analyse
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-ax-text-subtle">
                    {user ? "Gå direkte til Del 1" : "Manuell start i Del 1"}
                  </span>
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-ax-blue" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. VERDIFORSLAG */}
      <section aria-labelledby="promo-pillars-heading" className="space-y-4">
        <h2
          id="promo-pillars-heading"
          className="text-xl font-bold tracking-[-0.02em] text-ax-text sm:text-2xl"
        >
          Nøkkelfunksjoner
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {valuePillars.map((pillar) => (
            <article
              key={pillar.title}
              className="flex flex-col justify-between rounded-[10px] border border-ax-border bg-ax-surface p-5"
            >
              <div>
                <BoxIllustrationSvg kind={pillar.illustration} className="h-24 w-24" />
                <h3 className="mt-3.5 text-sm leading-snug font-bold text-ax-text">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ax-text-subtle">
                  {pillar.text}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. ARBEIDSFLYT (flat cards directly on canvas — no nested containers) */}
      <section aria-labelledby="promo-process-heading" className="space-y-4">
        <h2
          id="promo-process-heading"
          className="text-xl font-bold tracking-[-0.02em] text-ax-text sm:text-2xl"
        >
          Tre faser fra rammer til ferdig rapport
        </h2>

        {/* Horizontal 3-column Del 1 -> Del 2 -> Del 3 cards */}
        <div className="grid gap-5 lg:grid-cols-3">
          {horizontalSteps.map((step) => (
            <div
              key={step.num}
              className="flex flex-col justify-between rounded-[10px] border border-ax-border bg-ax-surface p-5 transition hover:border-ax-blue"
            >
              <div>
                <div className="flex items-start gap-3.5">
                  <BoxIllustrationSvg kind={step.illustration} className="h-24 w-24 shrink-0" />
                  <div className="min-w-0 flex-1 pt-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-base font-bold text-ax-text">{step.title}</h3>
                      <span className="shrink-0 text-xs font-semibold text-ax-text-subtle tabular">
                        {step.subtitle}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ax-text-subtle">
                      {step.description}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {step.subLinks.map((sub) => (
                    <button
                      key={sub.section}
                      type="button"
                      onClick={() => goToSection(sub.section)}
                      className="rounded-[4px] border border-ax-border bg-ax-bg px-2.5 py-1 text-xs font-medium text-ax-text transition hover:border-ax-blue hover:bg-ax-blue-soft hover:text-ax-blue"
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => goToSection(step.section)}
                className="mt-5 inline-flex items-center gap-1.5 border-t border-ax-subtle pt-3 text-xs font-bold text-ax-blue hover:underline"
              >
                <span>Åpne Del {step.num}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 4. MÅLGRUPPER */}
      <section aria-labelledby="promo-audiences-heading" className="space-y-4">
        <h2
          id="promo-audiences-heading"
          className="text-xl font-bold tracking-[-0.02em] text-ax-text sm:text-2xl"
        >
          Tilpasset kommune, virksomhet og objekt
        </h2>

        <div className="grid gap-5 lg:grid-cols-3">
          {audiences.map((aud) => (
            <div
              key={aud.title}
              className="flex flex-col justify-between rounded-[10px] border border-ax-border bg-ax-surface p-6"
            >
              <div>
                <div className="flex items-center gap-3.5">
                  <BoxIllustrationSvg kind={aud.illustration} className="h-24 w-24 shrink-0" />
                  <h3 className="text-base font-bold text-ax-text">{aud.title}</h3>
                </div>
                <ul className="mt-4 space-y-2">
                  {aud.points.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-start gap-2 text-xs leading-relaxed text-ax-text-subtle"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#06893A]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={aud.onClick}
                className="mt-5 inline-flex items-center justify-between rounded-[6px] border-2 border-ax-blue bg-ax-bg px-4 py-2.5 text-xs font-bold text-ax-blue transition hover:bg-ax-blue-soft"
              >
                <span>{aud.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 5. BOTTOM CTA */}
      <section className="rounded-[10px] border border-ax-blue-border-strong bg-ax-blue-soft p-5 sm:p-6">
        <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-xl font-bold tracking-[-0.02em] text-ax-text sm:text-2xl">
              Start din første ROS-analyse
            </h2>
            <p className="mt-1.5 text-sm text-ax-text/85">
              Gratis konto med Google eller e-post. Ingen betalingskort.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            {!user ? (
              <button
                type="button"
                onClick={() => openAccountModal("/del-1")}
                className="inline-flex items-center justify-center gap-2.5 rounded-[8px] bg-[#06893A] px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-[#056e2e]"
              >
                <UserPlus className="h-5 w-5 shrink-0" />
                <span>Opprett gratis konto</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveSection("del1")}
                className="inline-flex items-center justify-center gap-2.5 rounded-[8px] bg-ax-blue-btn px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-ax-blue-btn-hover"
              >
                <span>Åpne Del 1: Rammer</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
