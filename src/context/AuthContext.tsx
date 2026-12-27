"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  deleteUser,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User,
} from "firebase/auth";
import { createGoogleProvider, getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";
import { AnalysisMode } from "@/types/ros";

const LOCAL_ACCOUNT_KEY = "helhetlig-ros-free-account-v1";

export type AuthIntent =
  | "default"
  | "import-kommune"
  | "import-virksomhet"
  | "import-objekt"
  | "start-blank";

export interface PostAuthAction {
  intent: AuthIntent;
  municipalityOrg?: string;
  enterpriseOrgNumber?: string;
}

export interface AccountUser {
  displayName: string | null;
  email: string | null;
  photoURL?: string | null;
  organization?: string;
  mode?: AnalysisMode;
  provider: "google" | "local";
  createdAt?: string;
}

export interface FreeAccountInput {
  displayName: string;
  email: string;
  organization?: string;
  mode?: AnalysisMode;
}

interface AuthContextValue {
  user: AccountUser | null;
  loading: boolean;
  authHydrated: boolean;
  configured: boolean;
  error: string | null;
  clearError: () => void;
  accountModalOpen: boolean;
  accountModalIntent: AuthIntent;
  openAccountModal: (nextPath?: string, intent?: AuthIntent) => void;
  closeAccountModal: () => void;
  consumePendingRedirectPath: () => string | null;
  pendingPostAuthAction: PostAuthAction | null;
  setPendingPostAuthAction: (action: PostAuthAction | null) => void;
  consumePendingPostAuthAction: () => PostAuthAction | null;
  registerFreeAccount: (input: FreeAccountInput) => AccountUser;
  signInWithGoogle: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
  deleteAccountAndData: () => Promise<{ ok: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapFirebaseAuthError(err: unknown): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code ?? "")
      : "";

  switch (code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Innloggingen ble avbrutt før den ble fullført.";
    case "auth/unauthorized-domain":
      return "Dette domenet er ikke godkjent i Firebase Authentication (legg til under Authorized domains).";
    case "auth/operation-not-allowed":
      return "Google-innlogging er ikke aktivert i Firebase Console (Authentication → Sign-in method).";
    case "auth/network-request-failed":
      return "Nettverksfeil under kontakt med Google/Firebase. Kontroller internettforbindelsen.";
    case "auth/invalid-api-key":
      return "Ugyldig Firebase API-nøkkel i miljøvariablene (.env.local).";
    case "auth/popup-blocked":
      return "Nettleseren blokkerte påloggingsvinduet. Prøver omdirigering…";
    default:
      return "Kunne ikke fullføre Google-innlogging. Du kan opprette gratis konto direkte med navn og e-post nedenfor.";
  }
}

async function clearBrowserCachesAndStorage(): Promise<void> {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.clear();
  } catch {
    // Ignore storage error
  }

  try {
    window.sessionStorage.clear();
  } catch {
    // Ignore storage error
  }

  try {
    if ("caches" in window) {
      const cacheNames = await window.caches.keys();
      await Promise.all(cacheNames.map((name) => window.caches.delete(name)));
    }
  } catch {
    // Ignore Cache Storage API errors
  }

  try {
    if ("indexedDB" in window) {
      window.indexedDB.deleteDatabase("firebaseLocalStorageDb");
    }
  } catch {
    // Ignore IndexedDB errors
  }
}

