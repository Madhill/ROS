export interface SsbMunicipalityCode {
  orgNumber: string;
  name: string;
  rawName: string;
}

interface SsbKlassCodeItem {
  code?: string;
  name?: string;
}

interface SsbKlassCodesResponse {
  codes?: SsbKlassCodeItem[];
}

const LOWERCASE_WORDS = new Set([
  "kommune",
  "og",
  "i",
  "på",
  "av",
  "med",
  "til",
]);

function formatWord(word: string, isFirst: boolean): string {
  if (!word) return "";
  if (word.includes("-")) {
    return word
      .split("-")
      .map((part, idx) => formatWord(part, isFirst && idx === 0))
      .join("-");
  }
  const lower = word.toLocaleLowerCase("nb-NO");
  if (!isFirst && LOWERCASE_WORDS.has(lower)) {
    return lower;
  }
  return lower.charAt(0).toLocaleUpperCase("nb-NO") + lower.slice(1);
}

export function formatMunicipalityName(rawName: string): string {
  const words = rawName.trim().split(/\s+/).filter(Boolean);
  return words.map((w, idx) => formatWord(w, idx === 0)).join(" ");
}

export function formatOrgNumberDisplay(orgNumber: string): string {
  const clean = orgNumber.replace(/\s+/g, "");
  if (!/^\d{9}$/.test(clean)) return orgNumber;
  return `${clean.slice(0, 3)} ${clean.slice(3, 6)} ${clean.slice(6, 9)}`;
}

let cachedMunicipalities: SsbMunicipalityCode[] | null = null;
let inflightPromise: Promise<SsbMunicipalityCode[]> | null = null;

async function fetchKlassCodesForDate(
  dateStr: string
): Promise<SsbMunicipalityCode[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(
      `https://data.ssb.no/api/klass/v1/classifications/582/codesAt.json?date=${encodeURIComponent(
        dateStr
      )}`,
      { signal: controller.signal }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as SsbKlassCodesResponse;
    const list = (data.codes ?? [])
      .filter(
        (item): item is { code: string; name: string } =>
          typeof item.code === "string" &&
          /^\d{9}$/.test(item.code.trim()) &&
          typeof item.name === "string" &&
          item.name.trim().length > 0
      )
      .map((item) => ({
        orgNumber: item.code.trim(),
        rawName: item.name.trim(),
        name: formatMunicipalityName(item.name.trim()),
      }));

    list.sort((a, b) => a.name.localeCompare(b.name, "nb-NO"));
    return list;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchSsbMunicipalities(): Promise<SsbMunicipalityCode[]> {
  if (cachedMunicipalities && cachedMunicipalities.length > 0) {
    return cachedMunicipalities;
  }
  if (inflightPromise) {
    return inflightPromise;
  }

  inflightPromise = (async () => {
    const today = new Date().toISOString().slice(0, 10);
    let list = await fetchKlassCodesForDate(today);
    if (list.length === 0) {
      list = await fetchKlassCodesForDate("2026-01-01");
    }
    if (list.length === 0) {
      throw new Error(
        "Kunne ikke hente kommunelisten fra SSB Klassifikasjon 582."
      );
    }
    cachedMunicipalities = list;
    return list;
  })();

  try {
    return await inflightPromise;
  } finally {
    inflightPromise = null;
  }
}
