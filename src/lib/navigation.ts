import { FormStepId, NavSectionId, PhaseId } from "@/types/ros";

export const FORM_STEPS: { id: FormStepId; short: string; label: string; description: string }[] = [
  {
    id: "beskrivelse",
    short: "2.2.1",
    label: "Hendelsesbeskrivelse",
    description: "Scenario, medvirkende faktorer og eksisterende barrierer.",
  },
  {
    id: "sarbarhet",
    short: "2.2.2",
    label: "Sårbarhet",
    description: "Kritiske samfunnsfunksjoner, kaskadeeffekter, styringsevne og evakuering.",
  },
  {
    id: "sannsynlighet",
    short: "2.2.3",
    label: "Sannsynlighet",
    description: "5-delt skala i 100-årsperspektiv med innebygd årskalkulator.",
  },
  {
    id: "konsekvens",
    short: "2.2.4",
    label: "Konsekvenser (0–5)",
    description: "4 samfunnsverdier og 8 konsekvenstyper vurdert mot terskelverdier.",
  },
  {
    id: "usikkerhet",
    short: "2.2.5",
    label: "Usikkerhet",
    description: "Kunnskapsstyrke vurdert etter DSBs 4 usikkerhetskriterier.",
  },
  {
    id: "risiko",
    short: "2.2.6",
    label: "Beskrive risiko",
    description: "Samlet risikonivå og faglig begrunnelse.",
  },
  {
    id: "tiltak",
    short: "2.2.7",
    label: "Tiltak & styrbarhet",
    description: "Sannsynlighets- og konsekvensreduserende tiltak samt styrbarhet.",
  },
];

export const SECTION_PATHS: Record<NavSectionId, string> = {
  oversikt: "/oversikt",
  del1: "/del-1",
  "del1-profil": "/del-1/profil",
  "del1-beskrivelse": "/del-1/beskrivelse",
  "del1-funksjoner": "/del-1/funksjoner",
  "del1-aktorer": "/del-1/aktorer",
  del2: "/del-2",
  "del2-hendelser": "/del-2/hendelser",
  "del2-skjema": "/del-2/skjema/beskrivelse",
  del3: "/del-3",
  "del3-dashbord": "/del-3/dashbord",
  "del3-sloyfe": "/del-3/sloyfe",
  "del3-matriser": "/del-3/matriser",
  "del3-avhengigheter": "/del-3/avhengigheter",
  "del3-oppfolging": "/del-3/oppfolging",
  "del3-rapport": "/del-3/rapport",
};

export function getFormStepPath(step: FormStepId): string {
  return `/del-2/skjema/${step}`;
}

export function isValidFormStep(value: string | undefined): value is FormStepId {
  return FORM_STEPS.some((s) => s.id === value);
}

export function resolveRouteFromPathname(pathname: string | null): {
  isLanding: boolean;
  phase: PhaseId;
  section: NavSectionId;
  formStep: FormStepId;
} {
  const clean = (pathname || "/").replace(/\/+$/, "") || "/";

  if (clean === "/" || clean === "/oversikt") {
    return {
      isLanding: false,
      phase: "oversikt",
      section: "oversikt",
      formStep: "beskrivelse",
    };
  }

  // Del 1 routes
  if (clean === "/del-1") {
    return { isLanding: false, phase: "del1", section: "del1", formStep: "beskrivelse" };
  }
  if (clean === "/del-1/profil") {
    return { isLanding: false, phase: "del1", section: "del1-profil", formStep: "beskrivelse" };
  }
  if (clean === "/del-1/beskrivelse") {
    return {
      isLanding: false,
      phase: "del1",
      section: "del1-beskrivelse",
      formStep: "beskrivelse",
    };
  }
  if (clean === "/del-1/funksjoner") {
    return { isLanding: false, phase: "del1", section: "del1-funksjoner", formStep: "beskrivelse" };
  }
  if (clean === "/del-1/aktorer") {
    return { isLanding: false, phase: "del1", section: "del1-aktorer", formStep: "beskrivelse" };
  }

  // Del 2 routes
  if (clean === "/del-2") {
    return { isLanding: false, phase: "del2", section: "del2", formStep: "beskrivelse" };
  }
  if (clean === "/del-2/hendelser") {
    return { isLanding: false, phase: "del2", section: "del2-hendelser", formStep: "beskrivelse" };
  }
  if (clean === "/del-2/skjema" || clean.startsWith("/del-2/skjema/")) {
    const rawStep = clean.split("/")[3];
    const step: FormStepId = isValidFormStep(rawStep) ? rawStep : "beskrivelse";
    return { isLanding: false, phase: "del2", section: "del2-skjema", formStep: step };
  }

  // Del 3 routes
  if (clean === "/del-3") {
    return { isLanding: false, phase: "del3", section: "del3", formStep: "beskrivelse" };
  }
  if (clean === "/del-3/dashbord") {
    return { isLanding: false, phase: "del3", section: "del3-dashbord", formStep: "beskrivelse" };
  }
  if (clean === "/del-3/sloyfe") {
    return { isLanding: false, phase: "del3", section: "del3-sloyfe", formStep: "beskrivelse" };
  }
  if (clean === "/del-3/matriser") {
    return { isLanding: false, phase: "del3", section: "del3-matriser", formStep: "beskrivelse" };
  }
  if (clean === "/del-3/avhengigheter") {
    return {
      isLanding: false,
      phase: "del3",
      section: "del3-avhengigheter",
      formStep: "beskrivelse",
    };
  }
  if (clean === "/del-3/oppfolging") {
    return { isLanding: false, phase: "del3", section: "del3-oppfolging", formStep: "beskrivelse" };
  }
  if (clean === "/del-3/rapport") {
    return { isLanding: false, phase: "del3", section: "del3-rapport", formStep: "beskrivelse" };
  }

  return {
    isLanding: false,
    phase: "oversikt",
    section: "oversikt",
    formStep: "beskrivelse",
  };
}

