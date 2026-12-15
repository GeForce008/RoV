// Stufe 37: Detailliertes Debug-Log + Ladezeiten-Profil (Ronny).
// Jeder Schritt wird aufgeschrieben: Laden mit Dauer je Phase, Klicks,
// Tasten (nie Passwörter/Eingabefelder), Interaktionen, Kampf/Loot,
// Position/Zone, FPS-Spikes, Fehler mit Stack, Speicher.
// - PC-App (127.0.0.1): gebündelt an Launcher POST /__auralis/log,
//   Wichtiges sofort, Retry mit Backoff, sendBeacon beim Schließen.
// - Browser: Detailliert-Modus bei ?debug=1, sonst nur Wichtiges;
//   Download/Kopieren über F9. Im Launcher immer detailliert AN.
// - Ringpuffer + Bündelung, damit Loggen keine FPS kostet.
const MAX_LINES = 12000;
const MAX_PENDING = 4000;
const FLUSH_MS = 3000;
const FLUSH_LINES = 80;
const RETRY_DELAYS_MS = [2000, 5000, 10000, 20000, 30000];
const IMMEDIATE = new Set(["START", "GPU", "FEHLER", "WEBGL", "CLOUD", "LADEN"]);
const DETAIL_CATS = new Set(["KLICK", "TASTE", "INTERAKTION", "KAMPF", "LOOT", "QUEST", "UI", "POSITION", "NETZ", "EDITOR", "PERF", "FPS", "LANGER-FRAME"]);
const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
const lines: string[] = [];
let pending: string[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let sendFailures = 0;
let sending = false;
let installed = false;
let detailedOverride: boolean | null = null;
export const loadPhases: { name: string; ms: number }[] = [];

function isLocalLauncher(): boolean {
  try { const h = window.location.hostname; return h === "127.0.0.1" || h === "localhost" || h === "[::1]" || h === "::1"; } catch { return false; }
}
export function debugDetailed(): boolean {
  if (detailedOverride !== null) return detailedOverride;
  try {
    if (isLocalLauncher()) return true;
    const q = new URLSearchParams(window.location.search);
    if (q.get("debug") === "1") return true;
    return window.localStorage.getItem("auralis-debug-detail") === "1";
  } catch { return false; }
}
export function setDebugDetailed(on: boolean): void {
  detailedOverride = on;
  try { window.localStorage.setItem("auralis-debug-detail", on ? "1" : "0"); } catch { /* egal */ }
  debugLog("START", `Detail-Log ${on ? "AN" : "AUS"} (F9-Schalter)`);
}
function sanitize(text: string): string {
  return text
    .replace(/https?:\/\/[^\s"')]+/g, (u) => u.split(/[?#]/)[0] ?? u)
    .replace(/(token|passwort|password|pin)[=:]\s*\S+/gi, "$1=***")
    .replace(/\s+/g, " ").slice(0, 1200);
}
export function memInfo(): string {
  try {
    const m = (performance as unknown as { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } }).memory;
    return m ? ` heap=${Math.round(m.usedJSHeapSize / 1048576)}/${Math.round(m.jsHeapSizeLimit / 1048576)}MB` : "";
  } catch { return ""; }
}
function scheduleFlush(delayMs: number = FLUSH_MS): void {
  if (flushTimer !== null || !isLocalLauncher()) return;
  flushTimer = setTimeout(() => { flushTimer = null; void flush(); }, delayMs);
}
async function flush(): Promise<void> {
  if (sending || pending.length === 0 || !isLocalLauncher()) return;
  sending = true;
  const batch = pending; pending = [];
  try {
    const res = await fetch("/__auralis/log", { method: "POST", headers: { "Content-Type": "text/plain; charset=utf-8" }, body: batch.join("\n") + "\n", keepalive: true });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    sendFailures = 0;
  } catch {
    sendFailures++;
    pending = batch.concat(pending).slice(-MAX_PENDING);
    scheduleFlush(RETRY_DELAYS_MS[Math.min(sendFailures - 1, RETRY_DELAYS_MS.length - 1)] ?? 30000);
  } finally {
    sending = false;
    if (pending.length > 0 && sendFailures === 0) scheduleFlush(0);
  }
}
function flushBeacon(): void {
  try {
    if (pending.length === 0 || !isLocalLauncher()) return;
    if (navigator.sendBeacon("/__auralis/log", new Blob([pending.join("\n") + "\n"], { type: "text/plain; charset=utf-8" }))) pending = [];
  } catch { /* nie crashen */ }
}
export function debugLog(category: string, message: string): void {
  try {
    if (DETAIL_CATS.has(category) && !debugDetailed()) return;
    const rel = Math.round((typeof performance !== "undefined" ? performance.now() : Date.now()) - t0);
    const line = `[${new Date().toISOString()}] [+${rel}ms] [${category}] ${sanitize(message)}`;
    lines.push(line);
    if (lines.length > MAX_LINES) lines.splice(0, lines.length - MAX_LINES);
    if (isLocalLauncher()) {
      pending.push(line);
      if (pending.length > MAX_PENDING) pending = pending.slice(-MAX_PENDING);
      if (IMMEDIATE.has(category) || pending.length >= FLUSH_LINES) void flush(); else scheduleFlush();
    }
  } catch { /* nie crashen */ }
}
/** Ladephase messen + Fortschritt melden (Ladebalken in App). */
export function loadProgress(percent: number, label: string): void {
  try { window.dispatchEvent(new CustomEvent("auralis-load-progress", { detail: { percent: Math.round(percent), label } })); } catch { /* egal */ }
}
export async function loadPhase<T>(name: string, percent: number, fn: () => T | Promise<T>): Promise<T> {
  const start = performance.now();
  loadProgress(percent, name);
  debugLog("LADEN", `▶ ${name} … (${Math.round(percent)}%)${memInfo()}`);
  try {
    const r = await fn();
    const ms = Math.round(performance.now() - start);
    loadPhases.push({ name, ms });
    debugLog("LADEN", `✔ ${name} fertig in ${ms}ms${memInfo()}`);
    return r;
  } catch (err) {
    debugLog("FEHLER", `Ladephase ${name} fehlgeschlagen nach ${Math.round(performance.now() - start)}ms: ${err instanceof Error ? err.message + " " + (err.stack ?? "") : String(err)}`);
    throw err;
  }
}
export function loadSummary(): string {
  const total = loadPhases.reduce((a, p) => a + p.ms, 0);
  const sorted = [...loadPhases].sort((a, b) => b.ms - a.ms);
  return `Gesamt ${total}ms | ` + sorted.map((p) => `${p.name}=${p.ms}ms (${total ? Math.round((p.ms / total) * 100) : 0}%)`).join(", ");
}
function elLabel(el: Element | null): string {
  if (!el) return "?";
  const t = (el as HTMLElement).innerText?.trim().replace(/\s+/g, " ").slice(0, 60);
  return `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${t ? ` „${t}“` : ""}`;
}
export function installDebugLog(): void {
  if (installed) return; installed = true;
  try {
    window.addEventListener("error", (ev) => {
      const where = ev.filename ? ` (${ev.filename.split("/").pop()}:${ev.lineno}:${ev.colno})` : "";
      debugLog("FEHLER", `${ev.message || "Unbekannter JS-Fehler"}${where}${ev.error?.stack ? " | " + String(ev.error.stack).slice(0, 500) : ""}`);
    });
    window.addEventListener("unhandledrejection", (ev) => {
      const r = ev.reason;
      debugLog("FEHLER", `Unbehandelte Promise-Ablehnung: ${r instanceof Error ? r.message + " | " + (r.stack ?? "").slice(0, 500) : String(r ?? "unbekannt")}`);
    });
    const origError = console.error.bind(console);
    let inLog = false;
    console.error = (...args: unknown[]) => {
      origError(...args); if (inLog) return;
      try { inLog = true; const text = args.map((a) => a instanceof Error ? a.message : typeof a === "string" ? a : "").filter(Boolean).join(" ");
        if (text) debugLog(/cloud|firestore|firebase/i.test(text) ? "CLOUD" : "FEHLER", text);
      } catch { /* egal */ } finally { inLog = false; }
    };
    // Klicks: nur Element-Label, nie Eingabewerte
    document.addEventListener("pointerdown", (ev) => {
      if (!debugDetailed()) return;
      const el = (ev.target as Element)?.closest?.("button,a,[role=button],canvas,input,select") as Element | null;
      debugLog("KLICK", `${ev.button === 2 ? "Rechts" : ev.button === 1 ? "Mitte" : "Links"} auf ${elLabel(el ?? (ev.target as Element))} bei ${Math.round(ev.clientX)},${Math.round(ev.clientY)}`);
    }, true);
    // Tasten gedrosselt, nie in Eingabefeldern (Passwörter!)
    let lastKey = ""; let lastKeyAt = 0; let keyRepeat = 0;
    document.addEventListener("keydown", (ev) => {
      if (!debugDetailed()) return;
      const t = ev.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      const now = performance.now();
      if (ev.key === lastKey && now - lastKeyAt < 800) { keyRepeat++; return; }
      if (keyRepeat > 0) debugLog("TASTE", `${lastKey} ×${keyRepeat + 1} (gehalten/wiederholt)`);
      keyRepeat = 0; lastKey = ev.key; lastKeyAt = now;
      debugLog("TASTE", `${ev.ctrlKey ? "Strg+" : ""}${ev.shiftKey ? "Shift+" : ""}${ev.altKey ? "Alt+" : ""}${ev.key}`);
    }, true);
    document.addEventListener("visibilitychange", () => { debugLog("UI", `Sichtbarkeit: ${document.visibilityState}`); if (document.visibilityState === "hidden") flushBeacon(); });
    window.addEventListener("pagehide", flushBeacon);
    window.addEventListener("beforeunload", flushBeacon);
    window.addEventListener("resize", () => debugLog("UI", `Fenster ${window.innerWidth}×${window.innerHeight}, DPR=${window.devicePixelRatio}`));
    (window as unknown as { __auralisDebugLog?: unknown }).__auralisDebugLog = { log: debugLog, detailed: debugDetailed };
    debugLog("START", `Detail-Debug-Log aktiv (Stufe 37), Modus=${debugDetailed() ? "DETAILLIERT" : "normal (?debug=1 oder F9)"}, Ziel=${isLocalLauncher() ? "Launcher auralis-debug.log" : "Browser Download/Kopieren"}, Bildschirm=${window.innerWidth}×${window.innerHeight} DPR=${window.devicePixelRatio} UA=${navigator.userAgent.slice(0, 110)}${memInfo()}`);
  } catch { /* nie crashen */ }
}
export function debugLogTarget(): string {
  if (!isLocalLauncher()) return `Browser: ${debugDetailed() ? "detailliert" : "normal"}, Download/Kopieren`;
  return sendFailures > 0 ? `PC-App: Launcher antwortet nicht, Retry (${sendFailures} Fehler, ${pending.length} warten)` : "PC-App: detailliert an Launcher";
}
export function downloadDebugLog(): void {
  try {
    const blob = new Blob([lines.join("\n") + "\n"], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "auralis-debug.log"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    debugLog("UI", `Log heruntergeladen (${lines.length} Zeilen)`);
  } catch { /* nie crashen */ }
}
export async function copyDebugLog(): Promise<boolean> {
  try { await navigator.clipboard.writeText(lines.join("\n")); debugLog("UI", `Log kopiert (${lines.length} Zeilen)`); return true; } catch { return false; }
}
export function debugLogLineCount(): number { return lines.length; }
