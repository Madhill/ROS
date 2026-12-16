import { createEmptyEvent } from "@/lib/calculations";
import { ImportedObjectDraft } from "@/lib/objectImporter";
import { ImportedOrgDraft } from "@/lib/websiteImporter";
import { ActionPlanItem, RosActor, RosEvent } from "@/types/ros";

export function buildTailoredActors(draft: ImportedOrgDraft): RosActor[] {
  const org = draft.organizationName;

  if (draft.mode === "kommune") {
    const neighborsList =
      draft.neighborMunicipalities.length > 0
        ? draft.neighborMunicipalities.join(", ")
        : "Tilstøtende nabokommuner";

    return [
      {
        id: `act-imp-1-${Date.now()}`,
        name: draft.leaderName
          ? `Kommunedirektør (${draft.leaderName})`
          : "Kommunedirektør og strategisk kriseledelse",
        organization: org,
        category: "intern",
        role: "Overordnet styrings- og beslutningsansvar for kommunal beredskapsplikt, risikoaksept og tiltaksprioritering",
        phases: { del1: true, del2: true, del3: true },
        status: "Bekreftet",
        notes: draft.orgNumber ? `Org.nr. ${draft.orgNumber}` : "",
      },
      {
        id: `act-imp-2-${Date.now()}`,
        name: "Kommunalt beredskapsråd",
        organization: org,
        category: "beredskapsrad",
        role: "Tverrsektorielt rådgivningsorgan for omforent risikoforståelse, eksterne avhengigheter og samvirke",
        phases: { del1: true, del2: true, del3: true },
        status: "Invitert",
        notes: "",
      },
      {
        id: `act-imp-3-${Date.now()}`,
        name: `Statsforvalteren i ${draft.countyName || "fylket"}`,
        organization: `Statsforvalteren i ${draft.countyName || "fylket"}`,
        category: "beredskapsrad",
        role: "Regional samordning, FylkesROS-grunnlag og lovpålagt tilsynsmyndighet (sivilbeskyttelsesloven)",
        phases: { del1: true, del2: false, del3: true },
        status: "Invitert",
        notes: "",
      },
      {
        id: `act-imp-4-${Date.now()}`,
        name: "Brann- og redningsvesen / Politidistrikt",
        organization: `${draft.municipalityLocation || org} – nødetater`,
        category: "nodetat",
        role: "Operativ innsatskapasitet, befolkningsvarsling, evakueringsstøtte og akutt forurensningsvern",
        phases: { del1: false, del2: true, del3: true },
        status: "Invitert",
        notes: "",
      },
      {
        id: `act-imp-5-${Date.now()}`,
        name: "Regionalt nettselskap og ekom-operatører",
        organization: `Kritisk infrastruktur (${draft.countyName || "region"})`,
        category: "kritisk_infrastruktur",
        role: "Eierskap til avhengighetskjeder for elkraft, reservestrøm, mobilnett og gjenopprettingstid (RTO)",
        phases: { del1: true, del2: true, del3: true },
        status: "Invitert",
        notes: "",
      },
      {
        id: `act-imp-6-${Date.now()}`,
        name: "Nabokommuner (interkommunalt samvirke)",
        organization: neighborsList,
        category: "nabokommune",
        role: "Gjensidig ressursstøtte, omkjøringskorridorer, felles vassdragshåndtering og EPS-mottak",
        phases: { del1: true, del2: true, del3: false },
        status: "Invitert",
        notes:
          draft.neighborMunicipalities.length > 0
            ? `Kartverket nabokommuner: ${neighborsList}`
            : "",
      },
    ];
  }

  // Virksomhet actors
  const subSites = Array.from(
    new Set(draft.subUnits.map((u) => u.municipality).filter(Boolean))
  ).slice(0, 5);

  return [
    {
      id: `act-imp-1-${Date.now()}`,
      name: draft.leaderName
        ? `${draft.leaderRole || "Daglig leder"} (${draft.leaderName})`
        : "Konsernledelse / Strategisk krisestab",
      organization: org,
      category: "intern",
      role: "Overordnet styring (1. linje), definering av risikoappetitt, ressurstildeling og krisebeslutninger",
      phases: { del1: true, del2: true, del3: true },
      status: "Bekreftet",
      notes: draft.orgNumber ? `Org.nr. ${draft.orgNumber}` : "",
    },
    {
      id: `act-imp-2-${Date.now()}`,
      name: "Operativ drift, HMS og informasjonssikkerhet (CISO/IT)",
      organization: org,
      category: "intern",
      role: "Faglig risikoeierskap og kontrolltesting av tekniske, fysiske og digitale barrierer",
      phases: { del1: true, del2: true, del3: true },
      status: "Bekreftet",
      notes:
        subSites.length > 0
          ? `Dekker operative enheter i bl.a. ${subSites.join(", ")}`
          : "",
    },
    {
      id: `act-imp-3-${Date.now()}`,
      name: draft.municipalityLocation
        ? `Vertskommune (${draft.municipalityLocation})`
        : "Vertskommune og lokale nødetater",
      organization: draft.municipalityLocation || "Kommune / Brann / Politi",
      category: "nabokommune",
      role: "Eksternt grensesnitt ved fysiske hendelser, evakuering, slokkeinnsats og kommunalt infrastrukturutfall",
      phases: { del1: true, del2: true, del3: false },
      status: "Invitert",
      notes: draft.countyName ? `Fylke: ${draft.countyName}` : "",
    },
    {
      id: `act-imp-4-${Date.now()}`,
      name: "Kraft-, ekom- og kritiske sky-/leveransepartnere",
      organization: "Eksterne infrastruktur- og tjenesteleverandører",
      category: "kritisk_infrastruktur",
      role: "Oppfølging av tjenestenivåavtaler (SLA), redundansarkitektur, reservekraft og gjenopprettingstid (RTO)",
      phases: { del1: false, del2: true, del3: true },
      status: "Invitert",
      notes: "",
    },
    {
      id: `act-imp-5-${Date.now()}`,
      name: "Sektortilsyn / Nødetater",
      organization: draft.industry ? `Tilsynsmyndighet (${draft.industry})` : "Offentlig tilsyn og nødetater",
      category: "nodetat",
      role: "Regulatorisk etterlevelse, lovpålagte varslingsfrister og ekstern beredskapsdialog",
      phases: { del1: false, del2: true, del3: true },
      status: "Invitert",
      notes: "",
    },
  ];
}

