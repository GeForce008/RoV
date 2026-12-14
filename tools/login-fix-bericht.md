# Auralis Login-Bug – Ursache und Fix (2026-12-14)

## Root Cause (einfach gesagt)
Kein Lesezugriff-Problem und kein Firebase-Fehler. Registrieren und Einloggen
laufen aneinander vorbei:

- **Registrieren** (Spiel, Funktion `Wz` im Bundle) legt das Konto nur lokal
  im Browser-Speicher an (`auralis-accounts-v1`, Passwort als gesalzener
  PBKDF2-Hash). Unser Cloud-Overlay synct es danach nach Firestore
  `accounts/{benutzername-klein}` – deshalb sieht Ronny die Daten in Firebase.
  Zusätzlich spiegelt Stufe 18 die Registrierung in Firebase Authentication
  (`dT`: signIn/signUp per E-Mail + `users/{uid}`-Dokument).
- **Einloggen** (Spiel, Funktion `F3`, auf GitHub Pages/Launcher der aktive
  Weg, weil der „Auralis-Server“ dort nicht erreichbar ist) sucht den Account
  **ausschließlich lokal** (`qu()` über `auralis-accounts-v1`) und meldet
  sonst „Account nicht gefunden – … ist nicht registriert“. Die Cloud wird
  beim Login nie gefragt.
- Auf einem anderen Gerät, anderem Browser oder im PC-Launcher
  (Origin `127.0.0.1` statt `geforce008.github.io`) existiert das Konto lokal
  nicht → Login scheitert, obwohl alles in Firebase liegt. Groß-/Klein-
  schreibung war nicht die Ursache (wird überall normalisiert).

## Fix (nur `cloud-overlay.js`, bleibt bei neuen Stufen erhalten)
1. **Login-Fallback:** Klick auf „Einloggen & Server wählen“ (und Enter im
   Login-Feld) wird abgefangen. Existiert der eingegebene Nutzer lokal nicht,
   wird nur dieses Konto + nur seine Charaktere aus `accounts/{name}`
   importiert (Toast „Konto wird aus der Cloud geladen …“), danach läuft der
   normale Spiel-Login weiter. Die Passwortprüfung (Hash) macht weiterhin
   das Spiel selbst – falsches Passwort scheitert wie bisher, kein Bypass,
   kein Passwort wird geloggt/gespeichert.
2. **E-Mail-Login:** Der Sync schreibt das Konto-Dokument zusätzlich unter
   `accounts/{email-klein}` (Benutzernamen enthalten nie `@`, keine
   Kollision; gleiche Collection → keine neuen Firestore-Regeln nötig).
   Alt-Konten bekommen das E-Mail-Dokument beim nächsten Sync bzw. nach
   einem Import per Benutzername automatisch nachgezogen. Bis dahin:
   mit Benutzernamen einloggen geht immer.
3. Unbekannter Nutzer: Toast + normale Spiel-Fehlermeldung, lokale Daten
   unverändert. Andere lokale Konten/Charaktere bleiben unberührt,
   Fremdschutz (andere Konto-id überschreibt nie) gilt auch fürs
   E-Mail-Dokument.

## Tests (`test-cloud.mjs`, alle grün, `node --check` ok)
- Bestehende Tests unverändert grün (getrennter Sync, Fremdschutz, Import,
  cloudSaves, Entprellung/60-s-Drosselung des Performance-Agenten erhalten;
  Sync-Runde jetzt 2 Konten × Benutzername+E-Mail-Dokument).
- Neu: Nutzer nur in Cloud → Auto-Import per Benutzername (Kleinschreibung
  egal) und per E-Mail (Großschreibung egal); nur eigene Charaktere,
  fremdes Konto bleibt; richtiges Passwort besteht den Spiel-Hash-Check
  (echter PBKDF2-Hash im Test), falsches scheitert; Passwort nie im
  Klartext in der Cloud; unbekannter Nutzer = not-found ohne lokale Änderung.
- Neu DOM-Test: Login-Klick wird abgefangen, Konto importiert, Login läuft
  genau einmal weiter; falsches Passwort → „Falsches Passwort“, richtiges → OK.

## Muss Ronny in Firebase etwas ändern?
Nein. Firestore + Regeln laufen bereits (Registrierung landet in der Cloud;
`accounts` get ist erlaubt, list bleibt verboten und wird nicht gebraucht).
Authentication E-Mail/Passwort ist für diesen Fix nicht nötig (nur für den
eingebauten Firebase-Spiegel von Stufe 18).

## Nicht angefasst / nicht veröffentlicht
`publish/index.html` und `bundle-patched.js` (Performance-Agent) unberührt.
Der Fix muss beim Veröffentlichen in die index.html übernommen werden
(Overlay neu anhängen), zusammen mit Performance-Fixes und Download-Button.
