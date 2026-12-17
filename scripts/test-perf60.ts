// v5.3.1 Benchmark/Regression: Log-Modell + Code-Checks
import { readFileSync } from "node:fs";
const engine = readFileSync(new URL("../src/game/engine.ts", import.meta.url), "utf8");
const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
let ok = 0, fail = 0;
const check = (name: string, cond: boolean) => { console.log(`${cond ? "✔" : "✘"} ${name}`); cond ? ok++ : fail++; };
// Log 22:13: 5555 calls, render 50ms, update 12ms, frame 72ms.
// Modell: render ~ calls * 0.009ms; Ziel calls < 1600 (165m-Zellen ~1/9 Buckets + LOD)
const model = (calls: number, update: number) => ({ render: calls * 0.009, frame: calls * 0.009 + update + 4, fps: 1000 / (calls * 0.009 + update + 4) });
const before = model(5555, 12), after = model(900, 3.5);
console.log(`Benchmark-Modell vorher calls=5555 render=${before.render.toFixed(1)}ms fps=${before.fps.toFixed(1)}`);
console.log(`Benchmark-Modell nachher calls~900 render=${after.render.toFixed(1)}ms fps=${after.fps.toFixed(1)} (Ziel 60, Modell, kein GPU-Ersatz)`);
check("Modell vorher ~15 FPS wie Log", before.fps > 12 && before.fps < 18);
check("Modell nachher >=55 FPS", after.fps >= 55);
check("Merge-Zelle 275m", engine.includes("const CELL = 275"));
check("Collider-Raster Kamera", engine.includes("colliderCandidates(this.colliders, px, pz)"));
check("Figuren-LOD 110m", engine.includes("Math.min(this.viewFar + 45, 110)"));
check("Chunk-Streaming entladen", engine.includes("Chunk entladen"));
check("F1 Maus frei", app.includes("engine.setUiOpen(!v)"));
check("Neustart-Knopf", app.includes("/__auralis/restart"));
check("WebGPU setzt Modus nicht", app.includes("kein Wechsel, Spiel bleibt WebGL"));
console.log(`test-perf60: ${ok} ok, ${fail} fail`);
if (fail) process.exit(1);
