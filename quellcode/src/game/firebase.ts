// ─────────────────────────────────────────────────────────────────────────────
// Stufe 18: Firebase-Anbindung (Projekt auralis-de4e4, Web-App-Konfiguration
// vom Nutzer bereitgestellt – das ist die öffentliche Client-Konfiguration,
// kein Geheimnis; sie wird im Spiel nirgends angezeigt).
//
// Architektur, ehrlich:
// - Firebase Authentication + Firestore laufen als zusätzliche Backend-
//   Schicht mit: Account wird mit denselben Daten bei Firebase angelegt/
//   angemeldet, Profil, Charakter-Spielstand, Präsenz, Chat, Freunde-,
//   Gilden-, Markt- und Berufshaus-Daten werden nach Firestore gespiegelt.
// - Autoritativ bleibt der Auralis-Server (atomare Käufe, Besitz, Rechte),
//   weil Firestore dafür Regeln + Transaktionen braucht, die erst in der
//   Firebase-Console eingerichtet werden müssen.
// - Ist Firebase nicht erreichbar oder nicht aktiviert, läuft alles wie
//   bisher über Server bzw. lokal (Download-Version) weiter.
// - Echtzeit-Kampf/Besucher im Haus brauchen weiterhin den Dedicated Server.
//
// Voraussetzung in der Firebase-Console (einmalig durch den Besitzer):
// 1. Authentication → Anmeldemethode → E-Mail/Passwort aktivieren.
// 2. Firestore Database erstellen und Regeln setzen (siehe Online-Menü).
// ─────────────────────────────────────────────────────────────────────────────

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAnxeYBsGAgQcKWQS0uXPEm08vzmqMcl_Y",
  authDomain: "auralis-de4e4.firebaseapp.com",
  projectId: "auralis-de4e4",
  storageBucket: "auralis-de4e4.firebasestorage.app",
  messagingSenderId: "280352096904",
  appId: "1:280352096904:web:a073e4a7dfc425886ad53d",
} as const;

export const FIREBASE_PROJECT_ID = FIREBASE_CONFIG.projectId;

export type FirebaseStatus =
  | "unbekannt"
  | "verbunden"
  | "nicht-aktiviert"
  | "nicht-erreichbar"
  | "passwort-abweichend";

interface FirebaseSession {
  uid: string;
  email: string;
  idToken: string;
  refreshToken: string;
  expiresAt: number;
}

const SESSION_KEY = "auralis-firebase-v1";
let status: FirebaseStatus = "unbekannt";
let statusDetail = "";
const listeners = new Set<() => void>();

export function firebaseStatus(): { status: FirebaseStatus; detail: string } {
  return { status, detail: statusDetail };
}
export function onFirebaseStatusChange(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function setStatus(next: FirebaseStatus, detail = "") {
  status = next;
  statusDetail = detail;
  for (const fn of listeners) fn();
}

function readSession(): FirebaseSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as FirebaseSession) : null;
  } catch {
    return null;
  }
}
function writeSession(session: FirebaseSession | null) {
  try {
    if (session) window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else window.localStorage.removeItem(SESSION_KEY);
  } catch { /* Speicher blockiert */ }
}

async function authRequest(
  endpoint: "signUp" | "signInWithPassword",
  email: string,
  password: string,
): Promise<{ ok: true; session: FirebaseSession } | { ok: false; code: string }> {
  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:${endpoint}?key=${FIREBASE_CONFIG.apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, returnSecureToken: true }),
      },
    );
    const body = (await res.json().catch(() => ({}))) as {
      localId?: string; idToken?: string; refreshToken?: string; expiresIn?: string;
      error?: { message?: string };
    };
    if (!res.ok || !body.localId || !body.idToken || !body.refreshToken) {
      return { ok: false, code: body.error?.message ?? `HTTP ${res.status}` };
    }
    return {
      ok: true,
      session: {
        uid: body.localId,
        email,
        idToken: body.idToken,
        refreshToken: body.refreshToken,
        expiresAt: Date.now() + Number(body.expiresIn ?? 3600) * 1000,
      },
    };
  } catch {
    return { ok: false, code: "NETWORK" };
  }
}

function mapAuthError(code: string): void {
  if (code === "CONFIGURATION_NOT_FOUND" || code === "OPERATION_NOT_ALLOWED") {
    setStatus("nicht-aktiviert",
      "Firebase Authentication ist im Projekt noch nicht aktiviert (Console: Authentication → E-Mail/Passwort einschalten). Bis dahin läuft alles über den Auralis-Server.");
  } else if (code === "NETWORK") {
    setStatus("nicht-erreichbar",
      "Firebase ist gerade nicht erreichbar – Auralis läuft über den eigenen Server bzw. lokal weiter.");
  } else if (code.startsWith("INVALID_PASSWORD") || code.startsWith("INVALID_LOGIN_CREDENTIALS")) {
    setStatus("passwort-abweichend",
      "Bei Firebase existiert diese E-Mail mit einem anderen Passwort – Spiel-Login bleibt gültig, Firebase-Spiegel pausiert.");
  }
}

