"use client";

import React from "react";
import Link from "next/link";
import { useRos } from "@/context/RosContext";
import { FORM_STEPS, getFormStepPath, SECTION_PATHS } from "@/lib/navigation";
import { Card, LevelBadge } from "@/components/ui/Badges";
import { BoxIllustrationKind, BoxIllustrationSvg } from "@/components/ui/BoxIllustrationSvg";
import { SecurityLawChecklistCard } from "@/components/views/SecurityLawChecklistCard";
import { ArrowRight, CheckCircle2 } from "lucide-react";

interface StepCardSpec {
  code: string;
  title: string;
  description: string;
  href: string;
  illustration: BoxIllustrationKind;
  statusText: string;
  done: boolean;
}

export function DelHubView({ phase }: { phase: "del1" | "del2" | "del3" }) {
  const { project, progress, terms, openEventForm } = useRos();

  const activeFunctionsCount = project.criticalFunctions.filter((f) => f.active).length;
  const checkedSourcesCount = project.description.knowledgeSources.filter(
    (k) => k.checked
  ).length;
  const highRiskCount = project.events.filter((e) => e.risk.level === "Høy").length;

  const del1Steps: StepCardSpec[] = [
    {
      code: "1.1",
      title: "Profil og omfang",
      description:
        "Velg kommunal modus eller virksomhetsmodus, størrelsesprofil for konsekvensterskler, bakgrunn, mål og føringer.",
      href: SECTION_PATHS["del1-profil"],
      illustration: "step-1-1",
      statusText: project.profile.organizationName
        ? `${project.profile.organizationName} (${
            project.profile.mode === "kommune" ? "Kommune" : "Virksomhet"
          })`
        : "Ikke navngitt ennå",
      done:
        project.profile.organizationName.trim().length > 1 &&
        project.profile.goals.trim().length > 5,
    },
    {
      code: "1.2",
      title: terms.descriptionTitle,
      description:
        "Dokumenter geografi, demografi, kritiske forsyningslinjer, totalforsvar og gjennomgåtte kunnskapskilder.",
      href: SECTION_PATHS["del1-beskrivelse"],
      illustration: "step-1-2",
      statusText: `${checkedSourcesCount}/${project.description.knowledgeSources.length} kunnskapskilder`,
      done:
        project.description.geographyAndNature.trim().length > 10 ||
        project.description.criticalSupplyLines.trim().length > 10,
    },
    {
      code: "1.3",
      title: "Kritiske samfunnsfunksjoner",
      description:
        "Bekreft og tilpass DSBs 13 kritiske samfunnsfunksjoner og virksomhetstjenester som inngår i analysen.",
      href: SECTION_PATHS["del1-funksjoner"],
      illustration: "step-1-3",
      statusText: `${activeFunctionsCount} aktive funksjoner`,
      done: activeFunctionsCount > 0,
    },
    {
      code: "1.4",
      title: "Aktører og involvering",
      description:
        "Registrer interne fagområder, beredskapsråd, nødetater, nabokommuner og eksterne aktører i arbeidsprosessen.",
      href: SECTION_PATHS["del1-aktorer"],
      illustration: "step-1-4",
      statusText: `${project.actors.length} registrerte aktører`,
      done: project.actors.length > 0,
    },
  ];

  const del2Steps: StepCardSpec[] = [
    {
      code: "2.1",
      title: "Utvalg av uønskede hendelser",
      description:
        "Velg relevante scenarioer fra DSBs 17 hendelseskategorier eller opprett egne hendelser med klimapåslag og sikkerhetspolitisk ramme.",
      href: SECTION_PATHS["del2-hendelser"],
      illustration: "step-2-1",
      statusText: `${project.events.length} utvalgte hendelser`,
      done: project.events.length > 0,
    },
    {
      code: "2.2",
      title: "Digitalt analyseskjema",
      description:
        "Gjennomfør strukturert vurdering per hendelse gjennom 7 horisontale undersider: scenario, sårbarhet, 100-årssannsynlighet, konsekvens (0–5), usikkerhet, risiko og tiltak.",
      href: SECTION_PATHS["del2-skjema"],
      illustration: "step-2-2",
      statusText: `${progress.completedEvents}/${progress.totalEvents} skjema ferdigstilt`,
      done: progress.totalEvents > 0 && progress.completedEvents === progress.totalEvents,
    },
  ];

  const del3Steps: StepCardSpec[] = [
    {
      code: "3.1",
      title: "Samlet ROS-dashbord",
      description:
        "Nøkkeltall, risikofordeling, hendelsesrangering og siste nyheter knyttet til risikobildet.",
      href: SECTION_PATHS["del3-dashbord"],
      illustration: "step-3-1",
      statusText: `${project.events.length} hendelser (${highRiskCount} høy risiko)`,
      done: project.events.length > 0,
    },
    {
      code: "3.2",
      title: "Sløyfemodell (Bow-tie)",
      description:
        "Interaktiv sløyfemodell med fullskjermmodus som kobler årsaker, forebyggende barrierer, hendelse og konsekvenser.",
      href: SECTION_PATHS["del3-sloyfe"],
      illustration: "step-3-2",
      statusText: project.events.length > 0 ? "Klar for visning" : "Krever hendelser",
      done: project.events.length > 0,
    },
    {
      code: "3.3",
      title: "Risikomatrise & Styrbarhet",
      description:
        "5×5 risikomatrise med filter per samfunnsverdi og usikkerhetsmarkering, samt Risiko vs. Styrbarhet-plott.",
      href: SECTION_PATHS["del3-matriser"],
      illustration: "step-3-3",
      statusText: "5×5 matrise + 2D-plott",
      done: project.events.length > 0,
    },
    {
      code: "3.4",
      title: "Sårbarhet & avhengighet",
      description:
        "Oversikt over rammede kritiske funksjoner per hendelse og klikkbar 13×13 kaskadesimulator.",
      href: SECTION_PATHS["del3-avhengigheter"],
      illustration: "step-3-4",
      statusText: `${activeFunctionsCount}×${activeFunctionsCount} avhengighetsmatrise`,
      done: project.events.length > 0 && activeFunctionsCount > 0,
    },
    {
      code: "3.5",
      title: "Plan for oppfølging",
      description:
        "Redigerbar handlingsplan som samler foreslåtte tiltak med virkemiddel, styrbarhet, ansvarlig, frist og status.",
      href: SECTION_PATHS["del3-oppfolging"],
      illustration: "step-3-5",
      statusText: `${project.actionPlan.length} tiltak i handlingsplan`,
      done: project.actionPlan.length > 0,
    },
    {
      code: "3.6",
      title: "Rapport & PDF",
      description:
        "Generer komplett offentlig eller skjermet PDF-rapport med tabeller, matriser, sløyfemodeller og 4 årsak/konsekvens-illustrasjoner (SVG) per hendelse.",
      href: SECTION_PATHS["del3-rapport"],
      illustration: "step-3-6",
      statusText: "Offentlig & skjermet utgave",
      done: project.events.length > 0 && project.actionPlan.length > 0,
    },
  ];

  const meta =
    phase === "del1"
      ? {
          num: "1",
          eyebrow: "Del 1 av 3 · DSB metodeveileder kap. 1",
          title: "Del 1: Rammer",
          subtitle:
            "Avklar organisasjonsprofil, konsekvensterskler, kunnskapsgrunnlag, kritiske samfunnsfunksjoner og involverte aktører før selve hendelsesanalysen.",
          percent: progress.del1Percent,
          primaryHref: SECTION_PATHS["del1-profil"],
          primaryLabel: "Start 1.1 Profil og omfang",
          steps: del1Steps,
          gridClass: "md:grid-cols-2 xl:grid-cols-4",
        }
      : phase === "del2"
      ? {
          num: "2",
          eyebrow: "Del 2 av 3 · DSB metodeveileder kap. 2",
          title: "Del 2: Gjennomføring",
          subtitle:
            "Velg ut uønskede hendelser og fyll ut det digitale analyseskjemaet steg for steg gjennom de horisontale undersidene.",
          percent: progress.del2Percent,
          primaryHref: SECTION_PATHS["del2-hendelser"],
          primaryLabel: "Åpne 2.1 Utvalg av hendelser",
          steps: del2Steps,
          gridClass: "md:grid-cols-2",
        }
      : {
          num: "3",
          eyebrow: "Del 3 av 3 · DSB metodeveileder kap. 3–4",
          title: "Del 3: Rapporter",
          subtitle:
            "Utforsk det samlede risikobildet på egne sider for dashbord, sløyfemodell, matriser, kaskadeavhengigheter, handlingsplan og utskriftsklar PDF-rapport.",
          percent: progress.del3Percent,
          primaryHref: SECTION_PATHS["del3-dashbord"],
          primaryLabel: "Åpne 3.1 ROS-dashbord",
          steps: del3Steps,
          gridClass: "md:grid-cols-2 xl:grid-cols-3",
        };

  return (
    <div className="space-y-6">
      {/* Phase Hero Banner */}
      <header className="rounded-[10px] border border-ax-blue-border bg-ax-blue-soft p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ax-blue-btn text-sm font-bold text-white tabular">
                {meta.num}
              </span>
              <h1 className="text-xl leading-tight font-bold tracking-[-0.02em] text-ax-text sm:text-2xl">
                {meta.title}
              </h1>
              <span className="rounded-[4px] bg-ax-surface px-2.5 py-0.5 text-xs font-bold text-ax-blue tabular">
                {meta.percent}%
              </span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-ax-text/85">
              {meta.subtitle}
            </p>
          </div>

          <Link
            href={meta.primaryHref}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-[6px] bg-ax-blue-btn px-5 text-sm font-bold text-white shadow-xs transition hover:bg-ax-blue-btn-hover"
          >
            <span>{meta.primaryLabel}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Horizontal Progress Bar */}
        <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-ax-surface">
          <div
            className="h-full rounded-full bg-ax-blue-btn transition-all duration-300"
            style={{ width: `${meta.percent}%` }}
          />
        </div>
      </header>

      {/* Horizontal Sub-Page Pipeline Cards */}
      <section aria-label={`Steg i Del ${meta.num}`}>
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h2 className="text-base font-bold tracking-[-0.01em] text-ax-text">
            Steg i Del {meta.num}
          </h2>
          <span className="text-xs font-semibold text-ax-text-subtle tabular">
            {meta.steps.length} steg
          </span>
        </div>

        <div className={`grid gap-4 ${meta.gridClass}`}>
          {meta.steps.map((step) => (
            <Link
              key={step.code}
              href={step.href}
              className="group relative flex flex-col justify-between rounded-[10px] border border-ax-border bg-ax-surface p-5 transition hover:border-ax-blue hover:shadow-[0_3px_10px_rgba(0,103,197,0.12)]"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <BoxIllustrationSvg kind={step.illustration} className="h-24 w-24 shrink-0" />

                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-ax-text-subtle">
                      {step.code}
                    </span>
                    {step.done && (
                      <span
                        className="inline-flex items-center gap-1 rounded-[4px] border border-ax-success-border bg-ax-success-bg px-2 py-0.5 text-[11px] font-bold text-ax-success-text"
                        title="Har registrert innhold"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Utfylt
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="mt-3.5 text-base font-bold text-ax-text group-hover:text-ax-blue group-hover:underline">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ax-text-subtle">
                  {step.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-ax-subtle pt-3 text-xs">
                <span className="truncate font-medium text-ax-text-subtle">
                  {step.statusText}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 font-bold text-ax-blue transition-transform group-hover:translate-x-0.5">
                  Åpne
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Extra Horizontal Sub-Step Strip for Del 2 (2.2.1 -> 2.2.7 + registered events) */}
      {phase === "del2" && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Card title="Steg i Digitalt analyseskjema">
              <div className="grid gap-2.5 sm:grid-cols-2">
                {FORM_STEPS.map((fs) => (
                  <Link
                    key={fs.id}
                    href={getFormStepPath(fs.id)}
                    className="group flex items-start justify-between gap-2 rounded-[6px] border border-ax-border-strong bg-ax-bg p-3 transition hover:border-ax-blue hover:bg-ax-blue-soft"
                  >
                    <div>
                      <div className="text-xs font-bold text-ax-text group-hover:text-ax-blue">
                        <span className="mr-1.5 font-mono text-ax-blue">{fs.short}</span>
                        {fs.label}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-ax-text-subtle">
                        {fs.description}
                      </p>
                    </div>
                    <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ax-blue" />
                  </Link>
                ))}
              </div>
            </Card>
          </div>

          <div className="lg:col-span-5">
            <Card title={`Hendelser i analysen (${project.events.length})`}>
              {project.events.length === 0 ? (
                <div className="rounded-[6px] border border-dashed border-ax-border-strong bg-ax-bg p-5 text-center text-xs text-ax-text-subtle">
                  Ingen hendelser valgt ennå. Gå til{" "}
                  <Link
                    href={SECTION_PATHS["del2-hendelser"]}
                    className="font-bold text-ax-blue underline"
                  >
                    2.1 Utvalg av hendelser
                  </Link>{" "}
                  for å legge til scenarioer.
                </div>
              ) : (
                <div className="divide-y divide-ax-subtle rounded-[6px] border border-ax-border">
                  {project.events.map((evt) => (
                    <button
                      key={evt.id}
                      type="button"
                      onClick={() => openEventForm(evt.id)}
                      className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition hover:bg-ax-blue-soft/60"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-ax-text">
                          <span className="mr-1.5 font-mono text-ax-blue">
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
              )}
            </Card>
          </div>
        </div>
      )}

      {phase === "del2" && <SecurityLawChecklistCard />}
    </div>
  );
}
