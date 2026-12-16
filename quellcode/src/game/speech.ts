// ─────────────────────────────────────────────────────────────────────────────
// Stufe 44: Deutsche Sprachausgabe im Spiel (Ronnys Anweisung
// 2026-12-15, Merge Rainers Stufe + Voice) – vorproduzierte MP3-Stimmen je Questgeber/NPC, KEINE
// Browser-TTS (speechSynthesis) für NPC-/Quest-Sprache.
//
// Architektur (Editor-Trennung): Die Audio-Daten + Runtime
// (window.__auralisVoice) werden NUR in die Spiel-Datei index.html
// eingebettet (tools/voice-overlay.mjs beim Veröffentlichen), niemals in
// editor.html. Diese Brücke hier ist ohne Runtime ein No-Op, und im
// Editor (Marker __AURALIS_EDITOR_APP) spricht grundsätzlich nichts.
// Einstellungen: Sprachausgabe An/Aus + Sprach-Lautstärke (Hilfe →
// Einstellungen), Stumm (muted) stoppt ebenfalls.
//
// Stufe 48 Punkt 9 (Rainer): Ohne vertonte Runtime (Muse-Spiel) war
// die Sprachausgabe stumm und „Stimme testen“ gab keinen Ton. Jetzt
// spricht als Fallback die beste deutsche Browser-Stimme (automatisch
// gewählt, in den Einstellungen änderbar) – Dialoge, Begrüßungen,
// Quests und der Test sind hörbar. Vertonte Stimmen haben Vorrang.
// ─────────────────────────────────────────────────────────────────────────────

import type { GameSettings } from "./state";

export interface AuralisVoiceRuntime {
  setSettings(s: { voiceEnabled?: boolean; voiceVolume?: number; muted?: boolean }): void;
  playDialog(name: string, rawText: string): void;
  playGreeting(name: string, text: string, distance?: number): void;
  playQuest(giver: string, title: string, desc: string, dialogue?: string[]): void;
  playStoryDialogue(lines: string[] | undefined, force?: boolean): void;
  playThanks(giver: string, force?: boolean): void;
  replayOrStop(force?: boolean): void;
  stop(): void;
  isPlaying(): boolean;
}

declare global {
  interface Window {
    __auralisVoice?: AuralisVoiceRuntime;
    __AURALIS_EDITOR_APP?: boolean;
  }
}

/** Runtime nur im Spiel – im Editor gibt es kein Audio. */
export function voiceRuntime(): AuralisVoiceRuntime | undefined {
  if (typeof window === "undefined") return undefined;
  if (window.__AURALIS_EDITOR_APP) return undefined;
  return window.__auralisVoice;
}

/** Sprachausgabe verfügbar? (vertonte Runtime ODER deutsche Browser-Stimme) */
export function speechSupported(): boolean {
  return !!voiceRuntime() || (typeof window !== "undefined" && "speechSynthesis" in window);
}

/** Letzte Einstellungen (für Aufrufer ohne Settings-Parameter). */
let lastSettings: GameSettings | null = null;

/**
 * Deutsche Stimmen, beste zuerst: de-DE vor de-AT/CH, natürliche/
 * neuronale Stimmen (Natural/Neural/Online/Google/Microsoft) vor
 * einfachen, lokale vor entfernten.
 */
export function germanVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  const score = (v: SpeechSynthesisVoice) => {
    const name = v.name.toLowerCase();
    let s = 0;
    if (v.lang.toLowerCase() === "de-de") s += 40;
    else if (v.lang.toLowerCase().startsWith("de")) s += 25;
    if (/natural|neural|online/.test(name)) s += 30;
    if (/google/.test(name)) s += 18;
    if (/microsoft/.test(name)) s += 14;
    if (/katja|anna|petra|yannick|conrad|amala|seraphina|florian/.test(name)) s += 10;
    if (v.localService) s += 6;
    if (v.default) s += 4;
    return s;
  };
  return window.speechSynthesis.getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith("de"))
    .sort((a, b) => score(b) - score(a));
}