/**
 * Firebase-Account mit denselben Daten anlegen bzw. anmelden (Spiegel zum
 * Spiel-Account). Schlägt nie hart fehl: Der Spiel-Login bleibt maßgeblich.
 */
export async function firebaseEnsureAccount(
  emailRaw: string,
  passwordRaw: string,
  username: string,
): Promise<void> {
  const email = emailRaw.trim().toLowerCase();
  const password = passwordRaw.trim();
  if (!email.includes("@") || password.length < 6) return;
  const existing = readSession();
  if (existing && existing.email === email && existing.expiresAt > Date.now() + 60_000) {
    setStatus("verbunden", `Firebase verbunden (Projekt ${FIREBASE_PROJECT_ID}).`);
    return;
  }
  let result = await authRequest("signInWithPassword", email, password);
  if (!result.ok && (result.code.startsWith("EMAIL_NOT_FOUND") || result.code.startsWith("INVALID_LOGIN_CREDENTIALS"))) {
    // Noch kein Firebase-Account: mit denselben Daten anlegen.
    const created = await authRequest("signUp", email, password);
    if (created.ok) result = created;
    else if (created.code.startsWith("EMAIL_EXISTS")) {
      mapAuthError("INVALID_PASSWORD");
      return;
    } else {
      mapAuthError(created.code);
      return;
    }
  }
  if (!result.ok) {
    mapAuthError(result.code);
    return;
  }
  writeSession(result.session);
  setStatus("verbunden", `Firebase verbunden (Projekt ${FIREBASE_PROJECT_ID}).`);
  void firestoreSet("users", result.session.uid, {
    username,
    email,
    updatedAt: new Date().toISOString(),
    game: "Auralis",
  });
}

export function firebaseLogout(): void {
  writeSession(null);
  setStatus("unbekannt", "");
}

async function freshToken(): Promise<string | null> {
  const session = readSession();
  if (!session) return null;
  if (session.expiresAt > Date.now() + 60_000) return session.idToken;
  try {
    const res = await fetch(
      `https://securetoken.googleapis.com/v1/token?key=${FIREBASE_CONFIG.apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(session.refreshToken)}`,
      },
    );
    const body = (await res.json().catch(() => ({}))) as {
      id_token?: string; refresh_token?: string; expires_in?: string;
    };
    if (!res.ok || !body.id_token) return null;
    const next: FirebaseSession = {
      ...session,
      idToken: body.id_token,
      refreshToken: body.refresh_token ?? session.refreshToken,
      expiresAt: Date.now() + Number(body.expires_in ?? 3600) * 1000,
    };
    writeSession(next);
    return next.idToken;
  } catch {
    return null;
  }
}

type FirestoreValue =
  | { stringValue: string }
  | { integerValue: string }
  | { doubleValue: number }
  | { booleanValue: boolean }
  | { nullValue: null };

function toFirestoreFields(data: Record<string, unknown>): Record<string, FirestoreValue> {
  const fields: Record<string, FirestoreValue> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) fields[key] = { nullValue: null };
    else if (typeof value === "string") fields[key] = { stringValue: value.slice(0, 900_000) };
    else if (typeof value === "boolean") fields[key] = { booleanValue: value };
    else if (typeof value === "number" && Number.isFinite(value)) {
      fields[key] = Number.isInteger(value)
        ? { integerValue: String(value) }
        : { doubleValue: value };
    } else fields[key] = { stringValue: JSON.stringify(value).slice(0, 900_000) };
  }
  return fields;
}

/** Dokument nach Firestore spiegeln (best effort, nie spielblockierend). */
export async function firestoreSet(
  collection: string,
  docId: string,
  data: Record<string, unknown>,
): Promise<boolean> {
  const token = await freshToken();
  const session = readSession();
  if (!token || !session) return false;
  try {
    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}` +
        `/databases/(default)/documents/${collection}/${encodeURIComponent(docId)}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ fields: toFirestoreFields(data) }),
      },
    );
    if (!res.ok) {
      if (res.status === 404 || res.status === 403) {
        setStatus("nicht-aktiviert",
          "Firestore ist im Projekt noch nicht eingerichtet oder die Regeln verbieten den Zugriff (Console: Firestore Database erstellen + Regeln setzen). Bis dahin läuft alles über den Auralis-Server.");
      }
      return false;
    }
    if (status !== "verbunden") {
      setStatus("verbunden", `Firebase verbunden (Projekt ${FIREBASE_PROJECT_ID}).`);
    }
    return true;
  } catch {
    return false;
  }
}

export function firebaseUid(): string | null {
  return readSession()?.uid ?? null;
}

/** Charakter-Spielstand nach Firestore spiegeln. */
export function firebaseMirrorCharacter(
  charId: string,
  name: string,
  level: number,
  saveJson: string,
): void {
  const uid = firebaseUid();
  if (!uid) return;
  void firestoreSet("characters", `${uid}_${charId}`, {
    ownerUid: uid,
    charId,
    name,
    level,
    saveJson,
    updatedAt: new Date().toISOString(),
  });
}

