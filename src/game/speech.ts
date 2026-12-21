// ─────────────────────────────────────────────────────────────────────────────
// Deutsche Sprachausgabe im Spiel – NUR vertonte Zeilen (499, Stufe 43).
// Regel (Ronny): niemals Geräte-/Browser-TTS für NPC-/Quest-Sprache.
// QC70: Der TTS-Fallback (Stufe 48/63) ist entfernt. Ohne vertonte
// Runtime bleibt es still; neue NPCs/Quests ohne vertonte Zeile sind
// stumm, bis sie vertont werden – kein Roboter-Vorlesen mehr.
// Audio-Daten + Runtime (window.__auralisVoice) nur in der Spiel-Datei,
// niemals im Editor (Marker __AURALIS_EDITOR_APP -> No-Op).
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
  _test?: { has(speaker: string, raw: string): boolean; audioCount: number };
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

/** Sprachausgabe verfügbar? Nur mit vertonter Runtime. */
export function speechSupported(): boolean {
  return !!voiceRuntime();
}

/** Kompatibilität: keine Geräte-Stimmen mehr (QC70). */
export function germanVoices(): SpeechSynthesisVoice[] { return []; }
export function pickGermanVoice(_settings?: GameSettings | null): SpeechSynthesisVoice | null { return null; }
export interface VoiceProfile { voice: SpeechSynthesisVoice | null; pitch: number; rate: number; kind: string }
export function voiceProfileFor(_speaker: string, _settings?: GameSettings | null): VoiceProfile {
  return { voice: null, pitch: 1, rate: 1, kind: "vertonte" };
}

/** Text fürs Vorlesen säubern (Symbole/Emojis raus). */
export function cleanForSpeech(text: string): string {
  return text
    .replace(/[„“”«»]/g, "")
    .replace(/[…]/g, ". ")
    .replace(/Quest (verfügbar|läuft|erfüllt):/g, "Quest:")
    .replace(/\(\d+\/\d+\)/g, "")
    .replace(/Belohnung:[^\n]*/g, "")
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}◆⚔🌀✦✓❗❓⚠️·]/gu, " ")
    .replace(/\s+/g, " ")
    .replace(/\s+([.!?,;:])/g, "$1")
    .trim();
}

function hasVoicedLine(speaker: string, rawText: string): boolean {
  const v = voiceRuntime();
  if (!v?._test?.has) return false;
  try { return v._test.has(speaker, rawText); } catch { return false; }
}

export function applyVoiceSettings(settings: GameSettings): void {
  voiceRuntime()?.setSettings({
    voiceEnabled: settings.voiceEnabled,
    voiceVolume: settings.voiceVolume,
    muted: settings.muted,
  });
}

/** „Stimme testen“: vertonte Zeile, immer hörbar. Ohne Runtime: false. */
export function speakVoiceTest(settings: GameSettings): boolean {
  const v = voiceRuntime();
  if (!v) return false;
  v.setSettings({ voiceEnabled: true, voiceVolume: Math.max(0.9, settings.voiceVolume), muted: false });
  v.playThanks("Hauptmannin Mara", true);
  return true;
}

export function speakDialog(
  npcName: string,
  rawText: string,
  settings: GameSettings,
  opts: { force?: boolean } = {},
): boolean {
  applyVoiceSettings(settings);
  const v = voiceRuntime();
  if (v && hasVoicedLine(npcName, rawText)) {
    if (opts.force) v.replayOrStop(true);
    else v.playDialog(npcName, rawText);
    return true;
  }
  v?.stop();
  return false; // keine vertonte Zeile -> still (kein Geräte-TTS)
}

/** Kompatibilität alte Aufrufer: ohne Sprecher keine vertonte Zeile. */
export function speakGerman(
  _text: string,
  _settings: GameSettings,
  _opts: { force?: boolean } = {},
): boolean {
  return false;
}

export function speakGreeting(npcName: string, text: string, distance: number): void {
  voiceRuntime()?.playGreeting(npcName, text, distance);
}

export function speakQuest(
  giver: string,
  title: string,
  desc: string,
  dialogue?: string[],
  opts: { force?: boolean; settings?: GameSettings; extraText?: string } = {},
): boolean {
  if (opts.settings) applyVoiceSettings(opts.settings);
  const v = voiceRuntime();
  if (v && hasVoicedLine(giver, `${title}. ${desc}`)) {
    v.playQuest(giver, title, desc, dialogue);
    return true;
  }
  v?.stop();
  return false;
}

export function speakStoryDialogue(lines: string[] | undefined, force = false): void {
  voiceRuntime()?.playStoryDialogue(lines, force);
}

export function speakThanks(giver: string, force = false): void {
  voiceRuntime()?.playThanks(giver, force);
}

export function stopSpeaking(): void {
  voiceRuntime()?.stop();
}

export function isSpeaking(): boolean {
  return !!voiceRuntime()?.isPlaying();
}
