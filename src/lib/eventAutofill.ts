import {
  annualToHundredYearPercent,
  createEmptyEvent,
  suggestOverallConsequence,
  suggestRiskLevel,
  suggestUncertaintyLevel,
} from "@/lib/calculations";
import {
  ConsequenceScore,
  ConsequenceTypeKey,
  ProbabilityLevel,
  RosEvent,
  RosProject,
  ThreeLevel,
  VulnerabilityLevel,
} from "@/types/ros";

type EventDomain =
  | "flood"
  | "landslide"
  | "extreme_weather"
  | "fire"
  | "power_supply"
  | "water_supply"
  | "telecom"
  | "cyber"
  | "health"
  | "pollution"
  | "transport"
  | "security"
  | "general";

function detectEventDomain(name: string, category: string): EventDomain {
  const text = `${category} ${name}`.toLocaleLowerCase("nb-NO");
  if (/skred|ras|kvikkleire|jordskred|snøskred|steinras/.test(text)) return "landslide";
  if (/flom|overvann|stormflo|vassdrag|vannstand|oversvøm/.test(text)) return "flood";
  if (/ekstremvær|uvær|orkan|storm|vindkast|isregn|tørke|hetebølge|kulde/.test(text))
    return "extreme_weather";
  if (/brann|skogbrann|eksplosjon|røyk/.test(text)) return "fire";
  if (/drikkevann|vannforsyning|kokevarsel|vannverk|avløp/.test(text)) return "water_supply";
  if (/ekom|mobilnett|fiber|telekom|kommunikasjon|nødnett/.test(text)) return "telecom";
  if (/strøm|kraft|energi|forsyningssvikt|fjernvarme/.test(text)) return "power_supply";
  if (/cyber|ikt|dataangrep|løsepenge|digital|hacking|datainnbrudd|systemutfall/.test(text))
    return "cyber";
  if (/smitte|pandemi|epidemi|sykdom|helse|legionella|matbåren/.test(text)) return "health";
  if (/forurens|utslipp|olje|kjemikal|gass|farlig gods|cbrne|atom/.test(text)) return "pollution";
  if (/trafikk|vei|veg|tunnel|jernbane|tog|skip|maritim|luftfart|transport|ulykke/.test(text))
    return "transport";
  if (/kriminalitet|sabotasje|terror|vold|trussel|sikkerhetspolit|krig|drone|tilsiktet|spionasje/.test(text))
    return "security";
  return "general";
}

interface DomainTemplate {
  publicSourceRef: string;
  climateDefault: boolean;
  securityDefault: boolean;
  functionPatterns: RegExp[];
  contributingFactors: string[];
  existingMeasures: string[];
  aggravating: string;
  cascading: string;
  governanceImpact: string;
  evacuationNeeded: boolean;
  evacuationDetails: string;
  publicWarningNeeded: boolean;
  publicWarningDetails: string;
  vulnerabilityLevel: VulnerabilityLevel;
  annualProbPercent: number;
  probLevel: ProbabilityLevel;
  probRationale: string;
  consequenceScores: Partial<Record<ConsequenceTypeKey, { score: ConsequenceScore; rationale: string }>>;
  uncertaintyCriteria: {
    limitedData: boolean;
    poorlyUnderstood: boolean;
    expertDisagreement: boolean;
    sensitiveAssumptions: boolean;
  };
  uncertaintyRationale: string;
  controllabilityLevel: ThreeLevel;
  controllabilityRationale: string;
  preventive: { text: string; virkemiddel: "Forebygging" | "Kvalitetssikring" }[];
  mitigating: { text: string; virkemiddel: "Beredskap" | "Kvalitetssikring" }[];
}

