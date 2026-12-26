"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRos } from "@/context/RosContext";
import { ChevronDown, LogOut, ShieldCheck, Trash2, UserPlus } from "lucide-react";

function GoogleMark() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.22 1.16-3.24 0-5.98-2.19-6.96-5.13H1.04v3.14C3.05 21.15 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.04 14.02A7.2 7.2 0 0 1 4.66 12c0-.7.13-1.39.38-2.02V6.84H1.04A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.04 5.16l4-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.85c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.85 1.04 6.84l4 3.14c.98-2.94 3.72-5.13 6.96-5.13Z"
      />
    </svg>
  );
}

export function AuthControl({ compact = false }: { compact?: boolean }) {
  const { user, loading, openAccountModal, signOutUser, deleteAccountAndData } = useAuth();
  const { resetProject, showToast } = useRos();

  const [menuOpen, setMenuOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const displayName = user?.displayName || user?.email?.split("@")[0] || "Bruker";
  const firstName = displayName.split(" ")[0];
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");

  return (
    <div ref={wrapperRef} className="relative flex items-center">
      {user ? (
        <>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className={`inline-flex items-center gap-2 rounded-[6px] border-2 border-ax-border-input bg-ax-surface font-bold text-ax-text shadow-xs transition hover:border-ax-blue hover:bg-ax-blue-soft ${
              compact ? "h-9 px-3 text-xs" : "h-10 px-3.5 text-sm"
            }`}
          >
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="h-5 w-5 rounded-full border border-ax-border object-cover"
              />
            ) : (
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#06893A] text-[10px] font-bold text-white">
                {initials || "K"}
              </span>
            )}
            <span className="hidden max-w-[130px] truncate sm:inline">{firstName}</span>
            <ChevronDown className="h-3.5 w-3.5 text-ax-text-subtle" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute top-full right-0 z-50 mt-2 w-72 overflow-hidden rounded-[8px] border-2 border-ax-border-strong bg-ax-surface shadow-xl"
            >
              <div className="border-b border-ax-border bg-ax-bg p-4">
                <div className="flex items-center gap-3">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 rounded-full border border-ax-border object-cover"
                    />
                  ) : (
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#06893A] text-sm font-bold text-white">
                      {initials || "K"}
                    </span>
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-ax-text">{displayName}</div>
                    {user.email && (
                      <div className="truncate text-xs text-ax-text-subtle">{user.email}</div>
                    )}
                    {user.organization && (
                      <div className="truncate text-[11px] font-semibold text-ax-blue">
                        {user.organization}
                      </div>
                    )}
                  </div>
                </div>
                <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-[4px] border border-ax-success-border bg-ax-success-bg px-2 py-0.5 text-[11px] font-bold text-ax-success-text">
                  {user.provider === "google" ? (
                    <>
                      <GoogleMark />
                      Innlogget med Google
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Gratis konto aktiv
                    </>
                  )}
                </span>
              </div>
              <div className="space-y-1 p-2">
                <Link
                  href="/personvern"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center gap-2 rounded-[6px] px-3 py-2 text-left text-xs font-bold text-ax-text transition hover:bg-ax-surface-hover hover:text-ax-blue"
                >
                  <ShieldCheck className="h-4 w-4 text-ax-blue" />
                  Personvern og GDPR
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={async () => {
                    setMenuOpen(false);
                    await signOutUser();
                    window.location.replace("/oversikt");
                  }}
                  className="flex w-full items-center gap-2 rounded-[6px] px-3 py-2 text-left text-sm font-bold text-ax-text transition hover:bg-ax-surface-hover"
                >
                  <LogOut className="h-4 w-4 text-ax-text-subtle" />
                  Logg ut
                </button>
                <div className="my-1 border-t border-ax-border" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={async () => {
                    setMenuOpen(false);
                    const ok = window.confirm(
                      "Vil du slette kontoen din og alle lokalt lagrede ROS-analyser fra denne nettleseren? Denne handlingen kan ikke angres."
                    );
                    if (!ok) return;
                    const res = await deleteAccountAndData();
                    if (!res.ok && res.error) {
                      showToast(res.error, "warning");
                      return;
                    }
                    resetProject();
                    showToast("Konto og alle lokale data er slettet.", "success");
                  }}
                  className="flex w-full items-center gap-2 rounded-[6px] px-3 py-2 text-left text-xs font-bold text-ax-danger-text transition hover:bg-ax-danger-bg"
                >
                  <Trash2 className="h-4 w-4" />
                  Slett konto og alle data
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <button
          type="button"
          disabled={loading}
          onClick={() => openAccountModal()}
          className={`inline-flex shrink-0 items-center gap-2 rounded-[6px] border-2 border-[#06893A] bg-[#06893A] font-bold text-white shadow-xs transition hover:bg-[#056e2e] disabled:opacity-60 ${
            compact ? "h-9 px-3 text-xs" : "h-10 px-4 text-sm"
          }`}
        >
          <UserPlus className="h-3.5 w-3.5" />
          <span className={compact ? "hidden md:inline" : ""}>Gratis konto</span>
          {compact && <span className="md:hidden">Konto</span>}
        </button>
      )}
    </div>
  );
}
