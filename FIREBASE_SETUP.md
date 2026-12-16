# Oppsett av Google Auth og Firebase Hosting

Denne applikasjonen er klargjort for **Google-innlogging (Firebase Authentication)** og statisk publisering til **Firebase Hosting** (`out/`).

---

## 1. Opprett eller koble til et Firebase-prosjekt

1. Gå til [Firebase Console](https://console.firebase.google.com/) og opprett et prosjekt (eller velg et eksisterende).
2. Under **Build → Authentication → Sign-in method**:
   - Aktiver **Google** som påloggingsmetode, og oppgi prosjektets støtte-e-postadresse.
3. Under **Build → Authentication → Settings → Authorized domains**:
   - Kontroller at `localhost` er oppført (for lokal utvikling), samt ditt Hosting-domene (`<prosjekt-id>.web.app` og `<prosjekt-id>.firebaseapp.com`).
4. Under **Prosjektinnstillinger → Generelt → Dine apper**:
   - Registrer en **Web-app (`</>`)** og kopier `firebaseConfig`-verdiene.

---

## 2. Legg inn miljøvariabler lokalt (`.env.local`)

Kopier `.env.local.example` til `.env.local` og sett inn verdiene fra Firebase Console:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

> **Tips:** `.env*.local` er allerede ignorert i `.gitignore` slik at lokale nøkler ikke sjekkes inn ved et uhell.

---

## 3. Koble Firebase Hosting til prosjektet ditt

1. Åpne `.firebaserc` og bytt ut `"DITT-FIREBASE-PROSJEKT-ID"` med din faktiske prosjekt-ID fra Firebase Console.
2. Logg inn med Firebase CLI:
   ```bash
   npx firebase-tools login
   ```
3. Bygg statisk eksport (`out/`) og publiser til Firebase Hosting:
   ```bash
   npm run deploy:hosting
   ```
   *(Kjører `npm run build` som genererer `out/`, og deretter `npx firebase-tools deploy --only hosting`.)*

---

## Hva `firebase.json` konfigurerer

- **`"public": "out"`** — publiserer Next.js sin statiske eksport (`output: "export"` i `next.config.ts`).
- **`Cross-Origin-Opener-Policy: same-origin-allow-popups`** — påkrevd header for at `signInWithPopup` med Google Auth skal fungere problemfritt på Firebase Hosting.
- **`Cache-Control: public, max-age=31536000, immutable`** på `/_next/static/**` — rask mellomlagring av statiske ressurser.
