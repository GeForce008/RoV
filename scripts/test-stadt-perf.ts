// v5.2.2 Stadt-Perf + F1-Grafikoptionen: Quellcode-Checks.
import { readFileSync } from "node:fs";
const engine = readFileSync(new URL("../src/game/engine.ts", import.meta.url), "utf8");
const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
const state = readFileSync(new URL("../src/game/state.ts", import.meta.url), "utf8");
let n = 0;
const check = (name: string, ok: boolean) => { n++; if (!ok) { console.error("FAIL", name); process.exit(1); } console.log("ok", name); };
check("Merge ab 2er-Buckets", engine.includes("b.meshes.length < 2"));
check("Emissive in Signatur", engine.includes("std.emissive.getHex()") && engine.includes("std.emissiveIntensity"));
check("Transparent-Merge", engine.includes("mat.transparent && !(mat as THREE.MeshStandardMaterial)"));
check("Physical ausgeschlossen", engine.includes("isMeshPhysicalMaterial"));
check("Figuren-Culling v5.3.1 LOD", engine.includes("Math.min(this.viewFar + 45, 110)"));
check("Shader neu kompilieren", engine.includes("recompileShaders()"));
check("WebGPU-Test ehrlich", engine.includes("testWebGPU()") && engine.includes("Spiel bleibt WebGL"));
check("Detail-Log Snapshot", engine.includes("logGraphicsSnapshot") && engine.includes("GRAFIK-DETAIL"));
check("F1 Panel", app.includes('e.key === "F1"') && app.includes("Grafikoptionen (F1"));
check("Renderer-Schalter UI", app.includes("DirectX 12") && app.includes("WebGPU-Test") && app.includes("/__auralis/renderer"));
check("Shader-Knopf UI", app.includes("Shader neu kompilieren"));
check("Settings-Felder", state.includes("rendererMode") && state.includes("shaderQuality") && state.includes("gfxPoolLights"));
check("Vier echte PointLights als festes Shader-Limit", engine.includes("for (let i = 0; i < 4; i++)")
  && engine.includes("Math.min(4, Math.max(0, set.gfxPoolLights))"));
check("F1-Pool-Regler auf vier begrenzt", app.includes('aria-label="Pool-Lichter" type="range" min={-1} max={4}')
  && state.includes("Math.min(4, Math.floor(s.settings.gfxPoolLights ?? 0))"));
console.log(`test-stadt-perf: ${n} Checks grün`);
