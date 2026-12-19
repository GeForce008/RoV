# Auralis Rust v0.8.0 – Schöne PBR-Texturen + richtige 3D-Modelle

Native Rust-Fassung (wgpu/Vulkan, DX12/OpenGL-Fallback), Live-Spiel unverändert.
Original-Map 1:1 (v0.4) + komplettes Menü 1:1 (v0.5) + jetzt Grafik/Modelle:

- **PBR-Texturen**: 19 Materialien (Gras, Pflaster, Erde, Kies, Putz, Ziegel,
  Stein, Bretter, Dachziegel, Metall, Rinde, Blätter, Stoff, Leder, Sand,
  Schnee, Stroh, Marmor, Fell), je Diffuse + Normal-Map + ORM
  (AO/Roughness/Metalness), 512×512, kachelbar, volle Mipmap-Kette,
  anisotropes Filtern 16×, GGX-Spekular im Shader. Alle prozedural selbst
  erzeugt (`tools/generate-textures.py`, CC0, siehe LIZENZEN.md).
- **Terrain-Material je Biom**: Sand an Ufern/Wüste, Schnee/Fels in Höhen,
  Kies in Aschenlanden, Moor-Erde, Gras sonst; Straßen Kies/Pflaster.
- **Modelle**: Fachwerkhäuser (Balken, Streben, Steinfundament, Kamin+Rauch,
  Fensterläden, Blumenkästen, Türbeschläge, Laternen, Fässer/Kisten/Zäune),
  Kirche (Schiff, Turm, Buntglas, Rosette, Statue), Rathaus-Turm mit Uhr,
  Stadtmauern mit Zinnen/Wehrgang/Bannern, Tortürme mit Fallgitter,
  Palisaden aus Einzelpfählen, Marktplätze (Brunnen, 6 Stände mit Waren,
  Laternen, Bänke, Karren, Wegweiser), Schreine mit Statue/Kristallen,
  Handwerks-Stationen je Typ (Amboss, Ofen, Alchemie-Flaschen …),
  Dungeon-Portale mit Runen/Fackeln/Statuen, Fährstege + Segelschiffe
  (Rumpf, Deck, Heckkastell, 2 Masten, geblähte Segel, Rigging, Fahnen).
- **Figuren**: NPC/Spieler mit Tunika, Gürtel, Umhang, Hut, Gesicht;
  Gegner je Art eigenes Modell (Wolf, Goblin, Skelett mit Rippen/
  Geisterlichtern, Bär); Pferde mit Sattel/Zaumzeug/Mähne an Koppeln;
  Schwert + Schild als echte Modelle; Loot-Truhen, Kräuter, Wolken.
- **Bäume**: Kiefer/Eiche (mit Äpfeln)/Palme je Biom, Felsen verformt mit Moos.
- **Performance**: Chunk-Culling (400 Chunks), GPU-Instancing für
  Bäume/Felsen/Pferde/Figuren, Baum-LOD ab 260 m (Schatten ab 160 m),
  mehrteilige Modelle je Material. Benchmark: F2, Log an Muse schicken.

Auto-Update: Start prüft GitHub-Release `rust-vX.Y.Z`, Asset `Auralis-Rust.exe`.
Release: Tag `rust-v0.8.0`, Asset exakt `Auralis-Rust.exe`.


WELT-EDITOR (F4) v0.8.0
Panels: links Werkzeuge/Bauplaene, rechts Inspektor/Objekte, unten Tasten-Hilfe.
Werkzeuge 1 Auswahl, 2 Bauen, 3 Terrain (B heben/senken), 4 Weg (Klick Punkte, Enter fertig),
5 Kollision, 6 Loeschen. Tab/Mausrad Bauplan (17: Baum bis Kollision), Klick in Panels waehlt.
WASD fliegen, Space/Strg Hoehe, rechte Maus Blick, Klick in Welt anwenden.
Auswahl: Pfeile verschieben, Bild hoch/runter Hoehe, R drehen, +/- Groesse,
Strg+D kopieren, Entf loeschen, Strg+Z/Y Undo/Redo, G Snap, C Kollisionen zeigen.
Entwurf wird nach jeder Aktion in auralis-editor-entwurf.txt gesichert und beim
Editor-Start wiederhergestellt. F6 speichert Spielstand, F7 veroeffentlicht
auralis-welt-publish.json (Objekte/Wege/Terrain).
MENUE v0.8.0: Steinwand, Holzsaeulen, rotes Banner, Pergament-Panel, Goldrahmen.


NEU v0.8.0 MODERNISIERUNG
- Nahtloses Terrain-Splatmap-System: Gras/Erde/Sand/Fels/Schnee weich geblendet, Wege organisch ohne Overlay-Vierecke, Anti-Tiling.
- Dichtes feines instanziertes Gras, ACES-Licht, Himmel/Wolken/Wasser/Nebel, Partikel.
- Runde detaillierte Modelle, dunkles Glas-Gold-Menue/Editor/HUD, reichere Sounds.
- F2 Benchmark-Log bitte an Muse schicken.
