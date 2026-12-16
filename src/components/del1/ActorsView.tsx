"use client";

import React, { useState } from "react";
import { useRos } from "@/context/RosContext";
import { Card, SectionHeader } from "@/components/ui/Badges";
import { ACTOR_CATEGORY_LABELS } from "@/data/dsbReference";
import { ActorCategory, RosActor } from "@/types/ros";
import { ArrowLeft, ArrowRight, Plus, Trash2, Users } from "lucide-react";

const CATEGORIES: ActorCategory[] = [
  "beredskapsrad",
  "intern",
  "kritisk_infrastruktur",
  "nodetat",
  "frivillig",
  "naeringsliv",
  "nabokommune",
];

const inputClass =
  "w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-2 text-xs text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:outline-none";

export function ActorsView() {
  const { project, updateProject, setActiveSection, terms, showToast } = useRos();
  const [name, setName] = useState("");
  const [organization, setOrganization] = useState("");
  const [category, setCategory] = useState<ActorCategory>("intern");
  const [role, setRole] = useState("");
  const [filterCat, setFilterCat] = useState<string>("alle");

  const addActor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const newActor: RosActor = {
      id: `act-${Date.now()}`,
      name: name.trim(),
      organization: organization.trim() || project.profile.organizationName || terms.Org,
      category,
      role: role.trim() || "Fagbidrag og deltakelse i analysearbeidet",
      phases: { del1: true, del2: true, del3: false },
      status: "Invitert",
      notes: "",
    };
    updateProject((prev) => ({
      ...prev,
      actors: [...prev.actors, newActor],
    }));
    setName("");
    setOrganization("");
    setRole("");
    showToast("Deltaker/aktør lagt til i involveringsoversikten.", "success");
  };

  const updateActor = (id: string, patch: Partial<RosActor>) => {
    updateProject((prev) => ({
      ...prev,
      actors: prev.actors.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  };

  const removeActor = (id: string) => {
    updateProject((prev) => ({
      ...prev,
      actors: prev.actors.filter((a) => a.id !== id),
    }));
  };

  const filteredActors =
    filterCat === "alle"
      ? project.actors
      : project.actors.filter((a) => a.category === filterCat);

  return (
    <div className="space-y-6">
      <SectionHeader
        phase="Del 1: Sette rammer · Steg 4 av 4"
        title="Aktører, organisering og involvering"
        subtitle={`Dokumenter hvem som involveres fra ${terms.councilLabel.toLowerCase()}, interne fagområder, eksterne aktører, nød- og redningsetater, frivillige og ${terms.externalNeighborsLabel.toLowerCase()} (DSB kap. 1.6, Figur 7).`}
        rightSlot={
          <>
            <button
              type="button"
              onClick={() => setActiveSection("del1-funksjoner")}
              className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-4 py-2 text-sm font-bold text-ax-text hover:bg-ax-subtle"
            >
              <ArrowLeft className="h-4 w-4" />
              Forrige
            </button>
            <button
              type="button"
              onClick={() => setActiveSection("del2-hendelser")}
              className="inline-flex items-center gap-2 rounded-[6px] bg-ax-blue-btn px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover"
            >
              Start Del 2: Utvalg av hendelser
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        }
      />

      {/* Add Actor Form */}
      <Card
        eyebrow="Ny registrering"
        title="Registrer deltaker / aktør"
        description="Legg til relevante interne og eksterne aktører som inviteres inn i ROS-prosessen."
      >
        <form onSubmit={addActor} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <label className="mb-1 block text-xs font-bold text-ax-text">
              Navn / enhet / gruppe
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="F.eks. Brann- og redningsvesenet"
              className={inputClass}
              required
            />
          </div>
          <div className="lg:col-span-3">
            <label className="mb-1 block text-xs font-bold text-ax-text">
              Organisasjon / etat
            </label>
            <input
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="F.eks. Politidistriktet / Nettselskap"
              className={inputClass}
            />
          </div>
          <div className="lg:col-span-3">
            <label className="mb-1 block text-xs font-bold text-ax-text">
              Aktørkategori (DSB Figur 7)
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ActorCategory)}
              className={inputClass}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {ACTOR_CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-3">
            <label className="mb-1 block text-xs font-bold text-ax-text">Rolle / bidrag</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="F.eks. Sårbarhetsvurdering"
                className={inputClass}
              />
              <button
                type="submit"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-[6px] bg-ax-blue-btn px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover sm:text-sm"
              >
                <Plus className="h-4 w-4" />
                Legg til
              </button>
            </div>
          </div>
        </form>
      </Card>

      {/* Actor List */}
      <Card
        eyebrow="Oversikt"
        title="Registrerte aktører"
        description="Kryss av hvilke deler av prosessen aktøren deltar i, og oppdater deltakelsesstatus."
        headerRight={
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            className="rounded-[4px] border border-ax-border-input bg-ax-surface px-2.5 py-1.5 text-xs text-ax-text"
          >
            <option value="alle">Alle kategorier ({project.actors.length})</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {ACTOR_CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
        }
      >
        {filteredActors.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[4px] border border-dashed border-ax-border-strong bg-ax-bg py-10 text-center">
            <Users className="h-8 w-8 text-ax-border-input" />
            <p className="mt-2 text-sm font-bold text-ax-text">
              Ingen aktører registrert i denne kategorien ennå.
            </p>
            <p className="mt-0.5 text-xs text-ax-text-subtle">
              Legg til interne fagområder, beredskapsråd, nødetater og eksterne aktører over.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[4px] border border-ax-border">
            <table className="w-full min-w-[740px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b-2 border-ax-border-strong bg-ax-subtle text-[11px] font-bold text-ax-text">
                  <th className="px-3 py-2.5">Aktør / organisasjon</th>
                  <th className="px-3 py-2.5">Kategori</th>
                  <th className="px-3 py-2.5">Rolle / bidrag</th>
                  <th className="px-2 py-2.5 text-center">Del 1</th>
                  <th className="px-2 py-2.5 text-center">Del 2</th>
                  <th className="px-2 py-2.5 text-center">Del 3</th>
                  <th className="w-28 px-3 py-2.5">Status</th>
                  <th className="w-10 px-2 py-2.5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ax-subtle bg-ax-surface">
                {filteredActors.map((actor) => (
                  <tr key={actor.id} className="hover:bg-ax-bg">
                    <td className="px-3 py-2.5">
                      <div className="font-bold text-ax-text">{actor.name}</div>
                      <div className="text-[11px] text-ax-text-subtle">{actor.organization}</div>
                    </td>
                    <td className="px-3 py-2.5 text-ax-text">
                      <span className="inline-block rounded-[4px] border border-ax-border bg-ax-subtle px-2 py-0.5 text-[11px] font-medium">
                        {ACTOR_CATEGORY_LABELS[actor.category]}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-ax-text-subtle">{actor.role}</td>
                    {(["del1", "del2", "del3"] as const).map((phase) => (
                      <td key={phase} className="px-2 py-2.5 text-center">
                        <input
                          type="checkbox"
                          checked={actor.phases[phase]}
                          onChange={(e) =>
                            updateActor(actor.id, {
                              phases: { ...actor.phases, [phase]: e.target.checked },
                            })
                          }
                          className="h-4 w-4 accent-ax-blue-btn"
                          aria-label={`${actor.name} deltar i ${phase}`}
                        />
                      </td>
                    ))}
                    <td className="px-3 py-2.5">
                      <select
                        value={actor.status}
                        onChange={(e) =>
                          updateActor(actor.id, {
                            status: e.target.value as RosActor["status"],
                          })
                        }
                        className="w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-2 py-1 text-xs font-semibold text-ax-text"
                      >
                        <option value="Invitert">Invitert</option>
                        <option value="Bekreftet">Bekreftet</option>
                        <option value="Deltatt">Deltatt</option>
                      </select>
                    </td>
                    <td className="px-2 py-2.5 text-center">
                      <button
                        type="button"
                        onClick={() => removeActor(actor.id)}
                        className="rounded-[4px] p-1 text-ax-text-subtle hover:bg-ax-danger-bg hover:text-ax-danger-text"
                        title="Fjern aktør"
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
