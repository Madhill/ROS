import {
  DSB_EXAMPLE_GOALS_VIRKSOMHET,
} from "@/data/dsbReference";
import { AnalysisMode, RosNewsItem, SizeProfile } from "@/types/ros";
import { fetchPolitietDistrictNews } from "@/lib/newsFetcher";

export type ObjectResearchStepStatus =
  | "pending"
  | "running"
  | "done"
  | "skipped"
  | "error";

export interface ObjectResearchStep {
  id: "geocode" | "municipality" | "elevation" | "nve" | "brreg";
  label: string;
  status: ObjectResearchStepStatus;
  detail?: string;
}

export interface ObjectCandidate {
  label: string;
  streetAddress: string;
  postalCode?: string;
  postalCity?: string;
  municipalityName?: string;
  municipalityCode?: string;
  cadastralId?: string;
  latitude: number;
  longitude: number;
}

export interface ObjectRegisteredEntity {
  name: string;
  orgNumber: string;
  industry?: string;
  employees?: number;
}

export interface ImportedObjectDraft {
  rawInput: string;
  inputKind: "address" | "coordinates" | "google-maps-url";
  objectName: string;
  analysisTitle: string;
  mode: AnalysisMode;
  sizeProfile: SizeProfile;
  streetAddress: string;
  postalCode?: string;
  postalCity?: string;
  municipalityName?: string;
  municipalityCode?: string;
  countyName?: string;
  cadastralId?: string;
  latitude: number;
  longitude: number;
  elevationMeters?: number;
  terrainType?: string;
  googleMapsUrl: string;
  googleMapsEmbedUrl: string;
  nveFloodLevel?: number;
  nveFloodText?: string;
  nveLandslideLevel?: number;
  nveLandslideText?: string;
  policeDistrictName?: string;
  policeDistrictUrl?: string;
  policeNews?: RosNewsItem[];
  registeredEntities: ObjectRegisteredEntity[];
  candidates: ObjectCandidate[];
  populationOrSizeNote: string;
  background: string;
  goals: string;
  guidelines: string;
  geographyAndNature: string;
  demographics: string;
  criticalSupplyLines: string;
  businessAndActivities: string;
  totalDefense: string;
  externalFactors: string;
  sourcesUsed: string[];
  warnings: string[];
}

export type ParsedObjectLocation =
  | {
      ok: true;
      inputKind: "coordinates" | "google-maps-url";
      mode: "coords";
      latitude: number;
      longitude: number;
    }
  | {
      ok: true;
      inputKind: "address" | "google-maps-url";
      mode: "address";
      query: string;
    }
  | {
      ok: false;
      error: string;
    };

const TERRAIN_LABELS: Record<string, string> = {
  BymessigBebyggelse: "Bymessig bebyggelse",
  TettBebyggelse: "Tett bebyggelse",
  Industriomrade: "Industriområde",
  Skog: "Skog",
  ApenFastmark: "Åpen fastmark",
  DyrketMark: "Dyrket mark",
  Myr: "Myr",
  Innsjo: "Innsjø",
  Elv: "Elv",
  Havflate: "Hav / sjø",
  Snaufjell: "Snaufjell",
};

function formatTerrainLabel(raw?: string): string | undefined {
  if (!raw) return undefined;
  if (TERRAIN_LABELS[raw]) return TERRAIN_LABELS[raw];
  return raw.replace(/([a-zæøå])([A-ZÆØÅ])/g, "$1 $2").trim();
}

function isValidLatLon(lat: number, lon: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180
  );
}

function parseDmsPart(
  deg: string,
  min: string,
  sec: string,
  hemisphere: string
): number {
  const d = Number(deg);
  const m = Number(min || "0");
  const s = Number((sec || "0").replace(",", "."));
  const val = Math.abs(d) + m / 60 + s / 3600;
  const hemi = hemisphere.toUpperCase();
  return hemi === "S" || hemi === "W" || hemi === "V" ? -val : val;
}

