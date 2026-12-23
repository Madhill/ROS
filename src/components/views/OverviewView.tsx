"use client";

import React, { useState } from "react";
import { useRos } from "@/context/RosContext";
import { useAuth } from "@/context/AuthContext";
import { SECTION_PATHS } from "@/lib/navigation";
import { NavSectionId } from "@/types/ros";
import { ImportObjectModal } from "@/components/import/ImportObjectModal";
import { ImportOrgModal } from "@/components/import/ImportOrgModal";
import {
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  ChevronRight,
  Database,
  FileCheck2,
  FileText,
  GitFork,
  Globe,
  Grid3X3,
  Info,
  Landmark,
  Lock,
  MapPin,
  Network,
  Play,
  ShieldCheck,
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
  const { user, openAccountModal } = useAuth();

  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importObjectOpen, setImportObjectOpen] = useState(false);

  const hasSavedWork =
    hydrated &&
    (project.events.length > 0 || project.profile.organizationName.trim().length > 0);

  const goToSection = (section: NavSectionId) => {
    if (!user && section !== "oversikt") {
      openAccountModal(SECTION_PATHS[section]);
      return;
    }
    setActiveSection(section);
  };

  const openImportOrg = () => {
    if (!user) {
      openAccountModal("/del-1/profil");
      return;
    }
    setImportModalOpen(true);
  };

  const openImportObject = () => {
    if (!user) {
      openAccountModal("/del-1/profil");
      return;
    }
    setImportObjectOpen(true);
  };

  const handleStartBlank = () => {
    if (!user) {
      openAccountModal("/del-1/profil");
      return;
    }
    if (hasSavedWork) {
      const ok = window.confirm(
        `Vil du starte en ny, blank ROS-analyse? Nåværende lagrede analyse (${
          project.profile.organizationName || "Aktivt prosjekt"
        }) blir nullstilt.`
      );
      if (!ok) return;
      resetProject();
      return;
    }
    setActiveSection("del1-profil");
  };

  const valuePillars = [
    {
      icon: Database,
      eyebrow: "Sanntids grunnlagsdata",
      title: "Automatisk innhenting fra norske registre",
      text: "Slå opp enhver norsk kommune, virksomhet eller gateadresse og hent folketall, nøkkeltall, matrikkel, høyde over havet (DTM1), NVE flom-/skredsoner og aktuelle nyheter automatisk.",
    },
    {
      icon: ShieldCheck,
      eyebrow: "DSB-metodikk (2022)",
      title: "Struktur og kvalitet på rådgivernivå",
      text: "Komplett digitalt analyseskjema med 100-årskalkulator, dynamiske konsekvensterskler (0–5) for fire samfunnsverdier, usikkerhetsvurdering og ferdigformulerte fagtekster.",
    },
    {
      icon: GitFork,
      eyebrow: "Visuell beslutningsstøtte",
      title: "Sløyfemodell i fullskjerm & 5×5 matriser",
      text: "Presenter årsaker, forebyggende barrierer og konsekvenser i interaktiv Bow-tie med bakgrunnsbilder, 5×5 risikomatrise, Risiko vs. Styrbarhet og 13×13 kaskadesimulator.",
    },
    {
      icon: FileCheck2,
      eyebrow: "Klar for styre & kommunestyre",
      title: "Offentlig og skjermet PDF-rapport",
      text: "Skjerm sensitive scenarioer som «Unntatt offentlighet» med ett klikk, og generer både en åpen publikumsrapport og en komplett intern beredskapsrapport.",
    },
  ];

  const horizontalSteps = [
    {
      num: "1",
      section: "del1" as const,
      title: "Del 1: Rammer",
      subtitle: "4 dedikerte undersider (1.1–1.4)",
      description:
        "Velg kommune, virksomhet eller objekt, fastsett konsekvensterskler, gjennomgå kunnskapskilder, bekreft 13 kritiske funksjoner og registrer involverte aktører.",
      subLinks: [
        { label: "1.1 Profil og omfang", section: "del1-profil" as const },
        { label: `1.2 ${terms.descriptionTitle}`, section: "del1-beskrivelse" as const },
        { label: "1.3 Kritiske funksjoner", section: "del1-funksjoner" as const },
        { label: "1.4 Aktører og involvering", section: "del1-aktorer" as const },
      ],
    },
    {
      num: "2",
      section: "del2" as const,
      title: "Del 2: Gjennomføring",
      subtitle: "Hendelsesutvalg + 7 skjema-undersider",
      description:
        "Velg scenarioer fra DSBs 17 kategorier og vurder sårbarhet, 100-årssannsynlighet, konsekvenser (0–5), usikkerhet, samlet risiko og tiltak steg for steg.",
      subLinks: [
        { label: "2.1 Utvalg av hendelser", section: "del2-hendelser" as const },
        { label: "2.2 Digitalt analyseskjema", section: "del2-skjema" as const },
      ],
    },
    {
      num: "3",
      section: "del3" as const,
      title: "Del 3: Rapporter",
      subtitle: "6 dedikerte undersider (3.1–3.6)",
      description:
        "Sammenstill hele risikobildet i dashbord, Sløyfemodell, 5×5 matrise, 13×13 avhengigheter, forpliktende handlingsplan og utskriftsklar PDF-rapport.",
      subLinks: [
        { label: "3.1 ROS-dashbord", section: "del3-dashbord" as const },
        { label: "3.2 Sløyfemodell", section: "del3-sloyfe" as const },
        { label: "3.3 Matriser", section: "del3-matriser" as const },
        { label: "3.4 Avhengigheter", section: "del3-avhengigheter" as const },
        { label: "3.5 Oppfølging", section: "del3-oppfolging" as const },
        { label: "3.6 Rapport & PDF", section: "del3-rapport" as const },
      ],
    },
  ];

  const audiences = [
    {
      icon: Landmark,
      badge: "Offentlig sektor",
      title: "Kommuner og fylkeskommuner",
      points: [
        "Oppfyller kravene i Sivilbeskyttelsesloven § 14 og beredskapsplikten",
        "Direkte oppslag mot alle 357 kommuner via SSB Klassifikasjon 582",
        "Forhåndsutfylt med DSBs 13 kritiske samfunnsfunksjoner og planstrategisyklus",
      ],
      ctaLabel: "Utforsk kommunal modus",
      onClick: () => goToSection("del1-profil"),
    },
    {
      icon: Building2,
      badge: "Privat & offentlig næring",
      title: "Virksomheter og kritisk infrastruktur",
      points: [
        "Automatisk oppslag på organisasjonsnummer i Brønnøysundregistrene",
        "Tilpassede terskelverdier for økonomiske tap, driftstans og omdømme",
        "Ideell for energi, industri, IKT, eiendom, helse, logistikk og rådgivning",
      ],
      ctaLabel: "Importer virksomhet",
      onClick: openImportOrg,
    },
    {
      icon: MapPin,
      badge: "Lokasjonsbasert ROS",
      title: "Bygg, anlegg og enkeltstående objekter",
      points: [
        "Søk på gateadresse eller Google Maps-koordinater i hele Norge",
        "Henter matrikkel, terrenghøyde (moh.) fra Kartverket og varsler fra NVE",
        "Skreddersydde objektscenarioer med konkrete fysiske og organisatoriske tiltak",
      ],
      ctaLabel: "Importer objekt",
      onClick: openImportObject,
    },
  ];

  const freePlanFeatures = [
    "Komplett horisontal arbeidsflyt (Del 1 → Del 2 → Del 3)",
    "Automatisk import fra SSB, Brreg, Kartverket, Geonorge og NVE",
    "Ubegrenset antall uønskede hendelser og digitale analyseskjemaer",
    "Interaktiv Sløyfemodell (Bow-tie) med fullskjerm presentasjonsmodus",
    "5×5 risikomatrise, Risiko vs. Styrbarhet og 13×13 kaskadesimulator",
    "Eksport til offentlig og skjermet PDF-rapport + JSON-sikkerhetskopi",
  ];

  return (
    <div className="space-y-10 pb-4">
      <ImportOrgModal open={importModalOpen} onClose={() => setImportModalOpen(false)} />
      <ImportObjectModal open={importObjectOpen} onClose={() => setImportObjectOpen(false)} />

      {/* 1. HERO: Reklame-hero med stor knapp for Gratis Konto */}
      <section className="relative overflow-visible rounded-[12px] border-2 border-ax-blue-border bg-ax-blue-soft px-5 pt-12 pb-10 shadow-xs sm:px-10 sm:py-14">
        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <div className="inline-flex flex-col items-center justify-center gap-0.5 rounded-2xl border border-ax-blue-border-strong bg-ax-surface px-5 py-2 text-center tracking-wide text-ax-blue-deep uppercase">
            <span className="text-xs font-extrabold sm:text-sm">En tjeneste fra Risikofag.no</span>
            <span className="text-[11px] font-bold text-ax-blue-deep/90">
              Basert på Sivilbeskyttelsesloven § 14 og metodeveileder fra DSB
            </span>
          </div>

          <h1 className="mt-5 text-3xl leading-[1.12] font-extrabold tracking-[-0.025em] text-ax-text sm:text-5xl">
            Helhetlig risiko- og sårbarhetsanalyse
          </h1>

          <p className="mx-auto mt-4 max-w-3xl text-base leading-relaxed font-medium text-balance text-ax-text/90 sm:text-xl">
            Gjennomfør, visualiser og følg opp ROS-analyser i tråd med etablert metodikk - tiltak
            for objekter i offentlig og privat sektor
          </p>

          {/* HUGE PRIMARY CTA: GRATIS KONTO */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3">
            {!user ? (
              <button
                type="button"
                onClick={() => openAccountModal("/del-1")}
                className="group inline-flex w-full max-w-xl items-center justify-center gap-3.5 rounded-[10px] bg-[#06893A] px-8 py-5 text-xl font-black tracking-tight text-white shadow-lg transition hover:scale-[1.01] hover:bg-[#056e2e] sm:px-12 sm:py-6 sm:text-2xl"
              >
                <UserPlus className="h-7 w-7 shrink-0" />
                <span>Opprett gratis konto</span>
                <ArrowRight className="h-6 w-6 shrink-0 transition-transform group-hover:translate-x-1" />
              </button>
            ) : (
              <div className="flex w-full max-w-xl flex-col items-center gap-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-ax-success-border bg-ax-success-bg px-4 py-1.5 text-xs font-extrabold text-ax-success-text">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    Gratis konto aktiv for {user.displayName || user.email}
                    {user.organization ? ` (${user.organization})` : ""}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSection("del1")}
                  className="group inline-flex w-full items-center justify-center gap-3 rounded-[10px] bg-ax-blue-btn px-8 py-5 text-xl font-black text-white shadow-lg transition hover:bg-ax-blue-btn-hover sm:text-2xl"
                >
                  <span>Gå til arbeidsområdet (Del 1)</span>
                  <ArrowRight className="h-6 w-6 shrink-0 transition-transform group-hover:translate-x-1" />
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
              className="group mx-auto mt-6 flex w-full max-w-2xl cursor-pointer items-center justify-between gap-3 rounded-[8px] border-2 border-ax-blue-border-strong border-l-4 border-l-ax-blue bg-ax-surface px-4 py-3 text-left shadow-xs transition hover:border-ax-blue hover:bg-ax-surface-hover"
            >
              <span className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-ax-blue" />
                <span className="text-xs sm:text-sm">
                  <span className="font-bold text-ax-text group-hover:text-ax-blue group-hover:underline">
                    Fortsett på lagret analyse i nettleseren:
                  </span>{" "}
                  <span className="text-ax-text-subtle">
                    {project.profile.organizationName || "Aktivt prosjekt"} (
                    <span className="font-mono tabular">{project.events.length}</span> hendelser ·{" "}
                    <span className="font-mono font-bold text-ax-blue tabular">
                      {progress.totalPercent}%
                    </span>
                    )
                  </span>
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-ax-blue transition-transform group-hover:translate-x-1" />
            </button>
          )}

          {/* Direct Action Trio: Importer virksomhet | Importer objekt | Start ny ROS-analyse */}
          <div className="mx-auto mt-7 grid max-w-3xl gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={openImportOrg}
              className="group flex items-center justify-between gap-2.5 rounded-[8px] border-2 border-ax-blue bg-ax-surface px-4 py-3.5 text-left shadow-2xs transition hover:bg-ax-surface-hover"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] bg-ax-blue-btn text-white">
                  <Globe className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-extrabold text-ax-blue group-hover:underline">
                    Importer virksomhet
                  </span>
                  <span className="block truncate text-[11px] text-ax-text-subtle">
                    SSB-kommune, URL, org.nr.
                  </span>
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-ax-blue" />
            </button>

            <button
              type="button"
              onClick={openImportObject}
              className="group flex items-center justify-between gap-2.5 rounded-[8px] border-2 border-ax-blue bg-ax-surface px-4 py-3.5 text-left shadow-2xs transition hover:bg-ax-surface-hover"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] bg-ax-blue-btn text-white">
                  <MapPin className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-extrabold text-ax-blue group-hover:underline">
                    Importer objekt
                  </span>
                  <span className="block truncate text-[11px] text-ax-text-subtle">
                    Gateadresse / koordinater
                  </span>
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-ax-blue" />
            </button>

            <button
              type="button"
              onClick={handleStartBlank}
              className="group flex items-center justify-between gap-2.5 rounded-[8px] border-2 border-ax-border-strong bg-ax-surface px-4 py-3.5 text-left shadow-2xs transition hover:border-ax-blue hover:bg-ax-surface-hover"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] bg-ax-subtle text-ax-blue">
                  <Play className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-extrabold text-ax-text group-hover:text-ax-blue group-hover:underline">
                    Start ny ROS-analyse
                  </span>
                  <span className="block truncate text-[11px] text-ax-text-subtle">
                    {user ? "Gå direkte til Del 1" : "Krever gratis konto"}
                  </span>
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-ax-blue" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. VERDIFORSLAG: 4 grunner til å bruke Helhetlig ROS */}
      <section aria-labelledby="promo-pillars-heading" className="space-y-4">
        <div className="max-w-2xl">
          <div className="text-xs font-extrabold tracking-wide text-ax-blue uppercase">
            Fra datainnsamling til ferdig beslutningsgrunnlag
          </div>
          <h2
            id="promo-pillars-heading"
            className="mt-1 text-2xl font-extrabold tracking-tight text-ax-text sm:text-3xl"
          >
            Alt du trenger for en etterprøvbar ROS-analyse på ett sted
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {valuePillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.title}
                className="flex flex-col justify-between rounded-[10px] border-2 border-ax-border-strong bg-ax-surface p-5 shadow-2xs"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-ax-blue-soft text-ax-blue">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-[11px] font-extrabold tracking-wide text-ax-blue uppercase">
                      {pillar.eyebrow}
                    </span>
                  </div>
                  <h3 className="mt-3.5 text-base font-extrabold text-ax-text">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-ax-text-subtle">
                    {pillar.text}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. HORISONTAL 3-FASE PROSESS + VISUELL PRODUKTFORHÅNDSVISNING */}
      <section
        aria-labelledby="promo-process-heading"
        className="rounded-[12px] border-2 border-ax-border-strong bg-ax-surface p-6 shadow-2xs sm:p-8"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-ax-border pb-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="text-xs font-extrabold tracking-wide text-ax-blue uppercase">
              Horisontal steg-for-steg arbeidsflyt
            </div>
            <h2
              id="promo-process-heading"
              className="mt-1 text-2xl font-extrabold tracking-tight text-ax-text sm:text-3xl"
            >
              Tre tydelige faser – hver på sine egne sider
            </h2>
            <p className="mt-1.5 text-sm text-ax-text-subtle">
              Arbeidsmøtet jobber strukturert fra venstre mot høyre uten lange, uoversiktlige
              skjemaer.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { label: "Sløyfemodell", icon: GitFork, section: "del3-sloyfe" as const },
              { label: "5×5 Risikomatrise", icon: Grid3X3, section: "del3-matriser" as const },
              {
                label: "13×13 Avhengigheter",
                icon: Network,
                section: "del3-avhengigheter" as const,
              },
              { label: "PDF-rapport", icon: FileText, section: "del3-rapport" as const },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.section}
                  type="button"
                  onClick={() => goToSection(item.section)}
                  className="inline-flex items-center gap-1.5 rounded-[6px] border border-ax-border-strong bg-ax-bg px-3 py-1.5 text-xs font-bold text-ax-text transition hover:border-ax-blue hover:bg-ax-blue-soft hover:text-ax-blue"
                >
                  <Icon className="h-3.5 w-3.5 text-ax-blue" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Horizontal 3-column Del 1 -> Del 2 -> Del 3 cards */}
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          {horizontalSteps.map((step, idx) => (
            <div
              key={step.num}
              className="flex flex-col justify-between rounded-[10px] border-2 border-ax-border bg-ax-bg p-5 transition hover:border-ax-blue"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ax-blue-btn font-mono text-sm font-extrabold text-white">
                      {step.num}
                    </span>
                    <span className="text-xs font-bold text-ax-blue">{step.subtitle}</span>
                  </span>
                  {idx < horizontalSteps.length - 1 && (
                    <ArrowRight className="hidden h-5 w-5 text-ax-blue/70 lg:inline" />
                  )}
                </div>

                <h3 className="mt-3 text-lg font-extrabold text-ax-text">{step.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-ax-text-subtle">
                  {step.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {step.subLinks.map((sub) => (
                    <button
                      key={sub.section}
                      type="button"
                      onClick={() => goToSection(sub.section)}
                      className="rounded-[5px] border border-ax-border-strong bg-ax-surface px-2.5 py-1 text-[11px] font-bold text-ax-text transition hover:border-ax-blue hover:bg-ax-blue-soft hover:text-ax-blue"
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => goToSection(step.section)}
                className="mt-5 inline-flex items-center gap-1.5 border-t border-ax-border pt-3 text-xs font-extrabold text-ax-blue hover:underline"
              >
                <span>Åpne Del {step.num}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Visual Showcase Strip: Bow-tie + 5x5 Matrix + Skjermet Rapport */}
        <div className="mt-6 grid gap-4 border-t border-ax-border pt-6 lg:grid-cols-12">
          {/* Bow-tie schematic */}
          <div className="rounded-[8px] border border-ax-border bg-ax-bg p-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-extrabold text-ax-blue uppercase">
                  Interaktiv visualisering · Steg 3.2 &amp; 3.6
                </div>
                <div className="text-sm font-extrabold text-ax-text">
                  Sløyfemodell (Bow-tie) med fullskjermmodus og årsak/konsekvens-bilder
                </div>
              </div>
              <button
                type="button"
                onClick={() => goToSection("del3-sloyfe")}
                className="text-xs font-bold text-ax-blue hover:underline"
              >
                Se sløyfemodell →
              </button>
            </div>

            <div className="mt-3 rounded-[6px] border border-ax-border bg-ax-surface p-3">
              <div className="mb-1 flex justify-between text-[10px] font-bold text-ax-text-subtle uppercase">
                <span>Medvirkende årsaker &amp; forebygging</span>
                <span>Uønsket hendelse</span>
                <span>Beredskap &amp; konsekvenser</span>
              </div>
              <svg
                viewBox="0 0 420 118"
                className="h-auto w-full"
                role="img"
                aria-label="Illustrasjon av Sløyfemodell i Helhetlig ROS"
              >
                <polygon points="10,12 202,59 10,106" fill="var(--ax-subtle)" opacity="0.9" />
                <polygon
                  points="410,12 218,59 410,106"
                  fill="var(--ax-blue-soft)"
                  opacity="0.95"
                />
                <path
                  d="M 105 26 C 150 26, 168 56, 190 58"
                  fill="none"
                  stroke="var(--ax-border-input)"
                  strokeWidth="1.4"
                />
                <path
                  d="M 105 59 L 190 59"
                  fill="none"
                  stroke="var(--ax-border-input)"
                  strokeWidth="1.4"
                />
                <path
                  d="M 105 92 C 150 92, 168 62, 190 60"
                  fill="none"
                  stroke="var(--ax-border-input)"
                  strokeWidth="1.4"
                />
                <path
                  d="M 230 58 C 252 56, 270 26, 315 26"
                  fill="none"
                  stroke="var(--ax-blue)"
                  strokeWidth="1.4"
                />
                <path
                  d="M 230 59 L 315 59"
                  fill="none"
                  stroke="var(--ax-blue)"
                  strokeWidth="1.4"
                />
                <path
                  d="M 230 60 C 252 62, 270 92, 315 92"
                  fill="none"
                  stroke="var(--ax-blue)"
                  strokeWidth="1.4"
                />

                <rect
                  x="8"
                  y="17"
                  width="96"
                  height="18"
                  rx="3"
                  fill="var(--ax-surface)"
                  stroke="var(--ax-border-input)"
                />
                <text x="14" y="29" fontSize="8" fill="var(--ax-text)" fontWeight="700">
                  Klimapåslag / nedbør
                </text>

                <rect
                  x="8"
                  y="50"
                  width="96"
                  height="18"
                  rx="3"
                  fill="var(--ax-surface)"
                  stroke="var(--ax-border-input)"
                />
                <text x="14" y="62" fontSize="8" fill="var(--ax-text)" fontWeight="700">
                  Sårbar infrastruktur
                </text>

                <rect
                  x="8"
                  y="83"
                  width="96"
                  height="18"
                  rx="3"
                  fill="var(--ax-surface)"
                  stroke="var(--ax-border-input)"
                />
                <text x="14" y="95" fontSize="8" fill="var(--ax-text)" fontWeight="700">
                  Digital avhengighet
                </text>

                <circle cx="210" cy="59" r="22" fill="#C30000" />
                <text
                  x="210"
                  y="57"
                  textAnchor="middle"
                  fontSize="7.5"
                  fill="#ffffff"
                  fontWeight="800"
                >
                  HENDELSE
                </text>
                <text
                  x="210"
                  y="66"
                  textAnchor="middle"
                  fontSize="6.5"
                  fill="#ffffff"
                  fontWeight="600"
                >
                  ROS
                </text>

                <rect
                  x="316"
                  y="17"
                  width="96"
                  height="18"
                  rx="3"
                  fill="var(--ax-surface)"
                  stroke="var(--ax-blue)"
                />
                <text x="322" y="29" fontSize="8" fill="var(--ax-text)" fontWeight="700">
                  Liv og helse (0–5)
                </text>

                <rect
                  x="316"
                  y="50"
                  width="96"
                  height="18"
                  rx="3"
                  fill="var(--ax-surface)"
                  stroke="var(--ax-blue)"
                />
                <text x="322" y="62" fontSize="8" fill="var(--ax-text)" fontWeight="700">
                  Samfunnsstabilitet
                </text>

                <rect
                  x="316"
                  y="83"
                  width="96"
                  height="18"
                  rx="3"
                  fill="var(--ax-surface)"
                  stroke="var(--ax-blue)"
                />
                <text x="322" y="95" fontSize="8" fill="var(--ax-text)" fontWeight="700">
                  Økonomi &amp; miljø
                </text>
              </svg>
            </div>
          </div>

          {/* Key numbers & security highlights */}
          <div className="flex flex-col justify-between gap-3 rounded-[8px] border border-ax-border bg-ax-bg p-4 lg:col-span-5">
            <div>
              <div className="text-[11px] font-extrabold text-ax-blue uppercase">
                Nøkkelegenskaper i tjenesten
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                <div className="rounded-[6px] border border-ax-border bg-ax-surface p-3">
                  <div className="font-mono text-xl font-black text-ax-blue tabular">357</div>
                  <div className="text-[11px] font-semibold text-ax-text-subtle">
                    Norske kommuner via SSB-API
                  </div>
                </div>
                <div className="rounded-[6px] border border-ax-border bg-ax-surface p-3">
                  <div className="font-mono text-xl font-black text-ax-blue tabular">17</div>
                  <div className="text-[11px] font-semibold text-ax-text-subtle">
                    DSB-hendelseskategorier innebygd
                  </div>
                </div>
                <div className="rounded-[6px] border border-ax-border bg-ax-surface p-3">
                  <div className="font-mono text-xl font-black text-ax-blue tabular">13×13</div>
                  <div className="text-[11px] font-semibold text-ax-text-subtle">
                    Klikkbar kaskade- og sårbarhetsmatrise
                  </div>
                </div>
                <div className="rounded-[6px] border border-ax-border bg-ax-surface p-3">
                  <div className="font-mono text-xl font-black text-ax-blue tabular">2-i-1</div>
                  <div className="text-[11px] font-semibold text-ax-text-subtle">
                    Offentlig &amp; skjermet PDF-rapport
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-[6px] border border-ax-border bg-ax-surface p-3 text-xs">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-ax-blue" />
              <span className="text-ax-text-subtle">
                <strong className="text-ax-text">Full kontroll på egne data:</strong> Analysen
                lagres trygt og kan når som helst eksporteres som JSON-sikkerhetskopi eller
                skjermet PDF.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. MÅLGRUPPER: Kommuner, Virksomheter og Objekter */}
      <section aria-labelledby="promo-audiences-heading" className="space-y-4">
        <div className="max-w-2xl">
          <div className="text-xs font-extrabold tracking-wide text-ax-blue uppercase">
            Bygget for norske forhold
          </div>
          <h2
            id="promo-audiences-heading"
            className="mt-1 text-2xl font-extrabold tracking-tight text-ax-text sm:text-3xl"
          >
            Én plattform for kommuner, virksomheter og kritiske objekter
          </h2>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {audiences.map((aud) => {
            const Icon = aud.icon;
            return (
              <div
                key={aud.title}
                className="flex flex-col justify-between rounded-[10px] border-2 border-ax-border-strong bg-ax-surface p-6 shadow-2xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-ax-blue-soft px-2.5 py-1 text-[11px] font-extrabold text-ax-blue-deep uppercase">
                      <Icon className="h-3.5 w-3.5 text-ax-blue" />
                      {aud.badge}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-extrabold text-ax-text">{aud.title}</h3>
                  <ul className="mt-3 space-y-2">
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
                  className="mt-5 inline-flex items-center justify-between rounded-[6px] border-2 border-ax-blue bg-ax-bg px-4 py-2.5 text-xs font-extrabold text-ax-blue transition hover:bg-ax-blue-soft"
                >
                  <span>{aud.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. BOTTOM CONVERSION BANNER: Stor Gratis Konto-seksjon */}
      <section className="rounded-[12px] border-2 border-ax-blue bg-ax-blue-soft p-6 shadow-sm sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-ax-surface px-2.5 py-1 text-[11px] font-extrabold tracking-wide text-[#06893A] uppercase">
              <BarChart3 className="h-3.5 w-3.5" />
              Gratis konto · Risikofag.no
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-ax-text sm:text-3xl">
              Klar til å effektivisere ROS-arbeidet? Opprett en gratis konto i dag.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ax-text/85">
              Få umiddelbar tilgang til hele verktøyet uten bindingstid eller betalingskort:
            </p>

            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {freePlanFeatures.map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2 text-xs font-bold text-ax-text"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#06893A]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col items-center justify-center rounded-[10px] border-2 border-ax-border-strong bg-ax-surface p-6 text-center shadow-xs lg:col-span-5">
            <div className="text-xs font-extrabold tracking-wide text-ax-text-subtle uppercase">
              Startpakke
            </div>
            <div className="mt-1 font-mono text-4xl font-black text-ax-text">0 kr</div>
            <div className="mt-0.5 text-xs font-semibold text-ax-text-subtle">
              Gratis konto for kommuner, virksomheter og rådgivere
            </div>

            {!user ? (
              <button
                type="button"
                onClick={() => openAccountModal("/del-1")}
                className="mt-5 inline-flex w-full items-center justify-center gap-2.5 rounded-[8px] bg-[#06893A] px-6 py-4 text-lg font-black text-white shadow-md transition hover:bg-[#056e2e]"
              >
                <UserPlus className="h-5 w-5 shrink-0" />
                <span>Opprett gratis konto</span>
                <ArrowRight className="h-5 w-5 shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveSection("del1")}
                className="mt-5 inline-flex w-full items-center justify-center gap-2.5 rounded-[8px] bg-ax-blue-btn px-6 py-4 text-lg font-black text-white shadow-md transition hover:bg-ax-blue-btn-hover"
              >
                <span>Åpne Del 1: Rammer</span>
                <ArrowRight className="h-5 w-5 shrink-0" />
              </button>
            )}

            <button
              type="button"
              onClick={openImportOrg}
              className="mt-3 text-xs font-bold text-ax-blue hover:underline"
            >
              Eller importer kommune / virksomhet direkte →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
