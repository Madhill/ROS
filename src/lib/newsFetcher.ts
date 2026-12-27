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

export function getDefaultNewsContext(project: RosProject): {
  entityQuery: string;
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

  let entityQuery = rawName;
  if (isObject) {
    const addr = project.researchMetadata?.streetAddress?.trim();
    const city = project.researchMetadata?.postalCity?.trim();
    if (rawName && addr && rawName.toLowerCase() !== addr.toLowerCase()) {
      entityQuery = city ? `${rawName} ${city}` : rawName;
    } else if (addr && city) {
      entityQuery = `${addr} ${city}`;
    } else if (city) {
      entityQuery = city;
    } else if (project.researchMetadata?.countyName) {
      entityQuery = project.researchMetadata.countyName;
    }
  }

  return {
    entityQuery,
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
  const baseQuery = custom || ctx.entityQuery;
  const fetchedAt = new Date().toISOString();

  // Direct Politiet district feed if requested
  if (mode === "politiet") {
    const policeRes = await fetchPolitietDistrictNews(
      project.researchMetadata?.countyName,
      project.researchMetadata?.postalCity || project.profile.organizationName,
      limit
    );
    return {
      items: deduplicateAndSort(policeRes.items),
      feedLabel: `${policeRes.district.label} · politiet.no/siste-nytt`,
      queryUsed: policeRes.district.label,
      fetchedAt,
    };
  }

  // Direct NRK feed if requested or if no org/query exists yet
  if (mode === "nrk" || !baseQuery) {
    const nrkItems = await fetchNrkRss(ctx.nrkSlug, ctx.nrkLabel, limit);
    return {
      items: deduplicateAndSort(nrkItems),
      feedLabel: ctx.nrkLabel,
      queryUsed: ctx.nrkLabel,
      fetchedAt,
    };
  }

  if (mode === "ros") {
    const rosQuery = `${baseQuery} (beredskap OR flom OR skred OR brann OR strømbrudd OR uvær OR sikkerhet OR krise OR cyber OR ulykke)`;
    const [gnItems, policeRes] = await Promise.all([
      fetchGoogleNewsNo(rosQuery, limit),
      fetchPolitietDistrictNews(
        project.researchMetadata?.countyName,
        project.researchMetadata?.postalCity || project.profile.organizationName,
        4
      ),
    ]);
    let items = [...gnItems, ...policeRes.items];

    // If too narrow, widen to general entity query
    if (items.length < 3) {
      const broader = await fetchGoogleNewsNo(baseQuery, limit);
      items = deduplicateAndSort([...items, ...broader]);
    } else {
      items = deduplicateAndSort(items);
    }

    if (items.length > 0) {
      return {
        items,
        feedLabel:
          policeRes.items.length > 0
            ? `Google News NO + ${policeRes.district.label} · ${baseQuery}`
            : `Google News NO · ${baseQuery}`,
        queryUsed: baseQuery,
        fetchedAt,
      };
    }

    // Fallback to NRK regional/national RSS
    const nrkFallback = await fetchNrkRss(ctx.nrkSlug, ctx.nrkLabel, limit);
    return {
      items: deduplicateAndSort(nrkFallback),
      feedLabel: ctx.nrkLabel,
      queryUsed: ctx.nrkLabel,
      fetchedAt,
      usedFallback: true,
    };
  }

  // mode === "alle"
  const allItems = await fetchGoogleNewsNo(baseQuery, limit);
  if (allItems.length > 0) {
    return {
      items: deduplicateAndSort(allItems),
      feedLabel: `Google News NO · ${baseQuery}`,
      queryUsed: baseQuery,
      fetchedAt,
    };
  }

  const nrkFallback = await fetchNrkRss(ctx.nrkSlug, ctx.nrkLabel, limit);
  return {
    items: deduplicateAndSort(nrkFallback),
    feedLabel: ctx.nrkLabel,
    queryUsed: ctx.nrkLabel,
    fetchedAt,
    usedFallback: true,
  };
}