/** Gewählte Stimme oder automatisch die beste deutsche. */
export function pickGermanVoice(settings?: GameSettings | null): SpeechSynthesisVoice | null {
  const voices = germanVoices();
  const wanted = settings?.voiceName ?? lastSettings?.voiceName ?? "";
  return voices.find((v) => v.name === wanted) ?? voices[0] ?? null;
}

/** Tonhöhe je Sprecher leicht variieren, damit NPCs unterscheidbar sind. */
function pitchFor(speaker: string): number {
  let h = 0;
  for (const c of speaker) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return 0.86 + (h % 30) / 100; // 0.86–1.15
}

/** Deutsche Browser-Stimme sprechen (Fallback ohne vertonte Runtime). */
function speakTts(
  speaker: string,
  rawText: string,
  opts: { force?: boolean; volumeScale?: number; settings?: GameSettings } = {},
): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  if (window.__AURALIS_EDITOR_APP) return false; // Editor bleibt audiofrei
  const settings = opts.settings ?? lastSettings;
  if (!opts.force && settings && (!settings.voiceEnabled || settings.muted)) return false;
  const text = cleanForSpeech(
    rawText.replaceAll("{name}", speaker).replaceAll("{player}", "Reisender"),
  );
  if (!text) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  const voice = pickGermanVoice(settings);
  if (voice) utter.voice = voice;
  utter.lang = voice?.lang ?? "de-DE";
  utter.rate = settings?.voiceRate ?? 1;
  utter.pitch = pitchFor(speaker);
  utter.volume = Math.max(0, Math.min(1, (settings?.voiceVolume ?? 0.9) * (opts.volumeScale ?? 1)));
  synth.speak(utter);
  // Chrome pausiert lange Ausgaben gern – kurz anstupsen.
  window.setTimeout(() => { if (synth.speaking && synth.paused) synth.resume(); }, 250);
  return true;
}

/** „Stimme testen“: immer hörbar, auch bei Aus/Stumm, mit gewählter Stimme. */
export function speakVoiceTest(settings: GameSettings): boolean {
  lastSettings = settings;
  const v = voiceRuntime();
  if (v) {
    // GitHub-Live: vertonte Stimme testen – immer hörbar, auch bei
    // Aus/Stumm/Lautstärke 0 (vorher sprach der Test ins Leere, weil
    // speakGerman ein No-Op war und replayOrStop ohne Dialog stumm blieb).
    v.setSettings({ voiceEnabled: true, voiceVolume: Math.max(0.9, settings.voiceVolume), muted: false });
    v.playThanks("Hauptmannin Mara", true);
    return true;
  }
  const voice = pickGermanVoice(settings);
  return speakTts(
    "Hauptmannin Mara",
    `Hallo Rainer, ich bin Hauptmannin Mara. Die deutsche Sprachausgabe funktioniert${voice ? ` mit der Stimme ${voice.name}` : ""}. Willkommen in Grauwacht!`,
    { force: true, settings },
  );
}

