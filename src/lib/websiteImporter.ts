import { AnalysisMode, RosNewsItem, SizeProfile } from "@/types/ros";
import { fetchPolitietDistrictNews } from "@/lib/newsFetcher";
import { isPrivateOrReservedHost, readResponseTextBounded } from "@/lib/security";
import {
  DSB_EXAMPLE_GOALS_KOMMUNE,
  DSB_EXAMPLE_GOALS_VIRKSOMHET,
} from "@/data/dsbReference";

export interface ResearchStepStatus {
  id: string;
  label: string;
  state: "pending" | "loading" | "done" | "skipped";
  detail?: string;
}

export interface SubUnitSummary {
  name: string;
  municipality?: string;
  employees?: number;
}

export interface ImportedOrgDraft {
  sourceUrl: string;
  domain: string;
  mode: AnalysisMode;
  organizationName: string;
  sizeProfile: SizeProfile;
  populationOrSizeNote: string;
  analysisTitle: string;
  responsibleLead: string;
  background: string;
  goals: string;
  guidelines: string;
  geographyAndNature: string;
  demographics: string;
  criticalSupplyLines: string;
  businessAndActivities: string;
  totalDefense: string;
  externalFactors: string;
  orgNumber?: string;
  industry?: string;
  municipalityCode?: string;
  municipalityLocation?: string;
  countyName?: string;
  population?: number;
  populationYear?: string;
  areaKm2?: number;
  landAreaKm2?: number;
  densityPerKm2?: number;
  employees?: number;
  leaderName?: string;
  leaderRole?: string;
  neighborMunicipalities: string[];
  subUnits: SubUnitSummary[];
  subUnitCount?: number;
  wikipediaExtract?: string;
  nveFloodLevel?: number;
  nveFloodText?: string;
  nveLandslideLevel?: number;
  nveLandslideText?: string;
  policeDistrictName?: string;
  policeDistrictUrl?: string;
  policeNews?: RosNewsItem[];
  websiteTitle?: string;
  websiteDescription?: string;
  sourcesUsed: string[];
  warning?: string;
}

export type NormalizedUrlResult =
  | { ok: true; url: string; domain: string }
  | { ok: false; error: string };

export type NormalizedOrgNumberResult =
  | { ok: true; orgNumber: string }
  | { ok: false; error: string };

export function normalizeOrgNumber(raw: string): NormalizedOrgNumberResult {
  const cleaned = raw
    .trim()
    .replace(/^NO/i, "")
    .replace(/MVA$/i, "")
    .replace(/[\s.-]+/g, "");
  if (!/^\d{9}$/.test(cleaned)) {
    return {
      ok: false,
      error: "Ugyldig organisasjonsnummer. Skriv inn 9 siffer (f.eks. 964 338 531).",
    };
  }
  return { ok: true, orgNumber: cleaned };
}

export function isLikelyOrgNumber(raw: string): boolean {
  const cleaned = raw
    .trim()
    .replace(/^NO/i, "")
    .replace(/MVA$/i, "")
    .replace(/[\s.-]+/g, "");
  return /^\d{9}$/.test(cleaned);
}

export function normalizeWebsiteUrl(raw: string): NormalizedUrlResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: "Skriv inn en nettadresse (URL), f.eks. bergen.kommune.no." };
  }

  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : trimmed.includes("://")
    ? trimmed
    : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    return {
      ok: false,
      error: "Ugyldig nettadresse. Bruk formatet https://www.kommune.no eller firmanavn.no.",
    };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      ok: false,
      error: "Kun http:// og https:// nettadresser støttes.",
    };
  }

  const host = parsed.hostname.toLowerCase();
  if (!host || isPrivateOrReservedHost(host) || !host.includes(".")) {
    return {
      ok: false,
      error:
        "Skriv inn et gyldig offentlig domene (private/interne adresser er blokkert av sikkerhetshensyn).",
    };
  }

  const domain = host.replace(/^www\./, "");
  return { ok: true, url: parsed.toString(), domain };
}

function capitalizeWord(word: string): string {
  if (!word) return "";
  return word.charAt(0).toLocaleUpperCase("nb-NO") + word.slice(1);
}

function formatSlugName(slug: string): string {
  return slug
    .split(/[-_]+/)
    .filter(Boolean)
    .map(capitalizeWord)
    .join("-");
}

function formatPlaceName(raw: string): string {
  return raw
    .toLocaleLowerCase("nb-NO")
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => formatSlugName(part))
    .join(" ");
}

export function inferFromDomain(domain: string): {
  mode: AnalysisMode;
  guessedName: string;
  searchQuery: string;
  municipalityGuess?: string;
} {
  const parts = domain.split(".");
  if (domain.endsWith(".kommune.no") || domain.includes("kommune")) {
    const muniSlug =
      domain.endsWith(".kommune.no") && parts.length >= 3
        ? parts[parts.length - 3]
        : parts[0].replace(/kommune/gi, "");
    const formatted = formatSlugName(muniSlug || parts[0]);
    const name = `${formatted} kommune`;
    return {
      mode: "kommune",
      guessedName: name,
      searchQuery: name,
      municipalityGuess: formatted,
    };
  }

  const brandSlug = parts.length >= 2 ? parts[parts.length - 2] : parts[0];
  const guessedName = formatSlugName(brandSlug).replace(/-/g, " ");
  return {
    mode: "virksomhet",
    guessedName,
    searchQuery: guessedName,
  };
}

interface WebsiteMetaResult {
  title?: string;
  siteName?: string;
  description?: string;
  excerpt?: string;
}

