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

/** Vertonte Stimmen verfügbar? (nur Spiel-Datei mit Audio-Overlay) */
export function speechSupported(): boolean {
  return !!voiceRuntime();
}

/** Keine Browser-Stimmen mehr – jeder NPC hat seine eigene vertonte Stimme. */
export function germanVoices(): SpeechSynthesisVoice[] {
  return [];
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
  const v = voiceRuntime();
  if (!v) return false;
  applyVoiceSettings(settings);
  if (opts.force) v.replayOrStop(true);
  else v.playDialog(npcName, rawText);
  return true;
}

/**
 * Kompatibilität für alte Aufrufer ohne Sprecher: Ohne NPC-Namen gibt es
 * keine passende vertonte Zeile – bewusst kein Browser-TTS-Ersatz.
 */
export function speakGerman(
  text: string,
  settings: GameSettings,
  opts: { force?: boolean } = {},
): boolean {
  void text; void settings; void opts;
  return false;
}

/** Begrüßung in der Welt (Sprechblase), leiser mit Entfernung, nie über Dialog. */
export function speakGreeting(npcName: string, text: string, distance: number): void {
  voiceRuntime()?.playGreeting(npcName, text, distance);
}

/** Questtext (Titel + Beschreibung, ggf. Story-Dialog) mit Geber-Stimme. */
export function speakQuest(
  giver: string,
  title: string,
  desc: string,
  dialogue?: string[],
): void {
  voiceRuntime()?.playQuest(giver, title, desc, dialogue);
}

/** Story-Dialogzeilen mit den jeweiligen Sprecher-Stimmen. */
export function speakStoryDialogue(lines: string[] | undefined, force = false): void {
  voiceRuntime()?.playStoryDialogue(lines, force);
}

/** Dankeszeile des Questgebers nach Abgabe (oder Stimme testen mit force). */
export function speakThanks(giver: string, force = false): void {
  voiceRuntime()?.playThanks(giver, force);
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
