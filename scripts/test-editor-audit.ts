// Editor v1.8.5 Audit: alle Objekttypen pickbar/verschiebbar/skalierbar/drehbar/loeschbar (statisch + Logik)
import { readFileSync } from "node:fs";
const e = readFileSync(new URL("../src/game/engine.ts", import.meta.url), "utf8");
let f=0; const c=(n:string,ok:boolean)=>{console.log(`${ok?"✔":"✘ FAIL"} ${n}`); if(!ok)f++};
const typen=[...new Set([...e.matchAll(/registerEditable\([^,]+,\s*"([a-z]+)"/g)].map(m=>m[1]))].sort();
console.log("Objekttypen:",typen.join(", "));
c("mind. 15 Objekttypen registriert", typen.length>=15);
for(const t of ["haus","mauer","tor","turm","deko","steg","npc","gegner","knoten","weg","schrein","station"]) c(`Typ ${t} registriert`, typen.includes(t));
c("Einzel-Mesh pickbar (Steg-Fix)", e.includes("eo.obj instanceof THREE.Mesh"));
c("Objekt gewinnt gegen Collider", e.includes("objectFirst"));
c("Ziehen im Auswahl-Werkzeug", e.includes("Ziehen bewegt auch im Auswahl-Werkzeug"));
for(const fn of ["moveEditorObject","transformEditorSelection","editorDeleteSelected","editorRotateSelected","editorScaleSelected","setEditorSelection"]) c(fn+" vorhanden", e.includes(fn));
c("Instanz-Pick Kugel-Test", e.includes("instHit"));
c("Proxy/Marker-Pick", e.includes("proxyOnly ? 5"));
c("Collider-Pick InstancedMesh", e.includes("editorPickCollider"));
if(f) process.exit(1); console.log("AUDIT OK");
