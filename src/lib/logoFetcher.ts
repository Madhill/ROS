import { AnalysisMode } from "@/types/ros";
import { sanitizeHttpUrl } from "@/lib/security";

interface CommonsImageInfo {
  thumburl?: string;
  url?: string;
  mime?: string;
}

interface CommonsPage {
  pageid?: number;
  missing?: string;
  title?: string;
  imageinfo?: CommonsImageInfo[];
}

interface CommonsResponse {
  query?: {
    pages?: Record<string, CommonsPage>;
  };
}

function cleanMunicipalityBaseName(raw: string): string {
  return raw
    .trim()
    .replace(/\s+(kommune|herad|by|fylkeskommune)$/i, "")
    .trim();
}

function pickBestCommonsThumb(pages: CommonsPage[], preferCoatOfArms: boolean): {
  url: string;
  title: string;
} | null {
  const candidates = pages
    .filter((p) => !("missing" in p) && p.imageinfo && p.imageinfo.length > 0)
    .map((p) => {
      const info = p.imageinfo![0];
      const safeUrl = sanitizeHttpUrl(info.thumburl || info.url);
      return safeUrl
        ? { url: safeUrl, title: p.title || "", mime: info.mime || "" }
        : null;
    })
    .filter((c): c is { url: string; title: string; mime: string } => c !== null);

  if (candidates.length === 0) return null;

  if (preferCoatOfArms) {
    const exact = candidates.find((c) => /komm\.(svg|png)|våpen|coat_of_arms/i.test(c.title));
    if (exact) return { url: exact.url, title: exact.title };
  } else {
    const logoHit = candidates.find((c) => /logo/i.test(c.title));
    if (logoHit) return { url: logoHit.url, title: logoHit.title };
  }

  return { url: candidates[0].url, title: candidates[0].title };
}

async function queryCommons(params: Record<string, string>): Promise<CommonsPage[]> {
  const qs = new URLSearchParams({
    action: "query",
    prop: "imageinfo",
    iiprop: "url|mime",
    iiurlwidth: "300",
    format: "json",
    origin: "*",
    ...params,
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(`https://commons.wikimedia.org/w/api.php?${qs.toString()}`, {
      signal: controller.signal,
    });
    if (!res.ok) return [];
    const data = (await res.json()) as CommonsResponse;
    return data.query?.pages ? Object.values(data.query.pages) : [];
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchLogoFromWeb(
  orgName: string,
  mode: AnalysisMode
): Promise<{ blob: Blob; sourceLabel: string }> {
  const trimmed = orgName.trim();
  if (!trimmed) {
    throw new Error(
      mode === "kommune"
        ? "Skriv inn eller velg kommunenavn først for å hente kommunevåpen fra nett."
        : "Skriv inn virksomhetsnavn først for å hente logo fra nett."
    );
  }

  const baseName = cleanMunicipalityBaseName(trimmed);
  let found: { url: string; title: string } | null = null;

  if (mode === "kommune" && baseName) {
    // 1. Direct Wikimedia Commons naming convention for Norwegian coat of arms
    const underscored = baseName.replace(/\s+/g, "_");
    const directPages = await queryCommons({
      titles: `File:${underscored}_komm.svg|File:${underscored}_komm.png|File:${underscored}_våpen.svg`,
    });
    found = pickBestCommonsThumb(directPages, true);

    // 2. Fallback search on Commons for coat of arms
    if (!found) {
      const searchPages = await queryCommons({
        generator: "search",
        gsrnamespace: "6",
        gsrsearch: `${baseName} komm`,
        gsrlimit: "6",
      });
      found = pickBestCommonsThumb(searchPages, true);
    }
  } else {
    // Virksomhet: search Wikimedia Commons for official logo
    const cleanOrg = trimmed
      .replace(/\b(AS|ASA|BA|DA|ANS|IKS|KF|HF|SF|SA|NUF|STI)\b/gi, "")
      .trim();
    const searchPages = await queryCommons({
      generator: "search",
      gsrnamespace: "6",
      gsrsearch: `${cleanOrg || trimmed} logo`,
      gsrlimit: "6",
    });
    found = pickBestCommonsThumb(searchPages, false);
  }

  if (!found) {
    throw new Error(
      mode === "kommune"
        ? `Fant ikke kommunevåpen automatisk for «${trimmed}». Last opp bildefil direkte i stedet.`
        : `Fant ikke offentlig logo for «${trimmed}» i Wikimedia Commons. Last opp logofil direkte i stedet.`
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const imgRes = await fetch(found.url, { signal: controller.signal });
    if (!imgRes.ok) {
      throw new Error("Kunne ikke laste ned bildefilen fra Wikimedia Commons.");
    }
    const blob = await imgRes.blob();
    return {
      blob,
      sourceLabel: `Wikimedia Commons (${found.title.replace(/^File:/i, "")})`,
    };
  } finally {
    clearTimeout(timer);
  }
}
