import { AnalysisMode } from "@/types/ros";

export interface Terminology {
  org: string;
  Org: string;
  orgDef: string; // kommunen / virksomheten
  OrgDef: string; // Kommunen / Virksomheten
  orgGen: string; // kommunens / virksomhetens
  OrgGen: string; // Kommunens / Virksomhetens
  descriptionTitle: string; // Kommunebeskrivelse / Virksomhetsbeskrivelse
  sizeLabel: string; // Kommunestørrelse / Virksomhetsstørrelse
  populationLabel: string; // Innbyggere / Berørte / ansatte
  councilLabel: string; // Kommunalt beredskapsråd / Beredskapsgruppe
  criticalFunctionsTitle: string;
  controllabilityHigh: string;
  controllabilityMedium: string;
  controllabilityLow: string;
  aggravatingQuestion: string;
  governanceQuestion: string;
  transferabilityQuestion: string;
  externalNeighborsLabel: string;
}

export function getTerminology(mode: AnalysisMode): Terminology {
  if (mode === "virksomhet") {
    return {
      org: "virksomhet",
      Org: "Virksomhet",
      orgDef: "virksomheten",
      OrgDef: "Virksomheten",
      orgGen: "virksomhetens",
      OrgGen: "Virksomhetens",
      descriptionTitle: "Virksomhetsbeskrivelse",
      sizeLabel: "Størrelsesprofil og terskelverdier",
      populationLabel: "Ansatte / brukere / berørte",
      councilLabel: "Beredskapsgruppe / ledergruppe",
      criticalFunctionsTitle: "Kritiske funksjoner og tjenester",
      controllabilityHigh:
        "Virksomheten har selv virkemidler, kompetanse, beslutningsmyndighet og ansvar for foreslått oppfølging.",
      controllabilityMedium:
        "Virksomheten har ikke alle virkemidler selv, men kan påvirke oppfølgingen gjennom avtaler, krav og dialog med eksterne leverandører/myndigheter.",
      controllabilityLow:
        "Virksomheten har verken direkte ansvar eller virkemidler til foreslått oppfølging (avhengig av eksterne aktører/myndigheter).",
      aggravatingQuestion:
        "Er det særtrekk ved virksomheten som kan bidra til at den uønskede hendelsen utvikler seg til det verre (lokalisering, drift, bemanning, avhengigheter osv.)?",
      governanceQuestion:
        "Hvordan vil den uønskede hendelsen påvirke virksomhetens styrings- og krisehåndteringsevne?",
      transferabilityQuestion:
        "Kan lignende hendelser inntreffe ved andre lokasjoner, anlegg eller enheter i virksomheten?",
      externalNeighborsLabel: "Samarbeidspartnere / nabovirksomheter",
    };
  }

  return {
    org: "kommune",
    Org: "Kommune",
    orgDef: "kommunen",
    OrgDef: "Kommunen",
    orgGen: "kommunens",
    OrgGen: "Kommunens",
    descriptionTitle: "Kommunebeskrivelse",
    sizeLabel: "Kommunestørrelse og terskelverdier",
    populationLabel: "Innbyggere i kommunen",
    councilLabel: "Kommunalt beredskapsråd",
    criticalFunctionsTitle: "Kritiske samfunnsfunksjoner og -tjenester",
    controllabilityHigh:
      "Kommunen har virkemidler, kompetanse, ansvar og eventuelt lovpålagt plikt til å følge opp foreslåtte tiltak.",
    controllabilityMedium:
      "Kommunen har ikke selv virkemidlene, men kan påvirke foreslått oppfølging som lokal myndighet, medeier og pådriver overfor eksterne aktører.",
    controllabilityLow:
      "Kommunen har verken ansvar eller virkemidler til foreslått oppfølging.",
    aggravatingQuestion:
      "Er det særtrekk ved kommunen som kan bidra til at den uønskede hendelsen utvikler seg til det verre (naturforhold, befolkningssammensetning osv.)?",
    governanceQuestion:
      "Hvordan vil den uønskede hendelsen påvirke kommunens styrings- og krisehåndteringsevne?",
    transferabilityQuestion:
      "Kan lignende hendelser inntreffe andre steder i kommunen?",
    externalNeighborsLabel: "Nabokommuner",
  };
}
