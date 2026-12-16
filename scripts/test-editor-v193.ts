// Editor v1.9.3: See/Fluss sauber, Editor ohne Wetter, Dorf-Kopie.
import { readFileSync } from "node:fs";
import { terrainHeight } from "../src/game/engine";
const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
const engine = readFileSync(new URL("../src/game/engine.ts", import.meta.url), "utf8");
const boot = readFileSync(new URL("../src/game/editorBoot.ts", import.meta.url), "utf8");
let fails = 0;
const check = (n: string, ok: boolean) => { console.log(`${ok ? "✔" : "✘ FAIL"} ${n}`); if (!ok) fails++; };
check("Version v1.9.3", boot.includes("Editor v1.9.3"));
check("See rund kein Bogen", engine.includes("const ld = Math.hypot(x + 34, z + 42)") && !engine.includes("(x < -34 ? 0.8 : 1)"));
check("Fluss Böschung breit gedeckelt", engine.includes("riverD < 15") && engine.includes("bankTarget = Math.min"));
check("Höhenkarte fein + Delta", engine.includes("lowPower ? 512 : 1024") && engine.includes("refreshHeightTextureRegion"));
check("Editor Wetter aus", engine.includes('if (this.editorActive) { this.weather = "Klar"') && engine.includes("cloud.visible = worldVisible && !this.editorActive"));
check("Kopieren/Einfügen API", engine.includes("editorCopySelected()") && engine.includes("editorPasteClipboard()"));
check("Strg+C/V", engine.includes('key === "c"') && engine.includes('key === "v"'));
check("UI Knöpfe", app.includes("⧉ Kopieren") && app.includes("📋 Einfügen"));
check("NPC-Klon Spawn/Quest", engine.includes("spawnEditorKlon") && engine.includes("kopieVon"));
check("Zwischenablage persistent", engine.includes("auralis-editor-clipboard-v1"));
// Terrain numerisch (alte Koordinaten): keine Klippe an See/Fluss/Teich
let maxStep = 0; let at = "";
for (let x = -85; x < 5; x += 0.5) for (let z = -75; z < 115; z += 0.5) {
  const h = terrainHeight(x, z);
  const d = Math.max(Math.abs(terrainHeight(x + 0.5, z) - h), Math.abs(terrainHeight(x, z + 0.5) - h));
  if (d > maxStep) { maxStep = d; at = `${x},${z}`; }
}
console.log(`max Höhenschritt 0,5m See/Fluss: ${maxStep.toFixed(2)} bei ${at}`);
check("Keine Klippe See/Fluss (<0.85m/0,5m)", maxStep < 0.85);
check("See-Mitte unter Wasser", terrainHeight(-34, -42) < -2);
check("Teich-Mitte unter Wasser", terrainHeight(-48, 44) < -1);
check("Ufer über Wasser", terrainHeight(-34, -12) > -0.55 && terrainHeight(-48, 62) > -0.55);
if (fails) process.exit(1);
console.log("Editor v1.9.3: alle Checks grün");
