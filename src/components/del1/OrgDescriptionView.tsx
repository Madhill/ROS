"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRos } from "@/context/RosContext";
import { LatestNewsPanel } from "@/components/news/LatestNewsPanel";
import { Card, SectionHeader } from "@/components/ui/Badges";
import { fetchSsbMunicipalities } from "@/lib/ssbMunicipalities";
import {
  fetchOrganizationFromOrgNumber,
  fetchOrganizationFromUrl,
  ImportedOrgDraft,
  searchBrregCompaniesByName,
} from "@/lib/websiteImporter";
import {
  buildProjectRelevanceTerms,
  fetchLatestNewsForProject,
  isNewsItemRelevant,
} from "@/lib/newsFetcher";
import { RosNewsItem } from "@/types/ros";
import { CheckSquare, Database, Loader2, Plus, Square } from "lucide-react";

const NEWS_SECTION_MARKER = "Aktuelt nyhets- og hendelsesgrunnlag:";

function buildNewsSummarySnippet(items: RosNewsItem[]): string {
  if (items.length === 0) return "";
  const lines = items
    .slice(0, 3)
    .map((n) => `«${n.title}» (${n.source}, ${n.publishedAt.slice(0, 10)})`);
  return `${NEWS_SECTION_MARKER} ${lines.join("; ")}.`;
}

function mergeNewsIntoExternalFactors(existing: string, snippet: string): string {
  if (!snippet) return existing;
  const cleaned = existing
    .split(/\n{2,}/)
    .filter((block) => !block.trim().startsWith(NEWS_SECTION_MARKER))
    .join("\n\n")
    .trim();
  return cleaned ? `${cleaned}\n\n${snippet}` : snippet;
}

const textareaClass =
  "w-full rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-2 text-sm text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:ring-2 focus:ring-ax-blue/25 focus:outline-none";

