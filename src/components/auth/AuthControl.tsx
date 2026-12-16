"use client";

import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { AlertCircle, Check, ChevronDown, Copy, LogOut, Settings2, X } from "lucide-react";

const ENV_TEMPLATE = `NEXT_PUBLIC_FIREBASE_API_KEY=din-api-nokkel
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=ditt-prosjekt.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=ditt-prosjekt
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=ditt-prosjekt.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=000000000000
NEXT_PUBLIC_FIREBASE_APP_ID=1:000000000000:web:0000000000000000000000`;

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
  const { user, loading, configured, error, clearError, signInWithGoogle, signOutUser } =
    useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const [copied, setCopied] = useState(false);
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
        setSetupOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const handleCopyEnv = async () => {
    try {
      await navigator.clipboard.writeText(ENV_TEMPLATE);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API unavailable
    }
  };

  const displayName = user?.displayName || user?.email?.split("@")[0] || "Google-bruker";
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
              compact ? "px-3 py-1.5 text-xs sm:text-sm" : "px-3.5 py-2 text-sm"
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
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-ax-blue-btn text-[10px] font-bold text-white">
                {initials || "G"}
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
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-ax-blue-btn text-sm font-bold text-white">
                      {initials || "G"}
                    </span>
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-ax-text">{displayName}</div>
                    {user.email && (
                      <div className="truncate text-xs text-ax-text-subtle">{user.email}</div>
                    )}
                  </div>
                </div>
                <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-[4px] border border-ax-success-border bg-ax-success-bg px-2 py-0.5 text-[11px] font-bold text-ax-success-text">
                  <GoogleMark />
                  Innlogget med Google
                </span>
              </div>
              <div className="p-2">
                <button
                  type="button"
                  role="menuitem"
                  onClick={async () => {
                    setMenuOpen(false);
                    await signOutUser();
                  }}
                  className="flex w-full items-center gap-2 rounded-[6px] px-3 py-2.5 text-left text-sm font-bold text-ax-danger-text transition hover:bg-ax-danger-bg"
                >
                  <LogOut className="h-4 w-4" />
                  Logg ut
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <button
          type="button"
          disabled={loading}
          onClick={() => {
            if (configured) {
              void signInWithGoogle();
            } else {
              setSetupOpen(true);
            }
          }}
          className={`inline-flex shrink-0 items-center gap-2 rounded-[6px] border-2 border-ax-border-input bg-ax-surface font-bold text-ax-text shadow-xs transition hover:border-ax-blue hover:bg-ax-blue-soft hover:text-ax-blue disabled:opacity-60 ${
            compact ? "px-3.5 py-2 text-xs sm:text-sm" : "px-4 py-2 text-sm"
          }`}
        >
          <GoogleMark />
          <span className={compact ? "hidden md:inline" : ""}>
            {loading ? "Logger inn…" : "Logg inn med Google"}
          </span>
          {compact && <span className="md:hidden">{loading ? "…" : "Logg inn"}</span>}
        </button>
      )}

      {/* Dismissible Auth Error Banner */}
      {error && (
        <div
          role="alert"
          className="absolute top-full right-0 z-50 mt-2 w-80 rounded-[6px] border-2 border-ax-danger-border border-l-4 border-l-ax-danger-dot bg-ax-danger-bg p-3 text-xs text-ax-danger-text shadow-lg"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="font-semibold">{error}</span>
            </div>
            <button
              type="button"
              onClick={clearError}
              className="rounded p-0.5 hover:bg-ax-surface/40"
              aria-label="Lukk feilmelding"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Firebase Setup Guide Modal when .env.local is not configured yet */}
      {setupOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 dark:bg-black/75"
          onClick={() => setSetupOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Konfigurer Google Auth og Firebase"
            className="w-full max-w-lg overflow-hidden rounded-[8px] border-2 border-ax-border-strong bg-ax-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-ax-border bg-ax-blue-soft px-5 py-4">
              <div className="flex items-center gap-2.5">
                <Settings2 className="h-5 w-5 text-ax-blue" />
                <div>
                  <h2 className="text-base font-bold text-ax-text">
                    Koble til Firebase Google Auth
                  </h2>
                  <p className="text-xs text-ax-text-subtle">
                    Mangler Firebase-nøkler i <code className="font-mono">.env.local</code>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSetupOpen(false)}
                className="rounded-[6px] border border-ax-border bg-ax-surface p-1.5 text-ax-text-subtle hover:text-ax-text"
                aria-label="Lukk veileder"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-xs leading-relaxed text-ax-text">
              <ol className="list-decimal space-y-1.5 pl-4 text-ax-text-subtle">
                <li>
                  Aktiver <strong className="text-ax-text">Google</strong> under{" "}
                  <em>Authentication → Sign-in method</em> i Firebase Console.
                </li>
                <li>
                  Opprett filen <code className="font-mono font-bold text-ax-text">.env.local</code>{" "}
                  i prosjektmappen med verdiene fra din Firebase Web-app:
                </li>
              </ol>

              <div className="rounded-[6px] border border-ax-border bg-ax-bg p-3">
                <pre className="overflow-x-auto font-mono text-[11px] text-ax-text">
                  {ENV_TEMPLATE}
                </pre>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-ax-border pt-2.5">
                  <span className="text-[11px] text-ax-text-subtle">
                    Se også <code className="font-mono">FIREBASE_SETUP.md</code> for Firebase Hosting.
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyEnv()}
                    className="inline-flex items-center gap-1.5 rounded-[6px] border-2 border-ax-blue bg-ax-surface px-3 py-1.5 text-xs font-bold text-ax-blue hover:bg-ax-blue-soft"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Kopiert!" : "Kopier .env.local-mal"}
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setSetupOpen(false)}
                  className="rounded-[6px] bg-ax-blue-btn px-5 py-2 text-sm font-bold text-white hover:bg-ax-blue-btn-hover"
                >
                  Lukk
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
