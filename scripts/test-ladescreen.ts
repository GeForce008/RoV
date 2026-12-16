// v4.8.3 Ladebildschirm: 3D aus während Weltbau (Ronny, Log 2026-12-16)
import fs from "node:fs";
const eng = fs.readFileSync(new URL("../src/game/engine.ts", import.meta.url), "utf8");
const app = fs.readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
let ok = 0, fail = 0;
const check = (name: string, cond: boolean) => { cond ? ok++ : fail++; console.log(`${cond ? "✔" : "✗"} ${name}`); };
check("weltLaedt-Flag", eng.includes("get weltLaedt()"));
check("Render-Loop pausiert beim Laden", eng.includes("if (this.weltLaedt) { this.clockT.getDelta(); return; }"));
check("Editor rendert weiter", eng.includes("!this.editorAppMode"));
check("yieldUi ohne rAF", eng.includes("const yieldUi = () => new Promise<void>((r) => setTimeout(r, 0));"));
check("kein rAF-Yield im Weltbau", !eng.includes("requestAnimationFrame(() => setTimeout(r, 0))"));
check("Shader-Warmup bleibt Ladephase", eng.includes("Shader werden einmalig vorbereitet"));
check("Ladebildschirm deckend (kein Durchscheinen)", app.includes('bg-[#070b09]') && !app.includes("via-black/55"));
check("Kamera erst nach Laden (snap)", app.includes("snapCameraToPlayer"));
console.log(`\n${ok} ok, ${fail} fail`);
if (fail) process.exit(1);
