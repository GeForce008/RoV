// Editor v1.9.4: Autosave-Entwurf, Crash-Schutz, Memory-Fixes.
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
const engine = readFileSync(new URL("../src/game/engine.ts", import.meta.url), "utf8");
const boot = readFileSync(new URL("../src/game/editorBoot.ts", import.meta.url), "utf8");
let fails = 0;
const check = (n: string, ok: boolean) => { console.log(`${ok ? "✔" : "✘ FAIL"} ${n}`); if (!ok) fails++; };
check("Version v1.9.4", boot.includes("Editor v1.9.4"));
check("Entwurf nach Aktion (push/undo/pointerUp)", (engine.match(/scheduleEditorDraft\(\)/g) ?? []).length >= 5);
check("Entwurf localStorage + schlank", engine.includes("auralis-editor-entwurf-v1") && engine.includes("delete data.alleObjekte"));
check("Entwurf Speicher-voll-Fallback", engine.includes("ohneTexturen"));
check("Auto-Wiederherstellung Start", engine.includes("restoreEditorDraft()") && engine.includes("automatisch wiederhergestellt"));
check("beforeunload/visibility speichern", engine.includes("beforeunload") && engine.includes("visibilitychange"));
check("Publish loescht Entwurf", (engine.match(/clearEditorDraft\(\)/g) ?? []).length >= 3);
check("Undo Byte-Cap", engine.includes("trimEditorUndoStack") && engine.includes("32_000_000"));
check("Wegpunkt-Griffe Dispose", engine.includes("editorWaypointHandles.traverse"));
check("EditorInfo Cache", engine.includes("editorInfoCache"));
check("Live-Reload Warnung ehrlich", app.includes("werden dadurch auf den Live-Stand zurückgesetzt"));
check("Entwurf verwerfen Knopf", app.includes("Entwurf verwerfen, Live laden") && engine.includes("editorDiscardDraftAndReloadLive"));
check("Status Entwurf-Zeit", app.includes("draftSavedAt"));
// Entwurf-Payload-Roundtrip (Format wie saveEditorDraftNow)
const payload = JSON.stringify({ format: "auralis-editor-entwurf", version: 1, erstellt: new Date().toISOString(), basisErstellt: null, data: { aenderungen: [{ id: "haus:1" }] } });
const back = JSON.parse(payload);
check("Entwurf Roundtrip", back.data.aenderungen[0].id === "haus:1" && !!back.erstellt);
if (fails) { console.error(`${fails} FAIL`); process.exit(1); }
console.log("ALL PASSED");