export function OrgDescriptionView() {
  const { project, updateProject, terms, showToast } = useRos();
  const { description } = project;
  const [newSourceName, setNewSourceName] = useState("");
  const [newSourceProvider, setNewSourceProvider] = useState("");
  const [enriching, setEnriching] = useState(false);
  const lastAutoNewsOrgRef = useRef<string>("");

  // Always fetch relevant news from public sources automatically to keep the structured description up to date
  useEffect(() => {
    const orgKey = `${project.profile.mode}:${project.profile.organizationName.trim().toLowerCase()}`;
    if (!project.profile.organizationName.trim()) return;
    if (lastAutoNewsOrgRef.current === orgKey) return;
    lastAutoNewsOrgRef.current = orgKey;

    let cancelled = false;
    (async () => {
      try {
        let newsRes = await fetchLatestNewsForProject(project, {
          mode: "ros",
          limit: 6,
        });
        if (newsRes.items.length === 0) {
          newsRes = await fetchLatestNewsForProject(project, {
            mode: "alle",
            limit: 4,
          });
        }
        if (cancelled || newsRes.items.length === 0) return;

        const snippet = buildNewsSummarySnippet(newsRes.items);
        updateProject((prev) => {
          const existingNews = prev.savedNews ?? [];
          const seenUrls = new Set(existingNews.map((n) => n.url));
          const mergedNews = [...existingNews];
          for (const item of newsRes.items.slice(0, 5)) {
            if (!seenUrls.has(item.url)) {
              seenUrls.add(item.url);
              mergedNews.push(item);
            }
          }

          const baseSources = prev.description.knowledgeSources.filter(
            (ks) => ks.id !== "ks-imported-news"
          );
          const newsSource = {
            id: "ks-imported-news",
            name: "Aktuelt nyhets- og hendelsesgrunnlag",
            provider: "Google News NO / Politiet / NRK",
            description: `${newsRes.items.length} relevante nyhetssaker hentet for ${prev.profile.organizationName}`,
            inKunnskapsbanken: false,
            checked: true,
            notes: `Siste sak: ${newsRes.items[0].publishedAt.slice(0, 10)} (${newsRes.items[0].source})`,
          };

          return {
            ...prev,
            description: {
              ...prev.description,
              externalFactors: mergeNewsIntoExternalFactors(
                prev.description.externalFactors,
                snippet
              ),
              knowledgeSources: [newsSource, ...baseSources],
            },
            savedNews: mergedNews.slice(0, 100),
          };
        });
      } catch {
        // Silent auto-enrichment fallback
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [project.profile.organizationName, project.profile.mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleEnrichFromAllSources = async () => {
    if (enriching) return;
    const orgName = project.profile.organizationName.trim();
    const existingOrgNo = project.profile.organizationNumber?.replace(/\s+/g, "").trim() || "";

    if (!orgName && !existingOrgNo) {
      showToast(
        "Fyll inn kommune- eller virksomhetsnavn i 1.1 Profil først for å hente data fra offentlige kilder.",
        "warning"
      );
      return;
    }

    setEnriching(true);
    try {
      const newsPromise = (async () => {
        const rosNews = await fetchLatestNewsForProject(project, {
          mode: "ros",
          limit: 6,
        });
        if (rosNews.items.length > 0) return rosNews.items;
        const allNews = await fetchLatestNewsForProject(project, {
          mode: "alle",
          limit: 4,
        });
        return allNews.items;
      })().catch(() => [] as RosNewsItem[]);

      let draft: ImportedOrgDraft | null = null;

      // 1. Direct lookup if 9-digit org number is already known
      if (/^\d{9}$/.test(existingOrgNo)) {
        draft = await fetchOrganizationFromOrgNumber(existingOrgNo);
      }

      // 2a. For enterprises without org.nr., look up company name in Brønnøysundregistrene
      if (!draft && orgName && project.profile.mode === "virksomhet") {
        try {
          const hits = await searchBrregCompaniesByName(orgName, true);
          if (hits.length > 0) {
            draft = await fetchOrganizationFromOrgNumber(hits[0].orgNumber);
          }
        } catch {
          // Continue to fallback
        }
      }

      // 2b. Match against SSB Klass 582 municipality registry when in kommune mode
      if (!draft && orgName && project.profile.mode === "kommune") {
        try {
          const munis = await fetchSsbMunicipalities();
          const normTarget = orgName.replace(/\s+kommune$/i, "").trim().toLocaleLowerCase("nb-NO");
          const hit = munis.find(
            (m) =>
              m.name.toLocaleLowerCase("nb-NO") === orgName.toLocaleLowerCase("nb-NO") ||
              m.name.replace(/\s+kommune$/i, "").trim().toLocaleLowerCase("nb-NO") === normTarget
          );
          if (hit) {
            draft = await fetchOrganizationFromOrgNumber(hit.orgNumber);
          }
        } catch {
          // Continue to URL/domain fallback
        }
      }

      // 3. Fallback via domain / Brreg search
      if (!draft && orgName) {
        const domainCandidate = project.researchMetadata?.sourceUrl?.startsWith("http")
          ? project.researchMetadata.sourceUrl
          : `${orgName
              .replace(/\s+kommune$/i, "")
              .toLocaleLowerCase("nb-NO")
              .replace(/æ/g, "ae")
              .replace(/ø/g, "o")
              .replace(/å/g, "a")
              .replace(/[^a-z0-9]+/g, "")}.${
              project.profile.mode === "kommune" ? "kommune.no" : "no"
            }`;
        draft = await fetchOrganizationFromUrl(domainCandidate);
      }

      const relevantNews = await newsPromise;
      const newsSnippet = buildNewsSummarySnippet(relevantNews);

      if (!draft && relevantNews.length === 0) {
        showToast("Fant ikke tilstrekkelig register- eller nyhetsdata for å oppdatere beskrivelsen.", "warning");
        return;
      }

      if (!draft) {
        updateProject((prev) => {
          const existingNews = prev.savedNews ?? [];
          const seenUrls = new Set(existingNews.map((n) => n.url));
          const mergedNews = [...existingNews];
          for (const item of relevantNews.slice(0, 5)) {
            if (!seenUrls.has(item.url)) {
              seenUrls.add(item.url);
              mergedNews.push(item);
            }
          }
          const baseSources = prev.description.knowledgeSources.filter(
            (ks) => ks.id !== "ks-imported-news"
          );
          return {
            ...prev,
            description: {
              ...prev.description,
              externalFactors: mergeNewsIntoExternalFactors(
                prev.description.externalFactors,
                newsSnippet
              ),
              knowledgeSources: [
                {
                  id: "ks-imported-news",
                  name: "Aktuelt nyhets- og hendelsesgrunnlag",
                  provider: "Google News NO / Politiet / NRK",
                  description: `${relevantNews.length} relevante nyhetssaker hentet for ${prev.profile.organizationName}`,
                  inKunnskapsbanken: false,
                  checked: true,
                  notes: `Siste sak: ${relevantNews[0].publishedAt.slice(0, 10)} (${relevantNews[0].source})`,
                },
                ...baseSources,
              ],
            },
            savedNews: mergedNews.slice(0, 100),
          };
        });
        showToast(
          `Oppdaterte beskrivelsen med ${relevantNews.length} relevante nyhetssaker.`,
          "success"
        );
        return;
      }

      const fetchedDraft = draft;
      const demographicsCombined = [
        fetchedDraft.demographics,
        fetchedDraft.businessAndActivities,
      ]
        .filter((s) => Boolean(s && s.trim()))
        .join("\n\n");
      const baseExternalCombined = [
        fetchedDraft.externalFactors,
        fetchedDraft.totalDefense,
      ]
        .filter((s) => Boolean(s && s.trim()))
        .join("\n\n");
      const externalCombined = mergeNewsIntoExternalFactors(
        baseExternalCombined,
        newsSnippet
      );

      updateProject((prev) => {
        const baseSources = prev.description.knowledgeSources
          .filter(
            (ks) =>
              ks.id !== "ks-imported-brreg" &&
              ks.id !== "ks-imported-politiet" &&
              ks.id !== "ks-imported-news"
          )
          .map((ks) => {
            if (ks.id === "ks-5" && fetchedDraft.population) {
              return {
                ...ks,
                checked: true,
                notes: `SSB (${fetchedDraft.populationYear ?? "siste"}): ${fetchedDraft.population.toLocaleString("nb-NO")} innb.${
                  fetchedDraft.areaKm2 ? ` · ${fetchedDraft.areaKm2.toLocaleString("nb-NO")} km²` : ""
                }`,
              };
            }
            if (ks.id === "ks-7" && fetchedDraft.countyName) {
              return {
                ...ks,
                checked: true,
                notes: `Kartverket: ${fetchedDraft.municipalityLocation ?? prev.profile.organizationName} (${fetchedDraft.countyName})${
                  fetchedDraft.neighborMunicipalities.length > 0
                    ? ` · Naboer: ${fetchedDraft.neighborMunicipalities.slice(0, 4).join(", ")}`
                    : ""
                }`,
              };
            }
            if (
              ks.id === "ks-2" &&
              (fetchedDraft.nveFloodLevel !== undefined ||
                fetchedDraft.nveLandslideLevel !== undefined)
            ) {
              return {
                ...ks,
                checked: true,
                notes: `NVE Varsom: Flom nivå ${fetchedDraft.nveFloodLevel ?? 1} · Jordskred nivå ${
                  fetchedDraft.nveLandslideLevel ?? 1
                }`,
              };
            }
            return ks;
          });

        const extraSources = [
          ...(fetchedDraft.orgNumber
            ? [
                {
                  id: "ks-imported-brreg",
                  name: "Enhetsregisteret (Brønnøysundregistrene)",
                  provider: "Brønnøysundregistrene",
                  description: fetchedDraft.industry
                    ? `Næringskode: ${fetchedDraft.industry}`
                    : "Offisielle enhetsdata, ansatte og underenheter",
                  inKunnskapsbanken: false,
                  checked: true,
                  notes: `Org.nr. ${fetchedDraft.orgNumber}${
                    fetchedDraft.employees
                      ? ` · ${fetchedDraft.employees.toLocaleString("nb-NO")} ansatte`
                      : ""
                  }`,
                },
              ]
            : []),
          ...(fetchedDraft.policeNews && fetchedDraft.policeNews.length > 0
            ? [
                {
                  id: "ks-imported-politiet",
                  name: `${fetchedDraft.policeDistrictName || "Politiet"} – Siste nytt`,
                  provider: "Politiet (politiet.no/siste-nytt)",
                  description: `${fetchedDraft.policeNews.length} aktuelle meldinger hentet fra politidistriktet`,
                  inKunnskapsbanken: false,
                  checked: true,
                  notes: fetchedDraft.policeDistrictUrl || "https://www.politiet.no/siste-nytt",
                },
              ]
            : []),
          ...(relevantNews.length > 0
            ? [
                {
                  id: "ks-imported-news",
                  name: "Aktuelt nyhets- og hendelsesgrunnlag",
                  provider: "Google News NO / Politiet / NRK",
                  description: `${relevantNews.length} relevante nyhetssaker hentet for ${
                    fetchedDraft.organizationName || prev.profile.organizationName
                  }`,
                  inKunnskapsbanken: false,
                  checked: true,
                  notes: `Siste sak: ${relevantNews[0].publishedAt.slice(0, 10)} (${relevantNews[0].source})`,
                },
              ]
            : []),
        ];

        const relevanceTerms = buildProjectRelevanceTerms(prev);
        const existingNews = prev.savedNews ?? [];
        const seenUrls = new Set(existingNews.map((n) => n.url));
        const mergedNews = [...existingNews];
        for (const item of relevantNews.slice(0, 5)) {
          if (!seenUrls.has(item.url)) {
            seenUrls.add(item.url);
            mergedNews.push(item);
          }
        }
        for (const item of fetchedDraft.policeNews ?? []) {
          if (
            !seenUrls.has(item.url) &&
            isNewsItemRelevant(item, relevanceTerms)
          ) {
            seenUrls.add(item.url);
            mergedNews.push(item);
          }
        }

        return {
          ...prev,
          profile: {
            ...prev.profile,
            organizationNumber: prev.profile.organizationNumber || fetchedDraft.orgNumber,
            populationOrSizeNote:
              fetchedDraft.populationOrSizeNote || prev.profile.populationOrSizeNote,
          },
          description: {
            ...prev.description,
            geographyAndNature:
              fetchedDraft.geographyAndNature || prev.description.geographyAndNature,
            demographics: demographicsCombined || prev.description.demographics,
            criticalSupplyLines:
              fetchedDraft.criticalSupplyLines || prev.description.criticalSupplyLines,
            externalFactors: externalCombined || prev.description.externalFactors,
            knowledgeSources: [...extraSources, ...baseSources],
          },
          savedNews: mergedNews.slice(0, 100),
          researchMetadata: {
            ...prev.researchMetadata,
            importKind: prev.researchMetadata?.importKind ?? "organization",
            sourceUrl: fetchedDraft.sourceUrl,
            domain: fetchedDraft.domain,
            fetchedAt: new Date().toISOString(),
            sourcesUsed: fetchedDraft.sourcesUsed,
            orgNumber: fetchedDraft.orgNumber,
            municipalityCode: fetchedDraft.municipalityCode,
            countyName: fetchedDraft.countyName,
            population: fetchedDraft.population,
            populationYear: fetchedDraft.populationYear,
            areaKm2: fetchedDraft.areaKm2,
            employees: fetchedDraft.employees,
            industry: fetchedDraft.industry,
            neighborMunicipalities: fetchedDraft.neighborMunicipalities,
            subUnitCount: fetchedDraft.subUnitCount,
            leaderName: fetchedDraft.leaderName,
            nveFloodLevel: fetchedDraft.nveFloodLevel,
            nveLandslideLevel: fetchedDraft.nveLandslideLevel,
          },
        };
      });

      showToast(
        `Oppdaterte beskrivelsen med data fra ${fetchedDraft.sourcesUsed.join(", ")}.`,
        "success"
      );
    } catch {
      showToast(
        "Kunne ikke hente data fra alle eksterne kilder akkurat nå. Prøv igjen om et øyeblikk.",
        "warning"
      );
    } finally {
      setEnriching(false);
    }
  };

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
        headerRight={
          <button
            type="button"
            disabled={enriching}
            onClick={() => void handleEnrichFromAllSources()}
            className="inline-flex h-9 items-center gap-2 rounded-[6px] bg-ax-blue-btn px-3.5 text-xs font-bold text-white shadow-xs transition hover:bg-ax-blue-btn-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {enriching ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Database className="h-3.5 w-3.5" />
            )}
            <span>
              {enriching
                ? "Henter fra alle kilder…"
                : "Hent data fra alle kilder"}
            </span>
          </button>
        }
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
