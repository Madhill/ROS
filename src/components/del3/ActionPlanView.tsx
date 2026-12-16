"use client";

import React, { useMemo, useState } from "react";
import { useRos } from "@/context/RosContext";
import { Card, SectionHeader } from "@/components/ui/Badges";
import { ActionPlanItem, ActionStatus, ThreeLevel } from "@/types/ros";
import { Plus, RefreshCw, Search, Trash2 } from "lucide-react";

export function ActionPlanView() {
  const { project, updateProject, syncMeasuresToActionPlan, terms, showToast } = useRos();

  const [filterVirkemiddel, setFilterVirkemiddel] = useState<string>("alle");
  const [filterStatus, setFilterStatus] = useState<string>("alle");
  const [filterStyrbarhet, setFilterStyrbarhet] = useState<string>("alle");
  const [search, setSearch] = useState("");

  const addActionRow = () => {
    const defaultHovedmal =
      project.profile.mode === "virksomhet"
        ? "En robust og forberedt virksomhet"
        : "En robust og forberedt kommune";
    const newItem: ActionPlanItem = {
      id: `ap-${Date.now()}`,
      hovedmal: defaultHovedmal,
      delmal: "God beredskap og krisehåndteringsevne",
      tiltak: "",
      virkemiddel: "Forebygging",
      styrbarhet: "Høy",
      ansvarlig: "",
      frist: "",
      status: "Ikke startet",
    };
    updateProject((prev) => ({
      ...prev,
      actionPlan: [...prev.actionPlan, newItem],
    }));
    showToast("Ny tiltaksrad lagt til i oppfølgingsplanen.", "info");
  };

  const updateRow = (id: string, patch: Partial<ActionPlanItem>) => {
    updateProject((prev) => ({
      ...prev,
      actionPlan: prev.actionPlan.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const removeRow = (id: string) => {
    updateProject((prev) => ({
      ...prev,
      actionPlan: prev.actionPlan.filter((item) => item.id !== id),
    }));
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return project.actionPlan.filter((item) => {
      if (filterVirkemiddel !== "alle" && item.virkemiddel !== filterVirkemiddel) return false;
      if (filterStatus !== "alle" && item.status !== filterStatus) return false;
      if (filterStyrbarhet !== "alle" && item.styrbarhet !== filterStyrbarhet) return false;
      if (
        q &&
        !(
          item.tiltak.toLowerCase().includes(q) ||
          item.hovedmal.toLowerCase().includes(q) ||
          item.delmal.toLowerCase().includes(q) ||
          item.ansvarlig.toLowerCase().includes(q) ||
          (item.sourceEventName ?? "").toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [project.actionPlan, filterVirkemiddel, filterStatus, filterStyrbarhet, search]);

  const counts = useMemo(
    () => ({
      total: project.actionPlan.length,
      fullfort: project.actionPlan.filter((a) => a.status === "Fullført").length,
      pagar: project.actionPlan.filter((a) => a.status === "Pågår").length,
      hoyStyrbarhet: project.actionPlan.filter((a) => a.styrbarhet === "Høy").length,
    }),
    [project.actionPlan]
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        phase="Del 3: Følge opp helhetlig ROS · DSB kap. 3.2 (Tabell 4 & 5)"
        title="Plan for oppfølging"
        subtitle={`Samle, prioriter og følg opp alle forebyggende, beredskapsmessige og kvalitetssikrende tiltak fra analyseskjemaene i en redigerbar handlingsplan for ${terms.orgDef}.`}
        rightSlot={
          <>
            <button
              type="button"
              onClick={syncMeasuresToActionPlan}
              className="inline-flex items-center gap-2 rounded-[6px] border-2 border-ax-blue bg-ax-surface px-4 py-2 text-sm font-bold text-ax-blue shadow-xs hover:bg-ax-blue-soft"
            >
              <RefreshCw className="h-4 w-4" />
              Hent tiltak fra analyseskjemaer
            </button>
            <button
              type="button"
              onClick={addActionRow}
              className="inline-flex items-center gap-2 rounded-[6px] bg-ax-blue-btn px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover"
            >
              <Plus className="h-4 w-4" />
              Nytt tiltak
            </button>
          </>
        }
      />

      {/* KPI summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-[8px] border border-ax-border bg-ax-surface p-4">
          <div className="text-xs font-medium text-ax-text-subtle">Totalt antall tiltak</div>
          <div className="mt-1 font-mono text-2xl font-bold text-ax-text tabular">
            {counts.total}
          </div>
        </div>
        <div className="rounded-[8px] border border-ax-success-border bg-ax-success-bg p-4">
          <div className="text-xs font-semibold text-ax-success-text">Fullført</div>
          <div className="mt-1 font-mono text-2xl font-bold text-ax-success-text tabular">
            {counts.fullfort}
          </div>
        </div>
        <div className="rounded-[8px] border border-ax-warn-border bg-ax-warn-bg p-4">
          <div className="text-xs font-semibold text-ax-warn-text">Pågår</div>
          <div className="mt-1 font-mono text-2xl font-bold text-ax-warn-text tabular">
            {counts.pagar}
          </div>
        </div>
        <div className="rounded-[8px] border border-ax-blue-border-strong bg-ax-blue-soft p-4">
          <div className="text-xs font-semibold text-ax-blue-deep">Høy styrbarhet</div>
          <div className="mt-1 font-mono text-2xl font-bold text-ax-blue tabular">
            {counts.hoyStyrbarhet}
          </div>
        </div>
      </div>

      {/* Filters & Editable Table */}
      <Card
        eyebrow="Handlingsdel"
        title="Redigerbar handlingsplan"
        description="Endringer i tabellen lagres automatisk. Bruk filtrene for å sortere på virkemiddel, styrbarhet eller status."
      >
        <div className="mb-4 flex flex-wrap gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 text-ax-text-subtle" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Søk i tiltak, mål, ansvarlig eller hendelse..."
              className="w-full rounded-[4px] border border-ax-border-input bg-ax-surface py-1.5 pr-3 pl-8 text-xs text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:outline-none"
            />
          </div>
          <select
            value={filterVirkemiddel}
            onChange={(e) => setFilterVirkemiddel(e.target.value)}
            className="rounded-[4px] border border-ax-border-input bg-ax-surface px-2.5 py-1.5 text-xs text-ax-text"
          >
            <option value="alle">Alle virkemidler</option>
            <option value="Forebygging">Forebygging</option>
            <option value="Beredskap">Beredskap</option>
            <option value="Kvalitetssikring">Kvalitetssikring</option>
          </select>
          <select
            value={filterStyrbarhet}
            onChange={(e) => setFilterStyrbarhet(e.target.value)}
            className="rounded-[4px] border border-ax-border-input bg-ax-surface px-2.5 py-1.5 text-xs text-ax-text"
          >
            <option value="alle">All styrbarhet</option>
            <option value="Høy">Høy styrbarhet</option>
            <option value="Middels">Middels styrbarhet</option>
            <option value="Lav">Lav styrbarhet</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-[4px] border border-ax-border-input bg-ax-surface px-2.5 py-1.5 text-xs text-ax-text"
          >
            <option value="alle">Alle statuser</option>
            <option value="Ikke startet">Ikke startet</option>
            <option value="Pågår">Pågår</option>
            <option value="Fullført">Fullført</option>
            <option value="Utsatt">Utsatt</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-[4px] border border-dashed border-ax-border-strong bg-ax-bg py-10 text-center text-xs text-ax-text-subtle">
            Ingen tiltak funnet. Klikk «Hent tiltak fra analyseskjemaer» eller «Nytt tiltak» over.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[4px] border border-ax-border">
            <table className="w-full min-w-[1060px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b-2 border-ax-border-strong bg-ax-subtle text-[11px] font-bold text-ax-text">
                  <th className="w-40 px-2.5 py-2.5">Hovedmål</th>
                  <th className="w-44 px-2.5 py-2.5">Delmål</th>
                  <th className="px-2.5 py-2.5">Tiltak</th>
                  <th className="w-32 px-2.5 py-2.5">Virkemiddel</th>
                  <th className="w-24 px-2.5 py-2.5">Styrbarhet</th>
                  <th className="w-36 px-2.5 py-2.5">Ansvarlig</th>
                  <th className="w-32 px-2.5 py-2.5">Frist</th>
                  <th className="w-28 px-2.5 py-2.5">Status</th>
                  <th className="w-9 px-1.5 py-2.5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ax-subtle bg-ax-surface align-top">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-ax-bg">
                    <td className="p-2">
                      <input
                        type="text"
                        value={item.hovedmal}
                        onChange={(e) => updateRow(item.id, { hovedmal: e.target.value })}
                        placeholder="Hovedmål..."
                        className="w-full rounded-[4px] border border-transparent bg-transparent px-1.5 py-1 text-xs font-semibold text-ax-text hover:border-ax-border-input focus:border-ax-blue focus:bg-ax-surface focus:outline-none"
                      />
                    </td>
                    <td className="p-2">
                      <textarea
                        rows={2}
                        value={item.delmal}
                        onChange={(e) => updateRow(item.id, { delmal: e.target.value })}
                        placeholder="Delmål..."
                        className="w-full rounded-[4px] border border-transparent bg-transparent px-1.5 py-1 text-xs text-ax-text-subtle hover:border-ax-border-input focus:border-ax-blue focus:bg-ax-surface focus:outline-none"
                      />
                    </td>
                    <td className="p-2">
                      <textarea
                        rows={2}
                        value={item.tiltak}
                        onChange={(e) => updateRow(item.id, { tiltak: e.target.value })}
                        placeholder="Beskriv konkret oppfølgingstiltak..."
                        className="w-full rounded-[4px] border border-transparent bg-transparent px-1.5 py-1 text-xs font-semibold text-ax-text hover:border-ax-border-input focus:border-ax-blue focus:bg-ax-surface focus:outline-none"
                      />
                      {item.sourceEventName && (
                        <span className="ml-1.5 inline-block rounded-[4px] border border-ax-border bg-ax-subtle px-1.5 py-0.5 text-[10px] text-ax-text-subtle">
                          Fra: {item.sourceEventName}
                        </span>
                      )}
                    </td>
                    <td className="p-2">
                      <select
                        value={item.virkemiddel}
                        onChange={(e) =>
                          updateRow(item.id, {
                            virkemiddel: e.target.value as ActionPlanItem["virkemiddel"],
                          })
                        }
                        className="w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-2 py-1 text-xs font-semibold text-ax-text"
                      >
                        <option value="Forebygging">Forebygging</option>
                        <option value="Beredskap">Beredskap</option>
                        <option value="Kvalitetssikring">Kvalitetssikring</option>
                      </select>
                    </td>
                    <td className="p-2">
                      <select
                        value={item.styrbarhet}
                        onChange={(e) =>
                          updateRow(item.id, {
                            styrbarhet: e.target.value as ThreeLevel,
                          })
                        }
                        className="w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-2 py-1 text-xs font-semibold text-ax-text"
                      >
                        <option value="Høy">Høy</option>
                        <option value="Middels">Middels</option>
                        <option value="Lav">Lav</option>
                      </select>
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={item.ansvarlig}
                        onChange={(e) => updateRow(item.id, { ansvarlig: e.target.value })}
                        placeholder="Rolle / enhet..."
                        className="w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-2 py-1 text-xs text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:outline-none"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={item.frist}
                        onChange={(e) => updateRow(item.id, { frist: e.target.value })}
                        placeholder="ÅÅÅÅ-MM-DD"
                        className="w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-2 py-1 font-mono text-xs text-ax-text placeholder:text-ax-text-subtle tabular focus:border-ax-blue focus:outline-none"
                      />
                    </td>
                    <td className="p-2">
                      <select
                        value={item.status}
                        onChange={(e) =>
                          updateRow(item.id, { status: e.target.value as ActionStatus })
                        }
                        className={`w-full rounded-[4px] border px-2 py-1 text-xs font-bold ${
                          item.status === "Fullført"
                            ? "border-ax-success-border bg-ax-success-bg text-ax-success-text"
                            : item.status === "Pågår"
                            ? "border-ax-warn-border bg-ax-warn-bg text-ax-warn-text"
                            : item.status === "Utsatt"
                            ? "border-ax-danger-border bg-ax-danger-bg text-ax-danger-text"
                            : "border-ax-border-input bg-ax-subtle text-ax-text"
                        }`}
                      >
                        <option value="Ikke startet">Ikke startet</option>
                        <option value="Pågår">Pågår</option>
                        <option value="Fullført">Fullført</option>
                        <option value="Utsatt">Utsatt</option>
                      </select>
                    </td>
                    <td className="p-2 text-center">
                      <button
                        type="button"
                        onClick={() => removeRow(item.id)}
                        className="rounded-[4px] p-1 text-ax-text-subtle hover:bg-ax-danger-bg hover:text-ax-danger-text"
                        title="Slett tiltak"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
