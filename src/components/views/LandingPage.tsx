"use client";

import React, { useState } from "react";
import { useRos } from "@/context/RosContext";
import { AuthControl } from "@/components/auth/AuthControl";
import { ImportObjectModal } from "@/components/import/ImportObjectModal";
import { ImportOrgModal } from "@/components/import/ImportOrgModal";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import {
  ArrowRight,
  ChevronRight,
  Globe,
  HardDrive,
  Info,
  Lock,
  MapPin,
  ShieldCheck,
} from "lucide-react";

export function LandingPage() {
  const { project, hydrated, progress, enterWorkspace, resetProject } = useRos();
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importObjectOpen, setImportObjectOpen] = useState(false);

  const hasSavedWork =
    hydrated &&
    (project.events.length > 0 || project.profile.organizationName.trim().length > 0);

  const handleStartNewAnalysis = () => {
    if (hasSavedWork) {
      const ok = window.confirm(
        `Vil du starte en ny, blank ROS-analyse? Nåværende lagrede analyse (${
          project.profile.organizationName || "Aktivt prosjekt"
        }) blir nullstilt. Klikk «Avbryt» og bruk boksen «Du har en lagret analyse i nettleseren» hvis du heller vil fortsette på den lagrede.`
      );
      if (!ok) return;
      resetProject();
    }
    enterWorkspace({ section: "del1-profil" });
  };

  const linkPanels = [
    {
      title: "Sette rammer for analysen (Del 1)",
      desc: "Velg kommune eller virksomhet, størrelsesprofil for terskelverdier, kritiske samfunnsfunksjoner og aktører.",
      onClick: () => enterWorkspace({ section: "del1-profil" }),
    },
    {
      title: "Velge og analysere uønskede hendelser (Del 2)",
      desc: "Bruk DSBs 17 kategorier og fyll ut det digitale analyseskjemaet med 100-årskalkulator og konsekvenser 0–5.",
      onClick: () => enterWorkspace({ section: "del2-hendelser" }),
    },
    {
      title: "Sløyfemodell og risikomatriser (Del 3)",
      desc: "Se årsaker, barrierer og konsekvenser i interaktiv bow-tie, 5×5 risikomatrise og Risiko vs. Styrbarhet.",
      onClick: () => enterWorkspace({ section: "del3-sloyfe" }),
    },
    {
      title: "Sårbarhet og 13×13 avhengigheter",
      desc: "Simuler kaskadeeffekter ved bortfall av energi, IKT/ekom, vann eller transport på tvers av funksjoner.",
      onClick: () => enterWorkspace({ section: "del3-avhengigheter" }),
    },
    {
      title: "Plan for oppfølging og tiltak",
      desc: "Samle forebyggende og beredskapsmessige tiltak i en redigerbar handlingsplan med ansvarlig, frist og status.",
      onClick: () => enterWorkspace({ section: "del3-oppfolging" }),
    },
    {
      title: "Offentlig eller skjermet PDF-rapport",
      desc: "Merk sensitive hendelser som «Unntatt offentlighet» og skriv ut enten offentlig eller fullstendig rapport.",
      onClick: () => enterWorkspace({ section: "del3-rapport" }),
    },
  ];

  const shortcuts = [
    {
      label: "Start i kommunal modus",
      onClick: () => enterWorkspace({ mode: "kommune", section: "del1-profil" }),
    },
    {
      label: "Start i virksomhetsmodus",
      onClick: () => enterWorkspace({ mode: "virksomhet", section: "del1-profil" }),
    },
    {
      label: "100-årskalkulator i analyseskjema",
      onClick: () => enterWorkspace({ section: "del2-skjema" }),
    },
    {
      label: "5×5 Risikomatrise",
      onClick: () => enterWorkspace({ section: "del3-matriser" }),
    },
    {
      label: "Åpne komplett arbeidsområde",
      onClick: () => enterWorkspace({ section: "oversikt" }),
    },
  ];

  return (
    <div className="min-h-screen bg-ax-bg text-ax-text">
      <ImportOrgModal open={importModalOpen} onClose={() => setImportModalOpen(false)} />
      <ImportObjectModal open={importObjectOpen} onClose={() => setImportObjectOpen(false)} />
      {/* 1. NAV.no Top Header with Brand Red Badge, Audience Tabs & Top-Right Dark Mode Toggle */}
      <header className="sticky top-0 z-40 border-b border-ax-border bg-ax-surface">
        <div className="mx-auto flex h-[80px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              title="Til forsiden"
              className="flex items-center gap-3.5 transition hover:opacity-90"
            >
              <span className="inline-flex h-14 items-center justify-center rounded-[6px] bg-[#C30000] px-2.5 text-[36px] leading-none font-black tracking-[-0.04em] text-white">
                ROS
              </span>
              <span className="flex flex-col">
                <span className="text-xl leading-tight font-extrabold tracking-tight text-ax-text sm:text-[22px]">
                  Helhetlig ROS
                </span>
                <span className="text-xs font-medium text-ax-text-subtle">
                  En tjeneste fra Risikofag.no
                </span>
              </span>
            </a>
          </div>

          <div className="flex items-center gap-2.5">
            <AuthControl />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="top">
        {/* 2. Calm Soft-Blue NAV Hero Banner */}
        <section className="border-b border-ax-blue-border bg-ax-blue-soft">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-2 text-xs font-semibold tracking-wide text-ax-blue-deep uppercase">
                Basert på Sivilbeskyttelsesloven § 14 og metodeveileder fra DSB
              </div>
              <h1 className="text-3xl leading-[1.15] font-bold tracking-[-0.02em] text-ax-text sm:text-[42px]">
                Helhetlig risiko- og sårbarhetsanalyse
              </h1>
              <p className="mt-4 text-base leading-relaxed text-ax-text/90 sm:text-lg">
                Gjennomfør, visualiser og følg opp ROS-analyser i tråd med etablert metodikk
                <br />
                - tiltak for objekter i offentlig og privat sektor
              </p>

              {/* Returning-user Clickable Aksel Info Alert */}
              {hasSavedWork && (
                <button
                  type="button"
                  onClick={() => enterWorkspace({ section: "oversikt" })}
                  className="group mx-auto mt-6 flex w-full max-w-xl cursor-pointer items-center justify-between gap-3 rounded-[6px] border-2 border-ax-blue-border-strong border-l-4 border-l-ax-blue bg-ax-surface px-4 py-3 text-left shadow-xs transition hover:border-ax-blue hover:bg-ax-surface-hover"
                >
                  <span className="flex items-start gap-2.5">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-ax-blue" />
                    <span className="text-xs sm:text-sm">
                      <span className="font-semibold text-ax-text group-hover:text-ax-blue group-hover:underline">
                        Du har en lagret analyse i nettleseren:
                      </span>{" "}
                      <span className="text-ax-text-subtle">
                        {project.profile.organizationName || "Aktivt prosjekt"} (
                        <span className="font-mono tabular">{project.events.length}</span>{" "}
                        hendelser ·{" "}
                        <span className="font-mono font-semibold text-ax-blue tabular">
                          {progress.totalPercent}%
                        </span>
                        )
                      </span>
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ax-blue transition-transform group-hover:translate-x-1" />
                </button>
              )}

              {/* Primary Centered CTA */}
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={handleStartNewAnalysis}
                  className="inline-flex w-full max-w-lg items-center justify-center gap-3 rounded-[8px] bg-ax-blue-btn px-10 py-5 text-xl font-extrabold text-white shadow-md transition hover:bg-ax-blue-btn-hover sm:text-2xl"
                >
                  Start ny ROS-analyse
                  <ArrowRight className="h-6 w-6" />
                </button>
              </div>

              {/* Centered Side-by-Side Buttons: Importer kommune | Importer objekt */}
              <div className="mx-auto mt-4 grid max-w-2xl gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setImportModalOpen(true)}
                  className="group flex items-center justify-between gap-3 rounded-[8px] border-2 border-ax-blue bg-ax-surface px-5 py-4 text-left shadow-sm transition hover:bg-ax-surface-hover"
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] bg-ax-blue-btn text-white">
                      <Globe className="h-6 w-6" />
                    </span>
                    <span>
                      <span className="block text-base font-extrabold text-ax-blue group-hover:underline">
                        Importer virksomhet
                      </span>
                      <span className="block text-xs font-medium text-ax-text-subtle">
                        Kommune eller virksomhet (URL eller org.nr.)
                      </span>
                    </span>
                  </span>
                  <ArrowRight className="h-5 w-5 shrink-0 text-ax-blue transition-transform group-hover:translate-x-1" />
                </button>

                <button
                  type="button"
                  onClick={() => setImportObjectOpen(true)}
                  className="group flex items-center justify-between gap-3 rounded-[8px] border-2 border-ax-blue bg-ax-surface px-5 py-4 text-left shadow-sm transition hover:bg-ax-surface-hover"
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] bg-ax-blue-btn text-white">
                      <MapPin className="h-6 w-6" />
                    </span>
                    <span>
                      <span className="block text-base font-extrabold text-ax-blue group-hover:underline">
                        Importer objekt
                      </span>
                      <span className="block text-xs font-medium text-ax-text-subtle">
                        Gateadresse eller Google Maps-koordinater
                      </span>
                    </span>
                  </span>
                  <ArrowRight className="h-5 w-5 shrink-0 text-ax-blue transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 3. «Hva vil du jobbe med?» — Authentic NAV LinkPanel Grid */}
        <section className="border-b border-ax-border bg-ax-surface py-12 sm:py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold tracking-[-0.015em] text-ax-text">
              Hva vil du jobbe med?
            </h2>
            <p className="mt-1.5 text-sm text-ax-text-subtle">
              Velg en oppgave for å gå rett inn i riktig del av arbeidsverktøyet.
            </p>

            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {linkPanels.map((panel) => (
                <button
                  key={panel.title}
                  type="button"
                  onClick={panel.onClick}
                  className="group flex items-center justify-between gap-4 rounded-[8px] border-2 border-ax-border-strong bg-ax-surface p-5.5 text-left shadow-xs transition hover:border-ax-blue hover:shadow-[0_3px_10px_rgba(0,103,197,0.16)] sm:p-6 dark:hover:shadow-[0_3px_12px_rgba(102,178,255,0.18)]"
                >
                  <div>
                    <h3 className="text-base font-bold text-ax-text group-hover:text-ax-blue group-hover:underline">
                      {panel.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-ax-text-subtle">
                      {panel.desc}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-ax-blue transition-transform group-hover:translate-x-1" />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 4. «Snarveier» — Subtle NAV Shortcut Section */}
        <section className="border-b border-ax-border bg-ax-subtle py-10">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl font-bold tracking-[-0.01em] text-ax-text">Snarveier</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {shortcuts.map((sc) => (
                <button
                  key={sc.label}
                  type="button"
                  onClick={sc.onClick}
                  className="group flex items-center justify-between rounded-[6px] border-2 border-ax-border bg-ax-surface px-5 py-3.5 text-left text-sm font-bold text-ax-blue shadow-xs transition hover:border-ax-blue hover:bg-ax-blue-soft"
                >
                  <span className="group-hover:underline">{sc.label}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 5. «Slik fungerer DSB-metodikken» + Aksel Preview Card */}
        <section className="border-b border-ax-border bg-ax-surface py-12 sm:py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h2 className="text-2xl font-bold tracking-[-0.015em] text-ax-text">
                  Slik fungerer DSB-metodikken i tjenesten
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ax-text-subtle">
                  Verktøyet leder deg gjennom alle krav i DSBs veileder fra 2022 uten å miste
                  oversikten mellom arbeidsmøter.
                </p>

                <div className="mt-6 space-y-5">
                  {[
                    {
                      num: "1",
                      title: "Del 1: Sette rammer",
                      text: "Velg kommunal modus eller virksomhetsmodus, sett størrelsesprofil (1 000 / 10 000 / 100 000 eller egendefinert) for automatiske konsekvensterskler, og dokumenter kunnskapskilder, 13 kritiske funksjoner og involverte aktører.",
                    },
                    {
                      num: "2",
                      title: "Del 2: Gjennomføre helhetlig ROS",
                      text: "Velg hendelser fra 17 DSB-kategorier (Vedlegg 5) og fyll ut det digitale analyseskjemaet med medvirkende faktorer, sårbarhetsmatrise, 100-årskalkulator (P₁₀₀ = 1 − (1 − p)¹⁰⁰), konsekvenser 0–5 og usikkerhet.",
                    },
                    {
                      num: "3",
                      title: "Del 3: Sammenstilling og oppfølging",
                      text: "Se alle hendelser samlet i Sløyfemodell, 5×5 risikomatrise, Risiko vs. Styrbarhet og 13×13 kaskadematrise. Følg opp tiltak i handlingsplanen og eksporter offentlig eller skjermet PDF.",
                    },
                  ].map((step) => (
                    <div key={step.num} className="flex items-start gap-3.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ax-blue-btn font-mono text-xs font-bold text-white">
                        {step.num}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-ax-text">{step.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-ax-text-subtle">
                          {step.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Aksel-styled Preview Panel */}
              <div className="lg:col-span-5">
                <div className="rounded-[8px] border border-ax-border bg-ax-bg p-5">
                  <div className="flex items-center justify-between border-b border-ax-border pb-3">
                    <div>
                      <div className="text-[11px] font-semibold text-ax-blue uppercase">
                        Eksempel · DSB Vedlegg 2
                      </div>
                      <div className="text-base font-bold text-ax-text">
                        3. Skred i boligområde
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-ax-danger-border bg-ax-danger-bg px-2 py-0.5 text-[11px] font-semibold text-ax-danger-text">
                      <span className="h-1.5 w-1.5 rounded-full bg-ax-danger-dot" />
                      Høy risiko
                    </span>
                  </div>

                  {/* Miniature Bow-tie Schematic in Aksel Palette */}
                  <div className="my-4 rounded-[4px] border border-ax-border bg-ax-surface p-3">
                    <div className="mb-1.5 flex justify-between text-[10px] font-semibold text-ax-text-subtle uppercase">
                      <span>Årsaker &amp; barrierer</span>
                      <span>Hendelse</span>
                      <span>Konsekvenser</span>
                    </div>
                    <svg
                      viewBox="0 0 400 130"
                      className="h-auto w-full"
                      role="img"
                      aria-label="Eksempel på sløyfemodell for Skred i boligområde"
                    >
                      <polygon
                        points="8,14 194,63 8,116"
                        fill="var(--ax-subtle)"
                        opacity="0.85"
                      />
                      <polygon
                        points="392,14 206,63 392,116"
                        fill="var(--ax-blue-soft)"
                        opacity="0.9"
                      />
                      <path
                        d="M 88 28 C 135 28, 155 60, 178 63"
                        fill="none"
                        stroke="var(--ax-border-input)"
                        strokeWidth="1.2"
                      />
                      <path
                        d="M 88 65 C 135 65, 155 65, 178 65"
                        fill="none"
                        stroke="var(--ax-border-input)"
                        strokeWidth="1.2"
                      />
                      <path
                        d="M 88 102 C 135 102, 155 70, 178 67"
                        fill="none"
                        stroke="var(--ax-border-input)"
                        strokeWidth="1.2"
                      />
                      <path
                        d="M 222 63 C 245 60, 265 28, 312 28"
                        fill="none"
                        stroke="var(--ax-blue)"
                        strokeWidth="1.2"
                      />
                      <path
                        d="M 222 65 C 245 65, 265 65, 312 65"
                        fill="none"
                        stroke="var(--ax-blue)"
                        strokeWidth="1.2"
                      />
                      <path
                        d="M 222 67 C 245 70, 265 102, 312 102"
                        fill="none"
                        stroke="var(--ax-blue)"
                        strokeWidth="1.2"
                      />

                      <rect
                        x="8"
                        y="19"
                        width="80"
                        height="18"
                        rx="3"
                        fill="var(--ax-surface)"
                        stroke="var(--ax-border-input)"
                      />
                      <text x="14" y="31" fontSize="8" fill="var(--ax-text)" fontWeight="600">
                        Kvikkleire
                      </text>
                      <rect
                        x="8"
                        y="56"
                        width="80"
                        height="18"
                        rx="3"
                        fill="var(--ax-surface)"
                        stroke="var(--ax-border-input)"
                      />
                      <text x="14" y="68" fontSize="8" fill="var(--ax-text)" fontWeight="600">
                        Kraftig nedbør
                      </text>
                      <rect
                        x="8"
                        y="93"
                        width="80"
                        height="18"
                        rx="3"
                        fill="var(--ax-surface)"
                        stroke="var(--ax-border-input)"
                      />
                      <text x="14" y="105" fontSize="8" fill="var(--ax-text)" fontWeight="600">
                        Erosjon / graving
                      </text>

                      <rect
                        x="132"
                        y="32"
                        width="9"
                        height="66"
                        rx="2"
                        fill="var(--ax-navy-fill)"
                      />
                      <rect
                        x="146"
                        y="38"
                        width="9"
                        height="54"
                        rx="2"
                        fill="var(--ax-navy-fill)"
                      />
                      <rect
                        x="245"
                        y="38"
                        width="9"
                        height="54"
                        rx="2"
                        fill="var(--ax-blue-btn)"
                      />
                      <rect
                        x="259"
                        y="32"
                        width="9"
                        height="66"
                        rx="2"
                        fill="var(--ax-blue-btn)"
                      />

                      <circle
                        cx="200"
                        cy="65"
                        r="30"
                        fill="none"
                        stroke="var(--ax-red)"
                        strokeWidth="1.5"
                        strokeDasharray="3 2"
                      />
                      <circle cx="200" cy="65" r="26" fill="var(--ax-ink-surface)" />
                      <text
                        x="200"
                        y="62"
                        textAnchor="middle"
                        fontSize="7.5"
                        fill="#99C3FF"
                        fontWeight="700"
                      >
                        HENDELSE #3
                      </text>
                      <text
                        x="200"
                        y="73"
                        textAnchor="middle"
                        fontSize="7.5"
                        fill="#FFFFFF"
                        fontWeight="600"
                      >
                        Kvikkleireskred
                      </text>

                      <rect
                        x="312"
                        y="19"
                        width="80"
                        height="18"
                        rx="3"
                        fill="var(--ax-surface)"
                        stroke="var(--ax-border-input)"
                      />
                      <text x="318" y="31" fontSize="8" fill="var(--ax-text)" fontWeight="600">
                        Liv og helse (5/5)
                      </text>
                      <rect
                        x="312"
                        y="56"
                        width="80"
                        height="18"
                        rx="3"
                        fill="var(--ax-surface)"
                        stroke="var(--ax-border-input)"
                      />
                      <text x="318" y="68" fontSize="8" fill="var(--ax-text)" fontWeight="600">
                        Dagligliv (5/5)
                      </text>
                      <rect
                        x="312"
                        y="93"
                        width="80"
                        height="18"
                        rx="3"
                        fill="var(--ax-surface)"
                        stroke="var(--ax-border-input)"
                      />
                      <text x="318" y="105" fontSize="8" fill="var(--ax-text)" fontWeight="600">
                        Økonomi (3/5)
                      </text>
                    </svg>
                  </div>

                  <div className="divide-y divide-ax-subtle rounded-[4px] border border-ax-border bg-ax-surface text-xs">
                    <div className="flex items-center justify-between px-3 py-2">
                      <span className="text-ax-text-subtle">Sannsynlighet (100 år)</span>
                      <span className="font-mono font-semibold text-ax-text tabular">
                        B · Lav (20 % / 100 år)
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-3 py-2">
                      <span className="text-ax-text-subtle">Samlet konsekvens</span>
                      <span className="font-mono font-semibold text-ax-danger-text tabular">
                        5 · Svært høy
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-3 py-2">
                      <span className="text-ax-text-subtle">Usikkerhet</span>
                      <span className="font-mono font-semibold text-ax-warn-text tabular">
                        Høy (ringmarkert)
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. «Trygg bruk og lokal lagring» */}
        <section className="bg-ax-bg py-10">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-lg font-bold text-ax-text">Trygg bruk og personvern</h2>
            <div className="mt-4 grid gap-6 md:grid-cols-3">
              <div className="flex items-start gap-3 rounded-[8px] border border-ax-border bg-ax-surface p-4">
                <HardDrive className="mt-0.5 h-5 w-5 shrink-0 text-ax-blue" />
                <div>
                  <h3 className="text-sm font-bold text-ax-text">Lagres lokalt</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ax-text-subtle">
                    Alle vurderinger lagres automatisk i din egen nettleser (
                    <code className="font-mono text-[11px]">localStorage</code>). Ingen data sendes
                    til eksterne servere.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-[8px] border border-ax-border bg-ax-surface p-4">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-ax-blue" />
                <div>
                  <h3 className="text-sm font-bold text-ax-text">JSON-eksport og import</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ax-text-subtle">
                    Last ned hele analysen som en JSON-fil for arkivering eller deling mellom
                    deltakere i arbeidsmøter.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-[8px] border border-ax-border bg-ax-surface p-4">
                <Lock className="mt-0.5 h-5 w-5 shrink-0 text-ax-blue" />
                <div>
                  <h3 className="text-sm font-bold text-ax-text">Unntatt offentlighet</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ax-text-subtle">
                    Skjerm sensitive hendelser i tråd med DSBs veileder (s. 28) og generer både
                    offentlig og skjermet rapport.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 7. Clean NAV-style Footer */}
      <footer className="border-t border-ax-border bg-ax-surface py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-ax-text-subtle sm:px-6 lg:px-8">
          <div>
            Helhetlig ROS-analyse · Bygget på DSBs veileder til helhetlig risiko- og
            sårbarhetsanalyse (revidert 2022)
          </div>
          <div className="flex flex-wrap items-center gap-5 font-semibold text-ax-blue">
            <a href="#top" className="hover:underline">
              Til toppen
            </a>
            <button
              type="button"
              onClick={handleStartNewAnalysis}
              className="hover:underline"
            >
              Start ny analyse
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
