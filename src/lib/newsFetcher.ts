import { RosNewsItem, RosProject } from "@/types/ros";
import { readResponseTextBounded, sanitizeHttpUrl } from "@/lib/security";

export type NewsFilterMode = "ros" | "politiet" | "alle" | "nrk";

export interface PoliceDistrictInfo {
  slug: string;
  label: string;
  webUrl: string;
  rssUrl: string;
}

const POLICE_DISTRICTS: {
  slug: string;
  label: string;
  counties: string[];
  municipalities?: string[];
}[] = [
  {
    slug: "oslo",
    label: "Oslo politidistrikt",
    counties: ["oslo"],
    municipalities: ["oslo", "asker", "bærum", "baerum"],
  },
  {
    slug: "ost",
    label: "Øst politidistrikt",
    counties: ["østfold", "ostfold", "akershus"],
  },
  {
    slug: "innlandet",
    label: "Innlandet politidistrikt",
    counties: ["innlandet"],
  },
  {
    slug: "sor-ost",
    label: "Sør-Øst politidistrikt",
    counties: ["buskerud", "vestfold", "telemark"],
  },
  {
    slug: "agder",
    label: "Agder politidistrikt",
    counties: ["agder"],
  },
  {
    slug: "sor-vest",
    label: "Sør-Vest politidistrikt",
    counties: ["rogaland"],
    municipalities: ["sveio", "etne", "bømlo", "stord", "fitjar", "tysnes"],
  },
  {
    slug: "vest",
    label: "Vest politidistrikt",
    counties: ["vestland"],
  },
  {
    slug: "more-og-romsdal",
    label: "Møre og Romsdal politidistrikt",
    counties: ["møre", "more", "romsdal"],
  },
  {
    slug: "trondelag",
    label: "Trøndelag politidistrikt",
    counties: ["trøndelag", "trondelag"],
  },
  {
    slug: "nordland",
    label: "Nordland politidistrikt",
    counties: ["nordland"],
  },
  {
    slug: "troms",
    label: "Troms politidistrikt",
    counties: ["troms"],
  },
  {
    slug: "finnmark",
    label: "Finnmark politidistrikt",
    counties: ["finnmark"],
  },
];

export function resolvePoliceDistrict(
  countyName?: string,
  municipalityName?: string
): PoliceDistrictInfo {
  const muniLower = (municipalityName ?? "")
    .replace(/\s+kommune$/i, "")
    .trim()
    .toLocaleLowerCase("nb-NO");
  if (muniLower) {
    const muniHit = POLICE_DISTRICTS.find((d) =>
      d.municipalities?.some((m) => muniLower === m || muniLower.includes(m))
    );
    if (muniHit) {
      return {
        slug: muniHit.slug,
        label: muniHit.label,
        webUrl: `https://www.politiet.no/siste-nytt?distrikt=${muniHit.slug}`,
        rssUrl: `https://api.siste-nytt.politiet.no/rss/nyheter?distrikt=${muniHit.slug}`,
      };
    }
  }

  const countyLower = (countyName ?? "").toLocaleLowerCase("nb-NO");
  if (countyLower) {
    const countyHit = POLICE_DISTRICTS.find((d) =>
      d.counties.some((c) => countyLower.includes(c))
    );
    if (countyHit) {
      return {
        slug: countyHit.slug,
        label: countyHit.label,
        webUrl: `https://www.politiet.no/siste-nytt?distrikt=${countyHit.slug}`,
        rssUrl: `https://api.siste-nytt.politiet.no/rss/nyheter?distrikt=${countyHit.slug}`,
      };
    }
  }

  return {
    slug: "",
    label: "Politiet (nasjonalt)",
    webUrl: "https://www.politiet.no/siste-nytt",
    rssUrl: "https://api.siste-nytt.politiet.no/rss/nyheter",
  };
}

export interface NewsFetchResult {
  items: RosNewsItem[];
  feedLabel: string;
  queryUsed: string;
  fetchedAt: string;
  usedFallback?: boolean;
}

