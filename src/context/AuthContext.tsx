"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User,
} from "firebase/auth";
import { createGoogleProvider, getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  configured: boolean;
  error: string | null;
  clearError: () => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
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
      return "Kunne ikke fullføre Google-innlogging. Kontroller Firebase-oppsettet og prøv igjen.";
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);
  const [error, setError] = useState<string | null>(null);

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
        setUser(nextUser);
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

  const signInWithGoogle = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setError("Firebase Authentication er ikke konfigurert i .env.local ennå.");
      return;
    }

    setError(null);
    setLoading(true);
    const provider = createGoogleProvider();

    try {
      await signInWithPopup(auth, provider);
    } catch (err) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: unknown }).code ?? "")
          : "";
      if (code === "auth/popup-blocked") {
        try {
          await signInWithRedirect(auth, provider);
          return;
        } catch (redirectErr) {
          setError(mapFirebaseAuthError(redirectErr));
        }
      } else {
        setError(mapFirebaseAuthError(err));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    setError(null);
    try {
      await signOut(auth);
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        configured: isFirebaseConfigured,
        error,
        clearError,
        signInWithGoogle,
        signOutUser,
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