function resolveBusinessScenario(draft: ImportedOrgDraft): {
  title: string;
  category: string;
  description: string;
  factors: string[];
  affectedFunctions: string[];
  preventive: string[];
  mitigating: string[];
} {
  const org = draft.organizationName;
  const ind = (draft.industry ?? "").toLowerCase();
  const loc = draft.municipalityLocation ?? "hovedlokasjonen";

  if (ind.includes("elektrisitet") || ind.includes("kraft") || ind.includes("energi")) {
    return {
      title: `Omfattende nettsvikt eller utfall av kritiske energianlegg i ${org}`,
      category: "Forsyningssvikt",
      description: `Scenarioanalyse: En kombinasjon av ekstremvær og kritisk komponentfeil slår ut sentrale transformator- og overføringsanlegg i ${org} (${loc}). Hendelsen utløser regionalt strømbrudd med varighet over 24 timer og direkte kaskadevirkninger for samfunnskritiske kunder, ekom og vannforsyning.`,
      factors: [
        "Ekstremværbelastning (orkan, ising på linjeføringer eller flom i nettstasjoner)",
        "Teknisk svikt eller etterslep på aldrende primærkomponenter",
        "Høy effektbelastning i kuldeperioder med reduserte driftsmarginer",
        "Gjensidig avhengighet mot driftssentral, SCADA/OT-systemer og telekom",
      ],
      affectedFunctions: ["cf-3", "cf-4", "cf-5", "cf-6", "cf-9", "cf-12", "cf-13"],
      preventive: [
        "Styrke N-1-redundans og gjennomføre målrettet reinvestering i høyrisiko nettstasjoner",
        "Implementere risikobasert linjeinspeksjon, skogrydding og klimatilpasset prosjektering",
      ],
      mitigating: [
        "Operasjonalisere mobile nødstrømsressurser, øydriftsplaner og prioritert gjenopprettingsrekkefølge",
        "Etablere strukturert krisekommunikasjon og samvirke med berørte kommuner og prioriterte nettkunder",
      ],
    };
  }

  if (ind.includes("tele") || ind.includes("informasjon") || ind.includes("data") || ind.includes("programvare")) {
    return {
      title: `Bortfall av kjerneplattform eller datasenter i ${org}`,
      category: "Digitale hendelser",
      description: `Scenarioanalyse: En kritisk feilkonfigurasjon, maskinvaresvikt eller samtidig brudd på redundante fiberføringer setter sentrale IKT-tjenester i ${org} ut av drift i over 24 timer. Bortfallet bryter avtalte tjenestenivåer (SLA) og rammer både interne prosesser og avhengige kundevirksomheter.`,
      factors: [
        "Menneskelig feil eller mangelfull verifisering ved endringshåndtering (Change Management)",
        "Fysisk kabelskade på føringsveier med utilstrekkelig geografisk diversitet",
        "Svikt i strøm-, UPS- eller kjøleinfrastruktur i primært datasenter",
      ],
      affectedFunctions: ["cf-5", "cf-12", "cf-13"],
      preventive: [
        "Etablere geografisk separerte tilgjengelighetssoner med regelmessig testet automatisk failover",
        "Håndheve streng endringskontroll (CAB), automatisert regresjonstesting og trinnvis utrulling",
      ],
      mitigating: [
        "Aktivere dokumentert katastrofegjenopprettingsplan (DRP) og manuelle nøddriftsrutiner",
        "Sikre umiddelbar interessentkommunikasjon via uavhengig, eksternt driftet statuskanal",
      ],
    };
  }

  if (ind.includes("helse") || ind.includes("omsorg") || ind.includes("sykehus")) {
    return {
      title: `Kritisk svikt i bemanning eller pasientsikkerhet i ${org}`,
      category: "Sykdommer",
      description: `Scenarioanalyse: Et kraftig sesongbasert smitteutbrudd sammenfaller med teknisk svikt i støttefunksjoner i ${org} (${loc}). Høy sykefraværsrate blant nøkkelpersonell skaper umiddelbar kapasitetsbrist og utfordrer forsvarlig behandling, legemiddelhåndtering og pasientsikkerhet.`,
      factors: [
        "Smitteutbrudd eller pandemi med rask spredning blant spesialisert helsepersonell",
        "Sårbarhet i tilgang på vikarressurser og enkeltpersoner med nøkkelkompetanse",
        "Kaskadesvikt ved samtidig utfall av journalsystem eller medisinsk forsyningskjede",
      ],
      affectedFunctions: ["cf-1", "cf-5", "cf-7", "cf-9", "cf-12"],
      preventive: [
        "Revidere smittevernregimer, vaksinasjonsdekning og rullerende beredskapslager for kritiske legemidler",
        "Gjennomføre systematisk kryssopplæring av personell for å eliminere enkeltsårbarhet i vaktlag",
      ],
      mitigating: [
        "Iverksette forhåndsdefinert prioriteringsplan for nedskalering av elektiv drift og omdisponering til akutte funksjoner",
        "Trening og verifisering av manuelle nødrutiner for pasientjournal og medikamentadministrasjon",
      ],
    };
  }

  if (ind.includes("transport") || ind.includes("post") || ind.includes("logistikk")) {
    return {
      title: `Brudd i kritiske transport- og forsyningslinjer for ${org}`,
      category: "Forsyningssvikt",
      description: `Scenarioanalyse: Stengt stamvei/jernbane etter ekstremvær kombinert med bortfall i drivstoff- eller ladeinfrastruktur stanser vare- og personellflyten for ${org} ut fra ${loc} over flere døgn. Forsyningsbruddet utløser kontraktsmessige forsinkelser og betydelig økonomisk eksponering.`,
      factors: [
        "Ekstremvær, flom eller skred som stenger hovedtransportkorridorer uten lokal omkjøring",
        "Utfall av regional drivstoff- eller hurtigladeinfrastruktur ved strømbrudd",
        "Kritiske flaskehalser og manglende kapasitetsbuffer hos sentrale transportleverandører",
      ],
      affectedFunctions: ["cf-1", "cf-4", "cf-8", "cf-12"],
      preventive: [
        "Kartlegge alternative transportkorridorer og etablere avtaler med flere uavhengige logistikkpartnere",
        "Dimensjonere strategisk sikkerhetslager for kritiske innsatsfaktorer og reserveenergi",
      ],
      mitigating: [
        "Aktivere beredskapsplan for nødlogistikk med tydelig prioritering av samfunns- og kundekritiske leveranser",
        "Etablere løpende avviksrapportering og koordinert dialog med kunder og kontraktspartnere",
      ],
    };
  }

  return {
    title: `Alvorlig driftsavbrudd i kjernevirksomheten til ${org}`,
    category: "Forsyningssvikt",
    description: `Scenarioanalyse: En kritisk operasjonell hendelse (teknisk havari, brann eller leveransebrudd hos nøkkelleverandør) rammer sentrale arbeidsprosesser i ${org}${
      draft.employees ? ` (${draft.employees.toLocaleString("nb-NO")} ansatte)` : ""
    } ved ${loc}${
      draft.subUnitCount ? ` med ringvirkninger på tvers av virksomhetens ${draft.subUnitCount} enheter` : ""
    }. Nedetiden overstiger definert toleransegrense (MTPD).`,
    factors: [
      draft.industry
        ? `Operasjonell sårbarhet og enkeltpunktsfeil i kjerneprosess (${draft.industry})`
        : "Sterk avhengighet av enkeltfasiliteter, spesialutstyr eller nøkkelpersonell",
      "Leveransebortfall eller finansiell svikt hos kritisk underleverandør",
      "Begrenset reservekapasitet og uavklarte gjenopprettingsrutiner ved langvarig avbrudd",
    ],
    affectedFunctions: ["cf-3", "cf-5", "cf-12", "cf-13"],
    preventive: [
      "Etablere og validere forretningskontinuitetsplan (BCP) med tydelige krav til gjenopprettingstid (RTO)",
      "Innføre kontinuitets- og beredskapsklausuler samt regelmessig leverandørevaluering i kritiske kontrakter",
    ],
    mitigating: [
      "Aktivere krisestab med forhåndsdefinerte fullmakter og flytte drift til alternative lokasjoner eller fjernarbeid",
      "Gjennomføre målrettet krisekommunikasjon mot ansatte, kunder, samarbeidspartnere og tilsynsmyndighet",
    ],
  };
}

