"use client";

import React, { useState } from "react";
import { useRos } from "@/context/RosContext";
import { Card, SectionHeader } from "@/components/ui/Badges";
import { RiskMatrixChart } from "@/components/del3/RiskMatrixChart";
import { RiskControllabilityChart } from "@/components/del3/RiskControllabilityChart";
import { Eye, EyeOff } from "lucide-react";

export function MatricesView() {
  const { project, openEventForm, terms } = useRos();
  const [hideExempt, setHideExempt] = useState(false);

  const visibleEvents = hideExempt
    ? project.events.filter((e) => !e.exemptFromPublic)
    : project.events;

  const exemptCount = project.events.filter((e) => e.exemptFromPublic).length;

  return (
    <div className="space-y-6">
      <SectionHeader
        phase="Del 3: Sammenstilt helhetlig ROS · Visualisering"
        title="Risikomatrise (5×5) og Risiko vs. Styrbarhet"
        subtitle="Sammenstill hendelsene etter sannsynlighet, konsekvens, usikkerhet og styrbarhet for å støtte ledelsens prioriteringer (DSB Figur 15 og Figur 16)."
        rightSlot={
          exemptCount > 0 && (
            <button
              type="button"
              onClick={() => setHideExempt((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-[6px] border-2 px-4 py-2 text-xs font-bold shadow-xs transition sm:text-sm ${
                hideExempt
                  ? "border-ax-blue bg-ax-blue-soft text-ax-blue"
                  : "border-ax-border-input bg-ax-surface text-ax-text hover:bg-ax-subtle"
              }`}
            >
              {hideExempt ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              {hideExempt
                ? `Viser offentlig versjon (${exemptCount} skjermet)`
                : `Skjul unntatt offentlighet (${exemptCount})`}
            </button>
          )
        }
      />

      {visibleEvents.length === 0 ? (
        <Card>
          <p className="py-8 text-center text-sm text-ax-text-subtle">
            Ingen hendelser å vise i matrisene. Legg til hendelser i Del 2.
          </p>
        </Card>
      ) : (
        <>
          <Card
            eyebrow="DSB Figur 16"
            title="Risikomatrise (5×5)"
            description="Filtrer på samlet konsekvens eller en konkret konsekvenstype. Hendelser med høy usikkerhet har en tydelig dobbel ring rundt nummeret. Klikk på et punkt for å åpne analyseskjemaet."
          >
            <RiskMatrixChart
              events={visibleEvents}
              sizeProfile={project.profile.sizeProfile}
              customThresholds={project.profile.customThresholds}
              onSelectEvent={openEventForm}
            />
          </Card>

          <Card
            eyebrow="DSB Figur 15"
            title="Risiko vs. Styrbarhet"
            description="Prioriteringsdiagram som viser hvilke høyrisikohendelser ledelsen selv har sterkest virkemidler til å påvirke."
          >
            <RiskControllabilityChart
              events={visibleEvents}
              orgGenitive={terms.orgGen}
              onSelectEvent={openEventForm}
            />
          </Card>
        </>
      )}
    </div>
  );
}
