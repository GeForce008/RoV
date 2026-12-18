#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
// Auralis Rust Stufe 3: Grafik (Schatten/Tag-Nacht/Wasser/MSAA), Menues, Animationen, Sound.
// Eigenstaendiger Performance-Prototyp, das Live-Spiel bleibt unveraendert.
// Steuerung: WASD+Maus, Shift, Space, LMB Schwert, 1 Feuerball 2 Heilung 3 Wirbel, E reden, I Inventar, M Karte, H Hilfe, F1 Editor, F2 Benchmark, F6/F9 Speichern/Laden.
use glam::{Mat4, Vec3};
use std::collections::HashMap;
use std::io::Write as _;
use std::sync::Arc;
use std::time::{Duration, Instant};
use wgpu::util::DeviceExt;
use winit::application::ApplicationHandler;
use winit::event::{DeviceEvent, ElementState, Event, KeyEvent, WindowEvent};
use winit::event_loop::{ActiveEventLoop, ControlFlow, EventLoop};
use winit::keyboard::{KeyCode, PhysicalKey};
use winit::window::{CursorGrabMode, Window, WindowId};

// ---------- Logging: Fehler duerfen nie unsichtbar bleiben ----------
// GUI-Subsystem (kein CMD-Fenster) heisst: Panics/Fehler sieht man sonst gar nicht.
// Deshalb: Log ab der ersten Zeile, Panic-Hook ins Log + Fehlerfenster.
static LOG_PATH: std::sync::OnceLock<std::path::PathBuf> = std::sync::OnceLock::new();
static LOG_LOCK: std::sync::Mutex<()> = std::sync::Mutex::new(());

fn init_logging() -> std::path::PathBuf {
    let mut candidates: Vec<std::path::PathBuf> = Vec::new();
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() { candidates.push(dir.join("auralis-rust.log")); }
    }
    candidates.push(std::env::temp_dir().join("auralis-rust.log"));
    candidates.push(std::path::PathBuf::from("auralis-rust.log"));
    for path in &candidates {
        if std::fs::File::create(path).is_ok() {
            let _ = LOG_PATH.set(path.clone());
            return path.clone();
        }
    }
    let fallback = candidates.into_iter().next().unwrap_or_else(|| "auralis-rust.log".into());
    let _ = LOG_PATH.set(fallback.clone());
    fallback
}

fn log_global(msg: &str) {
    println!("{msg}");
    if let Some(path) = LOG_PATH.get() {
        let _guard = LOG_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        if let Ok(mut f) = std::fs::OpenOptions::new().append(true).open(path) {
            let _ = writeln!(f, "{msg}");
            let _ = f.flush();
        }
    }
}

#[cfg(windows)]
fn show_message_box(title: &str, text: &str) {
    #[link(name = "user32")]
    extern "system" {
        fn MessageBoxW(hwnd: *mut std::ffi::c_void, text: *const u16, caption: *const u16, ty: u32) -> i32;
    }
    let to_wide = |t: &str| t.encode_utf16().chain(std::iter::once(0)).collect::<Vec<u16>>();
    let (text_w, title_w) = (to_wide(text), to_wide(title));
    unsafe { MessageBoxW(std::ptr::null_mut(), text_w.as_ptr(), title_w.as_ptr(), 0x10); } // MB_ICONERROR
}
#[cfg(not(windows))]
fn show_message_box(title: &str, text: &str) { eprintln!("[{title}] {text}"); }

fn fatal(title: &str, msg: &str) {
    log_global(&format!("FEHLER: {msg}"));
    let log_hint = LOG_PATH.get().map(|p| format!("\n\nDetails stehen in der Log-Datei:\n{}", p.display()))
        .unwrap_or_default();
    show_message_box(title, &format!("{msg}{log_hint}"));
}

fn install_panic_hook() {
    std::panic::set_hook(Box::new(|info| {
        let payload = if let Some(s) = info.payload().downcast_ref::<&str>() { s.to_string() }
            else if let Some(s) = info.payload().downcast_ref::<String>() { s.clone() }
            else { "unbekannter Fehler".to_string() };
        let loc = info.location().map(|l| format!(" ({}:{})", l.file(), l.line())).unwrap_or_default();
        fatal("Auralis Rust - Fehler",
            &format!("Das Programm ist abgestuerzt:\n{payload}{loc}\n\nBitte die Log-Datei an Muse schicken."));
    }));
}

// ---------- Basis-Typen ----------
#[repr(C)]
#[derive(Clone, Copy, bytemuck::Pod, bytemuck::Zeroable)]
struct Vertex { pos: [f32; 3], normal: [f32; 3], uv: [f32; 2], color: [f32; 3] }

#[repr(C)]
#[derive(Clone, Copy, bytemuck::Pod, bytemuck::Zeroable)]
struct Instance { cols: [[f32; 4]; 4], color: [f32; 3], _pad: f32 }
impl Instance {
    fn new(m: Mat4, color: [f32; 3]) -> Self { Self { cols: m.to_cols_array_2d(), color, _pad: 0.0 } }
    fn identity() -> Self { Self::new(Mat4::IDENTITY, [1.0, 1.0, 1.0]) }
}

#[repr(C)]
#[derive(Clone, Copy, bytemuck::Pod, bytemuck::Zeroable)]
struct Uniforms {
    view_proj: [[f32; 4]; 4],
    light_view_proj: [[f32; 4]; 4],
    cam_pos: [f32; 3], time: f32,
    sun_dir: [f32; 3], fog_far: f32,
    fog_color: [f32; 3], fog_near: f32,
    sun_color: [f32; 3], ambient: f32,
    sky_color: [f32; 3], shadow_strength: f32,
    resolution: [f32; 2], exposure: f32, fog_density: f32,
}

const MAT_GRASS: usize = 0;
const MAT_COBBLE: usize = 1;
const MAT_DIRT: usize = 2;
const MAT_PLASTER: usize = 3;
const MAT_BRICK: usize = 4;
const MAT_STONE: usize = 5;
const MAT_PLANKS: usize = 6;
const MAT_ROOF: usize = 7;
const MAT_WATER: usize = 8;
const MAT_COUNT: usize = 9;
const TEX_BYTES: [&[u8]; MAT_COUNT] = [
    include_bytes!("../assets/grass_diff.jpg"),
    include_bytes!("../assets/cobble_diff.jpg"),
    include_bytes!("../assets/dirt_diff.jpg"),
    include_bytes!("../assets/plaster_diff.jpg"),
    include_bytes!("../assets/brick_diff.jpg"),
    include_bytes!("../assets/stone_diff.jpg"),
    include_bytes!("../assets/planks_diff.jpg"),
    include_bytes!("../assets/roof_diff.jpg"),
    include_bytes!("../assets/stone_diff.jpg"), // Wasser: Wellen kommen aus dem Shader
];

struct Rng(u64);
impl Rng {
    fn next(&mut self) -> u64 { self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407); self.0 >> 11 }
    fn f32(&mut self) -> f32 { (self.next() % 100_000) as f32 / 100_000.0 }
    fn range(&mut self, a: f32, b: f32) -> f32 { a + self.f32() * (b - a) }
    fn pick<'a, T>(&mut self, v: &'a [T]) -> &'a T { &v[(self.next() as usize) % v.len()] }
}

// ---------- Mesh-Builder ----------
#[derive(Default)]
struct Builder { verts: Vec<Vertex>, idx: Vec<u32> }
impl Builder {
    fn quad(&mut self, p: [Vec3; 4], n: Vec3, uv_scale: f32, color: [f32; 3]) {
        let base = self.verts.len() as u32;
        let uvs = [[0.0, 0.0], [uv_scale, 0.0], [uv_scale, uv_scale], [0.0, uv_scale]];
        for i in 0..4 { self.verts.push(Vertex { pos: p[i].into(), normal: n.into(), uv: uvs[i], color }); }
        self.idx.extend_from_slice(&[base, base + 1, base + 2, base, base + 2, base + 3]);
    }
    fn tri(&mut self, p: [Vec3; 3], n: Vec3, color: [f32; 3]) {
        let base = self.verts.len() as u32;
        let uvs = [[0.0, 0.0], [1.0, 0.0], [0.5, 1.0]];
        for i in 0..3 { self.verts.push(Vertex { pos: p[i].into(), normal: n.into(), uv: uvs[i], color }); }
        self.idx.extend_from_slice(&[base, base + 1, base + 2]);
    }
    // Achsenparallele Box, Mittelpunkt c, Groesse s. uv je Meter/4.
    fn bx(&mut self, c: Vec3, s: Vec3, color: [f32; 3]) {
        let h = s * 0.5;
        let (x0, x1, y0, y1, z0, z1) = (c.x - h.x, c.x + h.x, c.y - h.y, c.y + h.y, c.z - h.z, c.z + h.z);
        let u = |a: f32| (a / 4.0).max(0.25);
        self.quad([Vec3::new(x0,y1,z1),Vec3::new(x1,y1,z1),Vec3::new(x1,y1,z0),Vec3::new(x0,y1,z0)], Vec3::Y, u(s.x), color);
        self.quad([Vec3::new(x0,y0,z0),Vec3::new(x1,y0,z0),Vec3::new(x1,y0,z1),Vec3::new(x0,y0,z1)], -Vec3::Y, u(s.x), color);
        self.quad([Vec3::new(x0,y0,z1),Vec3::new(x1,y0,z1),Vec3::new(x1,y1,z1),Vec3::new(x0,y1,z1)], Vec3::Z, u(s.x), color);
        self.quad([Vec3::new(x1,y0,z0),Vec3::new(x0,y0,z0),Vec3::new(x0,y1,z0),Vec3::new(x1,y1,z0)], -Vec3::Z, u(s.x), color);
        self.quad([Vec3::new(x1,y0,z1),Vec3::new(x1,y0,z0),Vec3::new(x1,y1,z0),Vec3::new(x1,y1,z1)], Vec3::X, u(s.z), color);
        self.quad([Vec3::new(x0,y0,z0),Vec3::new(x0,y0,z1),Vec3::new(x0,y1,z1),Vec3::new(x0,y1,z0)], -Vec3::X, u(s.z), color);
    }
    // Satteldach: First entlang X, Basis bei y0, Hoehe h, Ueberstand.
    fn roof(&mut self, c: Vec3, w: f32, d: f32, y0: f32, h: f32, along_x: bool, color: [f32; 3]) {
        let (hw, hd) = (w / 2.0 + 0.5, d / 2.0 + 0.5);
        let p = |x: f32, y: f32, z: f32| if along_x { Vec3::new(c.x + x, y, c.z + z) } else { Vec3::new(c.x + z, y, c.z + x) };
        let n1 = Vec3::new(0.0, hd, h).normalize();
        let n2 = Vec3::new(0.0, hd, -h).normalize();
        let (na, nb) = if along_x { (n1, n2) } else { (Vec3::new(n1.z, n1.y, 0.0), Vec3::new(n2.z, n2.y, 0.0)) };
        self.quad([p(-hw,y0,hd), p(hw,y0,hd), p(hw,y0+h,0.0), p(-hw,y0+h,0.0)], na, w/4.0, color);
        self.quad([p(hw,y0,-hd), p(-hw,y0,-hd), p(-hw,y0+h,0.0), p(hw,y0+h,0.0)], nb, w/4.0, color);
        // Giebel-Dreiecke (Wandfarbe wird ueber color des Aufrufers nicht getrennt; dunkler Ton ok)
        let g = [color[0]*0.85, color[1]*0.85, color[2]*0.85];
        self.tri([p(hw-0.5,y0,-hd+0.5), p(hw-0.5,y0,hd-0.5), p(hw-0.5,y0+h,0.0)], if along_x {Vec3::X} else {Vec3::Z}, g);
        self.tri([p(-hw+0.5,y0,hd-0.5), p(-hw+0.5,y0,-hd+0.5), p(-hw+0.5,y0+h,0.0)], if along_x {-Vec3::X} else {-Vec3::Z}, g);
    }
    fn cylinder(&mut self, c: Vec3, r: f32, h: f32, seg: usize, color: [f32; 3]) {
        for i in 0..seg {
            let a0 = i as f32 / seg as f32 * std::f32::consts::TAU;
            let a1 = (i + 1) as f32 / seg as f32 * std::f32::consts::TAU;
            let (s0, c0, s1, c1) = (a0.sin(), a0.cos(), a1.sin(), a1.cos());
            let n = Vec3::new((s0+s1)/2.0, 0.0, (c0+c1)/2.0).normalize();
            self.quad([
                Vec3::new(c.x + r*s0, c.y, c.z + r*c0), Vec3::new(c.x + r*s1, c.y, c.z + r*c1),
                Vec3::new(c.x + r*s1, c.y + h, c.z + r*c1), Vec3::new(c.x + r*s0, c.y + h, c.z + r*c0)], n, 0.5, color);
        }
        // Deckel
        let top = Vec3::new(c.x, c.y + h, c.z);
        for i in 0..seg {
            let a0 = i as f32 / seg as f32 * std::f32::consts::TAU;
            let a1 = (i + 1) as f32 / seg as f32 * std::f32::consts::TAU;
            self.tri([top, Vec3::new(c.x + r*a1.sin(), c.y+h, c.z + r*a1.cos()), Vec3::new(c.x + r*a0.sin(), c.y+h, c.z + r*a0.cos())], Vec3::Y, color);
        }
    }
    fn cone(&mut self, c: Vec3, r: f32, h: f32, seg: usize, color: [f32; 3]) {
        let tip = Vec3::new(c.x, c.y + h, c.z);
        for i in 0..seg {
            let a0 = i as f32 / seg as f32 * std::f32::consts::TAU;
            let a1 = (i + 1) as f32 / seg as f32 * std::f32::consts::TAU;
            let n = Vec3::new((a0.sin()+a1.sin())/2.0, r/h, (a0.cos()+a1.cos())/2.0).normalize();
            self.tri([Vec3::new(c.x + r*a0.sin(), c.y, c.z + r*a0.cos()), Vec3::new(c.x + r*a1.sin(), c.y, c.z + r*a1.cos()), tip], n, color);
        }
    }
    fn sphere(&mut self, c: Vec3, r: f32, color: [f32; 3]) {
        let (rings, seg) = (6usize, 10usize);
        for ri in 0..rings {
            let t0 = ri as f32 / rings as f32 * std::f32::consts::PI;
            let t1 = (ri + 1) as f32 / rings as f32 * std::f32::consts::PI;
            for si in 0..seg {
                let a0 = si as f32 / seg as f32 * std::f32::consts::TAU;
                let a1 = (si + 1) as f32 / seg as f32 * std::f32::consts::TAU;
                let pt = |t: f32, a: f32| Vec3::new(c.x + r*t.sin()*a.sin(), c.y + r*t.cos(), c.z + r*t.sin()*a.cos());
                let n = (pt((t0+t1)/2.0, (a0+a1)/2.0) - c).normalize_or_zero();
                self.quad([pt(t1,a0), pt(t1,a1), pt(t0,a1), pt(t0,a0)], n, 0.3, color);
            }
        }
    }
}

// ---------- Welt: ganz Auralis, 1326 m ----------
const WORLD_HALF: f32 = 663.0; // 1326 x 1326 m
const CHUNK: f32 = 110.5;
const CHUNKS_PER_ROW: usize = 12; // 12*110.5 = 1326 m
const WATER_Y: f32 = 0.4;

#[derive(Clone)]
struct Place { name: &'static str, x: f32, z: f32, radius: f32, houses: usize, kind: &'static str }
const PLACES: &[Place] = &[
    Place { name: "Grauwacht", x: 0.0, z: 40.0, radius: 95.0, houses: 54, kind: "stadt" },
    Place { name: "Salzhafen", x: -470.0, z: 210.0, radius: 70.0, houses: 30, kind: "hafen" },
    Place { name: "Sturmblick", x: 430.0, z: -260.0, radius: 65.0, houses: 26, kind: "berg" },
    Place { name: "Yumara", x: 260.0, z: 430.0, radius: 70.0, houses: 28, kind: "wueste" },
    Place { name: "Festung Sturmwacht", x: 90.0, z: -430.0, radius: 60.0, houses: 10, kind: "festung" },
    Place { name: "Auralia", x: -260.0, z: -360.0, radius: 85.0, houses: 42, kind: "stadt" },
    Place { name: "Stillsee-Dorf", x: -330.0, z: -40.0, radius: 50.0, houses: 16, kind: "dorf" },
    Place { name: "Frostwacht", x: 480.0, z: 120.0, radius: 45.0, houses: 14, kind: "frost" },
];
fn place_height(pl: &Place) -> f32 {
    match pl.kind { "hafen" => 2.0, "berg" => 26.0, "wueste" => 4.0, "festung" => 18.0, "frost" => 14.0, _ => 5.0 }
}
fn smoothstep(a: f32, b: f32, x: f32) -> f32 { let t = ((x - a) / (b - a)).clamp(0.0, 1.0); t * t * (3.0 - 2.0 * t) }
fn noise2(x: f32, z: f32) -> f32 {
    // Deterministisches Wert-Rauschen (keine externe Crate noetig)
    let xi = x.floor(); let zi = z.floor();
    let (xf, zf) = (x - xi, z - zi);
    let h = |a: f32, b: f32| { let v = (a * 127.1 + b * 311.7).sin() * 43758.5453; v - v.floor() };
    let (u, v) = (xf * xf * (3.0 - 2.0 * xf), zf * zf * (3.0 - 2.0 * zf));
    h(xi, zi) * (1.0-u) * (1.0-v) + h(xi+1.0, zi) * u * (1.0-v) + h(xi, zi+1.0) * (1.0-u) * v + h(xi+1.0, zi+1.0) * u * v
}
fn terrain_height(x: f32, z: f32) -> f32 {
    let mut h = 3.0 + noise2(x * 0.006, z * 0.006) * 9.0 + noise2(x * 0.025, z * 0.025) * 2.2;
    // Ost-/Nordberge
    h += smoothstep(260.0, 650.0, x) * (26.0 + noise2(x*0.01, z*0.01) * 34.0);
    h += smoothstep(-330.0, -650.0, z) * (18.0 + noise2(x*0.012+9.0, z*0.012) * 26.0);
    // Westkueste + Stillsee absenken (Wasser)
    h -= smoothstep(-430.0, -640.0, x) * 14.0;
    let lake = Vec3::new(x + 360.0, 0.0, z + 90.0).length();
    h -= (1.0 - smoothstep(40.0, 130.0, lake)) * 11.0;
    let river = (z - (x * 0.35 - 60.0)).abs();
    h -= (1.0 - smoothstep(4.0, 26.0, river)) * 4.5;
    // Orte einebnen
    for pl in PLACES {
        let d = Vec3::new(x - pl.x, 0.0, z - pl.z).length();
        let t = 1.0 - smoothstep(pl.radius * 0.55, pl.radius, d);
        h = h * (1.0 - t) + place_height(pl) * t;
    }
    h
}
fn biome_color(x: f32, z: f32, h: f32) -> [f32; 3] {
    if h < WATER_Y + 0.7 { return [0.76, 0.68, 0.48]; }                    // Sand/Ufer
    if z > 300.0 && x > 60.0 { return [0.82, 0.66, 0.42]; }               // Wueste Yumara
    if h > 34.0 { return [0.92, 0.94, 0.97]; }                             // Schnee
    if h > 22.0 { return [0.48, 0.47, 0.5]; }                              // Fels
    if x > 330.0 && z > 40.0 { return [0.78, 0.84, 0.88]; }                // Frost
    let n = noise2(x * 0.03, z * 0.03);
    [0.32 + n * 0.16, 0.52 + n * 0.2, 0.24 + n * 0.1]                     // Wiese/Wald
}
fn zone_name(x: f32, z: f32) -> &'static str {
    for pl in PLACES { if Vec3::new(x-pl.x,0.0,z-pl.z).length() < pl.radius { return pl.name; } }
    if x < -520.0 { "Westmeer" } else if Vec3::new(x+360.0,0.0,z+90.0).length() < 110.0 { "Stillsee" }
    else if x > 330.0 && z < -80.0 { "Sturmberge" } else if z > 320.0 && x > 40.0 { "Sandmeer von Yumara" }
    else if z < -420.0 { "Nordlande" } else if x > 380.0 { "Ostlande" } else { "Wildnis von Auralis" }
}

#[derive(Default)]
struct ChunkData {
    center: Vec3,
    meshes: HashMap<usize, Builder>,
    trees: Vec<Instance>,
    rocks: Vec<Instance>,
}
#[derive(Clone)]
struct NpcDef { name: &'static str, role: &'static str, pos: Vec3, color: [f32;3], home: Vec3 }
struct World {
    chunks: Vec<ChunkData>,
    colliders: Vec<(Vec3, Vec3)>,
    npcs: Vec<NpcDef>,
    enemy_spawns: Vec<(Vec3, u8)>, // pos, art 0 Wolf 1 Goblin 2 Skelett 3 Baer
    herbs: Vec<Vec3>,
    house_count: usize,
    tree_count: usize,
}
fn chunk_index(x: f32, z: f32) -> usize {
    let cx = (((x + WORLD_HALF) / CHUNK).floor() as i32).clamp(0, CHUNKS_PER_ROW as i32 - 1) as usize;
    let cz = (((z + WORLD_HALF) / CHUNK).floor() as i32).clamp(0, CHUNKS_PER_ROW as i32 - 1) as usize;
    cz * CHUNKS_PER_ROW + cx
}
fn visible_chunks(cam: Vec3, radius: f32, centers: &[Vec3]) -> Vec<usize> {
    centers.iter().enumerate()
        .filter(|(_, c)| Vec3::new(c.x - cam.x, 0.0, c.z - cam.z).length() < radius + CHUNK * 0.75)
        .map(|(i, _)| i).collect()
}
fn near_road(x: f32, z: f32) -> bool {
    // Strassen Grauwacht <-> Orte (Linienabstand)
    let a = Vec3::new(0.0, 0.0, 40.0);
    for pl in PLACES.iter().skip(1) {
        let b = Vec3::new(pl.x, 0.0, pl.z);
        let p = Vec3::new(x, 0.0, z);
        let ab = b - a; let t = ((p - a).dot(ab) / ab.length_squared()).clamp(0.0, 1.0);
        if (p - (a + ab * t)).length() < 7.0 { return true; }
    }
    false
}

