"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRos } from "@/context/RosContext";
import { ArrowLeft, Database, Download, Globe, Lock, ShieldCheck, Trash2 } from "lucide-react";

export function PrivacyView() {
  const { user, deleteAccountAndData } = useAuth();
  const { exportJson, resetProject, showToast } = useRos();

  const handleDeleteAll = async () => {
    const confirmed = window.confirm(
      user
        ? "Vil du slette brukerkontoen din og alle lokalt lagrede ROS-analyser fra denne nettleseren? Denne handlingen kan ikke angres."
        : "Vil du slette alle lokalt lagrede ROS-analyser og innstillinger fra denne nettleseren? Denne handlingen kan ikke angres."
    );
    if (!confirmed) return;

    const result = await deleteAccountAndData();
    if (!result.ok && result.error) {
      showToast(result.error, "warning");
      return;
    }
    resetProject();
    showToast("Konto og alle lokale data er slettet fra denne nettleseren.", "success");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/oversikt"
          className="inline-flex items-center gap-2 rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-3.5 py-2 text-xs font-bold text-ax-text transition hover:border-ax-blue hover:bg-ax-blue-soft hover:text-ax-blue"
        >
          <ArrowLeft className="h-4 w-4" />
          Tilbake til Oversikt
        </Link>
        <span className="text-xs font-semibold text-ax-text-subtle">
          Sist oppdatert: 2026
        </span>
      </div>

      <section className="rounded-[12px] border-2 border-ax-blue-border bg-ax-blue-soft p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-ax-blue-border-strong bg-ax-surface px-3.5 py-1 text-[11px] font-extrabold tracking-wide text-ax-blue-deep uppercase">
          <ShieldCheck className="h-3.5 w-3.5" />
          Personvern og GDPR
        </div>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ax-text sm:text-3xl">
          Personvernerklæring for ROSapp
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ax-text/90">
          Denne erklæringen forklarer hvordan <strong>ROSapp (Risikofag.no)</strong> behandler
          personopplysninger i tråd med personvernforordningen (GDPR) og norsk personopplysningslov.
        </p>
      </section>

      <div className="space-y-5">
        <section className="rounded-[10px] border border-ax-border bg-ax-surface p-6 shadow-2xs">
          <h2 className="text-base font-extrabold text-ax-text">1. Behandlingsansvarlig</h2>
          <p className="mt-2 text-sm leading-relaxed text-ax-text-subtle">
            Behandlingsansvarlig for drift av tjenesten ROSapp er <strong>Risikofag.no</strong>.
            Dersom din kommune eller virksomhet bruker ROSapp til å gjennomføre ROS-analyser, er
            virksomheten selv behandlingsansvarlig for innholdet som registreres i selve analysen
            (som lagres lokalt i brukerens egen nettleser).
          </p>
        </section>

        <section className="rounded-[10px] border border-ax-border bg-ax-surface p-6 shadow-2xs">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-ax-blue" />
            <h2 className="text-base font-extrabold text-ax-text">
              2. Hvilke opplysninger som behandles og hvor de lagres
            </h2>
          </div>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-ax-text-subtle">
            <li>
              <strong className="text-ax-text">ROS-analysedata (lagres kun lokalt):</strong>{" "}
              Innholdet du skriver inn i Del 1–3 (profil, beskrivelser, aktører, hendelser,
              vurderinger og tiltak) lagres utelukkende lokalt i din egen nettleser (
              <code>localStorage</code>) og sendes <em>ikke</em> til noen sentral database hos
              Risikofag.no.
            </li>
            <li>
              <strong className="text-ax-text">Brukerkonto (Google / Firebase Authentication):</strong>{" "}
              Dersom du velger «Logg inn med Google», behandles navn, e-postadresse og eventuelt
              profilbilde via Google Firebase Authentication (prosjekt <code>rosapp-9ae27</code>)
              for å identifisere kontoen din. Velger du e-postregistrering uten Google, lagres
              kontoprofilen kun lokalt i nettleseren din.
            </li>
            <li>
              <strong className="text-ax-text">Ingen reklame- eller analysecookies:</strong> ROSapp
              bruker ikke Google Analytics, annonsepiksler eller tredjeparts sporingscookies. Kun
              teknisk nødvendig lagring i <code>localStorage</code> (analyse, temavalg og eventuell
              lokal kontoprofil) brukes.
            </li>
          </ul>
        </section>

        <section className="rounded-[10px] border border-ax-border bg-ax-surface p-6 shadow-2xs">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-ax-blue" />
            <h2 className="text-base font-extrabold text-ax-text">
              3. Underleverandører og eksterne oppslag
            </h2>
          </div>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-ax-text-subtle">
            <li>
              <strong className="text-ax-text">Vercel (webhosting og CDN):</strong> Leverer
              nettsiden og behandler tekniske tilgangslogger (IP-adresse) for drift og sikkerhet.
            </li>
            <li>
              <strong className="text-ax-text">Google Firebase Authentication:</strong> Brukes kun
              når du velger «Logg inn med Google». Overføring til USA skjer i tråd med Googles
              databehandlervilkår (EU–US Data Privacy Framework / SCC).
            </li>
            <li>
              <strong className="text-ax-text">Norske åpne registre (kun ved aktiv import):</strong>{" "}
              Når du selv søker opp kommune, virksomhet eller adresse, sender nettleseren forespørsler
              til SSB, Brønnøysundregistrene, Kartverket, Geonorge, NVE, OpenStreetMap Nominatim og
              NRK.
            </li>
            <li>
              <strong className="text-ax-text">Google Maps-forhåndsvisning:</strong> Innbygd kart
              lastes kun dersom du aktivt klikker «Vis kart fra Google Maps» i objektimporten.
            </li>
          </ul>
        </section>

        <section className="rounded-[10px] border border-ax-border bg-ax-surface p-6 shadow-2xs">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-ax-blue" />
            <h2 className="text-base font-extrabold text-ax-text">
              4. Rettslig grunnlag, dataminimering og sikkerhet
            </h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ax-text-subtle">
            Behandling av kontodata skjer for å levere tjenesten du ber om (GDPR art. 6 nr. 1
            bokstav b). Teknisk drift og sikkerhet skjer på grunnlag av berettiget interesse (art. 6
            nr. 1 bokstav f).
          </p>
          <div className="mt-3 rounded-[6px] border border-ax-warn-border border-l-4 border-l-ax-warn-dot bg-ax-warn-bg p-3 text-xs leading-relaxed text-ax-warn-text">
            <strong>Viktig om sensitive og graderte opplysninger:</strong> Ikke registrer særlige
            kategorier personopplysninger (GDPR art. 9, f.eks. helseopplysninger om navngitte
            enkeltpersoner) eller sikkerhetsgradert informasjon etter sikkerhetsloven (BEGRENSET
            eller høyere) i ROSapp. Bruk roller og funksjoner fremfor personnavn der det er mulig.
          </div>
        </section>

        <section className="rounded-[10px] border border-ax-border bg-ax-surface p-6 shadow-2xs">
          <h2 className="text-base font-extrabold text-ax-text">
            5. Dine rettigheter (GDPR art. 15–20)
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ax-text-subtle">
            Du har rett til innsyn, retting, dataportabilitet og sletting av opplysninger om deg,
            samt rett til å klage til{" "}
            <a
              href="https://www.datatilsynet.no/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-ax-blue underline hover:text-ax-blue-deep"
            >
              Datatilsynet
            </a>
            . Du kan når som helst eksportere analysen din eller slette kontoen og alle lokalt
            lagrede data direkte her:
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={exportJson}
              className="inline-flex items-center gap-2 rounded-[6px] border-2 border-ax-border-input bg-ax-surface px-4 py-2 text-xs font-bold text-ax-text transition hover:border-ax-blue hover:bg-ax-blue-soft hover:text-ax-blue"
            >
              <Download className="h-4 w-4" />
              Last ned analysedata (JSON)
            </button>
            <button
              type="button"
              onClick={() => void handleDeleteAll()}
              className="inline-flex items-center gap-2 rounded-[6px] border-2 border-ax-danger-border bg-ax-danger-bg px-4 py-2 text-xs font-bold text-ax-danger-text transition hover:bg-ax-danger-strong-bg"
            >
              <Trash2 className="h-4 w-4" />
              {user ? "Slett konto og alle lokale data" : "Slett alle lokale data"}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
