# Auralis Rust – Originale Map 1:1 (v0.4.0)

Rust + wgpu/Vulkan-Portierung der originalen Auralis-Map (Spiel v5.7).
Daten exportiert aus `quellcode/src/game/engine.ts`, `state.ts` und
`welt-overrides.json` per `tools/export-original-map.py` nach
`src/original_map.rs`: 56 Orte, 60 Straßen, 114 Häuser an Original-Positionen,
92 NPCs, 246 Gegner-Spawns, 6 Dungeon-Eingänge, 9 Weltbosse, 13 Regionen,
Schreine/Gasthäuser/Fährstege/Stationen, Editor-Wege/-Objekte/Terrain-Deltas.
Terrain: `terrainHeightRaw()` 1:1 portiert (inkl. Nord-/Ostlande, Auralia,
Inseln, Silberfluss), Laufzeit-Koordinaten roh × 1,7, Wasser −0,55.

Auto-Update: Start prüft GitHub-Releases `rust-vX.Y.Z` (Asset `Auralis-Rust.exe`).
Release: Tag `rust-v0.4.0`, Asset exakt `Auralis-Rust.exe` anhängen.
