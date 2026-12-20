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
// Stufe 63 (Rainer): Questtext wird beim Dialogstart automatisch
// vorgelesen, der Vorlesen-Button spricht immer (force). Vertonte
// Zeilen (499) haben Vorrang; neue NPCs/Quests ohne vertonte Zeile
// liest die deutsche Browser-Stimme mit eigener Stimme je NPC vor,
// damit kein Dialog stumm bleibt. Editor bleibt audiofrei.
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
  /** Prüft, ob es für Sprecher+Text eine vertonte Zeile gibt. */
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

/** Sprachausgabe verfügbar? (vertonte Runtime ODER deutsche Browser-Stimme) */
export function speechSupported(): boolean {
  return !!voiceRuntime() || (typeof window !== "undefined" && "speechSynthesis" in window);
}

/** Letzte Einstellungen (für Aufrufer ohne Settings-Parameter). */
let lastSettings: GameSettings | null = null;

// Stufe 63: Stimmen früh laden (Chrome liefert sie sonst erst spät,
// dann blieb der erste Vorlese-Versuch stumm).
if (typeof window !== "undefined" && "speechSynthesis" in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", () => {
    window.speechSynthesis.getVoices();
  });
}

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

/**
 * Stufe 63 (Rainer): NPC-Stimmen abwechslungsreicher. Jeder NPC bekommt
 * fest (per Namens-Hash) eine eigene Stimme aus den deutschen
 * Browser-Stimmen plus eigene Tonhöhe und eigenes Tempo – Frauen,
 * Männer, Kinder, Greise, Wachen und Händler klingen unterschiedlich.
 * Hat Rainer in den Einstellungen selbst eine Stimme gewählt, bleibt
 * diese Basis, Tonhöhe/Tempo variieren trotzdem je NPC.
 */
export interface VoiceProfile { voice: SpeechSynthesisVoice | null; pitch: number; rate: number; kind: string }
const FEMALE_VOICE = /katja|anna|petra|amala|seraphina|hedda|marlene|vicki|zira|female|frau/;
const MALE_VOICE = /conrad|florian|yannick|stefan|klaus|dieter|male|mann/;
export function voiceProfileFor(speaker: string, settings?: GameSettings | null): VoiceProfile {
  let h = 7;
  for (const c of speaker) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const low = speaker.toLowerCase();
  const child = /kind|junge|mädchen|lehrling/.test(low);
  const old = /greis|älteste|oma|opa|witwe/.test(low);
  const guard = /wache|hauptmann|wächter|grenzwächter/.test(low);
  const female = /in\b|meisterin|köchin|frau|mutter|schwester|tochter|königin|prinzessin|hexe|seherin|hüterin|botschafterin|wirtin|händlerin|bäuerin|schulzin/.test(low)
    || /^(alva|mira|sanna|fenja|ilse|yuna|alba|mila|nyra|rosa|tilda|lumen|stella|aya|odessa|selma|noa|vera|runa|lina|selene|pia|lene|ilka|sana|berta|olga|asta|hanna|edda|ylva|freya|lotta|frieda|greta|nia|grete|mara)$/.test(low.split(" ").at(-1) ?? "");
  const kind = child ? "Kind" : old ? "Greis" : guard ? "Wache" : female ? "Frau" : "Mann";
  const voices = germanVoices();
  const wanted = settings?.voiceName ?? lastSettings?.voiceName ?? "";
  let voice: SpeechSynthesisVoice | null = voices.find((v) => v.name === wanted) ?? null;
  if (!voice && voices.length > 0) {
    const matching = voices.filter((v) => female || child ? FEMALE_VOICE.test(v.name.toLowerCase()) : MALE_VOICE.test(v.name.toLowerCase()));
    const pool = matching.length > 0 ? matching : voices.slice(0, Math.min(4, voices.length));
    voice = pool[h % pool.length] ?? voices[0] ?? null;
  }
  const basePitch = child ? 1.32 : old ? 0.78 : guard ? 0.82 : female ? 1.08 : 0.88;
  const pitch = Math.max(0.6, Math.min(1.55, basePitch + ((h >> 4) % 17 - 8) / 100));
  const baseRate = child ? 1.06 : old ? 0.86 : guard ? 0.94 : 0.97;
  const rate = Math.max(0.65, Math.min(1.35, (settings?.voiceRate ?? lastSettings?.voiceRate ?? 1) * (baseRate + ((h >> 9) % 11 - 5) / 100)));
  return { voice, pitch, rate, kind };
}

/** Laufende TTS-Ausgabe (Token, damit Stopp/neuer Text alte Sätze abbricht). */
let ttsToken = 0;

