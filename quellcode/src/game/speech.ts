// ─────────────────────────────────────────────────────────────────────────────
// Stufe 11: Deutsche Sprachausgabe für Questgeber und NPCs.
//
// Übernommen aus dem GitHub-Stand (Commits „Deutsche Sprachausgabe …“ und
// „Sprachausgabe in Stufe 9 wieder einbauen“) und in die Hauptversion
// integriert, damit sie bei keinem Upload verloren geht.
//
// Regeln: Nur bei Dialogstart bzw. auf ausdrücklichen Wunsch (Button)
// vorlesen, niemals automatisch im Hintergrund und kein Spam – eine neue
// Zeile ersetzt die laufende, Dialog schließen stoppt die Stimme sofort.
// Genutzt wird die eingebaute Browser-Sprachausgabe (speechSynthesis)
// mit deutscher Stimme; Lautstärke, Tempo und Stimme sind einstellbar.
// ─────────────────────────────────────────────────────────────────────────────

import type { GameSettings } from "./state";

export function speechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/** Alle deutschen Stimmen des Browsers (de-DE bevorzugt, dann de-*). */
export function germanVoices(): SpeechSynthesisVoice[] {
  if (!speechSupported()) return [];
  const all = window.speechSynthesis.getVoices();
  const german = all.filter((v) => v.lang.toLowerCase().startsWith("de"));
  return german.sort((a, b) => {
    const rank = (v: SpeechSynthesisVoice) =>
      v.lang.toLowerCase() === "de-de" ? 0 : v.lang.toLowerCase().startsWith("de") ? 1 : 2;
    return rank(a) - rank(b) || a.name.localeCompare(b.name, "de");
  });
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


/**
 * Eine Dialogzeile auf Deutsch vorlesen. Ersetzt jede laufende Ausgabe.
 * force=true für den ausdrücklichen „Vorlesen“-Button (auch wenn dieselbe
 * Zeile gerade erst gesprochen wurde).
 */
export function speakGerman(
  text: string,
  settings: GameSettings,
  opts: { force?: boolean } = {},
): boolean {
  // Stufe 24: Sprachausgabe pausiert (Ronnys Entscheidung) – Browser-TTS
  // bleibt fuer NPC-/Quest-Sprache aus, vertonte Stimme kommt zum Schluss.
  void text; void settings; void opts;
  return false;
}

/** Sprachausgabe sofort stoppen (Dialog zu, Panel auf, Abmelden …). */
export function stopSpeaking(): void {
  if (!speechSupported()) return;
  window.speechSynthesis.cancel();
}

export function isSpeaking(): boolean {
  return speechSupported() && window.speechSynthesis.speaking;
}
