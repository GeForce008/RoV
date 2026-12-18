# Lizenzen – Auralis Rust v0.6.0

## Eigene Inhalte (CC0)
- Alle PBR-Texturen in `assets/texturen/` (19 Materialien × Diffuse/Normal/ORM)
  wurden prozedural selbst erzeugt mit `tools/generate-textures.py` – kein
  Fremdmaterial, keine Downloads. CC0 (Public Domain).
- Alle 3D-Modelle in `src/models.rs` (Häuser-Detail, Kirche, Schiffe, Pferde,
  NPCs, Gegner, Waffen, Deko) sind prozedural aus Primitiven gebaut. CC0.
- Die früheren Diffuse-Texturen aus dem Browser-Spiel (Lizenz unklar,
  Poliigon/Poly Haven) werden in der Rust-Fassung **nicht** mehr verwendet.

## Schrift
- `assets/DejaVuSansMono.ttf` – DejaVu Fonts, freie Lizenz (Bitstream Vera /
  Public-Domain-Anteile), Weitergabe erlaubt.

## Abhängigkeiten (Crates)
- wgpu, winit, glam, bytemuck, image, pollster, fontdue – jeweils MIT und/oder
  Apache-2.0 (siehe Cargo.lock / crates.io).