fn build_world() -> World {
    let mut rng = Rng(0xA0A1_2026_1218);
    let mut chunks: Vec<ChunkData> = (0..CHUNKS_PER_ROW * CHUNKS_PER_ROW).map(|i| {
        let cx = (i % CHUNKS_PER_ROW) as f32; let cz = (i / CHUNKS_PER_ROW) as f32;
        ChunkData { center: Vec3::new(-WORLD_HALF + cx * CHUNK + CHUNK / 2.0, 0.0, -WORLD_HALF + cz * CHUNK + CHUNK / 2.0), ..Default::default() }
    }).collect();
    let mut colliders = Vec::new();
    // Terrain je Chunk: Hoehennetz 18x18, Biom-Farben, Wasserflaeche
    let seg = 18usize;
    for ch in chunks.iter_mut() {
        let c = ch.center; let (x0, z0) = (c.x - CHUNK/2.0, c.z - CHUNK/2.0);
        let step = CHUNK / seg as f32;
        let b = ch.meshes.entry(MAT_GRASS).or_default();
        for iz in 0..seg { for ix in 0..seg {
            let (xa, za) = (x0 + ix as f32 * step, z0 + iz as f32 * step);
            let pt = |x: f32, z: f32| Vec3::new(x, terrain_height(x, z), z);
            let (p00, p10, p11, p01) = (pt(xa,za), pt(xa+step,za), pt(xa+step,za+step), pt(xa,za+step));
            let n = (p10-p00).cross(p01-p00).normalize_or_zero();
            let n = if n.y < 0.0 { -n } else { n };
            let col = biome_color(xa+step/2.0, za+step/2.0, (p00.y+p11.y)/2.0);
            // quad() nutzt eine UV-Skala; hier direkt Vertices fuer Welt-UV
            let base = b.verts.len() as u32;
            for (p, uv) in [(p01,[xa/6.0,(za+step)/6.0]), (p11,[(xa+step)/6.0,(za+step)/6.0]),
                            (p10,[(xa+step)/6.0,za/6.0]), (p00,[xa/6.0,za/6.0])] {
                b.verts.push(Vertex { pos: p.into(), normal: n.into(), uv, color: col });
            }
            b.idx.extend_from_slice(&[base, base+1, base+2, base, base+2, base+3]);
        }}
        // Wasser (eigene transparente Pipeline, Wellen/Spekular im Shader; Blau-Kanal >1 = Marker)
        ch.meshes.entry(MAT_WATER).or_default().quad(
            [Vec3::new(c.x-CHUNK/2.0,WATER_Y,c.z+CHUNK/2.0), Vec3::new(c.x+CHUNK/2.0,WATER_Y,c.z+CHUNK/2.0),
             Vec3::new(c.x+CHUNK/2.0,WATER_Y,c.z-CHUNK/2.0), Vec3::new(c.x-CHUNK/2.0,WATER_Y,c.z-CHUNK/2.0)],
            Vec3::Y, 20.0, [0.18, 0.45, 1.45]);
    }
    let add_box = |chunks: &mut Vec<ChunkData>, mat: usize, c: Vec3, s: Vec3, color: [f32;3]| {
        let i = chunk_index(c.x, c.z);
        chunks[i].meshes.entry(mat).or_default().bx(c, s, color);
    };
    // Strassen von Grauwacht zu allen Orten, dem Terrain folgend
    let hub = Vec3::new(0.0, 0.0, 40.0);
    for pl in PLACES.iter().skip(1) {
        let target = Vec3::new(pl.x, 0.0, pl.z);
        let dist = (target - hub).length(); let steps = (dist / 9.0) as usize;
        for i in 0..=steps {
            let p = hub + (target - hub) * (i as f32 / steps as f32);
            let y = terrain_height(p.x, p.z);
            if y < WATER_Y + 0.3 { continue; }
            // Rotiertes Strassenstueck in Fahrtrichtung (Top-Quad)
            let dir = (target - hub).normalize();
            let side = Vec3::new(-dir.z, 0.0, dir.x) * 3.4;
            let fwd = dir * 5.2;
            let pt = |q: Vec3| Vec3::new(q.x, terrain_height(q.x, q.z) + 0.09, q.z);
            let ci = chunk_index(p.x, p.z);
            chunks[ci].meshes.entry(MAT_DIRT).or_default().quad(
                [pt(p - fwd + side), pt(p + fwd + side), pt(p + fwd - side), pt(p - fwd - side)],
                Vec3::Y, 2.2, [0.72,0.62,0.48]);
        }
    }
    // Orte: Platz, Haeuser, Spezialgebaeude, Mauern/Tuerme, Laternen, Staende
    let wall_mats = [MAT_PLASTER, MAT_BRICK, MAT_PLASTER, MAT_STONE];
    let wall_tints = [[1.0,0.95,0.85],[0.95,0.85,0.75],[1.0,1.0,0.95],[0.9,0.82,0.7],[0.98,0.9,0.8]];
    let roof_tints = [[0.75,0.35,0.3],[0.6,0.3,0.28],[0.45,0.4,0.42],[0.7,0.45,0.32],[0.35,0.45,0.6]];
    let mut house_count = 0usize;
    for pl in PLACES {
        let gy = place_height(pl);
        add_box(&mut chunks, MAT_COBBLE, Vec3::new(pl.x, gy + 0.05, pl.z), Vec3::new(34.0, 0.1, 34.0), [0.85,0.84,0.86]);
        // Brunnen
        {
            let ci = chunk_index(pl.x, pl.z);
            let b = chunks[ci].meshes.entry(MAT_STONE).or_default();
            b.cylinder(Vec3::new(pl.x, gy, pl.z), 3.0, 1.1, 14, [0.85,0.85,0.88]);
            b.cylinder(Vec3::new(pl.x, gy, pl.z), 0.45, 3.2, 8, [0.8,0.8,0.83]);
            colliders.push((Vec3::new(pl.x-3.0,gy,pl.z-3.0), Vec3::new(pl.x+3.0,gy+1.1,pl.z+3.0)));
        }
        let mut placed = 0usize; let mut tries = 0;
        while placed < pl.houses && tries < pl.houses * 30 {
            tries += 1;
            let a = rng.range(0.0, std::f32::consts::TAU);
            let r = rng.range(24.0, pl.radius * 0.92);
            let (x, z) = (pl.x + a.cos()*r, pl.z + a.sin()*r);
            if near_road(x, z) && r > 30.0 { continue; }
            let w = rng.range(7.0, 12.0); let d = rng.range(7.0, 11.0);
            let floors = if rng.f32() < 0.4 { 2.0 } else { 1.0 };
            let h = 3.2 * floors + rng.range(0.0, 0.8);
            let y = terrain_height(x, z);
            let mat = *rng.pick(&wall_mats); let tint = *rng.pick(&wall_tints);
            add_box(&mut chunks, mat, Vec3::new(x, y + h/2.0, z), Vec3::new(w, h, d), tint);
            add_box(&mut chunks, MAT_PLANKS, Vec3::new(x, y + 0.4, z), Vec3::new(w+0.15, 0.8, d+0.15), [0.55,0.42,0.3]);
            add_box(&mut chunks, MAT_PLANKS, Vec3::new(x, y + h - 0.15, z), Vec3::new(w+0.2, 0.3, d+0.2), [0.5,0.38,0.27]);
            let ci = chunk_index(x, z);
            chunks[ci].meshes.entry(MAT_ROOF).or_default().roof(Vec3::new(x,0.0,z), w, d, y + h, rng.range(2.0,3.4), rng.f32()<0.5, *rng.pick(&roof_tints));
            add_box(&mut chunks, MAT_PLANKS, Vec3::new(x, y + 1.1, z + d/2.0 + 0.06), Vec3::new(1.2, 2.2, 0.12), [0.45,0.32,0.2]);
            for fx in [-w/4.0, w/4.0] { for fy in 0..floors as i32 {
                add_box(&mut chunks, MAT_PLANKS, Vec3::new(x+fx, y + 1.9 + fy as f32*3.2, z + d/2.0 + 0.06), Vec3::new(1.0,1.2,0.1), [1.0,0.85,0.45]);
            }}
            add_box(&mut chunks, MAT_BRICK, Vec3::new(x + w/4.0, y + h + 2.0, z), Vec3::new(0.8,2.2,0.8), [0.8,0.7,0.65]);
            colliders.push((Vec3::new(x-w/2.0,y,z-d/2.0), Vec3::new(x+w/2.0,y+h,z+d/2.0)));
            placed += 1; house_count += 1;
        }
        // Spezial: Kirche/Gildenhalle/Turm je Ort
        let (sx, sz) = (pl.x - 26.0, pl.z - 24.0); let sy = terrain_height(sx, sz);
        add_box(&mut chunks, MAT_STONE, Vec3::new(sx, sy + 5.0, sz), Vec3::new(15.0, 10.0, 22.0), [0.9,0.88,0.85]);
        chunks[chunk_index(sx,sz)].meshes.entry(MAT_ROOF).or_default().roof(Vec3::new(sx,0.0,sz), 22.0, 15.0, sy+10.0, 4.5, false, [0.4,0.42,0.5]);
        add_box(&mut chunks, MAT_STONE, Vec3::new(sx, sy + 12.0, sz + 13.0), Vec3::new(6.5, 24.0, 6.5), [0.92,0.9,0.87]);
        chunks[chunk_index(sx,sz+13.0)].meshes.entry(MAT_ROOF).or_default().cone(Vec3::new(sx, sy+24.0, sz+13.0), 4.8, 8.0, 4, [0.35,0.38,0.48]);
        colliders.push((Vec3::new(sx-7.5,sy,sz-11.0), Vec3::new(sx+7.5,sy+10.0,sz+11.0)));
        // Marktstaende + Laternen
        for i in 0..8 {
            let a = i as f32 / 8.0 * std::f32::consts::TAU;
            let (x, z) = (pl.x + a.cos()*14.0, pl.z + a.sin()*14.0);
            add_box(&mut chunks, MAT_PLANKS, Vec3::new(x, gy + 1.0, z), Vec3::new(3.4,2.0,2.2), [0.7,0.55,0.38]);
            let cols = [[0.85,0.3,0.3],[0.3,0.5,0.85],[0.35,0.7,0.4],[0.9,0.75,0.3]];
            chunks[chunk_index(x,z)].meshes.entry(MAT_PLANKS).or_default().roof(Vec3::new(x,0.0,z), 3.8, 2.8, gy+2.4, 1.0, true, cols[i%4]);
            colliders.push((Vec3::new(x-1.7,gy,z-1.1), Vec3::new(x+1.7,gy+2.4,z+1.1)));
            let (lx, lz) = (pl.x + a.cos()*20.0, pl.z + a.sin()*20.0);
            let b = chunks[chunk_index(lx,lz)].meshes.entry(MAT_PLANKS).or_default();
            b.cylinder(Vec3::new(lx, gy, lz), 0.09, 3.6, 6, [0.25,0.22,0.2]);
            b.bx(Vec3::new(lx, gy+3.8, lz), Vec3::new(0.45,0.55,0.45), [1.0,0.8,0.4]);
        }
        // Hafen: Stege + Schiffe; Festung: Ringmauer + Tuerme
        if pl.kind == "hafen" {
            for i in 0..4 {
                let z = pl.z - 30.0 + i as f32 * 20.0;
                add_box(&mut chunks, MAT_PLANKS, Vec3::new(pl.x - 55.0, 1.0, z), Vec3::new(46.0, 0.5, 4.0), [0.6,0.48,0.34]);
                add_box(&mut chunks, MAT_PLANKS, Vec3::new(pl.x - 82.0, 2.2, z + 6.0), Vec3::new(16.0, 3.0, 5.0), [0.5,0.38,0.26]);
                chunks[chunk_index(pl.x-82.0,z+6.0)].meshes.entry(MAT_PLANKS).or_default()
                    .cylinder(Vec3::new(pl.x-82.0, 3.5, z+6.0), 0.25, 11.0, 7, [0.45,0.35,0.24]);
                add_box(&mut chunks, MAT_PLASTER, Vec3::new(pl.x - 82.0, 10.0, z + 6.3), Vec3::new(7.0, 6.0, 0.15), [0.95,0.93,0.88]);
            }
        }
        if pl.kind == "festung" || pl.kind == "stadt" {
            let rr = pl.radius * 0.98;
            for i in 0..28 {
                let a = i as f32 / 28.0 * std::f32::consts::TAU;
                let (x, z) = (pl.x + a.cos()*rr, pl.z + a.sin()*rr);
                if near_road(x, z) { continue; } // Tor-Luecke an der Strasse
                let y = terrain_height(x, z);
                add_box(&mut chunks, MAT_STONE, Vec3::new(x, y + 3.5, z), Vec3::new(9.0, 7.0, 2.4), [0.82,0.82,0.85]);
                if i % 4 == 0 {
                    let b = chunks[chunk_index(x,z)].meshes.entry(MAT_STONE).or_default();
                    b.cylinder(Vec3::new(x, y, z), 4.0, 11.0, 12, [0.85,0.85,0.88]);
                    chunks[chunk_index(x,z)].meshes.entry(MAT_ROOF).or_default().cone(Vec3::new(x, y+11.0, z), 4.8, 4.2, 12, [0.5,0.32,0.3]);
                    colliders.push((Vec3::new(x-4.0,y,z-4.0), Vec3::new(x+4.0,y+11.0,z+4.0)));
                }
            }
        }
    }
    // Baeume/Felsen als Instanzen, Biom-abhaengig
    let mut tree_count = 0usize;
    for _ in 0..9000 {
        let x = rng.range(-650.0, 650.0); let z = rng.range(-650.0, 650.0);
        let h = terrain_height(x, z);
        if h < WATER_Y + 0.8 || h > 30.0 { continue; }
        if z > 320.0 && x > 40.0 && rng.f32() < 0.92 { continue; } // Wueste fast leer
        if near_road(x, z) { continue; }
        if PLACES.iter().any(|pl| Vec3::new(x-pl.x,0.0,z-pl.z).length() < pl.radius * 0.8) && rng.f32() < 0.9 { continue; }
        let s = rng.range(0.8, 1.7);
        let m = Mat4::from_translation(Vec3::new(x, h - 0.2, z))
            * Mat4::from_rotation_y(rng.range(0.0, std::f32::consts::TAU)) * Mat4::from_scale(Vec3::splat(s));
        let g = rng.range(0.7, 1.2);
        let tint = if h > 18.0 { [0.75, 0.85, 0.9] } else { [g, g, g] };
        chunks[chunk_index(x, z)].trees.push(Instance::new(m, tint));
        tree_count += 1;
    }
    for _ in 0..1600 {
        let x = rng.range(-650.0, 650.0); let z = rng.range(-650.0, 650.0);
        let h = terrain_height(x, z);
        if h < WATER_Y { continue; }
        let s = rng.range(0.5, 2.6);
        let m = Mat4::from_translation(Vec3::new(x, h + s*0.3, z))
            * Mat4::from_rotation_y(rng.range(0.0, std::f32::consts::TAU)) * Mat4::from_scale(Vec3::new(s, s*0.7, s));
        chunks[chunk_index(x, z)].rocks.push(Instance::new(m, [0.85,0.85,0.88]));
    }
    // NPCs mit Namen/Rollen an allen Orten
    let names: &[(&str,&str)] = &[("Buergermeisterin Ilse","Questgeberin"),("Schmied Bram","Schmied"),("Haendlerin Mira","Haendlerin"),
        ("Wache Ilse","Stadtwache"),("Fischerin Lina","Fischerin"),("Kapitaen Rurik","Kapitaen"),("Alchemistin Sanna","Alchemistin"),
        ("Jaeger Finn","Jaeger"),("Barbierin Noor","Barbierin"),("Stallmeisterin Pia","Stallmeisterin"),("Lagerverwalterin Ada","Lager"),
        ("Priesterin Elin","Priesterin"),("Gildenmeister Korv","Gilde"),("Wirtin Hanne","Wirtin"),("Magier Thalos","Magier"),
        ("Kundschafterin Yara","Kundschafterin")];
    let cols = [[0.75,0.35,0.3],[0.35,0.5,0.8],[0.4,0.65,0.4],[0.85,0.7,0.35],[0.6,0.45,0.75],[0.8,0.6,0.45]];
    let mut npcs = Vec::new();
    for (pi, pl) in PLACES.iter().enumerate() {
        for i in 0..10 {
            let (name, role) = names[(pi * 3 + i) % names.len()];
            let a = rng.range(0.0, std::f32::consts::TAU); let r = rng.range(6.0, 22.0);
            let pos = Vec3::new(pl.x + a.cos()*r, place_height(pl), pl.z + a.sin()*r);
            npcs.push(NpcDef { name, role, pos, color: cols[(pi+i) % cols.len()], home: Vec3::new(pl.x, place_height(pl), pl.z) });
        }
    }
    // Gegner-Spawns in der Wildnis (nicht in Orten)
    let mut enemy_spawns = Vec::new();
    for _ in 0..420 {
        let x = rng.range(-620.0, 620.0); let z = rng.range(-620.0, 620.0);
        let h = terrain_height(x, z);
        if h < WATER_Y + 0.5 { continue; }
        if PLACES.iter().any(|pl| Vec3::new(x-pl.x,0.0,z-pl.z).length() < pl.radius + 25.0) { continue; }
        let art = if h > 24.0 { 2 } else if z > 320.0 { 1 } else if rng.f32() < 0.18 { 3 } else { 0 };
        enemy_spawns.push((Vec3::new(x, h, z), art));
        if enemy_spawns.len() >= 220 { break; }
    }
    // Kraeuter (Quest/Sammeln)
    let mut herbs = Vec::new();
    for _ in 0..160 {
        let x = rng.range(-600.0, 600.0); let z = rng.range(-600.0, 600.0);
        let h = terrain_height(x, z);
        if h > WATER_Y + 0.5 && h < 26.0 { herbs.push(Vec3::new(x, h, z)); }
        if herbs.len() >= 90 { break; }
    }
    World { chunks, colliders, npcs, enemy_spawns, herbs, house_count, tree_count }
}

fn tree_geometry() -> Builder {
    let mut b = Builder::default();
    b.cylinder(Vec3::new(0.0, 0.0, 0.0), 0.28, 2.6, 7, [0.45, 0.33, 0.22]);
    b.cone(Vec3::new(0.0, 2.0, 0.0), 2.1, 3.4, 9, [0.22, 0.45, 0.2]);
    b.cone(Vec3::new(0.0, 3.8, 0.0), 1.6, 3.0, 9, [0.26, 0.52, 0.23]);
    b.cone(Vec3::new(0.0, 5.4, 0.0), 1.05, 2.4, 9, [0.3, 0.58, 0.26]);
    b
}
fn rock_geometry() -> Builder {
    let mut b = Builder::default();
    b.sphere(Vec3::ZERO, 1.0, [0.62, 0.62, 0.65]);
    b
}
fn npc_geometry() -> Builder {
    let mut b = Builder::default();
    b.cylinder(Vec3::new(0.0, 0.0, 0.0), 0.34, 1.05, 9, [1.0, 1.0, 1.0]);       // Koerper (Instanzfarbe)
    b.sphere(Vec3::new(0.0, 1.32, 0.0), 0.24, [0.92, 0.76, 0.62]);              // Kopf
    b.cone(Vec3::new(0.0, 1.48, 0.0), 0.34, 0.42, 9, [0.5, 0.38, 0.25]);         // Hut
    b.bx(Vec3::new(-0.45, 0.75, 0.0), Vec3::new(0.16, 0.7, 0.16), [0.9,0.9,0.9]); // Arme
    b.bx(Vec3::new(0.45, 0.75, 0.0), Vec3::new(0.16, 0.7, 0.16), [0.9,0.9,0.9]);
    b
}


fn enemy_geometry() -> Builder {
    // Wolf/Goblin/Skelett/Baer als eine Figur, Farbe+Skalierung je Art
    let mut b = Builder::default();
    b.bx(Vec3::new(0.0, 0.65, 0.0), Vec3::new(0.62, 0.62, 1.25), [1.0,1.0,1.0]);   // Koerper
    b.bx(Vec3::new(0.0, 0.95, 0.85), Vec3::new(0.45, 0.45, 0.55), [0.92,0.9,0.9]); // Kopf
    b.cone(Vec3::new(-0.16, 1.18, 0.75), 0.11, 0.3, 5, [0.85,0.85,0.85]);          // Ohren/Hoerner
    b.cone(Vec3::new(0.16, 1.18, 0.75), 0.11, 0.3, 5, [0.85,0.85,0.85]);
    for (lx, lz) in [(-0.22,0.45),(0.22,0.45),(-0.22,-0.45),(0.22,-0.45)] {
        b.bx(Vec3::new(lx, 0.25, lz), Vec3::new(0.16, 0.55, 0.16), [0.88,0.88,0.88]);
    }
    b.bx(Vec3::new(0.0, 0.8, -0.8), Vec3::new(0.14, 0.14, 0.55), [0.9,0.9,0.9]);    // Schwanz
    b.bx(Vec3::new(-0.11, 1.0, 1.14), Vec3::new(0.08,0.08,0.03), [1.0,0.15,0.1]);  // Augen
    b.bx(Vec3::new(0.11, 1.0, 1.14), Vec3::new(0.08,0.08,0.03), [1.0,0.15,0.1]);
    b
}
fn sphere_geometry(r: f32, color: [f32;3]) -> Builder { let mut b = Builder::default(); b.sphere(Vec3::ZERO, r, color); b }
fn box_geometry(color: [f32;3]) -> Builder { let mut b = Builder::default(); b.bx(Vec3::ZERO, Vec3::splat(0.55), color); b }
fn herb_geometry() -> Builder {
    let mut b = Builder::default();
    b.cone(Vec3::new(0.0, 0.0, 0.0), 0.42, 0.9, 7, [0.25,0.75,0.3]);
    b.sphere(Vec3::new(0.0, 0.95, 0.0), 0.18, [0.95,0.5,0.85]);
    b
}
fn house_geometry() -> Builder {
    let mut b = Builder::default();
    b.bx(Vec3::new(0.0, 1.8, 0.0), Vec3::new(6.0, 3.6, 5.0), [1.0,0.94,0.84]);
    b.roof(Vec3::ZERO, 6.0, 5.0, 3.6, 2.2, true, [0.72,0.34,0.3]);
    b.bx(Vec3::new(0.0, 1.0, 2.56), Vec3::new(1.1, 2.0, 0.12), [0.45,0.32,0.2]);
    b
}
/// Dynamische Instanzen je Frame (NPCs, Gegner, Projektile, Loot, Kraeuter, Editor)
#[derive(Default)]
struct DynInstances {
    npc: Vec<Instance>, enemy: Vec<Instance>, proj: Vec<Instance>,
    loot: Vec<Instance>, herb: Vec<Instance>, editor_tree: Vec<Instance>,
    editor_rock: Vec<Instance>, editor_house: Vec<Instance>,
    limbs: Vec<Instance>, clouds: Vec<Instance>, player: Vec<Instance>,
}

fn collide(pos: &mut Vec3, radius: f32, colliders: &[(Vec3, Vec3)]) {
    for (min, max) in colliders {
        if pos.x > min.x - radius && pos.x < max.x + radius && pos.z > min.z - radius && pos.z < max.z + radius {
            let push_l = pos.x - (min.x - radius); let push_r = (max.x + radius) - pos.x;
            let push_b = pos.z - (min.z - radius); let push_f = (max.z + radius) - pos.z;
            let m = push_l.min(push_r).min(push_b).min(push_f);
            if m == push_l { pos.x = min.x - radius; }
            else if m == push_r { pos.x = max.x + radius; }
            else if m == push_b { pos.z = min.z - radius; }
            else { pos.z = max.z + radius; }
        }
    }
}

// ---------- Grafik (wgpu) ----------
const SHADER: &str = r#"
struct Uniforms { view_proj: mat4x4<f32>, light_view_proj: mat4x4<f32>,
    cam_pos: vec3<f32>, time: f32, sun_dir: vec3<f32>, fog_far: f32,
    fog_color: vec3<f32>, fog_near: f32, sun_color: vec3<f32>, ambient: f32,
    sky_color: vec3<f32>, shadow_strength: f32, resolution: vec2<f32>,
    exposure: f32, fog_density: f32 };
@group(0) @binding(0) var<uniform> u: Uniforms;
@group(1) @binding(0) var tex: texture_2d<f32>;
@group(1) @binding(1) var samp: sampler;
@group(2) @binding(0) var shadow_map: texture_depth_2d;
@group(2) @binding(1) var shadow_samp: sampler_comparison;
struct VsIn { @location(0) pos: vec3<f32>, @location(1) normal: vec3<f32>,
    @location(2) uv: vec2<f32>, @location(3) color: vec3<f32>,
    @location(4) m0: vec4<f32>, @location(5) m1: vec4<f32>,
    @location(6) m2: vec4<f32>, @location(7) m3: vec4<f32>,
    @location(8) icolor: vec3<f32> };
struct VsOut { @builtin(position) clip: vec4<f32>, @location(0) world: vec3<f32>,
    @location(1) normal: vec3<f32>, @location(2) uv: vec2<f32>, @location(3) color: vec3<f32> };
@vertex fn vs_main(in: VsIn) -> VsOut {
    let model = mat4x4<f32>(in.m0, in.m1, in.m2, in.m3);
    var pos = in.pos;
    // Wind in Baumkronen / Grasfarben: Hoehe ueber 2 m schwingt leicht
    if (in.color.g > in.color.r * 1.35 && pos.y > 2.0) {
        pos.x += sin(u.time * 1.7 + in.m3.x * 0.13 + in.m3.z * 0.17) * 0.045 * (pos.y - 2.0);
    }
    let world = (model * vec4<f32>(pos, 1.0)).xyz;
    var out: VsOut;
    out.clip = u.view_proj * vec4<f32>(world, 1.0);
    out.world = world;
    out.normal = normalize((model * vec4<f32>(in.normal, 0.0)).xyz);
    out.uv = in.uv;
    out.color = in.color * in.icolor;
    return out;
}
@vertex fn vs_shadow(in: VsIn) -> @builtin(position) vec4<f32> {
    let model = mat4x4<f32>(in.m0, in.m1, in.m2, in.m3);
    return u.light_view_proj * model * vec4<f32>(in.pos, 1.0);
}
fn shadow_factor(world: vec3<f32>, normal: vec3<f32>) -> f32 {
    if (u.shadow_strength <= 0.001) { return 1.0; }
    let clip = u.light_view_proj * vec4<f32>(world, 1.0);
    if (clip.w <= 0.0) { return 1.0; }
    let ndc = clip.xyz / clip.w;
    let uv = vec2<f32>(ndc.x * 0.5 + 0.5, 0.5 - ndc.y * 0.5);
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0 || ndc.z < 0.0 || ndc.z > 1.0) { return 1.0; }
    let bias = max(0.0018 * (1.0 - max(dot(normal, normalize(u.sun_dir)), 0.0)), 0.00045);
    let texel = 1.0 / 2048.0;
    var sum = 0.0;
    for (var y = -1; y <= 1; y++) {
        for (var x = -1; x <= 1; x++) {
            sum += textureSampleCompare(shadow_map, shadow_samp,
                uv + vec2<f32>(f32(x) * texel, f32(y) * texel), ndc.z - bias);
        }
    }
    let lit = sum / 9.0;
    return mix(1.0, lit, u.shadow_strength);
}
struct FsIn { @location(0) world: vec3<f32>, @location(1) normal: vec3<f32>,
    @location(2) uv: vec2<f32>, @location(3) color: vec3<f32> };