export function parseObjectLocationInput(raw: string): ParsedObjectLocation {
  const normalized = raw.replace(/\s+/g, " ").trim();
  if (!normalized) {
    return {
      ok: false,
      error:
        "Skriv inn en gateadresse (f.eks. Karl Johans gate 22, Oslo), koordinater (60.3967, 5.3243) eller en Google Maps-lenke.",
    };
  }

  // 1. Check Google Maps URLs
  const lower = normalized.toLowerCase();
  const looksLikeUrl =
    /^https?:\/\//i.test(normalized) ||
    lower.includes("google.com/maps") ||
    lower.includes("maps.google.") ||
    lower.includes("goo.gl/maps") ||
    lower.includes("maps.app.goo.gl");

  if (looksLikeUrl) {
    if (lower.includes("maps.app.goo.gl") || lower.includes("goo.gl/maps")) {
      return {
        ok: false,
        error:
          "Kortlenker fra Google Maps (maps.app.goo.gl) kan ikke leses direkte i nettleseren på grunn av CORS-begrensninger. Åpne lenken i Google Maps, høyreklikk punktet og kopier koordinatene (eller hele URL-en etter omdirigering), eller skriv inn gateadressen.",
      };
    }

    // Most accurate pin position in Google Maps URLs: !3dLAT!4dLON
    const pinMatch = normalized.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
    if (pinMatch) {
      const lat = Number(pinMatch[1]);
      const lon = Number(pinMatch[2]);
      if (isValidLatLon(lat, lon)) {
        return {
          ok: true,
          inputKind: "google-maps-url",
          mode: "coords",
          latitude: lat,
          longitude: lon,
        };
      }
    }

    // Viewport / center coords: /@LAT,LON
    const atMatch = normalized.match(/\/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
    if (atMatch) {
      const lat = Number(atMatch[1]);
      const lon = Number(atMatch[2]);
      if (isValidLatLon(lat, lon)) {
        return {
          ok: true,
          inputKind: "google-maps-url",
          mode: "coords",
          latitude: lat,
          longitude: lon,
        };
      }
    }

    // Query parameter coordinates: ?q=LAT,LON or ?query=LAT,LON or ?ll=LAT,LON
    const qpCoordMatch = normalized.match(
      /[?&](?:q|query|ll|center)=(-?\d+(?:\.\d+)?)(?:,|%2C|\+|\s)+(-?\d+(?:\.\d+)?)/i
    );
    if (qpCoordMatch) {
      const lat = Number(qpCoordMatch[1]);
      const lon = Number(qpCoordMatch[2]);
      if (isValidLatLon(lat, lon)) {
        return {
          ok: true,
          inputKind: "google-maps-url",
          mode: "coords",
          latitude: lat,
          longitude: lon,
        };
      }
    }

    // Address / place encoded inside Google Maps URL
    const placeMatch = normalized.match(/\/place\/([^/@?]+)/i);
    if (placeMatch?.[1]) {
      const decoded = decodeURIComponent(placeMatch[1].replace(/\+/g, " ")).trim();
      if (decoded) {
        return {
          ok: true,
          inputKind: "google-maps-url",
          mode: "address",
          query: decoded,
        };
      }
    }

    const qTextMatch = normalized.match(/[?&](?:q|query)=([^&]+)/i);
    if (qTextMatch?.[1]) {
      const decoded = decodeURIComponent(qTextMatch[1].replace(/\+/g, " ")).trim();
      if (decoded) {
        return {
          ok: true,
          inputKind: "google-maps-url",
          mode: "address",
          query: decoded,
        };
      }
    }

    return {
      ok: false,
      error:
        "Fant verken koordinater eller adresse i Google Maps-lenken. Kopier koordinatene fra Google Maps (f.eks. 60.3967, 5.3243) eller skriv inn gateadressen.",
    };
  }

  // 2. Check DMS coordinates, e.g. 60°23'48.1"N 5°19'27.6"E
  const dmsRegex =
    /(\d{1,2})\s*°\s*(\d{1,2})\s*[′']\s*(\d{1,2}(?:[.,]\d+)?)\s*[″"]?\s*([NS])\s*[,;\s]*(\d{1,3})\s*°\s*(\d{1,2})\s*[′']\s*(\d{1,2}(?:[.,]\d+)?)\s*[″"]?\s*([EWØV])/i;
  const dmsMatch = normalized.match(dmsRegex);
  if (dmsMatch) {
    const lat = parseDmsPart(dmsMatch[1], dmsMatch[2], dmsMatch[3], dmsMatch[4]);
    const lon = parseDmsPart(dmsMatch[5], dmsMatch[6], dmsMatch[7], dmsMatch[8]);
    if (isValidLatLon(lat, lon)) {
      return {
        ok: true,
        inputKind: "coordinates",
        mode: "coords",
        latitude: Number(lat.toFixed(6)),
        longitude: Number(lon.toFixed(6)),
      };
    }
  }

  // 3. Check decimal coordinate pair: "60.3967, 5.3243", "60.3967 5.3243", "60,3967; 5,3243", "60.3967° N, 5.3243° E"
  const semicolonCommaCoords = normalized.match(
    /^(-?\d{1,2},\d+)\s*;\s*(-?\d{1,3},\d+)$/
  );
  if (semicolonCommaCoords) {
    const lat = Number(semicolonCommaCoords[1].replace(",", "."));
    const lon = Number(semicolonCommaCoords[2].replace(",", "."));
    if (isValidLatLon(lat, lon)) {
      return {
        ok: true,
        inputKind: "coordinates",
        mode: "coords",
        latitude: lat,
        longitude: lon,
      };
    }
  }

  const decimalCoordMatch = normalized.match(
    /^([NS])?\s*(-?\d{1,2}\.\d+)\s*°?\s*([NS])?\s*[,;\s]+\s*([EWØV])?\s*(-?\d{1,3}\.\d+)\s*°?\s*([EWØV])?$/i
  );
  if (decimalCoordMatch) {
    let lat = Number(decimalCoordMatch[2]);
    let lon = Number(decimalCoordMatch[5]);
    const latHemi = (decimalCoordMatch[1] || decimalCoordMatch[3] || "").toUpperCase();
    const lonHemi = (decimalCoordMatch[4] || decimalCoordMatch[6] || "").toUpperCase();
    if (latHemi === "S") lat = -Math.abs(lat);
    if (lonHemi === "W" || lonHemi === "V") lon = -Math.abs(lon);
    if (isValidLatLon(lat, lon)) {
      return {
        ok: true,
        inputKind: "coordinates",
        mode: "coords",
        latitude: lat,
        longitude: lon,
      };
    }
  }

  // 4. Otherwise treat as street address
  return {
    ok: true,
    inputKind: "address",
    mode: "address",
    query: normalized,
  };
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 8000): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

interface GeonorgeAdresseItem {
  adressetekst?: string;
  adressenavn?: string;
  nummer?: string;
  bokstav?: string;
  postnummer?: string;
  poststed?: string;
  kommunenavn?: string;
  kommunenummer?: string;
  gardsnummer?: number;
  bruksnummer?: number;
  representasjonspunkt?: {
    lat?: number;
    lon?: number;
  };
}

interface GeonorgeAdresseResponse {
  adresser?: GeonorgeAdresseItem[];
}

function toCandidate(item: GeonorgeAdresseItem): ObjectCandidate | null {
  const lat = item.representasjonspunkt?.lat;
  const lon = item.representasjonspunkt?.lon;
  if (typeof lat !== "number" || typeof lon !== "number") return null;
  const streetAddress =
    item.adressetekst ||
    [item.adressenavn, item.nummer, item.bokstav].filter(Boolean).join(" ").trim();
  if (!streetAddress) return null;

  const cadastralId =
    item.gardsnummer !== undefined && item.bruksnummer !== undefined
      ? `Gnr. ${item.gardsnummer} / Bnr. ${item.bruksnummer}`
      : undefined;

  const placeSuffix = [item.postnummer, item.poststed].filter(Boolean).join(" ");
  const municipalityPart = item.kommunenavn ? ` (${item.kommunenavn})` : "";
  const label = `${streetAddress}${placeSuffix ? `, ${placeSuffix}` : ""}${municipalityPart}`;

  return {
    label,
    streetAddress,
    postalCode: item.postnummer,
    postalCity: item.poststed,
    municipalityName: item.kommunenavn,
    municipalityCode: item.kommunenummer,
    cadastralId,
    latitude: Number(lat.toFixed(6)),
    longitude: Number(lon.toFixed(6)),
  };
}

interface KartverketPunktKommune {
  kommunenummer?: string;
  kommunenavn?: string;
  fylkesnavn?: string;
}

interface GeonorgeHoydeResponse {
  punkter?: {
    x?: number;
    y?: number;
    z?: number | null;
    terreng?: string;
  }[];
}

interface NveWarningEntry {
  ActivityLevel?: string | number | null;
  MainText?: string | null;
}

interface BrregEnhetItem {
  navn?: string;
  organisasjonsnummer?: string;
  antallAnsatte?: number;
  naeringskode1?: {
    beskrivelse?: string;
  };
}

interface BrregResponse {
  _embedded?: {
    enheter?: BrregEnhetItem[];
  };
}

interface NominatimItem {
  display_name?: string;
  lat?: string;
  lon?: string;
}

export async function fetchObjectFromInput(
  rawInput: string,
  options?: {
    objectNameOverride?: string;
    selectedCandidate?: ObjectCandidate;
    onStepUpdate?: (steps: ObjectResearchStep[]) => void;
  }
): Promise<ImportedObjectDraft> {
  const parsed = parseObjectLocationInput(rawInput);
  if (!parsed.ok) {
    throw new Error(parsed.error);
  }

  const steps: ObjectResearchStep[] = [
    { id: "geocode", label: "Geonorge Adresse / Matrikkel", status: "running" },
    { id: "municipality", label: "Kartverket Kommuneinfo (punkt)", status: "pending" },
    { id: "elevation", label: "Kartverket Høyde-API (DTM1)", status: "pending" },
    { id: "nve", label: "NVE Varsom (flom- og skredfare)", status: "pending" },
    { id: "brreg", label: "Brønnøysundregistrene (på adressen)", status: "pending" },
  ];
  const notify = () => options?.onStepUpdate?.(steps.map((s) => ({ ...s })));
  const setStep = (
    id: ObjectResearchStep["id"],
    status: ObjectResearchStepStatus,
    detail?: string
  ) => {
    const step = steps.find((s) => s.id === id);
    if (step) {
      step.status = status;
      if (detail !== undefined) step.detail = detail;
    }
    notify();
  };

  notify();

  const sourcesUsed: string[] = [];
  const warnings: string[] = [];
  let candidates: ObjectCandidate[] = [];
  let chosen: ObjectCandidate | null = options?.selectedCandidate ?? null;
  let latitude: number;
  let longitude: number;

  // Step 1: Geocode or reverse-geocode
  if (chosen) {
    latitude = chosen.latitude;
    longitude = chosen.longitude;
    sourcesUsed.push("Geonorge Adresse-API");
    setStep("geocode", "done", chosen.label);
  } else if (parsed.mode === "address") {
    const cleanQuery = parsed.query.replace(/,/g, " ").replace(/\s+/g, " ").trim();
    const res = await fetchJsonWithTimeout<GeonorgeAdresseResponse>(
      `https://ws.geonorge.no/adresser/v1/sok?sok=${encodeURIComponent(
        cleanQuery
      )}&fuzzy=true&treffPerSide=5`,
      8000
    );
    const items = (res?.adresser ?? [])
      .map(toCandidate)
      .filter((c): c is ObjectCandidate => c !== null);

    if (items.length > 0) {
      candidates = items;
      chosen = items[0];
      latitude = chosen.latitude;
      longitude = chosen.longitude;
      sourcesUsed.push("Geonorge Adresse-API");
      setStep("geocode", "done", chosen.label);
    } else {
      // Fallback to Nominatim if Geonorge returned 0 hits
      const nom = await fetchJsonWithTimeout<NominatimItem[]>(
        `https://nominatim.openstreetmap.org/search?format=json&limit=3&countrycodes=no&q=${encodeURIComponent(
          parsed.query
        )}`,
        8000
      );
      const firstNom = nom?.[0];
      const nomLat = firstNom?.lat ? Number(firstNom.lat) : NaN;
      const nomLon = firstNom?.lon ? Number(firstNom.lon) : NaN;
      if (!firstNom || !isValidLatLon(nomLat, nomLon)) {
        setStep("geocode", "error", "Ingen treff");
        throw new Error(
          `Fant ingen norsk adresse eller koordinater for «${parsed.query}». Prøv f.eks. «Karl Johans gate 22, Oslo» eller koordinater som «60.3967, 5.3243».`
        );
      }
      latitude = Number(nomLat.toFixed(6));
      longitude = Number(nomLon.toFixed(6));
      const shortDisplay = (firstNom.display_name || parsed.query)
        .split(",")
        .slice(0, 2)
        .join(", ")
        .trim();
      chosen = {
        label: shortDisplay,
        streetAddress: shortDisplay,
        latitude,
        longitude,
      };
      sourcesUsed.push("OpenStreetMap Nominatim");
      setStep("geocode", "done", shortDisplay);
    }
  } else {
    // Coordinates or Google Maps URL with coordinates
    latitude = Number(parsed.latitude.toFixed(6));
    longitude = Number(parsed.longitude.toFixed(6));
    sourcesUsed.push(
      parsed.inputKind === "google-maps-url" ? "Google Maps (URL)" : "Google Maps (koordinater)"
    );
    const rev = await fetchJsonWithTimeout<GeonorgeAdresseResponse>(
      `https://ws.geonorge.no/adresser/v1/punktsok?lat=${latitude}&lon=${longitude}&radius=250&treffPerSide=5`,
      8000
    );
    const items = (rev?.adresser ?? [])
      .map(toCandidate)
      .filter((c): c is ObjectCandidate => c !== null);

    if (items.length > 0) {
      candidates = items;
      chosen = items[0];
      sourcesUsed.push("Geonorge Adresse-API");
      setStep("geocode", "done", `Nærmeste adresse: ${chosen.streetAddress}`);
    } else {
      chosen = {
        label: `Punkt (${latitude.toFixed(5)}, ${longitude.toFixed(5)})`,
        streetAddress: "",
        latitude,
        longitude,
      };
      setStep("geocode", "done", "Ingen matrikkeladresse innen 250 m (bruker punkt)");
    }
  }

  // Step 2 & Step 3 in parallel: Kartverket Kommuneinfo Punkt + Geonorge Høyde
  setStep("municipality", "running");
  setStep("elevation", "running");

  const [kommuneData, hoydeData] = await Promise.all([
    fetchJsonWithTimeout<KartverketPunktKommune>(
      `https://api.kartverket.no/kommuneinfo/v1/punkt?nord=${latitude}&ost=${longitude}&koordsys=4326`,
      8000
    ),
    fetchJsonWithTimeout<GeonorgeHoydeResponse>(
      `https://ws.geonorge.no/hoydedata/v1/punkt?nord=${latitude}&ost=${longitude}&koordsys=4326`,
      8000
    ),
  ]);

  const municipalityCode = kommuneData?.kommunenummer || chosen.municipalityCode;
  const municipalityName = kommuneData?.kommunenavn || chosen.municipalityName;
  const countyName = kommuneData?.fylkesnavn;

  if (kommuneData?.kommunenavn) {
    sourcesUsed.push("Kartverket Kommuneinfo");
    setStep(
      "municipality",
      "done",
      `${kommuneData.kommunenavn} (${kommuneData.kommunenummer ?? ""})${
        countyName ? `, ${countyName}` : ""
      }`
    );
  } else if (municipalityName) {
    setStep("municipality", "done", municipalityName);
  } else {
    setStep("municipality", "skipped", "Ikke tilgjengelig (utenfor Norge?)");
    warnings.push(
      "Koordinatene ligger muligens utenfor norsk fastland eller Kartverkets kommunegrenser."
    );
  }

  const firstHeight = hoydeData?.punkter?.[0];
  const elevationMeters =
    typeof firstHeight?.z === "number" && Number.isFinite(firstHeight.z)
      ? Number(firstHeight.z.toFixed(1))
      : undefined;
  const terrainType = formatTerrainLabel(firstHeight?.terreng);

  if (elevationMeters !== undefined) {
    sourcesUsed.push("Kartverket Høyde (DTM1)");
    setStep(
      "elevation",
      "done",
      `${elevationMeters.toLocaleString("nb-NO")} moh.${
        terrainType ? ` · ${terrainType}` : ""
      }`
    );
  } else {
    setStep("elevation", "skipped", "Høydedata ikke tilgjengelig");
  }

  // Step 4 & Step 5 in parallel: NVE Varsom + Brønnøysundregistrene
  setStep("nve", "running");
  setStep("brreg", "running");

  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const nvePromise = municipalityCode
    ? Promise.all([
        fetchJsonWithTimeout<NveWarningEntry[]>(
          `https://api01.nve.no/hydrology/forecast/flood/v1.0.10/api/Warning/Municipality/${municipalityCode}/1/${today}/${tomorrow}`,
          8000
        ),
        fetchJsonWithTimeout<NveWarningEntry[]>(
          `https://api01.nve.no/hydrology/forecast/landslide/v1.0.10/api/Warning/Municipality/${municipalityCode}/1/${today}/${tomorrow}`,
          8000
        ),
      ])
    : Promise.resolve<[null, null]>([null, null]);

  const brregQueryUrl =
    chosen.streetAddress && chosen.postalCode
      ? `https://data.brreg.no/enhetsregisteret/api/enheter?forretningsadresse.adresse=${encodeURIComponent(
          chosen.streetAddress
        )}&forretningsadresse.postnummer=${encodeURIComponent(chosen.postalCode)}&size=8`
      : chosen.streetAddress
      ? `https://data.brreg.no/enhetsregisteret/api/enheter?forretningsadresse.adresse=${encodeURIComponent(
          chosen.streetAddress
        )}&size=8`
      : null;

  const brregPromise = brregQueryUrl
    ? fetchJsonWithTimeout<BrregResponse>(brregQueryUrl, 8000)
    : Promise.resolve(null);

  const policePromise = fetchPolitietDistrictNews(countyName, municipalityName, 6);
  const [[floodArr, slideArr], brregRes, policeRes] = await Promise.all([
    nvePromise,
    brregPromise,
    policePromise,
  ]);
  if (policeRes.items.length > 0) {
    sourcesUsed.push(`${policeRes.district.label} (politiet.no/siste-nytt)`);
  }

  let nveFloodLevel: number | undefined;
  let nveFloodText: string | undefined;
  let nveLandslideLevel: number | undefined;
  let nveLandslideText: string | undefined;

  if (floodArr?.[0]) {
    const lvl = Number(floodArr[0].ActivityLevel);
    if (Number.isFinite(lvl) && lvl > 0) nveFloodLevel = lvl;
    if (floodArr[0].MainText) nveFloodText = floodArr[0].MainText.trim();
  }
  if (slideArr?.[0]) {
    const lvl = Number(slideArr[0].ActivityLevel);
    if (Number.isFinite(lvl) && lvl > 0) nveLandslideLevel = lvl;
    if (slideArr[0].MainText) nveLandslideText = slideArr[0].MainText.trim();
  }

  if (nveFloodLevel !== undefined || nveLandslideLevel !== undefined) {
    sourcesUsed.push("NVE Varsom");
    setStep(
      "nve",
      "done",
      `Flom nivå ${nveFloodLevel ?? 1} · Jordskred nivå ${nveLandslideLevel ?? 1}`
    );
  } else {
    setStep("nve", "skipped", municipalityCode ? "Ingen aktivt varseldata" : "Mangler kommunenr.");
  }

  const registeredEntities: ObjectRegisteredEntity[] = (brregRes?._embedded?.enheter ?? [])
    .filter((e) => e.navn && e.organisasjonsnummer)
    .map((e) => ({
      name: e.navn as string,
      orgNumber: e.organisasjonsnummer as string,
      industry: e.naeringskode1?.beskrivelse,
      employees: typeof e.antallAnsatte === "number" ? e.antallAnsatte : undefined,
    }));

  if (registeredEntities.length > 0) {
    sourcesUsed.push("Brønnøysundregistrene");
    setStep(
      "brreg",
      "done",
      `${registeredEntities.length} registrerte virksomheter på adressen`
    );
  } else {
    setStep("brreg", "skipped", "Ingen enheter registrert på gateadressen");
  }

  const streetAddress = chosen.streetAddress || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
  const overrideName = options?.objectNameOverride?.trim();
  const objectName =
    overrideName ||
    (chosen.streetAddress
      ? chosen.streetAddress
      : municipalityName
      ? `Objekt i ${municipalityName} (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`
      : `Objekt (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`);

  const totalEmployeesOnSite = registeredEntities.reduce(
    (sum, ent) => sum + (ent.employees ?? 0),
    0
  );
  const sizeProfile: SizeProfile =
    totalEmployeesOnSite >= 150 ? "middels" : "liten";

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
  const googleMapsEmbedUrl = `https://maps.google.com/maps?q=${latitude},${longitude}&z=16&output=embed`;

  const coordStr = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
  const fullAddressLine = [
    chosen.streetAddress,
    [chosen.postalCode, chosen.postalCity].filter(Boolean).join(" "),
    municipalityName ? `${municipalityName} kommune` : undefined,
  ]
    .filter(Boolean)
    .join(", ");

  const lowElevationNote =
    elevationMeters !== undefined && elevationMeters <= 4
      ? ` Vesentlig merknad: Lav kotehøyde (${elevationMeters.toLocaleString(
          "nb-NO"
        )} moh.) indikerer direkte eksponering for stormflo, fremtidig havnivåstigning og oppdemming av overvann ved ekstremnedbør.`
      : "";

  const nveSummaryParts: string[] = [];
  if (nveFloodLevel) nveSummaryParts.push(`flomvarsel nivå ${nveFloodLevel}`);
  if (nveLandslideLevel) nveSummaryParts.push(`jordskredvarsel nivå ${nveLandslideLevel}`);
  const nveSummary =
    nveSummaryParts.length > 0
      ? ` Naturfareindikatorer ved oppslagstidspunktet (NVE Varsom for ${
          municipalityName ?? "kommunen"
        }): ${nveSummaryParts.join(" og ")}.`
      : "";

  const geographyAndNature = [
    `Lokasjons- og terrengprofil: Objektet «${objectName}» er plassert ved ${
      fullAddressLine || coordStr
    }${countyName ? ` (${countyName})` : ""}.`,
    `Geodetisk referanse: WGS84 ${coordStr}${
      chosen.cadastralId ? ` · Matrikkelidentitet: ${chosen.cadastralId}` : ""
    }.`,
    elevationMeters !== undefined
      ? `Topografi (Kartverket DTM1): Terrenghøyde målt til ${elevationMeters.toLocaleString(
          "nb-NO"
        )} moh.${
          terrainType ? ` i terrengkategori «${terrainType}»` : ""
        }.${lowElevationNote}`
      : "",
    nveSummary.trim(),
  ]
    .filter(Boolean)
    .join(" ");

  const demographics =
    registeredEntities.length > 0
      ? `Bruker- og personellgrunnlag: På adressen er det registrert ${
          registeredEntities.length
        } juridisk(e) virksomhet(er) i Enhetsregisteret${
          totalEmployeesOnSite > 0
            ? ` med til sammen ca. ${totalEmployeesOnSite.toLocaleString("nb-NO")} ansatte`
            : ""
        }. I tillegg må daglige besøkende, brukere og eventuelle sårbare persongrupper utenom ordinær arbeidstid hensyntas i evakueringsdimensjoneringen.`
      : `Bruker- og personellgrunnlag: Det bør kartlegges maksimalt antall samtidige ansatte, besøkende, beboere og eventuelle sårbare brukergrupper som oppholder seg ved ${
          chosen.streetAddress || coordStr
        } på dag- og kveldstid.`;

  const businessAndActivities =
    registeredEntities.length > 0
      ? `Registrert aktivitet på objektet (Brønnøysundregistrene, ${
          chosen.streetAddress
        }): ${registeredEntities
          .slice(0, 6)
          .map(
            (e) =>
              `${e.name} (org.nr. ${e.orgNumber}${e.industry ? `, ${e.industry}` : ""}${
                e.employees ? `, ${e.employees} ans.` : ""
              })`
          )
          .join("; ")}. Sambruk av fellesarealer og tekniske føringsveier krever samordnet beredskapsledelse.`
      : `Operasjonell aktivitet: Objektrettet drift, tekniske installasjoner og verdiopphopning ved ${objectName} (${
          fullAddressLine || coordStr
        }).`;

  const criticalSupplyLines = `Kritiske forsyningslinjer: Objektet ved ${
    chosen.streetAddress || coordStr
  } er operasjonelt avhengig av uavbrutt elkraft, elektronisk kommunikasjon (fiber/mobilnett), kommunalt drikke- og slokkevann, avløpskapasitet, eventuell fjernvarme/kjøling samt uhindret kjøreatkomst for utrykningskjøretøy i ${
    municipalityName ?? "vertskommunen"
  }.`;

  const externalFactors = `Eksterne risikofaktorer: Omgivelseseksponering fra tilstøtende bebyggelse, nærliggende transportårer, nabovirksomheter og regional infrastruktur i ${
    municipalityName ?? "området"
  }${
    countyName ? ` (${countyName})` : ""
  }, samt avhengighet av kommunale farekart og offentlig infrastrukturkapasitet.`;

  const totalDefense = `Totalforsvar og samvirke: Vurdering av hvorvidt objektet understøtter samfunnskritiske funksjoner, vertskapslandstøtte eller nødetatenes innsatsevne, samt etablerte samvirkerutiner med ${
    municipalityName ?? "vertskommunens"
  } kriseledelse og nødetater.`;

  const populationOrSizeNote = [
    chosen.cadastralId,
    elevationMeters !== undefined ? `${elevationMeters.toLocaleString("nb-NO")} moh.` : undefined,
    `Koordinater ${coordStr}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return {
    rawInput,
    inputKind: parsed.inputKind,
    objectName,
    analysisTitle: `Objekt-ROS – ${objectName}`,
    mode: "virksomhet",
    sizeProfile,
    streetAddress,
    postalCode: chosen.postalCode,
    postalCity: chosen.postalCity,
    municipalityName,
    municipalityCode,
    countyName,
    cadastralId: chosen.cadastralId,
    latitude,
    longitude,
    elevationMeters,
    terrainType,
    googleMapsUrl,
    googleMapsEmbedUrl,
    nveFloodLevel,
    nveFloodText,
    nveLandslideLevel,
    nveLandslideText,
    policeDistrictName: policeRes.district.label,
    policeDistrictUrl: policeRes.district.webUrl,
    policeNews: policeRes.items,
    registeredEntities,
    candidates,
    populationOrSizeNote,
    background: `Mandat og formål: Denne objektrettede risiko- og sårbarhetsanalysen evaluerer fysisk risikoeksponering, tekniske barrierer og beredskapsevne for ${objectName}${
      fullAddressLine ? ` (${fullAddressLine})` : ""
    }. Geodetisk og regulatorisk datagrunnlag er innhentet fra ${sourcesUsed.join(", ")}.`,
    goals: DSB_EXAMPLE_GOALS_VIRKSOMHET,
    guidelines:
      "Metodisk rammeverk: Analysen er strukturert etter DSBs metodeveileder (rev. 2022) tilpasset enkeltobjekt/eiendom, kombinert med vurdering av stedsspesifikke naturfarer (DTM1/NVE), tekniske enkeltpunktsfeil (SPOF) og kontinuitetsstyring.",
    geographyAndNature,
    demographics,
    criticalSupplyLines,
    businessAndActivities,
    totalDefense,
    externalFactors,
    sourcesUsed: Array.from(new Set(sourcesUsed)),
    warnings,
  };
}
