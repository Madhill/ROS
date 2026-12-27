"use client";

import React, { useEffect, useState } from "react";
import { useRos } from "@/context/RosContext";
import { Card, SectionHeader } from "@/components/ui/Badges";
import { ACTOR_CATEGORY_LABELS } from "@/data/dsbReference";
import { ActorCategory, RosActor } from "@/types/ros";
import { Plus, Trash2, Users } from "lucide-react";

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
  const { project, hydrated, updateProject, terms, showToast } = useRos();
  const [name, setName] = useState("");
  const [organization, setOrganization] = useState("");
  const [category, setCategory] = useState<ActorCategory>("intern");
  const [role, setRole] = useState("");
  const [filterCat, setFilterCat] = useState<string>("alle");
  const [showAllActors, setShowAllActors] = useState(false);

  // Restore category filter from URL query parameter on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const kat = new URLSearchParams(window.location.search).get("kat");
    if (kat && (kat === "alle" || CATEGORIES.includes(kat as ActorCategory))) {
      setFilterCat(kat);
    }
  }, []);

  const handleFilterChange = (next: string) => {
    setFilterCat(next);
    setShowAllActors(false);
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (next === "alle") {
      url.searchParams.delete("kat");
    } else {
      url.searchParams.set("kat", next);
    }
    window.history.replaceState(null, "", url.toString());
  };

  const addActor = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;
    const cleanOrg = organization.trim() || project.profile.organizationName || terms.Org;
    const duplicate = project.actors.some(
      (a) =>
        a.name.toLocaleLowerCase("nb-NO") === cleanName.toLocaleLowerCase("nb-NO") &&
        a.organization.toLocaleLowerCase("nb-NO") === cleanOrg.toLocaleLowerCase("nb-NO")
    );
    if (duplicate) {
      showToast(`«${cleanName}» er allerede registrert.`, "warning");
      return;
    }
    const newActor: RosActor = {
      id: `act-${Date.now()}`,
      name: cleanName,
      organization: cleanOrg,
      category,
      role: role.trim() || "Fagbidrag og deltakelse i analysearbeidet",
      status: "Invitert",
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
    showToast("Aktør fjernet fra oversikten.", "info");
  };

  const filteredActors =
    filterCat === "alle"
      ? project.actors
      : project.actors.filter((a) => a.category === filterCat);
  const visibleActors = showAllActors ? filteredActors : filteredActors.slice(0, 10);

  return (
    <div className="space-y-6">
      <SectionHeader
        phase="Del 1: Rammer"
        title="Aktører og involvering"
        subtitle={`Dokumenter involverte fra ${terms.councilLabel.toLowerCase()}, interne fagområder, nødetater, frivillige og ${terms.externalNeighborsLabel.toLowerCase()}.`}
      />

      {/* Add Actor Form */}
      <Card title="Registrer aktør">
        <div className="mb-4 rounded-[6px] border border-ax-blue-border bg-ax-blue-soft/60 px-3.5 py-2.5 text-xs leading-relaxed text-ax-text-subtle">
          <strong className="text-ax-text">Personvern:</strong> Bruk roller eller enheter (f.eks.
          «Beredskapskoordinator») fremfor personnavn der det er mulig. Ikke registrer sensitive
          personopplysninger.
        </div>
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
        description="Administrer involverte aktører og oppdater deltakelsesstatus."
        headerRight={
          <select
            value={filterCat}
            onChange={(e) => handleFilterChange(e.target.value)}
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
        {!hydrated ? (
          <div className="space-y-2" aria-busy="true" aria-label="Laster aktører">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-11 animate-pulse rounded-[4px] border border-ax-border bg-ax-bg"
              />
            ))}
          </div>
        ) : filteredActors.length === 0 ? (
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
                  <th className="w-32 px-3 py-2.5">Status</th>
                  <th className="w-10 px-2 py-2.5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ax-subtle bg-ax-surface">
                {visibleActors.map((actor) => (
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
        {hydrated && filteredActors.length > 10 && (
          <div className="mt-3 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllActors((prev) => !prev)}
              className="rounded-[6px] border border-ax-border-input bg-ax-surface px-4 py-1.5 text-xs font-semibold text-ax-blue transition-colors hover:border-ax-blue hover:bg-ax-blue-soft"
            >
              {showAllActors
                ? "Vis færre aktører"
                : `Vis alle ${filteredActors.length} aktører (+${filteredActors.length - 10} flere)`}
            </button>
          </div>
        )}
      </Card>
    </div>
  );
}
