// ─────────────────────────────────────────────────────────────────────────────
// Hotfix 28.3 (v2.8.3): Debug-Log-Fix nach Ronnys erstem Log.
//
// Befund: In Ronnys auralis-debug.log standen nur Launcher-Zeilen, keine
// einzige Spiel-Zeile. Der Download war 3,8 MB statt 3.948.683 Bytes –
// GitHub Pages hatte die neue index.html noch nicht ausgeliefert, es
// lief also noch v2.8.1 (ohne debuglog). Damit so etwas nie wieder
// unsichtbar bleibt:
//   - Versions-Heartbeat: START/GPU/FEHLER/WEBGL/CLOUD werden SOFORT
//     gesendet, nicht erst nach 5 s Bündelung.
//   - Fetch-Fehler schalten das Senden NICHT mehr dauerhaft ab:
//     Batch wird wieder eingereiht, Retry mit Backoff (2/5/10/20/30 s).
//   - visibilitychange (hidden) / pagehide / beforeunload: Rest per
//     navigator.sendBeacon an den Launcher (Alt+F4 verliert nichts).
// - Läuft das Spiel in der PC-App (Origin 127.0.0.1/localhost), gehen
//   die Zeilen an den lokalen Launcher: POST /__auralis/log
//   (text/plain, gebündelt alle 5 s oder ab 50 Zeilen, Wichtiges sofort).
// - Im normalen Browser wird NICHTS gesendet. Dort gibt es in der
//   F9-Diagnose einen Download-Button (auralis-debug.log).
// - Keine Passwörter, keine Spielerdaten: nur Technik-Werte
//   (Version, GPU, FPS, Draw Calls, Position/Biom, Fehler ohne Query).
// - Fehler im Loggen dürfen das Spiel nie crashen: alles in try/catch.
// ─────────────────────────────────────────────────────────────────────────────

const MAX_LINES = 2000;
const MAX_PENDING = 1000;
const FLUSH_MS = 5000;
const FLUSH_LINES = 50;
const RETRY_DELAYS_MS = [2000, 5000, 10000, 20000, 30000];
// Diese Kategorien gehen sofort raus (Heartbeat, GPU, Fehler).
const IMMEDIATE = new Set(["START", "GPU", "FEHLER", "WEBGL", "CLOUD"]);

const lines: string[] = [];
let pending: string[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let sendFailures = 0;
let sending = false;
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

function scheduleFlush(delayMs: number = FLUSH_MS): void {
  if (flushTimer !== null || !isLocalLauncher()) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    void flush();
  }, delayMs);
}

async function flush(): Promise<void> {
  if (sending || pending.length === 0 || !isLocalLauncher()) return;
  sending = true;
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
    // NICHT dauerhaft abschalten (Hotfix 28.3): Batch wieder vorne
    // einreihen und mit Backoff erneut versuchen. Deckel gegen
    // unbegrenztes Wachsen, älteste Zeilen fallen dann raus.
    sendFailures++;
    pending = batch.concat(pending).slice(-MAX_PENDING);
    const delay =
      RETRY_DELAYS_MS[Math.min(sendFailures - 1, RETRY_DELAYS_MS.length - 1)] ?? 30000;
    scheduleFlush(delay);
  } finally {
    sending = false;
    // Während des Sendens kam Neues dazu (und kein Retry-Timer läuft):
    if (pending.length > 0 && sendFailures === 0) scheduleFlush(0);
  }
}

/** Rest per sendBeacon rausschieben (Tab zu / Alt+F4 / versteckt). */
function flushBeacon(): void {
  try {
    if (pending.length === 0 || !isLocalLauncher()) return;
    const body = pending.join("\n") + "\n";
    const ok = navigator.sendBeacon(
      "/__auralis/log",
      new Blob([body], { type: "text/plain; charset=utf-8" }),
    );
    if (ok) pending = [];
    // Nicht eingereiht: pending bleibt, nächster Flush/Retry holt es.
  } catch {
    /* nie crashen */
  }
}

/** Eine Debug-Zeile schreiben. Wirft nie. */
export function debugLog(category: string, message: string): void {
  try {
    const line = `[${new Date().toISOString()}] [${category}] ${sanitize(message)}`;
    lines.push(line);
    if (lines.length > MAX_LINES) lines.splice(0, lines.length - MAX_LINES);
    if (isLocalLauncher()) {
      pending.push(line);
      if (pending.length > MAX_PENDING) pending = pending.slice(-MAX_PENDING);
      if (IMMEDIATE.has(category) || pending.length >= FLUSH_LINES) void flush();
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
    // Hotfix 28.3: beim Verstecken/Schließen Rest per sendBeacon –
    // fetch mit keepalive allein kam bei Alt+F4 nicht immer durch.
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flushBeacon();
    });
    window.addEventListener("pagehide", flushBeacon);
    window.addEventListener("beforeunload", flushBeacon);
    debugLog(
      "START",
      `Debug-Log aktiv, Ziel: ${isLocalLauncher() ? "lokaler Launcher (POST /__auralis/log, Sofort-Heartbeat + Retry)" : "nur Download-Button (Browser, kein Senden)"}`,
    );
  } catch {
    /* nie crashen */
  }
}

/** Ob Zeilen an den lokalen Launcher gehen (für die F9-Anzeige). */
export function debugLogTarget(): string {
  if (!isLocalLauncher()) return "Browser: kein Senden, nur Download";
  return sendFailures > 0
    ? `PC-App: Launcher antwortet gerade nicht, Retry läuft (${sendFailures} Fehlversuche, ${pending.length} Zeilen warten)`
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