/** Präsenz/Position nach Firestore spiegeln. */
export function firebaseMirrorPresence(data: {
  charName: string; level: number; zone: string; x: number; z: number;
}): void {
  const uid = firebaseUid();
  if (!uid) return;
  void firestoreSet("presence", uid, {
    ...data,
    updatedAt: new Date().toISOString(),
  });
}

/** Chat-Nachricht nach Firestore spiegeln. */
export function firebaseMirrorChat(channel: string, charName: string, text: string): void {
  const uid = firebaseUid();
  if (!uid) return;
  void firestoreSet("chat", `${uid}_${Date.now()}`, {
    ownerUid: uid,
    channel,
    charName,
    text: text.slice(0, 300),
    createdAt: new Date().toISOString(),
  });
}

// ── Stufe 46.2: Live-Welt ohne GitHub-Token ─────────────────────────────
// Editor schreibt welt-overrides als JSON in Firestore (welt/live +
// welt/chunk<N>, je <700 KB), Spiel liest öffentlich und pollt.
// Schreiben nur mit Firebase-Login (Ronny-Account); Regeln siehe
// firestore.rules im Repo (Schreiben auf Ronnys UID begrenzen!).
export const WELT_CHUNK = 650_000;
export function weltChunks(json: string): string[] {
  const out: string[] = [];
  for (let i = 0; i < json.length; i += WELT_CHUNK) out.push(json.slice(i, i + WELT_CHUNK));
  return out.length ? out : [""];
}
export function weltJoin(chunks: string[]): string { return chunks.join(""); }

const FS_BASE = `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents`;
async function fsGet(path: string): Promise<Record<string, { stringValue?: string; integerValue?: string }> | null> {
  try {
    const res = await fetch(`${FS_BASE}/${path}`, { cache: "no-store" });
    if (!res.ok) return null;
    const body = await res.json() as { fields?: Record<string, { stringValue?: string; integerValue?: string }> };
    return body.fields ?? null;
  } catch { return null; }
}
export async function fetchWeltLiveMeta(): Promise<{ erstellt: string; chunks: number } | null> {
  const f = await fsGet("welt/live");
  if (!f?.erstellt?.stringValue) return null;
  return { erstellt: f.erstellt.stringValue, chunks: Number(f.chunks?.integerValue ?? 0) };
}
export async function fetchWeltLive(): Promise<{ erstellt: string; data: unknown } | null> {
  const meta = await fetchWeltLiveMeta();
  if (!meta || meta.chunks < 1 || meta.chunks > 20) return null;
  const parts: string[] = [];
  for (let i = 0; i < meta.chunks; i++) {
    const f = await fsGet(`welt/chunk${i}`);
    if (!f?.json?.stringValue && f?.json?.stringValue !== "") return null;
    parts.push(f.json.stringValue);
  }
  try { return { erstellt: meta.erstellt, data: JSON.parse(weltJoin(parts)) }; }
  catch { return null; }
}
export async function publishWeltLive(emailRaw: string, passwordRaw: string, overrides: unknown):
  Promise<{ ok: boolean; message: string; uid?: string }> {
  const email = emailRaw.trim().toLowerCase();
  const password = passwordRaw.trim();
  // Bestehende Session nutzen, sonst mit Ronny-Account anmelden
  let session = readSession();
  if (!session || (email && session.email !== email)) {
    if (!email.includes("@") || password.length < 6)
      return { ok: false, message: "Bitte E-Mail + Passwort deines Auralis-Accounts eingeben (einmalig, Session bleibt auf diesem Gerät)." };
    const r = await authRequest("signInWithPassword", email, password);
    if (!r.ok) return { ok: false, message: `Firebase-Login fehlgeschlagen (${r.code}). E-Mail/Passwort prüfen – derselbe Account wie im Spiel.` };
    session = r.session; writeSession(session);
  }
  const json = JSON.stringify(overrides);
  const chunks = weltChunks(json);
  const erstellt = (overrides as { erstellt?: string }).erstellt ?? new Date().toISOString();
  for (let i = 0; i < chunks.length; i++) {
    if (!(await firestoreSet("welt", `chunk${i}`, { json: chunks[i], erstellt, ownerUid: session.uid })))
      return { ok: false, message: "Firestore-Schreiben abgelehnt – Regeln in der Firebase-Console prüfen (firestore.rules: welt schreiben nur deine UID).", uid: session.uid };
  }
  if (!(await firestoreSet("welt", "live", { erstellt, chunks: chunks.length, ownerUid: session.uid })))
    return { ok: false, message: "Firestore-Meta abgelehnt – Regeln prüfen (firestore.rules).", uid: session.uid };
  return { ok: true, uid: session.uid, message: `🚀 Welt sofort live für alle Spieler (Firestore, ${chunks.length} Teil(e)). Spieler laden die Map automatisch neu. Deine UID für die Regeln: ${session.uid}` };
}