const DOMAIN_TEMPLATES: Record<EventDomain, DomainTemplate> = {
  flood: {
    publicSourceRef: "NVE Varsom, Norsk klimaservicesenter (KSS) og DSBs krisescenarioer",
    climateDefault: true,
    securityDefault: false,
    functionPatterns: [/vann|avløp/i, /kraft|strøm/i, /transport|vei/i, /helse|omsorg/i, /beredskap|redning/i],
    contributingFactors: [
      "Intens styrtregn eller langvarig nedbør kombinert med snøsmelting (Norsk klimaservicesenter)",
      "Underdimensjonerte stikkrenner, kulverter og overvannsledninger i tettbygde områder",
      "Tette avløpsveier, høy grunnvannstand og bebyggelse i flomutsatte soner (NVE flomsonekart)",
    ],
    existingMeasures: [
      "Overvåking av farevarsler fra Meteorologisk institutt og NVE Varsom (varsom.no)",
      "Kommunalt/lokalt planverk for overvannshåndtering og beredskapslager for flomvern",
      "Varslingsrutiner mot innbyggere, driftspersonell og nødetater ved gult/oransje/rødt varsel",
    ],
    aggravating:
      "Tett overflateavrenning, kritiske tekniske rom i kjelleretasjer, sårbare innbyggere i utsatte områder og begrenset omkjøringskapasitet forsterker sårbarheten.",
    cascading:
      "Flom og overvann kan slå ut transformatorstasjoner, pumpestasjoner for vann/avløp, stenge viktige tilkomstveier og forsinke utrykning fra nødetater.",
    governanceImpact:
      "Kriseledelse må koordinere evakuering, teknisk drift, nabokommuner og Statsforvalteren samtidig over flere døgn.",
    evacuationNeeded: true,
    evacuationDetails: "Behov for forebyggende evakuering av utsatte boliger, institusjoner eller bygg nær flomutsatte vassdrag.",
    publicWarningNeeded: true,
    publicWarningDetails: "Varsling via SMS-varsling/Nødvarsel, nettsider, lokalmedia og politiets kanaler ved stigende vannstand.",
    vulnerabilityLevel: "Høy",
    annualProbPercent: 2,
    probLevel: 3,
    probRationale:
      "Basert på NVE-statistikk og klimafremskrivninger fra Norsk klimaservicesenter forventes hyppigere episoder med ekstremnedbør og lokal flom i et 100-årsperspektiv.",
    consequenceScores: {
      dodsfall: { score: 1, rationale: "Begrenset fare for tap av liv ved tidlig varsling, men risiko ved rask vannstigning eller ferdsel i vannmasser." },
      skaderSykdom: { score: 2, rationale: "Risiko for personskader og psykososiale belastninger under evakuering og opprydding." },
      naturmiljo: { score: 3, rationale: "Erosjon, forurensning fra overløp og skader på kulturminner og naturområder." },
      direkteOkonomi: { score: 4, rationale: "Betydelige materielle skader på bygg, vei, vann-/avløpsnett og driftsstans (Finans Norges naturskadestatistikk)." },
      grunnleggendeBehov: { score: 3, rationale: "Midlertidig bortfall av vei, lokal strømforsyning og vann/avløp i berørte områder." },
      dagligliv: { score: 2, rationale: "Krevende koordinering over flere døgn, men håndterbart med etablert kriseledelse." },
      indirekteOkonomi: { score: 1, rationale: "Forventning om rask informasjon og tydelig oppfølging av forebyggende flomsikring." },
    },
    uncertaintyCriteria: {
      limitedData: false,
      poorlyUnderstood: false,
      expertDisagreement: false,
      sensitiveAssumptions: true,
    },
    uncertaintyRationale:
      "Historiske flomdata og NVE-kart gir godt kunnskapsgrunnlag, men fremtidig klimapåslag og lokale nedbørsmengder gir følsomhet i anslagene.",
    controllabilityLevel: "Høy",
    controllabilityRationale:
      "Kan i stor grad påvirkes gjennom arealplanlegging, overvannstiltak, vedlikehold av stikkrenner og fysisk flomsikring.",
    preventive: [
      { text: "Kartlegge og oppgradere kritiske stikkrenner, kulverter og åpne flomveier basert på NVEs flomsonekart", virkemiddel: "Forebygging" },
      { text: "Stille krav til lokal overvannshåndtering (blågrønn infrastruktur) og flomsikre byggegrenser i arealplaner", virkemiddel: "Forebygging" },
    ],
    mitigating: [
      { text: "Etablere forhåndsdefinerte tiltakskort, mobilt flomvern og avtaler om pumpe- og entreprenørkapasitet", virkemiddel: "Beredskap" },
      { text: "Øve evakuerings- og befolkningsvarslingsrutiner ved oransje og rødt NVE-farevarsel", virkemiddel: "Kvalitetssikring" },
    ],
  },

  landslide: {
    publicSourceRef: "NVE skredfarekart (varsom.no), NGU kvikkleirekart og DSBs metodeveileder",
    climateDefault: true,
    securityDefault: false,
    functionPatterns: [/transport|vei/i, /kraft|strøm/i, /vann|avløp/i, /beredskap|redning/i, /helse|omsorg/i],
    contributingFactors: [
      "Høy vannmetning i løsmasser etter intens nedbør eller rask snøsmelting (NVE)",
      "Marine leireavsetninger / kvikkleiresoner eller bratt fjellterreng med fryse-/tinesykluser (NGU)",
      "Terrenginngrep, anleggsarbeid eller undergraving langs elveløp og skråninger",
    ],
    existingMeasures: [
      "Bruk av NVEs aktsomhets- og faresonekart for skred og kvikkleire i byggesaksbehandling",
      "Løpende oppfølging av jordskred- og snøskredvarsler på varsom.no",
      "Geoteknisk kontroll ved terrenginngrep i registrerte aktsomhetsområder",
    ],
    aggravating:
      "Skred skjer ofte brått med kort eller ingen forvarslingstid, noe som gir begrenset mulighet for akutt evakuering.",
    cascading:
      "Kan kutte hovedveier, jernbane, høyspentlinjer, fiber og hovedvannledninger, samt isolere hele grender eller bydeler.",
    governanceImpact:
      "Krever umiddelbar samordning mellom politi, brann/redning, geoteknisk ekspertise (NVE) og lokal kriseledelse.",
    evacuationNeeded: true,
    evacuationDetails: "Umiddelbar evakuering av berørte og tilstøtende faresoner inntil geotekniker/NVE friskmelder området.",
    publicWarningNeeded: true,
    publicWarningDetails: "Akutt varsling gjennom politiet, Nødvarsel og kommunale informasjonskanaler.",
    vulnerabilityLevel: "Høy",
    annualProbPercent: 1,
    probLevel: 3,
    probRationale:
      "Økende nedbørsintensitet og flere fryse-/tineepisoder øker sannsynligheten for jord-, flom- og steinskred i et 100-årsperspektiv (NVE/KSS).",
    consequenceScores: {
      dodsfall: { score: 3, rationale: "Kort forvarslingstid medfører alvorlig fare for tap av liv dersom bebyggelse eller trafikkert vei rammes." },
      skaderSykdom: { score: 3, rationale: "Risiko for alvorlige fysiske skader og langvarig psykososial belastning for evakuerte." },
      naturmiljo: { score: 3, rationale: "Varige terrengendringer, skader på vassdrag og tap av natur-/kulturverdier." },
      direkteOkonomi: { score: 4, rationale: "Store kostnader til sikring, gjenoppbygging av infrastruktur og tap av eiendom." },
      grunnleggendeBehov: { score: 3, rationale: "Langvarig stenging av transportårer og bortfall av lokal strøm, ekom og vann." },
      dagligliv: { score: 3, rationale: "Høy belastning på kriseledelse, evakueringssenter og innbyggeroppfølging over uker." },
      indirekteOkonomi: { score: 2, rationale: "Stort informasjonsbehov og spørsmål om arealforvaltning og grunnundersøkelser." },
    },
    uncertaintyCriteria: {
      limitedData: true,
      poorlyUnderstood: false,
      expertDisagreement: false,
      sensitiveAssumptions: true,
    },
    uncertaintyRationale:
      "Lokal grunnforholdsvariasjon og utløsningstidspunkt gir moderat til høy usikkerhet selv med NVEs aktsomhetskart.",
    controllabilityLevel: "Middels",
    controllabilityRationale:
      "Sannsynligheten kan reduseres gjennom streng arealstyring, drenering og sikringstiltak, mens akutte naturprosesser har begrenset direkte styrbarhet.",
    preventive: [
      { text: "Gjennomføre geoteknisk kartlegging og streng håndheving av sikkerhetskrav (TEK17) i alle NVE-aktsomhetssoner", virkemiddel: "Forebygging" },
      { text: "Etablere rutiner for kontroll av drenering, erosjonssikring og terrenginngrep i utsatte skråninger", virkemiddel: "Forebygging" },
    ],
    mitigating: [
      { text: "Oppdatere evakueringsplaner og avtaler om rask geoteknisk bistand ved farevarsel eller skredhendelse", virkemiddel: "Beredskap" },
      { text: "Planlegge alternative transport- og forsyningsruter for områder med én adkomstvei", virkemiddel: "Beredskap" },
    ],
  },

  extreme_weather: {
    publicSourceRef: "Meteorologisk institutt (MET), NVE og DSBs nasjonale risikobilde",
    climateDefault: true,
    securityDefault: false,
    functionPatterns: [/kraft|strøm/i, /ekom|kommunikasjon/i, /transport|vei/i, /helse|omsorg/i, /beredskap|redning/i],
    contributingFactors: [
      "Kraftige lavtrykk med vindkast av orkan styrke, stormflo eller ekstrem nedbør (MET)",
      "Sårbar luftlinjeinfrastruktur for kraft og elektronisk kommunikasjon i skog- og kystområder",
      "Samtidig belastning på tvers av flere kommuner/regioner som binder opp felles beredskapsressurser",
    ],
    existingMeasures: [
      "Overvåking av MET-farevarsler (yr.no / varsom.no) og tidlig innkalling av kriseledelse",
      "Beredskapsavtaler med nettselskap, entreprenører og frivillige organisasjoner",
      "Informasjonsberedskap mot innbyggere og sårbare grupper",
    ],
    aggravating:
      "Ekstremvær rammer ofte store geografiske områder samtidig, slik at nabohjelp og regionale ressurser blir hardt presset.",
    cascading:
      "Trefall og vindskader fører til strømbrudd, som etter få timer rammer mobilnett/ekom, trygghetsalarmer, vannpumper og oppvarming.",
    governanceImpact:
      "Kriseledelsen må håndtere samtidige hendelser med redusert elektronisk kommunikasjon og stengte veier.",
    evacuationNeeded: false,
    evacuationDetails: "Behov for midlertidig flytting av hjemmeboende med livsviktig medisinsk utstyr ved langvarig strømbrudd.",
    publicWarningNeeded: true,
    publicWarningDetails: "Forhåndsvarsling via SMS, nettsider og lokalradio før uværet treffer, med råd om egenberedskap.",
    vulnerabilityLevel: "Høy",
    annualProbPercent: 5,
    probLevel: 4,
    probRationale:
      "Historiske hendelser og klimaprojeksjoner fra MET/KSS tilsier høy sannsynlighet for ett eller flere kraftige ekstremvær i løpet av en 100-årsperiode.",
    consequenceScores: {
      dodsfall: { score: 1, rationale: "Risiko for alvorlige ulykker ved fallende trær, løse gjenstander eller manglende nødvarsling." },
      skaderSykdom: { score: 2, rationale: "Flere personskader og krevende forhold for utryknings- og driftspersonell." },
      naturmiljo: { score: 3, rationale: "Omfattende vindfall i skog og skader på verneverdige bygg og kulturlandskap." },
      direkteOkonomi: { score: 3, rationale: "Betydelige skader på bygninger, kaianlegg, strømnett og næringsvirksomhet." },
      grunnleggendeBehov: { score: 4, rationale: "Samtidig bortfall av kraft, ekom og fremkommelighet kan vare i flere døgn." },
      dagligliv: { score: 2, rationale: "Høy arbeidsbelastning, men forutsigbar mobilisering takket være MET-forvarsel." },
      indirekteOkonomi: { score: 1, rationale: "Lav risiko for varig tillitssvekkelse ved god forhåndsinformasjon." },
    },
    uncertaintyCriteria: {
      limitedData: false,
      poorlyUnderstood: false,
      expertDisagreement: false,
      sensitiveAssumptions: true,
    },
    uncertaintyRationale:
      "God statistikk fra MET på ekstremvær, men eksakt treffpunkt, varighet og samtidighet av følgehendelser gir noe usikkerhet.",
    controllabilityLevel: "Middels",
    controllabilityRationale:
      "Selve været kan ikke styres, men konsekvensene kan reduseres kraftig gjennom kabling, nødstrøm, skogrydding og god egenberedskap.",
    preventive: [
      { text: "Gjennomgå skogrydding i linjetraseer og sikre utsatte tak, stillaser og tekniske installasjoner før uværssesong", virkemiddel: "Forebygging" },
      { text: "Styrke egenberedskapen i befolkningen (DSBs råd om 7 døgn) og kartlegge sårbare hjemmeboende", virkemiddel: "Forebygging" },
    ],
    mitigating: [
      { text: "Sikre nødstrøm på kritiske bygg, omsorgsboliger og oppmøtesteder ved bortfall av strøm og mobilnett", virkemiddel: "Beredskap" },
      { text: "Etablere rutiner for rask opprettelse av fysiske oppmøtesteder ved ekom-utfall", virkemiddel: "Beredskap" },
    ],
  },

  fire: {
    publicSourceRef: "DSBs brannstatistikk (brannstatistikk.no) og forskrift om brannforebygging",
    climateDefault: false,
    securityDefault: false,
    functionPatterns: [/helse|omsorg/i, /beredskap|redning/i, /vann|avløp/i, /kraft|strøm/i, /transport|vei/i],
    contributingFactors: [
      "Teknisk feil i elektrisk anlegg, varmgang i lade-/batteriutstyr eller menneskelig feil (DSB brannstatistikk)",
      "Brannspredning i eldre trehusbebyggelse, store næringsbygg eller tørr vegetasjon ved sterk vind",
      "Begrenset slokkevannskapasitet eller forsinket innsatstid for brann- og redningsvesen",
    ],
    existingMeasures: [
      "Brannalarmanlegg med direktevarsling, brannceller og periodisk tilsyn fra brannvesenet",
      "Slokkevannsplan og samarbeid med lokalt brann- og redningsvesen",
      "Interne rutiner for brannvern, slokkeutstyr og årlige evakueringsøvelser",
    ],
    aggravating:
      "Rask røykutvikling, krevende evakuering av personer med nedsatt funksjonsevne eller høy brannbelastning øker skadepotensialet.",
    cascading:
      "Giftig røykspredning kan kreve evakuering av nærområder, stenging av skoler/veier og forurenset slokkevann kan belaste miljø og vannkilder.",
    governanceImpact:
      "Kriseledelse må raskt etablere evakuert- og pårørendesenter (EPS), psykososialt kriseteam og løpende krisekommunikasjon.",
    evacuationNeeded: true,
    evacuationDetails: "Akutt evakuering av rammet bygg og eventuelle nabobygg i røykretningen til forhåndsutpekt samlingsplass/EPS.",
    publicWarningNeeded: true,
    publicWarningDetails: "Rask melding via politi og kommunale kanaler om å lukke vinduer og ventilasjon ved røykspredning.",
    vulnerabilityLevel: "Middels",
    annualProbPercent: 3,
    probLevel: 3,
    probRationale:
      "DSBs nasjonale brannstatistikk viser at større bygnings- og næringsbranner forekommer jevnlig på tvers av norske kommuner og virksomheter.",
    consequenceScores: {
      dodsfall: { score: 3, rationale: "Alvorlig fare for tap av liv dersom brann oppstår i bygninger med overnatting, omsorg eller stor persontetthet." },
      skaderSykdom: { score: 3, rationale: "Risiko for brann- og røykskader blant både berørte og innsatspersonell." },
      naturmiljo: { score: 2, rationale: "Risiko for tap av kulturhistorisk bebyggelse eller lokal forurensning fra slokkevann." },
      direkteOkonomi: { score: 4, rationale: "Store materielle verdier, driftsavbrudd og kostnader til midlertidige lokaler og gjenoppbygging." },
      grunnleggendeBehov: { score: 2, rationale: "Kan ramme kritiske bygg (helse/omsorg, teknisk drift eller knutepunkt) lokalt." },
      dagligliv: { score: 2, rationale: "Krever rask mobilisering av EPS og kriseteam, men håndteres godt gjennom etablerte rutiner." },
      indirekteOkonomi: { score: 1, rationale: "Stiller krav til dokumentert brannsikkerhet og godt systematisk forebyggingsarbeid." },
    },
    uncertaintyCriteria: {
      limitedData: false,
      poorlyUnderstood: false,
      expertDisagreement: false,
      sensitiveAssumptions: false,
    },
    uncertaintyRationale:
      "Godt nasjonalt og lokalt erfaringsgrunnlag gjennom DSBs brannstatistikk og brannvesenets tilsynsdata gir lav usikkerhet.",
    controllabilityLevel: "Høy",
    controllabilityRationale:
      "Brannrisiko kan styres svært effektivt gjennom tekniske barrierer (sprinkler, seksjonering, el-kontroll), tilsyn og øvelser.",
    preventive: [
      { text: "Gjennomføre systematisk el-kontroll, termografering og revisjon av brannceller og slokkevannskapasitet", virkemiddel: "Forebygging" },
      { text: "Prioritere automatisk slokkeanlegg (sprinkler/vanntåke) i bygg med sårbare brukergrupper eller høy brannbelastning", virkemiddel: "Forebygging" },
    ],
    mitigating: [
      { text: "Øve etablering av evakuert- og pårørendesenter (EPS) og samvirke med brann- og redningsvesenet årlig", virkemiddel: "Beredskap" },
      { text: "Sikre oppdaterte innsatsplaner og nøkkel-/tilgangsløsninger for nødetatene ved alle kritiske objekter", virkemiddel: "Kvalitetssikring" },
    ],
  },

  power_supply: {
    publicSourceRef: "NVE/RME (kraftforsyningsberedskap) og DSBs analyse av langvarig strømbrudd",
    climateDefault: false,
    securityDefault: false,
    functionPatterns: [/kraft|strøm/i, /ekom|kommunikasjon/i, /vann|avløp/i, /helse|omsorg/i, /transport|vei/i],
    contributingFactors: [
      "Teknisk feil i transformatorstasjon, regionalnett eller sentralnettet (NVE/Statnett)",
      "Ekstremvær, ising på kraftlinjer, gravskade eller tilsiktet skadeverk mot kraftanlegg",
      "Høy belastning i vinterkulde kombinert med redusert overføringskapasitet",
    ],
    existingMeasures: [
      "Ringmating og omkoblingsmuligheter i regionalt/lokalt strømnett (nettselskap)",
      "Stasjonære nødstrømsaggregater på prioriterte institusjoner og kritiske driftssentraler",
      "Prioriteringsliste for strømgjenoppretting avtalt med lokalt nettselskap",
    ],
    aggravating:
      "Kraftforsyning er den mest sentrale innsatsfaktoren i moderne samfunn; bortfall i sterk vinterkulde forsterker konsekvensene dramatisk innen 24 timer.",
    cascading:
      "Utløser kaskadeeffekter mot mobilnett og internett (etter 2–4 timers batterireserve), betalingsløsninger, vann- og avløpspumper, oppvarming og helse-/omsorgstjenester.",
    governanceImpact:
      "Kriseledelsen mister ordinære digitale verktøy og må over på Nødnett, nødstrøm og manuelle rutiner.",
    evacuationNeeded: true,
    evacuationDetails: "Evakuering av sårbare innbyggere/pasienter til oppvarmede oppmøtesteder med nødstrøm ved bortfall over 24 timer vinterstid.",
    publicWarningNeeded: true,
    publicWarningDetails: "Informasjon via DAB-radio, oppmøtesteder og tilgjengelige kanaler før mobilnettets batterireserve tømmes.",
    vulnerabilityLevel: "Svært høy",
    annualProbPercent: 2,
    probLevel: 3,
    probRationale:
      "Kortere strømbrudd skjer ofte, mens et omfattende og langvarig bortfall (> 24 timer) vurderes som moderat sannsynlig i et 100-årsperspektiv (DSB/NVE).",
    consequenceScores: {
      dodsfall: { score: 2, rationale: "Risiko for liv og helse hos sårbare grupper ved langvarig kulde og bortfall av medisinsk utstyr/trygghetsalarmer." },
      skaderSykdom: { score: 2, rationale: "Økt risiko for nedkjøling, ulykker ved alternativ fyring og forsinket nødhjelp." },
      naturmiljo: { score: 2, rationale: "Avløpspumper som stanser kan føre til utslipp til vassdrag og sjø." },
      direkteOkonomi: { score: 4, rationale: "Omfattende driftsstans i næringsliv, matvaretap og frostskader på bygg og rørnett." },
      grunnleggendeBehov: { score: 5, rationale: "Kritiske samfunnsfunksjoner som ekom, vann/avløp, betalingsformidling og helse rammes bredt." },
      dagligliv: { score: 3, rationale: "Krevende kriseledelse når både strøm og ordinær elektronisk kommunikasjon faller ut." },
      indirekteOkonomi: { score: 2, rationale: "Økende uro dersom innbyggere ikke får informasjon om forventet rettetid og hjelpetilbud." },
    },
    uncertaintyCriteria: {
      limitedData: false,
      poorlyUnderstood: false,
      expertDisagreement: false,
      sensitiveAssumptions: true,
    },
    uncertaintyRationale:
      "Avhengighetene til kraft er godt kjent, men varigheten av bortfall og årstid/temperatur gir stor følsomhet i konsekvensbildet.",
    controllabilityLevel: "Middels",
    controllabilityRationale:
      "Regionalt strømnett styres av nettselskap/Statnett, men egen sårbarhet kan reduseres kraftig med nødstrøm, drivstoffavtaler og kontinuitetsplaner.",
    preventive: [
      { text: "Kartlegge og oppdatere prioriterte strømavtakere i samarbeid med lokalt nettselskap", virkemiddel: "Forebygging" },
      { text: "Installere faste tilkoblingspunkter for mobile aggregater på kritiske bygg og vann-/avløpsanlegg", virkemiddel: "Forebygging" },
    ],
    mitigating: [
      { text: "Sikre minst 72 timers drivstoffreserve og testrutiner for alle eksisterende nødstrømsaggregater", virkemiddel: "Beredskap" },
      { text: "Etablere og øve plan for fysiske oppmøtesteder og manuell oppfølging av hjemmeboende ved strøm- og ekomutfall", virkemiddel: "Beredskap" },
    ],
  },

  water_supply: {
    publicSourceRef: "Mattilsynet, Folkehelseinstituttet (FHI) og Drikkevannsforskriften",
    climateDefault: false,
    securityDefault: false,
    functionPatterns: [/vann|avløp/i, /helse|omsorg/i, /beredskap|redning/i, /kraft|strøm/i],
    contributingFactors: [
      "Brudd på hovedvannledning, pumpehavari eller strømbrudd ved vannbehandlingsanlegg",
      "Forurensning av råvannskilde etter styrtregn, jordbruk eller svikt i hygienisk barriere (Mattilsynet)",
      "Manglende reservevannskilde eller utilstrekkelig ringledningssystem",
    ],
    existingMeasures: [
      "Kontinuerlig overvåking av vannkvalitet, trykk og desinfeksjon (UV/klor) ved vannverket",
      "Rutiner for rask utsendelse av kokevarsel og samarbeid med Mattilsynet",
      "Beredskapsavtaler for nødvann (tankbiler/vanntanker)",
    ],
    aggravating:
      "Sykehus, sykehjem, skoler, næringsmiddelbedrifter og brannvesenets slokkevannsforsyning er umiddelbart sårbare ved trykkfall eller forurensning.",
    cascading:
      "Bortfall av slokkevann øker brannrisikoen dramatisk; manglende drikkevann lammer helseinstitusjoner, barnehager og matproduksjon.",
    governanceImpact:
      "Krever tett samordning mellom teknisk drift, kommuneoverlege, Mattilsynet og krisekommunikasjon for utdeling av nødvann.",
    evacuationNeeded: false,
    evacuationDetails: "Normalt ikke evakuering, men behov for nødvannsforsyning til institusjoner og sårbare innbyggere.",
    publicWarningNeeded: true,
    publicWarningDetails: "Umiddelbart kokevarsel og informasjon om tappesteder for nødvann via SMS-varsling og nettsider.",
    vulnerabilityLevel: "Høy",
    annualProbPercent: 3,
    probLevel: 3,
    probRationale:
      "Rapportering til Mattilsynet viser at ledningsbrudd og kokevarsler forekommer jevnlig i norske vannverk.",
    consequenceScores: {
      dodsfall: { score: 1, rationale: "Lav dødelighet ved raskt kokevarsel, men alvorlig risiko for sårbare ved bakteriell forurensning." },
      skaderSykdom: { score: 3, rationale: "Stort antall personer kan rammes av vannbåren sykdom dersom forurensning ikke oppdages tidsnok." },
      naturmiljo: { score: 1, rationale: "Begrenset skade på naturmiljø, med unntak av eventuell råvannsforurensning." },
      direkteOkonomi: { score: 3, rationale: "Store kostnader til nødvann, reparasjon og driftsstans i næringsmiddel- og serveringsbransjen." },
      grunnleggendeBehov: { score: 4, rationale: "Direkte bortfall av drikkevann, sanitærforhold og redusert slokkevannskapasitet." },
      dagligliv: { score: 2, rationale: "Krevende logistikk for nødvann og kommunikasjon over flere døgn." },
      indirekteOkonomi: { score: 2, rationale: "Befolkningen har høye forventninger til trygt og stabilt drikkevann." },
    },
    uncertaintyCriteria: {
      limitedData: false,
      poorlyUnderstood: false,
      expertDisagreement: false,
      sensitiveAssumptions: false,
    },
    uncertaintyRationale:
      "God kunnskap om rørnett, vannkvalitet og beredskapskrav gjennom Drikkevannsforskriften.",
    controllabilityLevel: "Høy",
    controllabilityRationale:
      "Vannforsyning ligger normalt direkte under egen/interkommunal kontroll og kan styrkes gjennom reservevann, nødstrøm og lekkasjeovervåking.",
    preventive: [
      { text: "Etablere to uavhengige hygieniske barrierer og vurdere reservevannskilde eller sammenkobling med nabovannverk", virkemiddel: "Forebygging" },
      { text: "Prioritere fornyelse av kritiske hovedledninger og installere trykk-/kvalitetssensorer i sanntid", virkemiddel: "Forebygging" },
    ],
    mitigating: [
      { text: "Oppdatere nødvannsplan med ferdige tappesteder, tankavtaler og prioritert leveranse til helseinstitusjoner", virkemiddel: "Beredskap" },
      { text: "Teste SMS-varsling for kokevarsel og samvirke med Mattilsynet årlig", virkemiddel: "Kvalitetssikring" },
    ],
  },

  telecom: {
    publicSourceRef: "Nasjonal kommunikasjonsmyndighet (Nkom) og DSBs analyser av ekom-bortfall",
    climateDefault: false,
    securityDefault: false,
    functionPatterns: [/ekom|kommunikasjon/i, /beredskap|redning/i, /helse|omsorg/i, /kraft|strøm/i],
    contributingFactors: [
      "Fiberbrudd ved gravearbeid, flom/skred eller manglende fysisk redundans i føringsveier (Nkom)",
      "Strømbrudd som tømmer 2–4 timers batterireserve på mobilbasestasjoner",
      "Teknisk feil, programvarefeil eller sabotasje mot sentrale knutepunkter",
    ],
    existingMeasures: [
      "Nødnett med forsterket batterireserve for nødetater og kriseledelse",
      "Nkoms program for forsterket ekom i utvalgte prioriterte basestasjoner",
      "Avtalte fysiske oppmøtesteder ved bortfall av mobil- og internettdekning",
    ],
    aggravating:
      "Moderne varsling, trygghetsalarmer, betalingsterminaler og fagsystemer er nær 100 % avhengige av mobilnett og fiber.",
    cascading:
      "Innbyggere får ikke ringt 110/112/113, trygghetsalarmer i hjemmetjenesten slutter å virke, og elektronisk betalingsformidling stopper.",
    governanceImpact:
      "Kriseledelse må kommunisere via Nødnett, satellitt/reservekanal og fysiske budbringere/oppmøtesteder.",
    evacuationNeeded: false,
    evacuationDetails: "Ikke ordinær evakuering, men aktiv fysisk oppsøking av sårbare brukere med trygghetsalarm.",
    publicWarningNeeded: true,
    publicWarningDetails: "Informasjon via DAB-radio, oppslag på oppmøtesteder og patruljerende personell.",
    vulnerabilityLevel: "Høy",
    annualProbPercent: 4,
    probLevel: 3,
    probRationale:
      "Nkoms hendelsesstatistikk viser at regionale fiber- og mobilutfall skjer hvert år i Norge.",
    consequenceScores: {
      dodsfall: { score: 2, rationale: "Forsinket varsling av akutt sykdom eller ulykke når nødnumre og trygghetsalarmer faller ut." },
      skaderSykdom: { score: 2, rationale: "Økt risiko for alvorlige helsefølger ved forsinket ambulanse- og legevaktsinnsats." },
      naturmiljo: { score: 0, rationale: "Ingen direkte skade på natur- eller kulturmiljø." },
      direkteOkonomi: { score: 3, rationale: "Stans i kortbetaling, handel og digital virksomhetsdrift." },
      grunnleggendeBehov: { score: 4, rationale: "Bortfall av ekom lammer varsling, betaling, digitale helsetjenester og koordinering." },
      dagligliv: { score: 3, rationale: "Krevende å innkalle og koordinere ressurser uten mobil og e-post." },
      indirekteOkonomi: { score: 2, rationale: "Utfordrende å nå befolkningen med oppdatert kriseinformasjon." },
    },
    uncertaintyCriteria: {
      limitedData: false,
      poorlyUnderstood: false,
      expertDisagreement: false,
      sensitiveAssumptions: true,
    },
    uncertaintyRationale:
      "Sårbarheten i lokale basestasjoner og skjulte felles føringsveier (single points of failure) er ikke alltid fullt dokumentert.",
    controllabilityLevel: "Middels",
    controllabilityRationale:
      "Kommersielle ekom-nett eies av teleoperatørene, men egen beredskap kan styrkes med Nødnett, dobbel fremføring, Starlink/satellitt og manuelle rutiner.",
    preventive: [
      { text: "Kartlegge fremføringsveier for fiber til kritiske bygg og bestille fysisk adskilt redundans der det mangler", virkemiddel: "Forebygging" },
      { text: "Samarbeide med Nkom og teleoperatører om forsterket ekom og batterireserve på lokale basestasjoner", virkemiddel: "Forebygging" },
    ],
    mitigating: [
      { text: "Etablere og kunngjøre fysiske oppmøtesteder bemannet med Nødnett ved ekom-bortfall over 2 timer", virkemiddel: "Beredskap" },
      { text: "Gjennomføre jevnlige Nødnett-øvelser og ha oppdaterte papirlister over sårbare brukere", virkemiddel: "Kvalitetssikring" },
    ],
  },

  cyber: {
    publicSourceRef: "NSM Risiko, PST Nasjonal trusselvurdering og KommuneCSIRT / NorCERT",
    climateDefault: false,
    securityDefault: true,
    functionPatterns: [/ikt|digital|data/i, /ekom|kommunikasjon/i, /helse|omsorg/i, /beredskap|redning/i],
    contributingFactors: [
      "Målrettet løsepengevirus (ransomware) eller utnyttelse av sårbarheter i eksponerte tjenester (NSM Risiko)",
      "Phishing, stjålne påloggingsdata eller kompromittering via leverandørkjeden",
      "Manglende nettverkssegmentering eller utilstrekkelig offline/uforanderlig sikkerhetskopi",
    ],
    existingMeasures: [
      "Flerfaktorautentisering (MFA), brannmurer, endepunktssikring og sikkerhetsoppdateringer (NSMs grunnprinsipper)",
      "Tilknytning til sektoriell responsenhet (f.eks. KommuneCSIRT / HelseCERT / KraftCERT / NSM)",
      "Rutiner for sikkerhetskopiering og hendelseshåndtering ved IKT-avvik",
    ],
    aggravating:
      "Digitaliserte kjerneprosesser (pasientjournal, saksbehandling, styringssystemer/OT) gjør organisasjonen svært sårbar ved langvarig systemstans.",
    cascading:
      "Kan føre til full stopp i fagsystemer i uker/måneder, lekkasje av sensitive personopplysninger, brudd i leveranser og store gjenopprettingskostnader.",
    governanceImpact:
      "Kriseledelse må lede organisasjonen over i manuelle reserverutiner samtidig som teknisk etterforskning, politianmeldelse og Datatilsynet-varsling pågår.",
    evacuationNeeded: false,
    evacuationDetails: "Ingen fysisk evakuering, men omstilling til papirbaserte reserveløsninger i helse, drift og publikumstjenester.",
    publicWarningNeeded: true,
    publicWarningDetails: "Rask og åpen informasjon via alternativ nettside/media og varsling til berørte ved personopplysningsbrudd (GDPR 72-timersfrist).",
    vulnerabilityLevel: "Svært høy",
    annualProbPercent: 5,
    probLevel: 4,
    probRationale:
      "NSM og PST vurderer trusselen fra både profittmotivert cyberkriminalitet og statlige aktører mot norske offentlige og private virksomheter som vedvarende høy.",
    consequenceScores: {
      dodsfall: { score: 1, rationale: "Indirekte risiko ved bortfall av journalsystemer, medisinering eller kritisk OT-styring." },
      skaderSykdom: { score: 2, rationale: "Økt fare for feilbehandling og høy belastning på ansatte ved manuell drift over lang tid." },
      naturmiljo: { score: 0, rationale: "Ingen direkte natur- eller kulturskade (med mindre OT-anlegg for vann/avløp manipuleres)." },
      direkteOkonomi: { score: 4, rationale: "Erfaringer fra norske angrep (f.eks. Østre Toten, Norsk Hydro) viser titalls til hundretalls millioner i gjenopprettingskostnader." },
      grunnleggendeBehov: { score: 4, rationale: "Langvarig bortfall av digitale fagsystemer, e-post, lønn/økonomi og publikumstjenester." },
      dagligliv: { score: 4, rationale: "Betydelig svekkelse av styringsevne og informasjonsflyt når hele IKT-plattformen må isoleres." },
      indirekteOkonomi: { score: 3, rationale: "Lekkasje av sensitive personopplysninger svekker innbyggernes og kundenes tillit." },
    },
    uncertaintyCriteria: {
      limitedData: false,
      poorlyUnderstood: false,
      expertDisagreement: false,
      sensitiveAssumptions: true,
    },
    uncertaintyRationale:
      "Trusselbildet utvikler seg raskt (NSM/PST), og reell gjenopprettingstid (RTO) avhenger sterkt av backup-integritet og skadeomfang.",
    controllabilityLevel: "Høy",
    controllabilityRationale:
      "Kan i stor grad styres gjennom NSMs grunnprinsipper for IKT-sikkerhet, segmentering, offline backup, tilgangskontroll og øvelser.",
    preventive: [
      { text: "Implementere NSMs grunnprinsipper for IKT-sikkerhet fullt ut, inkl. MFA overalt, nettverkssegmentering og uforanderlig offline backup", virkemiddel: "Forebygging" },
      { text: "Gjennomføre årlige sikkerhetstester, leverandørrevisjoner og opplæring mot phishing/sosial manipulering", virkemiddel: "Kvalitetssikring" },
    ],
    mitigating: [
      { text: "Øve overgang til manuelle reserverutiner (papir/offline) og gjenoppretting fra backup for alle kritiske fagsystemer", virkemiddel: "Beredskap" },
      { text: "Sikre forhåndsavklart varslingskjede mot NSM/CERT, politiet og Datatilsynet samt alternativ kommunikasjonskanal", virkemiddel: "Beredskap" },
    ],
  },

  health: {
    publicSourceRef: "Folkehelseinstituttet (FHI), Helsedirektoratet og smittevernloven",
    climateDefault: false,
    securityDefault: false,
    functionPatterns: [/helse|omsorg/i, /beredskap|redning/i, /vann|avløp/i],
    contributingFactors: [
      "Utbrudd av ny eller mutert smittsom sykdom med høy smittsomhet (FHI)",
      "Høyt sykefravær samtidig i helse-, omsorgs- og andre kritiske nøkkelfunksjoner",
      "Internasjonal mobilitet og tett kontakt i institusjoner, skoler og kollektivtransport",
    ],
    existingMeasures: [
      "Smittevernplan, pandemiplan og kommuneoverlege/bedriftshelsetjeneste",
      "Beredskapslager av smittevernutstyr og rutiner for hygiene og isolering",
      "Samarbeid med FHI, Helsedirektoratet og regionale helseforetak",
    ],
    aggravating:
      "Samtidig høyt sykefravær rammer evnen til å bemanne kritiske funksjoner over uker og måneder.",
    cascading:
      "Overbelastning av helsetjenester, forsinket behandling av andre sykdommer, stengte skoler/barnehager og store samfunnsøkonomiske konsekvenser.",
    governanceImpact:
      "Langvarig kriseledelse med krevende avveininger mellom smittevern, tjenestetilbud, økonomi og befolkningens belastning.",
    evacuationNeeded: false,
    evacuationDetails: "Behov for isolering, kohortinndeling og omdisponering av personell fremfor fysisk evakuering.",
    publicWarningNeeded: true,
    publicWarningDetails: "Løpende folkehelseinformasjon i tråd med råd fra FHI og Helsedirektoratet.",
    vulnerabilityLevel: "Høy",
    annualProbPercent: 3,
    probLevel: 3,
    probRationale:
      "FHI og DSB vurderer at større smitteutbrudd eller pandemier har betydelig sannsynlighet over et 100-årsperspektiv.",
    consequenceScores: {
      dodsfall: { score: 3, rationale: "Risiko for økt dødelighet blant eldre og risikogrupper ved alvorlig smitteutbrudd." },
      skaderSykdom: { score: 4, rationale: "Mange syke samtidig, potensielle senskader og høy psykososial belastning." },
      naturmiljo: { score: 0, rationale: "Ingen direkte skade på natur- eller kulturmiljø." },
      direkteOkonomi: { score: 4, rationale: "Stort produksjonstap, sykefravær og ekstrautgifter til smittevern og bemanning." },
      grunnleggendeBehov: { score: 4, rationale: "Høyt sykefravær utfordrer kontinuiteten i helse, omsorg, skole og teknisk drift." },
      dagligliv: { score: 3, rationale: "Langvarig belastning på ledelse og nøkkelpersonell over flere måneder." },
      indirekteOkonomi: { score: 2, rationale: "Stiller store krav til tydelig, faktabasert kommunikasjon og forholdsmessige tiltak." },
    },
    uncertaintyCriteria: {
      limitedData: false,
      poorlyUnderstood: true,
      expertDisagreement: false,
      sensitiveAssumptions: true,
    },
    uncertaintyRationale:
      "Alvorlighetsgrad og smitteevne for nye patogener er usikker inntil et faktisk utbrudd oppstår (FHI).",
    controllabilityLevel: "Middels",
    controllabilityRationale:
      "Utbrudd kan ikke hindres lokalt, men konsekvensene reduseres vesentlig gjennom smittevernplan, vaksinasjon, lagerhold og kontinuitetsplaner.",
    preventive: [
      { text: "Hold smittevern- og pandemiplan oppdatert med erfaringer fra tidligere utbrudd og FHIs veiledere", virkemiddel: "Forebygging" },
      { text: "Sikre rullerende beredskapslager av smittevernutstyr og tydelige rutiner for infeksjonskontroll", virkemiddel: "Forebygging" },
    ],
    mitigating: [
      { text: "Utarbeide bemannings- og kontinuitetsplaner for 30–40 % samtidig fravær i kritiske tjenester", virkemiddel: "Beredskap" },
      { text: "Etablere plan for rask massevaksinasjon og styrket informasjonstjeneste til innbyggere/ansatte", virkemiddel: "Beredskap" },
    ],
  },

  pollution: {
    publicSourceRef: "Kystverket, Miljødirektoratet og Interkommunalt utvalg mot akutt forurensning (IUA)",
    climateDefault: false,
    securityDefault: false,
    functionPatterns: [/vann|avløp/i, /transport|vei/i, /beredskap|redning/i, /helse|omsorg/i],
    contributingFactors: [
      "Trafikkulykke med tankbil/farlig gods, skipsgrunnstøting eller lekkasje fra industrianlegg",
      "Teknisk svikt i lagertanker, rørledninger eller kjemikaliehåndtering",
      "Ekstremvær eller flom som utløser ukontrollert avrenning fra forurenset grunn eller deponi",
    ],
    existingMeasures: [
      "Tilknytning til Interkommunalt utvalg mot akutt forurensning (IUA) og brannvesenets kjemikaliedykker-/lenseressurser",
      "Varslingsplikt til 110 og Kystverket ved akutt forurensning (forurensningsloven)",
      "Kartlegging av sårbare natur- og drikkevannsområder",
    ],
    aggravating:
      "Utslipp nær drikkevannskilder, elver, kystlinje eller tettbebyggelse gir rask spredning og høye oppryddingskostnader.",
    cascading:
      "Giftig gassky kan kreve evakuering og stenging av hovedveier; olje- eller kjemikalieutslipp kan sette vannkilder og næringsområder ut av spill.",
    governanceImpact:
      "Krever rask samordning mellom brannvesen, politi, IUA, Kystverket, Statsforvalteren og lokal kriseledelse.",
    evacuationNeeded: true,
    evacuationDetails: "Evakuering eller beskjed om å holde seg innendørs med lukkede vinduer ved giftig gassutslipp.",
    publicWarningNeeded: true,
    publicWarningDetails: "Akutt befolkningsvarsling via politiet/Nødvarsel og oppdateringer om sikkerhetssoner.",
    vulnerabilityLevel: "Middels",
    annualProbPercent: 2,
    probLevel: 3,
    probRationale:
      "Transport av farlig gods på vei/jernbane/sjø og industriell lagring innebærer vedvarende risiko for akutte utslipp (Kystverket/DSB).",
    consequenceScores: {
      dodsfall: { score: 1, rationale: "Risiko ved akutt eksponering for giftig gass eller brannfarlige kjemikalier." },
      skaderSykdom: { score: 2, rationale: "Fare for etseskader, inhalasjonsskader og akutt forgiftning i nærområdet." },
      naturmiljo: { score: 4, rationale: "Alvorlige og langvarige skader på marint miljø, vassdrag, dyreliv og sårbare naturområder." },
      direkteOkonomi: { score: 3, rationale: "Høye kostnader til opprydding, sanering og driftsavbrudd i fiskeri/reiseliv/næring." },
      grunnleggendeBehov: { score: 2, rationale: "Kan stenge transportårer eller true lokale drikkevannskilder." },
      dagligliv: { score: 2, rationale: "Tydelig ansvarsdeling via IUA og Kystverket, men krevende innsats ved store utslipp." },
      indirekteOkonomi: { score: 1, rationale: "Krever rask og transparent kommunikasjon om helse- og miljøfare." },
    },
    uncertaintyCriteria: {
      limitedData: false,
      poorlyUnderstood: false,
      expertDisagreement: false,
      sensitiveAssumptions: true,
    },
    uncertaintyRationale:
      "Konsekvensen avhenger sterkt av stofftype, mengde, vindretning/strømforhold og nærhet til sårbare områder.",
    controllabilityLevel: "Middels",
    controllabilityRationale:
      "Strengere krav til sikring av egne anlegg og god IUA-beredskap gir merkbar effekt, men gjennomgangstrafikk er delvis utenfor lokal kontroll.",
    preventive: [
      { text: "Kartlegge faste kjemikalielagre og transportruter for farlig gods nær drikkevannskilder og tettbebyggelse", virkemiddel: "Forebygging" },
      { text: "Stille krav til oppsamlingskar, barrierer og rutiner ved lagring av drivstoff og kjemikalier", virkemiddel: "Forebygging" },
    ],
    mitigating: [
      { text: "Sikre oppdatert IUA-beredskapsplan, oljelenser og jevnlige samvirkeøvelser med brannvesen og Kystverket", virkemiddel: "Beredskap" },
      { text: "Ha forhåndsdefinerte rutiner for prøvetaking og beskyttelse av utsatte vassdrag og vanninntak", virkemiddel: "Kvalitetssikring" },
    ],
  },

  transport: {
    publicSourceRef: "Statens vegvesen, Statens havarikommisjon (SHK) og DSB",
    climateDefault: false,
    securityDefault: false,
    functionPatterns: [/transport|vei/i, /beredskap|redning/i, /helse|omsorg/i],
    contributingFactors: [
      "Krevende kjøreforhold, høy hastighet, menneskelig feil eller teknisk svikt på kjøretøy/tog/fartøy (SHK)",
      "Ulykke eller brann i tunnel, på hovedvei, jernbane eller knutepunkt med mange reisende",
      "Blandet trafikk med tungtransport, kollektivtrafikk og myke trafikanter",
    ],
    existingMeasures: [
      "Trafikksikkerhetstiltak, vegtrafikksentral (VTS), tunnelovervåking og nødetatenes redningsplaner",
      "Samarbeidsavtaler med Statens vegvesen, Bane NOR / kollektivselskap og frivillige redningsorganisasjoner",
      "Etablerte rutiner for psykososialt kriseteam og pårørendesenter (EPS)",
    ],
    aggravating:
      "Ulykker i tunneler, på broer eller i områder med lang utrykningstid øker faren for alvorlig skadeomfang og krevende redningsarbeid.",
    cascading:
      "Langvarig stenging av hovedfartsåre, forsinket varelevering og utrykning, samt høy belastning på akuttmottak og lokal helsetjeneste.",
    governanceImpact:
      "Politiet leder redningsinnsatsen (LRS), mens lokal kriseledelse støtter med EPS, kriseteam, omkjøring og pårørendeoppfølging.",
    evacuationNeeded: true,
    evacuationDetails: "Evakuering av uskadd publikum/passasjerer til evakuert- og pårørendesenter (EPS).",
    publicWarningNeeded: true,
    publicWarningDetails: "Trafikkmeldinger via Statens vegvesen (175), politiet og lokalmedia om stengte veier og omkjøring.",
    vulnerabilityLevel: "Middels",
    annualProbPercent: 4,
    probLevel: 3,
    probRationale:
      "Ulykkesstatistikk fra Statens vegvesen og SHK viser at alvorlige massekadehendelser i transport forekommer med jevne mellomrom nasjonalt.",
    consequenceScores: {
      dodsfall: { score: 3, rationale: "Alvorlig fare for flere omkomne ved buss-, tog-, tunnel- eller større trafikkulykke." },
      skaderSykdom: { score: 3, rationale: "Mange skadde samtidig kan gi høy akutt belastning på ambulanse, legevakt og sykehus." },
      naturmiljo: { score: 1, rationale: "Begrenset miljøskade med mindre drivstoff eller farlig gods lekker ut." },
      direkteOkonomi: { score: 3, rationale: "Skader på infrastruktur, kjøretøy og kostnader ved langvarig stengt transportåre." },
      grunnleggendeBehov: { score: 3, rationale: "Bortfall av hovedvei eller jernbane rammer pendling, varetransport og fremkommelighet." },
      dagligliv: { score: 2, rationale: "Klare ansvarslinjer gjennom nødetatene, med lokal støttefunksjon for EPS og kriseteam." },
      indirekteOkonomi: { score: 1, rationale: "Normalt lav risiko for tillitstap ved god og respektfull håndtering." },
    },
    uncertaintyCriteria: {
      limitedData: false,
      poorlyUnderstood: false,
      expertDisagreement: false,
      sensitiveAssumptions: false,
    },
    uncertaintyRationale:
      "Godt statistisk grunnlag fra Statens vegvesen og SHK gir lav til moderat usikkerhet.",
    controllabilityLevel: "Middels",
    controllabilityRationale:
      "Stamveier og jernbane forvaltes nasjonalt, men trafikksikkerhetstiltak lokalt, god skiltet omkjøring og samvirkeøvelser reduserer konsekvensene.",
    preventive: [
      { text: "Følge opp trafikksikkerhetsplan og samarbeide med Statens vegvesen/fylkeskommune om utbedring av ulykkespunkter", virkemiddel: "Forebygging" },
      { text: "Sikre oppdaterte innsatskort og tilgjengelig slokkevann/rømningsveier ved utsatte tunneler og knutepunkter", virkemiddel: "Forebygging" },
    ],
    mitigating: [
      { text: "Øve samvirke mellom nødetater, kriseteam og evakuert-/pårørendesenter (EPS) ved større transportulykker", virkemiddel: "Beredskap" },
      { text: "Avklare omkjøringsruter og beredskap for å holde alternative veier åpne ved langvarig stenging", virkemiddel: "Beredskap" },
    ],
  },

  security: {
    publicSourceRef: "PST Nasjonal trusselvurdering, Etterretningstjenesten (Fokus), Politiet og Totalforsvaret",
    climateDefault: false,
    securityDefault: true,
    functionPatterns: [/beredskap|redning/i, /kraft|strøm/i, /ekom|kommunikasjon/i, /vann|avløp/i, /ikt|digital/i],
    contributingFactors: [
      "Skjerpet sikkerhetspolitisk situasjon i Europa med økt risiko for sammensatte trusler og sabotasje (PST / E-tjenesten)",
      "Fysisk eller digital kartlegging, droneaktivitet eller innsiderisiko mot skjermingsverdige objekter og infrastruktur",
      "Tilsiktede voldshandlinger eller trusler mot offentlige bygg, skoler eller større arrangementer (Politiet)",
    ],
    existingMeasures: [
      "Samarbeid med lokalt politidistrikt, Statsforvalteren og totalforsvarsaktører (HV/Sivilforsvaret)",
      "Adgangskontroll, sikring av kritiske tekniske anlegg og varslingsrutiner ved mistenkelig aktivitet",
      "Vurdering av sikkerhetsloven og skjerming av sensitiv infrastrukturinformasjon",
    ],
    aggravating:
      "Tilsiktede handlinger kan rettes målrettet mot de mest sårbare punktene på verst tenkelig tidspunkt og kombineres med påvirkningsoperasjoner.",
    cascading:
      "Kan gi samtidige bortfall i kraft, vann, ekom eller IKT, skape sterk frykt i befolkningen og kreve langvarig vakthold og sikring.",
    governanceImpact:
      "Krever tett samvirke med politi, Forsvaret/Heimevernet og overordnede myndigheter, samt høy sikkerhet i egen krisekommunikasjon.",
    evacuationNeeded: true,
    evacuationDetails: "Behov for rask sikring (PLIVO-rutiner) eller evakuering i tett samråd med politiet.",
    publicWarningNeeded: true,
    publicWarningDetails: "Koordinert kriseinformasjon i samråd med politiet for å motvirke rykter og desinformasjon.",
    vulnerabilityLevel: "Høy",
    annualProbPercent: 2,
    probLevel: 3,
    probRationale:
      "I tråd med DSBs metodeveileder tas sikkerhetspolitiske hendelser og tilsiktede handlinger ofte for gitt eller vurderes med utgangspunkt i PSTs åpne trusselvurdering.",
    consequenceScores: {
      dodsfall: { score: 3, rationale: "Alvorlig fare for tap av liv ved tilsiktede voldshandlinger eller sabotasje mot kritisk infrastruktur." },
      skaderSykdom: { score: 3, rationale: "Risiko for alvorlige fysiske skader og sterk frykt og utrygghet i lokalsamfunnet." },
      naturmiljo: { score: 1, rationale: "Avhenger av mål for eventuell sabotasje." },
      direkteOkonomi: { score: 4, rationale: "Store kostnader til sikring, vakthold, driftsavbrudd og gjenoppbygging." },
      grunnleggendeBehov: { score: 4, rationale: "Målrettet sabotasje kan ramme flere kritiske samfunnsfunksjoner samtidig." },
      dagligliv: { score: 3, rationale: "Høy belastning på ledelse, sikkerhetsrutiner og håndtering av desinformasjon." },
      indirekteOkonomi: { score: 4, rationale: "Tilsiktede hendelser og påvirkning har som formål å svekke tillit og samfunnsstabilitet." },
    },
    uncertaintyCriteria: {
      limitedData: true,
      poorlyUnderstood: true,
      expertDisagreement: false,
      sensitiveAssumptions: true,
    },
    uncertaintyRationale:
      "Tilsiktede handlinger utføres av tilpasningsdyktige aktører med skjult intensjon og kapasitet, noe som gir høy usikkerhet (PST/DSB).",
    controllabilityLevel: "Middels",
    controllabilityRationale:
      "Trusselaktørers intensjon kan ikke styres lokalt, men fysisk sikring, adgangskontroll, informasjonssikkerhet og totalforsvarssamvirke reduserer sårbarheten betydelig.",
    preventive: [
      { text: "Gjennomføre sikringsgjennomgang av kritiske objekter (vannverk, tekniske bygg, IKT) og styrke adgangs- og besøkskontroll", virkemiddel: "Forebygging" },
      { text: "Vurdere skjerming av sensitiv infrastrukturinformasjon og etablere rutiner for rapportering av mistenkelig aktivitet til politiet", virkemiddel: "Kvalitetssikring" },
    ],
    mitigating: [
      { text: "Oppdatere samvirkeplaner med politidistriktet, Sivilforsvaret og Heimevernet i rammen av Totalforsvaret", virkemiddel: "Beredskap" },
      { text: "Øve PLIVO-/sikkerhetsrutiner og krisekommunikasjon mot desinformasjon", virkemiddel: "Beredskap" },
    ],
  },

  general: {
    publicSourceRef: "DSBs metodeveileder for helhetlig ROS (2022) og nasjonale krisescenarioer",
    climateDefault: false,
    securityDefault: false,
    functionPatterns: [/beredskap|redning/i, /helse|omsorg/i, /kraft|strøm/i],
    contributingFactors: [
      "Teknisk svikt, menneskelig feil eller uforutsett ytre påvirkning",
      "Manglende redundans eller avhengighet til eksterne leverandører og infrastruktur",
      "Samtidige hendelser som reduserer tilgjengelig kapasitet og responstid",
    ],
    existingMeasures: [
      "Overordnet beredskapsplan, varslingslister og etablert kriseledelse",
      "Løpende avviksbehandling, internkontroll og samarbeid med nødetater",
      "Kontinuitetsrutiner for kritiske tjenester og oppgaver",
    ],
    aggravating:
      "Avhengighet til enkeltpersoner, sårbare brukergrupper eller lang responstid fra eksterne leverandører kan forsterke hendelsen.",
    cascading:
      "Hendelsen kan gi følgevirkninger for tilstøtende tjenester, økonomi, omdømme og samarbeidspartnere dersom den vedvarer.",
    governanceImpact:
      "Kriseledelsen må mobiliseres for situasjonsforståelse, ressursallokering og koordinert kommunikasjon.",
    evacuationNeeded: false,
    evacuationDetails: "Vurderes fortløpende ut fra hendelsens faktiske utvikling og råd fra nødetatene.",
    publicWarningNeeded: true,
    publicWarningDetails: "Rask og tydelig informasjon via egne nettsider, varslingssystem og media.",
    vulnerabilityLevel: "Middels",
    annualProbPercent: 2,
    probLevel: 3,
    probRationale:
      "Vurdert som moderat sannsynlig i et 100-årsperspektiv basert på generelt erfaringsgrunnlag og DSBs metodikk; juster etter lokal historikk.",
    consequenceScores: {
      dodsfall: { score: 1, rationale: "Begrenset risiko for tap av liv ved normale forhold og rask respons." },
      skaderSykdom: { score: 2, rationale: "Risiko for personskader eller belastning for berørte ansatte og innbyggere." },
      naturmiljo: { score: 1, rationale: "Begrenset påvirkning på natur- og kulturmiljø." },
      direkteOkonomi: { score: 3, rationale: "Direkte skadekostnader, merarbeid og midlertidig driftsavbrudd." },
      grunnleggendeBehov: { score: 3, rationale: "Midlertidig redusert leveringsevne i én eller flere kritiske funksjoner." },
      dagligliv: { score: 2, rationale: "Krevende koordinering i akuttfasen, håndterbart med etablert kriseorganisasjon." },
      indirekteOkonomi: { score: 1, rationale: "Tillit ivaretas ved åpen, rask og etterrettelig kommunikasjon." },
    },
    uncertaintyCriteria: {
      limitedData: true,
      poorlyUnderstood: false,
      expertDisagreement: false,
      sensitiveAssumptions: false,
    },
    uncertaintyRationale:
      "Foreløpig vurdering basert på tilgjengelige offentlige kilder; anbefales kvalitetssikret med lokale fagmiljøer.",
    controllabilityLevel: "Middels",
    controllabilityRationale:
      "Sårbarhet og konsekvenser kan reduseres systematisk gjennom forebyggende barrierer, tydelige rutiner og øvelser.",
    preventive: [
      { text: "Gjennomgå og forsterke forebyggende barrierer, rutiner og internkontroll knyttet til hendelsen", virkemiddel: "Forebygging" },
      { text: "Avklare roller, SLA-krav og kontaktpunkter med relevante eksterne leverandører og etater", virkemiddel: "Kvalitetssikring" },
    ],
    mitigating: [
      { text: "Utarbeide konkret tiltakskort for hendelsen i beredskapsplanen", virkemiddel: "Beredskap" },
      { text: "Gjennomføre skrivebordsøvelse med kriseledelsen og involverte fagområder", virkemiddel: "Kvalitetssikring" },
    ],
  },
};

