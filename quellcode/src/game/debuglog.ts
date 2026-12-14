// ─────────────────────────────────────────────────────────────────────────────
// Stufe 28.2 (v2.8.2): Debug-Log für Ronnys FPS-Diagnose.
//
// - Jede Zeile: Zeitstempel + Kategorie, z. B. [2026-12-15T00:20:01.123Z] [FPS] …
// - Läuft das Spiel in der PC-App (Origin 127.0.0.1/localhost), werden die
//   Zeilen gebündelt an den lokalen Launcher geschickt: POST /__auralis/log
//   (text/plain, alle 5 s oder ab 50 Zeilen). Antwortet der Launcher nicht
//   (alter Launcher ohne Endpoint), wird nach 3 Fehlversuchen aufgehört –
//   das Log bleibt dann nur im Speicher für den Download-Button.
// - Im normalen Browser wird NICHTS gesendet. Dort gibt es in der
//   F9-Diagnose einen Download-Button (auralis-debug.log).
// - Keine Passwörter, keine Spielerdaten: geloggt werden nur Technik-Werte
//   (GPU, FPS, Draw Calls, Position/Biom, Fehlermeldungen ohne Query-Strings).
// - Fehler im Loggen dürfen das Spiel nie crashen: alles in try/catch.
// ─────────────────────────────────────────────────────────────────────────────

const MAX_LINES = 2000;
const FLUSH_MS = 5000;
const FLUSH_LINES = 50;
const MAX_SEND_FAILURES = 3;

const lines: string[] = [];
let pending: string[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let sendFailures = 0;
let sendingDisabled = false;
let installed = false;

function isLocalLauncher(): boolean {
  try {
    const h = window.location.hostname;
    return h === "127.0.0.1" || h === "localhost" || h === "[::1]" || h === "::1";
  } catch {
    return false;
  }
}

/** Query-Strings/Anker aus Texten entfernen (könnten Tokens enthalten). */
function sanitize(text: string): string {
  return text
    .replace(/https?:\/\/[^\s"')]+/g, (url) => url.split(/[?#]/)[0] ?? url)
    .replace(/\s+/g, " ")
    .slice(0, 600);
}

async function flush(): Promise<void> {
  flushTimer = null;
  if (pending.length === 0 || sendingDisabled || !isLocalLauncher()) {
    pending = [];
    return;
  }
  const batch = pending;
  pending = [];
  try {
    const res = await fetch("/__auralis/log", {
      method: "POST",
      headers: { "Content-Type": "text/plain; charset=utf-8" },
      body: batch.join("\n") + "\n",
      keepalive: true,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    sendFailures = 0;
  } catch {
    // Alter Launcher ohne Log-Endpoint oder App gerade zu: nicht nerven,
    // nach wenigen Versuchen nur noch lokal puffern (Download-Button).
    sendFailures++;
    if (sendFailures >= MAX_SEND_FAILURES) sendingDisabled = true;
  }
}

function scheduleFlush(): void {
  if (flushTimer !== null || sendingDisabled || !isLocalLauncher()) return;
  flushTimer = setTimeout(() => void flush(), FLUSH_MS);
}

/** Eine Debug-Zeile schreiben. Wirft nie. */
export function debugLog(category: string, message: string): void {
  try {
    const line = `[${new Date().toISOString()}] [${category}] ${sanitize(message)}`;
    lines.push(line);
    if (lines.length > MAX_LINES) lines.splice(0, lines.length - MAX_LINES);
    if (isLocalLauncher() && !sendingDisabled) {
      pending.push(line);
      if (pending.length >= FLUSH_LINES) void flush();
      else scheduleFlush();
    }
  } catch {
    /* Loggen darf nie crashen */
  }
}

/** JS-Fehler + unbehandelte Promise-Fehler + console.error mitschreiben. */
export function installDebugLog(): void {
  if (installed) return;
  installed = true;
  try {
    window.addEventListener("error", (ev) => {
      const where = ev.filename ? ` (${ev.filename.split("/").pop()}:${ev.lineno})` : "";
      debugLog("FEHLER", `${ev.message || "Unbekannter JS-Fehler"}${where}`);
    });
    window.addEventListener("unhandledrejection", (ev) => {
      const reason = ev.reason instanceof Error ? ev.reason.message : String(ev.reason ?? "unbekannt");
      debugLog("FEHLER", `Unbehandelte Promise-Ablehnung: ${reason}`);
    });
    // Cloud-Overlay (tools/cloud-overlay.js) meldet Fehler über console.error –
    // mitschreiben, Originalausgabe bleibt unverändert.
    const origError = console.error.bind(console);
    let inLog = false;
    console.error = (...args: unknown[]) => {
      origError(...args);
      if (inLog) return;
      try {
        inLog = true;
        const text = args
          .map((a) => (a instanceof Error ? a.message : typeof a === "string" ? a : ""))
          .filter(Boolean)
          .join(" ");
        if (text) debugLog(/cloud|firestore|firebase/i.test(text) ? "CLOUD" : "FEHLER", text);
      } catch {
        /* nie crashen */
      } finally {
        inLog = false;
      }
    };
    // Hook fürs Cloud-Overlay / spätere Erweiterungen.
    (window as unknown as { __auralisDebugLog?: { log: typeof debugLog } }).__auralisDebugLog = {
      log: debugLog,
    };
    window.addEventListener("beforeunload", () => {
      // Letzte Zeilen noch an den Launcher (keepalive), sonst verwerfen.
      if (pending.length > 0 && isLocalLauncher() && !sendingDisabled) void flush();
    });
    debugLog(
      "START",
      `Debug-Log aktiv, Ziel: ${isLocalLauncher() ? "lokaler Launcher (POST /__auralis/log)" : "nur Download-Button (Browser, kein Senden)"}`,
    );
  } catch {
    /* nie crashen */
  }
}

/** Ob Zeilen an den lokalen Launcher gehen (für die F9-Anzeige). */
export function debugLogTarget(): string {
  if (!isLocalLauncher()) return "Browser: kein Senden, nur Download";
  return sendingDisabled
    ? "Launcher ohne Log-Endpoint (alter Launcher?) – nur Download"
    : "PC-App: sendet an lokalen Launcher";
}

/** Gesamtes Log als Datei herunterladen (auralis-debug.log). */
export function downloadDebugLog(): void {
  try {
    const blob = new Blob([lines.join("\n") + "\n"], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "auralis-debug.log";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch {
    /* nie crashen */
  }
}

export function debugLogLineCount(): number {
  return lines.length;
}
