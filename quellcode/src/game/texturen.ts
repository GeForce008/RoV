// Auralis – Texturen-Modul (Stufe 24: verdrahtet)
// Alle Texturen liegen in quellcode/assets/texturen/ (Index: README dort).
// Die JPGs werden importiert; der Bun-Build bettet sie als Data-URI in
// die Einzeldatei ein (loader ".jpg": "dataurl" in build.mjs), damit
// Live-Seite und PC-Launcher eine einzige Datei bleiben.
import * as THREE from "three";
import dirt_diff from "../../assets/texturen/boden/dirt_diff.jpg";
import dirt_nor from "../../assets/texturen/boden/dirt_nor.jpg";
import dirt_rough from "../../assets/texturen/boden/dirt_rough.jpg";
import gravel_diff from "../../assets/texturen/boden/gravel_diff.jpg";
import gravel_nor from "../../assets/texturen/boden/gravel_nor.jpg";
import gravel_rough from "../../assets/texturen/boden/gravel_rough.jpg";
import cobble_diff from "../../assets/texturen/boden/cobble_diff.jpg";
import cobble_nor from "../../assets/texturen/boden/cobble_nor.jpg";
import cobble_rough from "../../assets/texturen/boden/cobble_rough.jpg";
import grass_diff from "../../assets/texturen/natur/grass_diff.jpg";
import grass_nor from "../../assets/texturen/natur/grass_nor.jpg";
import grass_rough from "../../assets/texturen/natur/grass_rough.jpg";
import brick_diff from "../../assets/texturen/gebaeude/brick_diff.jpg";
import brick_nor from "../../assets/texturen/gebaeude/brick_nor.jpg";
import brick_rough from "../../assets/texturen/gebaeude/brick_rough.jpg";
import plaster_diff from "../../assets/texturen/gebaeude/plaster_diff.jpg";
import plaster_nor from "../../assets/texturen/gebaeude/plaster_nor.jpg";
import plaster_rough from "../../assets/texturen/gebaeude/plaster_rough.jpg";
import stone_diff from "../../assets/texturen/gebaeude/stone_diff.jpg";
import stone_nor from "../../assets/texturen/gebaeude/stone_nor.jpg";
import stone_rough from "../../assets/texturen/gebaeude/stone_rough.jpg";
import planks_diff from "../../assets/texturen/gebaeude/planks_diff.jpg";
import planks_nor from "../../assets/texturen/gebaeude/planks_nor.jpg";
import planks_rough from "../../assets/texturen/gebaeude/planks_rough.jpg";
import roof_diff from "../../assets/texturen/gebaeude/roof_diff.jpg";
import roof_nor from "../../assets/texturen/gebaeude/roof_nor.jpg";
import roof_rough from "../../assets/texturen/gebaeude/roof_rough.jpg";
import metal_diff from "../../assets/texturen/gebaeude/metal_diff.jpg";
import metal_nor from "../../assets/texturen/gebaeude/metal_nor.jpg";
import metal_rough from "../../assets/texturen/gebaeude/metal_rough.jpg";

export type TexturKategorie = "boden" | "natur" | "gebaeude";
export interface TexturEintrag {
  name: string; kategorie: TexturKategorie; zweck: string; wiederholung: number;
  dateien: { diff: string; nor: string; rough: string };
}
export const TEXTUREN: readonly TexturEintrag[] = [
  { name: "dirt", kategorie: "boden", zweck: "Erdwege, Trampelpfade, Acker", wiederholung: 8, dateien: { diff: dirt_diff, nor: dirt_nor, rough: dirt_rough } },
  { name: "gravel", kategorie: "boden", zweck: "Kieswege, Hofplätze", wiederholung: 8, dateien: { diff: gravel_diff, nor: gravel_nor, rough: gravel_rough } },
  { name: "cobble", kategorie: "boden", zweck: "Kopfsteinpflaster in Städten/Dörfern", wiederholung: 6, dateien: { diff: cobble_diff, nor: cobble_nor, rough: cobble_rough } },
  { name: "grass", kategorie: "natur", zweck: "Wiesen und Gelände-Grundfläche", wiederholung: 24, dateien: { diff: grass_diff, nor: grass_nor, rough: grass_rough } },
  { name: "brick", kategorie: "gebaeude", zweck: "Ziegelwände", wiederholung: 2, dateien: { diff: brick_diff, nor: brick_nor, rough: brick_rough } },
  { name: "plaster", kategorie: "gebaeude", zweck: "Verputzte Hauswände", wiederholung: 2, dateien: { diff: plaster_diff, nor: plaster_nor, rough: plaster_rough } },
  { name: "stone", kategorie: "gebaeude", zweck: "Steinmauern, Festung, Keller", wiederholung: 2, dateien: { diff: stone_diff, nor: stone_nor, rough: stone_rough } },
  { name: "planks", kategorie: "gebaeude", zweck: "Holzplanken: Türen, Zäune, Stege", wiederholung: 2, dateien: { diff: planks_diff, nor: planks_nor, rough: planks_rough } },
  { name: "roof", kategorie: "gebaeude", zweck: "Dachziegel", wiederholung: 3, dateien: { diff: roof_diff, nor: roof_nor, rough: roof_rough } },
  { name: "metal", kategorie: "gebaeude", zweck: "Metall: Tore, Beschläge", wiederholung: 1, dateien: { diff: metal_diff, nor: metal_nor, rough: metal_rough } },
];
export interface TexturSet { farbe: THREE.Texture; relief: THREE.Texture; rauheit: THREE.Texture; }
export function texturPfad(eintrag: TexturEintrag, art: "diff" | "nor" | "rough"): string {
  return `${eintrag.kategorie}/${eintrag.name}_${art}.jpg`;
}
function stelleEin(textur: THREE.Texture, wiederholung: number, farbkarte: boolean): THREE.Texture {
  textur.wrapS = THREE.RepeatWrapping;
  textur.wrapT = THREE.RepeatWrapping;
  textur.repeat.set(wiederholung, wiederholung);
  textur.anisotropy = 16; // Stufe 32: Boden/Weg maximal scharf im flachen Blickwinkel (applySettings deckelt je Qualität): schaerfer im flachen Blickwinkel (applySettings hebt auf bis 16)
  if (farbkarte) textur.colorSpace = THREE.SRGBColorSpace;
  return textur;
}
/** Lädt ein eingebettetes PBR-Set. wiederholung überschreibt den Manifest-Wert. */
export function ladeTexturSet(name: string, wiederholung?: number): TexturSet | null {
  const eintrag = TEXTUREN.find((t) => t.name === name);
  if (!eintrag) return null;
  const rep = wiederholung ?? eintrag.wiederholung;
  const lader = new THREE.TextureLoader();
  return {
    farbe: stelleEin(lader.load(eintrag.dateien.diff), rep, true),
    relief: stelleEin(lader.load(eintrag.dateien.nor), rep, false),
    rauheit: stelleEin(lader.load(eintrag.dateien.rough), rep, false),
  };
}
/** Fertiges PBR-Material aus einem Set; null wenn Set unbekannt (Fallback: prozedural). */
export function texturMaterial(name: string, opts: { wiederholung?: number; farbe?: number; roughness?: number } = {}): THREE.MeshStandardMaterial | null {
  const set = ladeTexturSet(name, opts.wiederholung);
  if (!set) return null;
  return new THREE.MeshStandardMaterial({
    map: set.farbe, normalMap: set.relief, roughnessMap: set.rauheit,
    color: opts.farbe ?? 0xffffff, roughness: opts.roughness ?? 1,
  });
}