export function buildTailoredEvents(draft: ImportedOrgDraft): RosEvent[] {
  const org = draft.organizationName;
  const popText = draft.population
    ? `${draft.population.toLocaleString("nb-NO")} innbyggere`
    : "kommunens innbyggere";
  const neighborsText =
    draft.neighborMunicipalities.length > 0
      ? draft.neighborMunicipalities.slice(0, 5).join(", ")
      : "tilstøtende nabokommuner";

  if (draft.mode === "kommune") {
    const evt1 = createEmptyEvent(
      1,
      `Ekstremvær med flom og skred i ${org}`,
      "Ekstremvær"
    );
    evt1.selectionRationale = `Vesentlighetsvurdering: Utvalgt med bakgrunn i geografisk eksponering og topografi i ${
      draft.countyName || org
    }${
      draft.areaKm2 ? ` (${draft.areaKm2.toLocaleString("nb-NO")} km²)` : ""
    }, der framskrevet klimapåslag øker både frekvens og skadepotensial betydelig.`;
    evt1.climateFactor = true;
    evt1.climateFactorNote =
      "Klimapåslag lagt til grunn for økt nedbørintensitet, hyppigere styrtregn og høyere grunnvannstand iht. Norsk klimaservicesenter.";
    evt1.description = `Scenarioanalyse: Et langvarig og intenst lavtrykk med ekstremnedbør og sterk vind rammer ${org} (${
      draft.countyName || "regionen"
    }). Rask avrenning utløser flom i hovedvassdrag samt jord- og kvikkleireskred. Flere fylkes- og kommunale veiforbindelser mot ${neighborsText} stenges, beboere i utsatte soner må evakueres akutt, og vann-/kraftinfrastruktur påføres fysiske skader.`;
    evt1.contributingFactors = [
      "Ekstrem styrtregnintensitet og snøsmelting forsterket av langsiktig klimapåslag",
      "Høy vannmetning i skredutsatte løsmasser og utilstrekkelig flomdemping i vassdrag",
      "Underdimensjonert lokalt overvannsnett, tette stikkrenner og sårbare veikulverter",
    ];
    evt1.existingMeasures =
      "Kommuneplanens arealdel med hensynssoner, NVEs aktsomhetskart, gjeldende overordnet beredskapsplan og overvåking via Varsom.no.";
    evt1.vulnerability = {
      aggravatingCharacteristics: `${popText} bosatt over et areal på ${
        draft.areaKm2 ? `${draft.areaKm2.toLocaleString("nb-NO")} km²` : "kommunen"
      }. Samtidige brudd på tilførselsveier skaper risiko for isolerte grender og forlenget utrykningstid.${
        draft.nveFloodLevel || draft.nveLandslideLevel
          ? ` Registrert NVE-indikator ved oppslag: flomnivå ${
              draft.nveFloodLevel ?? "1"
            }, skrednivå ${draft.nveLandslideLevel ?? "1"}.`
          : ""
      }`,
      affectedFunctions: ["cf-2", "cf-3", "cf-6", "cf-7", "cf-8", "cf-9", "cf-11", "cf-12", "cf-13"],
      cascadingEffects:
        "Kaskadeforløp: Fysisk ødeleggelse av veilegemer kutter fremkommelighet for nødetater og hjemmetjeneste, mens vanninntrengning slår ut høyspentnett og avløpspumpestasjoner.",
      longTermImpact:
        "Ved varighet over flere døgn oppstår langvarig evakueringsbehov, kapasitetspress på alternativ innkvartering og omfattende gjenoppbygging av kommunal infrastruktur.",
      governanceImpact:
        `Kriseledelsen i ${org} må raskt etablere tverrsektoriell situasjonsforståelse, aktivere evakuerte- og pårørendesenter (EPS) og koordinere ressurser med politi og Statsforvalteren.`,
      evacuationNeeded: true,
      evacuationDetails: "Umiddelbar forebyggende og akutt evakuering av utsatte boligområder til forhåndsdefinert EPS.",
      publicWarningNeeded: true,
      publicWarningDetails: "Rask og målrettet befolkningsvarsling via SMS og Nødvarsel i samvirke med politiet.",
      overallLevel: "Høy",
      overallSummary: `Samlet vurdering: Høy sårbarhet i identifiserte flom- og skredkorridorer i ${org}, med vesentlig risiko for isolering og tverrsektoriell funksjonssvikt.`,
    };
    evt1.probability = {
      level: 4,
      annualProbabilityPercent: 2.0,
      hundredYearProbabilityPercent: 86.7,
      takenForGranted: false,
      rationale:
        "Sannsynlighetsnivå D (70–90 %): Basert på regionale klimaprofiler vurderes minst én alvorlig ekstremværhendelse med betydelige følgeskader som svært trolig innen et 100-årsperspektiv.",
      transferability: `Høy overførbarhet: Tilsvarende værsystemer rammer ofte ${org} og nabokommunene ${neighborsText} parallelt, noe som reduserer muligheten for regional bistand.`,
    };
    evt1.consequence.overallLevel = 4;
    evt1.consequence.overallRationale = `Vesentlige samfunnskonsekvenser: Betydelige forstyrrelser i dagligliv og kritisk infrastruktur for deler av ${popText}, kombinert med høye direkte gjenoppbyggingskostnader.`;
    evt1.consequence.entries.dodsfall = {
      score: 2,
      rationale: "Reell risiko for tap av enkeltliv dersom skred eller flom inntreffer brått i bebygde områder.",
    };
    evt1.consequence.entries.skaderSykdom = {
      score: 2,
      rationale: "Forventet behov for akuttmedisinsk bistand ved evakuering og fysiske hendelser.",
    };
    evt1.consequence.entries.grunnleggendeBehov = {
      score: 3,
      rationale: "Midlertidig svikt i drikkevann, oppvarming og fysisk forsyningslinje til avskårne områder.",
    };
    evt1.consequence.entries.dagligliv = {
      score: 4,
      rationale: "Omfattende forstyrrelser gjennom stengte hovedveier, stans i skoler/barnehager og begrenset mobilitet over flere døgn.",
    };
    evt1.consequence.entries.naturmiljo = {
      score: 2,
      rationale: "Lokal erosjon, masseforflytning og utlekking til sårbare vassdrag.",
    };
    evt1.consequence.entries.kulturmiljo = {
      score: 2,
      rationale: "Eksponering av verneverdig bygningsmasse langs utsatte elve- og kystsoner.",
    };
    evt1.consequence.entries.direkteOkonomi = {
      score: 4,
      rationale: "Betydelige direkte skadekostnader på kommunalt vei- og VA-nett samt offentlige bygg.",
    };
    evt1.consequence.entries.indirekteOkonomi = {
      score: 3,
      rationale: "Avbruddskostnader for lokalt næringsliv og stans i regional varelogistikk.",
    };
    evt1.uncertainty.level = "Middels";
    evt1.uncertainty.criteria.sensitiveAssumptions = true;
    evt1.uncertainty.rationale =
      "Moderat usikkerhet knyttet til lokalt klimapåslag og stedsspesifikke grunnforhold ved ekstrem vannmetning.";
    evt1.risk = {
      level: "Høy",
      rationale: `Restrisiko vurdert som Høy: Kombinasjonen av høy sannsynlighet i 100-årsperspektivet og alvorlige kaskadekonsekvenser krever prioriterte forebyggende tiltak i ${org}.`,
    };
    evt1.controllability = {
      level: "Middels",
      rationale: `Middels styrbarhet: ${org} kan ikke påvirke meteorologiske forhold, men har sterke styringsvirkemidler gjennom arealplanlegging, overvannsdimensjonering og beredskapsøvelser.`,
    };
    evt1.preventiveMeasures = [
      {
        id: "m-imp-1a",
        text: `Revidere og håndheve fare- og hensynssoner for flom, overvann og kvikkleire i kommuneplanens arealdel for ${org}`,
        virkemiddel: "Forebygging",
      },
      {
        id: "m-imp-1b",
        text: "Gjennomføre risikobasert inspeksjon, kapasitetskontroll og forebyggende rensing av kritiske kulverter og flomveier",
        virkemiddel: "Forebygging",
      },
    ];
    evt1.mitigatingMeasures = [
      {
        id: "m-imp-1c",
        text: `Gjennomføre tverretatlige evakuerings- og EPS-øvelser med nødetater og nabokommuner (${neighborsText})`,
        virkemiddel: "Beredskap",
      },
    ];

    const evt2 = createEmptyEvent(
      2,
      `Langvarig bortfall av strøm og ekom i ${org}`,
      "Forsyningssvikt"
    );
    evt2.selectionRationale = `Vesentlighetsvurdering: Kraftforsyning og elektronisk kommunikasjon utgjør fundamentale innsatsfaktorer for tjenesteproduksjon til ${popText} og ${
      draft.employees ? `${draft.employees.toLocaleString("nb-NO")} kommuneansatte` : "kommunens driftsapparat"
    }.`;
    evt2.description = `Scenarioanalyse: Et omfattende strømbrudd rammer ${org} i en kald vinterperiode med varighet over 24–48 timer. Etter 4–6 timer tømmes batteribackupen i basestasjoner for mobilnett og bredbånd, noe som medfører totalt bortfall av elektronisk kommunikasjon, trygghetsalarmer, betalingsterminaler og digital samhandling.`;
    evt2.contributingFactors = [
      "Ekstremvær eller teknisk feil i overliggende regional- og sentralnett",
      "Begrenset batterireserve (4 timer) på kommersielle basestasjoner for mobil og ekom",
      "Manglende automatisk nødstrøm eller drivstofflogistikk ved enkelte kommunale bygg og VA-anlegg",
    ];
    evt2.existingMeasures =
      "Stasjonære nødstrømsaggregater på utvalgte sykehjem og rådhus, Nødnett med utvidet batterikapasitet og forhåndsdefinerte oppmøtesteder.";
    evt2.vulnerability = {
      aggravatingCharacteristics: `Høy digital og elektrisk avhengighet: Hjemmeboende tjenestemottakere med trygghetsalarm, eldre og medisinsk sårbare blant ${popText} eksponeres raskt når varme, lys og varslingslinjer bryter sammen samtidig.`,
      affectedFunctions: [
        "cf-1",
        "cf-3",
        "cf-4",
        "cf-5",
        "cf-6",
        "cf-7",
        "cf-9",
        "cf-10",
        "cf-11",
        "cf-12",
        "cf-13",
      ],
      cascadingEffects:
        "Kaskadeforløp: Strømutfall utløser direkte ekom-bortfall, stans i drivstoffpumper, svikt i elektroniske betalingstjenester, utfall av trykkøkningsstasjoner for vann og rask nedkjøling av bygg.",
      longTermImpact:
        "Etter 24–48 timer oppstår kritiske flaskehalser i drivstofforsyning til nødstrømsaggregater, matdistribusjon og opprettholdelse av helse- og omsorgstjenester.",
      governanceImpact:
        "Bortfall av ordinær telekom tvinger kriseledelsen over på Nødnett, fysiske oppmøtesteder, DAB-radio og manuelle ordrelinjer.",
      evacuationNeeded: false,
      evacuationDetails: "Behov for etablering av oppvarmede oppholds- og omsorgssentre for sårbare grupper uten alternativ oppvarming.",
      publicWarningNeeded: true,
      publicWarningDetails: "Tidlig varsling før basestasjoner faller ut, supplert med fysiske oppslag og oppmøtesteder.",
      overallLevel: "Høy",
      overallSummary: `Samlet vurdering: Høy tverrsektoriell sårbarhet i ${org} ved sammenfallende bortfall av elkraft og elektronisk kommunikasjon.`,
    };
    evt2.probability = {
      level: 3,
      annualProbabilityPercent: 0.8,
      hundredYearProbabilityPercent: 55.2,
      takenForGranted: false,
      rationale:
        "Sannsynlighetsnivå C (40–69 %): Erfaringsdata viser at langvarige regionale strømbrudd med tilhørende ekom-bortfall er moderat trolige i et 100-årsperspektiv.",
      transferability: `Regional eksponering: Hendelsen har høy tilbøyelighet til å ramme hele forsyningsområdet samtidig, inkludert ${neighborsText}.`,
    };
    evt2.consequence.overallLevel = 4;
    evt2.consequence.overallRationale = `Vesentlige samfunnskonsekvenser: Alvorlig belastning på sårbare befolkningsgrupper, vannforsyning og samfunnsstabilitet for ${popText}.`;
    evt2.consequence.entries.dodsfall = {
      score: 2,
      rationale: "Økt risiko for dødsfall ved kulde, utfall av trygghetsalarmer og svikt i hjemmebasert medisinsk utstyr.",
    };
    evt2.consequence.entries.skaderSykdom = {
      score: 3,
      rationale: "Betydelig risiko for hypotermi og forverret helsetilstand blant pleietrengende innbyggere.",
    };
    evt2.consequence.entries.grunnleggendeBehov = {
      score: 4,
      rationale: "Bortfall av oppvarming, tilgang til mat/betaling og trygg drikkevannsforsyning for store deler av kommunen.",
    };
    evt2.consequence.entries.dagligliv = {
      score: 4,
      rationale: "Omfattende driftsstans i skoler, barnehager, varehandel og offentlige kontorer.",
    };
    evt2.consequence.entries.direkteOkonomi = {
      score: 3,
      rationale: "Frostskader på bygningsmasse/rørnett og kassasjon av temperaturfølsomme varer.",
    };
    evt2.consequence.entries.indirekteOkonomi = {
      score: 4,
      rationale: "Betydelig verdiskapingstap i lokalt næringsliv og merkostnader til nødstrøm.",
    };
    evt2.uncertainty.level = "Middels";
    evt2.uncertainty.criteria.sensitiveAssumptions = true;
    evt2.uncertainty.rationale =
      "Utfallet er svært sensitivt for utetemperatur ved hendelsestidspunktet, utfallstid og faktisk batteritid i ekomnettet.";
    evt2.risk = {
      level: "Høy",
      rationale:
        "Restrisiko vurdert som Høy: Betydelig sannsynlighet kombinert med systematiske kaskadeeffekter mot liv, helse og samfunnsstabilitet.",
    };
    evt2.controllability = {
      level: "Middels",
      rationale:
        "Middels styrbarhet: Overføringsnett og mobilnett styres av eksterne konsesjonærer, men kommunen har full rådighet over egen nødstrøm, drivstoffreserver og omsorgsberedskap.",
    };
    evt2.preventiveMeasures = [
      {
        id: "m-imp-2a",
        text: "Sikre tilstrekkelig nødstrømskapasitet og prioriterte drivstoffavtaler for omsorgsbygg, kriseledelse og kritiske VA-stasjoner",
        virkemiddel: "Forebygging",
      },
    ];
    evt2.mitigatingMeasures = [
      {
        id: "m-imp-2b",
        text: "Operasjonalisere og kommunisere forhåndsutpekte oppmøte- og varmesteder for innbyggere ved samtidig strøm- og ekomutfall",
        virkemiddel: "Beredskap",
      },
    ];

    const evt3 = createEmptyEvent(
      3,
      `Alvorlig digitalt angrep mot ${org}`,
      "Digitale hendelser"
    );
    evt3.selectionRationale = `Vesentlighetsvurdering: Kommunal tjenesteproduksjon for ${popText} er gjennomgående digitalisert, og sårbarhet i fagsystemer og infrastruktur (${draft.domain}) utgjør en kritisk risikoeksponering.`;
    evt3.description = `Scenarioanalyse: Et målrettet løsepengevirus-angrep (ransomware) kompromitterer aktiv katalogtjeneste (AD) og krypterer sentrale servere i ${org}. Tilgang til pasientjournaler, økonomi-/lønnssystemer, saksbehandling og innbyggerportalen ${draft.domain} blir utilgjengelig over flere uker, med usikkerhet rundt datalekkasje.`;
    evt3.contributingFactors = [
      "Målrettet phishing eller kompromitterte administratorkontoer",
      "Uavdekkede sårbarheter i eksterne grensesnitt, VPN eller tredjepartsleverandører",
      "Vedvarende og skjerpet trusselaktørbilde mot norsk offentlig sektor (NSM/PST)",
    ];
    evt3.existingMeasures =
      "Tofaktorautentisering (MFA), segmenterte sikkerhetskopier, brannmurregimer og etablert hendelseshåndteringsavtale med IKT-leverandør.";
    evt3.vulnerability = {
      aggravatingCharacteristics: `${
        draft.employees ? `${draft.employees.toLocaleString("nb-NO")} ansatte` : "Et stort antall brukere"
      } er operasjonelt avhengige av sammenkoblede fagsystemer. Overgang til manuelle nødrutiner krever forhåndstrente ressurser og oppdatert papirdokumentasjon.`,
      affectedFunctions: ["cf-5", "cf-7", "cf-9", "cf-10", "cf-12", "cf-13"],
      cascadingEffects:
        "Kaskadeforløp: Tap av journal- og fagsystemer lammer arbeidsflyten i pleie og omsorg, forsinker utbetaling av sosiale ytelser og svekker intern og ekstern krisekommunikasjon.",
      longTermImpact:
        "Langvarig gjenoppbyggingstid (uker til måneder) skaper betydelig saksbehandlingsetterslep, regulatorisk oppfølging etter personopplysningsloven (GDPR) og tap av innbyggertillit.",
      governanceImpact:
        "Kriseledelsen må håndtere situasjonen uten ordinære digitale arbeidsflater og etablere uavhengige, sikre kommunikasjonskanaler.",
      evacuationNeeded: false,
      evacuationDetails: "",
      publicWarningNeeded: true,
      publicWarningDetails: "Rask og transparent informasjon til innbyggere, ansatte og Datatilsynet ved mistanke om eksfiltrerte persondata.",
      overallLevel: "Middels",
      overallSummary:
        "Samlet vurdering: Betydelig digital sårbarhet dersom uforanderlig offline backup og manuelle nødrutiner i helse/omsorg ikke er regelmessig testet.",
    };
    evt3.probability = {
      level: 3,
      annualProbabilityPercent: 0.7,
      hundredYearProbabilityPercent: 50.5,
      takenForGranted: false,
      rationale:
        "Sannsynlighetsnivå C (40–69 %): Iht. NSMs nasjonale risikovurdering er sannsynligheten for alvorlige digitale hendelser mot kommunal sektor reell og økende.",
      transferability:
        "Høy overførbarhet: Angrepsvektorer mot felles programvare eller interkommunale IKT-samarbeid kan ramme flere kommuner simultant.",
    };
    evt3.consequence.overallLevel = 3;
    evt3.consequence.overallRationale =
      "Vesentlige driftsforstyrrelser på tvers av kommunale tjenesteområder samt høye direkte kostnader til forensikk og sikker gjenoppbygging.";
    evt3.consequence.entries.skaderSykdom = {
      score: 2,
      rationale: "Risiko for feil eller forsinkelse i medisinering og pasientoppfølging ved manglende journaltilgang.",
    };
    evt3.consequence.entries.dagligliv = {
      score: 3,
      rationale: "Stans i digitale innbyggertjenester, byggesak, sosiale ytelser og skoleadministrasjon.",
    };
    evt3.consequence.entries.direkteOkonomi = {
      score: 3,
      rationale: "Betydelige utgifter til ekstern hendelseshåndtering, IT-forensikk, reetablering og overtid.",
    };
    evt3.consequence.entries.indirekteOkonomi = {
      score: 2,
      rationale: "Redusert produktivitet i forvaltningen og omdømmemessige følger.",
    };
    evt3.uncertainty.level = "Høy";
    evt3.uncertainty.criteria.limitedData = true;
    evt3.uncertainty.criteria.poorlyUnderstood = true;
    evt3.uncertainty.rationale =
      "Høy usikkerhet knyttet til stadig mer avanserte angrepsmetoder, ukjent skadeomfang i backup-kjeder og reell gjenopprettingstid (RTO).";
    evt3.risk = {
      level: "Middels",
      rationale:
        "Restrisiko vurdert som Middels (med høy usikkerhet): Reell eksponering og alvorlige tjenesteavbrudd krever kontinuerlig styring av tekniske barrierer.",
    };
    evt3.controllability = {
      level: "Høy",
      rationale: `Høy styrbarhet: ${org} har direkte styringsrett over egen IKT-arkitektur, tilgangskontroll, sikkerhetskopiering og sikkerhetskultur.`,
    };
    evt3.preventiveMeasures = [
      {
        id: "m-imp-3a",
        text: "Gjennomføre uavhengig verifisering av uforanderlige (immutable) offline sikkerhetskopier og nettverkssegmentering",
        virkemiddel: "Forebygging",
      },
    ];
    evt3.mitigatingMeasures = [
      {
        id: "m-imp-3b",
        text: "Øve og validere manuelle nødrutiner (papirjournal og nødprosedyrer) i helse- og omsorgstjenesten",
        virkemiddel: "Beredskap",
      },
    ];

    return [evt1, evt2, evt3];
  }

  // VIRKSOMHET tailored events
  const biz = resolveBusinessScenario(draft);
  const evt1 = createEmptyEvent(1, biz.title, biz.category);
  evt1.selectionRationale = `Vesentlighetsvurdering: Kjernehendelse utledet av ${org} sin virksomhetsmodell${
    draft.industry ? ` (${draft.industry})` : ""
  } og operative lokasjon i ${draft.municipalityLocation ?? "Norge"}.`;
  evt1.description = biz.description;
  evt1.contributingFactors = biz.factors;
  evt1.existingMeasures =
    "Etablert internkontrollsystem, gjeldende beredskapsplanverk og kontraktsfestede leverandøravtaler.";
  evt1.vulnerability = {
    aggravatingCharacteristics: `Organisasjonsstruktur: ${org} har ${
      draft.employees
        ? `${draft.employees.toLocaleString("nb-NO")} ansatte`
        : "spesialisert kjernekompetanse"
    }${
      draft.subUnitCount ? ` fordelt på ${draft.subUnitCount} registrerte enheter` : ""
    }, noe som krever koordinert kriseledelse og avklarte gjenopprettingsmål (RTO).`,
    affectedFunctions: biz.affectedFunctions,
    cascadingEffects:
      "Kaskadeforløp: Avbrudd i kjerneleveransen forplanter seg umiddelbart til avhengige kunder, kontraktsforpliktelser og eksterne samarbeidspartnere.",
    longTermImpact:
      "Nedetid utover flere døgn medfører vesentlige kontraktsmessige sanksjoner, omdømmetap og potensiell regulatorisk oppfølging.",
    governanceImpact:
      `Krisestaben i ${org} må samordne teknisk gjenoppretting, løpende kundekommunikasjon og eventuell varsling til tilsynsmyndigheter.`,
    evacuationNeeded: false,
    evacuationDetails: "",
    publicWarningNeeded: false,
    publicWarningDetails: "Proaktiv statusoppdatering mot berørte kunder og sentrale interessenter.",
    overallLevel: "Høy",
    overallSummary: `Samlet vurdering: Kjerneprosessen i ${org} har kritiske avhengigheter som kan utløse vesentlig driftsstans ved svikt i barrierer.`,
  };
  evt1.probability = {
    level: 3,
    annualProbabilityPercent: 1.0,
    hundredYearProbabilityPercent: 63.4,
    takenForGranted: false,
    rationale:
      "Sannsynlighetsnivå C (40–69 %): Vurdert ut fra bransjeerfaring og kompleksitet i moderne verdikjeder og tekniske systemer.",
    transferability:
      "Systemisk eksponering: Felles plattform- eller leverandørsvikt kan ramme flere av virksomhetens lokasjoner simultant.",
  };
  evt1.consequence.overallLevel = 4;
  evt1.consequence.overallRationale = `Vesentlige konsekvenser: Alvorlig operasjonell nedetid, direkte finansielt tap og omdømmebelastning for ${org}.`;
  evt1.consequence.entries.dagligliv = {
    score: 3,
    rationale: "Kunder og samfunnsaktører mister tilgang til virksomhetens leveranser.",
  };
  evt1.consequence.entries.direkteOkonomi = {
    score: 4,
    rationale: "Høye direkte kostnader til krisehåndtering, retting, dagbøter og tapt omsetning.",
  };
  evt1.consequence.entries.indirekteOkonomi = {
    score: 4,
    rationale: "Langvarig svekkelse av markedsposisjon og kundetillit.",
  };
  evt1.uncertainty.level = "Middels";
  evt1.uncertainty.criteria.sensitiveAssumptions = true;
  evt1.uncertainty.rationale =
    "Vurderingen er sensitiv for antatt tilgjengelighet av reserveløsninger og faktisk responstid hos kritiske leverandører.";
  evt1.risk = {
    level: "Høy",
    rationale: `Restrisiko vurdert som Høy: Kritisk forretnings- og leveranserisiko som krever ledelsesmessig oppfølging for ${org}.`,
  };
  evt1.controllability = {
    level: "Høy",
    rationale: `Høy styrbarhet: ${org} har direkte handlingsrom til å styrke teknisk redundans, kontinuitetsplaner og leverandørstyring.`,
  };
  evt1.preventiveMeasures = biz.preventive.map((text, idx) => ({
    id: `m-biz-1p-${idx}`,
    text,
    virkemiddel: "Forebygging",
  }));
  evt1.mitigatingMeasures = biz.mitigating.map((text, idx) => ({
    id: `m-biz-1m-${idx}`,
    text,
    virkemiddel: "Beredskap",
  }));

  const evt2 = createEmptyEvent(
    2,
    `Cyberangrep / løsepengevirus mot ${org}`,
    "Digitale hendelser"
  );
  evt2.selectionRationale = `Vesentlighetsvurdering: Virksomhetens digitale flater (${draft.domain}) og ${
    draft.employees ? `${draft.employees.toLocaleString("nb-NO")} brukere` : "integrerte IKT-systemer"
  } utgjør en høyeksponert angrepsflate i gjeldende trusselbilde.`;
  evt2.description = `Scenarioanalyse: Et sofistikert dataangrep rammer ${org} sine IKT-systemer, skytjenester og eksterne tjenester (${draft.domain}). Kritiske produksjons- og forretningsdata krypteres, og virksomheten må raskt avklare om konfidensiell informasjon eller personopplysninger er eksfiltrert.`;
  evt2.contributingFactors = [
    "Kompromitterte påloggingsdata gjennom sosial manipulering (phishing)",
    "Uavdekkede sårbarheter i ekstern tilgang (VPN), skykonfigurasjon eller tredjeparts programvare",
  ];
  evt2.existingMeasures =
    "Tofaktorautentisering (MFA), endepunktssikring (EDR), sikkerhetskopiering og etablert IKT-beredskapsplan.";
  evt2.vulnerability = {
    aggravatingCharacteristics:
      "Høy digitaliseringsgrad medfører at både kjerneproduksjon, kundedialog og økonomistyring stopper umiddelbart ved bortfall av IKT-plattformen.",
    affectedFunctions: ["cf-5", "cf-12", "cf-13"],
    cascadingEffects:
      "Kaskadeforløp: Samtidig bortfall av identitetstjenester, adgangskontroll, e-post, ERP og kundevendte systemer.",
    longTermImpact:
      "Langvarig reetablering (uker), regulatoriske avviksmeldinger (GDPR/Datatilsynet) og varig tap av kundetillit.",
    governanceImpact:
      "Krisestab må koordinere teknisk isolering/forensikk, lovpålagt varsling til NSM/Datatilsynet og ekstern kommunikasjon.",
    evacuationNeeded: false,
    evacuationDetails: "",
    publicWarningNeeded: true,
    publicWarningDetails: "Regulatorisk og kundemessig varsling ved bekreftet eller sannsynlig databrudd.",
    overallLevel: "Høy",
    overallSummary:
      "Samlet vurdering: Høy sårbarhet dersom nettverkssegmentering og uforanderlige offline sikkerhetskopier ikke holder under et koordinert angrep.",
  };
  evt2.probability = {
    level: 4,
    annualProbabilityPercent: 1.5,
    hundredYearProbabilityPercent: 77.9,
    takenForGranted: false,
    rationale:
      "Sannsynlighetsnivå D (70–90 %): Høy og vedvarende frekvens av målrettede digitale angrep mot norske virksomheter iht. NSM.",
    transferability:
      "Konsernomfattende eksponering: En kompromittering i felles identitets- eller skymiljø kan lamme alle enheter samtidig.",
  };
  evt2.consequence.overallLevel = 4;
  evt2.consequence.overallRationale =
    "Vesentlig driftsstans, høye direkte gjenopprettingskostnader og alvorlig omdømme- og sanksjonsrisiko.";
  evt2.consequence.entries.dagligliv = {
    score: 3,
    rationale: "Virksomhetens digitale tjenester og leveranser er utilgjengelige for brukere.",
  };
  evt2.consequence.entries.direkteOkonomi = {
    score: 4,
    rationale: "Omfattende kostnader til hendelseshåndtering, IT-forensikk, systemgjenoppbygging og produksjonstap.",
  };
  evt2.consequence.entries.indirekteOkonomi = {
    score: 4,
    rationale: "Omdømmeskade, tapte kontrakter og mulige overtredelsesgebyrer.",
  };
  evt2.uncertainty.level = "Høy";
  evt2.uncertainty.criteria.limitedData = true;
  evt2.uncertainty.criteria.poorlyUnderstood = true;
  evt2.uncertainty.rationale =
    "Høy usikkerhet knyttet til angrepsvektorer i endring og reell tid for sikker gjenoppretting fra rene sikkerhetskopier.";
  evt2.risk = {
    level: "Høy",
    rationale:
      "Restrisiko vurdert som Høy: Kombinasjonen av høy sannsynlighet og kritiske forretningskonsekvenser krever løpende styring på ledelesesnivå.",
  };
  evt2.controllability = {
    level: "Høy",
    rationale: `Høy styrbarhet: ${org} kontrollerer selv egen sikkerhetsarkitektur, tilgangsstyring, backup-strategi og beredskapsøvelser.`,
  };
  evt2.preventiveMeasures = [
    {
      id: "m-biz-2a",
      text: "Implementere phishing-resistent MFA, streng nettverkssegmentering og regelmessig testede offline sikkerhetskopier",
      virkemiddel: "Forebygging",
    },
  ];
  evt2.mitigatingMeasures = [
    {
      id: "m-biz-2b",
      text: "Etablere beredskapsavtale med sertifisert CERT/hendelseshåndterer og gjennomføre tabletop-øvelse for krisekommunikasjon",
      virkemiddel: "Beredskap",
    },
  ];

  const evt3 = createEmptyEvent(
    3,
    `Bortfall av strøm, ekom eller kritisk infrastruktur i ${
      draft.municipalityLocation ?? "vertskommunen"
    }`,
    "Forsyningssvikt"
  );
  evt3.selectionRationale = `Vesentlighetsvurdering: ${org} er lokalisert i ${
    draft.municipalityLocation ?? "vertskommunen"
  }${
    draft.countyName ? ` (${draft.countyName})` : ""
  } og er avhengig av ekstern kraft- og telekominfrastruktur utenfor virksomhetens direkte kontroll.`;
  evt3.description = `Scenarioanalyse: Et regionalt strømbrudd eller omfattende svikt i elektronisk kommunikasjon rammer ${
    draft.municipalityLocation ?? "lokalområdet"
  } med varighet over 24 timer. Operative bygg mangler elkraft, klimastyring og lokal nettforbindelse.`;
  evt3.contributingFactors = [
    "Ekstremvær eller teknisk feil hos regional nettoperatør eller ekom-tilbyder",
    "Utilstrekkelig lokal reservekraft eller begrenset batteritid (UPS) på kritisk utstyr",
  ];
  evt3.existingMeasures =
    "Lokal UPS på utvalgte komponenter og tilrettelagt mulighet for desentralisert fjernarbeid der andre avdelinger har nett.";
  evt3.vulnerability = {
    aggravatingCharacteristics:
      "Eksterne infrastrukturavhengigheter ligger utenfor direkte operasjonell kontroll og rammer flere støttefunksjoner samtidig.",
    affectedFunctions: ["cf-3", "cf-5", "cf-8", "cf-12", "cf-13"],
    cascadingEffects:
      "Kaskadeforløp: Samtidig utfall av fysisk adgangskontroll, sikkerhetssystemer, lokal serverdrift og telekom.",
    longTermImpact:
      "Ved varighet over ett døgn må operativ drift midlertidig flyttes til alternative lokasjoner eller hjemmekontor.",
    governanceImpact:
      "Beredskapsledelsen må raskt aktivere alternative kommunikasjonskanaler og koordinere arbeidsdeling mellom lokasjoner.",
    evacuationNeeded: false,
    evacuationDetails: "",
    publicWarningNeeded: false,
    publicWarningDetails: "",
    overallLevel: "Middels",
    overallSummary:
      "Samlet vurdering: Middels sårbarhet forutsatt at virksomheten kan omdisponere arbeid til alternative regioner eller skybaserte løsninger.",
  };
  evt3.probability = {
    level: 3,
    annualProbabilityPercent: 0.6,
    hundredYearProbabilityPercent: 45.2,
    takenForGranted: false,
    rationale:
      "Sannsynlighetsnivå C (40–69 %): Regionale kraft- og telekomutfall oppstår jevnlig i tilknytning til kraftig uvær og tekniske feil.",
    transferability: "Rammer alle bygg og virksomheter i samme regionale forsyningsområde simultant.",
  };
  evt3.consequence.overallLevel = 3;
  evt3.consequence.overallRationale =
    "Merkbart driftsavbrudd, redusert produktivitet og merkostnader ved midlertidig omstilling av driften.";
  evt3.consequence.entries.dagligliv = {
    score: 2,
    rationale: "Begrenset fysisk adgang og brukbarhet for ordinære arbeidsplasser.",
  };
  evt3.consequence.entries.direkteOkonomi = {
    score: 3,
    rationale: "Direkte driftsavbruddstap og eventuell skade på utstyr/varer ved bortfall av kjøling/varme.",
  };
  evt3.consequence.entries.indirekteOkonomi = {
    score: 2,
    rationale: "Leveranseforsinkelser mot enkelte kundesegmenter.",
  };
  evt3.uncertainty.level = "Lav";
  evt3.uncertainty.rationale =
    "Lav usikkerhet: Kjent hendelsesforløp med godt forstått skadepotensial og forutsigbare følger.";
  evt3.risk = {
    level: "Middels",
    rationale:
      "Restrisiko vurdert som Middels: Håndterbar eksponering som effektivt kan reduseres gjennom dokumenterte kontinuitetsplaner.",
  };
  evt3.controllability = {
    level: "Middels",
    rationale:
      "Middels styrbarhet: Selv om regional infrastruktur styres eksternt, kan virksomheten etablere nødstrøm, redundant internett og mobile driftsplaner.",
  };
  evt3.preventiveMeasures = [
    {
      id: "m-biz-3a",
      text: "Evaluere og oppgradere nødstrøm/UPS-kapasitet samt etablere redundant fiber/5G-fremføring på kritiske lokasjoner",
      virkemiddel: "Forebygging",
    },
  ];
  evt3.mitigatingMeasures = [
    {
      id: "m-biz-3b",
      text: "Dokumentere og teste prosedyre for rask omdisponering av drift til alternative enheter ved lokalt infrastrukturutfall",
      virkemiddel: "Beredskap",
    },
  ];

  return [evt1, evt2, evt3];
}