@fragment fn fs_main(in: FsIn, @builtin(position) frag: vec4<f32>) -> @location(0) vec4<f32> {
    let view_dir = normalize(u.cam_pos - in.world);
    var normal = normalize(in.normal);
    var alpha = 1.0;
    var albedo: vec3<f32>;
    if (in.color.b > 1.2) {
        // Wasser: bewegte Wellen, Fresnel zum Himmel, Sonnen-Glitzer
        let w1 = sin(in.world.x * 0.55 + u.time * 1.35) + sin(in.world.z * 0.42 - u.time * 1.05);
        let w2 = cos(in.world.x * 0.23 - u.time * 0.7) + cos(in.world.z * 0.61 + u.time * 1.6);
        normal = normalize(vec3<f32>(w1 * 0.055, 1.0, w2 * 0.055));
        let fresnel = pow(1.0 - max(dot(normal, view_dir), 0.0), 3.0);
        let deep = vec3<f32>(0.025, 0.16, 0.30);
        let shallow = vec3<f32>(0.10, 0.42, 0.58);
        albedo = mix(deep, shallow, 0.35 + 0.3 * fresnel) + u.sky_color * fresnel * 0.55;
        alpha = 0.80;
    } else {
        albedo = textureSample(tex, samp, in.uv).rgb * in.color;
    }
    let diff = max(dot(normal, normalize(u.sun_dir)), 0.0);
    let shadow = shadow_factor(in.world, normal);
    let hemi = mix(0.55, 1.0, normal.y * 0.5 + 0.5);
    var lit = albedo * (u.ambient * hemi + u.sun_color * diff * shadow);
    // Spekular (Wasser stark, sonst dezent)
    let half_dir = normalize(normalize(u.sun_dir) + view_dir);
    let spec_pow = select(28.0, 180.0, in.color.b > 1.2);
    let spec_amt = select(0.05, 0.85, in.color.b > 1.2);
    lit += u.sun_color * pow(max(dot(normal, half_dir), 0.0), spec_pow) * spec_amt * shadow;
    // Nebel inkl. Hoehenanteil
    let dist = length(in.world - u.cam_pos);
    var fog = smoothstep(u.fog_near, u.fog_far, dist) * u.fog_density;
    fog = clamp(fog + smoothstep(90.0, 0.0, in.world.y) * smoothstep(120.0, 700.0, dist) * 0.18 * u.fog_density, 0.0, 1.0);
    var col = mix(lit, u.fog_color, fog);
    // Post: Exposure, Saettigung, Vignette
    col *= u.exposure;
    let lum = dot(col, vec3<f32>(0.299, 0.587, 0.114));
    col = mix(vec3<f32>(lum), col, 1.12);
    let uv = frag.xy / u.resolution;
    let vig = smoothstep(1.25, 0.35, length(uv - vec2<f32>(0.5)));
    col *= mix(0.78, 1.0, vig);
    return vec4<f32>(col, alpha);
}
"#;
const HUD_SHADER: &str = r#"
@group(0) @binding(0) var tex: texture_2d<f32>;
@group(0) @binding(1) var samp: sampler;
struct VsIn { @location(0) pos: vec2<f32>, @location(1) uv: vec2<f32>, @location(2) color: vec4<f32> };
struct VsOut { @builtin(position) clip: vec4<f32>, @location(0) uv: vec2<f32>, @location(1) color: vec4<f32> };
@vertex fn vs_main(in: VsIn) -> VsOut {
    var out: VsOut;
    out.clip = vec4<f32>(in.pos, 0.0, 1.0);
    out.uv = in.uv; out.color = in.color;
    return out;
}
@fragment fn fs_main(in: VsOut) -> @location(0) vec4<f32> {
    let a = textureSample(tex, samp, in.uv).r;
    return vec4<f32>(in.color.rgb, in.color.a * a);
}
"#;

struct GpuMesh { vbuf: wgpu::Buffer, ibuf: wgpu::Buffer, count: u32 }
struct GpuChunk {
    center: Vec3,
    meshes: Vec<(usize, GpuMesh)>,
    trees: Option<(wgpu::Buffer, u32)>,
    rocks: Option<(wgpu::Buffer, u32)>,
}
struct GlyphInfo { uv: [f32; 4], w: f32, h: f32, xoff: f32, yoff: f32, advance: f32 }

struct RenderParams {
    cam_pos: Vec3, yaw: f32, pitch: f32, time: f32, day_hours: f32,
    settings: Settings, centered_ui: bool,
}
struct Gfx {
    device: wgpu::Device,
    queue: wgpu::Queue,
    adapter_info: String,
    pipeline: wgpu::RenderPipeline,
    pipeline_msaa: wgpu::RenderPipeline,
    water_pipeline: wgpu::RenderPipeline,
    water_pipeline_msaa: wgpu::RenderPipeline,
    shadow_pipeline: wgpu::RenderPipeline,
    shadow_bg: wgpu::BindGroup,
    shadow_view: wgpu::TextureView,
    format: wgpu::TextureFormat,
    msaa_color: Option<(wgpu::TextureView, u32, u32)>,
    hud_pipeline: wgpu::RenderPipeline,
    hud_pipeline_msaa: wgpu::RenderPipeline,
    uniform_buf: wgpu::Buffer,
    uniform_bg: wgpu::BindGroup,
    tex_bgs: Vec<wgpu::BindGroup>,
    identity_inst: wgpu::Buffer,
    chunks: Vec<GpuChunk>,
    tree_mesh: GpuMesh,
    rock_mesh: GpuMesh,
    npc_mesh: GpuMesh,
    enemy_mesh: GpuMesh,
    proj_mesh: GpuMesh,
    loot_mesh: GpuMesh,
    herb_mesh: GpuMesh,
    house_mesh: GpuMesh,
    limb_mesh: GpuMesh,
    cloud_mesh: GpuMesh,
    dyn_bufs: Vec<wgpu::Buffer>, // npc, enemy, proj, loot, herb, ed_tree, ed_rock, ed_house
    dyn_caps: Vec<usize>,
    glyphs: HashMap<char, GlyphInfo>,
    hud_bg: wgpu::BindGroup,
    depth: Option<(wgpu::TextureView, u32, u32, bool)>,
    world: World,
}

fn make_texture(device: &wgpu::Device, queue: &wgpu::Queue, bytes: &[u8], srgb: bool) -> wgpu::TextureView {
    let img = image::load_from_memory(bytes).expect("Textur dekodieren").to_rgba8();
    let (w, h) = img.dimensions();
    let tex = device.create_texture(&wgpu::TextureDescriptor {
        label: None, size: wgpu::Extent3d { width: w, height: h, depth_or_array_layers: 1 },
        mip_level_count: 1, sample_count: 1, dimension: wgpu::TextureDimension::D2,
        format: if srgb { wgpu::TextureFormat::Rgba8UnormSrgb } else { wgpu::TextureFormat::Rgba8Unorm },
        usage: wgpu::TextureUsages::TEXTURE_BINDING | wgpu::TextureUsages::COPY_DST, view_formats: &[],
    });
    queue.write_texture(wgpu::ImageCopyTexture { texture: &tex, mip_level: 0, origin: wgpu::Origin3d::ZERO, aspect: wgpu::TextureAspect::All },
        &img, wgpu::ImageDataLayout { offset: 0, bytes_per_row: Some(4 * w), rows_per_image: Some(h) },
        wgpu::Extent3d { width: w, height: h, depth_or_array_layers: 1 });
    tex.create_view(&wgpu::TextureViewDescriptor::default())
}


fn backend_attempts() -> Vec<(&'static str, wgpu::Backends)> {
    // Reihenfolge mit Fallbacks: Vulkan -> DX12 -> OpenGL. Per AURALIS_BACKEND erzwingbar.
    match std::env::var("AURALIS_BACKEND").unwrap_or_default().to_lowercase().as_str() {
        "vulkan" => vec![("Vulkan", wgpu::Backends::VULKAN)],
        "dx12" | "d3d12" => vec![("DX12", wgpu::Backends::DX12)],
        "gl" | "opengl" => vec![("OpenGL", wgpu::Backends::GL)],
        _ => vec![("Vulkan", wgpu::Backends::VULKAN),
                  ("DX12", wgpu::Backends::DX12),
                  ("OpenGL", wgpu::Backends::GL)],
    }
}

impl Gfx {
    // WICHTIG: Adapter muss von derselben wgpu-Instanz kommen wie die Surface.
    // Frueher wurde hier eine zweite Instanz gebaut und der Adapter gegen die
    // fremde Surface angefragt -> auf Windows keine GPU -> unsichtbarer Absturz.
    async fn new(adapter: wgpu::Adapter, format: wgpu::TextureFormat) -> Result<Self, String> {
        let info = adapter.get_info();
        let adapter_info = format!("{} ({:?}, Treiber {})", info.name, info.backend, info.driver);
        log_global(&format!("GPU-Adapter: {adapter_info}"));
        let mut last_err = String::new();
        let mut device_queue = None;
        for (name, limits) in [("Standard", wgpu::Limits::default()),
                               ("Downlevel", wgpu::Limits::downlevel_defaults()),
                               ("Adapter", adapter.limits())] {
            match adapter.request_device(&wgpu::DeviceDescriptor {
                label: None, required_features: wgpu::Features::empty(),
                required_limits: limits, memory_hints: wgpu::MemoryHints::Performance,
            }, None).await {
                Ok(dq) => { log_global(&format!("GPU-Device erstellt (Limits: {name})")); device_queue = Some(dq); break; }
                Err(e) => { last_err = format!("{name}: {e}"); log_global(&format!("Device mit {name}-Limits fehlgeschlagen: {e}")); }
            }
        }
        let (device, queue) = device_queue.ok_or_else(|| format!("GPU-Device konnte nicht erstellt werden ({last_err})"))?;
        device.on_uncaptured_error(Box::new(|e| log_global(&format!("GPU-Fehler (abgefangen): {e}"))));
        let world = build_world();
        // Texturen + BindGroups
        let sampler = device.create_sampler(&wgpu::SamplerDescriptor {
            address_mode_u: wgpu::AddressMode::Repeat, address_mode_v: wgpu::AddressMode::Repeat,
            mag_filter: wgpu::FilterMode::Linear, min_filter: wgpu::FilterMode::Linear,
            mipmap_filter: wgpu::FilterMode::Linear, anisotropy_clamp: 8, ..Default::default()
        });
        let tex_layout = device.create_bind_group_layout(&wgpu::BindGroupLayoutDescriptor {
            label: None, entries: &[
                wgpu::BindGroupLayoutEntry { binding: 0, visibility: wgpu::ShaderStages::FRAGMENT,
                    ty: wgpu::BindingType::Texture { sample_type: wgpu::TextureSampleType::Float { filterable: true },
                        view_dimension: wgpu::TextureViewDimension::D2, multisampled: false }, count: None },
                wgpu::BindGroupLayoutEntry { binding: 1, visibility: wgpu::ShaderStages::FRAGMENT,
                    ty: wgpu::BindingType::Sampler(wgpu::SamplerBindingType::Filtering), count: None },
            ]});
        let tex_bgs: Vec<_> = TEX_BYTES.iter().map(|b| {
            let view = make_texture(&device, &queue, b, true);
            device.create_bind_group(&wgpu::BindGroupDescriptor { label: None, layout: &tex_layout, entries: &[
                wgpu::BindGroupEntry { binding: 0, resource: wgpu::BindingResource::TextureView(&view) },
                wgpu::BindGroupEntry { binding: 1, resource: wgpu::BindingResource::Sampler(&sampler) },
            ]})
        }).collect();
        // Uniforms
        let uniform_buf = device.create_buffer(&wgpu::BufferDescriptor {
            label: None, size: std::mem::size_of::<Uniforms>() as u64,
            usage: wgpu::BufferUsages::UNIFORM | wgpu::BufferUsages::COPY_DST, mapped_at_creation: false });
        let uniform_layout = device.create_bind_group_layout(&wgpu::BindGroupLayoutDescriptor {
            label: None, entries: &[wgpu::BindGroupLayoutEntry { binding: 0,
                visibility: wgpu::ShaderStages::VERTEX_FRAGMENT,
                ty: wgpu::BindingType::Buffer { ty: wgpu::BufferBindingType::Uniform, has_dynamic_offset: false, min_binding_size: None },
                count: None }]});
        let uniform_bg = device.create_bind_group(&wgpu::BindGroupDescriptor { label: None, layout: &uniform_layout,
            entries: &[wgpu::BindGroupEntry { binding: 0, resource: uniform_buf.as_entire_binding() }]});
        // Pipeline Welt
        let shader = device.create_shader_module(wgpu::ShaderModuleDescriptor { label: None, source: wgpu::ShaderSource::Wgsl(SHADER.into()) });
        let vlayout = wgpu::VertexBufferLayout { array_stride: std::mem::size_of::<Vertex>() as u64,
            step_mode: wgpu::VertexStepMode::Vertex, attributes: &wgpu::vertex_attr_array![0=>Float32x3, 1=>Float32x3, 2=>Float32x2, 3=>Float32x3] };
        let ilayout = wgpu::VertexBufferLayout { array_stride: std::mem::size_of::<Instance>() as u64,
            step_mode: wgpu::VertexStepMode::Instance, attributes: &wgpu::vertex_attr_array![4=>Float32x4, 5=>Float32x4, 6=>Float32x4, 7=>Float32x4, 8=>Float32x3] };
        let shadow_tex = device.create_texture(&wgpu::TextureDescriptor { label: Some("shadow"),
            size: wgpu::Extent3d { width: 2048, height: 2048, depth_or_array_layers: 1 },
            mip_level_count: 1, sample_count: 1, dimension: wgpu::TextureDimension::D2,
            format: wgpu::TextureFormat::Depth32Float,
            usage: wgpu::TextureUsages::RENDER_ATTACHMENT | wgpu::TextureUsages::TEXTURE_BINDING, view_formats: &[] });
        let shadow_view = shadow_tex.create_view(&wgpu::TextureViewDescriptor::default());
        let shadow_sampler = device.create_sampler(&wgpu::SamplerDescriptor {
            mag_filter: wgpu::FilterMode::Linear, min_filter: wgpu::FilterMode::Linear,
            compare: Some(wgpu::CompareFunction::LessEqual), ..Default::default() });
        let shadow_layout = device.create_bind_group_layout(&wgpu::BindGroupLayoutDescriptor { label: None, entries: &[
            wgpu::BindGroupLayoutEntry { binding: 0, visibility: wgpu::ShaderStages::FRAGMENT,
                ty: wgpu::BindingType::Texture { sample_type: wgpu::TextureSampleType::Depth,
                    view_dimension: wgpu::TextureViewDimension::D2, multisampled: false }, count: None },
            wgpu::BindGroupLayoutEntry { binding: 1, visibility: wgpu::ShaderStages::FRAGMENT,
                ty: wgpu::BindingType::Sampler(wgpu::SamplerBindingType::Comparison), count: None }]});
        let shadow_bg = device.create_bind_group(&wgpu::BindGroupDescriptor { label: None, layout: &shadow_layout, entries: &[
            wgpu::BindGroupEntry { binding: 0, resource: wgpu::BindingResource::TextureView(&shadow_view) },
            wgpu::BindGroupEntry { binding: 1, resource: wgpu::BindingResource::Sampler(&shadow_sampler) }]});
        let pl_layout = device.create_pipeline_layout(&wgpu::PipelineLayoutDescriptor {
            label: None, bind_group_layouts: &[&uniform_layout, &tex_layout, &shadow_layout], push_constant_ranges: &[] });
        let make_pipeline = |samples: u32, water: bool| device.create_render_pipeline(&wgpu::RenderPipelineDescriptor {
            label: None, layout: Some(&pl_layout),
            vertex: wgpu::VertexState { module: &shader, entry_point: "vs_main", buffers: &[vlayout.clone(), ilayout.clone()], compilation_options: Default::default() },
            fragment: Some(wgpu::FragmentState { module: &shader, entry_point: "fs_main",
                targets: &[Some(wgpu::ColorTargetState { format,
                    blend: if water { Some(wgpu::BlendState::ALPHA_BLENDING) } else { None },
                    write_mask: wgpu::ColorWrites::ALL })], compilation_options: Default::default() }),
            primitive: wgpu::PrimitiveState { cull_mode: Some(wgpu::Face::Back), ..Default::default() },
            depth_stencil: Some(wgpu::DepthStencilState { format: wgpu::TextureFormat::Depth32Float,
                depth_write_enabled: !water, depth_compare: wgpu::CompareFunction::Less,
                stencil: Default::default(), bias: Default::default() }),
            multisample: wgpu::MultisampleState { count: samples, mask: !0, alpha_to_coverage_enabled: false },
            multiview: None, cache: None,
        });
        let pipeline = make_pipeline(1, false);
        let pipeline_msaa = make_pipeline(4, false);
        let water_pipeline = make_pipeline(1, true);
        let water_pipeline_msaa = make_pipeline(4, true);
        let shadow_pl_layout = device.create_pipeline_layout(&wgpu::PipelineLayoutDescriptor {
            label: None, bind_group_layouts: &[&uniform_layout], push_constant_ranges: &[] });
        let shadow_pipeline = device.create_render_pipeline(&wgpu::RenderPipelineDescriptor {
            label: None, layout: Some(&shadow_pl_layout),
            vertex: wgpu::VertexState { module: &shader, entry_point: "vs_shadow", buffers: &[vlayout, ilayout], compilation_options: Default::default() },
            fragment: None,
            primitive: wgpu::PrimitiveState { cull_mode: Some(wgpu::Face::Front), ..Default::default() },
            depth_stencil: Some(wgpu::DepthStencilState { format: wgpu::TextureFormat::Depth32Float,
                depth_write_enabled: true, depth_compare: wgpu::CompareFunction::Less,
                stencil: Default::default(), bias: wgpu::DepthBiasState { constant: 0, slope_scale: 0.0, clamp: 0.0 } }),
            multisample: Default::default(), multiview: None, cache: None,
        });
        let (glyphs, hud_bg, hud_pipeline, hud_pipeline_msaa) = Self::make_hud(&device, &queue, format);
        // Meshes hochladen
        let upload = |b: &Builder| -> GpuMesh {
            GpuMesh {
                vbuf: device.create_buffer_init(&wgpu::util::BufferInitDescriptor { label: None,
                    contents: bytemuck::cast_slice(&b.verts), usage: wgpu::BufferUsages::VERTEX }),
                ibuf: device.create_buffer_init(&wgpu::util::BufferInitDescriptor { label: None,
                    contents: bytemuck::cast_slice(&b.idx), usage: wgpu::BufferUsages::INDEX }),
                count: b.idx.len() as u32,
            }
        };
        let mut chunks = Vec::new();
        for ch in &world.chunks {
            let meshes = ch.meshes.iter().filter(|(_, b)| !b.idx.is_empty())
                .map(|(m, b)| (*m, upload(b))).collect();
            let inst_buf = |v: &[Instance]| if v.is_empty() { None } else {
                Some((device.create_buffer_init(&wgpu::util::BufferInitDescriptor { label: None,
                    contents: bytemuck::cast_slice(v), usage: wgpu::BufferUsages::VERTEX }), v.len() as u32))
            };
            chunks.push(GpuChunk { center: ch.center, meshes, trees: inst_buf(&ch.trees), rocks: inst_buf(&ch.rocks) });
        }
        let identity_inst = device.create_buffer_init(&wgpu::util::BufferInitDescriptor { label: None,
            contents: bytemuck::bytes_of(&Instance::identity()), usage: wgpu::BufferUsages::VERTEX });
        let dyn_caps: Vec<usize> = vec![256, 320, 96, 192, 192, 512, 512, 256, 1600, 80, 40];
        let dyn_bufs: Vec<wgpu::Buffer> = dyn_caps.iter().map(|cap| device.create_buffer(&wgpu::BufferDescriptor {
            label: None, size: (cap * std::mem::size_of::<Instance>()) as u64,
            usage: wgpu::BufferUsages::VERTEX | wgpu::BufferUsages::COPY_DST, mapped_at_creation: false })).collect();
        let tree_mesh = upload(&tree_geometry());
        let rock_mesh = upload(&rock_geometry());
        let npc_mesh = upload(&npc_geometry());
        let enemy_mesh = upload(&enemy_geometry());
        let proj_mesh = upload(&sphere_geometry(0.32, [1.0, 0.55, 0.15]));
        let loot_mesh = upload(&box_geometry([1.0, 0.8, 0.25]));
        let herb_mesh = upload(&herb_geometry());
        let house_mesh = upload(&house_geometry());
        let limb_mesh = upload(&box_geometry([1.0,1.0,1.0]));
        let cloud_mesh = upload(&sphere_geometry(1.0, [1.0,1.0,1.0]));
        log_global(&format!("Welt gebaut: {} Haeuser, {} Baeume, {} NPCs, {} Gegner-Spawns, {} Chunks (1326 m)",
            world.house_count, world.tree_count, world.npcs.len(), world.enemy_spawns.len(), chunks.len()));
        Ok(Self { device, queue, adapter_info, pipeline, pipeline_msaa, water_pipeline, water_pipeline_msaa,
            shadow_pipeline, shadow_bg, shadow_view, format, msaa_color: None,
            hud_pipeline, hud_pipeline_msaa, uniform_buf, uniform_bg, tex_bgs,
            identity_inst, chunks, tree_mesh, rock_mesh,
            npc_mesh, enemy_mesh, proj_mesh, loot_mesh, herb_mesh, house_mesh, limb_mesh, cloud_mesh,
            dyn_bufs, dyn_caps, glyphs, hud_bg, depth: None, world })
    }

    async fn new_offscreen(format: wgpu::TextureFormat) -> Result<Self, String> {
        let mut errors = Vec::new();
        for (name, backends) in backend_attempts() {
            let instance = wgpu::Instance::new(wgpu::InstanceDescriptor { backends, ..Default::default() });
            match instance.request_adapter(&wgpu::RequestAdapterOptions {
                power_preference: wgpu::PowerPreference::HighPerformance,
                compatible_surface: None, force_fallback_adapter: false,
            }).await {
                Some(adapter) => match Self::new(adapter, format).await {
                    Ok(g) => return Ok(g),
                    Err(e) => errors.push(format!("{name}: {e}")),
                },
                None => errors.push(format!("{name}: kein Adapter")),
            }
        }
        Err(format!("Keine nutzbare GPU gefunden. Versuche: {}", errors.join(" | ")))
    }

    fn make_hud(device: &wgpu::Device, queue: &wgpu::Queue, format: wgpu::TextureFormat)
        -> (HashMap<char, GlyphInfo>, wgpu::BindGroup, wgpu::RenderPipeline, wgpu::RenderPipeline) {
        let font = fontdue::Font::from_bytes(include_bytes!("../assets/DejaVuSansMono.ttf") as &[u8],
            fontdue::FontSettings::default()).expect("Font");
        let (aw, ah) = (1024usize, 512usize);
        let mut atlas = vec![0u8; aw * ah];
        for y in 0..4 { for x in 0..4 { atlas[y * aw + x] = 255; } } // Weiss-Pixel fuer Panels
        let mut glyphs = HashMap::new();
        let (mut pen_x, mut pen_y, mut row_h) = (8usize, 4usize, 0usize);
        for code in 32u8..127 {
            let ch = code as char;
            let (metrics, bitmap) = font.rasterize(ch, 30.0);
            if pen_x + metrics.width + 2 > aw { pen_x = 8; pen_y += row_h + 2; row_h = 0; }
            for y in 0..metrics.height { for x in 0..metrics.width {
                atlas[(pen_y + y) * aw + pen_x + x] = bitmap[y * metrics.width + x];
            }}
            glyphs.insert(ch, GlyphInfo {
                uv: [pen_x as f32 / aw as f32, pen_y as f32 / ah as f32,
                     (pen_x + metrics.width) as f32 / aw as f32, (pen_y + metrics.height) as f32 / ah as f32],
                w: metrics.width as f32, h: metrics.height as f32,
                xoff: metrics.xmin as f32, yoff: metrics.ymin as f32, advance: metrics.advance_width });
            pen_x += metrics.width + 2;
            row_h = row_h.max(metrics.height);
        }
        let tex = device.create_texture(&wgpu::TextureDescriptor { label: None,
            size: wgpu::Extent3d { width: aw as u32, height: ah as u32, depth_or_array_layers: 1 },
            mip_level_count: 1, sample_count: 1, dimension: wgpu::TextureDimension::D2,
            format: wgpu::TextureFormat::R8Unorm,
            usage: wgpu::TextureUsages::TEXTURE_BINDING | wgpu::TextureUsages::COPY_DST, view_formats: &[] });
        queue.write_texture(wgpu::ImageCopyTexture { texture: &tex, mip_level: 0, origin: wgpu::Origin3d::ZERO, aspect: wgpu::TextureAspect::All },
            &atlas, wgpu::ImageDataLayout { offset: 0, bytes_per_row: Some(aw as u32), rows_per_image: Some(ah as u32) },
            wgpu::Extent3d { width: aw as u32, height: ah as u32, depth_or_array_layers: 1 });
        let view = tex.create_view(&wgpu::TextureViewDescriptor::default());
        let sampler = device.create_sampler(&wgpu::SamplerDescriptor {
            mag_filter: wgpu::FilterMode::Linear, min_filter: wgpu::FilterMode::Linear, ..Default::default() });
        let layout = device.create_bind_group_layout(&wgpu::BindGroupLayoutDescriptor { label: None, entries: &[
            wgpu::BindGroupLayoutEntry { binding: 0, visibility: wgpu::ShaderStages::FRAGMENT,
                ty: wgpu::BindingType::Texture { sample_type: wgpu::TextureSampleType::Float { filterable: true },
                    view_dimension: wgpu::TextureViewDimension::D2, multisampled: false }, count: None },
            wgpu::BindGroupLayoutEntry { binding: 1, visibility: wgpu::ShaderStages::FRAGMENT,
                ty: wgpu::BindingType::Sampler(wgpu::SamplerBindingType::Filtering), count: None }]});
        let bg = device.create_bind_group(&wgpu::BindGroupDescriptor { label: None, layout: &layout, entries: &[
            wgpu::BindGroupEntry { binding: 0, resource: wgpu::BindingResource::TextureView(&view) },
            wgpu::BindGroupEntry { binding: 1, resource: wgpu::BindingResource::Sampler(&sampler) }]});
        let shader = device.create_shader_module(wgpu::ShaderModuleDescriptor { label: None, source: wgpu::ShaderSource::Wgsl(HUD_SHADER.into()) });
        let pl_layout = device.create_pipeline_layout(&wgpu::PipelineLayoutDescriptor {
            label: None, bind_group_layouts: &[&layout], push_constant_ranges: &[] });
        let vlayout = wgpu::VertexBufferLayout { array_stride: 32, step_mode: wgpu::VertexStepMode::Vertex,
            attributes: &wgpu::vertex_attr_array![0=>Float32x2, 1=>Float32x2, 2=>Float32x4] };
        let make = |samples: u32| device.create_render_pipeline(&wgpu::RenderPipelineDescriptor {
            label: None, layout: Some(&pl_layout),
            vertex: wgpu::VertexState { module: &shader, entry_point: "vs_main", buffers: &[vlayout.clone()], compilation_options: Default::default() },
            fragment: Some(wgpu::FragmentState { module: &shader, entry_point: "fs_main",
                targets: &[Some(wgpu::ColorTargetState { format, blend: Some(wgpu::BlendState::ALPHA_BLENDING),
                    write_mask: wgpu::ColorWrites::ALL })], compilation_options: Default::default() }),
            primitive: Default::default(), depth_stencil: None,
            multisample: wgpu::MultisampleState { count: samples, mask: !0, alpha_to_coverage_enabled: false },
            multiview: None, cache: None,
        });
        (glyphs, bg, make(1), make(4))
    }