export interface LinearProcessNode {
  section: NavSectionId;
  path: string;
  code: string;
  shortTitle: string;
  phase: PhaseId;
  phaseLabel: string;
}

export const HORIZONTAL_PROCESS_FLOW: LinearProcessNode[] = [
  {
    section: "oversikt",
    path: "/oversikt",
    code: "0",
    shortTitle: "Oversikt",
    phase: "oversikt",
    phaseLabel: "Oversikt",
  },
  {
    section: "del1",
    path: "/del-1",
    code: "Del 1",
    shortTitle: "Del 1: Sette rammer",
    phase: "del1",
    phaseLabel: "Del 1 · Sette rammer",
  },
  {
    section: "del1-profil",
    path: "/del-1/profil",
    code: "1.1",
    shortTitle: "1.1 Profil og omfang",
    phase: "del1",
    phaseLabel: "Del 1 · Sette rammer",
  },
  {
    section: "del1-beskrivelse",
    path: "/del-1/beskrivelse",
    code: "1.2",
    shortTitle: "1.2 Beskrivelse",
    phase: "del1",
    phaseLabel: "Del 1 · Sette rammer",
  },
  {
    section: "del1-funksjoner",
    path: "/del-1/funksjoner",
    code: "1.3",
    shortTitle: "1.3 Kritiske funksjoner",
    phase: "del1",
    phaseLabel: "Del 1 · Sette rammer",
  },
  {
    section: "del1-aktorer",
    path: "/del-1/aktorer",
    code: "1.4",
    shortTitle: "1.4 Aktører og involvering",
    phase: "del1",
    phaseLabel: "Del 1 · Sette rammer",
  },
  {
    section: "del2",
    path: "/del-2",
    code: "Del 2",
    shortTitle: "Del 2: Gjennomføre ROS",
    phase: "del2",
    phaseLabel: "Del 2 · Gjennomføre ROS",
  },
  {
    section: "del2-hendelser",
    path: "/del-2/hendelser",
    code: "2.1",
    shortTitle: "2.1 Utvalg av hendelser",
    phase: "del2",
    phaseLabel: "Del 2 · Gjennomføre ROS",
  },
  {
    section: "del2-skjema",
    path: "/del-2/skjema/beskrivelse",
    code: "2.2",
    shortTitle: "2.2 Digitalt analyseskjema",
    phase: "del2",
    phaseLabel: "Del 2 · Gjennomføre ROS",
  },
  {
    section: "del3",
    path: "/del-3",
    code: "Del 3",
    shortTitle: "Del 3: Sammenstilling",
    phase: "del3",
    phaseLabel: "Del 3 · Sammenstilling",
  },
  {
    section: "del3-dashbord",
    path: "/del-3/dashbord",
    code: "3.1",
    shortTitle: "3.1 Samlet ROS-dashbord",
    phase: "del3",
    phaseLabel: "Del 3 · Sammenstilling",
  },
  {
    section: "del3-sloyfe",
    path: "/del-3/sloyfe",
    code: "3.2",
    shortTitle: "3.2 Sløyfemodell (Bow-tie)",
    phase: "del3",
    phaseLabel: "Del 3 · Sammenstilling",
  },
  {
    section: "del3-matriser",
    path: "/del-3/matriser",
    code: "3.3",
    shortTitle: "3.3 Risikomatrise & Styrbarhet",
    phase: "del3",
    phaseLabel: "Del 3 · Sammenstilling",
  },
  {
    section: "del3-avhengigheter",
    path: "/del-3/avhengigheter",
    code: "3.4",
    shortTitle: "3.4 Sårbarhet & avhengighet",
    phase: "del3",
    phaseLabel: "Del 3 · Sammenstilling",
  },
  {
    section: "del3-oppfolging",
    path: "/del-3/oppfolging",
    code: "3.5",
    shortTitle: "3.5 Plan for oppfølging",
    phase: "del3",
    phaseLabel: "Del 3 · Sammenstilling",
  },
  {
    section: "del3-rapport",
    path: "/del-3/rapport",
    code: "3.6",
    shortTitle: "3.6 Rapport & eksport (PDF)",
    phase: "del3",
    phaseLabel: "Del 3 · Sammenstilling",
  },
];
