export const MAX_IMPORT_JSON_BYTES = 5 * 1024 * 1024;
export const MAX_LOGO_DATA_URL_CHARS = 450_000;
export const MAX_REMOTE_RESPONSE_BYTES = 1_000_000;

export async function readResponseTextBounded(
  res: Response,
  maxBytes = MAX_REMOTE_RESPONSE_BYTES
): Promise<string | null> {
  const contentLength = Number(res.headers.get("content-length") ?? 0);
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    return null;
  }
  const text = await res.text();
  if (text.length > maxBytes) {
    return text.slice(0, maxBytes);
  }
  return text;
}

export function sanitizeGoogleMapsEmbedUrl(raw?: string | null): string | undefined {
  const safe = sanitizeHttpUrl(raw);
  if (!safe) return undefined;
  try {
    const parsed = new URL(safe);
    if (parsed.protocol !== "https:" || parsed.hostname !== "maps.google.com") {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

export function sanitizeImageDataUrl(raw?: string | null): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_LOGO_DATA_URL_CHARS) return undefined;
  if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return undefined;
  }
  return trimmed;
}

export function sanitizeHttpUrl(raw?: string | null): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

export function isPrivateOrReservedHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (!host) return true;

  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".lan") ||
    host.endsWith(".home.arpa") ||
    host.endsWith(".localdomain")
  ) {
    return true;
  }

  // IPv6 checks
  if (host.includes(":")) {
    if (
      host === "::1" ||
      host === "::" ||
      /^fe[89ab][0-9a-f]:/.test(host) ||
      /^ff[0-9a-f]{2}:/.test(host) ||
      host.startsWith("fc") ||
      host.startsWith("fd") ||
      host.includes("::ffff:")
    ) {
      return true;
    }
    return false;
  }

  // IPv4 checks
  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (ipv4Match) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    const c = Number(ipv4Match[3]);
    const d = Number(ipv4Match[4]);
    if (a > 255 || b > 255 || c > 255 || d > 255) return true;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
  }

  return false;
}

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export function sanitizeDependencyMatrix(
  raw: unknown,
  fallback: Record<string, string[]>
): Record<string, string[]> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return fallback;
  }

  const out: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    if (!Array.isArray(value)) continue;
    out[key] = value.filter(
      (item): item is string => typeof item === "string" && !FORBIDDEN_KEYS.has(item)
    );
  }
  return out;
}