    fn hud_vertices(&self, lines: &[String], width: u32, height: u32, centered: bool) -> Vec<[f32; 8]> {
        let mut verts: Vec<[f32; 8]> = Vec::new();
        let (w, h) = (width as f32, height as f32);
        let px = |x: f32| x / w * 2.0 - 1.0;
        let py = |y: f32| 1.0 - y / h * 2.0;
        let white = [2.0 / 1024.0, 2.0 / 512.0];
        let quad = |verts: &mut Vec<[f32;8]>, x0: f32, y0: f32, x1: f32, y1: f32, uv: [f32;4], col: [f32;4]| {
            let v = |x: f32, y: f32, u: f32, vv: f32| [px(x), py(y), u, vv, col[0], col[1], col[2], col[3]];
            verts.extend_from_slice(&[v(x0,y0,uv[0],uv[1]), v(x0,y1,uv[0],uv[3]), v(x1,y1,uv[2],uv[3]),
                                      v(x0,y0,uv[0],uv[1]), v(x1,y1,uv[2],uv[3]), v(x1,y0,uv[2],uv[1])]);
        };
        let text_w = |text: &str, scale: f32, glyphs: &HashMap<char, GlyphInfo>| -> f32 {
            text.chars().map(|ch| glyphs.get(&ch).map_or(18.0, |g| g.advance) * scale).sum()
        };
        let bars: Vec<(String, f32)> = lines.iter().filter_map(|l| {
            let mut it = l.split_whitespace();
            match (it.next(), it.next()) {
                (Some(k), Some(v)) if k.starts_with("BAR_") => Some((k.to_string(), v.parse().unwrap_or(0.0))),
                _ => None,
            }
        }).collect();
        let text_lines: Vec<&String> = lines.iter().filter(|l| !l.starts_with("BAR_")).collect();
        let scale = (height as f32 / 900.0).clamp(0.7, 1.35);
        let line_h = 34.0 * scale;
        let max_text = text_lines.iter().map(|l| text_w(l, scale, &self.glyphs)).fold(0.0f32, f32::max);
        let panel_w = (max_text + 44.0 * scale).clamp(420.0 * scale, w - 24.0);
        let panel_h = text_lines.len() as f32 * line_h + 22.0 * scale;
        let (panel_x, panel_y) = if centered {
            ((w - panel_w) / 2.0, (h - panel_h) / 2.0)
        } else { (12.0, 12.0) };
        // Glas-Panel mit Goldrand + Schatten
        quad(&mut verts, panel_x + 5.0, panel_y + 6.0, panel_x + panel_w + 5.0, panel_y + panel_h + 6.0,
             [white[0], white[1], white[0], white[1]], [0.0, 0.0, 0.0, 0.35]);
        quad(&mut verts, panel_x, panel_y, panel_x + panel_w, panel_y + panel_h,
             [white[0], white[1], white[0], white[1]], [0.035, 0.05, 0.085, if centered { 0.88 } else { 0.72 }]);
        quad(&mut verts, panel_x, panel_y, panel_x + panel_w, panel_y + 3.0 * scale,
             [white[0], white[1], white[0], white[1]], [0.88, 0.66, 0.26, 1.0]);
        quad(&mut verts, panel_x, panel_y + panel_h - 2.0 * scale, panel_x + panel_w, panel_y + panel_h,
             [white[0], white[1], white[0], white[1]], [0.88, 0.66, 0.26, 0.55]);
        for (li, line) in text_lines.iter().enumerate() {
            let selected = line.starts_with("> ");
            let y_top = panel_y + 10.0 * scale + li as f32 * line_h;
            if selected {
                quad(&mut verts, panel_x + 8.0, y_top, panel_x + panel_w - 8.0, y_top + line_h - 3.0,
                     [white[0], white[1], white[0], white[1]], [0.85, 0.62, 0.22, 0.30]);
            }
            let tw = text_w(line, scale, &self.glyphs);
            let mut x = if centered { panel_x + (panel_w - tw) / 2.0 } else { panel_x + 20.0 * scale };
            let baseline = y_top + line_h - 9.0 * scale;
            let col = if li == 0 { [1.0, 0.84, 0.42, 1.0] }
                else if selected { [1.0, 0.92, 0.65, 1.0] }
                else if line.contains("TREFFER") || line.contains("GEFALLEN") { [1.0, 0.45, 0.4, 1.0] }
                else { [0.93, 0.95, 0.98, 1.0] };
            for ch in line.chars() {
                if let Some(g) = self.glyphs.get(&ch) {
                    if g.w > 0.0 {
                        let x0 = x + g.xoff * scale;
                        let y1 = baseline - g.yoff * scale;
                        let y0 = y1 - g.h * scale;
                        quad(&mut verts, x0, y0, x0 + g.w * scale, y1, g.uv, col);
                    }
                    x += g.advance * scale;
                } else { x += 18.0 * scale; }
            }
        }
        // HP/Mana/XP-Balken unten links
        if !bars.is_empty() && !centered {
            let bw = 360.0 * scale; let bh = 17.0 * scale;
            let mut by = h - 24.0 - bars.len() as f32 * (bh + 7.0 * scale);
            for (kind, frac) in &bars {
                let col = match kind.as_str() {
                    "BAR_HP" => [0.82, 0.22, 0.2, 0.95],
                    "BAR_MANA" => [0.25, 0.45, 0.95, 0.95],
                    _ => [0.9, 0.72, 0.25, 0.95],
                };
                quad(&mut verts, 14.0, by, 14.0 + bw, by + bh,
                     [white[0], white[1], white[0], white[1]], [0.02, 0.03, 0.05, 0.78]);
                quad(&mut verts, 16.0, by + 2.0, 16.0 + (bw - 4.0) * frac.clamp(0.0, 1.0), by + bh - 2.0,
                     [white[0], white[1], white[0], white[1]], col);
                by += bh + 7.0 * scale;
            }
        }
        if !centered {
            let (cx, cy) = (w / 2.0, h / 2.0);
            quad(&mut verts, cx - 8.0, cy - 1.0, cx + 8.0, cy + 1.0, [white[0],white[1],white[0],white[1]], [1.0,1.0,1.0,0.9]);
            quad(&mut verts, cx - 1.0, cy - 8.0, cx + 1.0, cy + 8.0, [white[0],white[1],white[0],white[1]], [1.0,1.0,1.0,0.9]);
            quad(&mut verts, cx - 1.5, cy - 1.5, cx + 1.5, cy + 1.5, [white[0],white[1],white[0],white[1]], [0.9,0.7,0.3,1.0]);
        }
        verts
    }

    /// Rendert ein Frame inkl. Schattenpass, MSAA-Resolve, Wasserpass, HUD.
    fn render(&mut self, view: &wgpu::TextureView, width: u32, height: u32,
              hud_lines: &[String], dyn_inst: &DynInstances, rp: &RenderParams) -> (u32, u64, usize) {
        let aspect = width as f32 / height.max(1) as f32;
        let dir = Vec3::new(rp.yaw.sin() * rp.pitch.cos(), rp.pitch.sin(), -rp.yaw.cos() * rp.pitch.cos());
        let proj = Mat4::perspective_rh(rp.settings.fov.to_radians(), aspect, 0.1, 1900.0);
        let view_m = Mat4::look_at_rh(rp.cam_pos, rp.cam_pos + dir, Vec3::Y);
        let (sun_dir, sun_color, sky, fog_color, ambient, shadow_strength) = day_light(rp.day_hours);
        let shadow_on = rp.settings.shadows;
        // Licht-Kamera: Ortho-Box um den Spieler, auf Texel gerastert gegen Flimmern
        let light_eye = rp.cam_pos + sun_dir * 220.0;
        let light_view = Mat4::look_at_rh(light_eye, rp.cam_pos, Vec3::Y);
        let light_proj = Mat4::orthographic_rh(-150.0, 150.0, -150.0, 150.0, 20.0, 460.0);
        let uniforms = Uniforms {
            view_proj: (proj * view_m).to_cols_array_2d(),
            light_view_proj: (light_proj * light_view).to_cols_array_2d(),
            cam_pos: rp.cam_pos.into(), time: rp.time,
            sun_dir: sun_dir.into(), fog_far: rp.settings.view_distance + 430.0,
            fog_color, fog_near: rp.settings.view_distance * 0.72,
            sun_color, ambient, sky_color: sky,
            shadow_strength: if shadow_on { shadow_strength } else { 0.0 },
            resolution: [width as f32, height as f32], exposure: 1.06,
            fog_density: if rp.settings.fog { 1.0 } else { 0.0 },
        };
        self.queue.write_buffer(&self.uniform_buf, 0, bytemuck::bytes_of(&uniforms));
        let aa = rp.settings.aa;
        // Depth + MSAA-Farbziel bei Groesse/AA-Wechsel neu
        let need_depth = match &self.depth { Some((_, w, h, a)) => *w != width || *h != height || *a != aa, None => true };
        if need_depth {
            let tex = self.device.create_texture(&wgpu::TextureDescriptor { label: None,
                size: wgpu::Extent3d { width, height, depth_or_array_layers: 1 },
                mip_level_count: 1, sample_count: if aa { 4 } else { 1 }, dimension: wgpu::TextureDimension::D2,
                format: wgpu::TextureFormat::Depth32Float, usage: wgpu::TextureUsages::RENDER_ATTACHMENT, view_formats: &[] });
            self.depth = Some((tex.create_view(&wgpu::TextureViewDescriptor::default()), width, height, aa));
        }
        if aa {
            let need = match &self.msaa_color { Some((_, w, h)) => *w != width || *h != height, None => true };
            if need {
                let tex = self.device.create_texture(&wgpu::TextureDescriptor { label: Some("msaa"),
                    size: wgpu::Extent3d { width, height, depth_or_array_layers: 1 },
                    mip_level_count: 1, sample_count: 4, dimension: wgpu::TextureDimension::D2,
                    format: self.format, usage: wgpu::TextureUsages::RENDER_ATTACHMENT, view_formats: &[] });
                self.msaa_color = Some((tex.create_view(&wgpu::TextureViewDescriptor::default()), width, height));
            }
        }
        let centers: Vec<Vec3> = self.chunks.iter().map(|c| c.center).collect();
        let visible = visible_chunks(rp.cam_pos, rp.settings.view_distance, &centers);
        let shadow_visible = visible_chunks(rp.cam_pos, 300.0, &centers);
        // Dynamik-Buffer einmal hochladen (Schatten- + Hauptpass teilen sie)
        let sets: [(&GpuMesh, usize, &Vec<Instance>, usize); 11] = [
            (&self.npc_mesh, MAT_PLASTER, &dyn_inst.npc, 0),
            (&self.enemy_mesh, MAT_PLASTER, &dyn_inst.enemy, 1),
            (&self.proj_mesh, MAT_PLASTER, &dyn_inst.proj, 2),
            (&self.loot_mesh, MAT_PLANKS, &dyn_inst.loot, 3),
            (&self.herb_mesh, MAT_GRASS, &dyn_inst.herb, 4),
            (&self.tree_mesh, MAT_PLANKS, &dyn_inst.editor_tree, 5),
            (&self.rock_mesh, MAT_STONE, &dyn_inst.editor_rock, 6),
            (&self.house_mesh, MAT_PLASTER, &dyn_inst.editor_house, 7),
            (&self.limb_mesh, MAT_PLASTER, &dyn_inst.limbs, 8),
            (&self.cloud_mesh, MAT_PLASTER, &dyn_inst.clouds, 9),
            (&self.limb_mesh, MAT_PLASTER, &dyn_inst.player, 10),
        ];
        for (_, _, inst, bi) in &sets {
            if !inst.is_empty() {
                let n = inst.len().min(self.dyn_caps[*bi]);
                self.queue.write_buffer(&self.dyn_bufs[*bi], 0, bytemuck::cast_slice(&inst[..n]));
            }
        }
        let mut encoder = self.device.create_command_encoder(&wgpu::CommandEncoderDescriptor::default());
        let (mut draws, mut tris) = (0u32, 0u64);
        // --- Schattenpass ---
        if shadow_on {
            let mut pass = encoder.begin_render_pass(&wgpu::RenderPassDescriptor {
                label: Some("shadow"), color_attachments: &[],
                depth_stencil_attachment: Some(wgpu::RenderPassDepthStencilAttachment { view: &self.shadow_view,
                    depth_ops: Some(wgpu::Operations { load: wgpu::LoadOp::Clear(1.0), store: wgpu::StoreOp::Store }),
                    stencil_ops: None }),
                timestamp_writes: None, occlusion_query_set: None,
            });
            pass.set_pipeline(&self.shadow_pipeline);
            pass.set_bind_group(0, &self.uniform_bg, &[]);
            for &ci in &shadow_visible {
                let ch = &self.chunks[ci];
                for (mat, mesh) in &ch.meshes {
                    if *mat == MAT_WATER { continue; }
                    pass.set_vertex_buffer(0, mesh.vbuf.slice(..));
                    pass.set_vertex_buffer(1, self.identity_inst.slice(..));
                    pass.set_index_buffer(mesh.ibuf.slice(..), wgpu::IndexFormat::Uint32);
                    pass.draw_indexed(0..mesh.count, 0, 0..1);
                    draws += 1;
                }
                if let Some((buf, n)) = &ch.trees {
                    pass.set_vertex_buffer(0, self.tree_mesh.vbuf.slice(..));
                    pass.set_vertex_buffer(1, buf.slice(..));
                    pass.set_index_buffer(self.tree_mesh.ibuf.slice(..), wgpu::IndexFormat::Uint32);
                    pass.draw_indexed(0..self.tree_mesh.count, 0, 0..*n);
                    draws += 1;
                }
                if let Some((buf, n)) = &ch.rocks {
                    pass.set_vertex_buffer(0, self.rock_mesh.vbuf.slice(..));
                    pass.set_vertex_buffer(1, buf.slice(..));
                    pass.set_index_buffer(self.rock_mesh.ibuf.slice(..), wgpu::IndexFormat::Uint32);
                    pass.draw_indexed(0..self.rock_mesh.count, 0, 0..*n);
                    draws += 1;
                }
            }
            for (mesh, _, inst, bi) in &sets[..9] {
                if inst.is_empty() { continue; }
                let n = inst.len().min(self.dyn_caps[*bi]) as u32;
                pass.set_vertex_buffer(0, mesh.vbuf.slice(..));
                pass.set_vertex_buffer(1, self.dyn_bufs[*bi].slice(..));
                pass.set_index_buffer(mesh.ibuf.slice(..), wgpu::IndexFormat::Uint32);
                pass.draw_indexed(0..mesh.count, 0, 0..n);
                draws += 1;
            }
        }
        // --- Hauptpass (MSAA mit Resolve oder direkt) ---
        {
            let depth_view = &self.depth.as_ref().unwrap().0;
            let (color_view, resolve) = if aa {
                (&self.msaa_color.as_ref().unwrap().0, Some(view))
            } else { (view, None) };
            let mut pass = encoder.begin_render_pass(&wgpu::RenderPassDescriptor {
                label: None,
                color_attachments: &[Some(wgpu::RenderPassColorAttachment { view: color_view, resolve_target: resolve,
                    ops: wgpu::Operations { load: wgpu::LoadOp::Clear(wgpu::Color {
                        r: sky[0] as f64, g: sky[1] as f64, b: sky[2] as f64, a: 1.0 }), store: wgpu::StoreOp::Store } })],
                depth_stencil_attachment: Some(wgpu::RenderPassDepthStencilAttachment { view: depth_view,
                    depth_ops: Some(wgpu::Operations { load: wgpu::LoadOp::Clear(1.0), store: wgpu::StoreOp::Store }),
                    stencil_ops: None }),
                timestamp_writes: None, occlusion_query_set: None,
            });
            pass.set_pipeline(if aa { &self.pipeline_msaa } else { &self.pipeline });
            pass.set_bind_group(0, &self.uniform_bg, &[]);
            pass.set_bind_group(2, &self.shadow_bg, &[]);
            // Undurchsichtig zuerst, Wasser danach (transparente Pipeline)
            for water_pass in [false, true] {
                if water_pass {
                    pass.set_pipeline(if aa { &self.water_pipeline_msaa } else { &self.water_pipeline });
                }
                for &ci in &visible {
                    let ch = &self.chunks[ci];
                    for (mat, mesh) in &ch.meshes {
                        if (*mat == MAT_WATER) != water_pass { continue; }
                        pass.set_bind_group(1, &self.tex_bgs[*mat], &[]);
                        pass.set_vertex_buffer(0, mesh.vbuf.slice(..));
                        pass.set_vertex_buffer(1, self.identity_inst.slice(..));
                        pass.set_index_buffer(mesh.ibuf.slice(..), wgpu::IndexFormat::Uint32);
                        pass.draw_indexed(0..mesh.count, 0, 0..1);
                        draws += 1; tris += (mesh.count / 3) as u64;
                    }
                    if !water_pass {
                        if let Some((buf, n)) = &ch.trees {
                            pass.set_bind_group(1, &self.tex_bgs[MAT_PLANKS], &[]);
                            pass.set_vertex_buffer(0, self.tree_mesh.vbuf.slice(..));
                            pass.set_vertex_buffer(1, buf.slice(..));
                            pass.set_index_buffer(self.tree_mesh.ibuf.slice(..), wgpu::IndexFormat::Uint32);
                            pass.draw_indexed(0..self.tree_mesh.count, 0, 0..*n);
                            draws += 1; tris += (self.tree_mesh.count / 3) as u64 * *n as u64;
                        }
                        if let Some((buf, n)) = &ch.rocks {
                            pass.set_bind_group(1, &self.tex_bgs[MAT_STONE], &[]);
                            pass.set_vertex_buffer(0, self.rock_mesh.vbuf.slice(..));
                            pass.set_vertex_buffer(1, buf.slice(..));
                            pass.set_index_buffer(self.rock_mesh.ibuf.slice(..), wgpu::IndexFormat::Uint32);
                            pass.draw_indexed(0..self.rock_mesh.count, 0, 0..*n);
                            draws += 1; tris += (self.rock_mesh.count / 3) as u64 * *n as u64;
                        }
                    }
                }
                if !water_pass {
                    for (mesh, mat, inst, bi) in &sets {
                        if inst.is_empty() { continue; }
                        let n = inst.len().min(self.dyn_caps[*bi]);
                        pass.set_bind_group(1, &self.tex_bgs[*mat], &[]);
                        pass.set_vertex_buffer(0, mesh.vbuf.slice(..));
                        pass.set_vertex_buffer(1, self.dyn_bufs[*bi].slice(..));
                        pass.set_index_buffer(mesh.ibuf.slice(..), wgpu::IndexFormat::Uint32);
                        pass.draw_indexed(0..mesh.count, 0, 0..n as u32);
                        draws += 1; tris += (mesh.count / 3) as u64 * n as u64;
                    }
                }
            }
        }
        // --- HUD (ohne MSAA direkt auf die Surface) ---
        if !hud_lines.is_empty() {
            let verts = self.hud_vertices(hud_lines, width, height, rp.centered_ui);
            let vbuf = self.device.create_buffer_init(&wgpu::util::BufferInitDescriptor { label: None,
                contents: bytemuck::cast_slice(&verts), usage: wgpu::BufferUsages::VERTEX });
            let mut pass = encoder.begin_render_pass(&wgpu::RenderPassDescriptor {
                label: None,
                color_attachments: &[Some(wgpu::RenderPassColorAttachment { view, resolve_target: None,
                    ops: wgpu::Operations { load: wgpu::LoadOp::Load, store: wgpu::StoreOp::Store } })],
                depth_stencil_attachment: None, timestamp_writes: None, occlusion_query_set: None,
            });
            pass.set_pipeline(&self.hud_pipeline);
            pass.set_bind_group(0, &self.hud_bg, &[]);
            pass.set_vertex_buffer(0, vbuf.slice(..));
            pass.draw(0..verts.len() as u32, 0..1);
            draws += 1;
        }
        self.queue.submit(Some(encoder.finish()));
        (draws, tris, visible.len())
    }

}

// ---------- Spielzustand: Kampf, Quests, Inventar, Editor ----------
#[derive(Debug, Clone, Copy, PartialEq)]
enum Mode { Menu, Character, Settings, Graphics, Pause, Playing }
#[derive(Clone, Copy)]
struct Settings {
    shadows: bool, aa: bool, fog: bool, vsync: bool,
    view_distance: f32, quality: u8,
    volume: f32, mouse_sens: f32, fov: f32, day_speed: f32,
}
impl Default for Settings {
    fn default() -> Self { Self { shadows: true, aa: true, fog: true, vsync: false,
        view_distance: 520.0, quality: 2, volume: 0.7, mouse_sens: 1.0, fov: 66.0, day_speed: 1.0 } }
}
impl Settings {
    fn apply_quality(&mut self) {
        match self.quality {
            0 => { self.shadows = false; self.aa = false; self.view_distance = 340.0; }
            1 => { self.shadows = true; self.aa = false; self.view_distance = 450.0; }
            _ => { self.shadows = true; self.aa = true; self.view_distance = 560.0; }
        }
    }
    fn quality_name(&self) -> &'static str { ["Niedrig","Mittel","Hoch/Ultra"][self.quality.min(2) as usize] }
}
#[derive(Clone, Copy, PartialEq)]
enum SoundKind { Click, Swing, Hit, Fire, Heal, Hurt, Level, Loot, Bird, Quest }
const CHAR_NAMES: &[&str] = &["Ronny", "Auralia", "Finn", "Sanna", "Korv", "Yara"];
const CHAR_CLASSES: &[&str] = &["Krieger", "Magier", "Jaeger"];
const CHAR_COLORS: &[[f32;3]] = &[[0.75,0.35,0.3],[0.35,0.5,0.85],[0.35,0.7,0.4],[0.85,0.65,0.25],[0.62,0.45,0.8]];
fn day_light(hours: f32) -> (Vec3, [f32;3], [f32;3], [f32;3], f32, f32) {
    // (Sonnenrichtung, Sonnenfarbe, Himmelsfarbe, Nebelfarbe, Ambient, Schattenstaerke)
    let ang = (hours - 6.0) / 12.0 * std::f32::consts::PI;
    let sun = Vec3::new(ang.cos(), ang.sin(), 0.38).normalize();
    let day = smoothstep(-0.08, 0.28, sun.y);
    let dusk = (1.0 - (sun.y.abs() / 0.32).min(1.0)).max(0.0);
    let lerp3 = |a: [f32;3], b: [f32;3], t: f32| [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t];
    let mut sun_color = lerp3([0.10,0.14,0.28], [1.05,0.98,0.86], day);
    sun_color = lerp3(sun_color, [1.15,0.48,0.22], dusk * 0.75);
    let mut sky = lerp3([0.015,0.03,0.09], [0.42,0.62,0.85], day);
    sky = lerp3(sky, [0.92,0.45,0.28], dusk * 0.65);
    let fog = lerp3([0.03,0.05,0.11], [0.62,0.74,0.88], day);
    let dir = if sun.y > -0.05 { sun } else { Vec3::new(-sun.x, 0.55, -0.3).normalize() }; // Mondlicht nachts
    (dir, sun_color, sky, fog, 0.13 + day * 0.27, 0.35 + day * 0.60)
}
fn clock_text(hours: f32) -> String {
    let h = hours.rem_euclid(24.0); let hh = h.floor() as u32; let mm = ((h - hh as f32) * 60.0) as u32;
    format!("{hh:02}:{mm:02}")
}