export function buildTailoredActionPlan(
  events: RosEvent[],
  draft: ImportedOrgDraft
): ActionPlanItem[] {
  const defaultHovedmal =
    draft.mode === "virksomhet"
      ? `Sikre robust, etterprøvbar og leveransesikker drift i ${draft.organizationName}`
      : `Styrke samfunnssikkerhet, robusthet og beredskapskapasitet i ${draft.organizationName}`;

  const items: ActionPlanItem[] = [];
  for (const evt of events) {
    const combined = [
      ...evt.preventiveMeasures.map((m) => ({
        ...m,
        delmal: "Styrke forebyggende barrierer og redusere risikoeksponering",
      })),
      ...evt.mitigatingMeasures.map((m) => ({
        ...m,
        delmal: "Sikre beredskapsevne, kontinuitet og rask gjenoppretting (RTO)",
      })),
    ];

    for (const m of combined) {
      items.push({
        id: `ap-imp-${evt.number}-${m.id}`,
        sourceEventId: evt.id,
        sourceMeasureId: m.id,
        sourceEventName: `${evt.number}. ${evt.name}`,
        hovedmal: defaultHovedmal,
        delmal: m.delmal,
        tiltak: m.text,
        virkemiddel: m.virkemiddel,
        styrbarhet: evt.controllability.level,
        ansvarlig: draft.responsibleLead || draft.organizationName,
        frist: `${new Date().getFullYear()}-12-31`,
        status: "Ikke startet",
      });
    }
  }
  return items;
}

