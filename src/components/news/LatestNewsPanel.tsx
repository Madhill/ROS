"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRos } from "@/context/RosContext";
import { buildAutofilledEvent } from "@/lib/eventAutofill";
import {
  fetchLatestNewsForProject,
  getDefaultNewsContext,
  NewsFetchResult,
  NewsFilterMode,
} from "@/lib/newsFetcher";
import { RosNewsItem } from "@/types/ros";
import { sanitizeHttpUrl } from "@/lib/security";
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Newspaper,
  PlusCircle,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";

function formatNorwegianDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("nb-NO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function LatestNewsPanel({
  compact = false,
  title = "Siste nyheter og hendelsesgrunnlag",
}: {
  compact?: boolean;
  title?: string;
}) {
  const { project, updateProject, openEventForm, showToast } = useRos();

  const newsContext = useMemo(() => getDefaultNewsContext(project), [project]);
  const [filterMode, setFilterMode] = useState<NewsFilterMode>(() => {
    if (typeof window !== "undefined") {
      const param = new URLSearchParams(window.location.search).get("nyheter");
      if (param === "ros" || param === "politiet" || param === "alle" || param === "nrk") {
        return param;
      }
    }
    return "ros";
  });

  const handleFilterModeChange = (next: NewsFilterMode) => {
    setFilterMode(next);
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("nyheter", next);
    window.history.replaceState(null, "", url.toString());
  };
  const [customInput, setCustomInput] = useState("");
  const [activeCustomQuery, setActiveCustomQuery] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<NewsFetchResult | null>(null);
  const [showAll, setShowAll] = useState(false);

  const hasTarget = Boolean(newsContext.entityQuery || activeCustomQuery);

  useEffect(() => {
    if (!hasTarget) {
      setResult(null);
      setLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchLatestNewsForProject(project, {
      mode: filterMode,
      customQuery: activeCustomQuery,
      limit: 12,
    })
      .then((res) => {
        if (!cancelled) {
          setResult(res);
          setShowAll(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("Kunne ikke hente nyhetsoppdateringer akkurat nå.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    hasTarget,
    newsContext.entityQuery,
    newsContext.coreSearchTerm,
    newsContext.nrkSlug,
    newsContext.policeDistrict.slug,
    filterMode,
    activeCustomQuery,
    refreshTick,
  ]); // eslint-disable-line react-hooks/exhaustive-deps

  const savedNews = project.savedNews ?? [];
  const savedUrls = useMemo(() => new Set(savedNews.map((n) => n.url)), [savedNews]);

  const toggleSaveNews = (item: RosNewsItem) => {
    const exists = savedUrls.has(item.url);
    updateProject((prev) => {
      const current = prev.savedNews ?? [];
      const next = exists
        ? current.filter((n) => n.url !== item.url)
        : [item, ...current];
      return { ...prev, savedNews: next };
    });
    showToast(
      exists
        ? "Fjernet nyhetssaken fra analysen."
        : "Nyhetssaken er lagret i analysen og inkluderes i rapporten.",
      exists ? "info" : "success"
    );
  };

  const removeSavedNews = (url: string) => {
    updateProject((prev) => ({
      ...prev,
      savedNews: (prev.savedNews ?? []).filter((n) => n.url !== url),
    }));
  };

  const handleCreateEventFromNews = (item: RosNewsItem) => {
    const nextNumber =
      project.events.length > 0
        ? Math.max(...project.events.map((e) => e.number)) + 1
        : 1;
    const category = item.categoryHint || "Annet";
    const dateLabel = formatNorwegianDate(item.publishedAt);
    const newsContextNote = [
      `Observert nyhets-/hendelsesgrunnlag (${item.source}, ${dateLabel}): «${item.title}».`,
      item.summary ? `Sammendrag fra kilde: ${item.summary}` : "",
      `Kildereferanse: ${item.url}`,
    ]
      .filter(Boolean)
      .join(" ");

    const newEvt = buildAutofilledEvent(project, {
      number: nextNumber,
      name: item.title,
      category,
      selectionRationale: `Hendelsen er identifisert fra oppdatert nyhets- og hendelsesgrunnlag (${item.source}, ${dateLabel}) grunnet overføringsverdi og lokal risikoeksponering. Kilde: ${item.url}`,
      extraContextNote: newsContextNote,
    });

    updateProject((prev) => {
      const currentSaved = prev.savedNews ?? [];
      const alreadySaved = currentSaved.some((n) => n.url === item.url);
      return {
        ...prev,
        events: [...prev.events, newEvt],
        savedNews: alreadySaved ? currentSaved : [item, ...currentSaved],
      };
    });

    showToast(
      `Opprettet og forhåndsutfylte hendelse #${nextNumber} («${item.title}»).`,
      "success"
    );
    openEventForm(newEvt.id);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveCustomQuery(customInput.trim());
    if (customInput.trim() && filterMode === "nrk") {
      setFilterMode("ros");
    }
  };

  const defaultVisibleCount = compact ? 5 : 8;
  const allItems = result?.items ?? [];
  const visibleItems = showAll ? allItems : allItems.slice(0, defaultVisibleCount);

  return (
    <section className="rounded-[8px] border border-ax-border-strong bg-ax-surface p-5 shadow-xs sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ax-border pb-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] bg-ax-blue-soft text-ax-blue">
            <Newspaper className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-ax-text sm:text-lg">{title}</h2>
              {result && (
                <span className="rounded-[4px] border border-ax-blue-border bg-ax-blue-soft px-2 py-0.5 text-[11px] font-bold text-ax-blue-deep">
                  {result.feedLabel}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-ax-text-subtle">
              {hasTarget ? (
                <>
                  Viser kun relevante nyheter knyttet til{" "}
                  <span className="font-semibold text-ax-text">
                    {activeCustomQuery && newsContext.entityQuery
                      ? `${newsContext.entityQuery} (${activeCustomQuery})`
                      : activeCustomQuery || newsContext.entityQuery}
                  </span>
                  . Lagre saker som kunnskapsgrunnlag eller opprett hendelse i Del 2.
                </>
              ) : (
                "Fyll inn navn på kommune, virksomhet eller objekt i Del 1.1 Profil for å se relevante nyheter."
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={loading || !hasTarget}
          onClick={() => setRefreshTick((t) => t + 1)}
          className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-3.5 py-2 text-xs font-bold text-ax-text transition hover:border-ax-blue hover:bg-ax-blue-soft hover:text-ax-blue disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Oppdater
        </button>
      </div>

      {/* Filter pills & Custom search */}
      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              {
                id: "ros" as NewsFilterMode,
                label: "ROS & beredskap",
                disabled: !hasTarget,
              },
              {
                id: "politiet" as NewsFilterMode,
                label: newsContext.policeDistrict.label,
                disabled: !hasTarget,
              },
              {
                id: "alle" as NewsFilterMode,
                label: "Alle nyheter",
                disabled: !hasTarget,
              },
              {
                id: "nrk" as NewsFilterMode,
                label: newsContext.nrkLabel,
                disabled: !hasTarget,
              },
            ] as const
          ).map((tab) => {
            const active = filterMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                disabled={tab.disabled || loading}
                onClick={() => handleFilterModeChange(tab.id)}
                className={`rounded-[6px] border-2 px-3 py-1.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-45 ${
                  active
                    ? "border-ax-blue bg-ax-blue-btn text-white"
                    : "border-ax-border-input bg-ax-bg text-ax-text hover:border-ax-blue hover:bg-ax-blue-soft"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2 lg:max-w-sm">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-ax-text-subtle" />
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Søk i nyheter (f.eks. flom, brann)…"
              className="w-full rounded-[6px] border border-ax-border-input bg-ax-surface py-1.5 pr-7 pl-8 text-xs text-ax-text placeholder:text-ax-text-subtle focus:border-ax-blue focus:outline-none"
            />
            {activeCustomQuery && (
              <button
                type="button"
                onClick={() => {
                  setCustomInput("");
                  setActiveCustomQuery("");
                }}
                aria-label="Nullstill nyhetssøk"
                className="absolute top-2 right-2 text-ax-text-subtle hover:text-ax-text"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-[6px] border-2 border-ax-blue bg-ax-surface px-3 py-1.5 text-xs font-bold text-ax-blue hover:bg-ax-blue-soft"
          >
            Søk
          </button>
        </form>
      </div>

      {/* Fallback notice */}
      {result?.usedFallback && (
        <div className="mt-3 rounded-[4px] border border-ax-border bg-ax-bg px-3 py-2 text-[11px] text-ax-text-subtle">
          Fant få direkte treff på søkeordet – viser siste regionale nyheter fra{" "}
          <strong>{result.feedLabel}</strong>.
        </div>
      )}

      {/* Loading / Error / Results — single layout-matched skeleton, never empty while loading */}
      <div className="mt-4">
        {loading ? (
          <div
            className="divide-y divide-ax-border rounded-[6px] border border-ax-border bg-ax-bg"
            aria-busy="true"
            aria-label="Henter siste nyheter"
          >
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between gap-3 p-3.5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-28 animate-pulse rounded-[4px] bg-ax-subtle" />
                    <div className="h-4 w-20 animate-pulse rounded-[4px] bg-ax-subtle" />
                  </div>
                  <div className="h-4 w-3/4 animate-pulse rounded-[4px] bg-ax-subtle" />
                  {!compact && (
                    <div className="h-3 w-5/6 animate-pulse rounded-[4px] bg-ax-subtle" />
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <div className="h-8 w-20 animate-pulse rounded-[6px] bg-ax-subtle" />
                  <div className="h-8 w-24 animate-pulse rounded-[6px] bg-ax-subtle" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex items-center gap-2 rounded-[6px] border border-ax-danger-border bg-ax-danger-bg p-3 text-xs font-semibold text-ax-danger-text">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : !hasTarget ? (
          <div className="rounded-[6px] border border-dashed border-ax-border-strong bg-ax-bg py-7 text-center text-xs text-ax-text-subtle">
            Registrer navn på kommune, virksomhet eller objekt i <strong>Del 1.1 Profil</strong>{" "}
            (eller søk over) for å hente relevante nyheter.
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="rounded-[6px] border border-dashed border-ax-border-strong bg-ax-bg py-7 text-center text-xs text-ax-text-subtle">
            Ingen relevante nyheter funnet for{" "}
            <strong>
              {activeCustomQuery && newsContext.entityQuery
                ? `${newsContext.entityQuery} (${activeCustomQuery})`
                : activeCustomQuery || newsContext.entityQuery}
            </strong>{" "}
            i denne kilden. Prøv <strong>Alle nyheter</strong> eller et annet søkeord.
          </div>
        ) : (
          <div className="divide-y divide-ax-border rounded-[6px] border border-ax-border bg-ax-bg">
            {visibleItems.map((item) => {
              const isSaved = savedUrls.has(item.url);
              return (
                <article
                  key={`${item.id}-${item.url}`}
                  className="flex flex-col justify-between gap-3 p-3.5 transition hover:bg-ax-surface-hover sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="rounded-[4px] border border-ax-border-strong bg-ax-surface px-1.5 py-0.5 font-bold text-ax-text">
                        {item.source}
                      </span>
                      <span className="font-mono text-ax-text-subtle tabular">
                        {formatNorwegianDate(item.publishedAt)}
                      </span>
                      {item.categoryHint && (
                        <span className="rounded-[4px] border border-ax-blue-border bg-ax-blue-soft px-1.5 py-0.5 font-bold text-ax-blue-deep">
                          {item.categoryHint}
                        </span>
                      )}
                    </div>

                    {(() => {
                      const safeUrl = sanitizeHttpUrl(item.url);
                      return safeUrl ? (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-start gap-1.5 text-sm font-bold text-ax-text hover:text-ax-blue hover:underline"
                        >
                          <span>{item.title}</span>
                          <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 text-ax-blue opacity-75 group-hover:opacity-100" />
                        </a>
                      ) : (
                        <span className="inline-flex items-start gap-1.5 text-sm font-bold text-ax-text">
                          <span>{item.title}</span>
                        </span>
                      );
                    })()}

                    {!compact && item.summary && (
                      <p className="line-clamp-2 text-xs leading-relaxed text-ax-text-subtle">
                        {item.summary}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSaveNews(item)}
                      className={`inline-flex items-center gap-1.5 rounded-[6px] border-2 px-3 py-1.5 text-xs font-bold transition ${
                        isSaved
                          ? "border-ax-success-border bg-ax-success-bg text-ax-success-text"
                          : "border-ax-border-input bg-ax-surface text-ax-text hover:border-ax-blue hover:text-ax-blue"
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5" />
                          Lagret
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5" />
                          Lagre
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCreateEventFromNews(item)}
                      className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-ax-blue bg-ax-surface px-3 py-1.5 text-xs font-bold text-ax-blue transition hover:bg-ax-blue-soft"
                      title="Opprett en ny uønsket hendelse i Del 2 basert på denne nyheten"
                    >
                      <PlusCircle className="h-3.5 w-3.5" />
                      Opprett hendelse
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {allItems.length > defaultVisibleCount && (
          <div className="mt-2.5 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="rounded-[6px] border border-ax-border-input bg-ax-surface px-3.5 py-1.5 text-xs font-bold text-ax-blue hover:bg-ax-blue-soft"
            >
              {showAll
                ? "Vis færre"
                : `Vis alle (${allItems.length} nyhetssaker)`}
            </button>
          </div>
        )}
      </div>

      {/* Saved News Strip (included in report) */}
      {savedNews.length > 0 && (
        <div className="mt-5 rounded-[6px] border border-ax-success-border bg-ax-success-bg p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-ax-success-text">
              <BookmarkCheck className="h-4 w-4" />
              Lagret i analysen ({savedNews.length}) – inkluderes i rapporten (Del 3.6)
            </div>
          </div>
          <ul className="mt-2 space-y-1.5">
            {savedNews.map((item) => {
              const safeUrl = sanitizeHttpUrl(item.url);
              return (
                <li
                  key={`saved-${item.id}-${item.url}`}
                  className="flex items-center justify-between gap-2 rounded-[4px] border border-ax-success-border/60 bg-ax-surface px-2.5 py-1.5 text-xs"
                >
                  {safeUrl ? (
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-w-0 flex-1 truncate font-semibold text-ax-text hover:text-ax-blue hover:underline"
                    >
                      {item.title}{" "}
                      <span className="font-normal text-ax-text-subtle">
                        ({item.source} · {formatNorwegianDate(item.publishedAt)})
                      </span>
                    </a>
                  ) : (
                    <span className="min-w-0 flex-1 truncate font-semibold text-ax-text">
                      {item.title}{" "}
                      <span className="font-normal text-ax-text-subtle">
                        ({item.source} · {formatNorwegianDate(item.publishedAt)})
                      </span>
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeSavedNews(item.url)}
                    aria-label="Fjern lagret nyhet"
                    className="shrink-0 rounded p-1 text-ax-text-subtle hover:bg-ax-danger-bg hover:text-ax-danger-text"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
