"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRos } from "@/context/RosContext";
import { ExemptBadge, LevelBadge, SectionHeader } from "@/components/ui/Badges";
import {
  loadSecurityLawCheckedIds,
  SECURITY_LAW_ITEMS,
} from "@/components/views/SecurityLawChecklistCard";
import {
  ACTOR_CATEGORY_LABELS,
  CONSEQUENCE_TYPES,
  OVERALL_CONSEQUENCE_LABELS,
} from "@/data/dsbReference";
import { getProbabilityMeta } from "@/lib/calculations";
import { RiskMatrixChart } from "@/components/del3/RiskMatrixChart";
import { RiskControllabilityChart } from "@/components/del3/RiskControllabilityChart";
import { BowTieGraphic } from "@/components/del3/BowTieDiagram";
import { CauseConsequenceSvg } from "@/components/del3/CauseConsequenceSvg";
import { getEventCauseConsequenceImages } from "@/lib/bowTieVisuals";
import { sanitizeImageDataUrl } from "@/lib/security";
import { Download, Eye, Lock, Printer, ShieldCheck } from "lucide-react";

export function ReportExportView() {
  const { project, exportJson, terms } = useRos();
  const [reportVersion, setReportVersion] = useState<"offentlig" | "skjermet">("offentlig");
  const [includeBowTies, setIncludeBowTies] = useState(true);
  const [securityLawChecked, setSecurityLawChecked] = useState<string[]>([]);

  useEffect(() => {
    setSecurityLawChecked(loadSecurityLawCheckedIds());
  }, []);

  const exemptEvents = project.events.filter((e) => e.exemptFromPublic);
  const includedEvents =
    reportVersion === "offentlig"
      ? project.events.filter((e) => !e.exemptFromPublic)
      : project.events;

  const visibleActions = project.actionPlan.filter((a) => {
    if (reportVersion === "skjermet") return true;
    if (!a.sourceEventId) return true;
    const src = project.events.find((e) => e.id === a.sourceEventId);
    return !src?.exemptFromPublic;
  });

  const activeFunctions = project.criticalFunctions.filter((f) => f.active);

  const originalTitleRef = useRef<string | null>(null);

  const buildPdfFileName = useCallback(() => {
    const rawOrg =
      project.profile.organizationName.trim() ||
      (project.profile.mode === "virksomhet" ? "Virksomhet" : "Kommune");
    const safeOrg = rawOrg
      .replace(/[\\/:*?"<>|]+/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60);

    const profileKind =
      project.researchMetadata?.importKind === "object"
        ? "objekt"
        : project.profile.mode === "virksomhet"
        ? "virksomhet"
        : "kommune";

    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
      now.getDate()
    )}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

    let uniqueSuffix = Math.random().toString(36).slice(2, 6);
    try {
      if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
        const bytes = new Uint8Array(2);
        crypto.getRandomValues(bytes);
        uniqueSuffix = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
      }
    } catch {
      // Fallback already set
    }

    return `ROS-rapport_${safeOrg}_${profileKind}_${reportVersion}_${stamp}_${uniqueSuffix}`;
  }, [
    project.profile.organizationName,
    project.profile.mode,
    project.researchMetadata?.importKind,
    reportVersion,
  ]);

  useEffect(() => {
    const onBeforePrint = () => {
      if (originalTitleRef.current === null) {
        originalTitleRef.current = document.title;
      }
      document.title = buildPdfFileName();
    };
    const onAfterPrint = () => {
      if (originalTitleRef.current !== null) {
        document.title = originalTitleRef.current;
        originalTitleRef.current = null;
      }
    };
    window.addEventListener("beforeprint", onBeforePrint);
    window.addEventListener("afterprint", onAfterPrint);
    return () => {
      window.removeEventListener("beforeprint", onBeforePrint);
      window.removeEventListener("afterprint", onAfterPrint);
      if (originalTitleRef.current !== null) {
        document.title = originalTitleRef.current;
        originalTitleRef.current = null;
      }
    };
  }, [buildPdfFileName]);

  const handlePrint = () => {
    if (originalTitleRef.current === null) {
      originalTitleRef.current = document.title;
    }
    document.title = buildPdfFileName();
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Interactive Toolbar (hidden when printing) */}
      <div className="no-print space-y-4">
        <SectionHeader
          phase="Del 3: Sammenstilt helhetlig ROS · Rapport og arkivering"
          title="Rapporteksport, skjerming og JSON-backup"
          subtitle="Velg mellom offentlig versjon (skjermer hendelser merket «Unntatt offentlighet») eller fullstendig intern/skjermet versjon, og skriv ut eller lagre direkte som PDF."
          rightSlot={
            <>
              <button
                type="button"
                onClick={exportJson}
                className="inline-flex items-center gap-2 rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-4 py-2 text-sm font-bold text-ax-text shadow-xs hover:bg-ax-subtle"
              >
                <Download className="h-4 w-4" />
                Last ned JSON-backup
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-2 rounded-[6px] bg-ax-blue-btn px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover"
              >
                <Printer className="h-4 w-4" />
                Skriv ut / Lagre som PDF
              </button>
            </>
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[8px] border border-ax-border bg-ax-surface p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-ax-text">Rapportversjon:</span>
            <button
              type="button"
              onClick={() => setReportVersion("offentlig")}
              className={`inline-flex items-center gap-2 rounded-[6px] border-2 px-4 py-2 text-xs font-bold transition sm:text-sm ${
                reportVersion === "offentlig"
                  ? "border-ax-blue bg-ax-blue-soft text-ax-blue"
                  : "border-ax-border-input bg-ax-surface text-ax-text hover:bg-ax-subtle"
              }`}
            >
              <Eye className="h-4 w-4" />
              Offentlig versjon ({project.events.length - exemptEvents.length} av{" "}
              {project.events.length} hendelser)
            </button>
            <button
              type="button"
              onClick={() => setReportVersion("skjermet")}
              className={`inline-flex items-center gap-2 rounded-[6px] border-2 px-4 py-2 text-xs font-bold transition sm:text-sm ${
                reportVersion === "skjermet"
                  ? "border-ax-border-strong bg-ax-ink-surface text-white"
                  : "border-ax-border-input bg-ax-surface text-ax-text hover:bg-ax-subtle"
              }`}
            >
              <Lock className="h-4 w-4" />
              Fullstendig / skjermet versjon (alle {project.events.length} hendelser)
            </button>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-ax-text">
            <input
              type="checkbox"
              checked={includeBowTies}
              onChange={(e) => setIncludeBowTies(e.target.checked)}
              className="h-4 w-4 accent-ax-blue-btn"
            />
            Inkluder Sløyfemodell (Bow-tie) per hendelse
          </label>
        </div>

        {reportVersion === "skjermet" && (
          <div className="rounded-[6px] border border-ax-warn-border bg-ax-warn-bg px-4 py-2.5 text-xs font-medium text-ax-warn-text">
            <strong>Skjermet visning:</strong> Husk at lokale nettleserdata ikke er kryptert på server. Ikke lagre sikkerhetsgradert informasjon (BEGRENSET eller høyere) i nettleseren.
          </div>
        )}
      </div>

      {/* PRINTABLE REPORT DOCUMENT */}
      <article className="space-y-8 rounded-[8px] border border-ax-border bg-ax-surface p-6 shadow-xs sm:p-10 print:rounded-none print:border-none print:bg-white print:p-0 print:text-[#23262A] print:shadow-none">
        {/* Aksel Report Header Block */}
        <header className="border-b-2 border-ax-blue-deep pb-6">
          <div className="mb-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-ax-border pb-3">
            <div aria-hidden="true" />
            <div className="text-center text-xs font-bold tracking-wide text-ax-blue-deep sm:text-sm">
              Helhetlig ROS-analyse med ROSapp fra Risikofag.no
            </div>
            <div className="text-right text-xs font-semibold text-ax-text-subtle tabular">
              Dato: {project.profile.versionDate || new Date().toISOString().slice(0, 10)}
            </div>
          </div>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              {sanitizeImageDataUrl(project.profile.logoDataUrl) && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={sanitizeImageDataUrl(project.profile.logoDataUrl)}
                  alt={`Logo for ${project.profile.organizationName || terms.org}`}
                  width={84}
                  height={84}
                  className="h-20 w-20 shrink-0 rounded-[6px] border border-ax-border bg-white p-1.5 object-contain print:h-20 print:w-20 print:border-none print:p-0"
                />
              )}
              <div>
                <h1 className="text-3xl leading-tight font-bold tracking-[-0.02em] text-ax-text">
                  {project.profile.analysisTitle || "Helhetlig risiko- og sårbarhetsanalyse"}
                </h1>
                <div className="mt-1 text-base font-semibold text-ax-text-subtle">
                  {project.profile.organizationName || `Navn på ${terms.org} ikke angitt`}
                </div>
              </div>
            </div>
            <div className="text-right">
              {reportVersion === "offentlig" ? (
                <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-ax-success-border bg-ax-success-bg px-3 py-1 text-xs font-bold text-ax-success-text">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  OFFENTLIG VERSJON
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-ax-border-strong bg-ax-ink-surface px-3 py-1 text-xs font-bold text-white">
                  <Lock className="h-3.5 w-3.5 text-[#FF8A8A]" />
                  INNEHOLDER SKJERMET INFORMASJON
                </span>
              )}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 rounded-[4px] border border-ax-border bg-ax-bg p-4 text-xs sm:grid-cols-4">
            <div>
              <span className="text-ax-text-subtle">Analysetype:</span>
              <div className="font-bold text-ax-text">
                {project.profile.mode === "kommune" ? "Kommune" : "Virksomhet"}
              </div>
            </div>
            <div>
              <span className="text-ax-text-subtle">Størrelsesprofil:</span>
              <div className="font-bold text-ax-text capitalize">
                {project.profile.sizeProfile}
              </div>
            </div>
            <div>
              <span className="text-ax-text-subtle">Tidsramme:</span>
              <div className="font-bold text-ax-text">
                {project.profile.timeframe || "Ikke angitt"}
              </div>
            </div>
            <div>
              <span className="text-ax-text-subtle">Ansvarlig:</span>
              <div className="font-bold text-ax-text">
                {project.profile.responsibleLead || "Ikke angitt"}
              </div>
            </div>
          </div>

          {reportVersion === "offentlig" && exemptEvents.length > 0 && (
            <div className="mt-4 rounded-[4px] border border-ax-warn-border bg-ax-warn-bg p-3 text-xs text-ax-warn-text">
              <strong>Merknad om offentlighet og skjerming (DSB veileder s. 28):</strong>{" "}
              {exemptEvents.length} hendelse(r) i den fullstendige analysen er merket{" "}
              <em>Unntatt offentlighet</em> og er derfor utelatt fra denne offentlige versjonen.
              Disse behandles i egen skjermet delrapport.
            </div>
          )}
        </header>

        {/* DEL 1: RAMMER OG BESKRIVELSE */}
        <section className="space-y-4">
          <h2 className="border-b border-ax-border pb-2 text-xl font-bold text-ax-text">
            1. Rammer, mål og {terms.descriptionTitle.toLowerCase()}
          </h2>
          {project.profile.background && (
            <div>
              <h3 className="text-[11px] font-bold tracking-wider text-ax-blue uppercase">
                Bakgrunn og omfang
              </h3>
              <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-ax-text">
                {project.profile.background
                  .split(/\r?\n\s*\r?\n/)
                  .filter(
                    (para) => !/^Virksomhetsomtale fra offisiell kilde:/i.test(para.trim())
                  )
                  .map((para) =>
                    para
                      .split(/\r?\n/)
                      .filter(
                        (line) => !/^Virksomhetsomtale fra offisiell kilde:/i.test(line.trim())
                      )
                      .join("\n")
                  )
                  .filter((para) => para.trim().length > 0)
                  .join("\n\n")}
              </p>
            </div>
          )}
          {project.profile.goals && (
            <div>
              <h3 className="text-[11px] font-bold tracking-wider text-ax-blue uppercase">
                Mål for helhetlig ROS
              </h3>
              <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-ax-text">
                {project.profile.goals}
              </p>
            </div>
          )}
          {project.profile.guidelines && (
            <div>
              <h3 className="text-[11px] font-bold tracking-wider text-ax-blue uppercase">
                Føringer
              </h3>
              <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-ax-text">
                {project.profile.guidelines}
              </p>
            </div>
          )}

          <div className="grid gap-3 pt-2 sm:grid-cols-2">
            {[
              {
                label: "Geografi, natur og klimaforhold",
                val: project.description.geographyAndNature,
              },
              {
                label:
                  project.profile.mode === "kommune"
                    ? "Befolkning, næringsliv og særlige objekter"
                    : "Organisasjon, ansatte og særskilte objekter",
                val: project.description.demographics,
              },
              {
                label: "Kritiske forsyningslinjer og infrastruktur",
                val: project.description.criticalSupplyLines,
              },
              {
                label:
                  project.profile.mode === "kommune"
                    ? "Eksterne faktorer og totalforsvar"
                    : "Eksterne avhengigheter og forsyningskjeder",
                val: project.description.externalFactors,
              },
            ]
              .filter((x) => x.val.trim().length > 0)
              .map((item) => (
                <div
                  key={item.label}
                  className="print-avoid-break rounded-[4px] border border-ax-border bg-ax-bg p-3"
                >
                  <div className="text-xs font-bold text-ax-text">{item.label}</div>
                  <p className="mt-1 whitespace-pre-line text-xs text-ax-text-subtle">
                    {item.val}
                  </p>
                </div>
              ))}
          </div>

          {project.actors.length > 0 && (
            <div className="print-avoid-break pt-2">
              <h3 className="mb-2 text-[11px] font-bold tracking-wider text-ax-text-subtle uppercase">
                Involverte aktører ({project.actors.length})
              </h3>
              <div className="overflow-x-auto print:overflow-visible">
              <table className="w-full min-w-[540px] border-collapse border border-ax-border text-left text-xs print:min-w-0">
                <thead>
                  <tr className="bg-ax-subtle text-[11px] font-bold text-ax-text">
                    <th className="border border-ax-border px-2.5 py-1.5">Aktør</th>
                    <th className="border border-ax-border px-2.5 py-1.5">Kategori</th>
                    <th className="border border-ax-border px-2.5 py-1.5">Rolle</th>
                    <th className="border border-ax-border px-2.5 py-1.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {project.actors.map((a) => (
                    <tr key={a.id}>
                      <td className="border border-ax-border px-2.5 py-1.5 font-semibold text-ax-text">
                        {a.name} ({a.organization})
                      </td>
                      <td className="border border-ax-border px-2.5 py-1.5 text-ax-text-subtle">
                        {ACTOR_CATEGORY_LABELS[a.category]}
                      </td>
                      <td className="border border-ax-border px-2.5 py-1.5 text-ax-text-subtle">
                        {a.role}
                      </td>
                      <td className="border border-ax-border px-2.5 py-1.5 text-ax-text">
                        {a.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>
          )}

          {project.savedNews && project.savedNews.length > 0 && (
            <div className="print-avoid-break pt-2">
              <h3 className="mb-2 text-[11px] font-bold tracking-wider text-ax-text-subtle uppercase">
                Aktuelle nyheter og hendelsesgrunnlag ({project.savedNews.length})
              </h3>
              <div className="overflow-x-auto print:overflow-visible">
              <table className="w-full min-w-[540px] border-collapse border border-ax-border text-left text-xs print:min-w-0">
                <thead>
                  <tr className="bg-ax-subtle text-[11px] font-bold text-ax-text">
                    <th className="border border-ax-border px-2.5 py-1.5">Nyhetssak</th>
                    <th className="border border-ax-border px-2.5 py-1.5">Kilde</th>
                    <th className="border border-ax-border px-2.5 py-1.5">Dato</th>
                    <th className="border border-ax-border px-2.5 py-1.5">DSB-kategori</th>
                  </tr>
                </thead>
                <tbody>
                  {project.savedNews.map((n) => (
                    <tr key={`rep-news-${n.id}-${n.url}`}>
                      <td className="border border-ax-border px-2.5 py-1.5 font-semibold text-ax-text">
                        {n.title}
                      </td>
                      <td className="border border-ax-border px-2.5 py-1.5 text-ax-text-subtle">
                        {n.source}
                      </td>
                      <td className="border border-ax-border px-2.5 py-1.5 font-mono text-ax-text-subtle tabular">
                        {n.publishedAt.slice(0, 10)}
                      </td>
                      <td className="border border-ax-border px-2.5 py-1.5 text-ax-text-subtle">
                        {n.categoryHint || "Generell"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>
          )}
        </section>

        {/* SAMMENSTILT OVERSIKT OG VISUALISERINGER */}
        <section className="print-break-before space-y-5">
          <h2 className="border-b border-ax-border pb-2 text-xl font-bold text-ax-text">
            2. Sammenstilt risikobilde og visualiseringer
          </h2>

          {includedEvents.length === 0 ? (
            <p className="text-xs text-ax-text-subtle">
              Ingen hendelser inkludert i denne versjonen.
            </p>
          ) : (
            <>
              <div className="print-avoid-break">
                <h3 className="mb-2 text-[11px] font-bold tracking-wider text-ax-text-subtle uppercase">
                  Oppsummeringstabell (DSB Tabell 7)
                </h3>
                <div className="overflow-x-auto print:overflow-visible">
                <table className="w-full min-w-[680px] border-collapse border border-ax-border text-left text-xs print:min-w-0">
                  <thead>
                    <tr className="bg-ax-subtle text-[11px] font-bold text-ax-text">
                      <th className="border border-ax-border px-2.5 py-2">Hendelse</th>
                      <th className="border border-ax-border px-2.5 py-2">Sannsynlighet</th>
                      <th className="border border-ax-border px-2.5 py-2">Konsekvens</th>
                      <th className="border border-ax-border px-2.5 py-2">Sårbarhet</th>
                      <th className="border border-ax-border px-2.5 py-2">Usikkerhet</th>
                      <th className="border border-ax-border px-2.5 py-2">Risiko</th>
                      <th className="border border-ax-border px-2.5 py-2">Styrbarhet</th>
                    </tr>
                  </thead>
                  <tbody>
                    {includedEvents.map((evt) => {
                      const prob = getProbabilityMeta(evt.probability.level);
                      return (
                        <tr key={evt.id}>
                          <td className="border border-ax-border px-2.5 py-2 font-bold text-ax-text">
                            <span className="mr-1 font-mono text-ax-text-subtle">
                              {evt.number}.
                            </span>
                            {evt.name}
                            {evt.exemptFromPublic && (
                              <div className="mt-1">
                                <ExemptBadge />
                              </div>
                            )}
                          </td>
                          <td className="border border-ax-border px-2.5 py-2 font-mono text-[11px] tabular">
                            {evt.probability.takenForGranted
                              ? "Tatt for gitt"
                              : `${prob.code}: ${prob.label}`}
                          </td>
                          <td className="border border-ax-border px-2.5 py-2 font-mono text-[11px] tabular">
                            {evt.consequence.overallLevel}:{" "}
                            {OVERALL_CONSEQUENCE_LABELS[evt.consequence.overallLevel]}
                          </td>
                          <td className="border border-ax-border px-2.5 py-2">
                            {evt.vulnerability.overallLevel}
                          </td>
                          <td className="border border-ax-border px-2.5 py-2">
                            {evt.uncertainty.level}
                          </td>
                          <td className="border border-ax-border px-2.5 py-2 font-bold">
                            {evt.risk.level}
                          </td>
                          <td className="border border-ax-border px-2.5 py-2">
                            {evt.controllability.level}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                </div>
              </div>

              <div className="print-avoid-break">
                <h3 className="mb-2 text-[11px] font-bold tracking-wider text-ax-text-subtle uppercase">
                  Risikomatrise (5×5 – Samlet konsekvens)
                </h3>
                <RiskMatrixChart
                  events={includedEvents}
                  sizeProfile={project.profile.sizeProfile}
                  customThresholds={project.profile.customThresholds}
                  hideFilterControls
                />
              </div>

              <div className="print-avoid-break">
                <h3 className="mb-2 text-[11px] font-bold tracking-wider text-ax-text-subtle uppercase">
                  Risiko vs. Styrbarhet
                </h3>
                <RiskControllabilityChart
                  events={includedEvents}
                  orgGenitive={terms.orgGen}
                />
              </div>
            </>
          )}
        </section>

        {/* UTFYLTE ANALYSESKJEMAER */}
        <section className="print-break-before space-y-4 print:space-y-3">
          <h2 className="border-b border-ax-border pb-2 text-xl font-bold text-ax-text print:break-after-avoid">
            3. Utfylte analyseskjemaer per uønsket hendelse
          </h2>

          {includedEvents.map((evt, evtIdx) => {
            const prob = getProbabilityMeta(evt.probability.level);
            const hitFnNames = activeFunctions
              .filter((f) => evt.vulnerability.affectedFunctions.includes(f.id))
              .map((f) => f.name);

            return (
              <div
                key={evt.id}
                className={`space-y-3 rounded-[8px] border border-ax-border-strong bg-ax-surface p-4 ${
                  evtIdx > 0 ? "print-break-before" : ""
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-ax-blue-border bg-ax-blue-soft px-3.5 py-2.5 print:break-after-avoid">
                  <div>
                    <span className="font-mono text-[11px] font-bold text-ax-blue uppercase">
                      Hendelse nr. {evt.number} · {evt.category}
                    </span>
                    <h3 className="text-lg font-bold text-ax-text">{evt.name}</h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {evt.exemptFromPublic && <ExemptBadge />}
                    <LevelBadge level={evt.risk.level} size="xs" />
                  </div>
                </div>

                {evt.exemptFromPublic && evt.exemptRationale && (
                  <div className="rounded-[4px] border border-ax-border-strong bg-ax-subtle px-3 py-1.5 text-xs font-semibold text-ax-text">
                    Skjermingsgrunnlag: {evt.exemptRationale}
                  </div>
                )}

                <div className="grid gap-3 text-xs sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <strong className="text-ax-text">Beskrivelse av hendelsen:</strong>
                    <p className="mt-0.5 text-ax-text-subtle">{evt.description || "—"}</p>
                  </div>
                  <div>
                    <strong className="text-ax-text">Medvirkende faktorer:</strong>
                    <p className="mt-0.5 text-ax-text-subtle">
                      {evt.contributingFactors.join(", ") || "—"}
                    </p>
                  </div>
                  <div>
                    <strong className="text-ax-text">Eksisterende tiltak/barrierer:</strong>
                    <p className="mt-0.5 text-ax-text-subtle">{evt.existingMeasures || "—"}</p>
                  </div>
                </div>

                {/* Vulnerability summary */}
                <div className="space-y-1.5 rounded-[4px] border border-ax-border bg-ax-bg p-3 text-xs">
                  <div className="font-bold text-ax-text">
                    Sårbarhetsvurdering (Samlet: {evt.vulnerability.overallLevel})
                  </div>
                  <p className="text-ax-text-subtle">
                    {evt.vulnerability.overallSummary || evt.vulnerability.cascadingEffects || "—"}
                  </p>
                  {evt.vulnerability.aggravatingCharacteristics && (
                    <p className="text-[11px] text-ax-text-subtle">
                      <strong className="text-ax-text">Forverrende særtrekk:</strong>{" "}
                      {evt.vulnerability.aggravatingCharacteristics}
                    </p>
                  )}
                  {evt.vulnerability.governanceImpact && (
                    <p className="text-[11px] text-ax-text-subtle">
                      <strong className="text-ax-text">Styrings- og krisehåndteringsevne:</strong>{" "}
                      {evt.vulnerability.governanceImpact}
                    </p>
                  )}
                  {evt.vulnerability.evacuationNeeded && (
                    <p className="text-[11px] text-ax-text-subtle">
                      <strong className="text-ax-text">Evakuering:</strong> Ja
                      {evt.vulnerability.evacuationDetails
                        ? ` – ${evt.vulnerability.evacuationDetails}`
                        : ""}
                    </p>
                  )}
                  {evt.vulnerability.publicWarningNeeded && (
                    <p className="text-[11px] text-ax-text-subtle">
                      <strong className="text-ax-text">Befolkningsvarsling:</strong> Ja
                      {evt.vulnerability.publicWarningDetails
                        ? ` – ${evt.vulnerability.publicWarningDetails}`
                        : ""}
                    </p>
                  )}
                  {hitFnNames.length > 0 && (
                    <p className="text-[11px] text-ax-text-subtle">
                      <strong className="text-ax-text">Berørte kritiske funksjoner:</strong>{" "}
                      {hitFnNames.join(", ")}
                    </p>
                  )}
                </div>

                {/* Compact Consequence Table */}
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-ax-border text-left text-[11px]">
                    <thead>
                      <tr className="bg-ax-subtle font-bold text-ax-text">
                        <th className="border border-ax-border px-2 py-1">Samfunnsverdi</th>
                        <th className="border border-ax-border px-2 py-1">Konsekvenstype</th>
                        <th className="w-16 border border-ax-border px-2 py-1 text-center">
                          Skår (0–5)
                        </th>
                        <th className="border border-ax-border px-2 py-1">Begrunnelse</th>
                      </tr>
                    </thead>
                    <tbody>
                      {CONSEQUENCE_TYPES.map((ct) => {
                        const entry = evt.consequence.entries[ct.key];
                        return (
                          <tr key={ct.key}>
                            <td className="border border-ax-border px-2 py-1 font-semibold text-ax-text">
                              {ct.societalValueLabel}
                            </td>
                            <td className="border border-ax-border px-2 py-1 text-ax-text-subtle">
                              {ct.label}
                            </td>
                            <td className="border border-ax-border px-2 py-1 text-center font-mono font-bold text-ax-text tabular">
                              {entry.score}
                            </td>
                            <td className="border border-ax-border px-2 py-1 text-ax-text-subtle">
                              {entry.rationale || "—"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Probability, Uncertainty, Risk, Controllability */}
                <div className="grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-[4px] border border-ax-border p-2.5">
                    <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                      Sannsynlighet
                    </div>
                    <div className="mt-0.5 font-bold text-ax-text">
                      {evt.probability.takenForGranted
                        ? "Tatt for gitt"
                        : `${prob.code}: ${prob.label} (${prob.range})`}
                    </div>
                    <p className="mt-1 text-[11px] text-ax-text-subtle">
                      {evt.probability.rationale}
                    </p>
                  </div>
                  <div className="rounded-[4px] border border-ax-border p-2.5">
                    <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                      Usikkerhet
                    </div>
                    <div className="mt-0.5 font-bold text-ax-text">{evt.uncertainty.level}</div>
                    <p className="mt-1 text-[11px] text-ax-text-subtle">
                      {evt.uncertainty.rationale}
                    </p>
                  </div>
                  <div className="rounded-[4px] border border-ax-border p-2.5">
                    <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                      Samlet risiko
                    </div>
                    <div className="mt-0.5 font-bold text-ax-text">{evt.risk.level}</div>
                    <p className="mt-1 text-[11px] text-ax-text-subtle">{evt.risk.rationale}</p>
                  </div>
                  <div className="rounded-[4px] border border-ax-border p-2.5">
                    <div className="text-[10px] font-bold text-ax-text-subtle uppercase">
                      Styrbarhet
                    </div>
                    <div className="mt-0.5 font-bold text-ax-text">
                      {evt.controllability.level}
                    </div>
                    <p className="mt-1 text-[11px] text-ax-text-subtle">
                      {evt.controllability.rationale}
                    </p>
                  </div>
                </div>

                {/* Measures */}
                <div className="grid gap-3 text-xs sm:grid-cols-2">
                  <div className="rounded-[4px] border border-ax-border bg-ax-bg p-2.5">
                    <div className="font-bold text-ax-text">
                      Sannsynlighetsreduserende tiltak
                    </div>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-ax-text-subtle">
                      {evt.preventiveMeasures.length === 0 ? (
                        <li className="list-none text-ax-text-subtle">Ingen angitt</li>
                      ) : (
                        evt.preventiveMeasures.map((m) => <li key={m.id}>{m.text}</li>)
                      )}
                    </ul>
                  </div>
                  <div className="rounded-[4px] border border-ax-border bg-ax-bg p-2.5">
                    <div className="font-bold text-ax-text">
                      Konsekvensreduserende tiltak
                    </div>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-ax-text-subtle">
                      {evt.mitigatingMeasures.length === 0 ? (
                        <li className="list-none text-ax-text-subtle">Ingen angitt</li>
                      ) : (
                        evt.mitigatingMeasures.map((m) => <li key={m.id}>{m.text}</li>)
                      )}
                    </ul>
                  </div>
                </div>

                {includeBowTies && (
                  <div className="space-y-3 pt-2">
                    <div className="mb-1 text-[10px] font-bold tracking-wider text-ax-text-subtle uppercase">
                      Sløyfemodell (Bow-tie) – Hendelse {evt.number}
                    </div>
                    <BowTieGraphic event={evt} compact />

                    <div className="print-avoid-break rounded-[6px] border border-ax-border bg-ax-bg p-3">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold tracking-wider text-ax-text-subtle uppercase">
                        <span>Visuell årsak- og konsekvenskjede (SVG-illustrasjoner)</span>
                        <span>← Årsaker (venstre) · Konsekvenser (høyre) →</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
                        {getEventCauseConsequenceImages(evt).map((img) => {
                          const isCause = img.role === "årsak";
                          return (
                            <figure
                              key={img.id}
                              className="overflow-hidden rounded-[6px] border border-ax-border-strong bg-ax-surface shadow-xs"
                            >
                              <div className="relative">
                                <CauseConsequenceSvg event={evt} item={img} />
                                <span
                                  className={`absolute top-1.5 left-1.5 rounded-[4px] px-1.5 py-0.5 text-[11px] font-bold tracking-wide text-white uppercase shadow ${
                                    isCause ? "bg-ax-navy-fill" : "bg-ax-blue-btn"
                                  }`}
                                >
                                  {img.slotLabel}
                                </span>
                              </div>
                              <figcaption className="p-2 text-[10.5px] leading-snug text-ax-text">
                                {img.caption}
                              </figcaption>
                            </figure>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* SIKKERHETSLOVEN SJEKKLISTE-RESULTAT */}
        <section className="print-break-before space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ax-border pb-2">
            <h2 className="text-xl font-bold text-ax-text">
              4. Sjekkliste – Sikkerhetsloven (LOV-2018-06-01-24)
            </h2>
            <span className="text-xs font-bold text-ax-blue tabular">
              {securityLawChecked.length} av {SECURITY_LAW_ITEMS.length} krav oppfylt (
              {Math.round((securityLawChecked.length / SECURITY_LAW_ITEMS.length) * 100)} %)
            </span>
          </div>

          <p className="text-xs text-ax-text-subtle">
            Statusoversikt for virksomhetens etterlevelse av sentrale plikter i lov om nasjonal
            sikkerhet (LOV-2018-06-01-24, kapittel 4–9).
          </p>

          <div className="overflow-x-auto print:overflow-visible">
            <table className="w-full min-w-[600px] border-collapse border border-ax-border text-left text-xs print:min-w-0">
              <thead>
                <tr className="bg-ax-subtle text-[11px] font-bold text-ax-text">
                  <th className="w-24 border border-ax-border px-2 py-2">Paragraf</th>
                  <th className="w-56 border border-ax-border px-2 py-2">Lovkrav</th>
                  <th className="border border-ax-border px-2 py-2">Beskrivelse</th>
                  <th className="w-28 border border-ax-border px-2 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {SECURITY_LAW_ITEMS.map((item) => {
                  const isFulfilled = securityLawChecked.includes(item.id);
                  return (
                    <tr key={item.id}>
                      <td className="border border-ax-border px-2 py-1.5 font-mono text-[11px] font-bold text-ax-blue">
                        {item.section}
                      </td>
                      <td className="border border-ax-border px-2 py-1.5 font-semibold text-ax-text">
                        {item.title}
                      </td>
                      <td className="border border-ax-border px-2 py-1.5 text-ax-text-subtle">
                        {item.description}
                      </td>
                      <td className="border border-ax-border px-2 py-1.5 font-bold">
                        {isFulfilled ? (
                          <span className="text-ax-success-text">✓ Oppfylt</span>
                        ) : (
                          <span className="text-ax-warn-text">Gjenstår</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* PLAN FOR OPPFØLGING (NEDERST I PDF) */}
        <section className="print-break-before space-y-3">
          <h2 className="border-b border-ax-border pb-2 text-xl font-bold text-ax-text">
            5. Plan for oppfølging
          </h2>
          {visibleActions.length === 0 ? (
            <p className="text-xs text-ax-text-subtle">
              {project.actionPlan.length === 0
                ? "Ingen tiltak registrert i oppfølgingsplanen."
                : "Ingen offentlige tiltak tilgjengelig i denne versjonen (øvrige tiltak tilhører skjermede hendelser)."}
            </p>
          ) : (() => {
            const isEnterprise = project.profile.mode === "virksomhet";
            const orgName =
              project.profile.organizationName.trim() ||
              (isEnterprise ? "virksomheten" : "kommunen");

            // Identify top exposed critical functions & event themes for relevant, distinct goals
            const exposedFnNames = project.criticalFunctions
              .filter((f) => f.active)
              .map((fn) => ({
                name: fn.name,
                hits: includedEvents.filter((e) =>
                  e.vulnerability.affectedFunctions.includes(fn.id)
                ).length,
              }))
              .filter((x) => x.hits > 0)
              .sort((a, b) => b.hits - a.hits)
              .slice(0, 2)
              .map((x) => x.name.toLocaleLowerCase("nb-NO"));

            const hasNatureOrClimate = includedEvents.some((e) =>
              /natur|flom|skred|storm|ekstrem|klima|skogbrann/i.test(
                `${e.category} ${e.name}`
              )
            );
            const hasCyberOrIkt = includedEvents.some((e) =>
              /cyber|ikt|ekom|strøm|digital|data/i.test(`${e.category} ${e.name}`)
            );

            const relevantGoals = [
              {
                hovedmal: `Styrke forebyggende barrierer og redusere sårbarhet i ${orgName}`,
                delmal: hasNatureOrClimate
                  ? "Tilpasse arealbruk, bygg og teknisk infrastruktur mot naturfarer og ekstremvær"
                  : hasCyberOrIkt
                  ? "Herde kritiske IKT- og forsyningssystemer med bedre tekniske og organisatoriske barrierer"
                  : "Gjennomføre målrettede risikoreduserende tiltak for hendelsene med høyest risikonivå",
              },
              {
                hovedmal: "Sikre kontinuitet i kritiske funksjoner og rask krisehåndtering",
                delmal:
                  exposedFnNames.length > 0
                    ? `Etablere reservekapasitet og beredskapsrutiner for særlig utsatte funksjoner som ${exposedFnNames.join(" og ")}`
                    : "Styrke kriseledelse, reservekraft, varsling og evakueringsevne ved langvarig bortfall",
              },
              {
                hovedmal: "Forankre samfunnssikkerhet i planverk, samvirke og øvelser",
                delmal: isEnterprise
                  ? "Innarbeide oppfølgingstiltak i styringssystem og budsjett, avklare leverandørroller og øve årlig"
                  : "Innarbeide tiltak i kommuneplan og økonomiplan, samt øve samvirke med nødetater og beredskapsråd",
              },
            ];

            const suggestedGoals: { hovedmal: string; delmal: string }[] = [];
            const seenHovedmal = new Set<string>();
            const seenDelmal = new Set<string>();

            for (const item of visibleActions) {
              const h = item.hovedmal.trim();
              const d = item.delmal.trim();
              if (!h || !d) continue;
              const hKey = h.toLocaleLowerCase("nb-NO");
              const dKey = d.toLocaleLowerCase("nb-NO");
              if (!seenHovedmal.has(hKey) && !seenDelmal.has(dKey)) {
                seenHovedmal.add(hKey);
                seenDelmal.add(dKey);
                suggestedGoals.push({ hovedmal: h, delmal: d });
              }
              if (suggestedGoals.length === 3) break;
            }

            for (const goal of relevantGoals) {
              if (suggestedGoals.length >= 3) break;
              const hKey = goal.hovedmal.toLocaleLowerCase("nb-NO");
              const dKey = goal.delmal.toLocaleLowerCase("nb-NO");
              if (!seenHovedmal.has(hKey) && !seenDelmal.has(dKey)) {
                seenHovedmal.add(hKey);
                seenDelmal.add(dKey);
                suggestedGoals.push(goal);
              }
            }

            return (
            <div className="space-y-3">
              <div className="print-avoid-break rounded-[6px] border border-ax-border bg-ax-bg p-3.5 text-xs">
                <h3 className="mb-2 text-[11px] font-bold tracking-wider text-ax-text-subtle uppercase">
                  Foreslåtte hovedmål og delmål (3 forslag)
                </h3>
                <ol className="grid gap-2.5 sm:grid-cols-3">
                  {suggestedGoals.map((goal, idx) => (
                    <li
                      key={`goal-${idx}`}
                      className="rounded-[4px] border border-ax-border bg-ax-surface p-2.5"
                    >
                      <div className="text-[11px] font-semibold text-ax-blue">
                        Forslag {idx + 1}
                      </div>
                      {goal.hovedmal && (
                        <div className="mt-0.5 font-bold text-ax-text">
                          {goal.hovedmal}
                        </div>
                      )}
                      {goal.delmal && (
                        <div className="mt-1 text-[11px] leading-snug text-ax-text-subtle">
                          <span className="font-semibold text-ax-text">Delmål: </span>
                          {goal.delmal}
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="overflow-x-auto print:overflow-visible">
                <table className="w-full min-w-[600px] border-collapse border border-ax-border text-left text-xs print:min-w-0">
                  <thead>
                    <tr className="bg-ax-subtle text-[11px] font-bold text-ax-text">
                      <th className="border border-ax-border px-2 py-2">Tiltak</th>
                      <th className="border border-ax-border px-2 py-2">Virkemiddel</th>
                      <th className="border border-ax-border px-2 py-2">Styrbarhet</th>
                      <th className="border border-ax-border px-2 py-2">Ansvarlig</th>
                      <th className="border border-ax-border px-2 py-2">Frist</th>
                      <th className="border border-ax-border px-2 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const seenTiltak = new Set<string>();
                      return visibleActions
                        .filter((item) => {
                          const key = item.tiltak.trim().toLocaleLowerCase("nb-NO");
                          if (!key || seenTiltak.has(key)) return false;
                          seenTiltak.add(key);
                          return true;
                        })
                        .slice(0, 5);
                    })().map((item) => (
                      <tr key={item.id}>
                        <td className="border border-ax-border px-2 py-1.5 text-ax-text">
                          {item.tiltak}
                        </td>
                        <td className="border border-ax-border px-2 py-1.5 text-ax-text-subtle">
                          {item.virkemiddel}
                        </td>
                        <td className="border border-ax-border px-2 py-1.5 text-ax-text-subtle">
                          {item.styrbarhet}
                        </td>
                        <td className="border border-ax-border px-2 py-1.5 text-ax-text-subtle">
                          {item.ansvarlig || "—"}
                        </td>
                        <td className="border border-ax-border px-2 py-1.5 text-xs tabular">
                          {item.frist || "—"}
                        </td>
                        <td className="border border-ax-border px-2 py-1.5 font-bold text-ax-text">
                          {item.status}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            );
          })()}
        </section>

        <footer className="border-t border-ax-border pt-4 text-center text-xs font-semibold text-ax-text-subtle">
          rosapp.risikofag.no
        </footer>
      </article>
    </div>
  );
}