function firebaseUserToAccount(fbUser: User): AccountUser {
  return {
    displayName: fbUser.displayName,
    email: fbUser.email,
    photoURL: fbUser.photoURL,
    provider: "google",
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [localUser, setLocalUser] = useState<AccountUser | null>(null);
  const [localHydrated, setLocalHydrated] = useState(false);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);
  const [error, setError] = useState<string | null>(null);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [accountModalIntent, setAccountModalIntent] = useState<AuthIntent>("default");
  const [pendingRedirectPath, setPendingRedirectPath] = useState<string | null>(null);
  const [pendingPostAuthAction, setPendingPostAuthAction] = useState<PostAuthAction | null>(null);

  // Hydrate saved free account from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LOCAL_ACCOUNT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AccountUser;
        if (parsed && (parsed.email || parsed.displayName)) {
          setLocalUser({
            ...parsed,
            provider: "local",
          });
        }
      }
    } catch {
      // Ignore invalid local account data
    } finally {
      setLocalHydrated(true);
    }
  }, []);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }

    getRedirectResult(auth).catch((err) => {
      setError(mapFirebaseAuthError(err));
    });

    const unsubscribe = onAuthStateChanged(
      auth,
      (nextUser) => {
        setFirebaseUser(nextUser);
        setLoading(false);
      },
      (err) => {
        setError(mapFirebaseAuthError(err));
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const clearError = useCallback(() => setError(null), []);
  const openAccountModal = useCallback((nextPath?: string, intent: AuthIntent = "default") => {
    setError(null);
    setAccountModalIntent(intent);
    if (typeof nextPath === "string" && nextPath.startsWith("/")) {
      setPendingRedirectPath(nextPath);
    } else {
      setPendingRedirectPath(null);
    }
    setAccountModalOpen(true);
  }, []);
  const closeAccountModal = useCallback(() => {
    setError(null);
    setAccountModalOpen(false);
  }, []);
  const consumePendingRedirectPath = useCallback((): string | null => {
    const target = pendingRedirectPath;
    setPendingRedirectPath(null);
    return target;
  }, [pendingRedirectPath]);
  const consumePendingPostAuthAction = useCallback((): PostAuthAction | null => {
    const action = pendingPostAuthAction;
    setPendingPostAuthAction(null);
    return action;
  }, [pendingPostAuthAction]);

  const registerFreeAccount = useCallback((input: FreeAccountInput): AccountUser => {
    const created: AccountUser = {
      displayName: input.displayName.trim(),
      email: input.email.trim(),
      organization: input.organization?.trim() || undefined,
      mode: input.mode,
      provider: "local",
      createdAt: new Date().toISOString(),
    };
    setLocalUser(created);
    setError(null);
    try {
      window.localStorage.setItem(LOCAL_ACCOUNT_KEY, JSON.stringify(created));
    } catch {
      // Storage unavailable
    }
    return created;
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setError(
        "Google-innlogging krever at Firebase-nøkler (NEXT_PUBLIC_FIREBASE_*) er konfigurert i miljøvariablene. Du kan registrere deg med navn og e-post nedenfor i mellomtiden."
      );
      setAccountModalOpen(true);
      return false;
    }

    setError(null);
    setLoading(true);
    const provider = createGoogleProvider();

    try {
      await signInWithPopup(auth, provider);
      setAccountModalOpen(false);
      return true;
    } catch (err) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: unknown }).code ?? "")
          : "";
      if (code === "auth/popup-blocked") {
        try {
          await signInWithRedirect(auth, provider);
          return true;
        } catch (redirectErr) {
          setError(mapFirebaseAuthError(redirectErr));
        }
      } else {
        setError(mapFirebaseAuthError(err));
      }
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setError(null);
    setLocalUser(null);
    setFirebaseUser(null);
    setPendingRedirectPath(null);

    const auth = getFirebaseAuth();
    if (auth && (firebaseUser || auth.currentUser)) {
      try {
        await signOut(auth);
      } catch (err) {
        setError(mapFirebaseAuthError(err));
      }
    }

    await clearBrowserCachesAndStorage();
  }, [firebaseUser]);

  const deleteAccountAndData = useCallback(async (): Promise<{
    ok: boolean;
    error?: string;
  }> => {
    setError(null);
    const auth = getFirebaseAuth();
    if (auth && auth.currentUser) {
      try {
        await deleteUser(auth.currentUser);
      } catch (err) {
        const code =
          typeof err === "object" && err !== null && "code" in err
            ? String((err as { code?: unknown }).code ?? "")
            : "";
        if (code === "auth/requires-recent-login") {
          const msg =
            "Av sikkerhetshensyn må du logge ut og inn på nytt med Google før Google-kontoen kan slettes.";
          setError(msg);
          return { ok: false, error: msg };
        }
        const msg = mapFirebaseAuthError(err);
        setError(msg);
        return { ok: false, error: msg };
      }
    }

    setFirebaseUser(null);
    setLocalUser(null);
    setPendingRedirectPath(null);
    await clearBrowserCachesAndStorage();
    return { ok: true };
  }, []);

  const user = useMemo<AccountUser | null>(() => {
    if (firebaseUser) return firebaseUserToAccount(firebaseUser);
    return localUser;
  }, [firebaseUser, localUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authHydrated: localHydrated && !loading,
        configured: isFirebaseConfigured,
        error,
        clearError,
        accountModalOpen,
        accountModalIntent,
        openAccountModal,
        closeAccountModal,
        consumePendingRedirectPath,
        pendingPostAuthAction,
        setPendingPostAuthAction,
        consumePendingPostAuthAction,
        registerFreeAccount,
        signInWithGoogle,
        signOutUser,
        deleteAccountAndData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth må brukes innenfor AuthProvider");
  }
  return ctx;
}
