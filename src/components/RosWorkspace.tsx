"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRos } from "@/context/RosContext";
import { useAuth } from "@/context/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { ArrowLeft, Lock, UserPlus } from "lucide-react";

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
          <div className="mx-auto my-8 max-w-lg rounded-[10px] border border-ax-border bg-ax-surface p-6 text-center sm:p-8">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-[8px] border border-ax-blue-border bg-ax-blue-soft text-ax-blue">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="mt-4 text-xl font-bold tracking-[-0.02em] text-ax-text sm:text-2xl">
              Logg inn for å åpne arbeidsområdet
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ax-text-subtle">
              Opprett en gratis konto med Google eller e-post for å arbeide i Del 1–3.
            </p>
            <div className="mt-6 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => openAccountModal(cleanPath)}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[6px] bg-[#06893A] px-5 text-sm font-bold text-white transition hover:bg-[#056e2e]"
              >
                <UserPlus className="h-4 w-4" />
                <span>Logg inn med Google eller e-post</span>
              </button>
              <Link
                href="/oversikt"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-ax-text-subtle transition hover:text-ax-blue hover:underline"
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
