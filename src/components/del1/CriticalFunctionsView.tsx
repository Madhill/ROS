"use client";

import React, { useState } from "react";
import { useRos } from "@/context/RosContext";
import { Card, SectionHeader } from "@/components/ui/Badges";
import { ArrowLeft, ArrowRight, Plus, Trash2 } from "lucide-react";

export function CriticalFunctionsView() {
  const { project, updateProject, setActiveSection, terms, showToast } = useRos();
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newOwner, setNewOwner] = useState("");

  const activeCount = project.criticalFunctions.filter((f) => f.active).length;

  const updateFn = (
    id: string,
    patch: Partial<(typeof project.criticalFunctions)[number]>
  ) => {
    updateProject((prev) => ({
      ...prev,
      criticalFunctions: prev.criticalFunctions.map((f) =>
        f.id === id ? { ...f, ...patch } : f
      ),
    }));
  };

  const addFunction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    updateProject((prev) => {
      const nextNumber = prev.criticalFunctions.length + 1;
      const newId = `cf-custom-${Date.now()}`;
      return {
        ...prev,
        criticalFunctions: [
          ...prev.criticalFunctions,
          {
            id: newId,
            number: nextNumber,
            name: newName.trim(),
            description: newDesc.trim() || "Egendefinert kritisk funksjon / tjeneste.",
            owner: newOwner.trim() || "Ikke angitt",
            active: true,
            isDefault: false,
          },
        ],
      };
    });
    setNewName("");
    setNewDesc("");
    setNewOwner("");
    showToast("Ny kritisk funksjon lagt til.", "success");
  };

  const removeFunction = (id: string) => {
    updateProject((prev) => {
      const nextMatrix: Record<string, string[]> = {};
      for (const [srcId, targets] of Object.entries(prev.dependencyMatrix)) {
        if (srcId === id) continue;
        nextMatrix[srcId] = targets.filter((t) => t !== id);
      }

      return {
        ...prev,
        criticalFunctions: prev.criticalFunctions
          .filter((f) => f.id !== id)
          .map((f, idx) => ({ ...f, number: idx + 1 })),
        dependencyMatrix: nextMatrix,
        events: prev.events.map((evt) => ({
          ...evt,
          vulnerability: {
            ...evt.vulnerability,
            affectedFunctions: evt.vulnerability.affectedFunctions.filter((fid) => fid !== id),
          },
        })),
      };
    });
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        phase="Del 1: Sette rammer · Steg 3 av 4"
        title={terms.criticalFunctionsTitle}
        subtitle="DSBs 13 kritiske samfunnsfunksjoner (Tabell 3) er forhåndsutfylt. Disse brukes videre i sårbarhetsvurderingen (Del 2) og avhengighetsmatrisen (Del 3)."
        rightSlot={
          <>
            <button
              type="button"
              onClick={() => setActiveSection("del1-beskrivelse")}
              className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-4 py-2 text-sm font-bold text-ax-text hover:bg-ax-subtle"
            >
              <ArrowLeft className="h-4 w-4" />
              Forrige
            </button>
            <button
              type="button"
              onClick={() => setActiveSection("del1-aktorer")}
              className="inline-flex items-center gap-2 rounded-[6px] bg-ax-blue-btn px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover"
            >
              Neste: Aktører og involvering
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        }
      />

      <Card
        eyebrow="DSB Tabell 3"
        title="Oversikt over kritiske funksjoner"
        description="Tilpass navn, beskrivelse, ansvarlig aktør, deaktiver funksjoner som ikke er relevante, eller legg til egne."
        headerRight={
          <span className="rounded-[4px] border border-ax-success-border bg-ax-success-bg px-2.5 py-1 font-mono text-xs font-bold text-ax-success-text tabular">
            {activeCount} aktive
          </span>
        }
      >
        <div className="overflow-x-auto rounded-[4px] border border-ax-border">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b-2 border-ax-border-strong bg-ax-subtle text-[11px] font-bold text-ax-text">
                <th className="w-12 px-3 py-2.5 text-center">Aktiv</th>
                <th className="w-10 px-2 py-2.5 text-center">#</th>
                <th className="px-3 py-2.5">Funksjon / tjeneste</th>
                <th className="px-3 py-2.5">Beskrivelse</th>
                <th className="w-48 px-3 py-2.5">Ansvarlig / leverandør</th>
                <th className="w-12 px-2 py-2.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ax-subtle bg-ax-surface">
              {project.criticalFunctions.map((fn) => (
                <tr
                  key={fn.id}
                  className={fn.active ? "hover:bg-ax-bg" : "bg-ax-bg opacity-55"}
                >
                  <td className="px-3 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={fn.active}
                      onChange={(e) => updateFn(fn.id, { active: e.target.checked })}
                      className="h-4 w-4 rounded border-ax-border-input accent-ax-blue-btn"
                      aria-label={`Inkluder ${fn.name}`}
                    />
                  </td>
                  <td className="px-2 py-2 text-center font-mono font-bold text-ax-text-subtle tabular">
                    {fn.number}
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      value={fn.name}
                      onChange={(e) => updateFn(fn.id, { name: e.target.value })}
                      className="w-full rounded-[4px] border border-transparent bg-transparent px-1.5 py-1 text-xs font-semibold text-ax-text hover:border-ax-border-input focus:border-ax-blue focus:bg-ax-surface focus:outline-none"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      value={fn.description}
                      onChange={(e) => updateFn(fn.id, { description: e.target.value })}
                      className="w-full rounded-[4px] border border-transparent bg-transparent px-1.5 py-1 text-xs text-ax-text-subtle hover:border-ax-border-input focus:border-ax-blue focus:bg-ax-surface focus:outline-none"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      value={fn.owner}
                      onChange={(e) => updateFn(fn.id, { owner: e.target.value })}
                      className="w-full rounded-[4px] border border-transparent bg-transparent px-1.5 py-1 text-xs text-ax-text hover:border-ax-border-input focus:border-ax-blue focus:bg-ax-surface focus:outline-none"
                    />
                  </td>
                  <td className="px-2 py-2 text-center">
                    {!fn.isDefault && (
                      <button
                        type="button"
                        onClick={() => removeFunction(fn.id)}
                        className="rounded-[4px] p-1 text-ax-text-subtle hover:bg-ax-danger-bg hover:text-ax-danger-text"
                        title="Fjern egendefinert funksjon"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add new function */}
        <form
          onSubmit={addFunction}
          className="mt-4 grid gap-2 rounded-[4px] border border-dashed border-ax-border-input bg-ax-bg p-3.5 sm:grid-cols-12"
        >
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Navn på ny kritisk funksjon / tjeneste..."
            className="rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-2 text-xs text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:outline-none sm:col-span-4"
          />
          <input
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Kort beskrivelse..."
            className="rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-2 text-xs text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:outline-none sm:col-span-4"
          />
          <input
            type="text"
            value={newOwner}
            onChange={(e) => setNewOwner(e.target.value)}
            placeholder="Ansvarlig..."
            className="rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-2 text-xs text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:outline-none sm:col-span-2"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-[6px] bg-ax-blue-btn px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover sm:col-span-2"
          >
            <Plus className="h-4 w-4" />
            Legg til
          </button>
        </form>
      </Card>
    </div>
  );
}
