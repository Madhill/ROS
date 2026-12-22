"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRos } from "@/context/RosContext";
import { useAuth } from "@/context/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { ArrowLeft, Lock, ShieldCheck, UserPlus } from "lucide-react";

const PUBLIC_PATHS = new Set(["/", "/oversikt", "/personvern"]);

export function WorkspacePage({
  children,
  instantRender = false,
}: {
  children: React.ReactNode;
  instantRender?: boolean;
}) {
  const pathname = usePathname();
  const { hydrated } = useRos();
  const { user, authHydrated, openAccountModal } = useAuth();

  const cleanPath = (pathname || "/").replace(/\/+$/, "") || "/";
  const requiresAuth = !PUBLIC_PATHS.has(cleanPath);

  if (requiresAuth) {
    if (!authHydrated || (!hydrated && !instantRender)) {
      return (
        <AppShell>
          <div className="flex min-h-[55vh] items-center justify-center">
            <div className="rounded-[8px] border border-ax-border bg-ax-surface px-6 py-4 text-sm font-semibold text-ax-text shadow-xs">
              Laster ROSapp…
            </div>
          </div>
        </AppShell>
      );
    }

    if (!user) {
      return (
        <AppShell>
          <div className="mx-auto my-8 max-w-xl rounded-[12px] border-2 border-ax-blue-border bg-ax-surface p-6 text-center shadow-sm sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-ax-blue-border bg-ax-blue-soft text-ax-blue">
              <Lock className="h-6 w-6" />
            </div>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-ax-blue-border bg-ax-blue-soft px-3 py-1 text-[11px] font-extrabold tracking-wide text-ax-blue-deep uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              Gratis registrering kreves
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ax-text">
              Opprett gratis konto for å fortsette til Del 1–3
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ax-text-subtle">
              For å ta i bruk arbeidsområdet (Del 1: Rammer, Del 2: Gjennomføring og Del 3:
              Rapporter) må du først logge inn med Google eller registrere deg gratis med e-post.
            </p>
            <div className="mt-6 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => openAccountModal(cleanPath)}
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-[8px] bg-[#06893A] px-6 py-3.5 text-base font-extrabold text-white shadow-md transition hover:bg-[#056e2e]"
              >
                <UserPlus className="h-5 w-5" />
                <span>Logg inn med Google eller e-post</span>
              </button>
              <Link
                href="/oversikt"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-ax-text-subtle transition hover:text-ax-blue hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Tilbake til Oversikt
              </Link>
            </div>
          </div>
        </AppShell>
      );
    }
  }

  return (
    <AppShell>
      {!hydrated && !instantRender ? (
        <div className="flex min-h-[55vh] items-center justify-center">
          <div className="rounded-[8px] border border-ax-border bg-ax-surface px-6 py-4 text-sm font-semibold text-ax-text shadow-xs">
            Laster ROSapp…
          </div>
        </div>
      ) : (
        children
      )}
    </AppShell>
  );
}
