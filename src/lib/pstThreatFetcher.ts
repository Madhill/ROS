import { readResponseTextBounded } from "@/lib/security";

export const PST_AKTUELT_URL = "https://www.pst.no/aktuelt/";
const PST_CACHE_KEY = "helhetlig-ros-pst-threat-v1";
const PST_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

export interface PstThreatAssessment {
  level: number; // 0-5 scale (PST uses 1-5)
  label: string;
  sourceUrl: string;
  fetchedAt: string;
  isLive: boolean;
}

const LEVEL_LABELS: Record<number, string> = {
  0: "Ingen",
  1: "Ingen",
  2: "Lav",
  3: "Moderat",
  4: "Høy",
  5: "Kritisk",
};

const FALLBACK_ASSESSMENT: PstThreatAssessment = {
  level: 3,
  label: "Moderat",
  sourceUrl: PST_AKTUELT_URL,
  fetchedAt: "",
  isLive: false,
};

const VALID_PST_LABELS = new Set([
  "Ingen",
  "Lav",
  "Moderat",
  "Høy",
  "Ekstraordinær",
  "Kritisk",
]);

function parsePstThreatFromText(raw: string): { level: number; label: string } | null {
  // Remove HTML soft-hyphens, tags, and normalize whitespace
  const cleaned = raw
    .replace(/&shy;|\u00AD/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");

  // Provenance check: ensure the proxy returned content from PST itself
  if (!/(pst\.no|politiets sikkerhetstjeneste|terrortrusselniv[åa])/i.test(cleaned)) {
    return null;
  }

  // Official PST banner format: "Terrortrusselnivå: 3. Moderat"
  const directMatch = cleaned.match(
    /terrortrusselniv[åa]\s*:?\s*([1-5])\s*\.?\s*(Ingen|Lav|Moderat|Høy|Ekstraordinær|Kritisk)/i
  );
  if (directMatch) {
    const level = Number(directMatch[1]);
    if (level >= 1 && level <= 5) {
      const rawLabel = directMatch[2];
      const normalizedLabel =
        rawLabel.charAt(0).toLocaleUpperCase("nb-NO") +
        rawLabel.slice(1).toLocaleLowerCase("nb-NO");
      if (VALID_PST_LABELS.has(normalizedLabel)) {
        return { level, label: normalizedLabel };
      }
    }
  }

  // Secondary match: "Trusselnivået ... nivå 3" or "moderat terrortrussel"
  const levelNumMatch = cleaned.match(/trusselniv[åa](?:et)?\s+(?:er\s+)?(?:p[åa]\s+)?niv[åa]\s*([1-5])/i);
  if (levelNumMatch) {
    const level = Number(levelNumMatch[1]);
    if (level >= 1 && level <= 5) {
      return { level, label: LEVEL_LABELS[level] ?? "Moderat" };
    }
  }

  return null;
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

export function getCachedPstThreat(): PstThreatAssessment | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(PST_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PstThreatAssessment & { cachedAt?: number };
    if (
      typeof parsed.level === "number" &&
      parsed.level >= 1 &&
      parsed.level <= 5 &&
      typeof parsed.label === "string" &&
      VALID_PST_LABELS.has(parsed.label) &&
      typeof parsed.cachedAt === "number" &&
      Date.now() - parsed.cachedAt < PST_CACHE_TTL_MS
    ) {
      return {
        level: parsed.level,
        label: parsed.label,
        sourceUrl: PST_AKTUELT_URL,
        fetchedAt: parsed.fetchedAt || new Date(parsed.cachedAt).toISOString(),
        isLive: Boolean(parsed.isLive),
      };
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export async function fetchPstThreatLevel(): Promise<PstThreatAssessment> {
  const cached = getCachedPstThreat();
  if (cached) return cached;

  const endpoints = [
    `https://r.jina.ai/${PST_AKTUELT_URL}`,
    `https://api.allorigins.win/raw?url=${encodeURIComponent(PST_AKTUELT_URL)}`,
  ];

  for (const endpoint of endpoints) {
    try {
      const res = await fetchWithTimeout(endpoint, 8000);
      if (!res.ok) continue;
      const text = await readResponseTextBounded(res);
      if (!text) continue;
      const parsed = parsePstThreatFromText(text);
      if (parsed) {
        const result: PstThreatAssessment = {
          level: parsed.level,
          label: parsed.label,
          sourceUrl: PST_AKTUELT_URL,
          fetchedAt: new Date().toISOString(),
          isLive: true,
        };
        try {
          window.sessionStorage.setItem(
            PST_CACHE_KEY,
            JSON.stringify({ ...result, cachedAt: Date.now() })
          );
        } catch {
          // Ignore storage errors
        }
        return result;
      }
    } catch {
      // Try next fallback endpoint
    }
  }

  return FALLBACK_ASSESSMENT;
}