/** Text fürs Vorlesen säubern (Symbole/Emojis raus, Pausen natürlich). */
export function cleanForSpeech(text: string): string {
  return text
    .replace(/[„“”«»]/g, "")
    .replace(/[…]/g, ". ")
    .replace(/[◆⚔🌀🏴‍☠️☠️🦑🌋🍷🏰⚡🐴🐾📖🗺️✦✓]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Einstellungen an die Voice-Runtime weiterreichen (An/Aus, Lautstärke, Stumm). */
export function applyVoiceSettings(settings: GameSettings): void {
  lastSettings = settings;
  voiceRuntime()?.setSettings({
    voiceEnabled: settings.voiceEnabled,
    voiceVolume: settings.voiceVolume,
    muted: settings.muted,
  });
}

/**
 * Dialogzeile mit der Stimme des NPC sprechen. rawText ist der rohe
 * Dialogtext (mit {player}/{name}), wie er vertont wurde.
 * force=true für den „Vorlesen“-Button (spricht auch bei „Aus“ einmal,
 * zweiter Klick stoppt).
 */
export function speakDialog(
  npcName: string,
  rawText: string,
  settings: GameSettings,
  opts: { force?: boolean } = {},
): boolean {
  applyVoiceSettings(settings);
  const v = voiceRuntime();
  if (v) {
    if (opts.force) v.replayOrStop(true);
    else v.playDialog(npcName, rawText);
    return true;
  }
  // Stufe 48: deutsche Browser-Stimme als Fallback (Vorlesen = force).
  return speakTts(npcName, rawText, { force: opts.force, settings });
}

/**
 * Kompatibilität für alte Aufrufer ohne Sprecher: Ohne NPC-Namen gibt es
 * keine passende vertonte Zeile – Browser-Stimme nur ohne Runtime.
 */
export function speakGerman(
  text: string,
  settings: GameSettings,
  opts: { force?: boolean } = {},
): boolean {
  // Nur ohne vertonte Runtime (z. B. Muse-Spiel): beste deutsche
  // Browser-Stimme. Mit Runtime sprechen die vertonten NPC-Stimmen.
  if (voiceRuntime()) return false;
  return speakTts("Erzähler", text, { force: opts.force, settings });
}

/** Begrüßung in der Welt (Sprechblase), leiser mit Entfernung, nie über Dialog. */
export function speakGreeting(npcName: string, text: string, distance: number): void {
  const v = voiceRuntime();
  if (v) { v.playGreeting(npcName, text, distance); return; }
  speakTts(npcName, text, { volumeScale: Math.max(0.25, 1 - distance / 14) });
}

/** Questtext (Titel + Beschreibung, ggf. Story-Dialog) mit Geber-Stimme. */
export function speakQuest(
  giver: string,
  title: string,
  desc: string,
  dialogue?: string[],
): void {
  const v = voiceRuntime();
  if (v) { v.playQuest(giver, title, desc, dialogue); return; }
  const lines = dialogue?.length ? dialogue.join(" ") : `Quest: ${title}. ${desc}`;
  speakTts(giver, lines);
}

/** Story-Dialogzeilen mit den jeweiligen Sprecher-Stimmen. */
export function speakStoryDialogue(lines: string[] | undefined, force = false): void {
  const v = voiceRuntime();
  if (v) { v.playStoryDialogue(lines, force); return; }
  if (!lines?.length) return;
  // Sprecher-Präfix („Mara: …“) für die Tonhöhe nutzen, nicht vorlesen.
  const first = lines[0] ?? "";
  const speaker = first.includes(":") ? first.slice(0, first.indexOf(":")) : "Erzähler";
  speakTts(speaker, lines.map((l) => l.replace(/^[^:]{1,30}:\s*/, "")).join(" "), { force });
}

/** Dankeszeile des Questgebers nach Abgabe (oder Stimme testen mit force). */
export function speakThanks(giver: string, force = false): void {
  const v = voiceRuntime();
  if (v) { v.playThanks(giver, force); return; }
  speakTts(giver, force
    ? `Hallo, ich bin ${giver}. Die deutsche Sprachausgabe funktioniert. Willkommen in Grauwacht!`
    : "Gut gemacht! Die Belohnung gehört dir. Komm bald wieder.", { force });
}

/** Sprachausgabe sofort stoppen (Dialog zu, Aus/Stumm, Panel auf …). */
export function stopSpeaking(): void {
  voiceRuntime()?.stop();
  // Sicherheitsnetz: falls doch je Browser-TTS lief, ebenfalls stoppen.
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function isSpeaking(): boolean {
  return voiceRuntime()?.isPlaying() ?? false;
}