export function buildTailoredObjectActors(draft: ImportedObjectDraft): RosActor[] {
  const obj = draft.objectName;
  const mun = draft.municipalityName || "Vertskommunen";
  const now = Date.now();

  const actors: RosActor[] = [
    {
      id: `act-obj-1-${now}`,
      name: "Objekteier og drifts-/sikkerhetsansvarlig",
      organization: obj,
      category: "intern",
      role: "Overordnet eierskap til fysisk sikring, brannvern, internkontroll og beredskapsstyring på objektet",
      phases: { del1: true, del2: true, del3: true },
      status: "Bekreftet",
      notes: [draft.streetAddress, draft.cadastralId].filter(Boolean).join(" · "),
    },
    {
      id: `act-obj-2-${now}`,
      name: `${mun} kommune – beredskap og byggesak`,
      organization: `${mun} kommune`,
      category: "beredskapsrad",
      role: "Forvaltningsmessige rammer, kommunale fare-/aktsomhetskart og grensesnitt mot offentlig VA-nett",
      phases: { del1: true, del2: true, del3: true },
      status: "Invitert",
      notes: draft.municipalityCode ? `Kommunenr. ${draft.municipalityCode}` : "",
    },
    {
      id: `act-obj-3-${now}`,
      name: "Brann- og redningsvesen / Politidistrikt",
      organization: `Nødetater (${mun})`,
      category: "nodetat",
      role: "Operativ innsats, redning, slokking, evakuering og avsperring ved akutte hendelser på adressen",
      phases: { del1: false, del2: true, del3: true },
      status: "Invitert",
      notes: `Koordinater: ${draft.latitude.toFixed(5)}, ${draft.longitude.toFixed(5)}`,
    },
    {
      id: `act-obj-4-${now}`,
      name: "Nettselskap, vann/avløp og ekom-leverandør",
      organization: `Infrastrukturleverandører (${mun})`,
      category: "kritisk_infrastruktur",
      role: "Leveransesikkerhet for elkraft, drikke-/slokkevann og fiber-/mobilforbindelse til objektet",
      phases: { del1: true, del2: true, del3: true },
      status: "Invitert",
      notes: draft.streetAddress ? `Forsyning til ${draft.streetAddress}` : "",
    },
  ];

  if (draft.registeredEntities.length > 0) {
    actors.push({
      id: `act-obj-5-${now}`,
      name: "Virksomheter og leietakere på adressen",
      organization: draft.registeredEntities
        .slice(0, 4)
        .map((e) => e.name)
        .join(", "),
      category: "naeringsliv",
      role: "Daglige brukere av bygget; koordinert evakuering, brannvernledelse og intern varsling",
      phases: { del1: true, del2: true, del3: true },
      status: "Invitert",
      notes: `Brønnøysundregistrene: ${draft.registeredEntities.length} registrert(e) enhet(er) på adressen`,
    });
  }

  return actors;
}

