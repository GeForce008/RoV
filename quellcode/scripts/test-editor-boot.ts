// Stufe 39: Boot-Logik-Test (bun run test:editor-boot).
// Deckt den Stufe-38-Hauptfehler ab: „Auralis-Editor.html“ wurde nicht
// als Editor erkannt (endsWith("editor.html") case-sensitiv).
import {
  cacheBustUrl, hasEditorMarker, isEditorAppLocation, LIVE_WELT_OVERRIDES_URL,
  reloadUrlWithCacheBust, weltOverridesInfo, weltOverridesInfoText, weltOverridesUrls,
} from "../src/game/editorBoot";

let fails = 0;
const check = (name: string, ok: boolean) => {
  console.log(`${ok ? "✔" : "✘ FAIL"} ${name}`);
  if (!ok) fails++;
};

// Editor-Erkennung
check("editor.html", isEditorAppLocation("/RoV/editor.html", ""));
check("Auralis-Editor.html (Stufe-38-Fehler)", isEditorAppLocation("/Downloads/Auralis-Editor.html", ""));
check("editor (1).html (Browser-Download)", isEditorAppLocation("/Downloads/editor%20(1).html", ""));
check("WELT-EDITOR.HTML", isEditorAppLocation("/x/WELT-EDITOR.HTML", ""));
check("?editor=1", isEditorAppLocation("/RoV/index.html", "?editor=1"));
check("?editor (ohne Wert)", isEditorAppLocation("/RoV/", "?editor"));
check("Marker schlägt Dateiname", isEditorAppLocation("/irgendwas.html", "", true));
check("index.html ist kein Editor", !isEditorAppLocation("/RoV/index.html", ""));
check("Startseite ist kein Editor", !isEditorAppLocation("/RoV/", ""));
check("?editor=0 ist kein Editor", !isEditorAppLocation("/RoV/index.html", "?editor=0"));
check("hudeditor.html ohne Trenner kein Editor", !isEditorAppLocation("/x/hudeditor.html", ""));
check("Windows-Pfad", isEditorAppLocation("C:\\Users\\Ronny\\Auralis-Editor.html", ""));
check("Marker window-Flag", hasEditorMarker({ __AURALIS_EDITOR_APP: true }, null));
check("Marker meta", hasEditorMarker(null, {
  querySelector: () => ({ getAttribute: () => "editor" }),
}));
check("kein Marker", !hasEditorMarker({}, { querySelector: () => null }));

// Live-Daten: immer GitHub Pages zuerst, auch lokal/Desktop/file
for (const href of [
  "https://geforce008.github.io/RoV/editor.html",
  "http://127.0.0.1:47831/editor.html",
  "http://localhost:4173/index.html?editor=1",
  "file:///C:/Users/Ronny/Downloads/Auralis-Editor.html",
]) {
  check(`Live-URL zuerst: ${href}`, weltOverridesUrls(href)[0] === LIVE_WELT_OVERRIDES_URL);
}
check("127.0.0.1: relative nur Fallback danach",
  weltOverridesUrls("http://127.0.0.1:47831/editor.html")[1] === "http://127.0.0.1:47831/welt-overrides.json");
check("file:// keine relative URL", weltOverridesUrls("file:///x/Auralis-Editor.html").length === 1);
check("Cache-Bust", cacheBustUrl(LIVE_WELT_OVERRIDES_URL, 123) === `${LIVE_WELT_OVERRIDES_URL}?t=123`);
check("Reload-URL setzt editor+live",
  reloadUrlWithCacheBust("file:///x/Auralis-Editor.html", 42).includes("editor=1") &&
  reloadUrlWithCacheBust("file:///x/Auralis-Editor.html", 42).includes("live=42"));

// Stand-Anzeige
const info = weltOverridesInfo(
  { version: 2, erstellt: "2026-12-15T10:00:00.000Z", aenderungen: [1, 2], terrain: { deltas: [1] }, wege: [1], neueObjekte: [] },
  LIVE_WELT_OVERRIDES_URL, new Date("2026-12-15T11:00:00.000Z"),
);
check("Info live/version/counts", info.live && info.version === 2 && info.aenderungen === 2 && !info.leer);
check("Info-Text mit Stand", weltOverridesInfoText(info).includes("GitHub Pages") && weltOverridesInfoText(info).includes("v2"));
check("Info leer", weltOverridesInfo({ aenderungen: [] }, LIVE_WELT_OVERRIDES_URL).leer);
check("Info Fallback markiert", weltOverridesInfoText(weltOverridesInfo({}, "http://127.0.0.1/welt-overrides.json")).includes("nicht live"));

if (fails) { console.error(`\n${fails} Test(s) fehlgeschlagen`); process.exit(1); }
console.log("\nAlle Editor-Boot-Tests bestanden.");
