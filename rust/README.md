# Auralis Rust

Native Rust/wgpu-Version (Vulkan), eigenes Programm, Live-Spiel unveraendert.
Benchmark Ronny-PC: Stufe 2 ganze Welt 1.643 FPS Schnitt.

## Auto-Update
Ab v0.3.1: einmal ZIP entpacken, danach aktualisiert sich die EXE bei jedem
Start selbst ueber GitHub-Releases dieses Repos (Tag `rust-vX.Y.Z`, Asset
`Auralis-Rust.exe`). Fortschritt/Fehler in `auralis-rust.log`, alte EXE als
`.alt` daneben. `--no-update` schaltet die Pruefung ab.

## Neue Version veroeffentlichen
1. Version in `Cargo.toml` erhoehen, `cargo test --release`
2. `cargo build --release --target x86_64-pc-windows-gnu`
3. GitHub-Release Tag `rust-vX.Y.Z` anlegen, Asset exakt `Auralis-Rust.exe`
4. Quellcode hier in `rust/` aktualisieren