const NRK_COUNTY_FEEDS: { match: string[]; slug: string; label: string }[] = [
  { match: ["vestland"], slug: "vestland", label: "NRK Vestland" },
  { match: ["oslo", "akershus"], slug: "stor-oslo", label: "NRK Stor-Oslo" },
  { match: ["trøndelag", "trondelag"], slug: "trondelag", label: "NRK Trøndelag" },
  { match: ["rogaland"], slug: "rogaland", label: "NRK Rogaland" },
  { match: ["innlandet"], slug: "innlandet", label: "NRK Innlandet" },
  { match: ["nordland"], slug: "nordland", label: "NRK Nordland" },
  { match: ["troms", "finnmark"], slug: "tromsogfinnmark", label: "NRK Troms og Finnmark" },
  { match: ["agder"], slug: "sorlandet", label: "NRK Sørlandet" },
  { match: ["møre", "more", "romsdal"], slug: "mr", label: "NRK Møre og Romsdal" },
  { match: ["vestfold", "telemark"], slug: "vestfoldogtelemark", label: "NRK Vestfold og Telemark" },
  { match: ["østfold", "ostfold"], slug: "ostfold", label: "NRK Østfold" },
  { match: ["buskerud"], slug: "buskerud", label: "NRK Buskerud" },
];

export function resolveNrkFeedForCounty(countyName?: string): {
  slug: string;
  label: string;
} {
  if (!countyName) return { slug: "norge", label: "NRK Norge" };
  const lower = countyName.toLocaleLowerCase("nb-NO");
  const hit = NRK_COUNTY_FEEDS.find((entry) =>
    entry.match.some((m) => lower.includes(m))
  );
  return hit
    ? { slug: hit.slug, label: hit.label }
    : { slug: "norge", label: "NRK Norge" };
}

const CATEGORY_KEYWORD_RULES: { category: string; keywords: string[] }[] = [
  {
    category: "Flom",
    keywords: ["flom", "overvann", "vannstand", "stormflo", "oversvøm", "elv"],
  },
  {
    category: "Skred",
    keywords: ["skred", "ras", "kvikkleire", "jordskred", "snøskred", "steinras"],
  },
  {
    category: "Branner",
    keywords: ["brann", "skogbrann", "røykutvikling", "brannvesen"],
  },
  {
    category: "Forsyningssvikt",
    keywords: [
      "strømbrudd",
      "strømløs",
      "strømutfall",
      "kraftforsyning",
      "drikkevann",
      "kokevarsel",
      "vannlekkasje",
      "ekom",
      "mobilnett",
      "fiberbrudd",
    ],
  },
  {
    category: "Digitale hendelser",
    keywords: [
      "cyber",
      "dataangrep",
      "datainnbrudd",
      "løsepenge",
      "hacking",
      "ikt",
      "nsm",
      "tjenestenekt",
    ],
  },
  {
    category: "Ekstremvær",
    keywords: [
      "ekstremvær",
      "uvær",
      "orkan",
      "storm",
      "farevarsel",
      "styrtregn",
      "vindkast",
      "isregn",
    ],
  },
  {
    category: "Sykdommer",
    keywords: ["smitte", "epidemi", "pandemi", "utbrudd", "legionella", "influensa"],
  },
  {
    category: "Akutt forurensning",
    keywords: ["forurensning", "utslipp", "oljesøl", "kjemikalie", "gasslekkasje"],
  },
  {
    category: "Veitrafikk",
    keywords: ["trafikkulykke", "stengt vei", "tunnelbrann", "vogntog", "kolonnekjøring"],
  },
  {
    category: "Jernbane",
    keywords: ["tog", "jernbane", "avsporing", "banenor"],
  },
  {
    category: "Kriminalitet/tilsiktede handlinger",
    keywords: ["sabotasje", "trussel", "vold", "innbrudd", "skyting", "bombetrussel"],
  },
  {
    category: "Sikkerhetspolitiske hendelser",
    keywords: [
      "beredskap",
      "totalforsvar",
      "sikkerhetspolitisk",
      "drone",
      "spionasje",
      "kritisk infrastruktur",
    ],
  },
];

