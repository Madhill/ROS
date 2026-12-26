"use client";

import React, { useState } from "react";
import { useRos } from "@/context/RosContext";
import { LatestNewsPanel } from "@/components/news/LatestNewsPanel";
import { Card, SectionHeader } from "@/components/ui/Badges";
import { CheckSquare, Plus, Square } from "lucide-react";

const textareaClass =
  "w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-2 text-sm text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:ring-2 focus:ring-ax-blue/25 focus:outline-none";

export function OrgDescriptionView() {
  const { project, updateProject, terms } = useRos();
  const { description } = project;
  const [newSourceName, setNewSourceName] = useState("");
  const [newSourceProvider, setNewSourceProvider] = useState("");

  const setDescField = (
    key:
      | "geographyAndNature"
      | "demographics"
      | "criticalSupplyLines"
      | "externalFactors",
    value: string
  ) => {
    updateProject((prev) => ({
      ...prev,
      description: {
        ...prev.description,
        [key]: value,
      },
    }));
  };

  const toggleSource = (id: string) => {
    updateProject((prev) => ({
      ...prev,
      description: {
        ...prev.description,
        knowledgeSources: prev.description.knowledgeSources.map((ks) =>
          ks.id === id ? { ...ks, checked: !ks.checked } : ks
        ),
      },
    }));
  };

  const updateSourceNote = (id: string, notes: string) => {
    updateProject((prev) => ({
      ...prev,
      description: {
        ...prev.description,
        knowledgeSources: prev.description.knowledgeSources.map((ks) =>
          ks.id === id ? { ...ks, notes } : ks
        ),
      },
    }));
  };

  const addCustomSource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSourceName.trim()) return;
    updateProject((prev) => ({
      ...prev,
      description: {
        ...prev.description,
        knowledgeSources: [
          ...prev.description.knowledgeSources,
          {
            id: `ks-${Date.now()}`,
            name: newSourceName.trim(),
            provider: newSourceProvider.trim() || "Egen kilde",
            description: "Egendefinert kunnskapskilde",
            inKunnskapsbanken: false,
            checked: true,
            notes: "",
          },
        ],
      },
    }));
    setNewSourceName("");
    setNewSourceProvider("");
  };

  const checkedCount = description.knowledgeSources.filter((k) => k.checked).length;

  const fields: {
    key:
      | "geographyAndNature"
      | "demographics"
      | "criticalSupplyLines"
      | "externalFactors";
    label: string;
    placeholder: string;
  }[] = [
    {
      key: "geographyAndNature",
      label: "Geografi, natur og klimaforhold",
      placeholder:
        "Beliggenhet, topografi, vassdrag, kystlinje, skred- og flomutsatte områder, klimaforhold og forventede klimaendringer...",
    },
    {
      key: "demographics",
      label:
        project.profile.mode === "kommune"
          ? "Befolkning, næringsliv og særlige objekter"
          : "Organisasjon, ansatte og særskilte objekter",
      placeholder:
        project.profile.mode === "kommune"
          ? "Innbyggertall, alderssammensetning, sårbare grupper, storulykkevirksomheter, skoler, sykehus, fredet natur og kulturminner..."
          : "Antall ansatte, besøkende/kunder, skiftordninger, særskilte bygg/anlegg, farlig gods og sårbare grupper...",
    },
    {
      key: "criticalSupplyLines",
      label: "Kritiske forsyningslinjer og infrastruktur",
      placeholder:
        "Kraftforsyning, ekom/mobilnett, hovedveier, jernbane, vannverk, avløp, drivstoff og reservekraft...",
    },
    {
      key: "externalFactors",
      label:
        project.profile.mode === "kommune"
          ? "Eksterne faktorer og totalforsvar"
          : "Eksterne avhengigheter og forsyningskjeder",
      placeholder:
        project.profile.mode === "kommune"
          ? "Farlige stoffer i naboområder, strøm-/vannforsyning utenfra, hendelser i nabokommuner, viktige nasjonale funksjoner og totalforsvarsoppgaver..."
          : "Avhengighet til eksterne strøm-, ekom- og vannleverandører, globale forsyningskjeder, nabovirksomheter og samvirke i totalforsvaret...",
    },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        phase="Del 1: Sette rammer · Steg 2 av 4"
        title={terms.descriptionTitle}
        subtitle={`Beskriv trekk ved ${terms.orgDef} som påvirker risiko og sårbarhet (DSB kap. 1.7), og dokumenter hvilke kunnskapskilder som er gjennomgått (Vedlegg 4).`}
      />

      <Card
        eyebrow="DSB kap. 1.7"
        title={`Strukturert ${terms.descriptionTitle.toLowerCase()}`}
        description="Beskrivelsen danner grunnlaget for å velge ut relevante farer, trusler og uønskede hendelser i Del 2."
      >
        <div className="grid gap-5 md:grid-cols-2">
          {fields.map((f) => (
            <div key={f.key}>
              <label className="mb-1.5 block text-xs font-bold text-ax-text">{f.label}</label>
              <textarea
                rows={4}
                value={description[f.key]}
                onChange={(e) => setDescField(f.key, e.target.value)}
                placeholder={f.placeholder}
                className={textareaClass}
              />
            </div>
          ))}
        </div>
      </Card>

      <Card
        eyebrow="DSB Vedlegg 4"
        title="Sjekkliste for kunnskapskilder"
        description="Kryss av kildene som er benyttet i kunnskapsgrunnlaget og noter viktige funn."
        headerRight={
          <span className="rounded-[4px] border border-ax-success-border bg-ax-success-bg px-2.5 py-1 font-mono text-xs font-bold text-ax-success-text tabular">
            {checkedCount}/{description.knowledgeSources.length} gjennomgått
          </span>
        }
      >
        <div className="divide-y divide-ax-subtle rounded-[4px] border border-ax-border">
          {description.knowledgeSources.map((ks) => (
            <div
              key={ks.id}
              className={`flex flex-col gap-2 p-3.5 transition sm:flex-row sm:items-start sm:justify-between ${
                ks.checked ? "bg-ax-blue-soft/65" : "bg-ax-surface"
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => toggleSource(ks.id)}
                  className="mt-0.5 text-ax-blue hover:opacity-80"
                  aria-label={`Merk ${ks.name} som gjennomgått`}
                >
                  {ks.checked ? (
                    <CheckSquare className="h-5 w-5" />
                  ) : (
                    <Square className="h-5 w-5 text-ax-border-input" />
                  )}
                </button>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-ax-text">{ks.name}</span>
                    <span className="rounded-[4px] border border-ax-border bg-ax-subtle px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ax-text">
                      {ks.provider}
                    </span>
                    {ks.inKunnskapsbanken && (
                      <span className="rounded-[4px] border border-ax-blue-border-strong bg-ax-blue-soft px-1.5 py-0.5 text-[10px] font-semibold text-ax-blue">
                        Kunnskapsbanken
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-ax-text-subtle">{ks.description}</p>
                </div>
              </div>
              <div className="sm:w-72">
                <input
                  type="text"
                  value={ks.notes}
                  onChange={(e) => updateSourceNote(ks.id, e.target.value)}
                  placeholder="Noter relevante funn/referanser..."
                  className="w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-2.5 py-1.5 text-xs text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Add custom knowledge source */}
        <form onSubmit={addCustomSource} className="mt-4 flex flex-wrap gap-2">
          <input
            type="text"
            value={newSourceName}
            onChange={(e) => setNewSourceName(e.target.value)}
            placeholder="Legg til annen kunnskapskilde (f.eks. lokal geoteknisk rapport)..."
            className="min-w-0 w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-2 text-xs text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:outline-none sm:flex-1"
          />
          <input
            type="text"
            value={newSourceProvider}
            onChange={(e) => setNewSourceProvider(e.target.value)}
            placeholder="Kilde / utgiver"
            className="w-44 rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-2 text-xs text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-[6px] bg-ax-blue-btn px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover"
          >
            <Plus className="h-4 w-4" />
            Legg til kilde
          </button>
        </form>
      </Card>

      <LatestNewsPanel compact title="Siste nyheter som kunnskapsgrunnlag" />
    </div>
  );
}