export function buildTailoredObjectEvents(draft: ImportedObjectDraft): RosEvent[] {
  const obj = draft.objectName;
  const addr = draft.streetAddress || `${draft.latitude.toFixed(5)}, ${draft.longitude.toFixed(5)}`;
  const mun = draft.municipalityName || "vertskommunen";
  const coordStr = `${draft.latitude.toFixed(5)}, ${draft.longitude.toFixed(5)}`;
  const isLowElevation =
    draft.elevationMeters !== undefined && draft.elevationMeters <= 4;

  // Event 1: Brann eller kritisk teknisk svikt i objektet
  const evt1 = createEmptyEvent(1, `Brann eller teknisk svikt ved ${obj}`, "Branner");
  evt1.selectionRationale = `Vesentlighetsvurdering: Objektrettet kjernehendelse for ${obj} (${addr}${
    draft.cadastralId ? `, ${draft.cadastralId}` : ""
  }) med direkte eksponering mot liv, helse og bygningsverdier.`;
  evt1.description = `Scenarioanalyse: Brann, kraftig røykutvikling eller kritisk svikt i hovedtavle/tekniske installasjoner oppstår ved ${obj} (${addr}). Umiddelbar evakuering av ansatte og brukere iverksettes, og brannvesenet i ${mun} dirigeres til koordinater ${coordStr}.`;
  evt1.contributingFactors = [
    "Feil eller varmgang i elektriske tavler, tekniske rom eller ladeanlegg",
    "Forsinket deteksjon, kompromitterte brannskiller eller hindringer i rømningsveier",
  ];
  evt1.existingMeasures =
    "Brannalarmanlegg med direktevarsling, håndslokkeutstyr, skiltede rømningsveier og årlige evakueringsøvelser.";
  evt1.vulnerability = {
    aggravatingCharacteristics:
      draft.registeredEntities.length > 1
        ? `Flerbrukerobjekt: ${draft.registeredEntities.length} registrerte virksomheter på samme adresse øker kompleksiteten ved koordinert brannvernledelse og komplett evakueringskontroll.`
        : `Lokale adkomst- og bygningsforhold rundt ${addr} kan påvirke innsatstid og tilgjengelig slokkevannskapasitet.`,
    affectedFunctions: ["cf-1", "cf-3", "cf-11", "cf-12", "cf-13"],
    cascadingEffects:
      "Kaskadeforløp: Full evakuering av objektet, røyk- og vannskader på kritisk utstyr, mulig spredning til nabobygg og midlertidig avsperring av adkomst.",
    longTermImpact:
      "Lengre driftsstans med behov for erstatningslokaler og omfattende sanering og gjenoppbygging av teknisk infrastruktur.",
    governanceImpact:
      "Objekteier og lokal beredskapsledelse må samvirke tett med brannvesenets skadestedsleder og sikre sporbar oversikt over evakuerte.",
    evacuationNeeded: true,
    evacuationDetails: `Umiddelbar og kontrollert evakuering av samtlige personer ved ${addr} til fastsatt møteplass.`,
    publicWarningNeeded: false,
    publicWarningDetails: "Nabovarsling og dialog med nødetater ved kraftig røykutvikling.",
    overallLevel: "Middels",
    overallSummary:
      "Samlet vurdering: Middels sårbarhet; risikoen avhenger direkte av brannseksjoneringens integritet, slokkekapasitet og øvd evakueringsledelse.",
  };
  evt1.probability = {
    level: 2,
    annualProbabilityPercent: 0.3,
    hundredYearProbabilityPercent: 25.9,
    takenForGranted: false,
    rationale:
      "Sannsynlighetsnivå B (10–39 %): Sjelden hendelse på det enkelte objekt, men statistisk reell over byggets levetid.",
    transferability: `Tilsvarende brann- og teknisk risiko gjelder generelt for sammenlignbare bygg i ${mun}.`,
  };
  evt1.consequence.overallLevel = 3;
  evt1.consequence.overallRationale =
    "Vesentlig potensial for personskade, driftsavbrudd og betydelige materielle skadekostnader på bygningsmassen.";
  evt1.consequence.entries.skaderSykdom = {
    score: 2,
    rationale: "Risiko for røykskader eller lettere personskader under evakuering.",
  };
  evt1.consequence.entries.direkteOkonomi = {
    score: 3,
    rationale: "Betydelige direkte skadekostnader på bygningskropp, tekniske anlegg og sanering.",
  };
  evt1.consequence.entries.indirekteOkonomi = {
    score: 2,
    rationale: "Driftsavbrudd og økte utgifter knyttet til midlertidige erstatningslokaler.",
  };
  evt1.uncertainty.level = "Lav";
  evt1.uncertainty.rationale =
    "Lav usikkerhet: Velkjent hendelsesforløp, godt dokumentert skadepotensial og klare tekniske forskriftskrav.";
  evt1.risk = {
    level: "Middels",
    rationale:
      "Restrisiko vurdert som Middels: Styrbar eksponering som forutsetter konsekvent oppfølging av brannteknisk internkontroll.",
  };
  evt1.controllability = {
    level: "Høy",
    rationale:
      "Høy styrbarhet: Objekteier har full styringsrett over tekniske barrierer, ettersyn, kontrollrutiner og brannøvelser.",
  };
  evt1.preventiveMeasures = [
    {
      id: "m-obj-1a",
      text: `Gjennomføre periodisk brannteknisk revisjon, termografering av elektriske tavler og kontroll av brannceller ved ${obj}`,
      virkemiddel: "Forebygging",
    },
  ];
  evt1.mitigatingMeasures = [
    {
      id: "m-obj-1b",
      text: `Oppdatere objektets evakueringsplan og gjennomføre felles brannøvelse med alle brukere og leietakere på ${addr}`,
      virkemiddel: "Beredskap",
    },
  ];

  // Event 2: Ekstremvær, overvann, flom eller stormflo basert på reelle høyde- og NVE-data
  const heightPhrase =
    draft.elevationMeters !== undefined
      ? `${draft.elevationMeters.toLocaleString("nb-NO")} moh.${
          draft.terrainType ? ` (${draft.terrainType})` : ""
        }`
      : "registrert plassering";
  const evt2Name = isLowElevation
    ? `Overvann, flom eller stormflo ved ${obj}`
    : `Ekstremvær, overvann eller skred ved ${obj}`;
  const evt2 = createEmptyEvent(2, evt2Name, isLowElevation ? "Flom" : "Ekstremvær");
  evt2.climateFactor = true;
  evt2.climateFactorNote = isLowElevation
    ? `Klimapåslag innregnet for fremtidig havnivåstigning, stormflo og økt nedbørintensitet (målt objektkote: ${heightPhrase}).`
    : `Klimapåslag innregnet for økt frekvens av ekstremnedbør og overvannsbelastning (${heightPhrase}).`;
  evt2.selectionRationale = `Vesentlighetsvurdering: Topografiske data fra Kartverket Høyde-API viser kote ${heightPhrase} ved ${coordStr}${
    draft.nveFloodLevel && draft.nveFloodLevel > 1
      ? `, sammenholdt med aktivt NVE flomvarsel nivå ${draft.nveFloodLevel}`
      : ""
  }.`;
  evt2.description = `Scenarioanalyse: Intens styrtregn, snøsmelting${
    isLowElevation ? " kombinert med stormflo og forhøyet havnivå" : " eller kraftige vindkast"
  } rammer ${obj} (${addr}, ${heightPhrase}). Overvann overbelaster lokal drenering, trenger inn i kjeller og tekniske rom og svekker atkomstveier.`;
  evt2.contributingFactors = [
    `Klimaendringer med mer ekstrem nedbør og høyere vannstand (${heightPhrase})`,
    "Utilstrekkelig overvannskapasitet, tette sluk eller kritiske tekniske installasjoner plassert på lav kote",
  ];
  evt2.existingMeasures =
    "Tilknytning til kommunalt overvannsnett, utvendig takrenne-/slukvedlikehold og farevarselovervåking via Varsom.no.";
  evt2.vulnerability = {
    aggravatingCharacteristics: isLowElevation
      ? `Kritisk kotehøyde: Lav høyde over havet (${draft.elevationMeters?.toLocaleString(
          "nb-NO"
        )} moh.) medfører særskilt høy eksponering for kjeller, hovedtavle og bakkeplan ved sammenfallende stormflo og styrtregn.`
      : `Lokale terrenghelninger (${heightPhrase}) kan lede overvann mot byggets lavpunkter, innkjørsler og tekniske føringsveier.`,
    affectedFunctions: ["cf-3", "cf-6", "cf-8", "cf-12"],
    cascadingEffects:
      "Kaskadeforløp: Vanninntrengning i hovedtavle og IKT-rom utløser lokalt strøm- og nettbortfall samt stans i heis og ventilasjon.",
    longTermImpact:
      "Fukt- og muggskader på konstruksjoner, lang tørkeprosess og kostbar utskifting av teknisk utstyr.",
    governanceImpact:
      "Akutt behov for mobilisering av lensekapasitet, skadebegrensning, sikring av verdier og skademelding mot forsikring.",
    evacuationNeeded: false,
    evacuationDetails: "Delvis evakuering eller avstenging av kjeller og bakkeplan ved kritisk vanninntrengning.",
    publicWarningNeeded: false,
    publicWarningDetails: "Løpende oppfølging av NVE Varsom og kommunale farevarsler.",
    overallLevel: isLowElevation ? "Høy" : "Middels",
    overallSummary: isLowElevation
      ? `Samlet vurdering: Forhøyet sårbarhet som direkte følge av lav terrengkote (${draft.elevationMeters?.toLocaleString(
          "nb-NO"
        )} moh.).`
      : "Samlet vurdering: Middels sårbarhet avhengig av lokal overvannsdrenering og plassering av teknisk infrastruktur.",
  };
  evt2.probability = {
    level: isLowElevation ? 4 : 3,
    annualProbabilityPercent: isLowElevation ? 1.5 : 0.8,
    hundredYearProbabilityPercent: isLowElevation ? 77.9 : 55.2,
    takenForGranted: false,
    rationale: isLowElevation
      ? "Sannsynlighetsnivå D (70–90 %): Med klimapåslag for havnivåstigning og intens nedbør vurderes hendelsen som trolig i et 100-årsperspektiv."
      : "Sannsynlighetsnivå C (40–69 %): Økt frekvens av ekstremregn gjør lokal overvannsbelastning moderat trolig i et 100-årsperspektiv.",
    transferability: `Tilsvarende eksponering gjelder for andre bygg i ${mun} på sammenlignbare terrengkoter.`,
  };
  evt2.consequence.overallLevel = isLowElevation ? 4 : 3;
  evt2.consequence.overallRationale =
    "Vesentlige materielle skader på tekniske anlegg i lavpunkter, driftsstans og høye oppryddings- og rehabiliteringskostnader.";
  evt2.consequence.entries.dagligliv = {
    score: 2,
    rationale: "Begrenset operativ bruk av objektet og midlertidig stengte adkomstsoner.",
  };
  evt2.consequence.entries.direkteOkonomi = {
    score: isLowElevation ? 4 : 3,
    rationale: "Direkte skader på kjellerkonstruksjoner, elektriske tavler, IKT-rom og innredning.",
  };
  evt2.consequence.entries.naturmiljo = {
    score: 1,
    rationale: "Begrenset risiko for lokal avrenning av olje eller kjemikalier ved oversvømmelse.",
  };
  evt2.uncertainty.level = "Middels";
  evt2.uncertainty.criteria.sensitiveAssumptions = true;
  evt2.uncertainty.rationale =
    "Moderat usikkerhet knyttet til lokalt klimapåslag og lokale avrenningsveier i urbane eller komplekse terreng.",
  evt2.risk = {
    level: isLowElevation ? "Høy" : "Middels",
    rationale: isLowElevation
      ? `Restrisiko vurdert som Høy grunnet lav kotehøyde (${draft.elevationMeters?.toLocaleString(
          "nb-NO"
        )} moh.) kombinert med økende ekstremværfrekvens.`
      : "Restrisiko vurdert som Middels; bør håndteres gjennom målrettede overvanns- og sikringstiltak.",
  };
  evt2.controllability = {
    level: "Middels",
    rationale:
      "Middels styrbarhet: Klima- og vannstandsforhold ligger utenfor lokal kontroll, men drenering, flombarrierer og plassering av teknisk utstyr er fullt styrbart.",
  };
  evt2.preventiveMeasures = [
    {
      id: "m-obj-2a",
      text: `Gjennomføre teknisk overvanns- og flombefaring ved ${addr} (sluk, tilbakeslagsventil og koteplassering av hovedtavler)`,
      virkemiddel: "Forebygging",
    },
  ];
  evt2.mitigatingMeasures = [
    {
      id: "m-obj-2b",
      text: "Anskaffe mobile flombarrierer og lensepumpe samt etablere tydelig aksjonskort ved gult/oransje NVE-varsel",
      virkemiddel: "Beredskap",
    },
  ];

  // Event 3: Langvarig bortfall av strøm, vann eller ekom ved objektet
  const evt3 = createEmptyEvent(
    3,
    `Bortfall av strøm, vann eller ekom ved ${obj}`,
    "Forsyningssvikt"
  );
  evt3.selectionRationale = `Vesentlighetsvurdering: Objektet ved ${addr} er operasjonelt avhengig av uavbrutte kommunale og regionale forsyningslinjer i ${mun}.`;
  evt3.description = `Scenarioanalyse: Ekstern nettfeil, graveskade eller uvær utløser bortfall av elkraft, kommunalt vann eller fiber-/mobilnett til ${obj} (${addr}) i over 24 timer. Adgangskontroll, heis, ventilasjon, oppvarming og lokal IKT settes ut av drift.`;
  evt3.contributingFactors = [
    "Regionalt strømbrudd eller fysisk grave-/kabelskade på innføringslinjer for fiber og vann",
    "Fravær av lokal nødstrøm (aggregat/UPS) eller kort batterireserve i omkringliggende mobilbasestasjoner",
  ];
  evt3.existingMeasures =
    "Begrenset UPS på utvalgte nettverkspunkter og manuell kontaktliste mot nettselskap og kommune.";
  evt3.vulnerability = {
    aggravatingCharacteristics:
      "Teknisk kompleksitet i moderne bygg skaper sterk avhengighet til strøm og ekom for adgangsstyring, HVAC, vannpumper og kommunikasjon.",
    affectedFunctions: ["cf-3", "cf-5", "cf-6", "cf-8", "cf-12", "cf-13"],
    cascadingEffects:
      "Kaskadeforløp: Bortfall av strøm og vann stanser sanitæranlegg, varmeproduksjon og sikkerhetssystemer, og gjør normal bruk av bygget umulig.",
    longTermImpact:
      "Vinterstid innebærer tap av oppvarming umiddelbar risiko for frostsprengte rør og omfattende følgeskader på bygningsmassen.",
    governanceImpact:
      "Driftsledelsen må raskt beslutte nedstenging eller flytting og håndtere intern varsling uten ordinært nettverk.",
    evacuationNeeded: false,
    evacuationDetails: "Kontrollert tømming og stenging av objektet dersom sanitær, varme eller brann-/adgangssikring faller ut.",
    publicWarningNeeded: false,
    publicWarningDetails: "Varsling av ansatte, leietakere og brukere via alternativ kommunikasjonskanal.",
    overallLevel: "Middels",
    overallSummary:
      "Samlet vurdering: Middels til høy sårbarhet dersom objektet mangler tilkoblingsmulighet for reservekraft og øvde manuelle nødrutiner.",
  };
  evt3.probability = {
    level: 3,
    annualProbabilityPercent: 0.6,
    hundredYearProbabilityPercent: 45.2,
    takenForGranted: false,
    rationale:
      "Sannsynlighetsnivå C (40–69 %): Forekommer regelmessig i forbindelse med gravearbeider, trafofeiler og kraftige værhendelser.",
    transferability: `Infrastrukturutfall vil normalt ramme hele nærområdet rundt ${addr} parallelt.`,
  };
  evt3.consequence.overallLevel = 3;
  evt3.consequence.overallRationale =
    "Driftsstans ved objektet, produktivitetstap og vesentlig risiko for følgeskader på tekniske anlegg ved kulde.";
  evt3.consequence.entries.dagligliv = {
    score: 2,
    rationale: "Objektet er ikke operativt tilgjengelig for ordinær bruk under bortfallet.",
  };
  evt3.consequence.entries.direkteOkonomi = {
    score: 3,
    rationale: "Kostnader til provisorisk strøm/oppvarming og direkte avbruddstap.",
  };
  evt3.uncertainty.level = "Lav";
  evt3.uncertainty.rationale =
    "Lav usikkerhet: Velkjent hendelsestype med oversiktlige og forutsigbare tekniske følger i bygget.";
  evt3.risk = {
    level: "Middels",
    rationale:
      "Restrisiko vurdert som Middels: Eksponeringen reduseres effektivt gjennom dokumenterte nødstrøms- og kontinuitetstiltak.",
  };
  evt3.controllability = {
    level: "Middels",
    rationale:
      "Middels styrbarhet: Ytre forsyning kontrolleres av eksterne aktører, men reservekraftinntak og manuelle nødlåser/rutiner kan etableres lokalt.",
  };
  evt3.preventiveMeasures = [
    {
      id: "m-obj-3a",
      text: `Kartlegge kritiske laster og etablere klargjort tilkoblingspunkt for mobilt nødstrømsaggregat og UPS ved ${obj}`,
      virkemiddel: "Forebygging",
    },
  ];
  evt3.mitigatingMeasures = [
    {
      id: "m-obj-3b",
      text: `Dokumentere og øve manuelle nødrutiner for adgangskontroll, vannreserve og frostsikring på ${addr}`,
      virkemiddel: "Beredskap",
    },
  ];

  return [evt1, evt2, evt3];
}