struct Npc { def: NpcDef, pos: Vec3, target: Vec3, speed: f32, phase: f32 }
struct Enemy { pos: Vec3, home: Vec3, art: u8, hp: f32, max_hp: f32, dmg: f32, speed: f32, atk_cd: f32, alive: bool, respawn: f32, flash: f32 }
impl Enemy {
    fn name(&self) -> &'static str { ["Wolf","Goblin","Skelett","Baer"][self.art as usize] }
    fn color(&self) -> [f32;3] {
        if self.flash > 0.0 { return [1.6, 0.5, 0.45]; }
        [[0.42,0.42,0.46],[0.35,0.62,0.3],[0.88,0.88,0.85],[0.45,0.32,0.22]][self.art as usize]
    }
    fn scale(&self) -> f32 { [1.0, 0.85, 1.15, 1.7][self.art as usize] }
}
struct Projectile { pos: Vec3, vel: Vec3, life: f32 }
struct Loot { pos: Vec3, gold: i64, potion: bool }
#[derive(Clone)]
struct EditorObj { kind: u8, pos: Vec3, yaw: f32, scale: f32 } // 0 Baum 1 Fels 2 Haus
struct Game {
    pos: Vec3, vel_y: f32, yaw: f32, pitch: f32, time: f32, rng: Rng,
    npcs: Vec<Npc>, enemies: Vec<Enemy>, projectiles: Vec<Projectile>, loots: Vec<Loot>,
    herbs: Vec<(Vec3, bool)>, editor_objs: Vec<EditorObj>, editor_kind: u8,
    hp: f32, max_hp: f32, mana: f32, max_mana: f32, level: u32, xp: u32, gold: i64, potions: u32,
    atk_cd: f32, swing: f32, hurt_flash: f32, dead_timer: f32,
    quest_stage: u8, kills: u32, herbs_collected: u32, talked: bool,
    message: String, message_timer: f32, dialog: Option<String>,
    show_inventory: bool, show_map: bool, show_help: bool, editor: bool, fly: bool,
    kills_total: u32,
    settings: Settings, day_hours: f32, third_person: bool,
    char_name: usize, char_class: usize, char_color: usize,
    menu_index: usize, settings_index: usize, graphics_index: usize, character_index: usize,
    sound_queue: Vec<SoundKind>, ambient_timer: f32, move_phase: f32, moving: bool,
}
impl Game {
    fn new(world: &World) -> Self {
        let mut rng = Rng(0xBEEF_1234);
        let npcs = world.npcs.iter().map(|d| Npc { def: d.clone(), pos: d.pos, target: d.pos,
            speed: rng.range(0.9, 1.7), phase: rng.range(0.0, 6.28) }).collect();
        let enemies = world.enemy_spawns.iter().map(|(p, art)| {
            let (hp, dmg, speed) = match art { 0 => (55.0, 7.0, 4.6), 1 => (75.0, 9.0, 3.8), 2 => (130.0, 14.0, 3.2), _ => (240.0, 20.0, 3.5) };
            Enemy { pos: *p, home: *p, art: *art, hp, max_hp: hp, dmg, speed, atk_cd: 0.0, alive: true, respawn: 0.0, flash: 0.0 }
        }).collect();
        Self { pos: Vec3::new(0.0, terrain_height(0.0, 72.0) + 1.7, 72.0), vel_y: 0.0, yaw: 0.0, pitch: -0.04,
            time: 0.0, rng, npcs, enemies, projectiles: Vec::new(), loots: Vec::new(),
            herbs: world.herbs.iter().map(|p| (*p, true)).collect(),
            editor_objs: Vec::new(), editor_kind: 0,
            hp: 140.0, max_hp: 140.0, mana: 80.0, max_mana: 80.0, level: 1, xp: 0, gold: 25, potions: 3,
            atk_cd: 0.0, swing: 0.0, hurt_flash: 0.0, dead_timer: 0.0,
            quest_stage: 0, kills: 0, herbs_collected: 0, talked: false,
            message: "Willkommen in Auralis! Sprich mit Buergermeisterin Ilse (E).".into(), message_timer: 8.0,
            dialog: None, show_inventory: false, show_map: false, show_help: false, editor: false, fly: false,
            kills_total: 0, settings: Settings::default(), day_hours: 10.5, third_person: false,
            char_name: 0, char_class: 0, char_color: 0,
            menu_index: 0, settings_index: 0, graphics_index: 0, character_index: 0,
            sound_queue: Vec::new(), ambient_timer: 4.0, move_phase: 0.0, moving: false }
    }
    fn say(&mut self, msg: impl Into<String>) { self.message = msg.into(); self.message_timer = 6.0; }
    fn sound(&mut self, kind: SoundKind) { if self.settings.volume > 0.01 { self.sound_queue.push(kind); } }
    fn class_name(&self) -> &'static str { CHAR_CLASSES[self.char_class.min(2)] }
    fn char_name_text(&self) -> &'static str { CHAR_NAMES[self.char_name.min(CHAR_NAMES.len()-1)] }
    fn apply_character(&mut self) {
        let (hp, mana) = match self.char_class { 1 => (110.0, 145.0), 2 => (125.0, 95.0), _ => (180.0, 55.0) };
        self.max_hp = hp + (self.level - 1) as f32 * 18.0;
        self.max_mana = mana + (self.level - 1) as f32 * 8.0;
        self.hp = self.max_hp; self.mana = self.max_mana;
        self.say(format!("{} der {} betritt Auralis!", self.char_name_text(), self.class_name()));
        self.sound(SoundKind::Quest);
    }
    fn dmg_mult(&self) -> f32 { match self.char_class { 1 => 0.85, 2 => 1.1, _ => 1.3 } }
    fn speed_mult(&self) -> f32 { if self.char_class == 2 { 1.18 } else { 1.0 } }
    fn gain_xp(&mut self, amount: u32) {
        self.xp += amount;
        while self.xp >= self.level * 100 {
            self.xp -= self.level * 100; self.level += 1;
            self.max_hp += 18.0; self.max_mana += 8.0; self.hp = self.max_hp; self.mana = self.max_mana;
            self.sound(SoundKind::Level); self.say(format!("LEVELAUFSTIEG! Du bist jetzt Level {}. HP/Mana voll.", self.level));
        }
    }
    fn quest_text(&self) -> String {
        match self.quest_stage {
            0 => "Quest: Sprich mit Buergermeisterin Ilse in Grauwacht (E)".into(),
            1 => format!("Quest: Besiege Woelfe in der Wildnis ({}/5)", self.kills.min(5)),
            2 => format!("Quest: Sammle Heilkräuter ({}/5) - gruene Pflanzen mit Bluete", self.herbs_collected.min(5)),
            3 => "Quest: Kehre zu Buergermeisterin Ilse zurueck (E)".into(),
            _ => "Quest abgeschlossen! Erkunde Auralis, kaempfe, level auf.".into(),
        }
    }
    fn interact(&mut self) {
        // Naechster NPC in 4 m
        let mut best: Option<(f32, usize)> = None;
        for (i, n) in self.npcs.iter().enumerate() {
            let d = (n.pos - self.pos).length();
            if d < 4.5 && best.map_or(true, |(bd, _)| d < bd) { best = Some((d, i)); }
        }
        let Some((_, i)) = best else { self.say("Niemand in der Naehe zum Reden."); return };
        let (name, role) = (self.npcs[i].def.name, self.npcs[i].def.role);
        if name == "Buergermeisterin Ilse" {
            match self.quest_stage {
                0 => { self.quest_stage = 1; self.talked = true;
                    self.dialog = Some("Ilse: Woelfe bedrohen unsere Wege! Besiege 5 Woelfe ausserhalb der Stadt. Schwert: Linksklick, Feuerball: 1.".into()); }
                3 => { self.quest_stage = 4; self.gold += 150; self.potions += 2; self.gain_xp(120);
                    self.dialog = Some("Ilse: Auralis dankt dir! +150 Gold, +2 Heiltraenke, +120 XP.".into()); }
                _ => self.dialog = Some(format!("Ilse: {}", self.quest_text())),
            }
        } else if role == "Haendlerin" || role == "Alchemistin" {
            if self.gold >= 15 { self.gold -= 15; self.potions += 1;
                self.dialog = Some(format!("{name} ({role}): Heiltrank verkauft (-15 Gold). Q = trinken. Traenke: {}", self.potions));
            } else { self.dialog = Some(format!("{name}: Ein Heiltrank kostet 15 Gold. Du hast {}.", self.gold)); }
        } else if role == "Priesterin" || role == "Wirtin" {
            self.hp = self.max_hp; self.mana = self.max_mana;
            self.dialog = Some(format!("{name} ({role}): Ruhe dich aus. HP und Mana sind voll."));
        } else {
            let lines = ["Schoener Tag in Auralis, oder?", "Pass auf die Woelfe vor den Toren auf!",
                "Die Strassen fuehren von Grauwacht in alle Orte. M zeigt die Karte.",
                "In den Bergen gibt es Skelette. Nimm Traenke mit (Q).",
                "F4 oeffnet den Editor, F1 die Grafik-Optionen."];
            let line = lines[(self.rng.next() as usize) % lines.len()];
            self.dialog = Some(format!("{name} ({role}): {line}"));
        }
    }
    fn attack(&mut self) {
        if self.atk_cd > 0.0 || self.dead_timer > 0.0 { return; }
        self.atk_cd = 0.42; self.swing = 0.25; self.sound(SoundKind::Swing);
        let fwd = Vec3::new(self.yaw.sin(), 0.0, -self.yaw.cos());
        let dmg = (26.0 + self.level as f32 * 3.0) * self.dmg_mult();
        let mut hit = 0;
        for e in self.enemies.iter_mut() {
            if !e.alive { continue; }
            let to = e.pos - self.pos; let dist = Vec3::new(to.x, 0.0, to.z).length();
            if dist < 3.4 && Vec3::new(to.x,0.0,to.z).normalize_or_zero().dot(fwd) > 0.35 {
                e.hp -= dmg; e.flash = 0.18; hit += 1;
            }
        }
        if hit > 0 { self.sound(SoundKind::Hit); self.say(format!("Schwerttreffer x{hit}!")); }
        self.collect_dead();
    }
    fn cast(&mut self, slot: u8) {
        match slot {
            1 => { // Feuerball
                if self.mana < 14.0 { self.say("Nicht genug Mana fuer Feuerball."); return; }
                self.mana -= 14.0;
                let dir = Vec3::new(self.yaw.sin() * self.pitch.cos(), self.pitch.sin(), -self.yaw.cos() * self.pitch.cos());
                self.projectiles.push(Projectile { pos: self.pos + dir * 1.2, vel: dir * 42.0, life: 3.0 });
                self.sound(SoundKind::Fire); self.say("Feuerball!");
            }
            2 => { // Heilung
                if self.mana < 22.0 { self.say("Nicht genug Mana fuer Heilung."); return; }
                self.mana -= 22.0; self.hp = (self.hp + 55.0).min(self.max_hp); self.sound(SoundKind::Heal);
                self.say(format!("Geheilt. HP {:.0}/{:.0}", self.hp, self.max_hp));
            }
            _ => { // Wirbelwind
                if self.mana < 18.0 { self.say("Nicht genug Mana fuer Wirbelwind."); return; }
                self.mana -= 18.0; self.swing = 0.4;
                let dmg = (34.0 + self.level as f32 * 3.0) * self.dmg_mult();
                let mut hit = 0;
                for e in self.enemies.iter_mut() {
                    if e.alive && (e.pos - self.pos).length() < 5.5 {
                        e.hp -= dmg; e.flash = 0.2; hit += 1;
                    }
                }
                self.say(format!("Wirbelwind trifft {hit} Gegner!"));
                self.collect_dead();
            }
        }
    }
    fn drink_potion(&mut self) {
        if self.potions == 0 { self.say("Keine Heiltraenke mehr! Haendlerin/Alchemistin verkauft welche (E)."); return; }
        self.potions -= 1; self.hp = (self.hp + 70.0).min(self.max_hp); self.sound(SoundKind::Heal);
        self.say(format!("Heiltrank getrunken. HP {:.0}/{:.0}, Traenke {}", self.hp, self.max_hp, self.potions));
    }
    fn collect_dead(&mut self) {
        let mut rewards = Vec::new();
        for e in self.enemies.iter_mut() {
            if e.alive && e.hp <= 0.0 {
                e.alive = false; e.respawn = 45.0;
                rewards.push((e.name(), e.pos, e.art));
            }
        }
        for (name, pos, art) in rewards {
            self.kills_total += 1;
            let xp = [30, 40, 70, 110][art as usize];
            let gold = 6 + (self.rng.next() % 18) as i64 + art as i64 * 8;
            self.loots.push(Loot { pos: Vec3::new(pos.x, terrain_height(pos.x, pos.z) + 0.5, pos.z),
                gold, potion: self.rng.f32() < 0.22 });
            if self.quest_stage == 1 && art == 0 {
                self.kills += 1;
                if self.kills >= 5 { self.quest_stage = 2; self.say("Quest geschafft! Jetzt 5 Heilkräuter sammeln."); }
                else { self.say(format!("Wolf besiegt ({}/5) +{xp} XP", self.kills)); }
            } else { self.say(format!("{name} besiegt! +{xp} XP - Loot liegt am Boden.")); }
            self.gain_xp(xp);
        }
    }
    fn update(&mut self, dt: f32) {
        self.time += dt;
        self.day_hours = (self.day_hours + dt * self.settings.day_speed * 24.0 / 720.0).rem_euclid(24.0);
        if self.moving { self.move_phase += dt * 9.0; }
        self.ambient_timer -= dt;
        if self.ambient_timer <= 0.0 {
            self.ambient_timer = self.rng.range(6.0, 14.0);
            if (6.0..20.0).contains(&self.day_hours) { self.sound(SoundKind::Bird); }
        }
        self.atk_cd = (self.atk_cd - dt).max(0.0);
        self.swing = (self.swing - dt).max(0.0);
        self.hurt_flash = (self.hurt_flash - dt).max(0.0);
        self.message_timer = (self.message_timer - dt).max(0.0);
        self.mana = (self.mana + dt * 2.4).min(self.max_mana);
        if self.dead_timer > 0.0 {
            self.dead_timer -= dt;
            if self.dead_timer <= 0.0 {
                self.hp = self.max_hp; self.mana = self.max_mana;
                self.pos = Vec3::new(0.0, terrain_height(0.0, 72.0) + 1.7, 72.0);
                self.say("Du erwachst in Grauwacht. Weiter geht's!");
            }
            return;
        }
        // NPCs wandern um ihren Ort
        for n in self.npcs.iter_mut() {
            let to = n.target - n.pos;
            if Vec3::new(to.x, 0.0, to.z).length() < 0.7 {
                let a = self.rng.range(0.0, std::f32::consts::TAU); let r = self.rng.range(5.0, 24.0);
                n.target = Vec3::new(n.def.home.x + a.cos()*r, n.def.home.y, n.def.home.z + a.sin()*r);
            } else {
                n.pos += Vec3::new(to.x, 0.0, to.z).normalize() * n.speed * dt;
                n.pos.y = terrain_height(n.pos.x, n.pos.z);
            }
        }
        // Gegner-KI: nur nahe Gegner simulieren (Performance), Rest schlaeft
        let mut player_damage = 0.0f32;
        for e in self.enemies.iter_mut() {
            e.flash = (e.flash - dt).max(0.0);
            if !e.alive {
                e.respawn -= dt;
                if e.respawn <= 0.0 { e.alive = true; e.hp = e.max_hp; e.pos = e.home; }
                continue;
            }
            let dist = (e.pos - self.pos).length();
            if dist > 130.0 { continue; }
            e.atk_cd = (e.atk_cd - dt).max(0.0);
            if dist < 42.0 && dist > 2.1 {
                let dir = Vec3::new(self.pos.x - e.pos.x, 0.0, self.pos.z - e.pos.z).normalize_or_zero();
                e.pos += dir * e.speed * dt;
                e.pos.y = terrain_height(e.pos.x, e.pos.z);
            } else if dist <= 2.3 && e.atk_cd <= 0.0 && !self.editor {
                e.atk_cd = 1.15; player_damage += e.dmg;
            } else if dist >= 42.0 {
                // langsam zum Spawn zurueck
                let dir = Vec3::new(e.home.x - e.pos.x, 0.0, e.home.z - e.pos.z);
                if dir.length() > 2.0 { e.pos += dir.normalize() * e.speed * 0.4 * dt; e.pos.y = terrain_height(e.pos.x, e.pos.z); }
            }
        }
        if player_damage > 0.0 {
            self.hp -= player_damage; self.hurt_flash = 0.35; self.sound(SoundKind::Hurt);
            if self.hp <= 0.0 { self.hp = 0.0; self.dead_timer = 3.0; self.say("Du bist gefallen! Respawn in Grauwacht..."); }
            else { self.say(format!("Aua! -{player_damage:.0} HP ({:.0}/{:.0}) - Q Heiltrank, 2 Heilung", self.hp, self.max_hp)); }
        }
        // Projektile
        let mut exploded: Vec<Vec3> = Vec::new();
        for pr in self.projectiles.iter_mut() {
            pr.life -= dt; pr.pos += pr.vel * dt;
            if pr.pos.y < terrain_height(pr.pos.x, pr.pos.z) { pr.life = 0.0; exploded.push(pr.pos); }
        }
        for e in self.enemies.iter_mut() {
            if !e.alive { continue; }
            for pr in self.projectiles.iter() {
                if pr.life > 0.0 && (e.pos + Vec3::new(0.0,0.8,0.0) - pr.pos).length() < 1.7 {
                    e.hp -= (46.0 + self.level as f32 * 4.0) * if self.char_class == 1 { 1.45 } else { 1.0 }; e.flash = 0.2;
                    exploded.push(pr.pos);
                }
            }
        }
        for pos in exploded {
            for pr in self.projectiles.iter_mut() { if (pr.pos - pos).length() < 0.01 { pr.life = 0.0; } }
            for e in self.enemies.iter_mut() {
                if e.alive && (e.pos - pos).length() < 3.6 { e.hp -= 18.0; e.flash = 0.2; }
            }
        }
        self.projectiles.retain(|pr| pr.life > 0.0);
        self.collect_dead();
        // Loot + Kraeuter einsammeln
        let mut got = Vec::new();
        self.loots.retain(|l| {
            if (l.pos - self.pos).length() < 2.4 { got.push((l.gold, l.potion)); false } else { true }
        });
        for (gold, potion) in got {
            self.sound(SoundKind::Loot);
            self.gold += gold; if potion { self.potions += 1; }
            self.say(format!("Loot: +{gold} Gold{} (gesamt {})", if potion { " + Heiltrank" } else { "" }, self.gold));
        }
        let mut picked = 0u32;
        for (pos, active) in self.herbs.iter_mut() {
            if *active && (*pos - self.pos).length() < 2.4 { *active = false; picked += 1; }
        }
        for _ in 0..picked {
            if self.quest_stage == 2 {
                self.herbs_collected += 1;
                if self.herbs_collected >= 5 { self.quest_stage = 3; self.say("Alle Kräuter! Zurueck zu Ilse in Grauwacht."); }
                else { self.say(format!("Heilkraut gesammelt ({}/5)", self.herbs_collected)); }
            } else { self.gold += 4; self.say("Heilkraut verkauft: +4 Gold"); }
            self.gain_xp(8);
        }
    }
    fn dyn_instances(&self) -> DynInstances {
        let mut d = DynInstances::default();
        // Animierte Gliedmassen als instanzierte Boxen (Arme/Beine schwingen beim Laufen)
        let limb = |d: &mut DynInstances, base: Vec3, yaw: f32, off: Vec3, swing: f32, len: f32, color: [f32;3]| {
            let rot = Mat4::from_rotation_y(yaw);
            let world_off = rot.transform_vector3(off);
            let m = Mat4::from_translation(base + world_off) * rot * Mat4::from_rotation_x(swing)
                * Mat4::from_translation(Vec3::new(0.0, -len * 0.5, 0.0))
                * Mat4::from_scale(Vec3::new(0.30, len / 0.55, 0.30));
            d.limbs.push(Instance::new(m, color));
        };
        for n in &self.npcs {
            if (n.pos - self.pos).length() > 220.0 { continue; }
            let walking = (n.target - n.pos).length() > 0.8;
            let phase = self.time * 7.0 + n.phase;
            let bob = if walking { phase.sin().abs() * 0.07 } else { (self.time * 1.6 + n.phase).sin() * 0.015 };
            let dir = n.target - n.pos; let yaw = dir.x.atan2(dir.z);
            let lean = if walking { 0.06 } else { 0.0 };
            d.npc.push(Instance::new(Mat4::from_translation(n.pos + Vec3::new(0.0, bob, 0.0))
                * Mat4::from_rotation_y(yaw) * Mat4::from_rotation_x(lean), n.def.color));
            let sw = if walking { phase.sin() * 0.65 } else { (self.time * 1.6 + n.phase).sin() * 0.06 };
            limb(&mut d, n.pos + Vec3::new(0.0, bob, 0.0), yaw, Vec3::new(-0.46, 1.02, 0.0), sw, 0.68, n.def.color);
            limb(&mut d, n.pos + Vec3::new(0.0, bob, 0.0), yaw, Vec3::new(0.46, 1.02, 0.0), -sw, 0.68, n.def.color);
            limb(&mut d, n.pos + Vec3::new(0.0, bob, 0.0), yaw, Vec3::new(-0.18, 0.55, 0.0), -sw, 0.55, [0.32,0.28,0.34]);
            limb(&mut d, n.pos + Vec3::new(0.0, bob, 0.0), yaw, Vec3::new(0.18, 0.55, 0.0), sw, 0.55, [0.32,0.28,0.34]);
        }
        for e in &self.enemies {
            if !e.alive || (e.pos - self.pos).length() > 260.0 { continue; }
            let dir = self.pos - e.pos; let yaw = dir.x.atan2(dir.z);
            let chasing = dir.length() < 42.0 && dir.length() > 2.1;
            let phase = self.time * 10.0 + e.home.x;
            let bob = if chasing { phase.sin().abs() * 0.09 } else { (self.time * 2.0 + e.home.z).sin() * 0.02 };
            let attack_lunge = if e.atk_cd > 0.95 { 0.18 } else { 0.0 };
            d.enemy.push(Instance::new(Mat4::from_translation(e.pos + Vec3::new(0.0, bob, 0.0))
                * Mat4::from_rotation_y(yaw) * Mat4::from_rotation_x(attack_lunge)
                * Mat4::from_scale(Vec3::splat(e.scale())), e.color()));
            let sw = if chasing { phase.sin() * 0.8 } else { 0.0 };
            for (lx, lz, ph) in [(-0.22,0.45,0.0),(0.22,0.45,3.14),(-0.22,-0.45,3.14),(0.22,-0.45,0.0)] {
                limb(&mut d, e.pos + Vec3::new(0.0, bob, 0.0), yaw,
                    Vec3::new(lx * e.scale(), 0.52 * e.scale(), lz * e.scale()),
                    (phase + ph).sin() * if chasing { 0.8 } else { 0.0 } + sw * 0.0,
                    0.52 * e.scale(), e.color());
            }
        }
        for pr in &self.projectiles {
            d.proj.push(Instance::new(Mat4::from_translation(pr.pos), [1.5, 0.75, 0.25]));
            d.proj.push(Instance::new(Mat4::from_translation(pr.pos - pr.vel.normalize_or_zero() * 0.55)
                * Mat4::from_scale(Vec3::splat(0.65)), [1.3, 0.45, 0.12]));
            d.proj.push(Instance::new(Mat4::from_translation(pr.pos - pr.vel.normalize_or_zero() * 1.05)
                * Mat4::from_scale(Vec3::splat(0.4)), [0.9, 0.3, 0.1]));
        }
        for l in &self.loots {
            if (l.pos - self.pos).length() > 200.0 { continue; }
            let bob = (self.time * 3.0 + l.pos.x).sin() * 0.15;
            d.loot.push(Instance::new(Mat4::from_translation(l.pos + Vec3::new(0.0, bob, 0.0))
                * Mat4::from_rotation_y(self.time * 1.5), if l.potion { [0.9,0.35,0.4] } else { [1.25,0.95,0.35] }));
        }
        for (pos, active) in &self.herbs {
            if *active && (*pos - self.pos).length() < 200.0 {
                let sway = (self.time * 2.2 + pos.x).sin() * 0.06;
                d.herb.push(Instance::new(Mat4::from_translation(*pos) * Mat4::from_rotation_z(sway), [1.0,1.0,1.0]));
            }
        }
        for o in &self.editor_objs {
            let inst = Instance::new(Mat4::from_translation(o.pos) * Mat4::from_rotation_y(o.yaw)
                * Mat4::from_scale(Vec3::splat(o.scale)), [1.0,1.0,1.0]);
            match o.kind { 0 => d.editor_tree.push(inst), 1 => d.editor_rock.push(inst), _ => d.editor_house.push(inst) };
        }
        // Wolken + Sonne/Mond (flache instanzierte Kugeln, ziehen langsam)
        let (_, _, sky, _, _, _) = day_light(self.day_hours);
        let cloud_col = [0.75 + sky[0] * 0.55, 0.78 + sky[1] * 0.5, 0.82 + sky[2] * 0.45];
        for i in 0..34 {
            let seed = i as f32 * 137.5;
            let span = 1500.0;
            let x = ((seed + self.time * 2.2 + self.pos.x * 0.25) % span) - span / 2.0 + self.pos.x * 0.75;
            let z = ((seed * 1.7) % span) - span / 2.0 + self.pos.z * 0.75;
            let y = 135.0 + (i % 5) as f32 * 16.0;
            let sc = 48.0 + (i % 7) as f32 * 11.0;
            d.clouds.push(Instance::new(Mat4::from_translation(Vec3::new(x, y, z))
                * Mat4::from_scale(Vec3::new(sc, sc * 0.16, sc * 0.55)), cloud_col));
        }
        let (sun_dir, sun_color, _, _, _, _) = day_light(self.day_hours);
        d.clouds.push(Instance::new(Mat4::from_translation(self.pos + sun_dir * 780.0)
            * Mat4::from_scale(Vec3::splat(34.0)),
            [sun_color[0] * 2.2, sun_color[1] * 2.2, sun_color[2] * 2.2]));
        // Spielerfigur (3rd Person mit V) + Schwert-Animation (auch 1st Person sichtbar)
        let feet = self.pos - Vec3::new(0.0, 1.7, 0.0);
        let col = CHAR_COLORS[self.char_color.min(CHAR_COLORS.len()-1)];
        if self.third_person {
            let bob = if self.moving { self.move_phase.sin().abs() * 0.07 } else { 0.0 };
            d.npc.push(Instance::new(Mat4::from_translation(feet + Vec3::new(0.0, bob, 0.0))
                * Mat4::from_rotation_y(self.yaw + std::f32::consts::PI), col));
            let sw = if self.moving { self.move_phase.sin() * 0.7 } else { 0.0 };
            let yaw = self.yaw + std::f32::consts::PI;
            limb(&mut d, feet + Vec3::new(0.0, bob, 0.0), yaw, Vec3::new(-0.46, 1.02, 0.0), sw, 0.68, col);
            limb(&mut d, feet + Vec3::new(0.0, bob, 0.0), yaw, Vec3::new(0.46, 1.02, 0.0),
                if self.swing > 0.0 { -2.2 + (0.25 - self.swing) * 7.0 } else { -sw }, 0.68, col);
            limb(&mut d, feet + Vec3::new(0.0, bob, 0.0), yaw, Vec3::new(-0.18, 0.55, 0.0), -sw, 0.55, [0.3,0.3,0.38]);
            limb(&mut d, feet + Vec3::new(0.0, bob, 0.0), yaw, Vec3::new(0.18, 0.55, 0.0), sw, 0.55, [0.3,0.3,0.38]);
        }
        // Schwert: schwingt beim Angriff, sonst ruhig unten rechts / in der Hand
        let fwd = Vec3::new(self.yaw.sin() * self.pitch.cos(), self.pitch.sin(), -self.yaw.cos() * self.pitch.cos());
        let right = Vec3::new(self.yaw.cos(), 0.0, self.yaw.sin());
        let swing_t = if self.swing > 0.0 { 1.0 - self.swing / 0.42 } else { 0.0 };
        let hand = if self.third_person {
            feet + Vec3::new(0.0, 1.0, 0.0) + right * 0.55 + fwd * 0.25
        } else {
            self.pos + fwd * 0.85 + right * 0.42 - Vec3::new(0.0, 0.38, 0.0)
        };
        let blade_pitch = -0.7 + swing_t * 2.4;
        d.player.push(Instance::new(Mat4::from_translation(hand + fwd * 0.45)
            * Mat4::from_rotation_y(self.yaw) * Mat4::from_rotation_x(blade_pitch)
            * Mat4::from_scale(Vec3::new(0.10, 0.12, 2.0)), [1.25, 1.3, 1.4]));
        d.player.push(Instance::new(Mat4::from_translation(hand)
            * Mat4::from_rotation_y(self.yaw) * Mat4::from_rotation_x(blade_pitch)
            * Mat4::from_scale(Vec3::new(0.55, 0.10, 0.12)), [0.85, 0.65, 0.25]));
        d
    }
    fn save_path() -> std::path::PathBuf {
        std::env::current_exe().ok().and_then(|p| p.parent().map(|d| d.join("auralis-rust-save.txt")))
            .unwrap_or_else(|| "auralis-rust-save.txt".into())
    }
    fn save(&mut self) {
        let mut txt = format!("pos {:.1} {:.1} {:.1}\nyaw {:.3}\nhp {:.0} mana {:.0} level {} xp {} gold {} potions {}\nquest {} kills {} herbs {}\n",
            self.pos.x, self.pos.y, self.pos.z, self.yaw, self.hp, self.mana, self.level, self.xp, self.gold, self.potions,
            self.quest_stage, self.kills, self.herbs_collected);
        txt += &format!("char {} {} {}\nday {:.2}\nsettings {} {} {} {} {:.0} {} {:.2} {:.2} {:.0} {:.2}\n",
            self.char_name, self.char_class, self.char_color, self.day_hours,
            self.settings.shadows as u8, self.settings.aa as u8, self.settings.fog as u8, self.settings.vsync as u8,
            self.settings.view_distance, self.settings.quality, self.settings.volume,
            self.settings.mouse_sens, self.settings.fov, self.settings.day_speed);
        for o in &self.editor_objs { txt += &format!("editor {} {:.1} {:.1} {:.1} {:.2} {:.2}\n", o.kind, o.pos.x, o.pos.y, o.pos.z, o.yaw, o.scale); }
        match std::fs::write(Self::save_path(), txt) {
            Ok(()) => self.say("Gespeichert (auralis-rust-save.txt). F9 laedt."),
            Err(e) => self.say(format!("Speichern fehlgeschlagen: {e}")),
        }
    }
    fn load(&mut self) {
        let Ok(txt) = std::fs::read_to_string(Self::save_path()) else { self.say("Kein Spielstand gefunden (F6 speichert)."); return };
        self.editor_objs.clear();
        for line in txt.lines() {
            let v: Vec<&str> = line.split_whitespace().collect();
            match v.first().copied() {
                Some("pos") if v.len() >= 4 => { self.pos = Vec3::new(v[1].parse().unwrap_or(0.0), v[2].parse().unwrap_or(7.0), v[3].parse().unwrap_or(72.0)); }
                Some("yaw") if v.len() >= 2 => self.yaw = v[1].parse().unwrap_or(0.0),
                Some("hp") if v.len() >= 11 => {
                    self.hp = v[1].parse().unwrap_or(140.0); self.mana = v[3].parse().unwrap_or(80.0);
                    self.level = v[5].parse().unwrap_or(1); self.xp = v[7].parse().unwrap_or(0);
                    self.gold = v[9].parse().unwrap_or(25); self.potions = v[11].parse().unwrap_or(3);
                    self.max_hp = 140.0 + (self.level - 1) as f32 * 18.0;
                    self.max_mana = 80.0 + (self.level - 1) as f32 * 8.0;
                }
                Some("quest") if v.len() >= 6 => {
                    self.quest_stage = v[1].parse().unwrap_or(0); self.kills = v[3].parse().unwrap_or(0);
                    self.herbs_collected = v[5].parse().unwrap_or(0);
                }
                Some("char") if v.len() >= 4 => {
                    self.char_name = v[1].parse().unwrap_or(0); self.char_class = v[2].parse().unwrap_or(0);
                    self.char_color = v[3].parse().unwrap_or(0);
                }
                Some("day") if v.len() >= 2 => self.day_hours = v[1].parse().unwrap_or(10.5),
                Some("settings") if v.len() >= 11 => {
                    self.settings.shadows = v[1] == "1"; self.settings.aa = v[2] == "1";
                    self.settings.fog = v[3] == "1"; self.settings.vsync = v[4] == "1";
                    self.settings.view_distance = v[5].parse().unwrap_or(520.0);
                    self.settings.quality = v[6].parse().unwrap_or(2);
                    self.settings.volume = v[7].parse().unwrap_or(0.7);
                    self.settings.mouse_sens = v[8].parse().unwrap_or(1.0);
                    self.settings.fov = v[9].parse().unwrap_or(66.0);
                    self.settings.day_speed = v[10].parse().unwrap_or(1.0);
                }
                Some("editor") if v.len() >= 7 => self.editor_objs.push(EditorObj {
                    kind: v[1].parse().unwrap_or(0),
                    pos: Vec3::new(v[2].parse().unwrap_or(0.0), v[3].parse().unwrap_or(0.0), v[4].parse().unwrap_or(0.0)),
                    yaw: v[5].parse().unwrap_or(0.0), scale: v[6].parse().unwrap_or(1.0) }),
                _ => {}
            }
        }
        let (base_hp, base_mana) = match self.char_class { 1 => (110.0, 145.0), 2 => (125.0, 95.0), _ => (180.0, 55.0) };
        self.max_hp = base_hp + (self.level - 1) as f32 * 18.0;
        self.max_mana = base_mana + (self.level - 1) as f32 * 8.0;
        self.hp = self.hp.min(self.max_hp); self.mana = self.mana.min(self.max_mana);
        self.say("Spielstand geladen.");
    }
    fn hud_lines(&self, fps: f32, frame_ms: f32, draws: u32, tris: u64, vis: usize, total_chunks: usize, mode: Mode) -> Vec<String> {
        let sel = |i: usize, cur: usize, text: String| if i == cur { format!("> {text}") } else { format!("  {text}") };
        let onoff = |b: bool| if b { "AN" } else { "AUS" };
        match mode {
            Mode::Menu => return vec![
                "AURALIS".into(),
                "RUST STUFE 3 - Schatten, Tag/Nacht, Wasser, Menues".into(),
                format!("{} der {} - Level {} - {} Uhr", self.char_name_text(), self.class_name(), self.level, clock_text(self.day_hours)),
                "".into(),
                sel(0, self.menu_index, "Spiel starten / Charakter".into()),
                sel(1, self.menu_index, "Spielstand laden".into()),
                sel(2, self.menu_index, "Einstellungen".into()),
                sel(3, self.menu_index, "Grafik (F1)".into()),
                sel(4, self.menu_index, "Beenden".into()),
                "".into(),
                "Pfeile/WASD + ENTER oder Maus-Klick".into(),
                format!("FPS {:.0}  Draw Calls {}  Chunks {}/{}", fps, draws, vis, total_chunks),
            ],
            Mode::Character => return vec![
                "CHARAKTER ERSTELLEN".into(),
                "Links/Rechts aendern, ENTER startet".into(),
                "".into(),
                sel(0, self.character_index, format!("Name:   < {} >", self.char_name_text())),
                sel(1, self.character_index, format!("Klasse: < {} >", self.class_name())),
                sel(2, self.character_index, format!("Farbe:  < {} >", ["Rot","Blau","Gruen","Gold","Violett"][self.char_color.min(4)])),
                "".into(),
                match self.char_class {
                    1 => "Magier: 110 HP, 145 Mana, Feuerball +45%".into(),
                    2 => "Jaeger: 125 HP, 95 Mana, +18% Tempo, +10% Schaden".into(),
                    _ => "Krieger: 180 HP, 55 Mana, +30% Nahkampf".into(),
                },
                sel(3, self.character_index, "ENTER: Auralis betreten".into()),
                "Esc = Hauptmenue".into(),
            ],
            Mode::Settings => return vec![
                "EINSTELLUNGEN".into(),
                "Links/Rechts aendern, Esc zurueck".into(),
                "".into(),
                sel(0, self.settings_index, format!("Lautstaerke: {:.0}%", self.settings.volume * 100.0)),
                sel(1, self.settings_index, format!("Maus-Empfindlichkeit: {:.1}x", self.settings.mouse_sens)),
                sel(2, self.settings_index, format!("Sichtfeld (FOV): {:.0}", self.settings.fov)),
                sel(3, self.settings_index, format!("Tagesgeschwindigkeit: {:.1}x", self.settings.day_speed)),
                sel(4, self.settings_index, format!("Uhrzeit: {} (T = +1 Stunde)", clock_text(self.day_hours))),
                sel(5, self.settings_index, "Spielstand speichern (F6)".into()),
                sel(6, self.settings_index, "Zurueck".into()),
            ],
            Mode::Graphics => return vec![
                "GRAFIK (F1)".into(),
                "Links/Rechts aendern, Esc zurueck".into(),
                "".into(),
                sel(0, self.graphics_index, format!("Qualitaet: {}", self.settings.quality_name())),
                sel(1, self.graphics_index, format!("Schatten: {}", onoff(self.settings.shadows))),
                sel(2, self.graphics_index, format!("Kantenglaettung MSAA 4x: {}", onoff(self.settings.aa))),
                sel(3, self.graphics_index, format!("Nebel: {}", onoff(self.settings.fog))),
                sel(4, self.graphics_index, format!("Sichtweite: {:.0} m", self.settings.view_distance)),
                sel(5, self.graphics_index, format!("VSync: {}", onoff(self.settings.vsync))),
                "".into(),
                format!("FPS {:.0}  {:.2} ms  Draw Calls {}  Dreiecke {}k", fps, frame_ms, draws, tris / 1000),
                "Post: Exposure + Saettigung + Vignette immer an".into(),
            ],
            Mode::Pause => return vec![
                "PAUSE".into(),
                format!("{} der {} - Level {} - {} - {} Uhr", self.char_name_text(), self.class_name(),
                    self.level, zone_name(self.pos.x, self.pos.z), clock_text(self.day_hours)),
                "".into(),
                sel(0, self.menu_index, "Weiter spielen".into()),
                sel(1, self.menu_index, "Einstellungen".into()),
                sel(2, self.menu_index, "Grafik (F1)".into()),
                sel(3, self.menu_index, "Speichern".into()),
                sel(4, self.menu_index, "Hauptmenue".into()),
            ],
            Mode::Playing => {}
        }
        if self.show_map {
            // ASCII-Karte: Orte + Spieler
            let mut lines = vec!["KARTE VON AURALIS  (M schliesst)  @ = du".to_string()];
            for row in 0..13 {
                let z = 663.0 - row as f32 * 110.5;
                let mut line = String::new();
                for col in 0..37 {
                    let x = -663.0 + col as f32 * 36.8;
                    let mut ch = if terrain_height(x, z) < WATER_Y { '~' } else if terrain_height(x,z) > 30.0 { '^' } else { '.' };
                    for pl in PLACES { if (x-pl.x).abs() < 20.0 && (z-pl.z).abs() < 55.0 { ch = pl.name.chars().next().unwrap(); } }
                    if (x-self.pos.x).abs() < 20.0 && (z-self.pos.z).abs() < 55.0 { ch = '@'; }
                    line.push(ch);
                }
                lines.push(line);
            }
            lines.push("G Grauwacht  S Salzhafen  A Auralia  F Festung  Y Yumara".into());
            lines.push(format!("Du: {}  X {:.0} Z {:.0}", zone_name(self.pos.x, self.pos.z), self.pos.x, self.pos.z));
            return lines;
        }
        if self.show_inventory {
            return vec![
                "INVENTAR  (I schliesst)".into(),
                format!("Level {}   XP {}/{}", self.level, self.xp, self.level * 100),
                format!("HP {:.0}/{:.0}   Mana {:.0}/{:.0}", self.hp, self.max_hp, self.mana, self.max_mana),
                format!("Gold {}   Heiltraenke {} (Q)", self.gold, self.potions),
                "Waffe: Eisenschwert (Linksklick)".into(),
                "Faehigkeiten: 1 Feuerball (14 Mana)  2 Heilung (22)  3 Wirbelwind (18)".into(),
                format!("Besiegte Gegner gesamt: {}", self.kills_total),
                self.quest_text(),
            ];
        }
        if self.show_help {
            return vec![
                "HILFE  (H schliesst)".into(),
                "WASD+Maus, Shift rennen, Space springen, Schwimmen geht langsam".into(),
                "Linksklick Schwert, 1 Feuerball, 2 Heilung, 3 Wirbelwind, Q Trank".into(),
                "E reden/kaufen/heilen, I Inventar, M Karte".into(),
                "F4 Editor: fliegen (Space/Strg), Tab Bauplan, Klick setzen,".into(),
                "   R drehen, +/- Groesse, Entf letztes loeschen, F6 speichert auch Editor".into(),
                "F1 Grafik, V Kamera 1st/3rd Person, T Uhrzeit +1h, Esc Pause".into(),
                "F2 Benchmark-Tour durch die Welt, F6 speichern, F9 laden".into(),
                "Esc = Maus frei / Menue. Orte: Grauwacht, Salzhafen, Auralia,".into(),
                "Sturmblick, Yumara, Festung Sturmwacht, Stillsee, Frostwacht.".into(),
            ];
        }
        let mut lines = vec![
            format!("{}  {}  Lv.{}  {} Uhr", zone_name(self.pos.x, self.pos.z), self.char_name_text(), self.level, clock_text(self.day_hours)),
            format!("HP {:.0}/{:.0}   Mana {:.0}/{:.0}   Gold {}   Traenke {}", self.hp, self.max_hp, self.mana, self.max_mana, self.gold, self.potions),
            format!("FPS {:.0}  {:.2} ms  Calls {}  Dreiecke {}k  Chunks {}/{}", fps, frame_ms, draws, tris/1000, vis, total_chunks),
            format!("Pos X {:.0} Y {:.0} Z {:.0} Blick {:.0}", self.pos.x, self.pos.y, self.pos.z,
                self.yaw.to_degrees().rem_euclid(360.0)),
            self.quest_text(),
        ];
        if self.editor {
            lines.push(format!("EDITOR AN: Bauplan {} (Tab) Klick setzen, R drehen, +/- Groesse, Entf loeschen, F4 aus",
                ["Baum","Fels","Haus"][self.editor_kind as usize]));
        }
        if self.dead_timer > 0.0 { lines.push(format!("GEFALLEN - Respawn in {:.0} s...", self.dead_timer.ceil())); }
        if self.hurt_flash > 0.0 { lines.push("!! TREFFER !!".into()); }
        if let Some(d) = &self.dialog { lines.push(d.clone()); }
        else if self.message_timer > 0.0 { lines.push(self.message.clone()); }
        else { lines.push("E reden  I Inventar  M Karte  H Hilfe  F1 Grafik  F4 Editor  V Kamera".into()); }
        lines.push(format!("BAR_HP {:.3}", (self.hp / self.max_hp).clamp(0.0, 1.0)));
        lines.push(format!("BAR_MANA {:.3}", (self.mana / self.max_mana).clamp(0.0, 1.0)));
        lines.push(format!("BAR_XP {:.3}", (self.xp as f32 / (self.level * 100) as f32).clamp(0.0, 1.0)));
        lines
    }
}