/**
 * Deutsche Browser-Stimme sprechen (Fallback ohne vertonte Runtime).
 * Stufe 63 (Rainer): Questtext automatisch vorlesen + Vorlesen-Button
 * fixen. Lange Texte werden satzweise vorgelesen (Chrome bricht lange
 * Utterances sonst ab / bleibt stumm), nach cancel() wird kurz
 * gewartet (Chrome schluckt sonst den ersten Satz), und force=true
 * (Vorlesen-Button) spricht immer – auch wenn die Stimme in den
 * Einstellungen aus oder stumm ist.
 */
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
  const token = ++ttsToken;
  synth.cancel();
  // In Sätze teilen (max. ~180 Zeichen), damit nichts abgebrochen wird.
  const chunks: string[] = [];
  for (const sentence of text.match(/[^.!?]+[.!?]+["']?\s*|[^.!?]+$/g) ?? [text]) {
    const s = sentence.trim();
    if (!s) continue;
    if (s.length <= 190) { chunks.push(s); continue; }
    let rest = s;
    while (rest.length > 190) {
      const cut = Math.max(rest.lastIndexOf(", ", 190), rest.lastIndexOf(" ", 190));
      chunks.push(rest.slice(0, cut > 60 ? cut + 1 : 190).trim());
      rest = rest.slice(cut > 60 ? cut + 1 : 190).trim();
    }
    if (rest) chunks.push(rest);
  }
  const profile = voiceProfileFor(speaker, settings);
  const voice = profile.voice;
  let idx = 0;
  const speakNext = () => {
    if (token !== ttsToken || idx >= chunks.length) return;
    const utter = new SpeechSynthesisUtterance(chunks[idx++]!);
    if (voice) utter.voice = voice;
    utter.lang = voice?.lang ?? "de-DE";
    utter.rate = profile.rate;
    utter.pitch = profile.pitch;
    utter.volume = Math.max(0, Math.min(1, (settings?.voiceVolume ?? 0.9) * (opts.volumeScale ?? 1)));
    utter.onend = () => { window.setTimeout(speakNext, 60); };
    utter.onerror = () => { window.setTimeout(speakNext, 60); };
    synth.speak(utter);
    // Chrome pausiert lange Ausgaben gern – kurz anstupsen.
    window.setTimeout(() => { if (token === ttsToken && synth.speaking && synth.paused) synth.resume(); }, 250);
  };
  // Nach cancel() kurz warten, sonst schluckt Chrome den ersten Satz.
  window.setTimeout(speakNext, 90);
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
    .replace(/Quest (verfügbar|läuft|erfüllt):/g, "Quest:")
    .replace(/\(\d+\/\d+\)/g, "")
    .replace(/Belohnung:[^\n]*/g, "")
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}◆⚔🌀✦✓❗❓⚠️·]/gu, " ")
    .replace(/\s+/g, " ")
    .replace(/\s+([.!?,;:])/g, "$1")
    .trim();
}

/** Gibt es für Sprecher+Text eine vertonte Zeile (499)? */
function hasVoicedLine(speaker: string, rawText: string): boolean {
  const v = voiceRuntime();
  if (!v?._test?.has) return false;
  try { return v._test.has(speaker, rawText); } catch { return false; }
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
  if (v && hasVoicedLine(npcName, rawText)) {
    if (opts.force) v.replayOrStop(true);
    else v.playDialog(npcName, rawText);
    return true;
  }
  // Stufe 63 (Rainer): keine vertonte Zeile (neue NPCs) – deutsche
  // Browser-Stimme liest vor, Vorlesen-Button (force) immer hörbar.
  v?.stop();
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

/**
 * Questtext (Titel + Beschreibung, ggf. Story-Dialog) mit Geber-Stimme.
 * Stufe 63 (Rainer): automatisch beim Dialogstart vorlesen und per
 * Vorlesen-Button (force) immer hörbar. extraText = Begrüßung des NPC,
 * wird nach der Quest mit vorgelesen (alles, was im Fenster steht).
 */
export function speakQuest(
  giver: string,
  title: string,
  desc: string,
  dialogue?: string[],
  opts: { force?: boolean; settings?: GameSettings; extraText?: string } = {},
): boolean {
  if (opts.settings) applyVoiceSettings(opts.settings);
  const v = voiceRuntime();
  // Vertonte Questzeile hat Vorrang; neue Quests (Stufe 62–64) liest
  // die Browser-Stimme vor – automatisch und per Vorlesen-Button.
  if (v && hasVoicedLine(giver, `${title}. ${desc}`)) {
    v.playQuest(giver, title, desc, dialogue);
    return true;
  }
  v?.stop();
  const lines = dialogue?.length
    ? dialogue.join(" ")
    : `Quest: ${title}. ${desc}${opts.extraText ? ` ${opts.extraText}` : ""}`;
  return speakTts(giver, lines, { force: opts.force, settings: opts.settings });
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
  ttsToken++; // laufende Satz-Kette abbrechen
  voiceRuntime()?.stop();
  // Sicherheitsnetz: falls doch je Browser-TTS lief, ebenfalls stoppen.
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function isSpeaking(): boolean {
  if (voiceRuntime()?.isPlaying()) return true;
  return typeof window !== "undefined" && "speechSynthesis" in window
    ? window.speechSynthesis.speaking || window.speechSynthesis.pending
    : false;
}