async function fetchWithTimeout(
  url: string,
  timeoutMs = 8000,
  init?: RequestInit
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWebsiteMeta(url: string): Promise<WebsiteMetaResult | null> {
  // Primary: AllOrigins CORS proxy + safe DOMParser text extraction
  try {
    const res = await fetchWithTimeout(
      `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
      8000
    );
    if (res.ok) {
      const rawJson = await readResponseTextBounded(res);
      if (!rawJson) return null;
      const payload = JSON.parse(rawJson) as { contents?: string };
      const html = payload?.contents;
      if (html && typeof html === "string" && html.trim().length > 0) {
        const doc = new DOMParser().parseFromString(html, "text/html");
        const title = doc.querySelector("title")?.textContent?.trim();
        const ogTitle = doc
          .querySelector('meta[property="og:title"]')
          ?.getAttribute("content")
          ?.trim();
        const siteName = doc
          .querySelector('meta[property="og:site_name"]')
          ?.getAttribute("content")
          ?.trim();
        const metaDesc = doc
          .querySelector('meta[name="description"]')
          ?.getAttribute("content")
          ?.trim();
        const ogDesc = doc
          .querySelector('meta[property="og:description"]')
          ?.getAttribute("content")
          ?.trim();
        const paragraphs = Array.from(doc.querySelectorAll("main p, article p, p"))
          .map((p) => p.textContent?.replace(/\s+/g, " ").trim() ?? "")
          .filter((txt) => txt.length >= 45 && txt.length <= 420);

        const resolvedTitle = ogTitle || title;
        const resolvedDesc = ogDesc || metaDesc;
        if (resolvedTitle || siteName || resolvedDesc || paragraphs[0]) {
          return {
            title: resolvedTitle,
            siteName,
            description: resolvedDesc,
            excerpt: paragraphs[0],
          };
        }
      }
    }
  } catch {
    // Fall through to secondary reader
  }

  // Fallback: r.jina.ai text reader
  try {
    const res = await fetchWithTimeout(`https://r.jina.ai/${url}`, 8000);
    if (res.ok) {
      const text = await readResponseTextBounded(res);
      if (!text) return null;
      const titleMatch = text.match(/^Title:\s*(.+)$/m);
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(
          (l) =>
            l.length >= 50 &&
            l.length <= 360 &&
            !l.startsWith("Title:") &&
            !l.startsWith("URL Source:") &&
            !l.startsWith("Markdown Content:") &&
            !l.startsWith("![") &&
            !l.startsWith("[") &&
            !l.startsWith("#")
        );
      if (titleMatch?.[1] || lines[0]) {
        return {
          title: titleMatch?.[1]?.trim(),
          description: lines[0],
        };
      }
    }
  } catch {
    // Ignore fallback errors
  }

  return null;
}

interface BrregEnhet {
  organisasjonsnummer?: string;
  navn?: string;
  organisasjonsform?: { kode?: string; beskrivelse?: string };
  hjemmeside?: string;
  epostadresse?: string;
  telefon?: string;
  stiftelsesdato?: string;
  antallAnsatte?: number;
  naeringskode1?: { kode?: string; beskrivelse?: string };
  naeringskode2?: { kode?: string; beskrivelse?: string };
  forretningsadresse?: {
    kommune?: string;
    kommunenummer?: string;
    poststed?: string;
    adresse?: string[];
  };
  aktivitet?: string[];
  vedtektsfestetFormaal?: string[];
}

interface BrregRollerResponse {
  rollegrupper?: {
    type?: { kode?: string; beskrivelse?: string };
    roller?: {
      avregistrert?: boolean;
      type?: { kode?: string; beskrivelse?: string };
      person?: {
        navn?: { fornavn?: string; mellomnavn?: string; etternavn?: string };
      };
    }[];
  }[];
}

interface BrregUnderenhetResponse {
  _embedded?: {
    underenheter?: {
      navn?: string;
      antallAnsatte?: number;
      beliggenhetsadresse?: {
        kommune?: string;
        kommunenummer?: string;
      };
    }[];
  };
  page?: {
    totalElements?: number;
  };
}

function formatBrregName(rawName: string, isKommune: boolean): string {
  const lower = rawName.toLocaleLowerCase("nb-NO");
  const words = lower.split(/\s+/).filter(Boolean);
  const formatted = words
    .map((w, idx) => {
      if (idx > 0 && (w === "kommune" || w === "og" || w === "i" || w === "for" || w === "av")) {
        return w;
      }
      if (w === "as" || w === "asa" || w === "iks" || w === "sf" || w === "ba" || w === "sa") {
        return w.toUpperCase();
      }
      return formatSlugName(w);
    })
    .join(" ");
  if (isKommune && !formatted.toLowerCase().includes("kommune")) {
    return `${formatted} kommune`;
  }
  return formatted;
}

export interface BrregCompanySearchHit {
  orgNumber: string;
  name: string;
  orgForm?: string;
  city?: string;
  industry?: string;
  employees?: number;
}

export async function searchBrregCompaniesByName(
  query: string,
  excludeMunicipalities = true
): Promise<BrregCompanySearchHit[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  try {
    const res = await fetchWithTimeout(
      `https://data.brreg.no/enhetsregisteret/api/enheter?navn=${encodeURIComponent(
        trimmed
      )}&size=15`,
      8000
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      _embedded?: { enheter?: BrregEnhet[] };
    };
    const list = data?._embedded?.enheter ?? [];
    return list
      .filter((e) => {
        if (!e.organisasjonsnummer || !e.navn) return false;
        const formCode = e.organisasjonsform?.kode ?? "";
        if (excludeMunicipalities && (formCode === "KOMM" || formCode === "FYLK")) {
          return false;
        }
        return true;
      })
      .slice(0, 10)
      .map((e) => ({
        orgNumber: e.organisasjonsnummer!,
        name: e.navn!,
        orgForm: e.organisasjonsform?.kode,
        city:
          e.forretningsadresse?.poststed ||
          e.forretningsadresse?.kommune,
        industry: e.naeringskode1?.beskrivelse,
        employees: typeof e.antallAnsatte === "number" ? e.antallAnsatte : undefined,
      }));
  } catch {
    return [];
  }
}

async function fetchBrregEntity(
  searchQuery: string,
  domain: string,
  inferredMode: AnalysisMode
): Promise<BrregEnhet | null> {
  try {
    const res = await fetchWithTimeout(
      `https://data.brreg.no/enhetsregisteret/api/enheter?navn=${encodeURIComponent(
        searchQuery
      )}&size=8`,
      8000
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      _embedded?: { enheter?: BrregEnhet[] };
    };
    const list = data?._embedded?.enheter ?? [];
    if (list.length === 0) return null;

    const cleanHost = domain.replace(/^www\./, "").toLowerCase();
    const byWebsite = list.find((e) =>
      (e.hjemmeside ?? "").toLowerCase().includes(cleanHost)
    );
    if (byWebsite) return byWebsite;

    if (inferredMode === "kommune") {
      const byKomm = list.find((e) => e.organisasjonsform?.kode === "KOMM");
      if (byKomm) return byKomm;
    }

    return list[0];
  } catch {
    return null;
  }
}

async function fetchBrregByOrgNumber(orgNumber: string): Promise<BrregEnhet | null> {
  try {
    const res = await fetchWithTimeout(
      `https://data.brreg.no/enhetsregisteret/api/enheter/${orgNumber}`,
      8000
    );
    if (res.ok) {
      return (await res.json()) as BrregEnhet;
    }

    // Fallback to underenheter if the 9-digit number belongs to a sub-unit
    const subRes = await fetchWithTimeout(
      `https://data.brreg.no/enhetsregisteret/api/underenheter/${orgNumber}`,
      8000
    );
    if (!subRes.ok) return null;
    const subData = (await subRes.json()) as BrregEnhet & {
      overordnetEnhet?: string;
      beliggenhetsadresse?: BrregEnhet["forretningsadresse"];
    };
    if (subData.overordnetEnhet) {
      const parentRes = await fetchWithTimeout(
        `https://data.brreg.no/enhetsregisteret/api/enheter/${subData.overordnetEnhet}`,
        8000
      );
      if (parentRes.ok) {
        return (await parentRes.json()) as BrregEnhet;
      }
    }
    return {
      ...subData,
      forretningsadresse: subData.forretningsadresse ?? subData.beliggenhetsadresse,
    };
  } catch {
    return null;
  }
}

async function fetchBrregDetails(orgNumber: string): Promise<{
  leaderName?: string;
  leaderRole?: string;
  subUnits: SubUnitSummary[];
  subUnitCount?: number;
}> {
  const [rolesOutcome, subOutcome] = await Promise.allSettled([
    fetchWithTimeout(
      `https://data.brreg.no/enhetsregisteret/api/enheter/${orgNumber}/roller`,
      8000
    ),
    fetchWithTimeout(
      `https://data.brreg.no/enhetsregisteret/api/underenheter?overordnetEnhet=${orgNumber}&size=12`,
      8000
    ),
  ]);

  let leaderName: string | undefined;
  let leaderRole: string | undefined;

  if (rolesOutcome.status === "fulfilled" && rolesOutcome.value.ok) {
    try {
      const rolesJson = (await rolesOutcome.value.json()) as BrregRollerResponse;
      const allRoles = (rolesJson.rollegrupper ?? []).flatMap((g) => g.roller ?? []);
      const preferred =
        allRoles.find((r) => !r.avregistrert && r.type?.kode === "DAGL" && r.person?.navn) ??
        allRoles.find((r) => !r.avregistrert && r.type?.kode === "LEDE" && r.person?.navn);
      if (preferred?.person?.navn) {
        const { fornavn, mellomnavn, etternavn } = preferred.person.navn;
        leaderName = [fornavn, mellomnavn, etternavn].filter(Boolean).join(" ").trim();
        leaderRole = preferred.type?.beskrivelse || "Daglig leder";
      }
    } catch {
      // Ignore JSON errors
    }
  }

  let subUnits: SubUnitSummary[] = [];
  let subUnitCount: number | undefined;

  if (subOutcome.status === "fulfilled" && subOutcome.value.ok) {
    try {
      const subJson = (await subOutcome.value.json()) as BrregUnderenhetResponse;
      subUnitCount = subJson.page?.totalElements;
      subUnits = (subJson._embedded?.underenheter ?? [])
        .filter((u) => Boolean(u.navn))
        .map((u) => ({
          name: u.navn!,
          municipality: u.beliggenhetsadresse?.kommune
            ? formatPlaceName(u.beliggenhetsadresse.kommune)
            : undefined,
          employees: u.antallAnsatte,
        }));
    } catch {
      // Ignore JSON errors
    }
  }

  return { leaderName, leaderRole, subUnits, subUnitCount };
}

interface KartverketKommune {
  kommunenummer?: string;
  kommunenavnNorsk?: string;
  fylkesnavn?: string;
  samiskForvaltningsomrade?: boolean;
}

async function fetchKartverketInfo(
  municipalityCode?: string,
  municipalityName?: string
): Promise<{
  municipalityCode?: string;
  municipalityName?: string;
  countyName?: string;
  samiskArea?: boolean;
  neighbors: string[];
} | null> {
  try {
    let kommune: KartverketKommune | null = null;

    if (municipalityCode) {
      const res = await fetchWithTimeout(
        `https://api.kartverket.no/kommuneinfo/v1/kommuner/${encodeURIComponent(
          municipalityCode
        )}`,
        8000
      );
      if (res.ok) {
        kommune = (await res.json()) as KartverketKommune;
      }
    } else if (municipalityName) {
      const res = await fetchWithTimeout(
        `https://api.kartverket.no/kommuneinfo/v1/sok?knavn=${encodeURIComponent(
          municipalityName
        )}`,
        8000
      );
      if (res.ok) {
        const data = (await res.json()) as { kommuner?: KartverketKommune[] };
        kommune = data.kommuner?.[0] ?? null;
      }
    }

    if (!kommune?.kommunenummer) return null;

    let neighbors: string[] = [];
    try {
      const nRes = await fetchWithTimeout(
        `https://api.kartverket.no/kommuneinfo/v1/kommuner/${kommune.kommunenummer}/nabokommuner`,
        8000
      );
      if (nRes.ok) {
        const list = (await nRes.json()) as { kommunenavnNorsk?: string; kommunenavn?: string }[];
        neighbors = list
          .map((n) => n.kommunenavnNorsk || n.kommunenavn || "")
          .filter(Boolean);
      }
    } catch {
      // Ignore neighbor error
    }

    return {
      municipalityCode: kommune.kommunenummer,
      municipalityName: kommune.kommunenavnNorsk,
      countyName: kommune.fylkesnavn,
      samiskArea: kommune.samiskForvaltningsomrade,
      neighbors,
    };
  } catch {
    return null;
  }
}

async function fetchSsbMunicipalityStats(municipalityCode: string): Promise<{
  population?: number;
  areaKm2?: number;
  landAreaKm2?: number;
  densityPerKm2?: number;
  year?: string;
} | null> {
  try {
    const res = await fetchWithTimeout("https://data.ssb.no/api/v0/no/table/11342", 8000, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: [
          { code: "Region", selection: { filter: "item", values: [municipalityCode] } },
          {
            code: "ContentsCode",
            selection: {
              filter: "item",
              values: ["Folkemengde", "ArealKm2", "LandArealKm2", "FolkeLandArealKm2"],
            },
          },
          { code: "Tid", selection: { filter: "top", values: ["1"] } },
        ],
        response: { format: "json-stat2" },
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      value?: (number | null)[];
      dimension?: {
        Tid?: {
          category?: {
            label?: Record<string, string>;
          };
        };
      };
    };
    const vals = data.value ?? [];
    const yearLabels = Object.values(data.dimension?.Tid?.category?.label ?? {});
    const population = typeof vals[0] === "number" ? vals[0] : undefined;
    const areaKm2 = typeof vals[1] === "number" ? vals[1] : undefined;
    const landAreaKm2 = typeof vals[2] === "number" ? vals[2] : undefined;
    const densityPerKm2 = typeof vals[3] === "number" ? vals[3] : undefined;

    if (population === undefined && areaKm2 === undefined) return null;
    return {
      population,
      areaKm2,
      landAreaKm2,
      densityPerKm2,
      year: yearLabels[0],
    };
  } catch {
    return null;
  }
}

async function fetchWikipediaExtract(queryTitle: string): Promise<string | undefined> {
  try {
    const searchRes = await fetchWithTimeout(
      `https://no.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        queryTitle
      )}&srlimit=2&format=json&origin=*`,
      8000
    );
    if (!searchRes.ok) return undefined;
    const searchData = (await searchRes.json()) as {
      query?: { search?: { title?: string }[] };
    };
    const hitTitle = searchData.query?.search?.[0]?.title;
    if (!hitTitle) return undefined;

    const extractRes = await fetchWithTimeout(
      `https://no.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&titles=${encodeURIComponent(
        hitTitle
      )}&format=json&origin=*`,
      8000
    );
    if (!extractRes.ok) return undefined;
    const extractData = (await extractRes.json()) as {
      query?: { pages?: Record<string, { extract?: string }> };
    };
    const page = Object.values(extractData.query?.pages ?? {})[0];
    const text = page?.extract?.replace(/\s+/g, " ").trim();
    if (!text) return undefined;
    return text.length > 520 ? `${text.slice(0, 517).trim()}…` : text;
  } catch {
    return undefined;
  }
}

async function fetchNveWarnings(municipalityCode: string): Promise<{
  floodLevel?: number;
  floodText?: string;
  landslideLevel?: number;
  landslideText?: string;
} | null> {
  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const [floodOutcome, slideOutcome] = await Promise.allSettled([
    fetchWithTimeout(
      `https://api01.nve.no/hydrology/forecast/flood/v1.0.10/api/Warning/Municipality/${municipalityCode}/1/${today}/${tomorrow}`,
      8000
    ),
    fetchWithTimeout(
      `https://api01.nve.no/hydrology/forecast/landslide/v1.0.10/api/Warning/Municipality/${municipalityCode}/1/${today}/${tomorrow}`,
      8000
    ),
  ]);

  let floodLevel: number | undefined;
  let floodText: string | undefined;
  let landslideLevel: number | undefined;
  let landslideText: string | undefined;

  if (floodOutcome.status === "fulfilled" && floodOutcome.value.ok) {
    try {
      const arr = (await floodOutcome.value.json()) as {
        ActivityLevel?: string | number | null;
        MainText?: string | null;
      }[];
      const first = arr[0];
      if (first) {
        const lvl = Number(first.ActivityLevel);
        if (Number.isFinite(lvl) && lvl > 0) floodLevel = lvl;
        if (first.MainText) floodText = first.MainText.trim();
      }
    } catch {
      // Ignore JSON errors
    }
  }

  if (slideOutcome.status === "fulfilled" && slideOutcome.value.ok) {
    try {
      const arr = (await slideOutcome.value.json()) as {
        ActivityLevel?: string | number | null;
        MainText?: string | null;
      }[];
      const first = arr[0];
      if (first) {
        const lvl = Number(first.ActivityLevel);
        if (Number.isFinite(lvl) && lvl > 0) landslideLevel = lvl;
        if (first.MainText) landslideText = first.MainText.trim();
      }
    } catch {
      // Ignore JSON errors
    }
  }

  if (
    floodLevel === undefined &&
    landslideLevel === undefined &&
    !floodText &&
    !landslideText
  ) {
    return null;
  }
  return { floodLevel, floodText, landslideLevel, landslideText };
}

function estimateSizeProfile(
  mode: AnalysisMode,
  population?: number,
  employees?: number
): SizeProfile {
  if (mode === "kommune") {
    if (typeof population === "number" && population > 0) {
      if (population >= 45000) return "stor";
      if (population >= 3500) return "middels";
      return "liten";
    }
    if (typeof employees === "number" && employees > 0) {
      if (employees >= 2500) return "stor";
      if (employees >= 300) return "middels";
      return "liten";
    }
    return "middels";
  }

  if (typeof employees === "number" && employees > 0) {
    if (employees >= 500) return "stor";
    if (employees >= 50) return "middels";
    return "liten";
  }
  return "middels";
}

function pickCleanOrgName(
  meta: WebsiteMetaResult | null,
  brreg: BrregEnhet | null,
  inferredMode: AnalysisMode,
  guessedName: string
): string {
  if (brreg?.navn) {
    const isKomm = brreg.organisasjonsform?.kode === "KOMM" || inferredMode === "kommune";
    return formatBrregName(brreg.navn, isKomm);
  }
  if (meta?.siteName && meta.siteName.length <= 60) {
    return meta.siteName;
  }
  if (meta?.title) {
    const firstChunk = meta.title.split(/\s+[|\-–—·:]\s+/)[0]?.trim();
    if (firstChunk && firstChunk.length >= 2 && firstChunk.length <= 55) {
      return firstChunk;
    }
  }
  return guessedName;
}

export async function fetchOrganizationFromUrl(
  rawUrl: string,
  onStepUpdate?: (steps: ResearchStepStatus[]) => void
): Promise<ImportedOrgDraft> {
  if (isLikelyOrgNumber(rawUrl)) {
    return fetchOrganizationFromOrgNumber(rawUrl, onStepUpdate);
  }

  const norm = normalizeWebsiteUrl(rawUrl);
  if (!norm.ok) {
    throw new Error(norm.error);
  }

  const { url, domain } = norm;
  const inferred = inferFromDomain(domain);

  const steps: ResearchStepStatus[] = [
    { id: "website", label: `Nettsted (${domain})`, state: "loading" },
    { id: "brreg", label: "Brønnøysundregistrene (Enhetsregisteret)", state: "loading" },
    { id: "kartverket", label: "Kartverket Kommuneinfo", state: "pending" },
    { id: "ssb", label: "Statistisk sentralbyrå (SSB)", state: "pending" },
    { id: "nve-wiki", label: "NVE Varsom & Norsk Wikipedia", state: "pending" },
  ];
  const emit = () => onStepUpdate?.(steps.map((s) => ({ ...s })));
  const setStep = (
    id: string,
    state: ResearchStepStatus["state"],
    detail?: string
  ) => {
    const item = steps.find((s) => s.id === id);
    if (item) {
      item.state = state;
      if (detail !== undefined) item.detail = detail;
    }
    emit();
  };

  emit();

  // Phase 1: Website + Brreg main search
  const [metaOutcome, brregOutcome] = await Promise.allSettled([
    fetchWebsiteMeta(url),
    fetchBrregEntity(inferred.searchQuery, domain, inferred.mode),
  ]);

  const meta = metaOutcome.status === "fulfilled" ? metaOutcome.value : null;
  const brreg = brregOutcome.status === "fulfilled" ? brregOutcome.value : null;

  setStep(
    "website",
    meta ? "done" : "skipped",
    meta ? meta.siteName || meta.title || "Metadata hentet" : "Blokkert eller utilgjengelig"
  );
  setStep(
    "brreg",
    brreg ? "done" : "skipped",
    brreg ? `Org.nr. ${brreg.organisasjonsnummer}` : "Ingen eksakt treff"
  );

  const isKommune =
    brreg?.organisasjonsform?.kode === "KOMM" ||
    inferred.mode === "kommune" ||
    Boolean(meta?.title?.toLowerCase().includes("kommune"));
  const mode: AnalysisMode = isKommune ? "kommune" : "virksomhet";
  const organizationName = pickCleanOrgName(meta, brreg, mode, inferred.guessedName);

  return completeResearchDraft({
    url,
    domain,
    meta,
    brreg,
    mode,
    organizationName,
    municipalityGuess: inferred.municipalityGuess,
    setStep,
  });
}

export async function fetchOrganizationFromOrgNumber(
  rawOrgNumber: string,
  onStepUpdate?: (steps: ResearchStepStatus[]) => void
): Promise<ImportedOrgDraft> {
  const normOrg = normalizeOrgNumber(rawOrgNumber);
  if (!normOrg.ok) {
    throw new Error(normOrg.error);
  }
  const { orgNumber } = normOrg;

  const steps: ResearchStepStatus[] = [
    { id: "brreg", label: `Brønnøysundregistrene (${orgNumber})`, state: "loading" },
    { id: "website", label: "Nettsted registrert i Brreg", state: "pending" },
    { id: "kartverket", label: "Kartverket Kommuneinfo", state: "pending" },
    { id: "ssb", label: "Statistisk sentralbyrå (SSB)", state: "pending" },
    { id: "nve-wiki", label: "NVE Varsom & Norsk Wikipedia", state: "pending" },
  ];
  const emit = () => onStepUpdate?.(steps.map((s) => ({ ...s })));
  const setStep = (
    id: string,
    state: ResearchStepStatus["state"],
    detail?: string
  ) => {
    const item = steps.find((s) => s.id === id);
    if (item) {
      item.state = state;
      if (detail !== undefined) item.detail = detail;
    }
    emit();
  };

  emit();

  const brreg = await fetchBrregByOrgNumber(orgNumber);
  if (!brreg) {
    setStep("brreg", "skipped", "Ikke funnet");
    throw new Error(
      `Fant ingen kommune eller virksomhet med organisasjonsnummer ${orgNumber} i Brønnøysundregistrene.`
    );
  }

  setStep(
    "brreg",
    "done",
    `${brreg.navn ?? orgNumber} (${brreg.organisasjonsform?.kode ?? "Enhet"})`
  );

  // Check if Brreg lists an official homepage we can also inspect
  let url = `https://virksomhet.brreg.no/nb/oppslag/enheter/${orgNumber}`;
  let domain = `Org.nr. ${orgNumber}`;
  let meta: WebsiteMetaResult | null = null;

  if (brreg.hjemmeside) {
    const webNorm = normalizeWebsiteUrl(brreg.hjemmeside);
    if (webNorm.ok) {
      url = webNorm.url;
      domain = webNorm.domain;
      setStep("website", "loading", domain);
      meta = await fetchWebsiteMeta(url);
      setStep(
        "website",
        meta ? "done" : "skipped",
        meta ? meta.siteName || meta.title || "Metadata hentet" : "Utilgjengelig"
      );
    } else {
      setStep("website", "skipped", "Ugyldig nettadresse i Brreg");
    }
  } else {
    setStep("website", "skipped", "Ingen nettsted registrert i Brreg");
  }

  const isKommune = brreg.organisasjonsform?.kode === "KOMM";
  const mode: AnalysisMode = isKommune ? "kommune" : "virksomhet";
  const organizationName = brreg.navn
    ? formatBrregName(brreg.navn, isKommune)
    : `Org.nr. ${orgNumber}`;

  return completeResearchDraft({
    url,
    domain,
    meta,
    brreg,
    mode,
    organizationName,
    municipalityGuess: brreg.forretningsadresse?.kommune
      ? formatPlaceName(brreg.forretningsadresse.kommune)
      : undefined,
    setStep,
  });
}

async function completeResearchDraft(params: {
  url: string;
  domain: string;
  meta: WebsiteMetaResult | null;
  brreg: BrregEnhet | null;
  mode: AnalysisMode;
  organizationName: string;
  municipalityGuess?: string;
  setStep: (id: string, state: ResearchStepStatus["state"], detail?: string) => void;
}): Promise<ImportedOrgDraft> {
  const { url, domain, meta, brreg, mode, organizationName, municipalityGuess, setStep } =
    params;
  const isKommune = mode === "kommune";

  // Phase 2: Deep Brreg details + Kartverket + Wikipedia
  setStep("kartverket", "loading");
  setStep("nve-wiki", "loading");

  const muniCodeFromBrreg = brreg?.forretningsadresse?.kommunenummer;
  const muniNameGuess =
    brreg?.forretningsadresse?.kommune ||
    (isKommune ? organizationName.replace(/\s+kommune$/i, "") : municipalityGuess);

  const wikiQuery = isKommune
    ? organizationName.replace(/\s+kommune$/i, "")
    : organizationName.replace(/\s+(AS|ASA|SF|IKS|SA)$/i, "");

  const [brregDetailsOutcome, kartverketOutcome, wikiOutcome] = await Promise.allSettled([
    brreg?.organisasjonsnummer
      ? fetchBrregDetails(brreg.organisasjonsnummer)
      : Promise.resolve({
          leaderName: undefined,
          leaderRole: undefined,
          subUnits: [] as SubUnitSummary[],
          subUnitCount: undefined,
        }),
    fetchKartverketInfo(muniCodeFromBrreg, muniNameGuess),
    fetchWikipediaExtract(wikiQuery),
  ]);

  const brregDetails =
    brregDetailsOutcome.status === "fulfilled"
      ? brregDetailsOutcome.value
      : { subUnits: [] as SubUnitSummary[] };
  const kartverket =
    kartverketOutcome.status === "fulfilled" ? kartverketOutcome.value : null;
  const wikipediaExtract =
    wikiOutcome.status === "fulfilled" ? wikiOutcome.value : undefined;

  const resolvedMuniCode = kartverket?.municipalityCode || muniCodeFromBrreg;
  setStep(
    "kartverket",
    kartverket ? "done" : "skipped",
    kartverket
      ? `${kartverket.municipalityName} (${kartverket.countyName})`
      : "Ikke relevant / ikke funnet"
  );

  // Phase 3: SSB Tabell 11342 + NVE Varsom + Politiet distriktsnyheter (politiet.no/siste-nytt)
  let ssbStats: Awaited<ReturnType<typeof fetchSsbMunicipalityStats>> = null;
  let nveWarnings: Awaited<ReturnType<typeof fetchNveWarnings>> = null;
  let policeRes: Awaited<ReturnType<typeof fetchPolitietDistrictNews>> | null = null;

  const policePromise = fetchPolitietDistrictNews(
    kartverket?.countyName,
    kartverket?.municipalityName || muniNameGuess,
    6
  );

  if (resolvedMuniCode) {
    setStep("ssb", "loading");
    const [ssbOutcome, nveOutcome, policeOutcome] = await Promise.allSettled([
      fetchSsbMunicipalityStats(resolvedMuniCode),
      fetchNveWarnings(resolvedMuniCode),
      policePromise,
    ]);
    ssbStats = ssbOutcome.status === "fulfilled" ? ssbOutcome.value : null;
    nveWarnings = nveOutcome.status === "fulfilled" ? nveOutcome.value : null;
    policeRes = policeOutcome.status === "fulfilled" ? policeOutcome.value : null;

    setStep(
      "ssb",
      ssbStats ? "done" : "skipped",
      ssbStats?.population
        ? `${ssbStats.population.toLocaleString("nb-NO")} innb. (${ssbStats.year ?? "siste"})`
        : "Ingen tall"
    );
    setStep(
      "nve-wiki",
      nveWarnings || wikipediaExtract || (policeRes && policeRes.items.length > 0)
        ? "done"
        : "skipped",
      [
        nveWarnings ? "NVE Varsom" : null,
        policeRes && policeRes.items.length > 0 ? policeRes.district.label : null,
        wikipediaExtract ? "Wikipedia" : null,
      ]
        .filter(Boolean)
        .join(" + ") || "Ingen treff"
    );
  } else {
    setStep("ssb", "skipped", "Krever kommunenummer");
    policeRes = await policePromise.catch(() => null);
    setStep(
      "nve-wiki",
      wikipediaExtract || (policeRes && policeRes.items.length > 0) ? "done" : "skipped",
      [
        policeRes && policeRes.items.length > 0 ? policeRes.district.label : null,
        wikipediaExtract ? "Wikipedia hentet" : null,
      ]
        .filter(Boolean)
        .join(" + ") || "Ingen treff"
    );
  }

  const employees = brreg?.antallAnsatte;
  const population = ssbStats?.population;
  const sizeProfile = estimateSizeProfile(mode, population, employees);

  const sourcesUsed: string[] = [];
  if (meta) sourcesUsed.push(`Nettsted (${domain})`);
  if (brreg) sourcesUsed.push("Brønnøysundregistrene");
  if (policeRes && policeRes.items.length > 0) {
    sourcesUsed.push(`${policeRes.district.label} (politiet.no/siste-nytt)`);
  }
  if (kartverket) sourcesUsed.push("Kartverket");
  if (ssbStats) sourcesUsed.push("SSB");
  if (nveWarnings) sourcesUsed.push("NVE Varsom");
  if (wikipediaExtract) sourcesUsed.push("Wikipedia");
  if (sourcesUsed.length === 0) sourcesUsed.push("Domenenavn");

  const addressParts = [
    ...(brreg?.forretningsadresse?.adresse ?? []),
    brreg?.forretningsadresse?.poststed,
  ].filter(Boolean);
  const municipalityLocation = kartverket?.municipalityName
    ? `${kartverket.municipalityName} kommune`
    : brreg?.forretningsadresse?.kommune
    ? `${formatPlaceName(brreg.forretningsadresse.kommune)} kommune`
    : undefined;
  const countyName = kartverket?.countyName;
  const industry = brreg?.naeringskode1?.beskrivelse;
  const orgNumber = brreg?.organisasjonsnummer;
  const neighborMunicipalities = kartverket?.neighbors ?? [];

  const sizeFragments: string[] = [];
  if (mode === "kommune" && typeof population === "number") {
    sizeFragments.push(
      `${population.toLocaleString("nb-NO")} innbyggere (SSB ${ssbStats?.year ?? ""})`.trim()
    );
  }
  if (typeof employees === "number" && employees > 0) {
    sizeFragments.push(
      mode === "kommune"
        ? `${employees.toLocaleString("nb-NO")} kommuneansatte`
        : `${employees.toLocaleString("nb-NO")} ansatte`
    );
  }
  if (ssbStats?.areaKm2 && mode === "kommune") {
    sizeFragments.push(`${ssbStats.areaKm2.toLocaleString("nb-NO")} km²`);
  }
  if (municipalityLocation && mode === "virksomhet") {
    sizeFragments.push(
      countyName ? `${municipalityLocation} (${countyName})` : municipalityLocation
    );
  }
  if (orgNumber) {
    sizeFragments.push(`org.nr. ${orgNumber}`);
  }

  const backgroundParts: string[] = [];
  if (url.includes("virksomhet.brreg.no")) {
    backgroundParts.push(
      `Mandat og kunnskapsgrunnlag: Denne helhetlige risiko- og sårbarhetsanalysen gir en systematisk vurdering av risikoeksponering, sårbarheter og kontrollmiljø for ${organizationName}. Datagrunnlaget er innhentet og kvalitetssikret fra offentlige registre (${sourcesUsed.join(
        ", "
      )}).`
    );
  } else {
    backgroundParts.push(
      `Mandat og kunnskapsgrunnlag: Denne helhetlige risiko- og sårbarhetsanalysen gir en systematisk vurdering av risikoeksponering, sårbarheter og kontrollmiljø for ${organizationName}. Datagrunnlaget er innhentet og kvalitetssikret fra ${sourcesUsed.join(
        ", "
      )} (primærkilde: ${url}).`
    );
  }
  if (wikipediaExtract) {
    backgroundParts.push(`Regional og historisk kontekst: ${wikipediaExtract}`);
  }
  if (brreg?.aktivitet && brreg.aktivitet.length > 0) {
    backgroundParts.push(`Registrert vedtektsfestet aktivitet: ${brreg.aktivitet.join(" ")}`);
  }
  if (industry) {
    backgroundParts.push(`Bransje- og sektorklassifisering (SSB/Brreg): ${industry}.`);
  }

  const geographyAndNatureParts: string[] = [];
  if (mode === "kommune" && kartverket?.municipalityName) {
    geographyAndNatureParts.push(
      `Geografisk fotavtrykk: ${organizationName} (kommunenr. ${resolvedMuniCode}) er lokalisert i ${
        countyName ?? "Norge"
      }${
        ssbStats?.areaKm2
          ? ` og omfatter et totalareal på ${ssbStats.areaKm2.toLocaleString("nb-NO")} km² (hvorav ${(
              ssbStats.landAreaKm2 ?? ssbStats.areaKm2
            ).toLocaleString("nb-NO")} km² landareal)`
          : ""
      }.`
    );
  } else if (municipalityLocation) {
    geographyAndNatureParts.push(
      `Lokasjonsprofil: Hovedkontor og forretningsadresse er registrert i ${municipalityLocation}${
        countyName ? `, ${countyName}` : ""
      }${addressParts.length ? ` (${addressParts.join(", ")})` : ""}.`
    );
  }
  if (wikipediaExtract) {
    geographyAndNatureParts.push(wikipediaExtract);
  }
  if (nveWarnings) {
    const nveNotes: string[] = [];
    if (nveWarnings.floodLevel) {
      nveNotes.push(
        `flomvarsel nivå ${nveWarnings.floodLevel}${
          nveWarnings.floodText ? ` (${nveWarnings.floodText})` : ""
        }`
      );
    }
    if (nveWarnings.landslideLevel) {
      nveNotes.push(
        `jordskredvarsel nivå ${nveWarnings.landslideLevel}${
          nveWarnings.landslideText ? ` (${nveWarnings.landslideText})` : ""
        }`
      );
    }
    if (nveNotes.length > 0) {
      geographyAndNatureParts.push(
        `Naturfareindikatorer ved analysetidspunktet (NVE Varsom): ${nveNotes.join(" · ")}.`
      );
    }
  }

  const demographicsParts: string[] = [];
  if (mode === "kommune" && typeof population === "number") {
    demographicsParts.push(
      `Befolkningsgrunnlag: Per 1.1.${ssbStats?.year ?? ""} utgjør befolkningen ${population.toLocaleString(
        "nb-NO"
      )} innbyggere${
        ssbStats?.densityPerKm2
          ? ` med en bosettingstetthet på ${ssbStats.densityPerKm2.toLocaleString(
              "nb-NO"
            )} innb./km² landareal`
          : ""
      } (kilde: SSB Tabell 11342). Dette dimensjonerer kommunens konsekvensterskler og evakueringsbehov.`
    );
  }
  if (typeof employees === "number" && employees > 0) {
    demographicsParts.push(
      mode === "kommune"
        ? `Organisasjonskapasitet: Kommunen har ${employees.toLocaleString(
            "nb-NO"
          )} registrerte ansatte i Enhetsregisteret, noe som utgjør en sentral innsatsfaktor for tjenestekontinuitet og krisehåndtering.`
        : `Organisasjonskapasitet: Virksomheten sysselsetter ${employees.toLocaleString(
            "nb-NO"
          )} registrerte ansatte${
            brregDetails.subUnitCount
              ? ` fordelt på ${brregDetails.subUnitCount} underenheter`
              : ""
          } (kilde: Brønnøysundregistrene).`
    );
  }
  if (brregDetails.leaderName) {
    demographicsParts.push(
      `Formell styringslinje: Registrert ${
        brregDetails.leaderRole?.toLowerCase() || "leder"
      } er ${brregDetails.leaderName}.`
    );
  }

  const uniqueSubMunis = Array.from(
    new Set(brregDetails.subUnits.map((u) => u.municipality).filter(Boolean))
  ) as string[];

  const businessParts: string[] = [];
  if (industry) {
    businessParts.push(
      `Kjerneaktivitet og sektoreksponering: Registrert næringskode er «${industry}»${
        orgNumber ? ` (org.nr. ${orgNumber})` : ""
      }.`
    );
  }
  if (brregDetails.subUnits.length > 0) {
    const sample = brregDetails.subUnits
      .slice(0, 5)
      .map((u) => (u.municipality ? `${u.name} (${u.municipality})` : u.name))
      .join(", ");
    businessParts.push(
      `Operasjonelt fotavtrykk: Totalt ${
        brregDetails.subUnitCount ?? brregDetails.subUnits.length
      } registrerte underenheter/lokasjoner, herunder ${sample}${
        (brregDetails.subUnitCount ?? 0) > 5 ? " m.fl." : ""
      }.`
    );
  } else if (meta?.description) {
    businessParts.push(`Virksomhetsprofil: ${meta.description}`);
  }

  const criticalSupplyLines =
    mode === "kommune"
      ? `Kritisk infrastruktur og avhengighetskjeder: Samfunnskritiske funksjoner i ${organizationName} er direkte avhengige av uavbrutt kraftforsyning, ekom/mobilnett, kommunal vann- og avløpshåndtering samt åpne fylkes- og riksveikorridorer${
          neighborMunicipalities.length > 0
            ? ` mot tilstøtende kommuner (${neighborMunicipalities.slice(0, 6).join(", ")})`
            : ""
        }. Samtidige brudd skaper raskt tverrsektorielle kaskadeeffekter.`
      : `Kritisk infrastruktur og avhengighetskjeder: Virksomhetens leveransesikkerhet forutsetter stabil kraftforsyning, redundant elektronisk kommunikasjon/IKT, sikre skyplattformer og fysisk atkomst til operative lokasjoner${
          uniqueSubMunis.length > 0
            ? ` i bl.a. ${uniqueSubMunis.slice(0, 5).join(", ")}`
            : municipalityLocation
            ? ` i ${municipalityLocation}`
            : ""
        }.`;

  const totalDefense =
    mode === "kommune"
      ? `Totalforsvar og samvirke: Kommunen ivaretar lovpålagt beredskapsplikt etter sivilbeskyttelsesloven § 14. Dette krever løpende samvirke med nødetater, Statsforvalteren i ${
          countyName ?? "fylket"
        }, Heimevernet samt planlagt kapasitet for befolkningsvarsling og mottak av evakuerte (EPS).`
      : `Totalforsvar og samfunnskritisk samvirke: Vurderingen dekker virksomhetens leveransesikkerhet og kontinuitetsplikt${
          industry ? ` innen ${industry.toLowerCase()}` : ""
        }, herunder grensesnitt mot sektortilsyn, nødetater og avhengige samfunnsfunksjoner.`;

  const policeHighlight =
    policeRes && policeRes.items.length > 0
      ? ` Aktuelt kriminalitets- og hendelsesbilde fra ${policeRes.district.label} (politiet.no/siste-nytt): ${policeRes.items
          .slice(0, 2)
          .map((item) => `«${item.title}»`)
          .join("; ")}.`
      : policeRes?.district.label
      ? ` Lokalt politidistrikt: ${policeRes.district.label} (samvirkeaktør i totalforsvar og krisehåndtering).`
      : "";

  const externalFactors =
    (mode === "kommune" && neighborMunicipalities.length > 0
      ? `Eksterne risikodrivere og regional avhengighet: ${organizationName} deler geografi og infrastrukturkorridorer med ${neighborMunicipalities.join(
          ", "
        )}. Hendelser som oppstår utenfor kommunegrensen (vassdragsflom, regionalt strøm-/ekomutfall eller stengte stamveier) vil få direkte følgevirkninger lokalt og forutsetter interkommunal beredskapskoordinering.`
      : `Eksterne risikodrivere og tredjepartsrisiko: Brudd hos kritiske underleverandører, utfall i nasjonal sky- eller teleinfrastruktur, samt fysiske hendelser i ${
          municipalityLocation ?? "vertskommunen"
        } utgjør vesentlige eksterne sårbarheter som må håndteres gjennom kontraktsfestede SLA-krav og kontinuitetsplaner.`) +
    policeHighlight;

  const responsibleLead = brregDetails.leaderName
    ? `${brregDetails.leaderName} (${brregDetails.leaderRole || "Daglig leder"})`
    : mode === "kommune"
    ? `Beredskapskoordinator / Kommunedirektør, ${organizationName}`
    : `Sikkerhets- / HMS-ansvarlig, ${organizationName}`;

  const currentYear = new Date().getFullYear();
  const warning =
    !meta && !brreg && !kartverket
      ? `Kunne ikke hente live registerdata fra ${domain}. Navn og type er foreslått ut fra domenet – kvalitetssikre og juster feltene før import.`
      : undefined;

  return {
    sourceUrl: url,
    domain,
    mode,
    organizationName,
    sizeProfile,
    populationOrSizeNote: sizeFragments.join(" · "),
    analysisTitle: `Helhetlig ROS-analyse – ${organizationName} (${currentYear}–${currentYear + 4})`,
    responsibleLead,
    background: backgroundParts.join("\n\n"),
    goals:
      mode === "kommune"
        ? DSB_EXAMPLE_GOALS_KOMMUNE
        : DSB_EXAMPLE_GOALS_VIRKSOMHET,
    guidelines:
      mode === "kommune"
        ? `Metodisk rammeverk: Analysen gjennomføres i tråd med DSBs metodeveileder (rev. 2022) og forskrift om kommunal beredskapsplikt for ${organizationName}. Sannsynlighet vurderes i et 100-årsperspektiv med innregnet klimapåslag, mens konsekvensvurderingen benytter størrelsesjusterte terskelverdier og systematisk analyse av gjensidige avhengigheter.`
        : `Metodisk rammeverk: Analysen følger DSBs metodeveileder (rev. 2022) tilpasset ${organizationName} sin forretningsmodell, bransjerisiko${
            industry ? ` (${industry})` : ""
          } og prinsipper for helhetlig virksomhetsstyring (ERM) og kontinuitetsplanlegging (BCP).`,
    geographyAndNature: geographyAndNatureParts.join("\n\n"),
    demographics: demographicsParts.join("\n\n"),
    criticalSupplyLines,
    businessAndActivities: businessParts.join("\n\n"),
    totalDefense,
    externalFactors,
    orgNumber,
    industry,
    municipalityCode: resolvedMuniCode,
    municipalityLocation,
    countyName,
    population,
    populationYear: ssbStats?.year,
    areaKm2: ssbStats?.areaKm2,
    landAreaKm2: ssbStats?.landAreaKm2,
    densityPerKm2: ssbStats?.densityPerKm2,
    employees,
    leaderName: brregDetails.leaderName,
    leaderRole: brregDetails.leaderRole,
    neighborMunicipalities,
    subUnits: brregDetails.subUnits,
    subUnitCount: brregDetails.subUnitCount,
    wikipediaExtract,
    nveFloodLevel: nveWarnings?.floodLevel,
    nveFloodText: nveWarnings?.floodText,
    nveLandslideLevel: nveWarnings?.landslideLevel,
    nveLandslideText: nveWarnings?.landslideText,
    policeDistrictName: policeRes?.district.label,
    policeDistrictUrl: policeRes?.district.webUrl,
    policeNews: policeRes?.items ?? [],
    websiteTitle: meta?.title,
    websiteDescription: meta?.description || meta?.excerpt,
    sourcesUsed,
    warning,
  };
}
