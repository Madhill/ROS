"use client";

import React, { useState } from "react";
import { useRos } from "@/context/RosContext";
import { LatestNewsPanel } from "@/components/news/LatestNewsPanel";
import { Card, SectionHeader } from "@/components/ui/Badges";
import { ArrowLeft, ArrowRight, CheckSquare, Plus, Square } from "lucide-react";

const textareaClass =
  "w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-2 text-sm text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:ring-2 focus:ring-ax-blue/25 focus:outline-none";

export function OrgDescriptionView() {
  const { project, updateProject, setActiveSection, terms } = useRos();
  const { description } = project;
  const [newSourceName, setNewSourceName] = useState("");
  const [newSourceProvider, setNewSourceProvider] = useState("");

  const setDescField = (
    key:
      | "geographyAndNature"
      | "demographics"
      | "criticalSupplyLines"
      | "businessAndActivities"
      | "totalDefense"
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
      | "businessAndActivities"
      | "totalDefense"
      | "externalFactors";
    label: string;
    placeholder: string;
  }[] = [
    {
      key: "geographyAndNature",
      label: "Geografi og naturforhold",
      placeholder:
        "Beliggenhet, topografi, vassdrag, kystlinje, skred- og flomutsatte områder, klimaforhold og forventede klimaendringer...",
    },
    {
      key: "demographics",
      label:
        project.profile.mode === "kommune"
          ? "Demografi og bosettingsmønster"
          : "Organisasjon, ansatte og brukere",
      placeholder:
        project.profile.mode === "kommune"
          ? "Innbyggertall, alderssammensetning, sårbare grupper, institusjoner og sesongvariasjon (f.eks. turisme/hytter)..."
          : "Antall ansatte, besøkende/kunder, skiftordninger, geografisk fordeling og særlig sårbare grupper...",
    },
    {
      key: "criticalSupplyLines",
      label: "Kritiske forsyningslinjer og infrastruktur",
      placeholder:
        "Kraftforsyning, ekom/mobilnett, hovedveier, jernbane, vannverk, avløp, drivstoff og reservekraft...",
    },
    {
      key: "businessAndActivities",
      label: "Næringsliv, særskilte objekter og kulturverdier",
      placeholder:
        "Storulykkevirksomheter, farlig gods, sykehus, skoler, større arrangementer, fredet natur og kulturminner...",
    },
    {
      key: "totalDefense",
      label: "Totalforsvarsoppgaver og nasjonale verdier",
      placeholder:
        "Viktige nasjonale funksjoner, forsvarsinstallasjoner, sivil beskyttelse, mottak av evakuerte og samvirke i totalforsvaret...",
    },
    {
      key: "externalFactors",
      label: `Eksterne faktorer utenfor ${terms.orgGen} grenser`,
      placeholder:
        "Farlige stoffer i naboområder, strøm- og vannforsyning utenfra, hendelser i nabokommuner/utland eller svikt i globale forsyningskjeder...",
    },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        phase="Del 1: Sette rammer · Steg 2 av 4"
        title={terms.descriptionTitle}
        subtitle={`Beskriv trekk ved ${terms.orgDef} som påvirker risiko og sårbarhet (DSB kap. 1.7), og dokumenter hvilke kunnskapskilder som er gjennomgått (Vedlegg 4).`}
        rightSlot={
          <>
            <button
              type="button"
              onClick={() => setActiveSection("del1-profil")}
              className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-4 py-2 text-sm font-bold text-ax-text hover:bg-ax-subtle"
            >
              <ArrowLeft className="h-4 w-4" />
              Forrige
            </button>
            <button
              type="button"
              onClick={() => setActiveSection("del1-funksjoner")}
              className="inline-flex items-center gap-2 rounded-[6px] bg-ax-blue-btn px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-ax-blue-btn-hover"
            >
              Neste: Kritiske funksjoner
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        }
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
            className="min-w-[240px] flex-1 rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-2 text-xs text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:outline-none"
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
