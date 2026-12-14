// ─────────────────────────────────────────────────────────────────────────────
// Auralis – Texturen-Modul (Vorbereitung, noch nicht in engine.ts verdrahtet)
//
// Alle Texturen liegen an einem Ort: quellcode/assets/texturen/
// (Kategorien boden/ natur/ gebaeude/, Index in der README dort).
// Dieses Modul kennt die Liste (Manifest) und kann ein Set laden.
//
// Einbau in der nächsten Stufe: engine.ts importiert ladeTexturSet()
// und nutzt die Karten für Boden, Wege, Wände und Dächer. Beim
// Einzeldatei-Build werden die Bilder eingebettet, damit die
// Live-Version eine einzige Datei bleibt.
// ─────────────────────────────────────────────────────────────────────────────

import * as THREE from "three";

/** Kategorie-Ordner unter assets/texturen/. */
export type TexturKategorie = "boden" | "natur" | "gebaeude";

/** Ein Eintrag im Manifest = ein PBR-Set aus drei Dateien. */
export interface TexturEintrag {
  /** Kurzname, z. B. "cobble" (Dateien: cobble_diff/_nor/_rough.jpg). */
  name: string;
  kategorie: TexturKategorie;
  /** Wofür die Textur gedacht ist (siehe Datei-Index in der README). */
  zweck: string;
  /** Wie oft sich die Textur auf einer Fläche wiederholt (Startwert). */
  wiederholung: number;
}

/**
 * Manifest aller Texturen. Neue Textur hinzufügen:
 * Dateien in assets/texturen/<kategorie>/ ablegen, hier eine Zeile
 * ergänzen und den Datei-Index in assets/texturen/README.md pflegen.
 */
export const TEXTUREN: readonly TexturEintrag[] = [
  // Boden – Wege und Plätze
  { name: "dirt", kategorie: "boden", zweck: "Erdwege, Trampelpfade, Acker", wiederholung: 8 },
  { name: "gravel", kategorie: "boden", zweck: "Kieswege, Hofplätze", wiederholung: 8 },
  { name: "cobble", kategorie: "boden", zweck: "Kopfsteinpflaster in Städten/Dörfern", wiederholung: 6 },
  // Natur – Landschaft
  { name: "grass", kategorie: "natur", zweck: "Wiesen und Gelände-Grundfläche", wiederholung: 24 },
  // Gebäude – Häuser und Bauwerke
  { name: "brick", kategorie: "gebaeude", zweck: "Ziegelwände", wiederholung: 2 },
  { name: "plaster", kategorie: "gebaeude", zweck: "Verputzte Hauswände (Fachwerk-Füllung)", wiederholung: 2 },
  { name: "stone", kategorie: "gebaeude", zweck: "Steinmauern, Festung, Keller, Dungeon", wiederholung: 2 },
  { name: "planks", kategorie: "gebaeude", zweck: "Holzplanken: Türen, Zäune, Stege, Böden", wiederholung: 2 },
  { name: "roof", kategorie: "gebaeude", zweck: "Dachziegel", wiederholung: 3 },
  { name: "metal", kategorie: "gebaeude", zweck: "Metall: Tore, Beschläge, Gitter", wiederholung: 1 },
];

/** Die drei Karten eines geladenen Sets, fertig für ein Material. */
export interface TexturSet {
  /** Farbkarte (map). */
  farbe: THREE.Texture;
  /** Reliefkarte (normalMap). */
  relief: THREE.Texture;
  /** Matt/Glanz-Karte (roughnessMap). */
  rauheit: THREE.Texture;
}

/** Pfad einer Texturdatei, relativ zum Texturen-Ordner. */
export function texturPfad(eintrag: TexturEintrag, art: "diff" | "nor" | "rough"): string {
  return `${eintrag.kategorie}/${eintrag.name}_${art}.jpg`;
}

function stelleEin(textur: THREE.Texture, wiederholung: number, farbkarte: boolean): THREE.Texture {
  // Kachelbar machen (nahtlos wiederholen) und Schärfe aus der Ferne.
  textur.wrapS = THREE.RepeatWrapping;
  textur.wrapT = THREE.RepeatWrapping;
  textur.repeat.set(wiederholung, wiederholung);
  textur.anisotropy = 4;
  // Nur die Farbkarte ist sRGB; Relief/Rauheit sind reine Datenwerte.
  if (farbkarte) textur.colorSpace = THREE.SRGBColorSpace;
  return textur;
}

/**
 * Lädt ein Textur-Set über den Three.js-TextureLoader.
 * basisUrl = Ordner, unter dem die Kategorien liegen
 * (z. B. "assets/texturen/"). Gibt null zurück, wenn der Name
 * nicht im Manifest steht.
 */
export function ladeTexturSet(name: string, basisUrl = "assets/texturen/"): TexturSet | null {
  const eintrag = TEXTUREN.find((t) => t.name === name);
  if (!eintrag) return null;
  const lader = new THREE.TextureLoader();
  const basis = basisUrl.endsWith("/") ? basisUrl : `${basisUrl}/`;
  return {
    farbe: stelleEin(lader.load(basis + texturPfad(eintrag, "diff")), eintrag.wiederholung, true),
    relief: stelleEin(lader.load(basis + texturPfad(eintrag, "nor")), eintrag.wiederholung, false),
    rauheit: stelleEin(lader.load(basis + texturPfad(eintrag, "rough")), eintrag.wiederholung, false),
  };
}
