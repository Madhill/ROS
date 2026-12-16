"use client";

import React, { useState } from "react";
import { useRos } from "@/context/RosContext";
import { ImportObjectModal } from "@/components/import/ImportObjectModal";
import { ImportOrgModal } from "@/components/import/ImportOrgModal";
import { LatestNewsPanel } from "@/components/news/LatestNewsPanel";
import { Card, LevelBadge } from "@/components/ui/Badges";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  FileText,
  GitFork,
  Globe,
  Grid3X3,
  MapPin,
  Network,
} from "lucide-react";

export function OverviewView() {
  const {
    project,
    setActiveSection,
    openEventForm,
    progress,
    terms,
  } = useRos();
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importObjectOpen, setImportObjectOpen] = useState(false);

  const highRiskEvents = project.events.filter((e) => e.risk.level === "Høy");
  const mediumRiskEvents = project.events.filter((e) => e.risk.level === "Middels");
  const lowRiskEvents = project.events.filter((e) => e.risk.level === "Lav");
  const highUncertaintyEvents = project.events.filter((e) => e.uncertainty.level === "Høy");
  const totalEvents = project.events.length;

  const phases = [
    {
      num: "1",
      title: "Del 1: Sette rammer",
      percent: progress.del1Percent,
      summary: `Avklar modus, størrelsesprofil og terskelverdier, utarbeid ${terms.descriptionTitle.toLowerCase()}, bekreft kritiske funksjoner og registrer aktører.`,
      cta: { label: "Gå til 1.1 Profil", section: "del1-profil" as const },
      links: [
        { label: "1.1 Profil", section: "del1-profil" as const },
        { label: `1.2 ${terms.descriptionTitle}`, section: "del1-beskrivelse" as const },
        {
          label: `1.3 Funksjoner (${project.criticalFunctions.filter((f) => f.active).length})`,
          section: "del1-funksjoner" as const,
        },
        { label: `1.4 Aktører (${project.actors.length})`, section: "del1-aktorer" as const },
      ],
    },
    {
      num: "2",
      title: "Del 2: Gjennomføre helhetlig ROS",
      percent: progress.del2Percent,
      summary:
        "Velg uønskede hendelser fra DSBs 17 kategorier og fyll ut det digitale analyseskjemaet med sårbarhet, 100-årssannsynlighet, konsekvens (0–5) og usikkerhet.",
      cta: { label: "Gå til 2.1 Hendelser", section: "del2-hendelser" as const },
      links: [
        { label: `2.1 Hendelsesutvalg (${totalEvents})`, section: "del2-hendelser" as const },
        {
          label: `2.2 Analyseskjema (${progress.completedEvents}/${progress.totalEvents} fullført)`,
          section: "del2-skjema" as const,
        },
      ],
    },
    {
      num: "3",
      title: "Del 3: Sammenstilling og oppfølging",
      percent: progress.del3Percent,
      summary:
        "Analyser sammenstilt risiko i bow-tie, 5×5 risikomatrise og 13×13 avhengighetsmatrise, følg opp tiltak og eksporter offentlig eller skjermet PDF-rapport.",
      cta: { label: "Åpne samlet dashbord", section: "del3-dashbord" as const },
      links: [
        { label: "3.1 Dashbord", section: "del3-dashbord" as const },
        { label: "3.2 Sløyfemodell", section: "del3-sloyfe" as const },
        { label: "3.3 Matriser", section: "del3-matriser" as const },
        {
          label: `3.5 Oppfølging (${project.actionPlan.length})`,
          section: "del3-oppfolging" as const,
        },
      ],
    },
  ];

  return (
    <div className="space-y-7">
      <ImportOrgModal open={importModalOpen} onClose={() => setImportModalOpen(false)} />
      <ImportObjectModal open={importObjectOpen} onClose={() => setImportObjectOpen(false)} />
      {/* Calm Soft-Blue Aksel Header Panel */}
      <header className="rounded-[8px] border border-ax-blue-border bg-ax-blue-soft p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-ax-blue-deep">
          <span className="uppercase">
            Basert på Sivilbeskyttelsesloven § 14 og metodeveileder fra DSB
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-ax-surface px-2.5 py-0.5 text-ax-blue">
            <span className="h-2 w-2 rounded-full bg-ax-blue-btn" />
            {project.profile.mode === "kommune" ? "Kommunal modus" : "Virksomhetsmodus"}
            {project.profile.organizationName ? ` · ${project.profile.organizationName}` : ""}
          </span>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h1 className="text-2xl leading-tight font-bold tracking-[-0.02em] text-ax-text sm:text-[34px]">
              Arbeidsområde: Helhetlig ROS
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ax-text/85 sm:text-base">
              Følg de tre fasene nedenfor for å sette rammer, analysere uønskede hendelser og
              sammenstille tiltak i en utskriftsklar rapport.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveSection("del1-profil")}
              className="inline-flex items-center gap-2 rounded-[6px] bg-ax-blue-btn px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-ax-blue-btn-hover"
            >
              Start Del 1: Sette rammer
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setImportModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-[6px] border-2 border-ax-blue bg-ax-surface px-5 py-2.5 text-sm font-bold text-ax-blue shadow-xs transition hover:bg-ax-blue-soft"
            >
              <Globe className="h-4 w-4" />
              Importer virksomhet (URL / org.nr.)
            </button>
            <button
              type="button"
              onClick={() => setImportObjectOpen(true)}
              className="inline-flex items-center gap-2 rounded-[6px] border-2 border-ax-blue bg-ax-surface px-5 py-2.5 text-sm font-bold text-ax-blue shadow-xs transition hover:bg-ax-blue-soft"
            >
              <MapPin className="h-4 w-4" />
              Importer objekt
            </button>
          </div>
        </div>
      </header>

      {/* Real Researched Data Banner (shown after URL import) */}
      {project.researchMetadata && (
        <section className="rounded-[8px] border-2 border-ax-success-border bg-ax-surface p-5 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ax-border pb-3">
            <div>
              <div className="text-[11px] font-bold tracking-wide text-ax-success-text uppercase">
                Hentet grunnlagsdata · {project.researchMetadata.domain}
              </div>
              <h2 className="text-base font-bold text-ax-text">
                {project.profile.organizationName}
              </h2>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {project.researchMetadata.sourcesUsed.map((src) => (
                  <span
                    key={src}
                    className="rounded-[4px] border border-ax-success-border bg-ax-success-bg px-2 py-0.5 text-[11px] font-bold text-ax-success-text"
                  >
                    {src}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {project.researchMetadata.googleMapsUrl && (
                <a
                  href={project.researchMetadata.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-ax-blue bg-ax-surface px-3.5 py-2 text-xs font-bold text-ax-blue hover:bg-ax-blue-soft"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Åpne i Google Maps
                </a>
              )}
              <button
                type="button"
                onClick={() =>
                  project.researchMetadata?.importKind === "object"
                    ? setImportObjectOpen(true)
                    : setImportModalOpen(true)
                }
                className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-3.5 py-2 text-xs font-bold text-ax-text hover:border-ax-blue hover:bg-ax-blue-soft hover:text-ax-blue"
              >
                {project.researchMetadata.importKind === "object" ? (
                  <MapPin className="h-3.5 w-3.5" />
                ) : (
                  <Globe className="h-3.5 w-3.5" />
                )}
                Oppdater / ny import
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {project.researchMetadata.streetAddress && (
              <div className="rounded-[4px] border border-ax-border bg-ax-bg px-3 py-2">
                <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                  Adresse
                </div>
                <div
                  className="truncate text-xs font-bold text-ax-text"
                  title={project.researchMetadata.streetAddress}
                >
                  {project.researchMetadata.streetAddress}
                </div>
              </div>
            )}
            {project.researchMetadata.cadastralId && (
              <div className="rounded-[4px] border border-ax-border bg-ax-bg px-3 py-2">
                <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                  Matrikkel
                </div>
                <div className="font-mono text-xs font-bold text-ax-text tabular">
                  {project.researchMetadata.cadastralId}
                </div>
              </div>
            )}
            {project.researchMetadata.elevationMeters !== undefined && (
              <div className="rounded-[4px] border border-ax-border bg-ax-bg px-3 py-2">
                <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                  Høyde (DTM1)
                </div>
                <div className="font-mono text-sm font-bold text-ax-text tabular">
                  {project.researchMetadata.elevationMeters.toLocaleString("nb-NO")} moh.
                </div>
              </div>
            )}
            {project.researchMetadata.latitude !== undefined &&
              project.researchMetadata.longitude !== undefined && (
                <div className="rounded-[4px] border border-ax-border bg-ax-bg px-3 py-2">
                  <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                    Koordinater
                  </div>
                  <div className="font-mono text-xs font-bold text-ax-text tabular">
                    {project.researchMetadata.latitude.toFixed(5)},{" "}
                    {project.researchMetadata.longitude.toFixed(5)}
                  </div>
                </div>
              )}
            {project.researchMetadata.population && (
              <div className="rounded-[4px] border border-ax-border bg-ax-bg px-3 py-2">
                <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                  Innbyggere ({project.researchMetadata.populationYear ?? "SSB"})
                </div>
                <div className="font-mono text-sm font-bold text-ax-text tabular">
                  {project.researchMetadata.population.toLocaleString("nb-NO")}
                </div>
              </div>
            )}
            {project.researchMetadata.areaKm2 && (
              <div className="rounded-[4px] border border-ax-border bg-ax-bg px-3 py-2">
                <div className="text-[10px] font-bold text-ax-text-subtle uppercase">Areal</div>
                <div className="font-mono text-sm font-bold text-ax-text tabular">
                  {project.researchMetadata.areaKm2.toLocaleString("nb-NO")} km²
                </div>
              </div>
            )}
            {project.researchMetadata.employees && (
              <div className="rounded-[4px] border border-ax-border bg-ax-bg px-3 py-2">
                <div className="text-[10px] font-bold text-ax-text-subtle uppercase">Ansatte</div>
                <div className="font-mono text-sm font-bold text-ax-text tabular">
                  {project.researchMetadata.employees.toLocaleString("nb-NO")}
                </div>
              </div>
            )}
            {project.researchMetadata.orgNumber && (
              <div className="rounded-[4px] border border-ax-border bg-ax-bg px-3 py-2">
                <div className="text-[10px] font-bold text-ax-text-subtle uppercase">Org.nr.</div>
                <div className="font-mono text-sm font-bold text-ax-text tabular">
                  {project.researchMetadata.orgNumber}
                </div>
              </div>
            )}
            {project.researchMetadata.countyName && (
              <div className="rounded-[4px] border border-ax-border bg-ax-bg px-3 py-2">
                <div className="text-[10px] font-bold text-ax-text-subtle uppercase">Fylke</div>
                <div className="truncate text-sm font-bold text-ax-text">
                  {project.researchMetadata.countyName}
                </div>
              </div>
            )}
            {project.researchMetadata.industry ? (
              <div className="rounded-[4px] border border-ax-border bg-ax-bg px-3 py-2">
                <div className="text-[10px] font-bold text-ax-text-subtle uppercase">Bransje</div>
                <div
                  className="truncate text-xs font-bold text-ax-text"
                  title={project.researchMetadata.industry}
                >
                  {project.researchMetadata.industry}
                </div>
              </div>
            ) : project.researchMetadata.neighborMunicipalities &&
              project.researchMetadata.neighborMunicipalities.length > 0 ? (
              <div className="rounded-[4px] border border-ax-border bg-ax-bg px-3 py-2">
                <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                  Nabokommuner
                </div>
                <div
                  className="truncate text-xs font-bold text-ax-text"
                  title={project.researchMetadata.neighborMunicipalities.join(", ")}
                >
                  {project.researchMetadata.neighborMunicipalities.join(", ")}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      )}

      {/* 12-Column Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left 7 Cols: 3-Phase Aksel LinkPanel Cards */}
        <div className="space-y-3.5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-ax-text">Arbeidsflyt i tre faser</h2>
            <span className="font-mono text-xs font-bold text-ax-blue tabular">
              Total fremdrift {progress.totalPercent}%
            </span>
          </div>

          {phases.map((phase) => (
            <section
              key={phase.num}
              className="rounded-[8px] border border-ax-border-strong bg-ax-surface p-5 transition hover:border-ax-blue"
            >
              <div className="flex items-start gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ax-blue-btn font-mono text-sm font-bold text-white">
                  {phase.num}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-ax-text">{phase.title}</h3>
                    <span className="font-mono text-xs font-bold text-ax-blue tabular">
                      {phase.percent}%
                    </span>
                  </div>

                  {/* Aksel progress bar */}
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ax-subtle">
                    <div
                      className="h-full rounded-full bg-ax-blue-btn transition-all duration-300"
                      style={{ width: `${phase.percent}%` }}
                    />
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-ax-text-subtle">
                    {phase.summary}
                  </p>

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-ax-subtle pt-3">
                    <div className="flex flex-wrap gap-2">
                      {phase.links.map((lnk) => (
                        <button
                          key={lnk.section}
                          type="button"
                          onClick={() => setActiveSection(lnk.section)}
                          className="rounded-[6px] border border-ax-border-strong bg-ax-bg px-3 py-1.5 text-xs font-bold text-ax-text transition hover:border-ax-blue hover:bg-ax-blue-soft hover:text-ax-blue"
                        >
                          {lnk.label}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSection(phase.cta.section)}
                      className="inline-flex items-center gap-1 text-sm font-bold text-ax-blue hover:underline"
                    >
                      {phase.cta.label}
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>

        {/* Right 5 Cols: Live Risk Pulse & Direct Visualization LinkPanels */}
        <div className="space-y-4 lg:col-span-5">
          {totalEvents > 0 ? (
            <>
              <Card
                eyebrow="Sanntidsoversikt"
                title="Risikopuls i nåværende analyse"
                description={project.profile.organizationName || "Aktivt prosjekt"}
                headerRight={
                  <button
                    type="button"
                    onClick={() => setActiveSection("del3-dashbord")}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-ax-blue hover:underline"
                  >
                    Dashbord <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                }
              >
                {/* 4 Tabular Metrics */}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
                  <div className="rounded-[4px] border border-ax-border bg-ax-bg p-3">
                    <div className="text-[11px] font-medium text-ax-text-subtle">Hendelser</div>
                    <div className="mt-0.5 font-mono text-xl font-bold text-ax-text tabular">
                      {totalEvents}
                    </div>
                  </div>
                  <div className="rounded-[4px] border border-ax-danger-border bg-ax-danger-bg p-3">
                    <div className="text-[11px] font-medium text-ax-danger-text">Høy risiko</div>
                    <div className="mt-0.5 font-mono text-xl font-bold text-ax-danger-text tabular">
                      {highRiskEvents.length}
                    </div>
                  </div>
                  <div className="rounded-[4px] border border-ax-warn-border bg-ax-warn-bg p-3">
                    <div className="text-[11px] font-medium text-ax-warn-text">
                      Høy usikkerhet
                    </div>
                    <div className="mt-0.5 font-mono text-xl font-bold text-ax-warn-text tabular">
                      {highUncertaintyEvents.length}
                    </div>
                  </div>
                  <div className="rounded-[4px] border border-ax-success-border bg-ax-success-bg p-3">
                    <div className="text-[11px] font-medium text-ax-success-text">
                      Oppfølgingstiltak
                    </div>
                    <div className="mt-0.5 font-mono text-xl font-bold text-ax-success-text tabular">
                      {project.actionPlan.length}
                    </div>
                  </div>
                </div>

                {/* Proportional Risk Distribution Bar */}
                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-ax-text-subtle">
                    <span>Risikofordeling</span>
                    <span className="font-mono tabular">
                      {highRiskEvents.length} Høy · {mediumRiskEvents.length} Middels ·{" "}
                      {lowRiskEvents.length} Lav
                    </span>
                  </div>
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-ax-subtle">
                    {highRiskEvents.length > 0 && (
                      <div
                        className="bg-ax-danger-dot"
                        style={{ width: `${(highRiskEvents.length / totalEvents) * 100}%` }}
                      />
                    )}
                    {mediumRiskEvents.length > 0 && (
                      <div
                        className="bg-ax-warn-dot"
                        style={{ width: `${(mediumRiskEvents.length / totalEvents) * 100}%` }}
                      />
                    )}
                    {lowRiskEvents.length > 0 && (
                      <div
                        className="bg-ax-success-dot"
                        style={{ width: `${(lowRiskEvents.length / totalEvents) * 100}%` }}
                      />
                    )}
                  </div>
                </div>

                {/* Event list */}
                <div className="mt-4 divide-y divide-ax-subtle rounded-[4px] border border-ax-border">
                  {project.events.map((evt) => (
                    <button
                      key={evt.id}
                      type="button"
                      onClick={() => openEventForm(evt.id)}
                      className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition hover:bg-ax-blue-soft/60"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-ax-text">
                          <span className="mr-1.5 font-mono text-ax-text-subtle">
                            {evt.number}.
                          </span>
                          {evt.name}
                        </div>
                        <div className="truncate text-[11px] text-ax-text-subtle">
                          {evt.category}
                        </div>
                      </div>
                      <LevelBadge level={evt.risk.level} size="xs" />
                    </button>
                  ))}
                </div>
              </Card>

              {/* 2x2 Aksel LinkPanel Shortcuts */}
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  {
                    id: "del3-sloyfe" as const,
                    label: "Sløyfemodell",
                    sub: "Bow-tie per hendelse",
                    icon: GitFork,
                  },
                  {
                    id: "del3-matriser" as const,
                    label: "5×5 Risikomatrise",
                    sub: "& Styrbarhet",
                    icon: Grid3X3,
                  },
                  {
                    id: "del3-avhengigheter" as const,
                    label: "13×13 Avhengighet",
                    sub: "Kaskadesimulator",
                    icon: Network,
                  },
                  {
                    id: "del3-rapport" as const,
                    label: "PDF-rapport",
                    sub: "Offentlig / skjermet",
                    icon: FileText,
                  },
                ].map((tile) => {
                  const Icon = tile.icon;
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => setActiveSection(tile.id)}
                      className="group flex flex-col justify-between rounded-[8px] border-2 border-ax-border-strong bg-ax-surface p-4 text-left shadow-xs transition hover:border-ax-blue hover:shadow-[0_2px_6px_rgba(0,103,197,0.12)] dark:hover:shadow-[0_2px_8px_rgba(102,178,255,0.16)]"
                    >
                      <div className="flex items-center justify-between">
                        <Icon className="h-4 w-4 text-ax-blue" />
                        <ChevronRight className="h-4 w-4 text-ax-blue transition-transform group-hover:translate-x-0.5" />
                      </div>
                      <div className="mt-2.5">
                        <div className="text-xs font-bold text-ax-text group-hover:text-ax-blue group-hover:underline">
                          {tile.label}
                        </div>
                        <div className="text-[11px] text-ax-text-subtle">{tile.sub}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <Card
              eyebrow="Kom i gang"
              title="Velg arbeidsmåte"
              description="Ingen uønskede hendelser er registrert i arbeidsområdet ennå."
            >
              <div className="space-y-3">
                <div className="rounded-[4px] border border-ax-border bg-ax-bg p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-ax-text">
                    <ClipboardCheck className="h-4 w-4 text-ax-text-subtle" />
                    Bygg analysen fra bunnen av
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-ax-text-subtle">
                    Start med å sette profil, størrelse og terskelverdier i Del 1. Alt lagres
                    fortløpende i nettleseren med mulighet for JSON-eksport.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveSection("del1-profil")}
                    className="mt-3 inline-flex items-center gap-2 rounded-[6px] border-2 border-ax-blue bg-ax-surface px-4 py-2 text-sm font-bold text-ax-blue hover:bg-ax-blue-soft"
                  >
                    Gå til 1.1 Profil og omfang
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between border-t border-ax-subtle pt-3 text-[11px] text-ax-text-subtle">
                  <span className="inline-flex items-center gap-1.5">
                    <BarChart3 className="h-3.5 w-3.5 text-ax-blue" />
                    Tips: Trykk{" "}
                    <kbd className="rounded border border-ax-border bg-ax-subtle px-1 font-mono text-[10px]">
                      Ctrl+K
                    </kbd>{" "}
                    for hurtigsøk
                  </span>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Latest News related to active Kommune / Virksomhet / Objekt */}
      <LatestNewsPanel />
    </div>
  );
}