export function buildTailoredObjectActionPlan(
  events: RosEvent[],
  draft: ImportedObjectDraft
): ActionPlanItem[] {
  const defaultHovedmal = `Sikre fysisk robusthet, sikkerhet og driftskontinuitet for ${draft.objectName}`;
  const items: ActionPlanItem[] = [];

  for (const evt of events) {
    const combined = [
      ...evt.preventiveMeasures.map((m) => ({
        ...m,
        delmal: "Styrke fysiske og tekniske barrierer på objektet",
      })),
      ...evt.mitigatingMeasures.map((m) => ({
        ...m,
        delmal: "Sikre beredskapsevne, evakueringsledelse og kontinuitet",
      })),
    ];

    for (const m of combined) {
      items.push({
        id: `ap-obj-${evt.number}-${m.id}`,
        sourceEventId: evt.id,
        sourceMeasureId: m.id,
        sourceEventName: `${evt.number}. ${evt.name}`,
        hovedmal: defaultHovedmal,
        delmal: m.delmal,
        tiltak: m.text,
        virkemiddel: m.virkemiddel,
        styrbarhet: evt.controllability.level,
        ansvarlig: `Objekteier (${draft.objectName})`,
        frist: `${new Date().getFullYear()}-12-31`,
        status: "Ikke startet",
      });
    }
  }
  return items;
}