// ---------- Sound: generierte WAVs, Windows PlaySound (kein Extra-Asset) ----------
fn make_wav(samples: &[i16], sample_rate: u32) -> Vec<u8> {
    let mut out = Vec::with_capacity(44 + samples.len() * 2);
    let data_len = (samples.len() * 2) as u32;
    out.extend_from_slice(b"RIFF"); out.extend_from_slice(&(36 + data_len).to_le_bytes());
    out.extend_from_slice(b"WAVEfmt "); out.extend_from_slice(&16u32.to_le_bytes());
    out.extend_from_slice(&1u16.to_le_bytes()); out.extend_from_slice(&1u16.to_le_bytes());
    out.extend_from_slice(&sample_rate.to_le_bytes()); out.extend_from_slice(&(sample_rate * 2).to_le_bytes());
    out.extend_from_slice(&2u16.to_le_bytes()); out.extend_from_slice(&16u16.to_le_bytes());
    out.extend_from_slice(b"data"); out.extend_from_slice(&data_len.to_le_bytes());
    for v in samples { out.extend_from_slice(&v.to_le_bytes()); }
    out
}
fn synth_sound(kind: SoundKind, volume: f32) -> Vec<u8> {
    let sr = 22050u32;
    let (dur, f0, f1, noise_amt, wave) = match kind {
        SoundKind::Click => (0.07, 880.0, 660.0, 0.0, 0),
        SoundKind::Swing => (0.16, 900.0, 240.0, 0.55, 1),
        SoundKind::Hit => (0.13, 180.0, 70.0, 0.45, 0),
        SoundKind::Fire => (0.45, 320.0, 60.0, 0.8, 1),
        SoundKind::Heal => (0.5, 520.0, 980.0, 0.0, 0),
        SoundKind::Hurt => (0.2, 300.0, 140.0, 0.25, 2),
        SoundKind::Level => (0.8, 523.0, 1046.0, 0.0, 0),
        SoundKind::Loot => (0.28, 990.0, 1480.0, 0.0, 0),
        SoundKind::Bird => (0.35, 2400.0, 3100.0, 0.0, 0),
        SoundKind::Quest => (0.65, 659.0, 988.0, 0.0, 0),
    };
    let n = (sr as f32 * dur) as usize;
    let mut rng = Rng(0x50_554E44 + kind as u64);
    let mut samples = Vec::with_capacity(n);
    let mut phase = 0.0f32;
    for i in 0..n {
        let t = i as f32 / sr as f32;
        let frac = i as f32 / n as f32;
        let freq = f0 + (f1 - f0) * frac;
        phase += freq / sr as f32 * std::f32::consts::TAU;
        let tone = match wave { 1 => phase.sin() * 0.4, 2 => if phase.sin() > 0.0 { 0.55 } else { -0.55 }, _ => phase.sin() };
        let noise = rng.range(-1.0, 1.0) * noise_amt;
        let env = (1.0 - frac).powf(1.4) * (frac * 24.0).min(1.0);
        let chirp = if kind == SoundKind::Bird { (t * 18.0).sin().max(0.0) } else { 1.0 };
        let v = ((tone + noise) * env * chirp * volume.clamp(0.0, 1.0) * 0.75).clamp(-1.0, 1.0);
        samples.push((v * 32767.0) as i16);
    }
    make_wav(&samples, sr)
}
#[cfg(windows)]
fn play_sound(kind: SoundKind, volume: f32) {
    // PlaySoundW mit SND_MEMORY braucht den Puffer waehrend der Wiedergabe:
    // ein rotierender Pool gehaltener Puffer (max. 8 gleichzeitig).
    static POOL: std::sync::Mutex<Vec<Vec<u8>>> = std::sync::Mutex::new(Vec::new());
    #[link(name = "winmm")]
    extern "system" { fn PlaySoundW(psz_sound: *const u16, hmod: *mut std::ffi::c_void, fdw_sound: u32) -> i32; }
    let wav = synth_sound(kind, volume);
    let mut pool = POOL.lock().unwrap_or_else(|e| e.into_inner());
    pool.push(wav);
    if pool.len() > 8 { pool.remove(0); }
    let ptr = pool.last().unwrap().as_ptr() as *const u16;
    const SND_ASYNC: u32 = 0x0001; const SND_MEMORY: u32 = 0x0004; const SND_NODEFAULT: u32 = 0x0002;
    unsafe { PlaySoundW(ptr, std::ptr::null_mut(), SND_ASYNC | SND_MEMORY | SND_NODEFAULT); }
}
#[cfg(not(windows))]
fn play_sound(_kind: SoundKind, _volume: f32) {}

