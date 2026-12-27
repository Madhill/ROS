"use client";

import React, { useMemo } from "react";
import { useRos } from "@/context/RosContext";
import { Card, ExemptBadge, LevelBadge, SectionHeader } from "@/components/ui/Badges";
import { OVERALL_CONSEQUENCE_LABELS } from "@/data/dsbReference";
import { getProbabilityMeta } from "@/lib/calculations";
import { RiskMatrixChart } from "@/components/del3/RiskMatrixChart";
import { RiskControllabilityChart } from "@/components/del3/RiskControllabilityChart";
import { LatestNewsPanel } from "@/components/news/LatestNewsPanel";
import { sanitizeImageDataUrl } from "@/lib/security";
import { ArrowRight, ChevronRight, FileText, GitFork } from "lucide-react";

export function DashboardView() {
  const { project, hydrated, openEventForm, setActiveSection, setSelectedEventId, terms } =
    useRos();

  const stats = useMemo(() => {
    const events = project.events;
    return {
      total: events.length,
      highRisk: events.filter((e) => e.risk.level === "Høy").length,
      highUnc: events.filter((e) => e.uncertainty.level === "Høy").length,
      exempt: events.filter((e) => e.exemptFromPublic).length,
      actions: project.actionPlan.length,
    };
  }, [project.events, project.actionPlan]);

  const topExposedFunctions = useMemo(() => {
    const activeFns = project.criticalFunctions.filter((f) => f.active);
    return activeFns
      .map((fn) => ({
        fn,
        hits: project.events.filter((e) => e.vulnerability.affectedFunctions.includes(fn.id))
          .length,
      }))
      .filter((x) => x.hits > 0)
      .sort((a, b) => b.hits - a.hits)
      .slice(0, 6);
  }, [project.criticalFunctions, project.events]);

  return (
    <div className="space-y-6">
      <SectionHeader
        phase="Del 3: Sammenstilt helhetlig ROS · Dashbord"
        title="Samlet risiko- og sårbarhetsbilde"
        subtitle={`Automatisk sammenstilling av alle vurderte hendelser, risikonivå, usikkerhet, styrbarhet og berørte kritiske samfunnsfunksjoner i ${terms.orgDef} (DSB kap. 2.4 og Vedlegg 6).`}
        rightSlot={
          <div className="flex items-center gap-3">
            {sanitizeImageDataUrl(project.profile.logoDataUrl) && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={sanitizeImageDataUrl(project.profile.logoDataUrl)}
                alt={`Logo for ${project.profile.organizationName || terms.org}`}
                width={48}
                height={48}
                className="h-12 w-12 shrink-0 rounded-[6px] border border-ax-border bg-white p-1 object-contain shadow-2xs"
              />
            )}
            <button
              type="button"
              onClick={() => setActiveSection("del3-rapport")}
              className="inline-flex h-10 items-center gap-2 rounded-[6px] bg-ax-blue-btn px-4 text-sm font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover"
            >
              <FileText className="h-4 w-4" />
              Gå til Rapport & PDF-eksport
            </button>
          </div>
        }
      />

      {!hydrated ? (
        <div className="space-y-4" aria-busy="true" aria-label="Laster risikobilde">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-[10px] border border-ax-border bg-ax-surface"
              />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-[10px] border border-ax-border bg-ax-surface" />
        </div>
      ) : project.events.length === 0 ? (
        <Card>
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <p className="max-w-md text-sm text-ax-text-subtle">
              Ingen hendelser er analysert ennå. Velg og vurder hendelser i Del 2 for å se det
              samlede risikobildet her.
            </p>
            <button
              type="button"
              onClick={() => setActiveSection("del2-hendelser")}
              className="mt-4 inline-flex items-center gap-2 rounded-[6px] bg-ax-blue-btn px-4 py-2 text-xs font-bold text-white transition hover:bg-ax-blue-btn-hover"
            >
              <span>Gå til 2.1 Utvalg av hendelser</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </Card>
      ) : (
        <>
          {/* Compact Unified Summary Strip */}
          <div className="grid grid-cols-2 divide-y divide-ax-border overflow-hidden rounded-[10px] border border-ax-border bg-ax-surface sm:grid-cols-5 sm:divide-x sm:divide-y-0">
            <div className="p-4">
              <div className="text-xs text-ax-text-subtle">Analyserte hendelser</div>
              <div className="mt-1 text-2xl font-bold text-ax-text tabular">
                {stats.total}
              </div>
            </div>
            <div className={`p-4 ${stats.highRisk > 0 ? "bg-ax-danger-bg/60" : ""}`}>
              <div
                className={`text-xs ${
                  stats.highRisk > 0 ? "font-semibold text-ax-danger-text" : "text-ax-text-subtle"
                }`}
              >
                Høy risiko
              </div>
              <div
                className={`mt-1 text-2xl font-bold tabular ${
                  stats.highRisk > 0 ? "text-ax-danger-text" : "text-ax-text"
                }`}
              >
                {stats.highRisk}
              </div>
            </div>
            <div className={`p-4 ${stats.highUnc > 0 ? "bg-ax-warn-bg/60" : ""}`}>
              <div
                className={`text-xs ${
                  stats.highUnc > 0 ? "font-semibold text-ax-warn-text" : "text-ax-text-subtle"
                }`}
              >
                Høy usikkerhet
              </div>
              <div
                className={`mt-1 text-2xl font-bold tabular ${
                  stats.highUnc > 0 ? "text-ax-warn-text" : "text-ax-text"
                }`}
              >
                {stats.highUnc}
              </div>
            </div>
            <div className="p-4">
              <div className="text-xs text-ax-text-subtle">Unntatt offentlighet</div>
              <div className="mt-1 text-2xl font-bold text-ax-text tabular">
                {stats.exempt}
              </div>
            </div>
            <div className="col-span-2 p-4 sm:col-span-1">
              <div className="text-xs text-ax-text-subtle">Oppfølgingstiltak</div>
              <div className="mt-1 text-2xl font-bold text-ax-blue tabular">
                {stats.actions}
              </div>
            </div>
          </div>

          {/* Samlet resultatoversikt */}
          <Card title="Samlet oversiktstabell">
            <div className="overflow-x-auto rounded-[4px] border border-ax-border">
              <table className="w-full min-w-[820px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b-2 border-ax-border-strong bg-ax-subtle text-[11px] font-bold text-ax-text">
                    <th className="px-3 py-2.5">Uønsket hendelse</th>
                    <th className="px-3 py-2.5">Sannsynlighet</th>
                    <th className="px-3 py-2.5">Samlet konsekvens</th>
                    <th className="px-3 py-2.5">Sårbarhet</th>
                    <th className="px-3 py-2.5">Usikkerhet</th>
                    <th className="px-3 py-2.5">Risiko</th>
                    <th className="px-3 py-2.5">Styrbarhet</th>
                    <th className="px-3 py-2.5 text-right">Vis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ax-subtle bg-ax-surface">
                  {project.events.map((evt) => {
                    const prob = getProbabilityMeta(evt.probability.level);
                    const handleRowActivate = () => {
                      if (
                        typeof window !== "undefined" &&
                        window.getSelection()?.toString().trim()
                      ) {
                        return;
                      }
                      openEventForm(evt.id);
                    };
                    return (
                      <tr
                        key={evt.id}
                        tabIndex={0}
                        onClick={handleRowActivate}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            openEventForm(evt.id);
                          }
                        }}
                        className="group cursor-pointer transition-colors hover:bg-ax-surface-hover focus-visible:bg-ax-surface-hover"
                      >
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-1.5">
                            <ChevronRight
                              className="h-3.5 w-3.5 shrink-0 text-ax-blue/70 transition-transform group-hover:translate-x-0.5 group-hover:text-ax-blue"
                              aria-hidden="true"
                            />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openEventForm(evt.id);
                              }}
                              className="text-left font-bold text-ax-text group-hover:text-ax-blue group-hover:underline"
                            >
                              <span className="mr-1 font-mono text-ax-text-subtle">
                                {evt.number}.
                              </span>
                              {evt.name}
                            </button>
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 pl-5">
                            <span className="text-[11px] text-ax-text-subtle">
                              {evt.category}
                            </span>
                            {evt.exemptFromPublic && <ExemptBadge />}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-xs font-semibold text-ax-text tabular">
                          {evt.probability.takenForGranted
                            ? "Tatt for gitt"
                            : `${prob.code}: ${prob.label}`}
                        </td>
                        <td className="px-3 py-2.5 text-xs font-semibold text-ax-text tabular">
                          {evt.consequence.overallLevel}:{" "}
                          {OVERALL_CONSEQUENCE_LABELS[evt.consequence.overallLevel]}
                        </td>
                        <td className="px-3 py-2.5">
                          <LevelBadge level={evt.vulnerability.overallLevel} size="xs" />
                        </td>
                        <td className="px-3 py-2.5">
                          <LevelBadge level={evt.uncertainty.level} size="xs" />
                        </td>
                        <td className="px-3 py-2.5">
                          <LevelBadge level={evt.risk.level} size="xs" />
                        </td>
                        <td className="px-3 py-2.5">
                          <LevelBadge level={evt.controllability.level} size="xs" />
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedEventId(evt.id);
                              setActiveSection("del3-sloyfe");
                            }}
                            className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-ax-blue bg-ax-surface px-3 py-1.5 text-xs font-bold text-ax-blue hover:bg-ax-blue-soft"
                          >
                            <GitFork className="h-3.5 w-3.5" />
                            Bow-tie
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Matrices Preview */}
          <div className="grid gap-6 xl:grid-cols-2">
            <Card
              eyebrow="DSB Figur 16"
              title="Risikomatrise (5×5)"
              description="Hendelser plassert på sannsynlighet og konsekvens."
              headerRight={
                <button
                  type="button"
                  onClick={() => setActiveSection("del3-matriser")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-ax-blue hover:underline"
                >
                  Full visning <ArrowRight className="h-3 w-3" />
                </button>
              }
            >
              <RiskMatrixChart
                events={project.events}
                sizeProfile={project.profile.sizeProfile}
                customThresholds={project.profile.customThresholds}
                onSelectEvent={openEventForm}
              />
            </Card>

            <Card
              eyebrow="DSB Figur 15"
              title="Risiko vs. Styrbarhet"
              description="Støtte for ledelsens prioritering av tiltak."
              headerRight={
                <button
                  type="button"
                  onClick={() => setActiveSection("del3-oppfolging")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-ax-blue hover:underline"
                >
                  Oppfølgingsplan <ArrowRight className="h-3 w-3" />
                </button>
              }
            >
              <RiskControllabilityChart
                events={project.events}
                orgGenitive={terms.orgGen}
                onSelectEvent={openEventForm}
              />
            </Card>
          </div>

          {/* Most Exposed Critical Functions */}
          {topExposedFunctions.length > 0 && (
            <Card
              eyebrow="Sårbarhetsbilde"
              title="Mest utsatte kritiske samfunnsfunksjoner"
              description="Funksjoner som rammes av flest analyserte hendelser."
              headerRight={
                <button
                  type="button"
                  onClick={() => setActiveSection("del3-avhengigheter")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-ax-blue hover:underline"
                >
                  Se 13×13 avhengighetsmatrise <ArrowRight className="h-3 w-3" />
                </button>
              }
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {topExposedFunctions.map(({ fn, hits }) => {
                  const pct = Math.round((hits / project.events.length) * 100);
                  return (
                    <div
                      key={fn.id}
                      className="rounded-[4px] border border-ax-border bg-ax-bg p-3"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-ax-text">
                          <span className="mr-1 font-mono text-ax-text-subtle">
                            {fn.number}.
                          </span>
                          {fn.name}
                        </span>
                        <span className="shrink-0 font-mono font-bold text-ax-blue tabular">
                          {hits}/{project.events.length}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ax-border">
                        <div
                          className="h-full rounded-full bg-ax-blue-btn"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}
        </>
      )}

      <LatestNewsPanel compact title="Siste nyheter og situasjonsbilde" />
    </div>
  );
}