export function inferDsbCategoryFromText(text: string): string | undefined {
  const lower = text.toLocaleLowerCase("nb-NO");
  for (const rule of CATEGORY_KEYWORD_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return rule.category;
    }
  }
  return undefined;
}

const ORG_SUFFIX_RE =
  /\b(kommune|fylkeskommune|as|asa|ba|sa|da|ans|enk|kf|fkf|iks|sf|hf|nuf|sti|stiftelse|foretak)\b/gi;

function normalizeForMatch(text: string): string {
  return text
    .toLocaleLowerCase("nb-NO")
    .replace(/[«»"'’`(),.:;!?/\\–—-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function addNormalizedTerm(set: Set<string>, raw?: string) {
  if (!raw) return;
  const cleaned = normalizeForMatch(raw);
  if (cleaned.length >= 2) set.add(cleaned);
}

export function buildProjectRelevanceTerms(project: RosProject): string[] {
  const terms = new Set<string>();
  const rawName = project.profile.organizationName.trim();
  const isObject = project.researchMetadata?.importKind === "object";
  const isKommune = project.profile.mode === "kommune" && !isObject;

  if (rawName) {
    addNormalizedTerm(terms, rawName);
    const stripped = rawName
      .replace(ORG_SUFFIX_RE, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (stripped.length >= 2) {
      addNormalizedTerm(terms, stripped);
    }
  }

  if (isKommune) {
    const postalCity = project.researchMetadata?.postalCity?.trim();
    if (postalCity) addNormalizedTerm(terms, postalCity);
  } else if (isObject) {
    const addr = project.researchMetadata?.streetAddress?.trim();
    if (addr) {
      addNormalizedTerm(terms, addr);
      const streetOnly = addr.replace(/\s+\d+[a-zæøå]?$/i, "").trim();
      if (streetOnly.length >= 4) addNormalizedTerm(terms, streetOnly);
    }
    const city = project.researchMetadata?.postalCity?.trim();
    if (city && (!rawName || rawName.toLowerCase() === addr?.toLowerCase())) {
      addNormalizedTerm(terms, city);
    }
  }

  return Array.from(terms).filter((t) => t.length >= 2);
}

function matchesRelevanceTerm(paddedHaystack: string, term: string): boolean {
  const escaped = escapeRegExp(term);
  const boundaryEnd = term.length <= 3 ? "(?:$|[^a-zæøå0-9])" : "";
  const regex = new RegExp(`(?:^|[^a-zæøå0-9])${escaped}${boundaryEnd}`, "i");
  return regex.test(paddedHaystack);
}

export function isNewsItemRelevant(
  item: Pick<RosNewsItem, "title" | "summary">,
  terms: string[]
): boolean {
  if (terms.length === 0) return false;
  const haystack = normalizeForMatch(`${item.title} ${item.summary ?? ""}`);
  if (!haystack) return false;
  const padded = ` ${haystack} `;
  return terms.some((term) => matchesRelevanceTerm(padded, term));
}

export function getDefaultNewsContext(project: RosProject): {
  entityQuery: string;
  coreSearchTerm: string;
  relevanceTerms: string[];
  nrkSlug: string;
  nrkLabel: string;
  policeDistrict: PoliceDistrictInfo;
} {
  const nrk = resolveNrkFeedForCounty(project.researchMetadata?.countyName);
  const rawName = project.profile.organizationName.trim();
  const policeDistrict = resolvePoliceDistrict(
    project.researchMetadata?.countyName,
    project.researchMetadata?.postalCity || rawName
  );
  const isObject = project.researchMetadata?.importKind === "object";
  const relevanceTerms = buildProjectRelevanceTerms(project);

  let entityQuery = rawName;
  let coreSearchTerm = rawName
    .replace(ORG_SUFFIX_RE, " ")
    .replace(/\s+/g, " ")
    .trim() || rawName;

  if (isObject) {
    const addr = project.researchMetadata?.streetAddress?.trim();
    const city = project.researchMetadata?.postalCity?.trim();
    if (rawName && addr && rawName.toLowerCase() !== addr.toLowerCase()) {
      entityQuery = city ? `${rawName} ${city}` : rawName;
      coreSearchTerm = rawName;
    } else if (addr && city) {
      entityQuery = `${addr} ${city}`;
      coreSearchTerm = addr;
    } else if (city) {
      entityQuery = city;
      coreSearchTerm = city;
    } else if (project.researchMetadata?.countyName) {
      entityQuery = project.researchMetadata.countyName;
      coreSearchTerm = project.researchMetadata.countyName;
    }
  }

  return {
    entityQuery,
    coreSearchTerm,
    relevanceTerms,
    nrkSlug: nrk.slug,
    nrkLabel: nrk.label,
    policeDistrict,
  };
}

function stripHtml(html?: string): string {
  if (!html) return "";
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function splitGoogleNewsTitle(rawTitle: string): { title: string; source: string } {
  const cleaned = stripHtml(rawTitle);
  const idx = cleaned.lastIndexOf(" - ");
  if (idx > 6 && idx < cleaned.length - 3) {
    return {
      title: cleaned.slice(0, idx).trim(),
      source: cleaned.slice(idx + 3).trim(),
    };
  }
  return { title: cleaned, source: "Norske nyheter" };
}

function toIsoDate(raw?: string): string {
  if (!raw) return new Date().toISOString();
  const normalized = raw.includes("T") ? raw : raw.replace(" ", "T");
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) {
    const fallback = new Date(raw);
    return Number.isNaN(fallback.getTime()) ? new Date().toISOString() : fallback.toISOString();
  }
  return d.toISOString();
}

async function fetchWithTimeout(url: string, timeoutMs = 8000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

interface Rss2JsonItem {
  title?: string;
  pubDate?: string;
  link?: string;
  description?: string;
  author?: string;
}

interface Rss2JsonResponse {
  status?: string;
  items?: Rss2JsonItem[];
}

async function fetchGoogleNewsNo(
  query: string,
  limit = 10
): Promise<RosNewsItem[]> {
  const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(
    query
  )}&hl=no&gl=NO&ceid=NO:no`;
  const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(
    rssUrl
  )}`;
  const res = await fetchWithTimeout(endpoint, 8000);
  if (!res.ok) return [];
  const rawJson = await readResponseTextBounded(res);
  if (!rawJson) return [];
  const data = JSON.parse(rawJson) as Rss2JsonResponse;
  if (data.status !== "ok" || !Array.isArray(data.items)) return [];

  return data.items
    .map((item, idx): RosNewsItem | null => {
      const safeUrl = sanitizeHttpUrl(item.link);
      if (!item.title || !safeUrl) return null;
      const { title, source } = splitGoogleNewsTitle(item.title);
      const summary = stripHtml(item.description);
      return {
        id: `gn-${idx}-${title.slice(0, 20).replace(/\W+/g, "")}`,
        title,
        source: item.author?.trim() || source,
        url: safeUrl,
        publishedAt: toIsoDate(item.pubDate),
        summary:
          summary && summary !== title && !summary.startsWith(title)
            ? summary.slice(0, 220)
            : undefined,
        categoryHint: inferDsbCategoryFromText(`${title} ${summary}`),
      };
    })
    .filter((item): item is RosNewsItem => item !== null)
    .slice(0, limit);
}

async function fetchNrkRss(
  slug: string,
  feedLabel: string,
  limit = 10
): Promise<RosNewsItem[]> {
  const res = await fetchWithTimeout(`https://www.nrk.no/${slug}/toppsaker.rss`, 8000);
  if (!res.ok) return [];
  const xmlText = await readResponseTextBounded(res);
  if (!xmlText || typeof DOMParser === "undefined") return [];

  const doc = new DOMParser().parseFromString(xmlText, "application/xml");
  const itemNodes = Array.from(doc.querySelectorAll("item"));
  return itemNodes
    .map((node, idx): RosNewsItem | null => {
      const title = stripHtml(node.querySelector("title")?.textContent || "");
      const safeUrl = sanitizeHttpUrl(node.querySelector("link")?.textContent || "");
      if (!title || !safeUrl) return null;
      const pubDate = (node.querySelector("pubDate")?.textContent || "").trim();
      const desc = stripHtml(node.querySelector("description")?.textContent || "");
      return {
        id: `nrk-${slug}-${idx}-${title.slice(0, 20).replace(/\W+/g, "")}`,
        title,
        source: feedLabel,
        url: safeUrl,
        publishedAt: toIsoDate(pubDate),
        summary: desc ? desc.slice(0, 220) : undefined,
        categoryHint: inferDsbCategoryFromText(`${title} ${desc}`),
      };
    })
    .filter((item): item is RosNewsItem => item !== null)
    .slice(0, limit);
}

function deduplicateAndSort(items: RosNewsItem[]): RosNewsItem[] {
  const seen = new Set<string>();
  const unique: RosNewsItem[] = [];
  for (const item of items) {
    const key = item.title.toLocaleLowerCase("nb-NO").replace(/\s+/g, " ").trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }
  unique.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
  return unique;
}

export async function fetchPolitietDistrictNews(
  countyName?: string,
  municipalityName?: string,
  limit = 6
): Promise<{ district: PoliceDistrictInfo; items: RosNewsItem[] }> {
  const district = resolvePoliceDistrict(countyName, municipalityName);
  try {
    const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(
      district.rssUrl
    )}`;
    const res = await fetchWithTimeout(endpoint, 8000);
    if (!res.ok) return { district, items: [] };
    const rawJson = await readResponseTextBounded(res);
    if (!rawJson) return { district, items: [] };
    const data = JSON.parse(rawJson) as Rss2JsonResponse;
    if (data.status !== "ok" || !Array.isArray(data.items)) {
      return { district, items: [] };
    }

    const items = data.items
      .map((item, idx): RosNewsItem | null => {
        const safeUrl = sanitizeHttpUrl(item.link);
        const title = stripHtml(item.title);
        if (!title || !safeUrl) return null;
        const summary = stripHtml(item.description);
        return {
          id: `politiet-${district.slug || "no"}-${idx}-${title.slice(0, 18).replace(/\W+/g, "")}`,
          title,
          source: `${district.label} (politiet.no)`,
          url: safeUrl,
          publishedAt: toIsoDate(item.pubDate),
          summary: summary && summary !== title ? summary.slice(0, 220) : undefined,
          categoryHint:
            inferDsbCategoryFromText(`${title} ${summary}`) ??
            "Kriminalitet/tilsiktede handlinger",
        };
      })
      .filter((item): item is RosNewsItem => item !== null)
      .slice(0, limit);

    return { district, items };
  } catch {
    return { district, items: [] };
  }
}

export async function fetchLatestNewsForProject(
  project: RosProject,
  options?: {
    mode?: NewsFilterMode;
    customQuery?: string;
    limit?: number;
  }
): Promise<NewsFetchResult> {
  const mode: NewsFilterMode = options?.mode ?? "ros";
  const limit = options?.limit ?? 10;
  const ctx = getDefaultNewsContext(project);
  const custom = options?.customQuery?.trim() ?? "";
  const customTerms = custom
    ? normalizeForMatch(custom)
        .split(" ")
        .filter((t) => t.length >= 2)
    : [];
  const entityTerms = ctx.relevanceTerms;
  const hasEntity = entityTerms.length > 0 && Boolean(ctx.coreSearchTerm);
  const fetchedAt = new Date().toISOString();

  // Helper that strictly keeps only items relevant to the user's kommune/virksomhet/objekt
  // (and custom query when provided).
  const filterRelevant = (items: RosNewsItem[]): RosNewsItem[] => {
    if (hasEntity && customTerms.length > 0) {
      const both = items.filter(
        (item) =>
          isNewsItemRelevant(item, entityTerms) &&
          isNewsItemRelevant(item, customTerms)
      );
      if (both.length > 0) return both;
      return items.filter((item) => isNewsItemRelevant(item, customTerms));
    }
    if (hasEntity) {
      return items.filter((item) => isNewsItemRelevant(item, entityTerms));
    }
    if (customTerms.length > 0) {
      return items.filter((item) => isNewsItemRelevant(item, customTerms));
    }
    return [];
  };

  // Without an organization/municipality/object name or custom search, do not show unrelated news
  if (!hasEntity && customTerms.length === 0) {
    return {
      items: [],
      feedLabel: "Ingen valgt enhet",
      queryUsed: "",
      fetchedAt,
    };
  }

  const displayTarget = custom
    ? ctx.entityQuery
      ? `${ctx.entityQuery} · ${custom}`
      : custom
    : ctx.entityQuery;

  const quotedCore = ctx.coreSearchTerm ? `"${ctx.coreSearchTerm}"` : "";
  const searchBase = custom
    ? quotedCore
      ? `${quotedCore} ${custom}`
      : custom
    : quotedCore;

  // Direct Politiet district feed filtered strictly to the user's kommune/virksomhet/objekt
  if (mode === "politiet") {
    const policeRes = await fetchPolitietDistrictNews(
      project.researchMetadata?.countyName,
      project.researchMetadata?.postalCity || project.profile.organizationName,
      25
    );
    const filtered = deduplicateAndSort(filterRelevant(policeRes.items)).slice(
      0,
      limit
    );
    return {
      items: filtered,
      feedLabel: `${policeRes.district.label} · ${displayTarget}`,
      queryUsed: displayTarget,
      fetchedAt,
    };
  }

  // Regional NRK feed filtered strictly to the user's kommune/virksomhet/objekt
  if (mode === "nrk") {
    const nrkItems = await fetchNrkRss(ctx.nrkSlug, ctx.nrkLabel, 30);
    const filtered = deduplicateAndSort(filterRelevant(nrkItems)).slice(
      0,
      limit
    );
    return {
      items: filtered,
      feedLabel: `${ctx.nrkLabel} · ${displayTarget}`,
      queryUsed: displayTarget,
      fetchedAt,
    };
  }

  if (mode === "ros") {
    const rosQuery = `${searchBase} (beredskap OR flom OR skred OR brann OR strømbrudd OR uvær OR sikkerhet OR krise OR cyber OR ulykke)`;
    const [gnItems, policeRes] = await Promise.all([
      fetchGoogleNewsNo(rosQuery, Math.max(limit * 2, 16)),
      fetchPolitietDistrictNews(
        project.researchMetadata?.countyName,
        project.researchMetadata?.postalCity || project.profile.organizationName,
        20
      ),
    ]);
    let items = filterRelevant([...gnItems, ...policeRes.items]);

    // If too narrow with ROS keywords, widen to general entity search — still strictly filtered!
    if (items.length < 3) {
      const broader = await fetchGoogleNewsNo(
        searchBase,
        Math.max(limit * 2, 16)
      );
      items = deduplicateAndSort([...items, ...filterRelevant(broader)]).slice(
        0,
        limit
      );
    } else {
      items = deduplicateAndSort(items).slice(0, limit);
    }

    const hasRelevantPolice = filterRelevant(policeRes.items).length > 0;
    return {
      items,
      feedLabel: hasRelevantPolice
        ? `Relevante nyheter + ${policeRes.district.label} · ${displayTarget}`
        : `Relevante nyheter · ${displayTarget}`,
      queryUsed: displayTarget,
      fetchedAt,
    };
  }

  // mode === "alle" — all news strictly mentioning the user's kommune/virksomhet/objekt
  const allItems = await fetchGoogleNewsNo(
    searchBase,
    Math.max(limit * 2, 16)
  );
  const filteredAll = deduplicateAndSort(filterRelevant(allItems)).slice(
    0,
    limit
  );
  return {
    items: filteredAll,
    feedLabel: `Alle relevante nyheter · ${displayTarget}`,
    queryUsed: displayTarget,
    fetchedAt,
  };
}