// ---------- Fenster-App ----------
struct App {
    window: Option<Arc<Window>>,
    surface: Option<wgpu::Surface<'static>>,
    config: Option<wgpu::SurfaceConfiguration>,
    gfx: Option<Gfx>,
    game: Option<Game>,
    mode: Mode,
    keys: std::collections::HashSet<KeyCode>,
    grabbed: bool,
    last: Instant,
    frame_times: Vec<f32>,
    stat_timer: f32,
    fps: f32, frame_ms: f32, draws: u32, tris: u64, vis_chunks: usize,
    benchmark: Option<f32>,
    bench_frames: Vec<f32>,
    log: Option<std::fs::File>,
    auto_benchmark: bool,
    first_frame: bool,
    surface_errors: u32,
    cursor: (f32, f32),
    return_mode: Mode,
}
impl App {
    fn new(auto_benchmark: bool) -> Self {
        let log_path = std::env::current_exe().ok()
            .and_then(|p| p.parent().map(|d| d.join("auralis-rust-benchmark.log")))
            .unwrap_or_else(|| "auralis-rust-benchmark.log".into());
        let log = std::fs::File::create(&log_path).ok();
        Self { window: None, surface: None, config: None, gfx: None, game: None, mode: Mode::Menu,
            keys: Default::default(), grabbed: false, last: Instant::now(),
            frame_times: Vec::new(), stat_timer: 0.0, fps: 0.0, frame_ms: 0.0,
            draws: 0, tris: 0, vis_chunks: 0, benchmark: None, bench_frames: Vec::new(),
            log, auto_benchmark, first_frame: false, surface_errors: 0, cursor: (0.0, 0.0), return_mode: Mode::Menu }
    }
    fn log_line(&mut self, s: &str) {
        log_global(s);
        if let Some(f) = &mut self.log { let _ = writeln!(f, "{s}"); let _ = f.flush(); }
    }
    fn set_grab(&mut self, grab: bool) {
        if let Some(w) = &self.window {
            if grab {
                let _ = w.set_cursor_grab(CursorGrabMode::Locked)
                    .or_else(|_| w.set_cursor_grab(CursorGrabMode::Confined));
                w.set_cursor_visible(false);
            } else {
                let _ = w.set_cursor_grab(CursorGrabMode::None);
                w.set_cursor_visible(true);
            }
        }
        self.grabbed = grab;
    }
    fn start_benchmark(&mut self) {
        self.benchmark = Some(0.0);
        self.bench_frames.clear();
        self.mode = Mode::Playing;
        if let Some(g) = &self.game {
            self.log_line(&format!("BENCHMARK START: Tour 40 s | Qualitaet {} Schatten {} MSAA {} Sichtweite {:.0} m Uhrzeit {}",
                g.settings.quality_name(), g.settings.shadows, g.settings.aa, g.settings.view_distance, clock_text(g.day_hours)));
        }
    }
    fn finish_benchmark(&mut self) {
        let mut v = self.bench_frames.clone();
        v.sort_by(|a, b| a.partial_cmp(b).unwrap());
        if !v.is_empty() {
            let avg = v.iter().sum::<f32>() / v.len() as f32;
            let p95 = v[(v.len() as f32 * 0.95) as usize];
            let min_fps = 1000.0 / v[v.len() - 1];
            let msg = format!("BENCHMARK ERGEBNIS: Frames={} Avg={:.1} FPS ({:.2} ms) p95={:.2} ms Min={:.1} FPS DrawCalls~{} Dreiecke~{}",
                v.len(), 1000.0 / avg, avg, p95, min_fps, self.draws, self.tris);
            self.log_line(&msg);
        }
        self.benchmark = None;
    }
    fn apply_vsync(&mut self) {
        let (Some(surface), Some(config), Some(gfx), Some(game)) =
            (&self.surface, &mut self.config, &self.gfx, &self.game) else { return };
        config.present_mode = if game.settings.vsync { wgpu::PresentMode::Fifo } else { wgpu::PresentMode::AutoNoVsync };
        surface.configure(&gfx.device, config);
    }
    fn menu_move(&mut self, delta: i32) {
        if let Some(g) = &mut self.game {
            let (idx, count) = match self.mode {
                Mode::Menu | Mode::Pause => (&mut g.menu_index, 5),
                Mode::Character => (&mut g.character_index, 4),
                Mode::Settings => (&mut g.settings_index, 7),
                Mode::Graphics => (&mut g.graphics_index, 6),
                Mode::Playing => return,
            };
            *idx = (*idx as i32 + delta).rem_euclid(count) as usize;
            g.sound(SoundKind::Click);
        }
    }
    fn menu_adjust(&mut self, delta: i32) {
        let mut vsync_changed = false;
        if let Some(g) = &mut self.game {
            let d = delta as f32;
            match self.mode {
                Mode::Character => match g.character_index {
                    0 => g.char_name = (g.char_name as i32 + delta).rem_euclid(CHAR_NAMES.len() as i32) as usize,
                    1 => g.char_class = (g.char_class as i32 + delta).rem_euclid(3) as usize,
                    2 => g.char_color = (g.char_color as i32 + delta).rem_euclid(CHAR_COLORS.len() as i32) as usize,
                    _ => {}
                },
                Mode::Settings => match g.settings_index {
                    0 => g.settings.volume = (g.settings.volume + d * 0.1).clamp(0.0, 1.0),
                    1 => g.settings.mouse_sens = (g.settings.mouse_sens + d * 0.2).clamp(0.2, 3.0),
                    2 => g.settings.fov = (g.settings.fov + d * 2.0).clamp(50.0, 100.0),
                    3 => g.settings.day_speed = (g.settings.day_speed + d * 0.5).clamp(0.0, 6.0),
                    4 => g.day_hours = (g.day_hours + d).rem_euclid(24.0),
                    _ => {}
                },
                Mode::Graphics => match g.graphics_index {
                    0 => { g.settings.quality = (g.settings.quality as i32 + delta).rem_euclid(3) as u8; g.settings.apply_quality(); }
                    1 => g.settings.shadows = !g.settings.shadows,
                    2 => g.settings.aa = !g.settings.aa,
                    3 => g.settings.fog = !g.settings.fog,
                    4 => g.settings.view_distance = (g.settings.view_distance + d * 60.0).clamp(260.0, 800.0),
                    5 => { g.settings.vsync = !g.settings.vsync; vsync_changed = true; }
                    _ => {}
                },
                _ => {}
            }
            g.sound(SoundKind::Click);
        }
        if vsync_changed { self.apply_vsync(); }
    }
    fn menu_confirm(&mut self, event_loop: &ActiveEventLoop) {
        match self.mode {
            Mode::Menu => {
                let idx = self.game.as_ref().map_or(0, |g| g.menu_index);
                match idx {
                    0 => self.mode = Mode::Character,
                    1 => { if let Some(g) = &mut self.game { g.load(); } self.mode = Mode::Playing; self.set_grab(true); }
                    2 => { self.return_mode = Mode::Menu; self.mode = Mode::Settings; }
                    3 => { self.return_mode = Mode::Menu; self.mode = Mode::Graphics; }
                    _ => event_loop.exit(),
                }
            }
            Mode::Character => {
                if let Some(g) = &mut self.game { g.apply_character(); }
                self.mode = Mode::Playing; self.set_grab(true);
            }
            Mode::Settings => {
                let idx = self.game.as_ref().map_or(0, |g| g.settings_index);
                if idx == 5 { if let Some(g) = &mut self.game { g.save(); } }
                if idx == 6 { self.mode = self.return_mode; if self.mode == Mode::Playing { self.set_grab(true); } }
            }
            Mode::Graphics => {}
            Mode::Pause => {
                let idx = self.game.as_ref().map_or(0, |g| g.menu_index);
                match idx {
                    0 => { self.mode = Mode::Playing; self.set_grab(true); }
                    1 => { self.return_mode = Mode::Pause; self.mode = Mode::Settings; }
                    2 => { self.return_mode = Mode::Pause; self.mode = Mode::Graphics; }
                    3 => { if let Some(g) = &mut self.game { g.save(); } }
                    _ => self.mode = Mode::Menu,
                }
            }
            Mode::Playing => {}
        }
        if let Some(g) = &mut self.game { g.sound(SoundKind::Click); }
    }
    fn on_key_press(&mut self, code: KeyCode, event_loop: &ActiveEventLoop) {
        if code == KeyCode::F2 && self.benchmark.is_none() {
            self.start_benchmark(); self.set_grab(true); return;
        }
        if code == KeyCode::F1 {
            if self.mode == Mode::Graphics {
                self.mode = self.return_mode;
                if self.mode == Mode::Playing { self.set_grab(true); }
            } else {
                self.return_mode = self.mode;
                self.mode = Mode::Graphics;
                self.set_grab(false);
            }
            return;
        }
        if self.mode != Mode::Playing {
            match code {
                KeyCode::Escape => match self.mode {
                    Mode::Character => self.mode = Mode::Menu,
                    Mode::Settings | Mode::Graphics => {
                        self.mode = self.return_mode;
                        if self.mode == Mode::Playing { self.set_grab(true); }
                    }
                    Mode::Pause => { self.mode = Mode::Playing; self.set_grab(true); }
                    Mode::Menu => event_loop.exit(),
                    Mode::Playing => {}
                },
                KeyCode::ArrowUp | KeyCode::KeyW => self.menu_move(-1),
                KeyCode::ArrowDown | KeyCode::KeyS => self.menu_move(1),
                KeyCode::ArrowLeft | KeyCode::KeyA => self.menu_adjust(-1),
                KeyCode::ArrowRight | KeyCode::KeyD => self.menu_adjust(1),
                KeyCode::Enter | KeyCode::Space => self.menu_confirm(event_loop),
                KeyCode::KeyT => { if let Some(g) = &mut self.game { g.day_hours = (g.day_hours + 1.0).rem_euclid(24.0); } }
                _ => {}
            }
            return;
        }
        if code == KeyCode::Escape {
            self.set_grab(false);
            if let Some(g) = &mut self.game { g.menu_index = 0; }
            self.mode = Mode::Pause;
            return;
        }
        if let Some(g) = &mut self.game {
            match code {
                KeyCode::KeyE => g.interact(),
                KeyCode::KeyQ => g.drink_potion(),
                KeyCode::Digit1 => g.cast(1),
                KeyCode::Digit2 => g.cast(2),
                KeyCode::Digit3 => g.cast(3),
                KeyCode::KeyI => { g.show_inventory = !g.show_inventory; g.show_map = false; g.show_help = false; }
                KeyCode::KeyM => { g.show_map = !g.show_map; g.show_inventory = false; g.show_help = false; }
                KeyCode::KeyH => { g.show_help = !g.show_help; g.show_inventory = false; g.show_map = false; }
                KeyCode::KeyV => { g.third_person = !g.third_person;
                    g.say(if g.third_person { "Kamera: 3rd Person" } else { "Kamera: 1st Person" }); }
                KeyCode::KeyT => { g.day_hours = (g.day_hours + 1.0).rem_euclid(24.0);
                    g.say(format!("Uhrzeit: {}", clock_text(g.day_hours))); }
                KeyCode::F4 => {
                    g.editor = !g.editor; g.fly = g.editor;
                    g.say(if g.editor { "Editor AN: fliegen, Tab Bauplan, Klick setzen, F4 aus." } else { "Editor AUS." });
                }
                KeyCode::Tab if g.editor => { g.editor_kind = (g.editor_kind + 1) % 3;
                    g.say(format!("Bauplan: {}", ["Baum","Fels","Haus"][g.editor_kind as usize])); }
                KeyCode::KeyR if g.editor => { if let Some(o) = g.editor_objs.last_mut() { o.yaw += 0.4; } }
                KeyCode::Equal | KeyCode::NumpadAdd if g.editor => { if let Some(o) = g.editor_objs.last_mut() { o.scale = (o.scale * 1.15).min(4.0); } }
                KeyCode::Minus | KeyCode::NumpadSubtract if g.editor => { if let Some(o) = g.editor_objs.last_mut() { o.scale = (o.scale / 1.15).max(0.3); } }
                KeyCode::Delete if g.editor => { g.editor_objs.pop(); g.say("Letztes Editor-Objekt geloescht."); }
                KeyCode::F6 => g.save(),
                KeyCode::F9 => g.load(),
                _ => {}
            }
        }
    }
    fn on_click(&mut self, event_loop: &ActiveEventLoop) {
        if self.mode != Mode::Playing {
            // Menue-Klick: Zeile aus Maus-Y schaetzen (Panel mittig, Zeilenhoehe wie HUD)
            let (Some(window), Some(g)) = (&self.window, &self.game) else { return };
            let size = window.inner_size();
            let lines = g.hud_lines(self.fps, self.frame_ms, self.draws, self.tris, self.vis_chunks,
                self.gfx.as_ref().map_or(144, |x| x.chunks.len()), self.mode);
            let scale = (size.height as f32 / 900.0).clamp(0.7, 1.35);
            let line_h = 34.0 * scale;
            let panel_h = lines.len() as f32 * line_h + 22.0 * scale;
            let panel_y = (size.height as f32 - panel_h) / 2.0;
            let row = ((self.cursor.1 - panel_y - 10.0 * scale) / line_h).floor() as i32;
            // Auswahl-Zeilen beginnen je nach Menue bei Zeile 4 (Haupt/Pause/Einstellungen/Grafik) bzw. 3 (Charakter)
            let first = if self.mode == Mode::Character { 3 } else { 4 };
            let count = match self.mode { Mode::Menu | Mode::Pause => 5, Mode::Character => 4,
                Mode::Settings => 7, Mode::Graphics => 6, Mode::Playing => 0 };
            let idx = row - first;
            if idx >= 0 && idx < count {
                if let Some(g) = &mut self.game {
                    match self.mode {
                        Mode::Menu | Mode::Pause => g.menu_index = idx as usize,
                        Mode::Character => g.character_index = idx as usize,
                        Mode::Settings => g.settings_index = idx as usize,
                        Mode::Graphics => g.graphics_index = idx as usize,
                        Mode::Playing => {}
                    }
                }
                // Linke/rechte Panel-Haelfte = Wert runter/rauf bei Einstellungs-Menues
                if matches!(self.mode, Mode::Character | Mode::Settings | Mode::Graphics)
                    && !(self.mode == Mode::Character && idx == 3) {
                    self.menu_adjust(if self.cursor.0 < size.width as f32 / 2.0 { -1 } else { 1 });
                } else {
                    self.menu_confirm(event_loop);
                }
            }
            return;
        }
        if !self.grabbed { self.set_grab(true); return; }
        if let Some(g) = &mut self.game {
            if g.editor {
                let fwd = Vec3::new(g.yaw.sin(), 0.0, -g.yaw.cos());
                let p = g.pos + fwd * 14.0;
                let y = terrain_height(p.x, p.z);
                g.editor_objs.push(EditorObj { kind: g.editor_kind, pos: Vec3::new(p.x, y, p.z), yaw: g.yaw, scale: 1.0 });
                g.say(format!("{} gesetzt ({} Objekte). F6 speichert.", ["Baum","Fels","Haus"][g.editor_kind as usize], g.editor_objs.len()));
            } else {
                g.dialog = None;
                g.attack();
            }
        }
    }
}
impl ApplicationHandler for App {
    fn resumed(&mut self, event_loop: &ActiveEventLoop) {
        if self.window.is_some() { return; }
        log_global("Fenster wird erstellt...");
        let window = match event_loop.create_window(
            Window::default_attributes().with_title("Auralis Rust - Stufe 3")
                .with_inner_size(winit::dpi::LogicalSize::new(1600, 900))) {
            Ok(w) => Arc::new(w),
            Err(e) => {
                fatal("Auralis Rust - Fehler", &format!("Fenster konnte nicht erstellt werden:\n{e}"));
                event_loop.exit();
                return;
            }
        };
        log_global(&format!("Fenster erstellt: {:?} (Skalierung {})", window.inner_size(), window.scale_factor()));
        let mut errors: Vec<String> = Vec::new();
        let mut ready = None;
        for (name, backends) in backend_attempts() {
            log_global(&format!("GPU-Versuch: {name}..."));
            let instance = wgpu::Instance::new(wgpu::InstanceDescriptor { backends, ..Default::default() });
            let surface = match instance.create_surface(window.clone()) {
                Ok(surf) => surf,
                Err(e) => { errors.push(format!("{name}: Surface: {e}")); continue; }
            };
            let adapter = match pollster::block_on(instance.request_adapter(&wgpu::RequestAdapterOptions {
                power_preference: wgpu::PowerPreference::HighPerformance,
                compatible_surface: Some(&surface), force_fallback_adapter: false,
            })) {
                Some(a) => a,
                None => { errors.push(format!("{name}: kein Adapter fuer dieses Fenster")); continue; }
            };
            let caps = surface.get_capabilities(&adapter);
            if caps.formats.is_empty() || caps.alpha_modes.is_empty() {
                errors.push(format!("{name}: Surface ohne Formate/Alpha-Modi"));
                continue;
            }
            let format = caps.formats.iter().copied().find(|f| f.is_srgb()).unwrap_or(caps.formats[0]);
            let present_mode = [wgpu::PresentMode::AutoNoVsync, wgpu::PresentMode::Mailbox,
                                wgpu::PresentMode::Immediate, wgpu::PresentMode::AutoVsync, wgpu::PresentMode::Fifo]
                .into_iter().find(|m| caps.present_modes.contains(m)).unwrap_or(caps.present_modes[0]);
            let size = window.inner_size();
            let config = wgpu::SurfaceConfiguration {
                usage: wgpu::TextureUsages::RENDER_ATTACHMENT, format,
                width: size.width.max(1), height: size.height.max(1),
                present_mode, alpha_mode: caps.alpha_modes[0],
                view_formats: vec![], desired_maximum_frame_latency: 2,
            };
            log_global(&format!("{name}: Format {format:?}, Present {present_mode:?}, {}x{}", config.width, config.height));
            match pollster::block_on(Gfx::new(adapter, format)) {
                Ok(gfx) => { surface.configure(&gfx.device, &config); ready = Some((surface, config, gfx)); break; }
                Err(e) => errors.push(format!("{name}: {e}")),
            }
        }
        let Some((surface, config, gfx)) = ready else {
            fatal("Auralis Rust - Keine GPU",
                &format!("Keine Grafikkarte konnte gestartet werden.\n\nVersuche:\n{}\n\nBitte Grafiktreiber pruefen und die Log-Datei an Muse schicken.", errors.join("\n")));
            event_loop.exit();
            return;
        };
        self.game = Some(Game::new(&gfx.world));
        let start = format!("Auralis Rust Stufe 3 | GPU: {} | Haeuser: {} Baeume: {} NPCs: {} Gegner: {} Chunks: {}",
            gfx.adapter_info, gfx.world.house_count, gfx.world.tree_count, gfx.world.npcs.len(),
            gfx.world.enemy_spawns.len(), gfx.chunks.len());
        self.gfx = Some(gfx);
        self.surface = Some(surface);
        self.config = Some(config);
        self.window = Some(window);
        self.log_line(&start);
        if self.auto_benchmark { self.start_benchmark(); self.set_grab(true); }
        self.last = Instant::now();
        if let Some(w) = &self.window { w.request_redraw(); }
    }
    fn device_event(&mut self, _el: &ActiveEventLoop, _id: winit::event::DeviceId, event: DeviceEvent) {
        if let DeviceEvent::MouseMotion { delta } = event {
            if self.grabbed && self.benchmark.is_none() && self.mode == Mode::Playing {
                if let Some(g) = &mut self.game {
                    let sens = 0.0022 * g.settings.mouse_sens;
                    g.yaw += delta.0 as f32 * sens;
                    g.pitch = (g.pitch - delta.1 as f32 * sens).clamp(-1.45, 1.45);
                }
            }
        }
    }
    fn window_event(&mut self, event_loop: &ActiveEventLoop, _id: WindowId, event: WindowEvent) {
        match event {
            WindowEvent::CloseRequested => event_loop.exit(),
            WindowEvent::Resized(size) => {
                if let (Some(s), Some(c), Some(g)) = (&self.surface, &mut self.config, &self.gfx) {
                    c.width = size.width.max(1); c.height = size.height.max(1);
                    s.configure(&g.device, c);
                }
            }
            WindowEvent::CursorMoved { position, .. } => { self.cursor = (position.x as f32, position.y as f32); }
            WindowEvent::MouseInput { state: ElementState::Pressed, button: winit::event::MouseButton::Left, .. } => self.on_click(event_loop),
            WindowEvent::KeyboardInput { event: KeyEvent { physical_key: PhysicalKey::Code(code), state, repeat, .. }, .. } => {
                match state {
                    ElementState::Pressed => { self.keys.insert(code); if !repeat { self.on_key_press(code, event_loop); } }
                    ElementState::Released => { self.keys.remove(&code); }
                }
            }
            WindowEvent::RedrawRequested => {
                let now = Instant::now();
                let dt = (now - self.last).as_secs_f32().min(0.1);
                self.last = now;
                self.frame_times.push(dt * 1000.0);
                if self.benchmark.is_some() { self.bench_frames.push(dt * 1000.0); }
                let mut hud_pos = Vec3::ZERO;
                if let Some(g) = &mut self.game {
                    if let Some(t) = &mut self.benchmark {
                        *t += dt; let tt = *t;
                        // Tour ueber die ganze Welt: Wegpunkte interpolieren
                        let pts = [Vec3::new(0.0,0.0,130.0), Vec3::new(0.0,0.0,40.0), Vec3::new(-300.0,0.0,150.0),
                            Vec3::new(-470.0,0.0,210.0), Vec3::new(-260.0,0.0,-360.0), Vec3::new(90.0,0.0,-430.0),
                            Vec3::new(430.0,0.0,-260.0), Vec3::new(260.0,0.0,430.0), Vec3::new(0.0,0.0,72.0)];
                        let seg_t = (tt / 40.0 * (pts.len() - 1) as f32).min((pts.len() - 1) as f32 - 0.001);
                        let i = seg_t.floor() as usize; let f = seg_t - i as f32;
                        let p = pts[i] + (pts[i+1] - pts[i]) * f;
                        g.pos = Vec3::new(p.x, terrain_height(p.x, p.z) + 9.0, p.z);
                        let dir = pts[i+1] - pts[i];
                        g.yaw = dir.x.atan2(-dir.z); g.pitch = -0.12;
                        g.update(dt);
                    } else if self.mode == Mode::Playing {
                        let in_water = terrain_height(g.pos.x, g.pos.z) < WATER_Y;
                        let base_speed = (if g.editor { 34.0 } else if in_water { 3.2 } else { 7.0 }) * g.speed_mult();
                        let speed = if self.keys.contains(&KeyCode::ShiftLeft) { base_speed * 2.1 } else { base_speed };
                        let fwd = Vec3::new(g.yaw.sin(), 0.0, -g.yaw.cos());
                        let right = Vec3::new(g.yaw.cos(), 0.0, g.yaw.sin());
                        let mut mv = Vec3::ZERO;
                        if self.keys.contains(&KeyCode::KeyW) { mv += fwd; }
                        if self.keys.contains(&KeyCode::KeyS) { mv -= fwd; }
                        if self.keys.contains(&KeyCode::KeyD) { mv += right; }
                        if self.keys.contains(&KeyCode::KeyA) { mv -= right; }
                        g.moving = mv.length() > 0.0;
                        if g.moving { g.pos += mv.normalize() * speed * dt; }
                        let ground = terrain_height(g.pos.x, g.pos.z) + 1.7;
                        if g.editor {
                            if self.keys.contains(&KeyCode::Space) { g.pos.y += speed * dt; }
                            if self.keys.contains(&KeyCode::ControlLeft) { g.pos.y -= speed * dt; }
                            g.pos.y = g.pos.y.max(ground);
                        } else {
                            if self.keys.contains(&KeyCode::Space) && g.pos.y <= ground + 0.05 { g.vel_y = 5.4; }
                            g.vel_y -= 14.0 * dt;
                            g.pos.y += g.vel_y * dt;
                            if g.pos.y < ground { g.pos.y = ground; g.vel_y = 0.0; }
                        }
                        g.pos.x = g.pos.x.clamp(-655.0, 655.0);
                        g.pos.z = g.pos.z.clamp(-655.0, 655.0);
                        if !g.editor {
                            if let Some(gfx) = &self.gfx {
                                let mut p = g.pos;
                                collide(&mut p, 0.55, &gfx.world.colliders);
                                g.pos.x = p.x; g.pos.z = p.z;
                            }
                        }
                        g.update(dt);
                    } else if matches!(self.mode, Mode::Menu | Mode::Character)
                        || (matches!(self.mode, Mode::Settings | Mode::Graphics) && self.return_mode == Mode::Menu) {
                        g.time += dt;
                        g.day_hours = (g.day_hours + dt * g.settings.day_speed * 24.0 / 720.0).rem_euclid(24.0);
                        let t = g.time * 0.05;
                        g.pos = Vec3::new(t.sin() * 90.0, terrain_height(0.0, 40.0) + 42.0, 40.0 + t.cos() * 90.0);
                        g.yaw = (-t.sin()).atan2(t.cos()) + std::f32::consts::PI;
                        g.pitch = -0.32;
                    } else {
                        g.time += dt; // Pause/Einstellungen: Welt steht, Spieleransicht bleibt
                    }
                    hud_pos = g.pos;
                }
                if self.benchmark.map_or(false, |t| t >= 40.0) {
                    self.finish_benchmark();
                    if self.auto_benchmark { event_loop.exit(); return; }
                    if let Some(g) = &mut self.game {
                        g.pos = Vec3::new(0.0, terrain_height(0.0, 72.0) + 1.7, 72.0); g.yaw = 0.0;
                    }
                }
                self.stat_timer += dt;
                if self.stat_timer >= 0.5 && !self.frame_times.is_empty() {
                    let avg = self.frame_times.iter().sum::<f32>() / self.frame_times.len() as f32;
                    self.frame_ms = avg; self.fps = 1000.0 / avg.max(0.001);
                    self.frame_times.clear(); self.stat_timer = 0.0;
                    let total = self.gfx.as_ref().map_or(0, |g| g.chunks.len());
                    let line = format!("FPS {:.0} ({:.2} ms) DrawCalls {} Dreiecke {} Chunks {}/{} Pos X {:.0} Y {:.0} Z {:.0} Zone {}",
                        self.fps, self.frame_ms, self.draws, self.tris, self.vis_chunks, total,
                        hud_pos.x, hud_pos.y, hud_pos.z, zone_name(hud_pos.x, hud_pos.z));
                    self.log_line(&line);
                }
                let (Some(surface), Some(config)) = (&self.surface, &self.config) else { return };
                let frame = match surface.get_current_texture() {
                    Ok(f) => f,
                    Err(e @ (wgpu::SurfaceError::Lost | wgpu::SurfaceError::Outdated)) => {
                        self.surface_errors += 1;
                        if self.surface_errors <= 5 { log_global(&format!("Surface {e:?} - neu konfigurieren (#{})", self.surface_errors)); }
                        if let Some(g) = &self.gfx { surface.configure(&g.device, config); }
                        if let Some(w) = &self.window { w.request_redraw(); }
                        return;
                    }
                    Err(e) => {
                        self.surface_errors += 1;
                        if self.surface_errors <= 5 { log_global(&format!("Surface-Fehler {e:?} (#{})", self.surface_errors)); }
                        if self.surface_errors > 300 {
                            fatal("Auralis Rust - Fehler", "Das Fenster bekommt kein Bild von der GPU (Surface-Fehler). Bitte Log-Datei an Muse schicken.");
                            event_loop.exit();
                        }
                        return;
                    }
                };
                let view = frame.texture.create_view(&wgpu::TextureViewDescriptor::default());
                if let (Some(gfx), Some(g)) = (&mut self.gfx, &mut self.game) {
                    let hud = g.hud_lines(self.fps, self.frame_ms, self.draws, self.tris, self.vis_chunks, gfx.chunks.len(), self.mode);
                    let dyn_inst = g.dyn_instances();
                    let dir = Vec3::new(g.yaw.sin() * g.pitch.cos(), g.pitch.sin(), -g.yaw.cos() * g.pitch.cos());
                    let cam_pos = if g.third_person && self.mode == Mode::Playing {
                        g.pos - dir * 6.5 + Vec3::new(0.0, 1.6, 0.0)
                    } else { g.pos };
                    let rp = RenderParams { cam_pos, yaw: g.yaw, pitch: g.pitch, time: g.time,
                        day_hours: g.day_hours, settings: g.settings,
                        centered_ui: self.mode != Mode::Playing };
                    let (d, t, v) = gfx.render(&view, config.width, config.height, &hud, &dyn_inst, &rp);
                    self.draws = d; self.tris = t; self.vis_chunks = v;
                    let volume = g.settings.volume;
                    for kind in g.sound_queue.drain(..) { play_sound(kind, volume); }
                }
                frame.present();
                if !self.first_frame {
                    self.first_frame = true;
                    log_global("Erstes Bild auf dem Bildschirm - Start erfolgreich.");
                }
                if let Some(w) = &self.window { w.request_redraw(); }
            }
            _ => {}
        }
    }
}