export interface AutofillEventInput {
  number: number;
  name: string;
  category: string;
  selectionRationale?: string;
  climateFactor?: boolean;
  securityCrisis?: boolean;
  exemptFromPublic?: boolean;
  extraContextNote?: string;
}

export function buildAutofilledEvent(
  project: RosProject,
  input: AutofillEventInput
): RosEvent {
  const evt = createEmptyEvent(input.number, input.name.trim(), input.category);
  const domain = detectEventDomain(evt.name, evt.category);
  const tpl = DOMAIN_TEMPLATES[domain];

  const isEnterprise = project.profile.mode === "virksomhet";
  const orgName =
    project.profile.organizationName.trim() ||
    (isEnterprise ? "virksomheten" : "kommunen");
  const meta = project.researchMetadata;

  // Gather public context snippets from already-imported public registries (SSB, Brreg, Kartverket, NVE, Politiet)
  const publicFacts: string[] = [];
  if (meta?.countyName) {
    publicFacts.push(`Fylke: ${meta.countyName}`);
  }
  if (meta?.population) {
    publicFacts.push(
      `Innbyggertall (SSB${meta.populationYear ? ` ${meta.populationYear}` : ""}): ${meta.population.toLocaleString("nb-NO")}`
    );
  }
  if (meta?.employees) {
    publicFacts.push(`Ansatte (Brreg): ${meta.employees.toLocaleString("nb-NO")}`);
  }
  if (meta?.industry) {
    publicFacts.push(`Bransje: ${meta.industry}`);
  }
  if (meta?.streetAddress) {
    publicFacts.push(
      `Lokasjon: ${meta.streetAddress}${
        meta.elevationMeters !== undefined ? ` (${meta.elevationMeters} moh., Kartverket)` : ""
      }`
    );
  }
  if (domain === "flood" && meta?.nveFloodLevel) {
    publicFacts.push(`NVE Varsom flomvarsel ved import: nivå ${meta.nveFloodLevel}`);
  }
  if (domain === "landslide" && meta?.nveLandslideLevel) {
    publicFacts.push(`NVE Varsom jordskredvarsel ved import: nivå ${meta.nveLandslideLevel}`);
  }

  // Match any saved public news / police district items relevant to this event
  const matchingNews = (project.savedNews ?? []).filter((n) => {
    const hay = `${n.title} ${n.categoryHint ?? ""}`.toLocaleLowerCase("nb-NO");
    return (
      n.categoryHint?.toLocaleLowerCase("nb-NO") === evt.category.toLocaleLowerCase("nb-NO") ||
      evt.name
        .toLocaleLowerCase("nb-NO")
        .split(/\s+/)
        .some((word) => word.length >= 4 && hay.includes(word))
    );
  });

  evt.climateFactor = input.climateFactor ?? tpl.climateDefault;
  evt.securityCrisis = input.securityCrisis ?? tpl.securityDefault;
  evt.exemptFromPublic = Boolean(input.exemptFromPublic);

  if (evt.climateFactor) {
    evt.climateFactorNote =
      "Vurdert med fremtidig klimapåslag i tråd med Norsk klimaservicesenter (KSS) og DSBs anbefalinger.";
  }
  if (evt.exemptFromPublic) {
    evt.exemptRationale =
      "Unntatt offentlighet etter offentleglova § 24 tredje ledd (informasjon som kan lette gjennomføringen av straffbare handlinger / sikkerhetssensitive sårbarheter).";
  }

  evt.selectionRationale =
    input.selectionRationale?.trim() ||
    `Valgt ut som relevant uønsket hendelse for ${orgName} basert på kategori «${evt.category}» og kunnskapsgrunnlag fra ${tpl.publicSourceRef}.`;

  // 2.2 Hendelsesbeskrivelse
  const descParts: string[] = [
    `Scenario for ${orgName}: ${evt.name} (${evt.category}). Hendelsen kan oppstå brått eller utvikle seg over flere døgn og utfordre både forebyggende barrierer og ordinær beredskapskapasitet.`,
  ];
  if (publicFacts.length > 0) {
    descParts.push(`Offentlig grunnlagsdata: ${publicFacts.join(" · ")}.`);
  }
  if (matchingNews.length > 0) {
    const firstNews = matchingNews[0];
    descParts.push(
      `Aktuell hendelsesreferanse (${firstNews.source}, ${firstNews.publishedAt.slice(0, 10)}): «${firstNews.title}».`
    );
  }
  if (input.extraContextNote?.trim()) {
    descParts.push(input.extraContextNote.trim());
  }
  descParts.push(`Kildegrunnlag: ${tpl.publicSourceRef}.`);
  evt.description = descParts.join("\n\n");

  evt.contributingFactors = [...tpl.contributingFactors];
  evt.existingMeasures = tpl.existingMeasures.map((m) => `• ${m}`).join("\n");

  // 2.3.1 Sårbarhetsvurdering — map to active critical functions in the project
  const activeFunctions = project.criticalFunctions.filter((f) => f.active);
  const matchedFnIds = activeFunctions
    .filter((fn) => tpl.functionPatterns.some((rx) => rx.test(`${fn.name} ${fn.description}`)))
    .map((fn) => fn.id);
  const fallbackFnIds =
    matchedFnIds.length > 0 ? matchedFnIds : activeFunctions.slice(0, 2).map((f) => f.id);

  evt.vulnerability = {
    aggravatingCharacteristics: tpl.aggravating,
    affectedFunctions: fallbackFnIds,
    cascadingEffects: tpl.cascading,
    governanceImpact: tpl.governanceImpact,
    evacuationNeeded: tpl.evacuationNeeded,
    evacuationDetails: tpl.evacuationDetails,
    publicWarningNeeded: tpl.publicWarningNeeded,
    publicWarningDetails: tpl.publicWarningDetails,
    overallLevel: tpl.vulnerabilityLevel,
    overallSummary: `Samlet sårbarhet vurderes som ${tpl.vulnerabilityLevel.toLocaleLowerCase("nb-NO")} for ${orgName} ut fra berørte kritiske funksjoner (${fallbackFnIds.length} valgt) og risiko for følgehendelser.`,
  };

  // 2.3.2 Sannsynlighetsvurdering
  const takenForGranted = evt.securityCrisis;
  evt.probability = {
    takenForGranted,
    level: tpl.probLevel,
    annualProbabilityPercent: takenForGranted ? null : tpl.annualProbPercent,
    hundredYearProbabilityPercent: takenForGranted
      ? null
      : annualToHundredYearPercent(tpl.annualProbPercent),
    rationale: tpl.probRationale,
  };

  // 2.3.3 Konsekvensvurdering
  for (const [k, entry] of Object.entries(tpl.consequenceScores)) {
    const key = k as ConsequenceTypeKey;
    if (entry && evt.consequence.entries[key]) {
      evt.consequence.entries[key] = {
        score: entry.score,
        rationale: entry.rationale,
      };
    }
  }
  const suggestedOverallCons = suggestOverallConsequence(evt.consequence.entries);
  evt.consequence.overallLevel = suggestedOverallCons;
  evt.consequence.overallRationale = `Samlet konsekvens for ${orgName} er beregnet ut fra høyeste enkeltvurdering på tvers av samfunnsverdiene (DSB-metodikk) og erfaringer fra ${tpl.publicSourceRef}.`;

  // 2.3.4 Usikkerhet
  const uncLevel = suggestUncertaintyLevel(tpl.uncertaintyCriteria);
  evt.uncertainty = {
    criteria: { ...tpl.uncertaintyCriteria },
    manualOverride: false,
    level: uncLevel,
    rationale: tpl.uncertaintyRationale,
  };

  // 2.3.5 Risiko
  const riskLevel = suggestRiskLevel(
    evt.probability.level,
    evt.consequence.overallLevel,
    evt.probability.takenForGranted
  );
  evt.risk = {
    level: riskLevel,
    rationale: `Samlet risiko vurderes som ${riskLevel.toLocaleLowerCase("nb-NO")} basert på sannsynlighet (${
      evt.probability.takenForGranted ? "tatt for gitt" : `nivå ${evt.probability.level}`
    }), samlet konsekvens (nivå ${evt.consequence.overallLevel}) og ${uncLevel.toLocaleLowerCase("nb-NO")} usikkerhet.`,
  };

  // 2.3.6 Mulige tiltak
  const stamp = Date.now();
  evt.preventiveMeasures = tpl.preventive.map((m, idx) => ({
    id: `pm-${stamp}-${idx}`,
    text: m.text,
    virkemiddel: m.virkemiddel,
  }));
  evt.mitigatingMeasures = tpl.mitigating.map((m, idx) => ({
    id: `mm-${stamp}-${idx}`,
    text: m.text,
    virkemiddel: m.virkemiddel,
  }));

  // 2.3.7 Styrbarhet
  evt.controllability = {
    level: tpl.controllabilityLevel,
    rationale: tpl.controllabilityRationale,
  };

  return evt;
}
