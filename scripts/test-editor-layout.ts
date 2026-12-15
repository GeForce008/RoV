// Editor v1.5: Layout-Logik-Test (bun ./scripts/test-editor-layout.ts).
// Prüft Presets, Säuberung kaputter gespeicherter Layouts und Dock-Zonen.
import {
  EDITOR_LAYOUT_PRESETS, EDITOR_PANEL_IDS, dockFromDropX, normalizeEditorLayout,
} from "../src/EditorDock";

let fails = 0;
const check = (name: string, ok: boolean) => {
  console.log(`${ok ? "✔" : "✘ FAIL"} ${name}`);
  if (!ok) fails++;
};

for (const [name, preset] of Object.entries(EDITOR_LAYOUT_PRESETS)) {
  check(`Preset ${name}: alle 4 Module vorhanden`, EDITOR_PANEL_IDS.every((id) => !!preset[id]));
  check(`Preset ${name}: Breiten im Rahmen`, EDITOR_PANEL_IDS.every((id) => preset[id].w >= 180 && preset[id].w <= 640));
  check(`Preset ${name}: nichts versteckt`, EDITOR_PANEL_IDS.every((id) => !preset[id].hidden));
}
check("Standard: Werkzeuge/Bauen/Bearbeiten links, Objekte rechts",
  EDITOR_LAYOUT_PRESETS.standard.werkzeuge.dock === "left"
  && EDITOR_LAYOUT_PRESETS.standard.bauen.dock === "left"
  && EDITOR_LAYOUT_PRESETS.standard.objekte.dock === "right");
check("Kollision-Preset: Bearbeiten+Objekte rechts breit",
  EDITOR_LAYOUT_PRESETS.kollision.bearbeiten.dock === "right"
  && EDITOR_LAYOUT_PRESETS.kollision.bearbeiten.w >= 300);

const kaputt = normalizeEditorLayout({
  werkzeuge: { dock: "oben", w: 99999, h: -5, x: "links", collapsed: "ja" },
  objekte: { dock: "float", w: 300, h: 500, x: 120, y: 80, hidden: true },
  fremd: { dock: "left" },
});
check("Kaputtes Dock fällt auf Standard zurück", kaputt.werkzeuge.dock === "left");
check("Breite wird begrenzt", kaputt.werkzeuge.w === 640);
check("Negative Höhe = automatisch", kaputt.werkzeuge.h === 0);
check("Gültiges freies Panel bleibt", kaputt.objekte.dock === "float" && kaputt.objekte.w === 300 && kaputt.objekte.hidden);
check("Null/kaputt = Standard", normalizeEditorLayout(null).objekte.dock === "right"
  && normalizeEditorLayout("quatsch").werkzeuge.w === EDITOR_LAYOUT_PRESETS.standard.werkzeuge.w);
check("Gespeichertes Layout überlebt Roundtrip",
  JSON.stringify(normalizeEditorLayout(JSON.parse(JSON.stringify(EDITOR_LAYOUT_PRESETS.mapping))))
  === JSON.stringify(EDITOR_LAYOUT_PRESETS.mapping));

check("Drop links dockt links", dockFromDropX(40, 1600) === "left");
check("Drop rechts dockt rechts", dockFromDropX(1560, 1600) === "right");
check("Drop Mitte schwebt frei", dockFromDropX(800, 1600) === "float");
check("Schmales Fenster: Randzonen relativ", dockFromDropX(60, 800) === "left" && dockFromDropX(760, 800) === "right");

if (fails) { console.error(`${fails} Fehler`); process.exit(1); }
console.log("Editor-Layout: alle Tests grün");