fn screenshot(path: &str) {
    let mut gfx = match pollster::block_on(Gfx::new_offscreen(wgpu::TextureFormat::Rgba8UnormSrgb)) {
        Ok(g) => g,
        Err(e) => { fatal("Auralis Rust - Fehler", &e); std::process::exit(1); }
    };
    println!("Screenshot-GPU: {}", gfx.adapter_info);
    let mut game = Game::new(&gfx.world);
    game.pos = Vec3::new(16.0, terrain_height(16.0, 96.0) + 7.0, 96.0);
    for _ in 0..120 { game.update(1.0/60.0); }
    let (w, h) = (1600u32, 900u32);
    let tex = gfx.device.create_texture(&wgpu::TextureDescriptor { label: None,
        size: wgpu::Extent3d { width: w, height: h, depth_or_array_layers: 1 },
        mip_level_count: 1, sample_count: 1, dimension: wgpu::TextureDimension::D2,
        format: wgpu::TextureFormat::Rgba8UnormSrgb,
        usage: wgpu::TextureUsages::RENDER_ATTACHMENT | wgpu::TextureUsages::COPY_SRC, view_formats: &[] });
    let view = tex.create_view(&wgpu::TextureViewDescriptor::default());
    game.third_person = true;
    game.day_hours = std::env::var("AURALIS_HOUR").ok().and_then(|v| v.parse().ok()).unwrap_or(10.5);
    let ui_mode = match std::env::var("AURALIS_UI").unwrap_or_default().as_str() {
        "menu" => Mode::Menu, "character" => Mode::Character,
        "graphics" => Mode::Graphics, "settings" => Mode::Settings, _ => Mode::Playing };
    let hud = game.hud_lines(0.0, 0.0, 0, 0, 0, gfx.chunks.len(), ui_mode);
    let dyn_inst = game.dyn_instances();
    let rp = RenderParams { cam_pos: game.pos, yaw: -0.18, pitch: -0.10, time: 2.0,
        day_hours: game.day_hours, settings: game.settings, centered_ui: ui_mode != Mode::Playing };
    let (d, t, v) = gfx.render(&view, w, h, &hud, &dyn_inst, &rp);
    println!("Draw Calls {d} Dreiecke {t} Chunks {v}/{} Haeuser {} Baeume {} NPCs {} Gegner {}",
        gfx.chunks.len(), gfx.world.house_count, gfx.world.tree_count, gfx.world.npcs.len(), gfx.world.enemy_spawns.len());
    let padded = ((w * 4 + 255) / 256) * 256;
    let buf = gfx.device.create_buffer(&wgpu::BufferDescriptor { label: None,
        size: (padded * h) as u64, usage: wgpu::BufferUsages::COPY_DST | wgpu::BufferUsages::MAP_READ, mapped_at_creation: false });
    let mut enc = gfx.device.create_command_encoder(&wgpu::CommandEncoderDescriptor::default());
    enc.copy_texture_to_buffer(
        wgpu::ImageCopyTexture { texture: &tex, mip_level: 0, origin: wgpu::Origin3d::ZERO, aspect: wgpu::TextureAspect::All },
        wgpu::ImageCopyBuffer { buffer: &buf, layout: wgpu::ImageDataLayout { offset: 0, bytes_per_row: Some(padded), rows_per_image: Some(h) } },
        wgpu::Extent3d { width: w, height: h, depth_or_array_layers: 1 });
    gfx.queue.submit(Some(enc.finish()));
    let slice = buf.slice(..);
    slice.map_async(wgpu::MapMode::Read, |_| {});
    gfx.device.poll(wgpu::Maintain::Wait);
    let data = slice.get_mapped_range();
    let mut img = image::RgbaImage::new(w, h);
    for y in 0..h { for x in 0..w {
        let i = (y * padded + x * 4) as usize;
        img.put_pixel(x, y, image::Rgba([data[i], data[i+1], data[i+2], 255]));
    }}
    drop(data); buf.unmap();
    img.save(path).expect("Screenshot speichern");
    println!("Screenshot gespeichert: {path}");
}

// ---------- Auto-Update: einmal installieren, danach nie wieder ZIP ----------
// Start prueft GitHub-Release (GeForce008/RoV, Tag rust-vX.Y.Z, Asset Auralis-Rust.exe).
// Neue Version: EXE herunterladen, pruefen, per verstecktem PowerShell-Skript ersetzen, neu starten.
// Jeder Schritt + Fortschritt ins Log; Fehler blockieren den Spielstart nie.
const UPDATE_API: &str = "https://api.github.com/repos/GeForce008/RoV/releases?per_page=20";
const UPDATE_ASSET: &str = "Auralis-Rust.exe";

fn parse_version(s: &str) -> Option<(u32, u32, u32)> {
    let t = s.trim().trim_start_matches("rust-").trim_start_matches('v');
    let mut p = t.split(|c: char| c == '.' || c == '-' || c == '+');
    Some((p.next()?.parse().ok()?, p.next().unwrap_or("0").parse().ok()?, p.next().unwrap_or("0").parse().ok()?))
}
fn json_str(json: &str, key: &str) -> Option<String> {
    let pat = format!("\"{key}\"");
    let i = json.find(&pat)? + pat.len();
    let rest = json[i..].trim_start().strip_prefix(':')?.trim_start().strip_prefix('"')?;
    let end = rest.find('"')?;
    Some(rest[..end].replace("\\/", "/"))
}
fn asset_url(json: &str) -> Option<String> {
    // browser_download_url des Assets mit passendem Namen
    for chunk in json.split("\"name\"").skip(1) {
        if chunk.trim_start().trim_start_matches(':').trim_start().starts_with(&format!("\"{UPDATE_ASSET}\"")) {
            return json_str(chunk, "browser_download_url");
        }
    }
    None
}
fn curl(args: &[&str]) -> Result<std::process::Output, String> {
    let mut cmd = std::process::Command::new(if cfg!(windows) { "curl.exe" } else { "curl" });
    cmd.args(args);
    #[cfg(windows)]
    { use std::os::windows::process::CommandExt; cmd.creation_flags(0x0800_0000); } // CREATE_NO_WINDOW
    cmd.output().map_err(|e| e.to_string())
}
fn check_update() -> bool {
    // true = Update laeuft, Programm beenden (Neustart durch Skript)
    log_global("Auto-Update: pruefe GitHub-Release...");
    let out = match curl(&["-fsSL", "--max-time", "8", "-H", "User-Agent: Auralis-Rust", UPDATE_API]) {
        Ok(o) if o.status.success() => o,
        Ok(o) => { log_global(&format!("Auto-Update: keine Verbindung/kein Release (curl {}), starte normal.", o.status)); return false; }
        Err(e) => { log_global(&format!("Auto-Update: curl fehlt ({e}), starte normal.")); return false; }
    };
    let json = String::from_utf8_lossy(&out.stdout);
    // Neuestes Rust-Release suchen (andere Releases wie pc-v6 ignorieren)
    let mut found: Option<(String, String)> = None;
    for seg in json.split("\"tag_name\"").skip(1) {
        if let Some(tag) = seg.trim_start().strip_prefix(':').map(|t| t.trim_start().trim_start_matches('"').split('"').next().unwrap_or("").to_string()) {
            if tag.starts_with("rust-v") {
                if let Some(url) = asset_url(seg) { found = Some((tag, url)); break; }
            }
        }
    }
    let Some((tag, url)) = found else {
        log_global("Auto-Update: Release ohne passende EXE, starte normal."); return false;
    };
    let (Some(new), Some(cur)) = (parse_version(&tag), parse_version(env!("CARGO_PKG_VERSION"))) else {
        log_global(&format!("Auto-Update: Version nicht lesbar ({tag}), starte normal.")); return false;
    };
    if new <= cur {
        log_global(&format!("Auto-Update: aktuell (v{}, Release {}).", env!("CARGO_PKG_VERSION"), tag));
        return false;
    }
    log_global(&format!("Auto-Update: neue Version {} gefunden (installiert v{}), lade herunter...", tag, env!("CARGO_PKG_VERSION")));
    show_message_box("Auralis Rust - Update wird installiert", &format!("Neue Version {tag} wird heruntergeladen.\nDas Spiel startet danach automatisch neu."));
    let exe = match std::env::current_exe() { Ok(e) => e, Err(e) => { log_global(&format!("Auto-Update FEHLER: EXE-Pfad {e}")); return false; } };
    let tmp = exe.with_extension("exe.neu");
    let tmp_s = tmp.to_string_lossy().to_string();
    match curl(&["-fL", "--max-time", "300", "--progress-bar", "-o", &tmp_s, &url]) {
        Ok(o) if o.status.success() => {
            let prog = String::from_utf8_lossy(&o.stderr);
            if let Some(last) = prog.lines().last() { log_global(&format!("Auto-Update Download: {}", last.trim())); }
        }
        Ok(o) => { log_global(&format!("Auto-Update FEHLER: Download curl {}, starte alte Version.", o.status)); let _ = std::fs::remove_file(&tmp); return false; }
        Err(e) => { log_global(&format!("Auto-Update FEHLER: Download {e}, starte alte Version.")); return false; }
    }
    // Pruefen: echte Windows-EXE (MZ) und plausible Groesse, sonst nie ersetzen
    let ok = std::fs::read(&tmp).map(|b| b.len() > 1_000_000 && &b[0..2] == b"MZ").unwrap_or(false);
    if !ok {
        log_global("Auto-Update FEHLER: heruntergeladene Datei ist keine gueltige EXE, starte alte Version.");
        let _ = std::fs::remove_file(&tmp); return false;
    }
    let size = std::fs::metadata(&tmp).map(|m| m.len()).unwrap_or(0);
    log_global(&format!("Auto-Update: Download ok ({:.1} MB), ersetze EXE und starte neu...", size as f64 / 1e6));
    #[cfg(windows)]
    {
        let script = std::env::temp_dir().join("auralis-rust-update.ps1");
        let ps = format!(
            "$pidWarte={}; while(Get-Process -Id $pidWarte -ErrorAction SilentlyContinue){{Start-Sleep -Milliseconds 200}}\n\
             Start-Sleep -Milliseconds 300\n\
             Copy-Item -LiteralPath '{exe}' -Destination '{exe}.alt' -Force -ErrorAction SilentlyContinue\n\
             Move-Item -LiteralPath '{tmp}' -Destination '{exe}' -Force\n\
             Start-Process -FilePath '{exe}' -ArgumentList '--updated'\n",
            std::process::id(), exe = exe.to_string_lossy().replace('\'', "''"), tmp = tmp_s.replace('\'', "''"));
        if std::fs::write(&script, ps).is_err() { log_global("Auto-Update FEHLER: Skript nicht schreibbar."); return false; }
        let mut cmd = std::process::Command::new("powershell.exe");
        cmd.args(["-NoProfile", "-ExecutionPolicy", "Bypass", "-WindowStyle", "Hidden", "-File", &script.to_string_lossy()]);
        use std::os::windows::process::CommandExt; cmd.creation_flags(0x0800_0000);
        match cmd.spawn() {
            Ok(_) => { log_global("Auto-Update: Neustart eingeleitet."); true }
            Err(e) => { log_global(&format!("Auto-Update FEHLER: Neustart {e}, starte alte Version.")); false }
        }
    }
    #[cfg(not(windows))]
    { log_global("Auto-Update: nur Windows, starte normal."); false }
}


fn main() {
    let log_path = init_logging();
    install_panic_hook();
    let args: Vec<String> = std::env::args().collect();
    log_global(&format!("Auralis Rust Stufe 3 v{} startet", env!("CARGO_PKG_VERSION")));
    log_global(&format!("Log-Datei: {}", log_path.display()));
    log_global(&format!("EXE: {}", std::env::current_exe().map(|p| p.display().to_string()).unwrap_or_else(|_| "?".into())));
    log_global(&format!("Argumente: {:?}", &args[1..]));
    if args.iter().any(|a| a == "--updated") { log_global("Auto-Update: neue Version erfolgreich gestartet."); }
    if !args.iter().any(|a| a == "--no-update" || a == "--screenshot" || a == "--benchmark") && check_update() { return; }
    if let Some(i) = args.iter().position(|a| a == "--screenshot") {
        screenshot(args.get(i + 1).map(|s| s.as_str()).unwrap_or("screenshot.png"));
        return;
    }
    let auto_benchmark = args.iter().any(|a| a == "--benchmark");
    let event_loop = match EventLoop::new() {
        Ok(el) => el,
        Err(e) => {
            fatal("Auralis Rust - Fehler",
                &format!("Event-Loop konnte nicht starten:\n{e}"));
            std::process::exit(1);
        }
    };
    event_loop.set_control_flow(ControlFlow::Poll);
    let mut app = App::new(auto_benchmark);
    match event_loop.run_app(&mut app) {
        Ok(()) => log_global("Programm normal beendet."),
        Err(e) => fatal("Auralis Rust - Fehler",
            &format!("Fenster-System-Fehler:\n{e}")),
    }
    let _ = Duration::ZERO; // (Platzhalter, haelt Import)
    let _ = Event::<()>::NewEvents(winit::event::StartCause::Init);
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn welt_1326_mit_orten() {
        let w = build_world();
        assert_eq!(WORLD_HALF * 2.0, 1326.0);
        assert_eq!(w.chunks.len(), 144);
        assert!(w.house_count > 180, "Haeuser: {}", w.house_count);
        assert!(w.tree_count > 1500, "Baeume: {}", w.tree_count);
        assert_eq!(w.npcs.len(), PLACES.len() * 10);
        assert!(w.enemy_spawns.len() > 120, "Gegner: {}", w.enemy_spawns.len());
        assert!(w.herbs.len() > 40);
        for pl in PLACES { assert!(terrain_height(pl.x, pl.z) > WATER_Y, "Ort {} unter Wasser", pl.name); }
        assert!(terrain_height(-640.0, 210.0) < WATER_Y, "Westmeer muss Wasser sein");
        assert!(terrain_height(620.0, -300.0) > 25.0, "Ostberge muessen hoch sein");
        assert_eq!(zone_name(0.0, 40.0), "Grauwacht");
        assert_eq!(zone_name(-470.0, 210.0), "Salzhafen");
    }
    #[test]
    fn chunk_culling_reduziert() {
        let w = build_world();
        let centers: Vec<Vec3> = w.chunks.iter().map(|c| c.center).collect();
        let near = visible_chunks(Vec3::new(0.0, 8.0, 40.0), 200.0, &centers).len();
        let far = visible_chunks(Vec3::new(0.0, 8.0, 40.0), 1400.0, &centers).len();
        assert!(near < far && near >= 9, "near={near} far={far}");
        assert_eq!(far, 144);
    }
    #[test]
    fn kollision_blockt() {
        let cols = vec![(Vec3::new(-5.0, 0.0, -5.0), Vec3::new(5.0, 6.0, 5.0))];
        let mut p = Vec3::new(0.0, 1.7, 5.2);
        collide(&mut p, 0.55, &cols);
        assert!(p.z >= 5.55 - 0.001, "z={}", p.z);
    }
    #[test]
    fn kampf_quest_loot() {
        let w = build_world();
        let mut g = Game::new(&w);
        // Quest annehmen: Ilse steht in Grauwacht, Spieler daneben stellen
        let ilse = g.npcs.iter().find(|n| n.def.name == "Buergermeisterin Ilse").unwrap().pos;
        g.pos = ilse + Vec3::new(1.5, 1.7, 0.0);
        g.interact();
        assert_eq!(g.quest_stage, 1);
        // Wolf vor den Spieler, Schwert + Feuerball
        let wolf = g.enemies.iter().position(|e| e.art == 0).unwrap();
        g.pos = Vec3::new(200.0, terrain_height(200.0, 200.0) + 1.7, 200.0);
        g.yaw = 0.0; // Blick -Z
        g.enemies[wolf].pos = g.pos + Vec3::new(0.0, -1.7, -2.2);
        g.enemies[wolf].hp = 20.0;
        g.attack();
        assert!(!g.enemies[wolf].alive, "Wolf muss tot sein");
        assert_eq!(g.kills, 1);
        assert!(!g.loots.is_empty(), "Loot muss liegen");
        // Loot einsammeln
        g.pos = g.loots[0].pos + Vec3::new(0.0, 0.5, 0.0);
        let gold_before = g.gold;
        g.update(0.016);
        assert!(g.gold > gold_before, "Gold muss steigen");
        // Feuerball + Heilung + Trank
        g.cast(1); assert_eq!(g.projectiles.len(), 1);
        g.hp = 50.0; g.cast(2); assert!(g.hp > 50.0);
        g.hp = 40.0; g.drink_potion(); assert!(g.hp > 40.0);
        // Gegner schlaegt zurueck
        let e2 = g.enemies.iter().position(|e| e.alive).unwrap();
        g.enemies[e2].pos = g.pos + Vec3::new(1.0, -1.0, 0.0);
        g.enemies[e2].atk_cd = 0.0;
        let hp_before = g.hp;
        g.update(0.016);
        assert!(g.hp < hp_before, "Gegner muss Schaden machen");
        // XP/Level
        g.gain_xp(250); assert!(g.level >= 2);
        // Karte/Inventar/Hilfe/HUD
        g.show_map = true; assert!(g.hud_lines(60.0, 16.0, 300, 100000, 40, 144, Mode::Playing).len() > 10);
        g.show_map = false; g.show_inventory = true;
        assert!(g.hud_lines(60.0, 16.0, 300, 100000, 40, 144, Mode::Playing)[0].contains("INVENTAR"));
        assert!(g.hud_lines(60.0, 16.0, 300, 100000, 40, 144, Mode::Menu)[0].contains("AURALIS"));
    }
    #[test]
    fn editor_und_save() {
        let w = build_world();
        let mut g = Game::new(&w);
        g.editor_objs.push(EditorObj { kind: 2, pos: Vec3::new(10.0, 5.0, 10.0), yaw: 0.5, scale: 1.2 });
        let d = g.dyn_instances();
        assert_eq!(d.editor_house.len(), 1);
        assert!(d.npc.len() > 0 && d.enemy.len() >= 0);
        g.gold = 777; g.save();
        let mut g2 = Game::new(&w);
        g2.load();
        assert_eq!(g2.gold, 777);
        assert_eq!(g2.editor_objs.len(), 1);
        let _ = std::fs::remove_file(Game::save_path());
    }
    #[test]
    fn npc_bewegung() {
        let w = build_world();
        let mut g = Game::new(&w);
        let start: Vec<Vec3> = g.npcs.iter().map(|n| n.pos).collect();
        for _ in 0..600 { g.update(1.0 / 60.0); }
        let moved = g.npcs.iter().zip(&start).filter(|(n, s)| (n.pos - **s).length() > 0.5).count();
        assert!(moved > 30, "bewegte NPCs: {moved}");
    }
    #[test]
    fn stufe3_menues_charakter_settings_sound() {
        let w = build_world();
        let mut g = Game::new(&w);
        for mode in [Mode::Menu, Mode::Character, Mode::Settings, Mode::Graphics, Mode::Pause] {
            let lines = g.hud_lines(60.0, 16.0, 500, 400000, 90, 144, mode);
            assert!(lines.len() >= 5, "{mode:?} zu kurz");
            assert!(lines.iter().any(|l| l.starts_with("> ")), "{mode:?} ohne Auswahl");
        }
        assert!(g.hud_lines(60.0,16.0,500,1,1,144,Mode::Graphics).iter().any(|l| l.contains("Schatten")));
        g.char_class = 1; g.apply_character();
        assert_eq!(g.max_mana, 145.0);
        assert!(g.sound_queue.contains(&SoundKind::Quest));
        let wav = synth_sound(SoundKind::Fire, 0.7);
        assert_eq!(&wav[0..4], b"RIFF");
        assert!(wav.len() > 5000);
        let (sun_day, _, sky_day, _, amb_day, sh_day) = day_light(12.0);
        let (sun_night, _, sky_night, _, amb_night, _) = day_light(0.0);
        assert!(sun_day.y > 0.7 && sky_day[2] > sky_night[2]);
        assert!(amb_day > amb_night && sh_day > 0.7);
        assert_eq!(clock_text(10.5), "10:30");
        let mut st = Settings::default();
        st.quality = 0; st.apply_quality(); assert!(!st.shadows && !st.aa);
        st.quality = 2; st.apply_quality(); assert!(st.shadows && st.aa);
        // Animation: Gliedmassen/Wolken/Spieler-Instanzen vorhanden
        g.third_person = true; g.moving = true; g.update(0.1);
        let d = g.dyn_instances();
        assert!(d.limbs.len() > 40, "Gliedmassen: {}", d.limbs.len());
        assert!(d.clouds.len() >= 35);
        assert_eq!(d.player.len(), 2);
        // Settings/Charakter/Day ueberleben Save/Load
        g.settings.volume = 0.3; g.settings.shadows = false; g.day_hours = 19.25; g.char_name = 3;
        g.save();
        let mut g2 = Game::new(&w); g2.load();
        assert!((g2.settings.volume - 0.3).abs() < 0.01 && !g2.settings.shadows);
        assert!((g2.day_hours - 19.25).abs() < 0.01 && g2.char_name == 3);
        let _ = std::fs::remove_file(Game::save_path());
    }

    #[test]
    fn auto_update_version_und_asset() {
        assert_eq!(parse_version("rust-v0.3.1"), Some((0,3,1)));
        assert!(parse_version("rust-v9.9.9") > parse_version(env!("CARGO_PKG_VERSION")));
        let j = r#"{"tag_name":"rust-v9.9.9","assets":[{"name":"x.zip","browser_download_url":"https://x/z"},{"name":"Auralis-Rust.exe","browser_download_url":"https://x/Auralis-Rust.exe"}]}"#;
        assert_eq!(json_str(j,"tag_name").unwrap(),"rust-v9.9.9");
        assert_eq!(asset_url(j).unwrap(),"https://x/Auralis-Rust.exe");
    }

}
