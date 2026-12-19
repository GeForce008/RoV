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

mod original_map;
mod models;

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
struct Vertex { pos: [f32; 3], normal: [f32; 3], uv: [f32; 2], color: [f32; 3],
    // Terrain-Splat [Gras, Weg/Erde, Sand, Fels]; Marker: x=-1 Grasbueschel,
    // x=-2 Partikel, w=-1 Himmel. Alle anderen Meshes: 0.
    splat: [f32; 4] }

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

// PBR-Materialien: Diffuse + Normal + ORM (AO/Roughness/Metalness),
// alle Texturen prozedural selbst erzeugt (tools/generate-textures.py, CC0).
const MAT_GRASS: usize = 0;
const MAT_COBBLE: usize = 1;
const MAT_DIRT: usize = 2;
const MAT_PLASTER: usize = 3;
const MAT_BRICK: usize = 4;
const MAT_STONE: usize = 5;
const MAT_PLANKS: usize = 6;
const MAT_ROOF: usize = 7;
const MAT_WATER: usize = 8;
const MAT_GRAVEL: usize = 9;
const MAT_METAL: usize = 10;
const MAT_BARK: usize = 11;
const MAT_LEAVES: usize = 12;
const MAT_CLOTH: usize = 13;
const MAT_LEATHER: usize = 14;
const MAT_SAND: usize = 15;
const MAT_SNOW: usize = 16;
const MAT_THATCH: usize = 17;
const MAT_MARBLE: usize = 18;
const MAT_FUR: usize = 19;
const MAT_COUNT: usize = 20;
const TEX_SETS: [(&[u8], &[u8], &[u8]); MAT_COUNT] = [
    (include_bytes!("../assets/texturen/grass_diff.jpg"), include_bytes!("../assets/texturen/grass_nor.jpg"), include_bytes!("../assets/texturen/grass_orm.jpg")), // GRASS
    (include_bytes!("../assets/texturen/cobble_diff.jpg"), include_bytes!("../assets/texturen/cobble_nor.jpg"), include_bytes!("../assets/texturen/cobble_orm.jpg")), // COBBLE
    (include_bytes!("../assets/texturen/dirt_diff.jpg"), include_bytes!("../assets/texturen/dirt_nor.jpg"), include_bytes!("../assets/texturen/dirt_orm.jpg")), // DIRT
    (include_bytes!("../assets/texturen/plaster_diff.jpg"), include_bytes!("../assets/texturen/plaster_nor.jpg"), include_bytes!("../assets/texturen/plaster_orm.jpg")), // PLASTER
    (include_bytes!("../assets/texturen/brick_diff.jpg"), include_bytes!("../assets/texturen/brick_nor.jpg"), include_bytes!("../assets/texturen/brick_orm.jpg")), // BRICK
    (include_bytes!("../assets/texturen/stone_diff.jpg"), include_bytes!("../assets/texturen/stone_nor.jpg"), include_bytes!("../assets/texturen/stone_orm.jpg")), // STONE
    (include_bytes!("../assets/texturen/planks_diff.jpg"), include_bytes!("../assets/texturen/planks_nor.jpg"), include_bytes!("../assets/texturen/planks_orm.jpg")), // PLANKS
    (include_bytes!("../assets/texturen/roof_diff.jpg"), include_bytes!("../assets/texturen/roof_nor.jpg"), include_bytes!("../assets/texturen/roof_orm.jpg")), // ROOF
    (include_bytes!("../assets/texturen/stone_diff.jpg"), include_bytes!("../assets/texturen/stone_nor.jpg"), include_bytes!("../assets/texturen/stone_orm.jpg")), // WATER
    (include_bytes!("../assets/texturen/gravel_diff.jpg"), include_bytes!("../assets/texturen/gravel_nor.jpg"), include_bytes!("../assets/texturen/gravel_orm.jpg")), // GRAVEL
    (include_bytes!("../assets/texturen/metal_diff.jpg"), include_bytes!("../assets/texturen/metal_nor.jpg"), include_bytes!("../assets/texturen/metal_orm.jpg")), // METAL
    (include_bytes!("../assets/texturen/bark_diff.jpg"), include_bytes!("../assets/texturen/bark_nor.jpg"), include_bytes!("../assets/texturen/bark_orm.jpg")), // BARK
    (include_bytes!("../assets/texturen/leaves_diff.jpg"), include_bytes!("../assets/texturen/leaves_nor.jpg"), include_bytes!("../assets/texturen/leaves_orm.jpg")), // LEAVES
    (include_bytes!("../assets/texturen/cloth_diff.jpg"), include_bytes!("../assets/texturen/cloth_nor.jpg"), include_bytes!("../assets/texturen/cloth_orm.jpg")), // CLOTH
    (include_bytes!("../assets/texturen/leather_diff.jpg"), include_bytes!("../assets/texturen/leather_nor.jpg"), include_bytes!("../assets/texturen/leather_orm.jpg")), // LEATHER
    (include_bytes!("../assets/texturen/sand_diff.jpg"), include_bytes!("../assets/texturen/sand_nor.jpg"), include_bytes!("../assets/texturen/sand_orm.jpg")), // SAND
    (include_bytes!("../assets/texturen/snow_diff.jpg"), include_bytes!("../assets/texturen/snow_nor.jpg"), include_bytes!("../assets/texturen/snow_orm.jpg")), // SNOW
    (include_bytes!("../assets/texturen/thatch_diff.jpg"), include_bytes!("../assets/texturen/thatch_nor.jpg"), include_bytes!("../assets/texturen/thatch_orm.jpg")), // THATCH
    (include_bytes!("../assets/texturen/marble_diff.jpg"), include_bytes!("../assets/texturen/marble_nor.jpg"), include_bytes!("../assets/texturen/marble_orm.jpg")), // MARBLE
    (include_bytes!("../assets/texturen/fur_diff.jpg"), include_bytes!("../assets/texturen/fur_nor.jpg"), include_bytes!("../assets/texturen/fur_orm.jpg")), // FUR
];

struct Rng(u64);
impl Rng {
    fn next(&mut self) -> u64 { self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407); self.0 >> 11 }
    fn f32(&mut self) -> f32 { ((self.next() >> 29) & 0xFFFFFF) as f32 / 16777216.0 }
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
        for i in 0..4 { self.verts.push(Vertex { pos: p[i].into(), normal: n.into(), uv: uvs[i], color, splat: [0.0; 4] }); }
        self.idx.extend_from_slice(&[base, base + 1, base + 2, base, base + 2, base + 3]);
    }
    fn quad_uv(&mut self, p: [Vec3; 4], n: Vec3, uvs: [[f32; 2]; 4], color: [f32; 3]) {
        let base = self.verts.len() as u32;
        for i in 0..4 { self.verts.push(Vertex { pos: p[i].into(), normal: n.into(), uv: uvs[i], color, splat: [0.0; 4] }); }
        self.idx.extend_from_slice(&[base, base + 1, base + 2, base, base + 2, base + 3]);
    }
    fn tri(&mut self, p: [Vec3; 3], n: Vec3, color: [f32; 3]) {
        let base = self.verts.len() as u32;
        let uvs = [[0.0, 0.0], [1.0, 0.0], [0.5, 1.0]];
        for i in 0..3 { self.verts.push(Vertex { pos: p[i].into(), normal: n.into(), uv: uvs[i], color, splat: [0.0; 4] }); }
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
    fn bx_rot(&mut self, c: Vec3, s: Vec3, yaw: f32, color: [f32; 3]) {
        let (sn, cs) = (yaw.sin(), yaw.cos());
        let h = s * 0.5;
        let pt = |lx: f32, ly: f32, lz: f32| Vec3::new(c.x + lx * cs + lz * sn, c.y + ly, c.z - lx * sn + lz * cs);
        let faces: [([f32;3],[f32;3],[f32;3],[f32;3],Vec3); 6] = [
            ([-h.x,h.y,h.z],[h.x,h.y,h.z],[h.x,h.y,-h.z],[-h.x,h.y,-h.z],Vec3::Y),
            ([-h.x,-h.y,-h.z],[h.x,-h.y,-h.z],[h.x,-h.y,h.z],[-h.x,-h.y,h.z],-Vec3::Y),
            ([-h.x,-h.y,h.z],[h.x,-h.y,h.z],[h.x,h.y,h.z],[-h.x,h.y,h.z],Vec3::new(sn,0.0,cs)),
            ([h.x,-h.y,-h.z],[-h.x,-h.y,-h.z],[-h.x,h.y,-h.z],[h.x,h.y,-h.z],Vec3::new(-sn,0.0,-cs)),
            ([h.x,-h.y,h.z],[h.x,-h.y,-h.z],[h.x,h.y,-h.z],[h.x,h.y,h.z],Vec3::new(cs,0.0,-sn)),
            ([-h.x,-h.y,-h.z],[-h.x,-h.y,h.z],[-h.x,h.y,h.z],[-h.x,h.y,-h.z],Vec3::new(-cs,0.0,sn)),
        ];
        for (a,b,cc,d,n) in faces {
            self.quad([pt(a[0],a[1],a[2]),pt(b[0],b[1],b[2]),pt(cc[0],cc[1],cc[2]),pt(d[0],d[1],d[2])], n, 1.6, color);
        }
    }
    fn roof_rot(&mut self, c: Vec3, w: f32, d: f32, y0: f32, h: f32, yaw: f32, color: [f32; 3]) {
        let (sn, cs) = (yaw.sin(), yaw.cos());
        let (hw, hd) = (w / 2.0 + 0.5, d / 2.0 + 0.5);
        let pt = |lx: f32, y: f32, lz: f32| Vec3::new(c.x + lx * cs + lz * sn, y, c.z - lx * sn + lz * cs);
        let n1 = Vec3::new(sn * hd, h, cs * hd).normalize();
        let n2 = Vec3::new(-sn * hd, h, -cs * hd).normalize();
        self.quad([pt(-hw,y0,hd), pt(hw,y0,hd), pt(hw,y0+h,0.0), pt(-hw,y0+h,0.0)], n1, w/4.0, color);
        self.quad([pt(hw,y0,-hd), pt(-hw,y0,-hd), pt(-hw,y0+h,0.0), pt(hw,y0+h,0.0)], n2, w/4.0, color);
        let g = [color[0]*0.85, color[1]*0.85, color[2]*0.85];
        self.tri([pt(hw-0.5,y0,-hd+0.5), pt(hw-0.5,y0,hd-0.5), pt(hw-0.5,y0+h,0.0)], Vec3::new(cs,0.0,-sn), g);
        self.tri([pt(-hw+0.5,y0,hd-0.5), pt(-hw+0.5,y0,-hd+0.5), pt(-hw+0.5,y0+h,0.0)], Vec3::new(-cs,0.0,sn), g);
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
        let (rings, seg) = (7usize, 10usize);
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
    fn ellipsoid(&mut self, c: Vec3, r: Vec3, color: [f32; 3]) {
        let (rings, seg) = (7usize, 10usize);
        for ri in 0..rings {
            let t0 = ri as f32 / rings as f32 * std::f32::consts::PI;
            let t1 = (ri + 1) as f32 / rings as f32 * std::f32::consts::PI;
            for si in 0..seg {
                let a0 = si as f32 / seg as f32 * std::f32::consts::TAU;
                let a1 = (si + 1) as f32 / seg as f32 * std::f32::consts::TAU;
                let pt = |t: f32, a: f32| Vec3::new(c.x + r.x*t.sin()*a.sin(), c.y + r.y*t.cos(), c.z + r.z*t.sin()*a.cos());
                let mid = pt((t0+t1)/2.0, (a0+a1)/2.0);
                let n = Vec3::new((mid.x-c.x)/(r.x*r.x), (mid.y-c.y)/(r.y*r.y), (mid.z-c.z)/(r.z*r.z)).normalize_or_zero();
                let base = self.verts.len() as u32;
                for (pp, uv) in [(pt(t1,a0),[a0/3.0,t1/2.0]),(pt(t1,a1),[a1/3.0,t1/2.0]),(pt(t0,a1),[a1/3.0,t0/2.0]),(pt(t0,a0),[a0/3.0,t0/2.0])] {
                    self.verts.push(Vertex { pos: pp.into(), normal: n.into(), uv, color, splat: [0.0; 4] });
                }
                self.idx.extend_from_slice(&[base, base+1, base+2, base, base+2, base+3]);
            }
        }
    }
    // Verjuengter Zylinder (Stamm, Turm, Saeule, Bein)
    fn frustum(&mut self, c: Vec3, r0: f32, r1: f32, h: f32, seg: usize, color: [f32; 3]) {
        for i in 0..seg {
            let a0 = i as f32 / seg as f32 * std::f32::consts::TAU;
            let a1 = (i + 1) as f32 / seg as f32 * std::f32::consts::TAU;
            let n = Vec3::new((a0.sin()+a1.sin())/2.0, (r0-r1)/h.max(0.01), (a0.cos()+a1.cos())/2.0).normalize();
            self.quad([
                Vec3::new(c.x + r0*a0.sin(), c.y, c.z + r0*a0.cos()),
                Vec3::new(c.x + r0*a1.sin(), c.y, c.z + r0*a1.cos()),
                Vec3::new(c.x + r1*a1.sin(), c.y + h, c.z + r1*a1.cos()),
                Vec3::new(c.x + r1*a0.sin(), c.y + h, c.z + r1*a0.cos())], n, 0.6, color);
        }
        let top = Vec3::new(c.x, c.y + h, c.z);
        for i in 0..seg {
            let a0 = i as f32 / seg as f32 * std::f32::consts::TAU;
            let a1 = (i + 1) as f32 / seg as f32 * std::f32::consts::TAU;
            self.tri([top, Vec3::new(c.x + r1*a1.sin(), c.y+h, c.z + r1*a1.cos()),
                      Vec3::new(c.x + r1*a0.sin(), c.y+h, c.z + r1*a0.cos())], Vec3::Y, color);
        }
    }
    // Rohr/Balken zwischen zwei Punkten (Aeste, Rigging, Lanzen, Beine)
    fn tube(&mut self, a: Vec3, b: Vec3, r: f32, seg: usize, color: [f32; 3]) {
        let axis = (b - a).normalize_or_zero();
        let helper = if axis.y.abs() > 0.9 { Vec3::X } else { Vec3::Y };
        let u = axis.cross(helper).normalize_or_zero();
        let v = axis.cross(u);
        for i in 0..seg {
            let a0 = i as f32 / seg as f32 * std::f32::consts::TAU;
            let a1 = (i + 1) as f32 / seg as f32 * std::f32::consts::TAU;
            let d0 = u * a0.cos() + v * a0.sin();
            let d1 = u * a1.cos() + v * a1.sin();
            self.quad([a + d0*r, a + d1*r, b + d1*r, b + d0*r], (d0+d1).normalize_or_zero(), 0.4, color);
        }
    }
    // Drehprofil (Fass, Vase, Laterne, Brunnen, Saeulenbasis): (Radius, Hoehe)-Paare
    fn lathe(&mut self, c: Vec3, profile: &[(f32, f32)], seg: usize, color: [f32; 3]) {
        for w in profile.windows(2) {
            let (r0, y0) = w[0]; let (r1, y1) = w[1];
            for i in 0..seg {
                let a0 = i as f32 / seg as f32 * std::f32::consts::TAU;
                let a1 = (i + 1) as f32 / seg as f32 * std::f32::consts::TAU;
                let n = Vec3::new((a0.sin()+a1.sin())/2.0, (r0-r1)/((y1-y0).abs()+0.05), (a0.cos()+a1.cos())/2.0).normalize();
                self.quad([
                    Vec3::new(c.x + r0*a0.sin(), c.y + y0, c.z + r0*a0.cos()),
                    Vec3::new(c.x + r0*a1.sin(), c.y + y0, c.z + r0*a1.cos()),
                    Vec3::new(c.x + r1*a1.sin(), c.y + y1, c.z + r1*a1.cos()),
                    Vec3::new(c.x + r1*a0.sin(), c.y + y1, c.z + r1*a0.cos())], n, 0.5, color);
            }
        }
    }
    fn torus(&mut self, c: Vec3, r_big: f32, r_small: f32, yaw: f32, color: [f32; 3]) {
        let (seg, ring) = (16usize, 7usize);
        let rot = Mat4::from_rotation_y(yaw);
        for i in 0..seg {
            let a0 = i as f32 / seg as f32 * std::f32::consts::TAU;
            let a1 = (i + 1) as f32 / seg as f32 * std::f32::consts::TAU;
            for j in 0..ring {
                let b0 = j as f32 / ring as f32 * std::f32::consts::TAU;
                let b1 = (j + 1) as f32 / ring as f32 * std::f32::consts::TAU;
                let pt = |a: f32, b: f32| {
                    let local = Vec3::new((r_big + r_small*b.cos())*a.cos(), (r_big + r_small*b.cos())*a.sin(), r_small*b.sin());
                    c + rot.transform_vector3(local)
                };
                let mid = pt((a0+a1)/2.0, (b0+b1)/2.0);
                let center = c + rot.transform_vector3(Vec3::new(r_big*((a0+a1)/2.0).cos(), r_big*((a0+a1)/2.0).sin(), 0.0));
                let n = (mid - center).normalize_or_zero();
                self.quad([pt(a0,b0), pt(a1,b0), pt(a1,b1), pt(a0,b1)], n, 0.3, color);
            }
        }
    }
    // Verjuengte Box (Torso, Rumpf, Klinge): unten s0, oben s1
    fn bx_taper(&mut self, c: Vec3, s0: Vec3, s1: Vec3, h: f32, yaw: f32, color: [f32; 3]) {
        let rot = Mat4::from_rotation_y(yaw);
        let pt = |lx: f32, ly: f32, lz: f32| c + rot.transform_vector3(Vec3::new(lx, ly, lz));
        let a = Vec3::new(s0.x, 0.0, s0.y) * 0.5;
        let b = Vec3::new(s1.x, 0.0, s1.y) * 0.5;
        let faces: [([f32;3],[f32;3],[f32;3],[f32;3]); 4] = [
            ([-a.x,0.0,a.z],[a.x,0.0,a.z],[b.x,h,b.z],[-b.x,h,b.z]),
            ([a.x,0.0,-a.z],[-a.x,0.0,-a.z],[-b.x,h,-b.z],[b.x,h,-b.z]),
            ([a.x,0.0,a.z],[a.x,0.0,-a.z],[b.x,h,-b.z],[b.x,h,b.z]),
            ([-a.x,0.0,-a.z],[-a.x,0.0,a.z],[-b.x,h,b.z],[-b.x,h,-b.z]),
        ];
        for (p0,p1,p2,p3) in faces {
            let (q0,q1,q2) = (pt(p0[0],p0[1],p0[2]), pt(p1[0],p1[1],p1[2]), pt(p2[0],p2[1],p2[2]));
            let n = (q1-q0).cross(q2-q0).normalize_or_zero();
            self.quad([q0, q1, q2, pt(p3[0],p3[1],p3[2])], n, 0.7, color);
        }
        self.quad([pt(-b.x,h,b.z), pt(b.x,h,b.z), pt(b.x,h,-b.z), pt(-b.x,h,-b.z)],
                  Vec3::Y, 0.7, color);
    }
    // Grasbueschel: 7 gebogene, verjuengte Halme (2 Dreiecke je Halm, beidseitig
    // ueber zwei gekreuzte Faecher) - instanziert tausendfach, Wind im Shader.
    fn grass_tuft(&mut self) {
        for i in 0..11 {
            let a = i as f32 / 11.0 * std::f32::consts::TAU + 0.35;
            let (dx, dz) = (a.cos(), a.sin());
            let (px, pz) = (-dz, dx); // quer zum Halm
            let lean = 0.20 + (i % 3) as f32 * 0.08;
            let hgt = 0.38 + (i % 4) as f32 * 0.07;
            let wid = 0.024;
            let base_c = Vec3::new(dx * 0.22, 0.0, dz * 0.22);
            let mid_c = Vec3::new(dx * (0.22 + lean * 0.6), hgt * 0.55, dz * (0.22 + lean * 0.6));
            let tip = Vec3::new(dx * (0.22 + lean * 1.25), hgt, dz * (0.22 + lean * 1.25));
            let shade = 0.82 + (i % 3) as f32 * 0.14;
            let rows: [(Vec3, f32, [f32;3]); 3] = [
                (base_c, wid, [0.15*shade, 0.28*shade, 0.13*shade]),
                (mid_c, wid * 0.72, [0.21*shade, 0.40*shade, 0.17*shade]),
                (tip, wid * 0.30, [0.30*shade, 0.50*shade, 0.22*shade]),
            ];
            for flip in [1.0f32, -1.0] {
                let base = self.verts.len() as u32;
                for (r, (c, hw, col)) in rows.iter().enumerate() {
                    for side in [-1.0f32, 1.0] {
                        let pos = *c + Vec3::new(px * hw * side, 0.0, pz * hw * side);
                        self.verts.push(Vertex { pos: pos.into(), normal: [0.0, 1.0, 0.0],
                            uv: [(side * 0.5 + 0.5), r as f32 * 0.5], color: *col,
                            splat: [-1.0, 0.0, 0.0, 0.0] });
                    }
                }
                let idx: [u32; 12] = if flip > 0.0 { [0,1,3, 0,3,2, 2,3,5, 2,5,4] }
                                     else { [1,0,2, 1,2,3, 3,2,4, 3,4,5] };
                self.idx.extend(idx.iter().map(|i| base + i));
            }
        }
    }
    // Himmelskuppel: Kugel mit umgekehrter Wicklung (von innen sichtbar).
    fn sky_dome(&mut self, r: f32) {
        let (rings, seg) = (14usize, 28usize);
        for ri in 0..rings {
            let t0 = ri as f32 / rings as f32 * std::f32::consts::PI;
            let t1 = (ri + 1) as f32 / rings as f32 * std::f32::consts::PI;
            for si in 0..seg {
                let a0 = si as f32 / seg as f32 * std::f32::consts::TAU;
                let a1 = (si + 1) as f32 / seg as f32 * std::f32::consts::TAU;
                let pt = |t: f32, a: f32| Vec3::new(r*t.sin()*a.sin(), r*t.cos(), r*t.sin()*a.cos());
                let base = self.verts.len() as u32;
                for pp in [pt(t1,a0), pt(t0,a0), pt(t0,a1), pt(t1,a1)] {
                    self.verts.push(Vertex { pos: pp.into(), normal: [0.0,1.0,0.0],
                        uv: [0.0,0.0], color: [1.0,1.0,1.0], splat: [0.0,0.0,0.0,-1.0] });
                }
                self.idx.extend_from_slice(&[base, base+1, base+2, base, base+2, base+3]);
            }
        }
    }
    // Partikel: kleines Oktaeder, emissiv im Shader (Marker splat.x=-2).
    fn particle(&mut self) {
        let pts = [Vec3::Y*0.5, -Vec3::Y*0.5, Vec3::X*0.5, -Vec3::X*0.5, Vec3::Z*0.5, -Vec3::Z*0.5];
        let faces = [(0,2,4),(0,4,3),(0,3,5),(0,5,2),(1,4,2),(1,3,4),(1,5,3),(1,2,5)];
        for f in faces {
            let base = self.verts.len() as u32;
            for i in [f.0, f.1, f.2] {
                self.verts.push(Vertex { pos: pts[i].into(), normal: [0.0,1.0,0.0],
                    uv: [0.0,0.0], color: [1.0,1.0,1.0], splat: [-2.0,0.0,0.0,0.0] });
            }
            self.idx.extend_from_slice(&[base, base+1, base+2]);
        }
    }
    // Beidseitiges Quad (Segel, Fahne, Fluegel)
    fn quad2(&mut self, p: [Vec3; 4], n: Vec3, uv_scale: f32, color: [f32; 3]) {
        self.quad(p, n, uv_scale, color);
        self.quad([p[3], p[2], p[1], p[0]], -n, uv_scale, color);
    }
}

// ---------- Welt: ORIGINALE Auralis-Map 1:1 (v5.7) ----------
// Daten: src/original_map.rs (exportiert aus engine.ts/state.ts/welt-overrides.json).
// Roh-Koordinaten wie im Original, Laufzeit x/z = roh * 1.7, Hoehen unskaliert,
// Wasser bei -0.55 - exakt wie scaleWorldPositions()/terrainHeight() im Browser-Spiel.
pub const WORLD_SCALE: f32 = 1.7;
const WORLD_MIN_X: f32 = -675.0 * WORLD_SCALE; // roh x -675..1275
const WORLD_MIN_Z: f32 = -875.0 * WORLD_SCALE; // roh z -875..1075
const WORLD_SIZE: f32 = 1950.0 * WORLD_SCALE;  // 3315 m inkl. Nord-/Ostlande
const CHUNK: f32 = WORLD_SIZE / 20.0;
const CHUNKS_PER_ROW: usize = 20;
const WATER_Y: f32 = -0.55;
fn w(v: f32) -> f32 { v * WORLD_SCALE }

fn smooth01(v: f32) -> f32 { let c = v.clamp(0.0, 1.0); c * c * (3.0 - 2.0 * c) }
fn smoothstep(a: f32, b: f32, x: f32) -> f32 { smooth01((x - a) / (b - a)) }
fn noise2(x: f32, z: f32) -> f32 {
    let xi = x.floor(); let zi = z.floor();
    let (xf, zf) = (x - xi, z - zi);
    let h = |a: f32, b: f32| { let v = (a * 127.1 + b * 311.7).sin() * 43758.5453; v - v.floor() };
    let (u, v) = (xf * xf * (3.0 - 2.0 * xf), zf * zf * (3.0 - 2.0 * zf));
    h(xi, zi) * (1.0-u) * (1.0-v) + h(xi+1.0, zi) * u * (1.0-v) + h(xi, zi+1.0) * (1.0-u) * v + h(xi+1.0, zi+1.0) * u * v
}
fn fast_noise(x: f32, z: f32) -> f32 {
    let (xi, zi) = (x.floor() as i32, z.floor() as i32);
    let (xf, zf) = (x - xi as f32, z - zi as f32);
    let h = |a: i32, b: i32| {
        let mut v = (a as u32).wrapping_mul(374761393).wrapping_add((b as u32).wrapping_mul(668265263));
        v = (v ^ (v >> 13)).wrapping_mul(1274126177);
        ((v ^ (v >> 16)) & 0xFFFFFF) as f32 / 16777216.0
    };
    let (u, v) = (xf * xf * (3.0 - 2.0 * xf), zf * zf * (3.0 - 2.0 * zf));
    h(xi, zi) * (1.0-u) * (1.0-v) + h(xi+1, zi) * u * (1.0-v)
        + h(xi, zi+1) * (1.0-u) * v + h(xi+1, zi+1) * u * v
}
fn dist_seg(x: f32, z: f32, x1: f32, z1: f32, x2: f32, z2: f32) -> f32 {
    let (dx, dz) = (x2 - x1, z2 - z1);
    let t = (((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz)).clamp(0.0, 1.0);
    ((x - (x1 + dx * t)).powi(2) + (z - (z1 + dz * t)).powi(2)).sqrt()
}
fn river_path() -> &'static Vec<(f32, f32)> {
    static P: std::sync::OnceLock<Vec<(f32, f32)>> = std::sync::OnceLock::new();
    P.get_or_init(|| {
        // Chaikin-Glaettung x3 wie chaikinPath(RIVER_PATH_RAW, 3) im Original
        let mut pts: Vec<(f32, f32)> = original_map::RIVER.to_vec();
        for _ in 0..3 {
            let mut out = vec![pts[0]];
            for i in 0..pts.len() - 1 {
                let (a, b) = (pts[i], pts[i + 1]);
                out.push((a.0 * 0.75 + b.0 * 0.25, a.1 * 0.75 + b.1 * 0.25));
                out.push((a.0 * 0.25 + b.0 * 0.75, a.1 * 0.25 + b.1 * 0.75));
            }
            out.push(*pts.last().unwrap());
            pts = out;
        }
        pts
    })
}
fn dist_river_raw(x: f32, z: f32) -> f32 {
    let p = river_path();
    (0..p.len() - 1).map(|i| dist_seg(x, z, p[i].0, p[i].1, p[i + 1].0, p[i + 1].1))
        .fold(f32::INFINITY, f32::min)
}
fn profile(d: f32, prof: &[(f32, f32)], smooth: bool) -> f32 {
    for i in 1..prof.len() {
        if d <= prof[i].0 {
            let (r0, h0) = prof[i - 1]; let (r1, h1) = prof[i];
            let t = (d - r0) / (r1 - r0);
            return h0 + (h1 - h0) * if smooth { smooth01(t) } else { t };
        }
    }
    prof[prof.len() - 1].1
}
fn plateau(h: f32, x: f32, z: f32, cx: f32, cz: f32, inner: f32, outer: f32, target: f32) -> f32 {
    let d = ((x - cx).powi(2) + (z - cz).powi(2)).sqrt();
    if d < outer { let t = ((d - inner) / (outer - inner)).max(0.0); target * (1.0 - t) + h * t } else { h }
}

/// terrainHeightRaw() aus engine.ts, 1:1 portiert (Roh-Koordinaten).
fn terrain_raw(x: f32, z: f32) -> f32 {
    let mut h = (x * 0.021).sin() * 2.2 + (z * 0.017).cos() * 2.6 + ((x + z) * 0.008).sin() * 3.4;
    let md = ((x - 105.0).powi(2) + (z + 105.0).powi(2)).sqrt();
    h += (26.0 - md * 0.32).max(0.0) * 1.15;
    let md2 = ((x - 60.0).powi(2) + (z + 135.0).powi(2)).sqrt();
    h += (18.0 - md2 * 0.3).max(0.0);
    if z > 96.0 { h -= smooth01((z - 96.0) / 34.0) * 6.8; }
    let ld = ((x + 34.0).powi(2) + (z + 42.0).powi(2)).sqrt();
    if ld < 40.0 {
        let ph = profile(ld, &[(0.0,-2.7),(12.0,-2.5),(18.0,-1.7),(21.0,-1.05),(23.6,-0.5),(26.0,-0.05),(29.0,0.4),(34.0,0.85)], true);
        let sm = smooth01((ld - 29.0) / 11.0);
        h = ph * (1.0 - sm) + h * sm;
    }
    h = plateau(h, x, z, 0.0, 72.0, 38.0, 58.0, 1.2);          // Grauwacht
    h = plateau(h, x, z, 88.0, -38.0, 20.0, 34.0, 3.2);       // Festung Sturmwacht
    h = plateau(h, x, z, -84.0, -84.0, 18.0, 32.0, 2.4);      // Ruinen Karath
    for (px, pz, ph) in [(-195.0,-240.0,34.0),(-125.0,-245.0,30.0),(-225.0,-185.0,27.0),(-105.0,-205.0,22.0),(-175.0,-275.0,38.0)] {
        let d = ((x - px).powi(2) + (z - pz).powi(2)).sqrt();
        h += (ph - d * 0.42).max(0.0);
    }
    h = plateau(h, x, z, -150.0, -185.0, 26.0, 46.0, 5.5);     // Frostlager
    { let d = ((x + 198.0).powi(2) + (z + 32.0).powi(2)).sqrt();
      if d < 62.0 { let t = ((d - 34.0) / 28.0).max(0.0); h = (11.0 + (x * 0.05).sin() * 1.1) * (1.0 - t) + h * t; } }
    h = plateau(h, x, z, 175.0, 70.0, 36.0, 58.0, 0.7);        // Nebelmoor
    { let d = ((x - 235.0).powi(2) + (z + 58.0).powi(2)).sqrt();
      if d < 85.0 { let dune = 2.2 + (x * 0.055 + z * 0.02).sin() * 1.7 + (z * 0.07).cos() * 1.1;
        let t = ((d - 55.0) / 30.0).max(0.0); h = dune * (1.0 - t) + h * t; } }
    h = plateau(h, x, z, 228.0, -52.0, 11.0, 22.0, 1.6);       // Oasen-Camp
    let od = ((x - 214.0).powi(2) + (z + 40.0).powi(2)).sqrt();
    if od < 20.0 {
        let ph = profile(od, &[(0.0,0.15),(4.0,0.3),(6.5,0.62),(8.4,1.0),(10.0,1.45),(12.5,1.8)], false);
        let sm = smooth01((od - 10.0) / 7.0); h = ph * (1.0 - sm) + h * sm;
    }
    h = plateau(h, x, z, -165.0, 86.0, 40.0, 62.0, 1.5);       // Salzhafen
    if z > 108.0 && x > -215.0 && x < -115.0 { h -= (z - 108.0) * 0.18; }
    h = plateau(h, x, z, -98.0, 48.0, 17.0, 30.0, 1.8);        // Gruenau
    h = plateau(h, x, z, 132.0, 18.0, 17.0, 30.0, 2.6);        // Sturmblick
    let volc = ((x - 266.0).powi(2) + (z + 252.0).powi(2)).sqrt();
    h += (36.0 - volc * 0.5).max(0.0);
    if volc < 15.0 { h -= (15.0 - volc) * 0.85; }
    h = plateau(h, x, z, 208.0, -188.0, 24.0, 42.0, 3.2);      // Aschenwacht
    h = plateau(h, x, z, 242.0, -220.0, 15.0, 30.0, 7.5);
    { let d = ((x + 258.0).powi(2) + (z - 52.0).powi(2)).sqrt();
      if d < 100.0 { let fall = (1.0 - d / 100.0).max(0.0);
        h += ((x * 0.045).sin() * (z * 0.04).cos() * 2.7 + 2.3) * fall; } }
    h = plateau(h, x, z, -258.0, 52.0, 21.0, 38.0, 2.4);       // Rebenhain
    if z > 104.0 && x > -215.0 && x < -115.0 { h = h.min(1.5 - (z - 104.0) * 0.17); }
    else if z > 94.0 { h = h.min(1.3 - (z - 94.0) * 0.16); }
    let edge = x.abs().max((z + 40.0).abs());
    if edge > 322.0 { let sm = smooth01((edge - 322.0) / 58.0); h = h * (1.0 - sm) + (-3.2) * sm; }
    // Pirateninsel Sturmhafen
    let isl_d = ((x + 285.0).powi(2) + (z - 235.0).powi(2)).sqrt();
    if isl_d < 105.0 {
        let mut ih = if isl_d < 40.0 { 2.3 + (x * 0.06).sin() * (z * 0.05).cos() * 0.35 }
            else if isl_d < 62.0 { let sm = smooth01((isl_d - 40.0) / 22.0); 2.3 * (1.0 - sm) + (-2.1) * sm }
            else { -2.1 - ((isl_d - 62.0) * 0.05).min(1.4) };
        let hill = ((x + 320.0).powi(2) + (z - 264.0).powi(2)).sqrt();
        ih += (13.5 - hill * 0.42).max(0.0);
        ih = plateau(ih, x, z, -285.0, 222.0, 21.0, 34.0, 2.3);
        ih = plateau(ih, x, z, -238.0, 248.0, 14.0, 24.0, 2.6);
        ih = plateau(ih, x, z, -285.0, 186.0, 9.0, 20.0, 1.1);
        let bsm = smooth01((isl_d - 82.0) / 20.0);
        h = ih * (1.0 - bsm) + h * bsm;
    }
    // Dschungelinsel Yumara
    let jun_d = ((x - 235.0).powi(2) + (z - 238.0).powi(2)).sqrt();
    if jun_d < 115.0 {
        let mut jh = if jun_d < 50.0 { 2.6 + (x * 0.05).sin() * (z * 0.045).cos() * 0.5 }
            else if jun_d < 74.0 { let sm = smooth01((jun_d - 50.0) / 24.0); 2.6 * (1.0 - sm) + (-2.2) * sm }
            else { -2.2 - ((jun_d - 74.0) * 0.05).min(1.4) };
        let hill = ((x - 210.0).powi(2) + (z - 206.0).powi(2)).sqrt();
        jh += (12.5 - hill * 0.4).max(0.0);
        jh = plateau(jh, x, z, 235.0, 222.0, 31.0, 46.0, 2.6);
        jh = plateau(jh, x, z, 264.0, 202.0, 20.0, 32.0, 2.7);
        jh = plateau(jh, x, z, 200.0, 246.0, 18.0, 30.0, 3.0);
        jh = plateau(jh, x, z, 278.0, 262.0, 15.0, 26.0, 2.9);
        jh = plateau(jh, x, z, 235.0, 182.0, 10.0, 22.0, 1.2);
        let bsm = smooth01((jun_d - 92.0) / 22.0);
        h = jh * (1.0 - bsm) + h * bsm;
    }
    // Nordlande / Koenigssteppe (Stufe 54)
    {
        let ndx = (-310.0 - x).max(x - 330.0).max(0.0);
        let ndz = (-770.0 - z).max(z + 230.0).max(0.0);
        let nd = (ndx * ndx + ndz * ndz).sqrt();
        if nd < 70.0 {
            let f = smooth01(1.0 - nd / 70.0);
            let mut nh = 2.7 + (x * 0.012 + 1.3).sin() * 2.0 + (z * 0.010 - 0.7).cos() * 2.3
                + ((x - z) * 0.005).sin() * 1.6 + ((-z - 320.0) * 0.006).clamp(0.0, 3.2);
            for (px, pz, ph) in [(-260.0,-740.0,40.0),(-120.0,-765.0,46.0),(30.0,-775.0,42.0),(180.0,-760.0,44.0),(300.0,-735.0,38.0),(-300.0,-640.0,26.0),(320.0,-560.0,24.0),(-305.0,-450.0,20.0),(325.0,-380.0,18.0)] {
                let d = ((x - px).powi(2) + (z - pz).powi(2)).sqrt();
                nh += (ph - d * 0.34).max(0.0);
            }
            let sd = ((x + 140.0).powi(2) + (z + 520.0).powi(2)).sqrt();
            if sd < 64.0 {
                let ph = profile(sd, &[(0.0,-1.6),(22.0,-1.3),(32.0,-0.4),(41.0,0.9),(45.0,1.5),(52.0,2.3)], false);
                let sm = smooth01((sd - 50.0) / 12.0); nh = ph * (1.0 - sm) + nh * sm;
            }
            nh = plateau(nh, x, z, 190.0, -610.0, 26.0, 44.0, 4.4);
            let tw = ((x + 230.0).powi(2) + (z + 640.0).powi(2)).sqrt();
            nh += (12.0 - tw * 0.3).max(0.0);
            let fd = ((x - 30.0).powi(2) + (z + 430.0).powi(2)).sqrt();
            if fd < 54.0 { let sm = smooth01((fd - 34.0) / 20.0); nh = 3.4 * (1.0 - sm) + nh * sm; }
            h = h.max(nh * f + (-3.2) * (1.0 - f));
        }
    }
    // Ostlande / Smaragdlande (Stufe 55) inkl. Auralia-Plateau (Stufe 57)
    {
        let edx = (300.0 - x).max(x - 940.0).max(0.0);
        let edz = (-560.0 - z).max(z - 180.0).max(0.0);
        let ed = (edx * edx + edz * edz).sqrt();
        if ed < 70.0 {
            let f = smooth01(1.0 - ed / 70.0);
            let mut eh = 3.0 + (x * 0.010 - 0.6).sin() * 2.1 + (z * 0.011 + 1.1).cos() * 2.2
                + ((x + z) * 0.005).sin() * 1.7 + ((x - 560.0) * 0.005).clamp(0.0, 3.0);
            for (px, pz, ph) in [(880.0,-520.0,44.0),(760.0,-545.0,40.0),(620.0,-540.0,36.0),(480.0,-535.0,30.0),(920.0,-360.0,34.0),(930.0,-140.0,30.0),(915.0,60.0,26.0),(900.0,160.0,22.0),(360.0,-500.0,24.0)] {
                let d = ((x - px).powi(2) + (z - pz).powi(2)).sqrt();
                eh += (ph - d * 0.34).max(0.0);
            }
            let sd = ((x - 700.0).powi(2) + (z - 30.0).powi(2)).sqrt();
            if sd < 66.0 {
                let ph = profile(sd, &[(0.0,-1.5),(23.0,-1.2),(33.0,-0.3),(42.0,1.0),(46.0,1.6),(54.0,2.4)], false);
                let sm = smooth01((sd - 52.0) / 12.0); eh = ph * (1.0 - sm) + eh * sm;
            }
            eh = plateau(eh, x, z, 800.0, -320.0, 27.0, 46.0, 4.6);
            let tw = ((x - 860.0).powi(2) + (z - 90.0).powi(2)).sqrt();
            eh += (12.0 - tw * 0.3).max(0.0);
            eh = plateau(eh, x, z, 560.0, -120.0, 35.0, 56.0, 3.6);
            let ad = ((x - 660.0).powi(2) + (z + 440.0).powi(2)).sqrt();
            if ad < 118.0 { let sm = smooth01((ad - 92.0) / 26.0); eh = 4.0 * (1.0 - sm) + eh * sm; }
            h = h.max(eh * f + (-3.2) * (1.0 - f));
        }
    }
    // Silberfluss-Bett + trockene Siedlungen/Strassen (Stufe 16/19/22, v1.9.6)
    let river_d = dist_river_raw(x, z);
    if river_d < 5.5 && isl_d > 70.0 && jun_d > 80.0 {
        let t = 1.0 - river_d / 5.5; h -= t * t * 1.15;
    }
    const DRY: [(f32,f32,f32,f32,f32,f32); 17] = [
        (0.0,72.0,64.0,1.25,124.0,-999.0),(76.0,77.0,56.0,1.35,140.0,-999.0),
        (-165.0,86.0,42.0,1.55,104.0,-999.0),(-98.0,48.0,24.0,1.85,999.0,-999.0),
        (132.0,18.0,24.0,2.65,999.0,-999.0),(-258.0,52.0,28.0,2.45,999.0,-999.0),
        (208.0,-188.0,30.0,3.25,999.0,-999.0),(-150.0,-185.0,24.0,5.55,999.0,-999.0),
        (228.0,-52.0,16.0,1.65,999.0,-999.0),(-285.0,222.0,30.0,2.35,999.0,204.0),
        (235.0,222.0,30.0,2.65,999.0,204.0),(264.0,202.0,20.0,2.75,999.0,-999.0),
        (88.0,-38.0,26.0,3.25,999.0,-999.0),(-84.0,-84.0,24.0,2.45,999.0,-999.0),
        (30.0,-430.0,52.0,3.45,999.0,-999.0),(560.0,-120.0,52.0,3.65,999.0,-999.0),
        (660.0,-440.0,96.0,4.05,999.0,-999.0)];
    for (tx, tz, tr, th, max_z, min_z) in DRY {
        let mut target = th;
        if z > max_z { if z > max_z + 32.0 { continue; } target = th - (z - max_z) * 0.14; }
        else if z < min_z { if z < min_z - 32.0 { continue; } target = th - (min_z - z) * 0.14; }
        if ((x - 214.0).powi(2) + (z + 40.0).powi(2)).sqrt() < 10.5 { continue; }
        let d = ((x - tx).powi(2) + (z - tz).powi(2)).sqrt();
        let coast_t = (if max_z > -900.0 { smooth01((z - max_z) / 18.0) } else { 0.0 })
            .max(if min_z < 900.0 { smooth01((min_z - z) / 18.0) } else { 0.0 });
        let reach = tr + 14.0 + 14.0 * coast_t;
        if d < reach && h < target {
            let t = if d <= tr { 1.0 } else { 1.0 - (d - tr) / (reach - tr) };
            h += (target - h) * smooth01(t);
        }
    }
    const ROAD_DRY: [(f32,f32,f32,f32,f32); 18] = [
        (0.0,-118.0,0.0,72.0,0.95),(36.0,72.0,74.0,72.0,1.2),(74.0,38.0,74.0,106.0,1.2),
        (56.0,72.0,92.0,72.0,1.2),(-16.0,72.0,-98.0,80.0,1.15),(-98.0,80.0,-162.0,88.0,1.15),
        (-165.0,92.0,-258.0,52.0,1.2),(228.0,-48.0,208.0,-188.0,1.1),(-98.0,48.0,-84.0,-20.0,1.0),
        (16.0,-156.0,30.0,-430.0,1.4),(30.0,-430.0,-128.0,-496.0,1.4),(30.0,-430.0,186.0,-600.0,1.4),
        (232.0,-58.0,560.0,-120.0,1.4),(560.0,-120.0,688.0,18.0,1.4),(560.0,-120.0,788.0,-308.0,1.4),
        (580.0,-280.0,660.0,-440.0,1.6),(420.0,-460.0,660.0,-440.0,1.6),(800.0,-320.0,660.0,-440.0,1.6)];
    if river_d > 8.5 {
        for (x1, z1, x2, z2, rh) in ROAD_DRY {
            let d = dist_seg(x, z, x1, z1, x2, z2);
            if d < 9.0 && h < rh {
                let t = if d <= 4.5 { 1.0 } else { 1.0 - (d - 4.5) / 4.5 };
                h += (rh - h) * smooth01(t);
            }
        }
    }
    for (px, pz, flat_r, ph, blend_r) in [(0.0,72.0,46.0,1.25,24.0),(76.0,77.0,44.0,1.7,24.0)] {
        let d = ((x - px).powi(2) + (z - pz).powi(2)).sqrt();
        if d < flat_r + blend_r {
            let mut wt = if d <= flat_r { 1.0 } else { 1.0 - smooth01((d - flat_r) / blend_r) };
            wt *= smooth01((river_d - 5.5) / 7.0);
            if z > 124.0 { wt *= 1.0 - smooth01((z - 124.0) / 26.0); }
            if wt > 0.0 { h = h * (1.0 - wt) + ph * wt; }
        }
    }
    let teich_d = ((x + 48.0).powi(2) + (z - 44.0).powi(2)).sqrt();
    if teich_d < 30.0 {
        let ph = profile(teich_d, &[(0.0,-1.9),(6.0,-1.7),(9.5,-1.05),(11.5,-0.55),(14.0,-0.15),(17.0,0.25),(21.0,0.5)], true);
        let sm = smooth01((teich_d - 13.0) / 15.0);
        h = ph * (1.0 - sm) + h * sm;
    }
    let lake_d = ld;
    let oasis_d = od;
    let pond_d = ((x - 182.0).powi(2) + (z - 84.0).powi(2)).sqrt();
    let spiegel_d = ((x + 140.0).powi(2) + (z + 520.0).powi(2)).sqrt();
    let smaragd_d = ((x - 700.0).powi(2) + (z - 30.0).powi(2)).sqrt();
    let in_north = z < -220.0 && x > -330.0 && x < 350.0;
    let in_east = x > 290.0 && x < 960.0 && z > -580.0 && z < 200.0;
    let in_water = lake_d < 32.0 || oasis_d < 10.5 || pond_d < 9.0 || teich_d < 15.0 || river_d < 11.0
        || spiegel_d < 45.0 || smaragd_d < 46.0
        || (z >= 94.0 && !in_east) || (edge > 322.0 && !in_north && !in_east)
        || isl_d <= 70.0 || jun_d <= 82.0;
    if !in_water {
        let dry_floor = 0.52 + (x * 0.11 + 1.7).sin() * (z * 0.09).cos() * 0.13;
        let water_dist = (lake_d - 32.0).min(oasis_d - 10.5).min(pond_d - 9.0).min(teich_d - 15.0)
            .min(river_d - 11.0).min(spiegel_d - 45.0).min(smaragd_d - 46.0)
            .min(if in_east { 999.0 } else { 94.0 - z });
        let w_dry = smooth01(water_dist / 10.0);
        if h < dry_floor { h += (dry_floor - h) * w_dry; }
    }
    for (px, pz, ph) in [(76.0,118.0,1.7),(-14.0,20.0,1.35),(114.0,72.0,1.9),(-120.0,30.0,1.25),
        (-98.0,74.0,1.7),(-152.0,82.0,1.55),(-202.0,84.0,2.4),(-238.0,82.0,1.25),
        (-276.0,34.0,2.45),(212.0,228.0,3.0),(264.0,180.0,2.6),(-270.0,254.0,2.45)] {
        let d = ((x - px).powi(2) + (z - pz).powi(2)).sqrt();
        if d < 17.0 { let wt = 1.0 - smooth01((d - 10.5) / 6.5); h = h * (1.0 - wt) + ph * wt; }
    }
    if river_d < 17.0 && isl_d > 70.0 && jun_d > 80.0 {
        let bed = (-0.92 - (z + 24.0).max(0.0) * 0.0045).max(-1.55);
        let coast_lower = smooth01((z - 92.0) / 26.0) * 1.15;
        let bank = h.max(bed + 1.15).min(bed + 1.9 - coast_lower);
        let prof = if river_d < 3.4 { bed + (river_d / 3.4).powi(2) * 0.18 }
            else if river_d < 9.5 { let sm = smooth01((river_d - 3.4) / 6.1); (bed + 0.18) * (1.0 - sm) + bank * sm }
            else { let sm = smooth01((river_d - 9.5) / 7.5); bank * (1.0 - sm) + h * sm };
        if prof < h { h = prof; }
    }
    h
}
fn terrain_delta(x: f32, z: f32) -> f32 {
    // Editor-Terrain-Deltas aus welt-overrides (Laufzeit-Koordinaten, sparse)
    static M: std::sync::OnceLock<HashMap<(i32, i32), f32>> = std::sync::OnceLock::new();
    let m = M.get_or_init(|| original_map::TERRAIN_DELTAS.iter()
        .map(|(dx, dz, v)| (((dx / 2.83).round() as i32, (dz / 2.83).round() as i32), *v)).collect());
    m.get(&((x / 2.83).round() as i32, (z / 2.83).round() as i32)).copied().unwrap_or(0.0)
}
fn terrain_height(x: f32, z: f32) -> f32 {
    terrain_raw(x / WORLD_SCALE, z / WORLD_SCALE) + terrain_delta(x, z)
}
fn biome_material(x: f32, z: f32, h: f32, slope: f32) -> usize {
    let (rx, rz) = (x / WORLD_SCALE, z / WORLD_SCALE);
    if h > 18.0 || ((rx + 150.0).powi(2) + (rz + 185.0).powi(2)).sqrt() < 95.0 && h > 6.0 { return MAT_SNOW; }
    if slope > 0.55 || h > 13.0 { return MAT_STONE; }
    if h < WATER_Y + 0.5 { return MAT_SAND; }
    if ((rx - 235.0).powi(2) + (rz + 58.0).powi(2)).sqrt() < 85.0 { return MAT_SAND; }   // Sandmeer
    if ((rx - 208.0).powi(2) + (rz + 188.0).powi(2)).sqrt() < 75.0 { return MAT_GRAVEL; } // Aschenlande
    if ((rx - 175.0).powi(2) + (rz - 70.0).powi(2)).sqrt() < 58.0 { return MAT_DIRT; }    // Nebelmoor
    MAT_GRASS
}
fn biome_color(x: f32, z: f32, h: f32) -> [f32; 3] {
    // Nur Tintierung ueber der PBR-Textur (um 1.0), keine Vollfarbe mehr.
    let (rx, rz) = (x / WORLD_SCALE, z / WORLD_SCALE);
    if h < WATER_Y + 0.45 { return [1.05, 0.98, 0.82]; }
    if ((rx - 235.0).powi(2) + (rz + 58.0).powi(2)).sqrt() < 85.0 { return [1.08, 0.95, 0.72]; }
    if ((rx - 208.0).powi(2) + (rz + 188.0).powi(2)).sqrt() < 75.0 { return [0.55, 0.48, 0.46]; }
    if h > 13.0 { return [0.95, 0.96, 1.0]; }
    if ((rx - 175.0).powi(2) + (rz - 70.0).powi(2)).sqrt() < 58.0 { return [0.62, 0.78, 0.60]; }
    if ((rx - 235.0).powi(2) + (rz - 238.0).powi(2)).sqrt() < 85.0 { return [0.72, 1.18, 0.78]; }
    if rz < -300.0 && rx < 350.0 { return [1.12, 1.05, 0.72]; }
    if rx > 330.0 { return [0.78, 1.12, 0.82]; }
    let n = fast_noise(rx * 0.05, rz * 0.05);
    [0.76 + n * 0.20, 1.02 + n * 0.18, 0.70 + n * 0.14]
}
/// Alle Wege als Welt-Segmente (Halbbreite, Pflaster?) - fuer Splat statt Overlay-Quads.
fn road_segments() -> &'static Vec<(f32,f32,f32,f32,f32,bool)> {
    static R: std::sync::OnceLock<Vec<(f32,f32,f32,f32,f32,bool)>> = std::sync::OnceLock::new();
    R.get_or_init(|| {
        let mut v: Vec<(f32,f32,f32,f32,f32,bool)> = original_map::ROADS.iter()
            .map(|(a,b,c,d)| (w(*a), w(*b), w(*c), w(*d), 3.1, false)).collect();
        for (name, breite, pts) in original_map::OVERRIDE_ROADS {
            for i in 0..pts.len().saturating_sub(1) {
                v.push((pts[i].0, pts[i].1, pts[i+1].0, pts[i+1].1,
                        breite * 0.5, name.contains("Pflaster")));
            }
        }
        v
    })
}
/// Weiche Weg-Maske 0..1 an einem Punkt (organischer Rand per Noise-Wobble).
/// Nur Segmente der Umgebung uebergeben (Chunk-Vorfilter), sonst zu langsam.
fn road_mask(x: f32, z: f32, segs: &[(f32,f32,f32,f32,f32,bool)]) -> f32 {
    let mut m = 0.0f32;
    for (a,b,c,d,half,_cob) in segs {
        let dist = dist_seg(x, z, *a, *b, *c, *d);
        if dist < half + 4.5 {
            let wobble = (fast_noise(x * 0.11 + 31.0, z * 0.11) - 0.5) * 2.6
                       + (fast_noise(x * 0.028, z * 0.028 + 7.0) - 0.5) * 3.2;
            m = m.max(1.0 - smoothstep(half - 1.2, half + 3.4, dist + wobble));
        }
    }
    m
}
/// Terrain-Splat [Gras, Weg/Erde, Sand, Fels] - ueberall weich geblendet,
/// keine harten Biom-Grenzen, keine Kacheln. Schnee macht der Shader (Hoehe/Hang).
fn terrain_splat(x: f32, z: f32, h: f32, slope: f32, road: f32) -> [f32; 4] {
    let (rx, rz) = (x / WORLD_SCALE, z / WORLD_SCALE);
    let n_big = fast_noise(rx * 0.016 + 3.0, rz * 0.016);
    let n_mid = fast_noise(rx * 0.07, rz * 0.07 + 11.0);
    let mut grass: f32;
    let mut dirt = 0.0f32;
    let mut sand = 0.0f32;
    let mut rock = 0.0f32;
    // Ufer/Strand: Sand blendet ueber ~2.5 m Hoehe aus
    sand = sand.max(1.0 - smoothstep(WATER_Y + 0.25, WATER_Y + 2.6, h + (n_mid - 0.5) * 0.8));
    // Sandmeer (Wueste) + Aschenlande (dunkle Erde/Fels) + Nebelmoor (Erde)
    let d_desert = ((rx - 235.0).powi(2) + (rz + 58.0).powi(2)).sqrt();
    sand = sand.max(1.0 - smoothstep(58.0, 92.0, d_desert + (n_big - 0.5) * 26.0));
    let d_ash = ((rx - 208.0).powi(2) + (rz + 188.0).powi(2)).sqrt();
    let ash = 1.0 - smoothstep(48.0, 82.0, d_ash + (n_big - 0.5) * 22.0);
    dirt = dirt.max(ash * 0.85); rock = rock.max(ash * 0.45);
    let d_moor = ((rx - 175.0).powi(2) + (rz - 70.0).powi(2)).sqrt();
    dirt = dirt.max((1.0 - smoothstep(34.0, 64.0, d_moor + (n_big - 0.5) * 20.0)) * 0.8);
    // Trockene Flecken / Erdstellen in der Wiese (Noise, keine Rechtecke)
    dirt = dirt.max(smoothstep(0.62, 0.86, n_mid) * 0.55);
    dirt = dirt.max(smoothstep(0.70, 0.92, fast_noise(rx * 0.03 + 40.0, rz * 0.03)) * 0.6);
    // Fels an Haengen + Hochlagen, weich nach Hangneigung
    rock = rock.max(smoothstep(0.16, 0.42, slope + (n_mid - 0.5) * 0.10));
    rock = rock.max(smoothstep(10.5, 16.0, h + (n_big - 0.5) * 5.0) * 0.9);
    // Stadt-/Dorfplaetze: festgetretener Boden um Siedlungszentren
    for poi in original_map::POIS {
        if poi.radius < 40.0 { continue; }
        if (rx - poi.x).abs() > poi.radius || (rz - poi.z).abs() > poi.radius { continue; }
        let d = ((rx - poi.x).powi(2) + (rz - poi.z).powi(2)).sqrt();
        let plaza = (1.0 - smoothstep(poi.radius * 0.16, poi.radius * 0.40,
                                       d + (n_mid - 0.5) * 14.0)) * 0.55;
        if plaza > 0.01 { dirt = dirt.max(plaza); }
    }
    // Wege gewinnen gegen alles ausser Wasser/Sandstrand
    dirt = dirt.max(road * (1.0 - sand * 0.55));
    grass = (1.0 - dirt.max(sand).max(rock)).max(0.0) + 0.04;
    let sum = grass + dirt + sand + rock;
    [grass / sum, dirt / sum, sand / sum, rock / sum]
}
fn zone_name(x: f32, z: f32) -> &'static str {
    let (rx, rz) = (x / WORLD_SCALE, z / WORLD_SCALE);
    let mut best: Option<(&str, f32)> = None;
    for p in original_map::POIS {
        let d = ((rx - p.x).powi(2) + (rz - p.z).powi(2)).sqrt() / p.radius;
        if d < 1.0 && best.map_or(true, |(_, bd)| d < bd) { best = Some((p.name, d)); }
    }
    if let Some((n, _)) = best { return n; }
    if terrain_height(x, z) < WATER_Y { "Meer" } else { "Wildnis von Auralis" }
}

#[derive(Default)]
struct ChunkData {
    center: Vec3,
    meshes: HashMap<usize, Builder>,
    trees: Vec<Instance>,
    trees_oak: Vec<Instance>,
    trees_palm: Vec<Instance>,
    rocks: Vec<Instance>,
    horses: Vec<Instance>,
    grass: Vec<Instance>,
}
#[derive(Clone)]
struct NpcDef { name: &'static str, role: &'static str, pos: Vec3, color: [f32;3], home: Vec3 }
struct World {
    chunks: Vec<ChunkData>,
    colliders: Vec<(Vec3, Vec3)>,
    npcs: Vec<NpcDef>,
    enemy_spawns: Vec<(Vec3, u8)>,
    herbs: Vec<Vec3>,
    house_count: usize,
    tree_count: usize,
}
fn chunk_index(x: f32, z: f32) -> usize {
    let cx = (((x - WORLD_MIN_X) / CHUNK).floor() as i32).clamp(0, CHUNKS_PER_ROW as i32 - 1) as usize;
    let cz = (((z - WORLD_MIN_Z) / CHUNK).floor() as i32).clamp(0, CHUNKS_PER_ROW as i32 - 1) as usize;
    cz * CHUNKS_PER_ROW + cx
}
fn visible_chunks(cam: Vec3, radius: f32, centers: &[Vec3]) -> Vec<usize> {
    centers.iter().enumerate()
        .filter(|(_, c)| Vec3::new(c.x - cam.x, 0.0, c.z - cam.z).length() < radius + CHUNK * 0.75)
        .map(|(i, _)| i).collect()
}
fn near_road_raw(x: f32, z: f32) -> bool {
    original_map::ROADS.iter().any(|(a, b, c, d)| dist_seg(x, z, *a, *b, *c, *d) < 5.0)
}
fn hex(c: u32) -> [f32; 3] {
    [((c >> 16) & 255) as f32 / 255.0, ((c >> 8) & 255) as f32 / 255.0, (c & 255) as f32 / 255.0]
}

fn build_world() -> World {
    let mut rng = Rng(0xA0A1_2026_1218);
    let mut chunks: Vec<ChunkData> = (0..CHUNKS_PER_ROW * CHUNKS_PER_ROW).map(|i| {
        let cx = (i % CHUNKS_PER_ROW) as f32; let cz = (i / CHUNKS_PER_ROW) as f32;
        ChunkData { center: Vec3::new(WORLD_MIN_X + cx * CHUNK + CHUNK / 2.0, 0.0,
                                      WORLD_MIN_Z + cz * CHUNK + CHUNK / 2.0), ..Default::default() }
    }).collect();
    let mut colliders = Vec::new();
    // Terrain je Chunk: geteilte Vertices (keine Viereck-Facetten), Smooth-
    // Normalen aus dem Hoehengitter, Splat-Gewichte je Vertex (Biom/Weg weich).
    // 48x48 Zellen je 165-m-Chunk = 3,4 m - Boden ist eine Flaeche, kein Raster.
    let seg = 48usize;
    let roads = road_segments();
    for ch in chunks.iter_mut() {
        let c = ch.center; let (x0, z0) = (c.x - CHUNK/2.0, c.z - CHUNK/2.0);
        let step = CHUNK / seg as f32;
        // Wegsegmente dieses Chunks (mit Rand) einmal vorfiltern
        let local_roads: Vec<(f32,f32,f32,f32,f32,bool)> = roads.iter().copied()
            .filter(|(a,b,cc,d,_,_)| a.max(*cc) > x0 - 14.0 && a.min(*cc) < x0 + CHUNK + 14.0
                                  && b.max(*d) > z0 - 14.0 && b.min(*d) < z0 + CHUNK + 14.0)
            .collect();
        // Hoehengitter inkl. 1-Zellen-Rand fuer Normalen (auch ueber Chunk-Naht glatt)
        let gn = seg + 3;
        let mut heights = vec![0.0f32; gn * gn];
        for iz in 0..gn { for ix in 0..gn {
            heights[iz * gn + ix] = terrain_height(x0 + (ix as f32 - 1.0) * step,
                                                   z0 + (iz as f32 - 1.0) * step);
        }}
        let mut grid_splat: Vec<[f32;4]> = Vec::with_capacity((seg + 1) * (seg + 1));
        let b = ch.meshes.entry(MAT_GRASS).or_default();
        let base = b.verts.len() as u32;
        for iz in 0..=seg { for ix in 0..=seg {
            let (x, z) = (x0 + ix as f32 * step, z0 + iz as f32 * step);
            let h = heights[(iz + 1) * gn + ix + 1];
            let dhx = (heights[(iz + 1) * gn + ix + 2] - heights[(iz + 1) * gn + ix]) / (2.0 * step);
            let dhz = (heights[(iz + 2) * gn + ix + 1] - heights[iz * gn + ix + 1]) / (2.0 * step);
            let n = Vec3::new(-dhx, 1.0, -dhz).normalize();
            let road = if local_roads.is_empty() { 0.0 } else { road_mask(x, z, &local_roads) };
            let splat = terrain_splat(x, z, h, 1.0 - n.y, road);
            // Makro-Tintierung glatt je Vertex (Biomfarbe), Detail macht der Shader
            let mut col = biome_color(x, z, h);
            let macro_n = fast_noise(x * 0.006 + 9.0, z * 0.006);
            for k in 0..3 { col[k] *= 0.90 + macro_n * 0.20; }
            grid_splat.push(splat);
            b.verts.push(Vertex { pos: [x, h, z], normal: n.into(),
                uv: [x / 3.4, z / 3.4], color: col, splat });
        }}
        for iz in 0..seg { for ix in 0..seg {
            let a = base + (iz * (seg + 1) + ix) as u32;
            let bb = a + 1; let cc = a + (seg + 1) as u32; let d = cc + 1;
            // Diagonale abwechselnd, damit kein sichtbares Dreieck-Muster entsteht
            if (ix + iz) % 2 == 0 { b.idx.extend_from_slice(&[a, cc, bb, bb, cc, d]); }
            else { b.idx.extend_from_slice(&[a, cc, d, a, d, bb]); }
        }}
        // Grasbueschel dicht streuen: Jitter-Gitter, nur wo Splat-Gras dominiert,
        // nicht auf Wegen/Plaetzen/Wasser/steil. Instanziert je Chunk.
        {
            let mut grng = Rng(0x6A55_0000u64.wrapping_add((c.x as i64 as u64).wrapping_mul(131))
                               ^ (c.z as i64 as u64).wrapping_mul(17));
            let cell = 1.35f32;
            let n = (CHUNK / cell) as usize;
            for gz in 0..n { for gx in 0..n {
                // 1 Bueschel je Zelle, zufaellig versetzt = dichter, unregelmaessiger Teppich
                for _ in 0..1 {
                    let x = x0 + (gx as f32 + grng.f32()) * cell;
                    let z = z0 + (gz as f32 + grng.f32()) * cell;
                    // Hoehe bilinear + Splat vom naechsten Gitterpunkt (billig, kein Recompute)
                    let fx = ((x - x0) / step).clamp(0.0, seg as f32 - 0.001);
                    let fz = ((z - z0) / step).clamp(0.0, seg as f32 - 0.001);
                    let (ix, iz) = (fx as usize, fz as usize);
                    let (tx, tz) = (fx - ix as f32, fz - iz as f32);
                    let h = heights[(iz+1)*gn+ix+1] * (1.0-tx) * (1.0-tz)
                          + heights[(iz+1)*gn+ix+2] * tx * (1.0-tz)
                          + heights[(iz+2)*gn+ix+1] * (1.0-tx) * tz
                          + heights[(iz+2)*gn+ix+2] * tx * tz;
                    if h < WATER_Y + 0.35 || h > 13.5 { continue; }
                    let splat = grid_splat[iz * (seg + 1) + ix];
                    if splat[0] < 0.36 || splat[1] > 0.52 { continue; }
                    if grng.f32() > splat[0] { continue; } // Dichte folgt Gras-Anteil
                    let sc = grng.range(0.62, 1.05);
                    let tint_g = grng.range(0.82, 1.18);
                    let m = Mat4::from_translation(Vec3::new(x, h - 0.03, z))
                        * Mat4::from_rotation_y(grng.range(0.0, std::f32::consts::TAU))
                        * Mat4::from_scale(Vec3::new(sc, sc * grng.range(0.55, 0.85), sc));
                    ch.grass.push(Instance::new(m, [tint_g * 0.94, tint_g, tint_g * 0.88]));
                }
            }}
        }
        ch.meshes.entry(MAT_WATER).or_default().quad(
            [Vec3::new(c.x-CHUNK/2.0,WATER_Y,c.z+CHUNK/2.0), Vec3::new(c.x+CHUNK/2.0,WATER_Y,c.z+CHUNK/2.0),
             Vec3::new(c.x+CHUNK/2.0,WATER_Y,c.z-CHUNK/2.0), Vec3::new(c.x-CHUNK/2.0,WATER_Y,c.z-CHUNK/2.0)],
            Vec3::Y, 20.0, [0.18, 0.45, 1.45]);
    }
    // Strassen: exakt ROAD_SEGMENTS des Originals + Editor-Wege (welt-overrides)
    let road_strip = |chunks: &mut Vec<ChunkData>, a: Vec3, b: Vec3, width: f32, mat: usize, col: [f32;3]| {
        let dist = (b - a).length(); let steps = ((dist / 8.0) as usize).max(1);
        let dir = (b - a).normalize_or_zero();
        let side = Vec3::new(-dir.z, 0.0, dir.x) * width;
        for i in 0..steps {
            let p0 = a + (b - a) * (i as f32 / steps as f32);
            let p1 = a + (b - a) * ((i + 1) as f32 / steps as f32);
            if terrain_height(p0.x, p0.z) < WATER_Y + 0.15 { continue; }
            let pt = |q: Vec3| Vec3::new(q.x, terrain_height(q.x, q.z) + 0.09, q.z);
            let ci = chunk_index(p0.x, p0.z);
            let (uu, vv) = (width * 2.0 / 2.6, 8.0 / 2.6);
            chunks[ci].meshes.entry(mat).or_default().quad_uv(
                [pt(p0 + side), pt(p1 + side), pt(p1 - side), pt(p0 - side)], Vec3::Y,
                [[0.0, 0.0], [0.0, vv], [uu, vv], [uu, 0.0]], col);
        }
    };
    // Wege/Pflasterstrassen stecken im Terrain-Splat (weiche Raender, kein Overlay).
    // Silberfluss als Wasserband auf dem Original-Flusslauf
    {
        let p = river_path().clone();
        for i in 0..p.len() - 1 {
            let a = Vec3::new(w(p[i].0), 0.0, w(p[i].1));
            let b = Vec3::new(w(p[i+1].0), 0.0, w(p[i+1].1));
            let dir = (b - a).normalize_or_zero();
            let side = Vec3::new(-dir.z, 0.0, dir.x) * 4.2;
            let y = -0.5f32;
            let ci = chunk_index(a.x, a.z);
            chunks[ci].meshes.entry(MAT_WATER).or_default().quad(
                [Vec3::new(a.x+side.x,y,a.z+side.z), Vec3::new(b.x+side.x,y,b.z+side.z),
                 Vec3::new(b.x-side.x,y,b.z-side.z), Vec3::new(a.x-side.x,y,a.z-side.z)],
                Vec3::Y, 3.0, [0.20, 0.48, 1.45]);
        }
    }
    // Lavafluesse Aschenlande
    for (x1, z1, x2, z2) in original_map::LAVA {
        road_strip(&mut chunks, Vec3::new(w(*x1), 0.0, w(*z1)), Vec3::new(w(*x2), 0.0, w(*z2)),
                   2.4, MAT_DIRT, [1.45, 0.55, 0.18]);
    }
    // Haeuser: exakt die bigBuilding/house-Platzierungen des Originals,
    // jetzt mit Fachwerk, Steinfundament, Kamin, Fensterlaeden, Blumenkaesten,
    // Tuerbeschlaegen, Treppe, Laterne, Faessern/Kisten und Zaeunen.
    let mut house_count = 0usize;
    for hs in original_map::HOUSES {
        let (x, z) = (w(hs.x), w(hs.z));
        let y = terrain_height(x, z);
        let ci = chunk_index(x, z);
        let seed = ((hs.x * 73.0 + hs.z * 149.0) as i32).unsigned_abs();
        let wall_hex = hex(hs.wall);
        let wall_tint = [0.62 + wall_hex[0] * 0.62, 0.62 + wall_hex[1] * 0.62, 0.62 + wall_hex[2] * 0.62];
        let wall_mat = match seed % 5 { 0 => MAT_BRICK, 1 => MAT_STONE, _ => MAT_PLASTER };
        let roof_mat = if hs.h < 5.2 && seed % 3 == 0 { MAT_THATCH } else { MAT_ROOF };
        let roof_hex = hex(hs.roof);
        let roof_tint = [0.75 + roof_hex[0] * 0.75, 0.72 + roof_hex[1] * 0.7, 0.72 + roof_hex[2] * 0.7];
        let (sn, cs) = (hs.rot.sin(), hs.rot.cos());
        let lp = |lx: f32, ly: f32, lz: f32| Vec3::new(x + lx * cs + lz * sn, y + ly, z - lx * sn + lz * cs);
        // Steinfundament + Wandkoerper
        chunks[ci].meshes.entry(MAT_STONE).or_default()
            .bx_rot(Vec3::new(x, y + 0.45, z), Vec3::new(hs.w + 0.35, 0.9, hs.d + 0.35), hs.rot, [0.92, 0.92, 0.94]);
        chunks[ci].meshes.entry(wall_mat).or_default()
            .bx_rot(Vec3::new(x, y + hs.h / 2.0 + 0.35, z), Vec3::new(hs.w, hs.h, hs.d), hs.rot, wall_tint);
        // Fachwerk: Eckpfaehle, Schwellen, Staender, Streben (Front + Rueckseite + Seiten)
        {
            let tim = chunks[ci].meshes.entry(MAT_BARK).or_default();
            let dark = [0.58, 0.45, 0.32];
            for side in [hs.d / 2.0 + 0.06, -hs.d / 2.0 - 0.06] {
                for lx in [-hs.w / 2.0, -hs.w / 4.0, 0.0, hs.w / 4.0, hs.w / 2.0] {
                    tim.bx_rot(lp(lx, hs.h / 2.0 + 0.35, side), Vec3::new(0.26, hs.h, 0.12), hs.rot, dark);
                }
                for ly in [0.95, hs.h * 0.55, hs.h + 0.2] {
                    tim.bx_rot(lp(0.0, ly, side), Vec3::new(hs.w + 0.15, 0.26, 0.12), hs.rot, dark);
                }
                tim.tube(lp(-hs.w / 2.0, 1.0, side), lp(-hs.w / 4.0, hs.h * 0.55, side), 0.09, 5, dark);
                tim.tube(lp(hs.w / 2.0, 1.0, side), lp(hs.w / 4.0, hs.h * 0.55, side), 0.09, 5, dark);
            }
            for side in [hs.w / 2.0 + 0.06, -hs.w / 2.0 - 0.06] {
                for lz in [-hs.d / 2.0, 0.0, hs.d / 2.0] {
                    tim.bx_rot(lp(side, hs.h / 2.0 + 0.35, lz), Vec3::new(0.12, hs.h, 0.26), hs.rot, dark);
                }
                tim.bx_rot(lp(side, hs.h + 0.2, 0.0), Vec3::new(0.12, 0.26, hs.d + 0.15), hs.rot, dark);
            }
        }
        // Dach + Firstbalken + Kamin mit Rauch
        let roof_h = (hs.w * 0.30).clamp(2.1, 4.4);
        chunks[ci].meshes.entry(roof_mat).or_default()
            .roof_rot(Vec3::new(x, 0.0, z), hs.w, hs.d, y + hs.h + 0.35, roof_h, hs.rot, roof_tint);
        chunks[ci].meshes.entry(MAT_BARK).or_default()
            .tube(lp(-hs.w / 2.0 - 0.4, hs.h + 0.35 + roof_h, 0.0), lp(hs.w / 2.0 + 0.4, hs.h + 0.35 + roof_h, 0.0), 0.13, 6, [0.55, 0.42, 0.3]);
        if seed % 4 != 0 {
            let chim = lp(hs.w * 0.28, 0.0, 0.0);
            chunks[ci].meshes.entry(MAT_BRICK).or_default()
                .bx_rot(Vec3::new(chim.x, y + hs.h + roof_h * 0.72, chim.z), Vec3::new(0.85, 2.6, 0.85), hs.rot, [0.95, 0.8, 0.72]);
            chunks[ci].meshes.entry(MAT_STONE).or_default()
                .bx_rot(Vec3::new(chim.x, y + hs.h + roof_h * 0.72 + 1.38, chim.z), Vec3::new(1.1, 0.22, 1.1), hs.rot, [0.9, 0.9, 0.92]);
            let smoke = chunks[ci].meshes.entry(MAT_PLASTER).or_default();
            for i in 0..3 {
                smoke.sphere(Vec3::new(chim.x + i as f32 * 0.55, y + hs.h + roof_h * 0.72 + 1.9 + i as f32 * 0.75, chim.z - i as f32 * 0.2),
                    0.42 + i as f32 * 0.22, [0.88, 0.89, 0.92]);
            }
        }
        // Tuer mit Rahmen, Beschlaegen, Griff, Treppe, Laterne
        {
            let door = chunks[ci].meshes.entry(MAT_PLANKS).or_default();
            door.bx_rot(lp(0.0, 1.45, hs.d / 2.0 + 0.10), Vec3::new(1.35, 2.5, 0.16), hs.rot, [0.62, 0.48, 0.34]);
            door.bx_rot(lp(0.0, 2.82, hs.d / 2.0 + 0.10), Vec3::new(1.65, 0.28, 0.22), hs.rot, [0.55, 0.42, 0.3]);
            let iron = chunks[ci].meshes.entry(MAT_METAL).or_default();
            for ly in [0.75, 1.45, 2.15] {
                iron.bx_rot(lp(-0.45, ly, hs.d / 2.0 + 0.20), Vec3::new(0.55, 0.09, 0.05), hs.rot, [0.5, 0.52, 0.58]);
            }
            iron.sphere(lp(0.45, 1.45, hs.d / 2.0 + 0.26), 0.09, [1.2, 0.95, 0.45]);
            chunks[ci].meshes.entry(MAT_STONE).or_default()
                .bx_rot(lp(0.0, 0.18, hs.d / 2.0 + 0.75), Vec3::new(2.0, 0.36, 1.3), hs.rot, [0.9, 0.9, 0.92]);
            models::lantern(&mut chunks[ci].meshes, lp(hs.w / 2.0 + 1.6, 0.0, hs.d / 2.0 + 1.6), hs.rot);
        }
        // Fenster: Rahmen, leuchtende Scheibe, Sprossen, Laeden, Blumenkasten
        for side in [1.0f32, -1.0] {
            for fx in [-hs.w / 4.0, hs.w / 4.0] {
                for fy in if hs.h > 6.0 { vec![2.1, hs.h * 0.68] } else { vec![hs.h * 0.60] } {
                    let lz = side * (hs.d / 2.0 + 0.09);
                    chunks[ci].meshes.entry(MAT_PLANKS).or_default()
                        .bx_rot(lp(fx, fy, lz), Vec3::new(1.25, 1.45, 0.14), hs.rot, [0.6, 0.47, 0.33]);
                    chunks[ci].meshes.entry(MAT_PLASTER).or_default()
                        .bx_rot(lp(fx, fy, lz + side * 0.05), Vec3::new(1.02, 1.22, 0.08), hs.rot, [1.35, 1.02, 0.55]);
                    let bars = chunks[ci].meshes.entry(MAT_BARK).or_default();
                    bars.bx_rot(lp(fx, fy, lz + side * 0.11), Vec3::new(0.09, 1.22, 0.05), hs.rot, [0.5, 0.4, 0.3]);
                    bars.bx_rot(lp(fx, fy, lz + side * 0.11), Vec3::new(1.02, 0.09, 0.05), hs.rot, [0.5, 0.4, 0.3]);
                    for sx in [-0.85, 0.85] {
                        chunks[ci].meshes.entry(MAT_CLOTH).or_default()
                            .bx_rot(lp(fx + sx, fy, lz), Vec3::new(0.42, 1.35, 0.08), hs.rot,
                                [[0.75, 0.42, 0.4], [0.42, 0.6, 0.78], [0.45, 0.72, 0.48]][seed as usize % 3]);
                    }
                    if side > 0.0 {
                        chunks[ci].meshes.entry(MAT_PLANKS).or_default()
                            .bx_rot(lp(fx, fy - 0.85, lz + 0.22), Vec3::new(1.25, 0.28, 0.4), hs.rot, [0.62, 0.48, 0.34]);
                        let fl = chunks[ci].meshes.entry(MAT_LEAVES).or_default();
                        fl.ellipsoid(lp(fx, fy - 0.62, lz + 0.22), Vec3::new(0.58, 0.24, 0.24), [0.8, 1.05, 0.8]);
                        let bl = chunks[ci].meshes.entry(MAT_PLASTER).or_default();
                        for k in 0..4 {
                            bl.sphere(lp(fx - 0.42 + k as f32 * 0.28, fy - 0.48, lz + 0.3), 0.09,
                                [[1.15, 0.4, 0.42], [1.15, 0.8, 0.35], [0.95, 0.6, 1.05]][(seed as usize + k) % 3]);
                        }
                    }
                }
            }
        }
        // Deko am Haus: Fass, Kiste, Zaun, Heuballen (deterministisch)
        match seed % 4 {
            0 => { models::barrel(&mut chunks[ci].meshes, lp(-hs.w / 2.0 - 1.3, 0.0, hs.d / 2.0 - 0.6));
                   models::barrel(&mut chunks[ci].meshes, lp(-hs.w / 2.0 - 2.1, 0.0, hs.d / 2.0 - 1.5)); }
            1 => { models::crate_box(&mut chunks[ci].meshes, lp(hs.w / 2.0 + 1.4, 0.0, hs.d / 2.0 - 0.8), hs.rot + 0.4, 1.05);
                   models::crate_box(&mut chunks[ci].meshes, lp(hs.w / 2.0 + 1.5, 1.05, hs.d / 2.0 - 0.7), hs.rot + 0.9, 0.8); }
            2 => { let a = lp(-hs.w / 2.0 - 3.2, 0.0, hs.d / 2.0 + 2.6);
                   let b = lp(hs.w / 2.0 + 3.2, 0.0, hs.d / 2.0 + 2.6);
                   models::fence(&mut chunks[ci].meshes, a, lp(-1.6, 0.0, hs.d / 2.0 + 2.6));
                   models::fence(&mut chunks[ci].meshes, lp(1.6, 0.0, hs.d / 2.0 + 2.6), b); }
            _ => { chunks[ci].meshes.entry(MAT_THATCH).or_default()
                       .tube(lp(hs.w / 2.0 + 1.8, 0.75, -hs.d / 4.0), lp(hs.w / 2.0 + 3.1, 0.75, -hs.d / 4.0), 0.75, 12, [1.05, 0.92, 0.6]); }
        }
        let ex = (hs.w / 2.0 * cs.abs() + hs.d / 2.0 * sn.abs());
        let ez = (hs.w / 2.0 * sn.abs() + hs.d / 2.0 * cs.abs());
        colliders.push((Vec3::new(x - ex, y, z - ez), Vec3::new(x + ex, y + hs.h, z + ez)));
        house_count += 1;
    }
    // Rathaus-Turm Grauwacht (Original: 9.8/52.5 roh) mit Uhr, Fenstern, Spitze
    {
        let (x, z) = (w(9.8), w(52.5)); let y = terrain_height(x, z);
        let ci = chunk_index(x, z);
        let stone = chunks[ci].meshes.entry(MAT_STONE).or_default();
        stone.frustum(Vec3::new(x, y, z), 2.9, 2.35, 15.0, 14, [0.94, 0.93, 0.94]);
        stone.lathe(Vec3::new(x, y + 12.6, z), &[(2.55, 0.0), (2.95, 0.5), (2.95, 0.9)], 14, [0.9, 0.9, 0.92]);
        for i in 0..8 {
            let a = i as f32 / 8.0 * std::f32::consts::TAU;
            stone.bx_rot(Vec3::new(x + a.sin() * 2.75, y + 14.1, z + a.cos() * 2.75),
                Vec3::new(0.8, 1.1, 0.5), a, [0.92, 0.92, 0.94]);
        }
        chunks[ci].meshes.entry(MAT_ROOF).or_default().cone(Vec3::new(x, y + 15.0, z), 3.2, 5.6, 14, [0.55, 0.62, 0.72]);
        chunks[ci].meshes.entry(MAT_METAL).or_default().sphere(Vec3::new(x, y + 20.9, z), 0.34, [1.25, 0.98, 0.45]);
        // Zifferblatt + Zeiger + Fenster
        let face = chunks[ci].meshes.entry(MAT_MARBLE).or_default();
        face.cylinder(Vec3::new(x, y + 11.2, z + 2.42), 1.05, 0.18, 20, [0.98, 0.97, 0.94]);
        let hands = chunks[ci].meshes.entry(MAT_METAL).or_default();
        hands.tube(Vec3::new(x, y + 11.75, z + 2.66), Vec3::new(x, y + 12.45, z + 2.66), 0.06, 5, [0.25, 0.25, 0.3]);
        hands.tube(Vec3::new(x, y + 11.75, z + 2.66), Vec3::new(x + 0.62, y + 11.45, z + 2.66), 0.06, 5, [0.25, 0.25, 0.3]);
        for wy in [4.5, 8.0] {
            chunks[ci].meshes.entry(MAT_PLASTER).or_default()
                .bx(Vec3::new(x, y + wy, z + 2.62), Vec3::new(0.85, 1.5, 0.14), [1.3, 1.0, 0.55]);
        }
        colliders.push((Vec3::new(x-2.9,y,z-2.9), Vec3::new(x+2.9,y+15.0,z+2.9)));
    }
    // Kirchen in Grauwacht + Auralia: Schiff, Chor, Turm, Spitzbogenfenster, Rosette
    for (rx, rz, yaw) in [(-32.0, 96.0, 0.35), (622.0, -416.0, -0.5)] {
        let (x, z) = (w(rx), w(rz)); let y = terrain_height(x, z);
        let ci = chunk_index(x, z);
        let pl = models::Place::new(Vec3::new(x, y, z), yaw);
        let stone = chunks[ci].meshes.entry(MAT_STONE).or_default();
        stone.bx_rot(pl.pt(0.0, 3.6, 0.0), Vec3::new(11.0, 7.2, 20.0), yaw, [0.96, 0.95, 0.94]);
        stone.bx_rot(pl.pt(0.0, 0.5, 0.0), Vec3::new(11.8, 1.0, 20.8), yaw, [0.9, 0.9, 0.92]);
        for sx in [-5.9, 5.9] {
            for lz in [-8.0, -3.0, 2.0, 7.0] {
                stone.bx_taper(pl.pt(sx, 0.0, lz), Vec3::new(1.5, 1.5, 0.0), Vec3::new(0.8, 0.9, 0.0), 6.4, yaw, [0.92, 0.92, 0.94]);
            }
        }
        chunks[ci].meshes.entry(MAT_ROOF).or_default()
            .roof_rot(Vec3::new(x, 0.0, z), 20.0, 11.0, y + 7.2, 4.6, yaw + std::f32::consts::FRAC_PI_2, [0.62, 0.68, 0.8]);
        // Turm mit Helm + Kreuz
        let tw = pl.pt(0.0, 0.0, 12.5);
        chunks[ci].meshes.entry(MAT_STONE).or_default()
            .bx_rot(pl.pt(0.0, 7.0, 12.5), Vec3::new(5.6, 14.0, 5.6), yaw, [0.95, 0.94, 0.93]);
        chunks[ci].meshes.entry(MAT_ROOF).or_default().cone(Vec3::new(tw.x, y + 14.0, tw.z), 4.3, 7.5, 4, [0.55, 0.62, 0.74]);
        let cross = chunks[ci].meshes.entry(MAT_METAL).or_default();
        cross.tube(Vec3::new(tw.x, y + 21.4, tw.z), Vec3::new(tw.x, y + 23.2, tw.z), 0.09, 6, [1.25, 0.98, 0.45]);
        cross.tube(pl.pt(-0.7, 22.55, 12.5), pl.pt(0.7, 22.55, 12.5), 0.08, 6, [1.25, 0.98, 0.45]);
        // Buntglasfenster + Rosette + Portal
        for sx in [-5.56, 5.56] {
            for lz in [-5.5, 0.0, 5.5] {
                chunks[ci].meshes.entry(MAT_PLASTER).or_default()
                    .bx_rot(pl.pt(sx, 4.1, lz), Vec3::new(0.14, 4.4, 1.7), yaw, [0.55, 0.75, 1.25]);
                chunks[ci].meshes.entry(MAT_MARBLE).or_default()
                    .bx_rot(pl.pt(sx * 1.01, 4.1, lz), Vec3::new(0.1, 4.7, 0.28), yaw, [0.96, 0.96, 0.97]);
            }
        }
        chunks[ci].meshes.entry(MAT_PLASTER).or_default()
            .cylinder(pl.pt(0.0, 10.2, 15.32), 1.5, 0.16, 18, [0.75, 0.55, 1.2]);
        chunks[ci].meshes.entry(MAT_MARBLE).or_default()
            .torus(pl.pt(0.0, 10.65, 15.45), 1.55, 0.14, yaw, [0.96, 0.96, 0.97]);
        chunks[ci].meshes.entry(MAT_PLANKS).or_default()
            .bx_rot(pl.pt(0.0, 2.1, 15.35), Vec3::new(2.6, 4.2, 0.22), yaw, [0.6, 0.46, 0.32]);
        models::statue(&mut chunks[ci].meshes, pl.pt(7.5, 0.0, 13.0), yaw + 0.4);
        models::lantern(&mut chunks[ci].meshes, pl.pt(-4.5, 0.0, 16.5), yaw);
        models::lantern(&mut chunks[ci].meshes, pl.pt(4.5, 0.0, 16.5), yaw);
        colliders.push((Vec3::new(x - 9.0, y, z - 14.0), Vec3::new(x + 9.0, y + 12.0, z + 16.0)));
    }
    // Schreine mit Statue, Kristallen, Fackeln an Original-Positionen
    for (_, sx, sz) in original_map::SHRINES {
        let (x, z) = (w(*sx), w(*sz)); let y = terrain_height(x, z);
        let ci = chunk_index(x, z);
        let stone = chunks[ci].meshes.entry(MAT_MARBLE).or_default();
        stone.lathe(Vec3::new(x, y, z), &[(3.1, 0.0), (3.3, 0.35), (2.7, 0.7), (2.7, 0.95)], 16, [0.96, 0.96, 0.97]);
        for i in 0..6 {
            let a = i as f32 / 6.0 * std::f32::consts::TAU;
            stone.frustum(Vec3::new(x + a.sin() * 2.45, y + 0.9, z + a.cos() * 2.45), 0.20, 0.16, 3.4, 8, [0.94, 0.94, 0.96]);
        }
        stone.lathe(Vec3::new(x, y + 4.3, z), &[(2.85, 0.0), (2.55, 0.4), (0.4, 1.15)], 16, [0.95, 0.95, 0.96]);
        stone.bx(Vec3::new(x, y + 1.55, z), Vec3::new(0.85, 1.25, 0.85), [0.93, 0.93, 0.95]);
        chunks[ci].meshes.entry(MAT_PLASTER).or_default().sphere(Vec3::new(x, y + 2.75, z), 0.52, [0.45, 0.9, 1.25]);
        models::crystal(&mut chunks[ci].meshes, Vec3::new(x + 3.6, y, z + 1.2), [0.5, 0.9, 1.25], 0.8);
        models::crystal(&mut chunks[ci].meshes, Vec3::new(x - 3.6, y, z - 1.0), [0.75, 0.6, 1.2], 0.65);
        models::torch(&mut chunks[ci].meshes, Vec3::new(x + 2.2, y, z + 3.1));
        models::torch(&mut chunks[ci].meshes, Vec3::new(x - 2.2, y, z + 3.1));
        colliders.push((Vec3::new(x-0.8,y,z-0.8), Vec3::new(x+0.8,y+2.2,z+0.8)));
    }
    // Handwerks-Stationen je Typ detailliert
    for (typ, _, sx, sz) in original_map::STATIONS {
        let (x, z) = (w(*sx), w(*sz)); let y = terrain_height(x, z);
        let ci = chunk_index(x, z);
        let c = Vec3::new(x, y, z);
        let wood = chunks[ci].meshes.entry(MAT_PLANKS).or_default();
        wood.bx(Vec3::new(x, y + 0.95, z), Vec3::new(2.7, 0.16, 1.5), [0.95, 0.85, 0.72]);
        for (lx, lz) in [(-1.2, -0.6), (1.2, -0.6), (-1.2, 0.6), (1.2, 0.6)] {
            wood.tube(Vec3::new(x + lx, y, z + lz), Vec3::new(x + lx, y + 0.95, z + lz), 0.09, 6, [0.62, 0.48, 0.34]);
        }
        // Ueberdachung
        for lx in [-1.35, 1.35] {
            chunks[ci].meshes.entry(MAT_BARK).or_default()
                .tube(Vec3::new(x + lx, y, z - 0.8), Vec3::new(x + lx, y + 2.9, z - 0.8), 0.09, 6, [0.62, 0.48, 0.34]);
        }
        chunks[ci].meshes.entry(MAT_THATCH).or_default().quad2(
            [Vec3::new(x - 1.8, y + 2.75, z + 1.15), Vec3::new(x + 1.8, y + 2.75, z + 1.15),
             Vec3::new(x + 1.8, y + 3.35, z - 1.15), Vec3::new(x - 1.8, y + 3.35, z - 1.15)],
            Vec3::new(0.0, 0.9, 0.4).normalize(), 1.8, [1.05, 0.95, 0.75]);
        if typ.contains("Schmiede") || typ.contains("Schmelz") {
            chunks[ci].meshes.entry(MAT_STONE).or_default()
                .bx(Vec3::new(x - 1.9, y + 1.0, z - 0.4), Vec3::new(1.5, 2.0, 1.5), [0.88, 0.86, 0.86]);
            chunks[ci].meshes.entry(MAT_PLASTER).or_default()
                .bx(Vec3::new(x - 1.9, y + 0.85, z + 0.38), Vec3::new(0.85, 0.95, 0.1), [1.45, 0.62, 0.22]);
            chunks[ci].meshes.entry(MAT_BRICK).or_default()
                .frustum(Vec3::new(x - 1.9, y + 2.0, z - 0.4), 0.42, 0.32, 1.8, 9, [0.95, 0.8, 0.72]);
            let iron = chunks[ci].meshes.entry(MAT_METAL).or_default();
            iron.bx(Vec3::new(x + 0.4, y + 1.22, z), Vec3::new(1.05, 0.34, 0.42), [0.62, 0.64, 0.7]); // Amboss
            iron.bx_taper(Vec3::new(x + 0.95, y + 1.05, z), Vec3::new(0.4, 0.4, 0.0), Vec3::new(0.08, 0.12, 0.0), 0.3, 0.0, [0.62, 0.64, 0.7]);
            iron.tube(Vec3::new(x - 0.7, y + 1.1, z + 0.3), Vec3::new(x - 0.1, y + 1.35, z + 0.3), 0.045, 6, [0.9, 0.9, 0.95]);
            models::barrel(&mut chunks[ci].meshes, Vec3::new(x + 1.9, y, z + 0.7));
        } else if typ.contains("Alchemie") || typ.contains("Arkaner") {
            let glass = chunks[ci].meshes.entry(MAT_PLASTER).or_default();
            for (i, col) in [[0.45, 1.15, 0.6], [0.5, 0.75, 1.25], [1.2, 0.5, 0.85], [1.25, 0.95, 0.4]].iter().enumerate() {
                let bx = x - 0.95 + i as f32 * 0.62;
                glass.lathe(Vec3::new(bx, y + 1.03, z + 0.25), &[(0.16, 0.0), (0.20, 0.22), (0.07, 0.42), (0.07, 0.58)], 10, *col);
            }
            models::crystal(&mut chunks[ci].meshes, Vec3::new(x + 2.0, y, z - 0.5), [0.65, 0.55, 1.25], 0.9);
        } else if typ.contains("Küche") || typ.contains("Kueche") {
            chunks[ci].meshes.entry(MAT_METAL).or_default()
                .lathe(Vec3::new(x, y + 1.03, z), &[(0.42, 0.0), (0.5, 0.4), (0.46, 0.55)], 12, [0.55, 0.56, 0.6]);
            models::torch(&mut chunks[ci].meshes, Vec3::new(x - 1.8, y, z + 0.9));
            models::crate_box(&mut chunks[ci].meshes, Vec3::new(x + 1.9, y, z + 0.6), 0.4, 0.9);
        } else if typ.contains("Webstuhl") || typ.contains("Gerberei") {
            let cl = chunks[ci].meshes.entry(MAT_CLOTH).or_default();
            cl.quad2([Vec3::new(x - 1.1, y + 0.4, z - 0.55), Vec3::new(x + 1.1, y + 0.4, z - 0.55),
                      Vec3::new(x + 1.1, y + 2.2, z - 0.55), Vec3::new(x - 1.1, y + 2.2, z - 0.55)],
                Vec3::Z, 1.4, [0.9, 0.55, 0.5]);
            models::barrel(&mut chunks[ci].meshes, Vec3::new(x + 1.9, y, z + 0.6));
        } else {
            // Werkbank/Saegewerk/Juwelier: Werkzeug, Holzstapel, Kiste
            let iron = chunks[ci].meshes.entry(MAT_METAL).or_default();
            iron.tube(Vec3::new(x - 0.8, y + 1.12, z + 0.2), Vec3::new(x + 0.1, y + 1.12, z + 0.2), 0.04, 6, [0.9, 0.9, 0.95]);
            iron.bx(Vec3::new(x + 0.55, y + 1.14, z - 0.2), Vec3::new(0.5, 0.18, 0.3), [1.2, 0.95, 0.45]);
            let logs = chunks[ci].meshes.entry(MAT_BARK).or_default();
            for i in 0..4 {
                logs.tube(Vec3::new(x - 2.3, y + 0.28 + (i / 2) as f32 * 0.5, z - 0.6 + (i % 2) as f32 * 0.55),
                          Vec3::new(x - 0.6, y + 0.28 + (i / 2) as f32 * 0.5, z - 0.6 + (i % 2) as f32 * 0.55), 0.24, 8, [0.9, 0.78, 0.62]);
            }
            models::crate_box(&mut chunks[ci].meshes, Vec3::new(x + 1.9, y, z + 0.6), 0.3, 0.9);
        }
        let _ = c;
    }
    // Dungeon-Portale mit Saeulen, Sturz, Runen, Fackeln, Kristallen
    for d in original_map::DUNGEONS {
        let (x, z) = (w(d.x), w(d.z)); let y = terrain_height(x, z);
        let ci = chunk_index(x, z);
        let stone = chunks[ci].meshes.entry(MAT_STONE).or_default();
        for sx in [-3.1, 3.1] {
            stone.frustum(Vec3::new(x + sx, y, z), 0.85, 0.65, 6.2, 10, [0.78, 0.77, 0.82]);
            stone.bx(Vec3::new(x + sx, y + 6.45, z), Vec3::new(1.7, 0.55, 1.7), [0.82, 0.81, 0.86]);
            stone.bx(Vec3::new(x + sx, y + 0.3, z), Vec3::new(1.9, 0.6, 1.9), [0.8, 0.79, 0.84]);
        }
        stone.bx(Vec3::new(x, y + 7.15, z), Vec3::new(8.6, 1.15, 1.8), [0.84, 0.83, 0.88]);
        stone.cone(Vec3::new(x, y + 7.7, z), 1.15, 1.5, 4, [0.8, 0.79, 0.84]);
        let bw = chunks[ci].meshes.entry(MAT_WATER).or_default();
        bw.quad([Vec3::new(x-2.45,y+6.6,z), Vec3::new(x+2.45,y+6.6,z),
                 Vec3::new(x+2.45,y,z), Vec3::new(x-2.45,y,z)], Vec3::Z, 1.0, [0.55,0.35,1.45]);
        let rune = chunks[ci].meshes.entry(MAT_PLASTER).or_default();
        for i in 0..5 {
            rune.sphere(Vec3::new(x - 2.8 + i as f32 * 1.4, y + 7.15, z + 0.95), 0.17, [0.55, 0.95, 1.25]);
        }
        models::torch(&mut chunks[ci].meshes, Vec3::new(x - 4.6, y, z + 1.6));
        models::torch(&mut chunks[ci].meshes, Vec3::new(x + 4.6, y, z + 1.6));
        models::crystal(&mut chunks[ci].meshes, Vec3::new(x - 5.4, y, z - 1.2), [0.62, 0.5, 1.25], 1.15);
        models::crystal(&mut chunks[ci].meshes, Vec3::new(x + 5.4, y, z - 1.2), [0.5, 0.85, 1.25], 0.95);
        models::statue(&mut chunks[ci].meshes, Vec3::new(x - 6.8, y, z + 2.2), 0.5);
        models::statue(&mut chunks[ci].meshes, Vec3::new(x + 6.8, y, z + 2.2), -0.5);
    }
    // Faehrstege mit Planken, Pfaehlen, Laternen, Kisten + echtes Segelschiff
    for (_, _, _, sx, sz) in original_map::PIERS {
        let (x, z) = (w(*sx), w(*sz));
        let ci = chunk_index(x, z);
        let wood = chunks[ci].meshes.entry(MAT_PLANKS).or_default();
        for i in 0..16 {
            wood.bx(Vec3::new(x, 0.42, z - 13.0 + i as f32 * 1.72), Vec3::new(5.2, 0.32, 1.55), [0.95, 0.86, 0.72]);
        }
        for dz in [-12.0, -6.0, 0.0, 6.0, 12.0] {
            for dx in [-2.4, 2.4] {
                wood.frustum(Vec3::new(x + dx, -1.6, z + dz), 0.26, 0.22, 2.6, 8, [0.72, 0.6, 0.46]);
            }
        }
        models::lantern(&mut chunks[ci].meshes, Vec3::new(x - 2.2, 0.55, z + 11.5), 0.0);
        models::lantern(&mut chunks[ci].meshes, Vec3::new(x + 2.2, 0.55, z - 11.5), std::f32::consts::PI);
        models::crate_box(&mut chunks[ci].meshes, Vec3::new(x - 1.6, 0.58, z + 6.0), 0.3, 1.1);
        models::barrel(&mut chunks[ci].meshes, Vec3::new(x + 1.7, 0.58, z + 4.6));
        models::barrel(&mut chunks[ci].meshes, Vec3::new(x + 1.8, 0.58, z + 8.2));
        models::ship(&mut chunks[ci].meshes, Vec3::new(x + 10.5, -0.7, z + 2.0), 0.12, 1.0);
    }
    // Stadtmauern mit Zinnen/Wehrgang/Tortuermen, Palisaden aus Einzelpfaehlen
    for (name, cx, cz, r, stone) in [
        ("Grauwacht", 0.0, 72.0, 62.0, true), ("Handwerksviertel", 76.0, 77.0, 40.0, true),
        ("Festung Sturmwacht", 88.0, -38.0, 30.0, true), ("Kronenstadt Auralia", 660.0, -440.0, 88.0, true),
        ("Feste Königsblick", 30.0, -430.0, 30.0, false), ("Smaragdwacht", 560.0, -120.0, 30.0, false),
        ("Salzhafen", -165.0, 88.0, 46.0, false), ("Sturmhafen", -285.0, 222.0, 36.0, false),
        ("Yumara", 235.0, 222.0, 40.0, false)] {
        let _ = name;
        let (cx, cz, r) = (w(cx), w(cz), r * WORLD_SCALE);
        let segs = ((r * std::f32::consts::TAU / 7.0) as usize).max(20);
        for i in 0..segs {
            let a = i as f32 / segs as f32 * std::f32::consts::TAU;
            let (x, z) = (cx + a.sin() * r, cz + a.cos() * r);
            let y = terrain_height(x, z);
            if y < WATER_Y + 0.2 { continue; }
            let ci = chunk_index(x, z);
            let tangent = Vec3::new(a.cos(), 0.0, -a.sin());
            if near_road_raw(x / WORLD_SCALE, z / WORLD_SCALE) {
                // Tor an der Strasse: zwei Tuerme + Bogen + Fallgitter + Fackeln
                if stone && i % 3 == 0 {
                    for side in [-5.6, 5.6] {
                        let tp = Vec3::new(x, y, z) + tangent * side;
                        chunks[ci].meshes.entry(MAT_STONE).or_default()
                            .frustum(tp, 3.1, 2.7, 11.5, 12, [0.93, 0.92, 0.93]);
                        chunks[ci].meshes.entry(MAT_ROOF).or_default()
                            .cone(tp + Vec3::new(0.0, 11.5, 0.0), 3.8, 4.2, 12, [0.72, 0.5, 0.44]);
                        chunks[ci].meshes.entry(MAT_PLASTER).or_default()
                            .bx_rot(tp + Vec3::new(a.sin() * 2.85, 8.2, a.cos() * 2.85), Vec3::new(0.8, 1.4, 0.14), a, [1.3, 1.0, 0.55]);
                        colliders.push((tp - Vec3::new(3.0, 0.0, 3.0), tp + Vec3::new(3.0, 11.5, 3.0)));
                    }
                    chunks[ci].meshes.entry(MAT_STONE).or_default()
                        .bx_rot(Vec3::new(x, y + 9.6, z), Vec3::new(14.5, 2.2, 3.0), a, [0.92, 0.91, 0.92]);
                    let bars = chunks[ci].meshes.entry(MAT_METAL).or_default();
                    for k in 0..7 {
                        let bp = Vec3::new(x, y, z) + tangent * (-3.6 + k as f32 * 1.2);
                        bars.tube(bp + Vec3::new(0.0, 8.5, 0.0), bp + Vec3::new(0.0, 5.6, 0.0), 0.07, 5, [0.45, 0.47, 0.52]);
                    }
                    models::torch(&mut chunks[ci].meshes, Vec3::new(x, y, z) + tangent * -4.6 + Vec3::new(a.sin() * 2.2, 0.0, a.cos() * 2.2));
                    models::torch(&mut chunks[ci].meshes, Vec3::new(x, y, z) + tangent * 4.6 + Vec3::new(a.sin() * 2.2, 0.0, a.cos() * 2.2));
                    models::signpost(&mut chunks[ci].meshes, Vec3::new(x, y, z) + tangent * 7.5 + Vec3::new(a.sin() * 4.0, 0.0, a.cos() * 4.0), a);
                }
                continue; // Durchfahrt frei
            }
            if stone {
                let wall = chunks[ci].meshes.entry(MAT_STONE).or_default();
                wall.bx_rot(Vec3::new(x, y + 3.2, z), Vec3::new(7.4, 6.4, 2.4), a, [0.94, 0.93, 0.94]);
                wall.bx_rot(Vec3::new(x, y + 6.55, z), Vec3::new(7.4, 0.35, 3.1), a, [0.9, 0.89, 0.9]); // Wehrgang
                for k in 0..4 { // Zinnen
                    let mp = Vec3::new(x, y + 7.25, z) + tangent * (-2.7 + k as f32 * 1.8)
                        + Vec3::new(a.sin() * 1.25, 0.0, a.cos() * 1.25);
                    wall.bx_rot(mp, Vec3::new(1.05, 1.05, 0.55), a, [0.92, 0.91, 0.92]);
                }
                if i % 6 == 0 {
                    chunks[ci].meshes.entry(MAT_STONE).or_default()
                        .frustum(Vec3::new(x, y, z), 3.9, 3.3, 10.8, 13, [0.93, 0.92, 0.93]);
                    chunks[ci].meshes.entry(MAT_ROOF).or_default()
                        .cone(Vec3::new(x, y + 10.8, z), 4.5, 4.4, 13, [0.72, 0.5, 0.44]);
                    chunks[ci].meshes.entry(MAT_PLASTER).or_default()
                        .bx_rot(Vec3::new(x + a.sin() * 3.45, y + 8.0, z + a.cos() * 3.45), Vec3::new(0.85, 1.5, 0.14), a, [1.3, 1.0, 0.55]);
                    // Banner am Turm
                    chunks[ci].meshes.entry(MAT_CLOTH).or_default().quad2(
                        [Vec3::new(x + a.sin() * 3.6, y + 9.6, z + a.cos() * 3.6) + tangent * -0.75,
                         Vec3::new(x + a.sin() * 3.6, y + 9.6, z + a.cos() * 3.6) + tangent * 0.75,
                         Vec3::new(x + a.sin() * 3.75, y + 6.6, z + a.cos() * 3.75),
                         Vec3::new(x + a.sin() * 3.75, y + 6.6, z + a.cos() * 3.75)],
                        Vec3::new(a.sin(), 0.0, a.cos()), 0.9, [0.88, 0.4, 0.38]);
                    colliders.push((Vec3::new(x-3.8,y,z-3.8), Vec3::new(x+3.8,y+10.8,z+3.8)));
                }
            } else {
                // Palisade: zugespitzte Einzelpfaehle + Querbalken
                let logs = chunks[ci].meshes.entry(MAT_BARK).or_default();
                for k in 0..7 {
                    let lp = Vec3::new(x, y, z) + tangent * (-3.3 + k as f32 * 1.1);
                    let hh = 4.1 + ((i * 7 + k * 13) % 4) as f32 * 0.22;
                    logs.frustum(lp, 0.34, 0.27, hh, 7, [0.82, 0.7, 0.55]);
                    logs.cone(lp + Vec3::new(0.0, hh, 0.0), 0.27, 0.62, 7, [0.9, 0.78, 0.6]);
                }
                for hy in [1.4, 3.1] {
                    logs.tube(Vec3::new(x, y + hy, z) + tangent * -3.7 - Vec3::new(a.sin() * 0.42, 0.0, a.cos() * 0.42),
                              Vec3::new(x, y + hy, z) + tangent * 3.7 - Vec3::new(a.sin() * 0.42, 0.0, a.cos() * 0.42),
                              0.11, 6, [0.72, 0.58, 0.42]);
                }
                if i % 8 == 0 {
                    models::torch(&mut chunks[ci].meshes, Vec3::new(x + a.sin() * 1.3, y, z + a.cos() * 1.3));
                }
            }
            colliders.push((Vec3::new(x-3.4,y,z-1.4), Vec3::new(x+3.4,y+6.0,z+1.4)));
        }
    }
    // Marktplatz je grossem Ort: Brunnen, Staende, Laternen, Baenke, Karren,
    // Wegweiser, Statue, Pferde (Reittiere) am Rand
    let mut horse_rng = Rng(0xBEEF_1234);
    for p in original_map::POIS {
        if p.radius < 50.0 { continue; }
        let (x, z) = (w(p.x), w(p.z)); let y = terrain_height(x, z);
        if y < WATER_Y + 0.3 { continue; }
        let ci = chunk_index(x, z);
        models::well(&mut chunks[ci].meshes, Vec3::new(x, y, z), 0.4);
        colliders.push((Vec3::new(x-1.8,y,z-1.8), Vec3::new(x+1.8,y+1.2,z+1.8)));
        let cloth_cols = [[0.92, 0.45, 0.42], [0.45, 0.65, 0.9], [0.5, 0.85, 0.55], [0.95, 0.8, 0.45]];
        for i in 0..6 {
            let a = i as f32 / 6.0 * std::f32::consts::TAU + 0.35;
            let sx = x + a.sin() * 15.0; let sz = z + a.cos() * 15.0;
            let sy = terrain_height(sx, sz);
            if sy < WATER_Y + 0.3 { continue; }
            models::stall(&mut chunks[chunk_index(sx, sz)].meshes, Vec3::new(sx, sy, sz),
                a + std::f32::consts::PI, cloth_cols[i % 4], i as u32 + 3);
        }
        for i in 0..4 {
            let a = i as f32 / 4.0 * std::f32::consts::TAU + 0.8;
            let lx = x + a.sin() * 9.5; let lz = z + a.cos() * 9.5;
            models::lantern(&mut chunks[chunk_index(lx, lz)].meshes,
                Vec3::new(lx, terrain_height(lx, lz), lz), a + std::f32::consts::PI);
            let bx = x + a.sin() * 6.5; let bz = z + a.cos() * 6.5;
            models::bench(&mut chunks[chunk_index(bx, bz)].meshes,
                Vec3::new(bx, terrain_height(bx, bz), bz), a + std::f32::consts::PI);
        }
        let cart_x = x + 11.0; let cart_z = z - 8.0;
        models::cart(&mut chunks[chunk_index(cart_x, cart_z)].meshes,
            Vec3::new(cart_x, terrain_height(cart_x, cart_z), cart_z), 0.7);
        models::signpost(&mut chunks[ci].meshes, Vec3::new(x - 8.0, terrain_height(x - 8.0, z + 10.0), z + 10.0), 0.5);
        if p.radius >= 80.0 {
            models::statue(&mut chunks[ci].meshes, Vec3::new(x + 9.0, terrain_height(x + 9.0, z + 9.0), z + 9.0), -0.6);
        }
        // Pferde an der Koppel am Ortsrand
        for i in 0..4 {
            let a = horse_rng.range(0.0, std::f32::consts::TAU);
            let rr = p.radius * WORLD_SCALE * horse_rng.range(0.42, 0.58);
            let hx = x + a.sin() * rr; let hz = z + a.cos() * rr;
            let hy = terrain_height(hx, hz);
            if hy < WATER_Y + 0.4 { continue; }
            let tint = [[0.62, 0.45, 0.32], [0.35, 0.3, 0.3], [0.92, 0.9, 0.88], [0.78, 0.6, 0.42]][i % 4];
            let m = Mat4::from_translation(Vec3::new(hx, hy, hz))
                * Mat4::from_rotation_y(horse_rng.range(0.0, std::f32::consts::TAU))
                * Mat4::from_scale(Vec3::splat(horse_rng.range(0.92, 1.08)));
            chunks[chunk_index(hx, hz)].horses.push(Instance::new(m, tint));
        }
        // Koppel-Zaun
        let fx = x + p.radius * WORLD_SCALE * 0.5; let fz = z;
        let fy = terrain_height(fx, fz);
        if fy > WATER_Y + 0.4 {
            models::fence(&mut chunks[chunk_index(fx, fz)].meshes,
                Vec3::new(fx - 7.0, fy, fz - 7.0), Vec3::new(fx + 7.0, fy, fz - 7.0));
            models::fence(&mut chunks[chunk_index(fx, fz)].meshes,
                Vec3::new(fx + 7.0, fy, fz - 7.0), Vec3::new(fx + 7.0, fy, fz + 7.0));
        }
    }
    // Editor-Objekte aus welt-overrides (Ronnys Stand, Laufzeit-Koordinaten)
    for (typ, _, x, z, rot, scale) in original_map::OVERRIDE_NEW {
        let y = terrain_height(*x, *z);
        let ci = chunk_index(*x, *z);
        match *typ {
            "baum" => {
                let m = Mat4::from_translation(Vec3::new(*x, y - 0.2, *z))
                    * Mat4::from_rotation_y(*rot) * Mat4::from_scale(Vec3::splat(*scale));
                chunks[ci].trees.push(Instance::new(m, [1.0, 1.0, 1.0]));
            }
            "teich" => {
                chunks[ci].meshes.entry(MAT_WATER).or_default().cylinder(
                    Vec3::new(*x, WATER_Y - 0.05, *z), 9.0 * scale, 0.12, 20, [0.20, 0.48, 1.45]);
            }
            _ => {
                chunks[ci].meshes.entry(MAT_STONE).or_default()
                    .cylinder(Vec3::new(*x, y, *z), 2.6 * scale, 1.1, 12, [0.85,0.85,0.88]);
            }
        }
    }
    // Vegetation/Felsen: gestreut, aber nicht in Siedlungen/Strassen/Wasser
    let mut tree_count = 0usize;
    for _ in 0..90000 {
        let rx = rng.range(-660.0, 1260.0); let rz = rng.range(-860.0, 1060.0);
        let (x, z) = (w(rx), w(rz));
        let h = terrain_height(x, z);
        if h < WATER_Y + 0.55 || h > 17.0 { continue; }
        if near_road_raw(rx, rz) { continue; }
        if original_map::POIS.iter().any(|p| p.radius >= 50.0
            && ((rx - p.x).powi(2) + (rz - p.z).powi(2)).sqrt() < p.radius * 0.72) { continue; }
        // Biom-Dichte: Wueste/Asche/Steppe duenn, Wald/Smaragd/Yumara dicht
        let desert = ((rx - 235.0).powi(2) + (rz + 58.0).powi(2)).sqrt() < 85.0;
        let ash = ((rx - 208.0).powi(2) + (rz + 188.0).powi(2)).sqrt() < 75.0;
        let steppe = rz < -300.0 && rx < 350.0;
        let keep = if desert || ash { 0.05 } else if steppe { 0.30 } else { 0.95 };
        if rng.f32() > keep { continue; }
        let s = rng.range(0.85, 1.8);
        let m = Mat4::from_translation(Vec3::new(x, h - 0.2, z))
            * Mat4::from_rotation_y(rng.range(0.0, std::f32::consts::TAU)) * Mat4::from_scale(Vec3::splat(s));
        let tint = if h > 11.0 { [0.85, 0.95, 1.0] }
            else if ((rx - 235.0).powi(2) + (rz - 238.0).powi(2)).sqrt() < 85.0 { [0.8, 1.15, 0.85] }
            else { let g = rng.range(0.8, 1.12); [g * 0.92, g, g * 0.9] };
        // Variante nach Biom: Palme (Yumara/Kueste), Eiche (Tiefland), Kiefer (Rest/Frost)
        let yumara = ((rx - 235.0).powi(2) + (rz - 238.0).powi(2)).sqrt() < 85.0;
        let coast = h < WATER_Y + 1.6;
        let chunk = &mut chunks[chunk_index(x, z)];
        if yumara || (coast && rng.f32() < 0.55) {
            chunk.trees_palm.push(Instance::new(m, tint));
        } else if h < 9.0 && rng.f32() < 0.48 {
            chunk.trees_oak.push(Instance::new(m, tint));
        } else {
            chunk.trees.push(Instance::new(m, tint));
        }
        tree_count += 1;
        if tree_count >= 15000 { break; }
    }
    for _ in 0..7000 {
        let rx = rng.range(-660.0, 1260.0); let rz = rng.range(-860.0, 1060.0);
        let (x, z) = (w(rx), w(rz));
        let h = terrain_height(x, z);
        if h < WATER_Y + 0.2 { continue; }
        let s = rng.range(0.5, 2.8);
        let m = Mat4::from_translation(Vec3::new(x, h + s * 0.3, z))
            * Mat4::from_rotation_y(rng.range(0.0, std::f32::consts::TAU))
            * Mat4::from_scale(Vec3::new(s, s * 0.7, s));
        chunks[chunk_index(x, z)].rocks.push(Instance::new(m, [0.95,0.95,0.97]));
    }
    // NPCs exakt aus spawnNpcs() des Originals
    let npcs = original_map::NPCS.iter().map(|n| {
        let (x, z) = (w(n.x), w(n.z));
        let pos = Vec3::new(x, terrain_height(x, z), z);
        NpcDef { name: n.name, role: n.role, pos, color: hex(n.cloth), home: pos }
    }).collect();
    // Gegner exakt aus spawnAll() des Originals (Art -> Rust-Modell)
    let enemy_spawns = original_map::ENEMIES.iter().map(|e| {
        let (x, z) = (w(e.x), w(e.z));
        let art = match e.kind {
            "skelett" | "geist" => 2, "baer" | "golem" | "boss" | "elite" => 3,
            "bandit" | "verdorben" | "schamane" | "affe" => 1, _ => 0,
        };
        (Vec3::new(x, terrain_height(x, z), z), art)
    }).collect();
    // Kraeuter in der Wildnis
    let mut herbs = Vec::new();
    for _ in 0..600 {
        let rx = rng.range(-320.0, 900.0); let rz = rng.range(-700.0, 300.0);
        let (x, z) = (w(rx), w(rz)); let h = terrain_height(x, z);
        if h > WATER_Y + 0.5 && h < 12.0 && !near_road_raw(rx, rz) { herbs.push(Vec3::new(x, h, z)); }
        if herbs.len() >= 120 { break; }
    }
    World { chunks, colliders, npcs, enemy_spawns, herbs, house_count, tree_count }
}

/// Dynamische Instanzen je Frame (NPCs, Gegner, Projektile, Loot, Kraeuter, Editor)
#[derive(Default)]
struct DynInstances {
    npc: Vec<Instance>, enemies: [Vec<Instance>; 4], proj: Vec<Instance>,
    loot: Vec<Instance>, herb: Vec<Instance>, editor_tree: Vec<Instance>,
    editor_rock: Vec<Instance>, editor_house: Vec<Instance>, editor_by_kind: [Vec<Instance>; 17], editor_highlight: Vec<Instance>,
    limbs: Vec<Instance>, clouds: Vec<Instance>, sword: Vec<Instance>, shield: Vec<Instance>,
    particles: Vec<Instance>, sky: Vec<Instance>,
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
const SHADER: &str = r#"struct Uniforms { view_proj: mat4x4<f32>, light_view_proj: mat4x4<f32>,
    cam_pos: vec3<f32>, time: f32, sun_dir: vec3<f32>, fog_far: f32,
    fog_color: vec3<f32>, fog_near: f32, sun_color: vec3<f32>, ambient: f32,
    sky_color: vec3<f32>, shadow_strength: f32, resolution: vec2<f32>,
    exposure: f32, fog_density: f32 };
@group(0) @binding(0) var<uniform> u: Uniforms;
@group(1) @binding(0) var tex: texture_2d<f32>;
@group(1) @binding(1) var samp: sampler;
@group(1) @binding(2) var tex_nor: texture_2d<f32>;
@group(1) @binding(3) var tex_orm: texture_2d<f32>;
@group(2) @binding(0) var shadow_map: texture_depth_2d;
@group(2) @binding(1) var shadow_samp: sampler_comparison;
// Terrain-Splat-Texturen: Gras/Erde/Sand/Fels/Schnee/Kies + Normalen
@group(3) @binding(0) var t_grass: texture_2d<f32>;
@group(3) @binding(1) var t_dirt: texture_2d<f32>;
@group(3) @binding(2) var t_sand: texture_2d<f32>;
@group(3) @binding(3) var t_rock: texture_2d<f32>;
@group(3) @binding(4) var t_snow: texture_2d<f32>;
@group(3) @binding(5) var t_gravel: texture_2d<f32>;
@group(3) @binding(6) var n_grass: texture_2d<f32>;
@group(3) @binding(7) var n_dirt: texture_2d<f32>;
@group(3) @binding(8) var n_sand: texture_2d<f32>;
@group(3) @binding(9) var n_rock: texture_2d<f32>;
@group(3) @binding(10) var t_samp: sampler;
struct VsIn { @location(0) pos: vec3<f32>, @location(1) normal: vec3<f32>,
    @location(2) uv: vec2<f32>, @location(3) color: vec3<f32>,
    @location(4) m0: vec4<f32>, @location(5) m1: vec4<f32>,
    @location(6) m2: vec4<f32>, @location(7) m3: vec4<f32>,
    @location(8) icolor: vec3<f32>, @location(9) splat: vec4<f32> };
struct VsOut { @builtin(position) clip: vec4<f32>, @location(0) world: vec3<f32>,
    @location(1) normal: vec3<f32>, @location(2) uv: vec2<f32>, @location(3) color: vec3<f32>,
    @location(4) splat: vec4<f32>, @location(5) local: vec3<f32> };
@vertex fn vs_main(in: VsIn) -> VsOut {
    let model = mat4x4<f32>(in.m0, in.m1, in.m2, in.m3);
    var pos = in.pos;
    let gust = 0.65 + 0.35 * sin(u.time * 0.7 + in.m3.x * 0.021 + in.m3.z * 0.017);
    if (in.splat.x < -0.5 && in.splat.x > -1.5) {
        // Grasbueschel: Spitze schwingt, Basis fest, Boeen wandern ueber die Wiese
        let bend = pos.y * pos.y * 1.9;
        let ph = u.time * 2.1 + in.m3.x * 0.55 + in.m3.z * 0.43;
        pos.x += (sin(ph) * 0.055 + sin(ph * 0.37 + 1.7) * 0.04) * bend * gust;
        pos.z += cos(ph * 0.83) * 0.038 * bend * gust;
    } else if (in.color.g > in.color.r * 1.35 && pos.y > 2.0) {
        // Baumkronen im Wind
        pos.x += sin(u.time * 1.6 + in.m3.x * 0.13 + in.m3.z * 0.17) * 0.05 * (pos.y - 2.0) * gust;
        pos.z += cos(u.time * 1.25 + in.m3.z * 0.11) * 0.032 * (pos.y - 2.0) * gust;
    }
    let world = (model * vec4<f32>(pos, 1.0)).xyz;
    var out: VsOut;
    out.clip = u.view_proj * vec4<f32>(world, 1.0);
    out.world = world;
    out.normal = normalize((model * vec4<f32>(in.normal, 0.0)).xyz);
    out.uv = in.uv;
    out.color = in.color * in.icolor;
    out.splat = in.splat;
    out.local = in.pos;
    return out;
}
@vertex fn vs_shadow(in: VsIn) -> @builtin(position) vec4<f32> {
    let model = mat4x4<f32>(in.m0, in.m1, in.m2, in.m3);
    return u.light_view_proj * model * vec4<f32>(in.pos, 1.0);
}
fn shadow_factor(world: vec3<f32>, normal: vec3<f32>) -> f32 {
    if (u.shadow_strength <= 0.001) { return 1.0; }
    // Normal-Bias gegen Akne, PCF mit weitem Radius = weiche Kanten
    let biased = world + normal * 0.14;
    let clip = u.light_view_proj * vec4<f32>(biased, 1.0);
    if (clip.w <= 0.0) { return 1.0; }
    let ndc = clip.xyz / clip.w;
    let uv = vec2<f32>(ndc.x * 0.5 + 0.5, 0.5 - ndc.y * 0.5);
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0 || ndc.z < 0.0 || ndc.z > 1.0) { return 1.0; }
    let bias = max(0.0016 * (1.0 - max(dot(normal, normalize(u.sun_dir)), 0.0)), 0.0004);
    let texel = 1.7 / 2048.0;
    var sum = 0.0;
    for (var y = -1; y <= 1; y++) {
        for (var x = -1; x <= 1; x++) {
            sum += textureSampleCompare(shadow_map, shadow_samp,
                uv + vec2<f32>(f32(x) * texel, f32(y) * texel), ndc.z - bias);
        }
    }
    let lit = sum / 9.0;
    // Schatten sind nicht schwarz: Himmelslicht fuellt sie (blaeulich)
    return mix(1.0, mix(0.22, 1.0, lit), u.shadow_strength);
}
fn hash21(p: vec2<f32>) -> f32 {
    let q = fract(p * vec2<f32>(123.34, 456.21));
    return fract((q.x + q.y) * (q.x * 45.32 + q.y * 78.23));
}
fn vnoise(p: vec2<f32>) -> f32 {
    let i = floor(p); let f = fract(p);
    let uu = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash21(i), hash21(i + vec2<f32>(1.0, 0.0)), uu.x),
               mix(hash21(i + vec2<f32>(0.0, 1.0)), hash21(i + vec2<f32>(1.0, 1.0)), uu.x), uu.y);
}
fn fbm(p: vec2<f32>) -> f32 {
    return vnoise(p) * 0.55 + vnoise(p * 2.13 + 17.0) * 0.28 + vnoise(p * 4.41 + 41.0) * 0.17;
}
fn rot2(p: vec2<f32>, a: f32) -> vec2<f32> {
    let c = cos(a); let s = sin(a);
    return vec2<f32>(p.x * c - p.y * s, p.x * s + p.y * c);
}
// Anti-Tiling: dieselbe Textur in zwei Skalen/Rotationen, per Noise ueberblendet.
// Keine sichtbare Wiederholung, keine Kacheln.
fn anti_tile(t: texture_2d<f32>, p: vec2<f32>, blend: f32) -> vec3<f32> {
    // Domain-Warp: UVs werden per Noise verzerrt, Muster kann sich nicht als Raster zeigen
    let warp = vec2<f32>(fbm(p * 0.06 + 5.0), fbm(p * 0.06 + 31.0)) - 0.5;
    let q = p + warp * 5.5;
    let a = textureSample(t, t_samp, rot2(q, 0.37) / 4.6).rgb;
    let b = textureSample(t, t_samp, rot2(q, -0.23) / 15.0 + vec2<f32>(0.37, 0.71)).rgb;
    let c = textureSample(t, t_samp, rot2(q, 1.13) / 1.9 + vec2<f32>(0.13, 0.57)).rgb;
    let d = textureSample(t, t_samp, rot2(q, 2.41) / 7.3 + vec2<f32>(0.61, 0.19)).rgb;
    return mix(mix(mix(a, b, blend), d, 0.30), c, 0.10);
}
fn aces(x: vec3<f32>) -> vec3<f32> {
    return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), vec3<f32>(0.0), vec3<f32>(1.0));
}
struct FsIn { @location(0) world: vec3<f32>, @location(1) normal: vec3<f32>,
    @location(2) uv: vec2<f32>, @location(3) color: vec3<f32>,
    @location(4) splat: vec4<f32>, @location(5) local: vec3<f32> };
@fragment fn fs_main(in: FsIn, @builtin(position) frag: vec4<f32>) -> @location(0) vec4<f32> {
    let view_dir = normalize(u.cam_pos - in.world);
    let sun = normalize(u.sun_dir);
    // ---------- Himmelskuppel ----------
    if (in.splat.w < -0.5) {
        let dir = normalize(in.world - u.cam_pos);
        let h = clamp(dir.y, -0.12, 1.0);
        let zenith = u.sky_color * vec3<f32>(0.55, 0.72, 1.18);
        let horizon = mix(u.fog_color, u.sky_color, 0.35) * 1.12;
        var col = mix(horizon, zenith, pow(smoothstep(-0.04, 0.62, h), 0.72));
        let sun_dot = max(dot(dir, sun), 0.0);
        col += u.sun_color * (pow(sun_dot, 720.0) * 5.5      // Sonnenscheibe
                            + pow(sun_dot, 90.0) * 0.55       // innere Korona
                            + pow(sun_dot, 7.0) * 0.16);      // Dunst-Glow
        // Sterne nur nachts, funkelnd
        let night = 1.0 - smoothstep(0.05, 0.30, dot(u.sky_color, vec3<f32>(0.33)));
        if (night > 0.01 && dir.y > 0.02) {
            let sp = dir.xz / (dir.y + 0.35) * 60.0;
            let star = step(0.992, hash21(floor(sp)));
            col += vec3<f32>(0.85, 0.9, 1.0) * star * night
                 * (0.55 + 0.45 * sin(u.time * 2.7 + hash21(floor(sp) + 9.0) * 40.0))
                 * smoothstep(0.02, 0.25, dir.y);
        }
        return vec4<f32>(aces(col * u.exposure), 1.0);
    }
    // ---------- Partikel (emissiv) ----------
    if (in.splat.x < -1.5) {
        let tw = 0.82 + 0.30 * sin(u.time * 5.0 + in.world.x * 3.1 + in.world.z * 2.3);
        var col = in.color * tw;
        let dist = length(in.world - u.cam_pos);
        col = mix(col, u.fog_color, smoothstep(u.fog_near, u.fog_far, dist) * u.fog_density * 0.7);
        return vec4<f32>(aces(col * u.exposure), 1.0);
    }
    var normal = normalize(in.normal);
    var alpha = 1.0;
    var albedo: vec3<f32>;
    var ao = 1.0;
    var roughness = 0.85;
    var metalness = 0.0;
    var emissive = vec3<f32>(0.0);
    let splat_sum = in.splat.x + in.splat.y + in.splat.z + in.splat.w;
    if (in.splat.x < -0.5) {
        // ---------- Grasbueschel ----------
        let grad = clamp(in.local.y / 0.62, 0.0, 1.0);
        let tex_g = textureSample(tex, samp, in.uv * vec2<f32>(1.0, 0.6)).rgb;
        albedo = in.color * (0.42 + tex_g.g * 0.75) * mix(0.58, 1.18, grad);
        ao = mix(0.45, 1.0, grad); // dunkle Basis = Tiefe im Teppich
        roughness = 0.92;
        normal = normalize(vec3<f32>(normal.x * 0.4, 1.0, normal.z * 0.4));
        // Durchscheinendes Gegenlicht
        let back = pow(max(dot(view_dir, -sun), 0.0), 3.0);
        emissive = vec3<f32>(0.30, 0.52, 0.14) * back * grad * 0.55;
    } else if (in.color.b > 1.2 && splat_sum < 0.01) {
        // ---------- Wasser ----------
        let p = in.world.xz;
        let w1 = sin(p.x * 0.55 + u.time * 1.35) + sin(p.y * 0.42 - u.time * 1.05);
        let w2 = cos(p.x * 0.23 - u.time * 0.7) + cos(p.y * 0.61 + u.time * 1.6);
        let rip = fbm(p * 0.55 + vec2<f32>(u.time * 0.16, -u.time * 0.11)) - 0.5;
        let rip2 = fbm(p * 1.9 - vec2<f32>(u.time * 0.23, u.time * 0.14)) - 0.5;
        normal = normalize(vec3<f32>(w1 * 0.045 + rip * 0.16 + rip2 * 0.07, 1.0,
                                     w2 * 0.045 + rip * 0.13 - rip2 * 0.06));
        let fresnel = pow(1.0 - max(dot(normal, view_dir), 0.0), 3.0);
        let deep = vec3<f32>(0.016, 0.13, 0.26);
        let shallow = vec3<f32>(0.07, 0.38, 0.52);
        let sparkle = smoothstep(0.78, 0.97, fbm(p * 3.1 + u.time * 0.35));
        albedo = mix(deep, shallow, 0.30 + 0.42 * fresnel + rip * 0.18)
               + u.sky_color * fresnel * 0.62 + u.sun_color * sparkle * 0.20;
        alpha = 0.80;
        roughness = 0.10;
    } else if (splat_sum > 0.01) {
        // ---------- Terrain-Splat ----------
        let p = in.world.xz;
        let blend = smoothstep(0.32, 0.68, fbm(p * 0.045));
        let breakup = fbm(p * 0.30);
        var w = max(in.splat + (vec4<f32>(breakup, 1.0 - breakup, breakup * breakup, 0.5) - 0.5) * 0.30,
                    vec4<f32>(0.0));
        w = pow(w, vec4<f32>(1.55));
        w = w / max(w.x + w.y + w.z + w.w, 0.0001);
        let c_grass = anti_tile(t_grass, p, blend);
        let c_dirt = mix(anti_tile(t_dirt, p, blend), anti_tile(t_gravel, p * 0.9, blend), 0.16);
        let c_sand = anti_tile(t_sand, p, blend);
        let c_rock = anti_tile(t_rock, p * 0.8, blend);
        albedo = c_grass * w.x + c_dirt * w.y + c_sand * w.z + c_rock * w.w;
        // Schnee nach Hoehe + Hang + Noise (weiche Schneegrenze)
        let snow_w = smoothstep(10.5, 16.5, in.world.y + (fbm(p * 0.03) - 0.5) * 6.0)
                   * smoothstep(0.38, 0.72, normal.y);
        if (snow_w > 0.003) {
            albedo = mix(albedo, anti_tile(t_snow, p, blend) * 1.06, snow_w);
        }
        // Normalen-Detail aus den Splat-Normalmaps (Welt-XZ als Tangente)
        let uv1 = rot2(p, 0.37) / 3.4;
        var nm = (textureSample(n_grass, t_samp, uv1).rgb * 2.0 - 1.0) * w.x
               + (textureSample(n_dirt, t_samp, uv1).rgb * 2.0 - 1.0) * w.y
               + (textureSample(n_sand, t_samp, uv1).rgb * 2.0 - 1.0) * w.z
               + (textureSample(n_rock, t_samp, uv1).rgb * 2.0 - 1.0) * w.w;
        let detail = 0.42 + w.w * 0.55; // Fels staerker strukturiert
        normal = normalize(normal + vec3<f32>(nm.x * detail, 0.0, -nm.y * detail));
        // Makro-Variation: grosse Flecken + feines Korn, bricht jede Regelmaessigkeit
        let macro_v = fbm(p * 0.008 + 23.0);
        let micro = vnoise(p * 2.6);
        albedo *= in.color * (0.88 + macro_v * 0.24) * (0.94 + micro * 0.12);
        // Entsaettigen: Boden wirkt natuerlich statt Bonbon/Pflaster
        let t_lum = dot(albedo, vec3<f32>(0.2126, 0.7152, 0.0722));
        albedo = mix(vec3<f32>(t_lum), albedo, 0.82);
        // Feuchter dunkler Saum am Wasser
        albedo *= mix(0.62, 1.0, smoothstep(-0.55, 0.55, in.world.y));
        roughness = clamp(0.96 * w.x + 0.92 * w.y + 0.86 * w.z + 0.78 * w.w - snow_w * 0.35, 0.35, 1.0);
        ao = clamp(0.66 + 0.34 * normal.y, 0.0, 1.0) * (0.88 + breakup * 0.20);
        // Schnee-Glitzern
        emissive = vec3<f32>(0.9, 0.95, 1.0) * snow_w
                 * smoothstep(0.93, 1.0, vnoise(p * 14.0)) * 0.35;
    } else {
        // ---------- PBR-Objekte ----------
        albedo = textureSample(tex, samp, in.uv).rgb * in.color;
        // Makro-Variation gegen Textur-Wiederholung an grossen Flaechen
        let macro_v = fbm(in.world.xz * 0.05 + in.world.y * 0.04);
        albedo *= 0.90 + macro_v * 0.20;
        let orm = textureSample(tex_orm, samp, in.uv).rgb;
        ao = orm.r; roughness = clamp(orm.g, 0.06, 1.0); metalness = orm.b;
        let nm = textureSample(tex_nor, samp, in.uv).rgb * 2.0 - 1.0;
        let q0 = dpdx(in.world); let q1 = dpdy(in.world);
        let st0 = dpdx(in.uv); let st1 = dpdy(in.uv);
        let det = st0.x * st1.y - st1.x * st0.y;
        if (abs(det) > 1e-8) {
            var tang = (q0 * st1.y - q1 * st0.y) / det;
            tang = tang - normal * dot(normal, tang);
            let tl = length(tang);
            if (tl > 1e-5) {
                tang = tang / tl;
                let bitang = cross(normal, tang) * sign(det);
                normal = normalize(tang * nm.x - bitang * nm.y + normal * max(nm.z, 0.15));
            }
        }
        // Leuchtende Fenster/Kristalle (Farbwerte > 1) strahlen leicht
        emissive = max(in.color - vec3<f32>(1.05), vec3<f32>(0.0)) * 0.85;
        // Wolken: weiche Volumen-Schattierung statt flacher Farbe
        if (in.world.y > 112.0 && in.color.r > 0.55) {
            let up = clamp(normal.y * 0.5 + 0.5, 0.0, 1.0);
            let sun_side = clamp(dot(normal, sun) * 0.5 + 0.5, 0.0, 1.0);
            albedo = in.color * mix(0.58, 1.18, up) * mix(0.82, 1.10, sun_side);
            roughness = 1.0; ao = 1.0;
            emissive += u.sun_color * pow(max(dot(view_dir, -sun), 0.0), 4.0) * 0.10; // Silberrand
        }
    }
    // ---------- Licht ----------
    let diff = max(dot(normal, sun), 0.0);
    let wrap = clamp((dot(normal, sun) + 0.45) / 1.45, 0.0, 1.0); // weiches Streulicht
    let shadow = shadow_factor(in.world, normal);
    let hemi = mix(0.42, 1.0, normal.y * 0.5 + 0.5);
    let sky_amb = u.sky_color * (u.ambient * 1.12) * hemi;
    let ground_bounce = vec3<f32>(0.32, 0.36, 0.22) * u.ambient * (1.0 - hemi) * 0.8;
    let half_dir = normalize(sun + view_dir);
    let ndh = max(dot(normal, half_dir), 0.0);
    let ndv = max(dot(normal, view_dir), 0.001);
    let a = roughness * roughness;
    let d_ggx = (a * a) / (3.14159 * pow(ndh * ndh * (a * a - 1.0) + 1.0, 2.0) + 1e-5);
    let k = a * 0.5;
    let g_ggx = (diff / (diff * (1.0 - k) + k + 1e-5)) * (ndv / (ndv * (1.0 - k) + k + 1e-5));
    let f0 = mix(vec3<f32>(0.04), albedo, metalness);
    let fres = f0 + (1.0 - f0) * pow(1.0 - max(dot(half_dir, view_dir), 0.0), 5.0);
    let spec = d_ggx * g_ggx * fres / (4.0 * ndv + 1e-4);
    var lit = albedo * (1.0 - metalness * 0.85)
            * (sky_amb + ground_bounce) * ao
            + albedo * u.sun_color * mix(diff, wrap, 0.25) * shadow * 1.02
            + u.sun_color * spec * diff * shadow * select(1.0, 2.8, in.color.b > 1.2 && splat_sum < 0.01)
            + emissive;
    // ---------- Nebel: exponentiell + Hoehennebel + Sonnen-Scatter ----------
    let dist = length(in.world - u.cam_pos);
    let view_ray = (in.world - u.cam_pos) / max(dist, 0.001);
    var fog = 1.0 - exp(-dist * 0.00055 * u.fog_density
                        * (1.0 + smoothstep(60.0, -10.0, in.world.y) * 0.8));
    fog = max(fog, smoothstep(u.fog_near, u.fog_far, dist) * 0.92 * u.fog_density);
    fog = clamp(fog, 0.0, 1.0);
    let scatter = pow(max(dot(view_ray, sun), 0.0), 6.0);
    let fog_col = mix(u.fog_color, u.sun_color * 0.85 + u.fog_color * 0.35, scatter * 0.65);
    var col = mix(lit, fog_col, fog);
    // ---------- Post: ACES + Color Grading + Vignette ----------
    col *= u.exposure;
    let lum = dot(col, vec3<f32>(0.2126, 0.7152, 0.0722));
    col = mix(vec3<f32>(lum), col, 1.14);                       // Saettigung
    col += vec3<f32>(0.012, 0.004, -0.010) * (1.0 - lum);       // kuehle Schatten
    col += vec3<f32>(0.030, 0.012, -0.012) * smoothstep(0.55, 1.4, lum); // warme Lichter
    col = aces(col);
    let uv = frag.xy / u.resolution;
    let vig = smoothstep(1.28, 0.38, length(uv - vec2<f32>(0.5)));
    col *= mix(0.80, 1.0, vig);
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
    trees_oak: Option<(wgpu::Buffer, u32)>,
    trees_palm: Option<(wgpu::Buffer, u32)>,
    rocks: Option<(wgpu::Buffer, u32)>,
    horses: Option<(wgpu::Buffer, u32)>,
    grass: Option<(wgpu::Buffer, u32)>,
}
/// Mehrteiliges Modell: je Material ein Mesh (PBR-Textur sitzt korrekt).
struct ModelMesh { parts: Vec<(usize, GpuMesh)> }
impl ModelMesh {
    fn tris(&self) -> u64 { self.parts.iter().map(|(_, m)| (m.count / 3) as u64).sum() }
}
struct GlyphInfo { uv: [f32; 4], w: f32, h: f32, xoff: f32, yoff: f32, advance: f32 }

struct RenderParams {
    cam_pos: Vec3, yaw: f32, pitch: f32, time: f32, day_hours: f32,
    settings: Settings, centered_ui: bool, roll: f32,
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
    tree_mesh: ModelMesh,
    tree_lod_mesh: ModelMesh,
    oak_mesh: ModelMesh,
    palm_mesh: ModelMesh,
    rock_mesh: ModelMesh,
    horse_mesh: ModelMesh,
    npc_mesh: ModelMesh,
    enemy_meshes: [ModelMesh; 4],
    proj_mesh: ModelMesh,
    loot_mesh: ModelMesh,
    herb_mesh: ModelMesh,
    house_mesh: ModelMesh,
    editor_meshes: Vec<ModelMesh>,
    limb_mesh: ModelMesh,
    cloud_mesh: ModelMesh,
    sword_mesh: ModelMesh,
    shield_mesh: ModelMesh,
    grass_mesh: ModelMesh,
    sky_mesh: ModelMesh,
    particle_mesh: ModelMesh,
    terrain_bg: wgpu::BindGroup,
    dyn_bufs: Vec<wgpu::Buffer>, // npc, enemy, proj, loot, herb, ed_tree, ed_rock, ed_house
    dyn_caps: Vec<usize>,
    glyphs: HashMap<char, GlyphInfo>,
    hud_bg: wgpu::BindGroup,
    depth: Option<(wgpu::TextureView, u32, u32, bool)>,
    world: World,
}

fn make_texture(device: &wgpu::Device, queue: &wgpu::Queue, bytes: &[u8], srgb: bool) -> wgpu::TextureView {
    // Volle Mipmap-Kette (CPU-Boxfilter): scharf nah, kein Flimmern fern.
    let img = image::load_from_memory(bytes).expect("Textur dekodieren").to_rgba8();
    let (w, h) = img.dimensions();
    let mips = (32 - w.max(h).leading_zeros()).max(1);
    let tex = device.create_texture(&wgpu::TextureDescriptor {
        label: None, size: wgpu::Extent3d { width: w, height: h, depth_or_array_layers: 1 },
        mip_level_count: mips, sample_count: 1, dimension: wgpu::TextureDimension::D2,
        format: if srgb { wgpu::TextureFormat::Rgba8UnormSrgb } else { wgpu::TextureFormat::Rgba8Unorm },
        usage: wgpu::TextureUsages::TEXTURE_BINDING | wgpu::TextureUsages::COPY_DST, view_formats: &[],
    });
    let mut level = img;
    for mip in 0..mips {
        let (lw, lh) = level.dimensions();
        queue.write_texture(wgpu::ImageCopyTexture { texture: &tex, mip_level: mip, origin: wgpu::Origin3d::ZERO, aspect: wgpu::TextureAspect::All },
            &level, wgpu::ImageDataLayout { offset: 0, bytes_per_row: Some(4 * lw), rows_per_image: Some(lh) },
            wgpu::Extent3d { width: lw, height: lh, depth_or_array_layers: 1 });
        if lw > 1 || lh > 1 {
            level = image::imageops::resize(&level, (lw / 2).max(1), (lh / 2).max(1),
                image::imageops::FilterType::Triangle);
        }
    }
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
            mipmap_filter: wgpu::FilterMode::Linear, anisotropy_clamp: 16, ..Default::default()
        });
        let tex_entry = |binding: u32| wgpu::BindGroupLayoutEntry { binding,
            visibility: wgpu::ShaderStages::FRAGMENT,
            ty: wgpu::BindingType::Texture { sample_type: wgpu::TextureSampleType::Float { filterable: true },
                view_dimension: wgpu::TextureViewDimension::D2, multisampled: false }, count: None };
        let tex_layout = device.create_bind_group_layout(&wgpu::BindGroupLayoutDescriptor {
            label: None, entries: &[tex_entry(0),
                wgpu::BindGroupLayoutEntry { binding: 1, visibility: wgpu::ShaderStages::FRAGMENT,
                    ty: wgpu::BindingType::Sampler(wgpu::SamplerBindingType::Filtering), count: None },
                tex_entry(2), tex_entry(3)]});
        let tex_bgs: Vec<_> = TEX_SETS.iter().map(|(diff, nor, orm)| {
            let v_diff = make_texture(&device, &queue, diff, true);
            let v_nor = make_texture(&device, &queue, nor, false);
            let v_orm = make_texture(&device, &queue, orm, false);
            device.create_bind_group(&wgpu::BindGroupDescriptor { label: None, layout: &tex_layout, entries: &[
                wgpu::BindGroupEntry { binding: 0, resource: wgpu::BindingResource::TextureView(&v_diff) },
                wgpu::BindGroupEntry { binding: 1, resource: wgpu::BindingResource::Sampler(&sampler) },
                wgpu::BindGroupEntry { binding: 2, resource: wgpu::BindingResource::TextureView(&v_nor) },
                wgpu::BindGroupEntry { binding: 3, resource: wgpu::BindingResource::TextureView(&v_orm) },
            ]})
        }).collect();
        // Terrain-Splat-Texturen (Gruppe 3): Gras/Erde/Sand/Fels/Schnee/Kies + Normalen
        let terrain_layout = device.create_bind_group_layout(&wgpu::BindGroupLayoutDescriptor {
            label: None, entries: &[
                tex_entry(0), tex_entry(1), tex_entry(2), tex_entry(3), tex_entry(4), tex_entry(5),
                tex_entry(6), tex_entry(7), tex_entry(8), tex_entry(9),
                wgpu::BindGroupLayoutEntry { binding: 10, visibility: wgpu::ShaderStages::FRAGMENT,
                    ty: wgpu::BindingType::Sampler(wgpu::SamplerBindingType::Filtering), count: None }]});
        let terrain_views: Vec<wgpu::TextureView> = [MAT_GRASS, MAT_DIRT, MAT_SAND, MAT_STONE,
                MAT_SNOW, MAT_GRAVEL].iter()
            .map(|m| make_texture(&device, &queue, TEX_SETS[*m].0, true))
            .chain([MAT_GRASS, MAT_DIRT, MAT_SAND, MAT_STONE].iter()
                .map(|m| make_texture(&device, &queue, TEX_SETS[*m].1, false)))
            .collect();
        let terrain_bg = device.create_bind_group(&wgpu::BindGroupDescriptor { label: None,
            layout: &terrain_layout, entries: &[
                wgpu::BindGroupEntry { binding: 0, resource: wgpu::BindingResource::TextureView(&terrain_views[0]) },
                wgpu::BindGroupEntry { binding: 1, resource: wgpu::BindingResource::TextureView(&terrain_views[1]) },
                wgpu::BindGroupEntry { binding: 2, resource: wgpu::BindingResource::TextureView(&terrain_views[2]) },
                wgpu::BindGroupEntry { binding: 3, resource: wgpu::BindingResource::TextureView(&terrain_views[3]) },
                wgpu::BindGroupEntry { binding: 4, resource: wgpu::BindingResource::TextureView(&terrain_views[4]) },
                wgpu::BindGroupEntry { binding: 5, resource: wgpu::BindingResource::TextureView(&terrain_views[5]) },
                wgpu::BindGroupEntry { binding: 6, resource: wgpu::BindingResource::TextureView(&terrain_views[6]) },
                wgpu::BindGroupEntry { binding: 7, resource: wgpu::BindingResource::TextureView(&terrain_views[7]) },
                wgpu::BindGroupEntry { binding: 8, resource: wgpu::BindingResource::TextureView(&terrain_views[8]) },
                wgpu::BindGroupEntry { binding: 9, resource: wgpu::BindingResource::TextureView(&terrain_views[9]) },
                wgpu::BindGroupEntry { binding: 10, resource: wgpu::BindingResource::Sampler(&sampler) },
            ]});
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
            step_mode: wgpu::VertexStepMode::Vertex, attributes: &wgpu::vertex_attr_array![0=>Float32x3, 1=>Float32x3, 2=>Float32x2, 3=>Float32x3, 9=>Float32x4] };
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
            label: None, bind_group_layouts: &[&uniform_layout, &tex_layout, &shadow_layout, &terrain_layout], push_constant_ranges: &[] });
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
            chunks.push(GpuChunk { center: ch.center, meshes, trees: inst_buf(&ch.trees),
                trees_oak: inst_buf(&ch.trees_oak), trees_palm: inst_buf(&ch.trees_palm),
                rocks: inst_buf(&ch.rocks), horses: inst_buf(&ch.horses),
                grass: inst_buf(&ch.grass) });
        }
        let identity_inst = device.create_buffer_init(&wgpu::util::BufferInitDescriptor { label: None,
            contents: bytemuck::bytes_of(&Instance::identity()), usage: wgpu::BufferUsages::VERTEX });
        let mut dyn_caps: Vec<usize> = vec![256, 160, 160, 160, 160, 96, 192, 192, 512, 512, 256, 2400, 160, 8, 8]; dyn_caps.extend([1024; 18]); dyn_caps.extend([900, 4]);
        let dyn_bufs: Vec<wgpu::Buffer> = dyn_caps.iter().map(|cap| device.create_buffer(&wgpu::BufferDescriptor {
            label: None, size: (cap * std::mem::size_of::<Instance>()) as u64,
            usage: wgpu::BufferUsages::VERTEX | wgpu::BufferUsages::COPY_DST, mapped_at_creation: false })).collect();
        let upload_model = |parts: models::Parts| -> ModelMesh {
            ModelMesh { parts: parts.iter().filter(|(_, b)| !b.idx.is_empty())
                .map(|(m, b)| (*m, upload(b))).collect() }
        };
        let tree_mesh = upload_model(models::pine_geometry());
        let tree_lod_mesh = upload_model(models::pine_lod_geometry());
        let oak_mesh = upload_model(models::oak_geometry());
        let palm_mesh = upload_model(models::palm_geometry());
        let rock_mesh = upload_model(models::rock_geometry());
        let horse_mesh = upload_model(models::horse_geometry());
        let npc_mesh = upload_model(models::humanoid_geometry());
        let enemy_meshes = [upload_model(models::wolf_geometry()), upload_model(models::goblin_geometry()),
            upload_model(models::skeleton_geometry()), upload_model(models::bear_geometry())];
        let proj_mesh = upload_model(models::fireball_geometry());
        let loot_mesh = upload_model(models::chest_geometry());
        let herb_mesh = upload_model(models::herb_geometry());
        let house_mesh = upload_model(models::editor_house_geometry());
        let editor_meshes = vec![upload_model(models::pine_geometry()), upload_model(models::rock_geometry()),
            upload_model(models::editor_house_geometry()), upload_model(models::editor_wall_geometry()),
            upload_model(models::editor_tower_geometry()), upload_model(models::editor_gate_geometry()),
            upload_model(models::editor_lantern_geometry()), upload_model(models::editor_stall_geometry()),
            upload_model(models::editor_fence_geometry()), upload_model(models::editor_well_geometry()),
            upload_model(models::editor_statue_geometry()), upload_model(models::editor_shrine_geometry()),
            upload_model(models::editor_ship_geometry()), upload_model(models::horse_geometry()),
            upload_model(models::humanoid_geometry()), upload_model(models::editor_path_geometry()),
            upload_model(models::editor_collider_geometry())];
        let limb_mesh = upload_model(models::limb_geometry());
        let cloud_mesh = upload_model(models::cloud_geometry());
        let sword_mesh = upload_model(models::sword_geometry());
        let shield_mesh = upload_model(models::shield_geometry());
        let grass_mesh = { let mut b = Builder::default(); b.grass_tuft();
            ModelMesh { parts: vec![(MAT_LEAVES, upload(&b))] } };
        let sky_mesh = { let mut b = Builder::default(); b.sky_dome(1450.0);
            ModelMesh { parts: vec![(MAT_MARBLE, upload(&b))] } };
        let particle_mesh = { let mut b = Builder::default(); b.particle();
            ModelMesh { parts: vec![(MAT_MARBLE, upload(&b))] } };
        log_global(&format!("Welt gebaut: {} Haeuser, {} Baeume, {} NPCs, {} Gegner-Spawns, {} Chunks (Original-Map 3315 m inkl. Nord-/Ostlande)",
            world.house_count, world.tree_count, world.npcs.len(), world.enemy_spawns.len(), chunks.len()));
        Ok(Self { device, queue, adapter_info, pipeline, pipeline_msaa, water_pipeline, water_pipeline_msaa,
            shadow_pipeline, shadow_bg, shadow_view, format, msaa_color: None,
            hud_pipeline, hud_pipeline_msaa, uniform_buf, uniform_bg, tex_bgs,
            identity_inst, chunks, tree_mesh, tree_lod_mesh, oak_mesh, palm_mesh, rock_mesh, horse_mesh,
            npc_mesh, enemy_meshes, proj_mesh, loot_mesh, herb_mesh, house_mesh, editor_meshes, limb_mesh, cloud_mesh,
            sword_mesh, shield_mesh, grass_mesh, sky_mesh, particle_mesh, terrain_bg,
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
        // UI-Texturen im Atlas: Pergament (700,300), Holz (850,300), Stein (700,430), Leder (850,430), je 128x72
        for ty in 0..72 { for tx in 0..128 {
            let n = ((tx * 37 + ty * 91 + ((tx ^ ty) * 13)) % 53) as u8;
            atlas[(300+ty)*aw + 700+tx] = 225 + n/3; // Pergament
            let plank = if ty % 18 < 2 { 150 } else { 205 + ((tx*7+ty*3)%45) as u8 };
            atlas[(300+ty)*aw + 850+tx] = plank; // Holz
            let stone = if (tx + (ty/18)*32) % 64 < 3 || ty % 18 < 2 { 140 } else { 210 + n/3 };
            atlas[(430+ty)*aw + 700+tx] = stone; // Stein
            atlas[(430+ty)*aw + 850+tx] = 195 + ((tx*11+ty*17)%55) as u8; // Leder
        }}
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
            address_mode_u: wgpu::AddressMode::Repeat, address_mode_v: wgpu::AddressMode::Repeat,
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
        // Textur-Kacheln im Atlas (x,y in Pixeln, 128x72)
        let quad = |verts: &mut Vec<[f32;8]>, x0: f32, y0: f32, x1: f32, y1: f32, uv: [f32;4], col: [f32;4]| {
            let v = |x: f32, y: f32, u: f32, vv: f32| [px(x), py(y), u, vv, col[0], col[1], col[2], col[3]];
            verts.extend_from_slice(&[v(x0,y0,uv[0],uv[1]), v(x0,y1,uv[0],uv[3]), v(x1,y1,uv[2],uv[3]),
                                      v(x0,y0,uv[0],uv[1]), v(x1,y1,uv[2],uv[3]), v(x1,y0,uv[2],uv[1])]);
        };
        let solid = |verts: &mut Vec<[f32;8]>, x0:f32,y0:f32,x1:f32,y1:f32,col:[f32;4]| {
            quad(verts,x0,y0,x1,y1,[white[0],white[1],white[0],white[1]],col); };
        let text_w = |text: &str, scale: f32, glyphs: &HashMap<char, GlyphInfo>| -> f32 {
            text.chars().map(|ch| glyphs.get(&ch).map_or(18.0, |g| g.advance) * scale).sum() };
        let draw_text = |verts:&mut Vec<[f32;8]>, text:&str, mut x:f32, baseline:f32, scale:f32, col:[f32;4], glyphs:&HashMap<char,GlyphInfo>| {
            // Schatten + Text
            for pass in 0..2 {
                let mut xx=x; let off=if pass==0 {2.0} else {0.0}; let c=if pass==0 {[0.0,0.0,0.0,0.75]} else {col};
                for ch in text.chars() {
                    if let Some(g)=glyphs.get(&ch) {
                        if g.w>0.0 { let x0=xx+g.xoff*scale+off; let y1=baseline-g.yoff*scale+off; let y0=y1-g.h*scale;
                            quad(verts,x0,y0,x0+g.w*scale,y1,g.uv,c); }
                        xx+=g.advance*scale;
                    } else { xx+=18.0*scale; }
                }
            }
        };
        // Modernes Medieval-Glas: fast schwarzes Blaugrau, weicher Verlauf,
        // duenne Goldlinie, L-Ecken. Keine Kachel-Texturen in der UI.
        let panel = |verts:&mut Vec<[f32;8]>, x:f32,y:f32,pw:f32,ph:f32,scale:f32,_tex:&str,_tint:[f32;4]| {
            solid(verts,x+6.0,y+10.0,x+pw+6.0,y+ph+10.0,[0.0,0.0,0.0,0.38]); // weicher Schatten
            // Glas-Verlauf in 6 Baendern (oben heller = Licht von oben)
            for i in 0..16 {
                let t=i as f32/16.0; let y0=y+ph*t; let y1=y+ph*(t+1.0/16.0);
                solid(verts,x,y0,x+pw,y1,[0.050+0.028*(1.0-t),0.060+0.028*(1.0-t),0.095+0.036*(1.0-t),0.87]);
            }
            solid(verts,x,y,x+pw,y+2.0*scale,[1.0,0.90,0.62,0.20]); // Glas-Highlight oben
            let th=1.6*scale;
            solid(verts,x,y,x+pw,y+th,[0.83,0.63,0.28,0.95]);
            solid(verts,x,y+ph-th,x+pw,y+ph,[0.83,0.63,0.28,0.95]);
            solid(verts,x,y,x+th,y+ph,[0.83,0.63,0.28,0.95]);
            solid(verts,x+pw-th,y,x+pw,y+ph,[0.83,0.63,0.28,0.95]);
            // Goldene L-Ecken
            let cl=20.0*scale; let ct=3.2*scale;
            for (cx,cy,sx,sy) in [(x,y,1.0,1.0),(x+pw,y,-1.0,1.0),(x,y+ph,1.0,-1.0),(x+pw,y+ph,-1.0,-1.0)] {
                solid(verts,cx.min(cx+sx*cl),cy.min(cy+sy*ct),cx.max(cx+sx*cl),cy.max(cy+sy*ct),[1.0,0.80,0.38,1.0]);
                solid(verts,cx.min(cx+sx*ct),cy.min(cy+sy*cl),cx.max(cx+sx*ct),cy.max(cy+sy*cl),[1.0,0.80,0.38,1.0]);
            }
        };
        let scale = (height as f32 / 900.0).clamp(0.65, 1.25);
        let bars: Vec<(String,f32)> = lines.iter().filter_map(|l| { let mut it=l.split_whitespace();
            match (it.next(),it.next()) { (Some(k),Some(v)) if k.starts_with("BAR_") => Some((k.into(),v.parse().unwrap_or(0.0))), _=>None } }).collect();
        // ---------- EDITOR-UI: Topbar, Werkzeuge links, Inspektor rechts, Status unten ----------
        if lines.iter().any(|l| l.starts_with("EDITOR|")) {
            let get=|pre:&str| lines.iter().filter_map(|l| l.strip_prefix(pre)).map(|x|x.to_string()).collect::<Vec<_>>();
            let (top,left,right,bottom)=(get("T:"),get("L:"),get("R:"),get("B:"));
            let lh=27.0*scale;
            // Topbar Holz
            panel(&mut verts,10.0,8.0,w-20.0,52.0*scale,scale,"holz",[0.55,0.38,0.24,0.96]);
            if let Some(t)=top.first() { draw_text(&mut verts,t,28.0,42.0*scale,scale*1.05,[1.0,0.86,0.45,1.0],&self.glyphs); }
            if let Some(t)=top.get(1) { let tw=text_w(t,scale,&self.glyphs); draw_text(&mut verts,t,w-tw-28.0,42.0*scale,scale,[0.95,0.92,0.85,1.0],&self.glyphs); }
            // Links Werkzeuge/Bauplaene (Stein), Rechts Inspektor (Leder)
            let draw_side=|verts:&mut Vec<[f32;8]>, items:&[String], x:f32, pw:f32, tex:&str, tint:[f32;4]| {
                let ph=items.len() as f32*lh+24.0*scale; let y=70.0*scale;
                panel(verts,x,y,pw,ph,scale,tex,tint);
                for (i,line) in items.iter().enumerate() {
                    let y0=y+12.0*scale+i as f32*lh; let sel=line.starts_with("> ");
                    let head=line.starts_with("## ");
                    let txt=line.trim_start_matches("> ").trim_start_matches("## ");
                    if sel { solid(verts,x+10.0,y0,x+pw-10.0,y0+lh-3.0,[0.80,0.58,0.20,0.92]);
                        solid(verts,x+10.0,y0,x+pw-10.0,y0+(lh-3.0)*0.45,[0.94,0.72,0.30,0.92]);
                        solid(verts,x+10.0,y0,x+14.0,y0+lh-3.0,[1.0,0.92,0.62,1.0]); }
                    if head { solid(verts,x+14.0,y0+lh-5.0,x+pw-14.0,y0+lh-3.0,[0.88,0.66,0.26,0.8]); }
                    let col=if head {[1.0,0.84,0.42,1.0]} else if sel {[0.25,0.16,0.08,1.0]} else {[0.94,0.93,0.9,1.0]};
                    draw_text(verts,txt,x+18.0*scale,y0+lh-8.0*scale,scale*0.80,col,&self.glyphs);
                }
            };
            draw_side(&mut verts,&left,10.0,326.0*scale,"stein",[0.32,0.34,0.42,0.94]);
            draw_side(&mut verts,&right,w-336.0*scale-10.0,336.0*scale,"leder",[0.48,0.32,0.24,0.94]);
            // Bottom Status + Tasten-Hilfe
            let bh=bottom.len() as f32*lh+20.0*scale;
            panel(&mut verts,10.0,h-bh-8.0,w-20.0,bh,scale,"holz",[0.42,0.3,0.2,0.94]);
            for (i,line) in bottom.iter().enumerate() {
                draw_text(&mut verts,line,28.0,h-bh+22.0*scale+i as f32*lh,scale*0.92,[0.97,0.94,0.86,1.0],&self.glyphs);
            }
            // Fadenkreuz / Ghost-Mitte
            let (cx,cy)=(w/2.0,h/2.0);
            for (x0,y0,x1,y1) in [(cx-16.0,cy-1.0,cx-5.0,cy+1.0),(cx+5.0,cy-1.0,cx+16.0,cy+1.0),
                                  (cx-1.0,cy-16.0,cx+1.0,cy-5.0),(cx-1.0,cy+5.0,cx+1.0,cy+16.0)] {
                solid(&mut verts,x0,y0,x1,y1,[1.0,0.85,0.42,0.95]);
            }
            solid(&mut verts,cx-1.6,cy-1.6,cx+1.6,cy+1.6,[1.0,0.92,0.62,1.0]);
            return verts;
        }
        let text_lines: Vec<&String> = lines.iter().filter(|l| !l.starts_with("BAR_")).collect();
        let line_h = 34.0 * scale;
        let max_text = text_lines.iter().map(|l| text_w(l.trim_start_matches("## "), scale, &self.glyphs)).fold(0.0f32, f32::max);
        let panel_w = if centered { (max_text + 84.0*scale).clamp(600.0*scale, w-32.0) }
                      else { (max_text + 44.0*scale).clamp(400.0*scale, w-24.0) };
        let panel_h = text_lines.len() as f32 * line_h + 34.0*scale;
        let (panel_x,panel_y)=if centered { ((w-panel_w)/2.0,(h-panel_h)/2.0) } else { (12.0,12.0) };
        if centered {
            // Welt bleibt sichtbar (Kamera kreist), nur sanfte Abdunklung + Titel
            for i in 0..28 {
                let t=i as f32/28.0;
                solid(&mut verts,0.0,h*t,w,h*(t+1.0/28.0),
                      [0.015,0.02,0.04,0.26+0.36*(t-0.5).abs()*2.0]);
            }
            draw_text(&mut verts,"A U R A L I S",w/2.0-text_w("A U R A L I S",scale*1.7,&self.glyphs)/2.0,72.0*scale,scale*1.7,[1.0,0.85,0.44,1.0],&self.glyphs);
            // Goldlinie mit Diamant unter dem Titel
            let lw=190.0*scale;
            solid(&mut verts,w/2.0-lw,86.0*scale,w/2.0-12.0*scale,87.5*scale,[0.83,0.63,0.28,0.9]);
            solid(&mut verts,w/2.0+12.0*scale,86.0*scale,w/2.0+lw,87.5*scale,[0.83,0.63,0.28,0.9]);
            let d=6.0*scale;
            solid(&mut verts,w/2.0-d/2.0,86.75*scale-d/2.0,w/2.0+d/2.0,86.75*scale+d/2.0,[1.0,0.82,0.40,1.0]);
            panel(&mut verts,panel_x,panel_y,panel_w,panel_h,scale,"stein",[0.30,0.32,0.40,0.96]);
        } else {
            panel(&mut verts,panel_x,panel_y,panel_w,panel_h,scale,"leder",[0.34,0.25,0.2,0.82]);
        }
        for (li,line) in text_lines.iter().enumerate() {
            let selected=line.starts_with("> ");
            let head=line.starts_with("## ");
            let txt=line.trim_start_matches("## ");
            let y_top=panel_y+16.0*scale+li as f32*line_h;
            if selected {
                solid(&mut verts,panel_x+18.0*scale,y_top,panel_x+panel_w-18.0*scale,y_top+line_h-4.0,[0.80,0.58,0.20,0.94]);
                solid(&mut verts,panel_x+18.0*scale,y_top,panel_x+panel_w-18.0*scale,y_top+(line_h-4.0)*0.45,[0.95,0.73,0.31,0.94]);
                solid(&mut verts,panel_x+18.0*scale,y_top,panel_x+22.0*scale,y_top+line_h-4.0,[1.0,0.92,0.62,1.0]);
            }
            if head { solid(&mut verts,panel_x+30.0*scale,y_top+line_h-5.0,panel_x+panel_w-30.0*scale,y_top+line_h-3.0,[0.88,0.66,0.26,0.75]); }
            let is_title=li==0 && centered;
            let tscale=if is_title {scale*1.35} else {scale};
            let tw=text_w(txt,tscale,&self.glyphs);
            let x=if centered {panel_x+(panel_w-tw)/2.0} else {panel_x+22.0*scale};
            let col=if is_title||head {[1.0,0.84,0.42,1.0]}
                else if selected {[0.25,0.16,0.08,1.0]}
                else if line.contains("TREFFER")||line.contains("GEFALLEN") {[1.0,0.48,0.42,1.0]}
                else {[0.96,0.94,0.89,1.0]};
            draw_text(&mut verts,txt,x,y_top+line_h-9.0*scale,tscale,col,&self.glyphs);
        }
        if !bars.is_empty() && !centered {
            let bw=372.0*scale; let bh=17.0*scale; let gap=9.0*scale;
            let total=bars.len() as f32*(bh+gap)+16.0*scale;
            let mut by=h-18.0-total;
            panel(&mut verts,14.0,by,bw+64.0*scale,total,scale*0.6,"holz",[0.3,0.22,0.16,0.9]);
            by+=9.0*scale;
            for (kind,frac) in &bars {
                let (label,col)=match kind.as_str() {
                    "BAR_HP"=>("HP",[0.82,0.22,0.20,0.97]),
                    "BAR_MANA"=>("MP",[0.24,0.46,0.96,0.97]),
                    _=>("XP",[0.90,0.70,0.24,0.97])};
                draw_text(&mut verts,label,26.0,by+bh-3.0*scale,scale*0.82,[1.0,0.86,0.50,1.0],&self.glyphs);
                let bx=26.0+38.0*scale;
                solid(&mut verts,bx,by,bx+bw,by+bh,[0.02,0.025,0.045,0.92]);
                let fw=bw*frac.clamp(0.0,1.0);
                solid(&mut verts,bx,by,bx+fw,by+bh,col);
                solid(&mut verts,bx,by,bx+fw,by+bh*0.42,[1.0,1.0,1.0,0.20]); // Glanz
                for seg_i in 1..10 { // Segment-Trenner
                    let sx=bx+bw*seg_i as f32/10.0;
                    solid(&mut verts,sx,by,sx+1.6*scale,by+bh,[0.02,0.02,0.04,0.55]);
                }
                solid(&mut verts,bx,by,bx+bw,by+1.4*scale,[0.83,0.63,0.28,0.75]);
                by+=bh+gap;
            }
        }
        if !centered {
            let (cx,cy)=(w/2.0,h/2.0);
            for (x0,y0,x1,y1) in [(cx-13.0,cy-0.9,cx-4.5,cy+0.9),(cx+4.5,cy-0.9,cx+13.0,cy+0.9),
                                  (cx-0.9,cy-13.0,cx+0.9,cy-4.5),(cx-0.9,cy+4.5,cx+0.9,cy+13.0)] {
                solid(&mut verts,x0,y0,x1,y1,[1.0,1.0,1.0,0.88]);
            }
            solid(&mut verts,cx-1.5,cy-1.5,cx+1.5,cy+1.5,[1.0,0.82,0.40,1.0]);
        }
        verts
    }

    /// Rendert ein Frame inkl. Schattenpass, MSAA-Resolve, Wasserpass, HUD.
    fn render(&mut self, view: &wgpu::TextureView, width: u32, height: u32,
              hud_lines: &[String], dyn_inst: &DynInstances, rp: &RenderParams) -> (u32, u64, usize) {
        let aspect = width as f32 / height.max(1) as f32;
        let dir = Vec3::new(rp.yaw.sin() * rp.pitch.cos(), rp.pitch.sin(), -rp.yaw.cos() * rp.pitch.cos());
        let proj = Mat4::perspective_rh(rp.settings.fov.to_radians(), aspect, 0.1, 1900.0);
        let view_m = Mat4::from_rotation_z(rp.roll) * Mat4::look_at_rh(rp.cam_pos, rp.cam_pos + dir, Vec3::Y);
        let (sun_dir, sun_color, sky, fog_color, ambient, shadow_strength) = day_light(rp.day_hours);
        let shadow_on = rp.settings.shadows;
        // Licht-Kamera: Ortho-Box um den Spieler, auf Texel gerastert gegen Flimmern
        let snap = Vec3::new((rp.cam_pos.x / 2.0).round() * 2.0, rp.cam_pos.y,
                             (rp.cam_pos.z / 2.0).round() * 2.0);
        let light_eye = snap + sun_dir * 220.0;
        let light_view = Mat4::look_at_rh(light_eye, snap, Vec3::Y);
        let light_proj = Mat4::orthographic_rh(-150.0, 150.0, -150.0, 150.0, 20.0, 460.0);
        let uniforms = Uniforms {
            view_proj: (proj * view_m).to_cols_array_2d(),
            light_view_proj: (light_proj * light_view).to_cols_array_2d(),
            cam_pos: rp.cam_pos.into(), time: rp.time,
            sun_dir: sun_dir.into(), fog_far: rp.settings.view_distance + 430.0,
            fog_color, fog_near: rp.settings.view_distance * 0.72,
            sun_color, ambient, sky_color: sky,
            shadow_strength: if shadow_on { shadow_strength } else { 0.0 },
            resolution: [width as f32, height as f32], exposure: 1.04,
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
        let sets: Vec<(&ModelMesh, &Vec<Instance>, usize)> = vec![
            (&self.npc_mesh, &dyn_inst.npc, 0),
            (&self.enemy_meshes[0], &dyn_inst.enemies[0], 1),
            (&self.enemy_meshes[1], &dyn_inst.enemies[1], 2),
            (&self.enemy_meshes[2], &dyn_inst.enemies[2], 3),
            (&self.enemy_meshes[3], &dyn_inst.enemies[3], 4),
            (&self.proj_mesh, &dyn_inst.proj, 5),
            (&self.loot_mesh, &dyn_inst.loot, 6),
            (&self.herb_mesh, &dyn_inst.herb, 7),
            (&self.tree_mesh, &dyn_inst.editor_tree, 8),
            (&self.rock_mesh, &dyn_inst.editor_rock, 9),
            (&self.house_mesh, &dyn_inst.editor_house, 10),
            (&self.limb_mesh, &dyn_inst.limbs, 11),
            (&self.cloud_mesh, &dyn_inst.clouds, 12),
            (&self.sword_mesh, &dyn_inst.sword, 13),
            (&self.shield_mesh, &dyn_inst.shield, 14),
        ];
        let mut sets = sets;
        for (kind, inst) in dyn_inst.editor_by_kind.iter().enumerate() {
            sets.push((&self.editor_meshes[kind], inst, 15 + kind));
        }
        sets.push((&self.editor_meshes[16], &dyn_inst.editor_highlight, 32));
        sets.push((&self.particle_mesh, &dyn_inst.particles, 33));
        sets.push((&self.sky_mesh, &dyn_inst.sky, 34));
        for (_, inst, bi) in &sets {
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
                let dist_c = Vec3::new(ch.center.x - rp.cam_pos.x, 0.0, ch.center.z - rp.cam_pos.z).length();
                let pine: &ModelMesh = if dist_c > 160.0 { &self.tree_lod_mesh } else { &self.tree_mesh };
                let oak: &ModelMesh = if dist_c > 160.0 { &self.tree_lod_mesh } else { &self.oak_mesh };
                for (model, buf_opt) in [(pine, &ch.trees), (oak, &ch.trees_oak),
                                         (&self.palm_mesh, &ch.trees_palm), (&self.rock_mesh, &ch.rocks),
                                         (&self.horse_mesh, &ch.horses)] {
                    if let Some((buf, n)) = buf_opt {
                        for (_, mesh) in &model.parts {
                            pass.set_vertex_buffer(0, mesh.vbuf.slice(..));
                            pass.set_vertex_buffer(1, buf.slice(..));
                            pass.set_index_buffer(mesh.ibuf.slice(..), wgpu::IndexFormat::Uint32);
                            pass.draw_indexed(0..mesh.count, 0, 0..*n);
                            draws += 1;
                        }
                    }
                }
            }
            for (model, inst, bi) in sets.iter().filter(|(_,_,bi)| *bi < 12 || (15..=32).contains(bi)) {
                if inst.is_empty() { continue; }
                let n = inst.len().min(self.dyn_caps[*bi]) as u32;
                for (_, mesh) in &model.parts {
                    pass.set_vertex_buffer(0, mesh.vbuf.slice(..));
                    pass.set_vertex_buffer(1, self.dyn_bufs[*bi].slice(..));
                    pass.set_index_buffer(mesh.ibuf.slice(..), wgpu::IndexFormat::Uint32);
                    pass.draw_indexed(0..mesh.count, 0, 0..n);
                    draws += 1;
                }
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
            pass.set_bind_group(3, &self.terrain_bg, &[]);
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
                        let dist_c = Vec3::new(ch.center.x - rp.cam_pos.x, 0.0, ch.center.z - rp.cam_pos.z).length();
                        let pine: &ModelMesh = if dist_c > 260.0 { &self.tree_lod_mesh } else { &self.tree_mesh };
                        let oak: &ModelMesh = if dist_c > 260.0 { &self.tree_lod_mesh } else { &self.oak_mesh };
                        for (model, buf_opt) in [(pine, &ch.trees), (oak, &ch.trees_oak),
                                                 (&self.palm_mesh, &ch.trees_palm), (&self.rock_mesh, &ch.rocks),
                                                 (&self.horse_mesh, &ch.horses)] {
                            if let Some((buf, n)) = buf_opt {
                                for (mat, mesh) in &model.parts {
                                    pass.set_bind_group(1, &self.tex_bgs[*mat], &[]);
                                    pass.set_vertex_buffer(0, mesh.vbuf.slice(..));
                                    pass.set_vertex_buffer(1, buf.slice(..));
                                    pass.set_index_buffer(mesh.ibuf.slice(..), wgpu::IndexFormat::Uint32);
                                    pass.draw_indexed(0..mesh.count, 0, 0..*n);
                                    draws += 1;
                                }
                                tris += model.tris() * *n as u64;
                            }
                        }
                        // Grasbueschel: dicht nur im Nahbereich (bis ~210 m), dann traegt die Textur
                        if dist_c < 165.0 {
                            if let Some((buf, n)) = &ch.grass {
                                for (mat, mesh) in &self.grass_mesh.parts {
                                    pass.set_bind_group(1, &self.tex_bgs[*mat], &[]);
                                    pass.set_vertex_buffer(0, mesh.vbuf.slice(..));
                                    pass.set_vertex_buffer(1, buf.slice(..));
                                    pass.set_index_buffer(mesh.ibuf.slice(..), wgpu::IndexFormat::Uint32);
                                    pass.draw_indexed(0..mesh.count, 0, 0..*n);
                                    draws += 1;
                                }
                                tris += self.grass_mesh.tris() * *n as u64;
                            }
                        }
                    }
                }
                if !water_pass {
                    for (model, inst, bi) in &sets {
                        if inst.is_empty() { continue; }
                        let n = inst.len().min(self.dyn_caps[*bi]);
                        for (mat, mesh) in &model.parts {
                            pass.set_bind_group(1, &self.tex_bgs[*mat], &[]);
                            pass.set_vertex_buffer(0, mesh.vbuf.slice(..));
                            pass.set_vertex_buffer(1, self.dyn_bufs[*bi].slice(..));
                            pass.set_index_buffer(mesh.ibuf.slice(..), wgpu::IndexFormat::Uint32);
                            pass.draw_indexed(0..mesh.count, 0, 0..n as u32);
                            draws += 1;
                        }
                        tris += model.tris() * n as u64;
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
enum Mode { Menu, Character, Settings, Graphics, Pause, Playing, Help, About, Esc, Panel }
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
enum SoundKind { Click, Swing, Hit, Fire, Heal, Hurt, Level, Loot, Bird, Quest, Wind, Step, Splash }
const DISPLAY_VERSION: &str = "0.8.0";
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
    let mut sky = lerp3([0.015,0.03,0.09], [0.30,0.54,0.86], day);
    sky = lerp3(sky, [0.92,0.45,0.28], dusk * 0.65);
    let fog = lerp3([0.03,0.05,0.11], [0.50,0.64,0.82], day);
    let dir = if sun.y > -0.05 { sun } else { Vec3::new(-sun.x, 0.55, -0.3).normalize() }; // Mondlicht nachts
    (dir, sun_color, sky, fog, 0.13 + day * 0.27, 0.35 + day * 0.60)
}
fn clock_text(hours: f32) -> String {
    let h = hours.rem_euclid(24.0); let hh = h.floor() as u32; let mm = ((h - hh as f32) * 60.0) as u32;
    format!("{hh:02}:{mm:02}")
}

// ---- Menue-Daten 1:1 aus quellcode (App.tsx / state.ts) ----
const SERVERS: &[(&str,&str,&str,u32)] = &[
    ("Grauwacht","PvE","Heimatserver der ersten Siedler - empfohlen fuer neue Helden.",58),
    ("Salzhafen","PvE","Handel, Schiffe und Gilden am Meer. Markt-orientierte Community.",44),
    ("Sturmwacht","PvP","Offenes PvP und Gebietskriege um die Festung. Nur fuer Hartgesottene.",76),
    ("Frostmark","PvE","Ruhiger Server fuer Erkunder, Sammler und Handwerker.",31),
    ("Leerenklinge","RP","Rollenspiel-Server: Geschichten, Tavernen und Fraktionsintrigen.",92),
];
const KEYBIND_LABELS: &[&str] = &["Interagieren / Sammeln / Angeln","Schwerer Angriff","Blocken",
    "Reittier auf-/absteigen","Heiltrank","Manatrank","Waffenwechsel","Ausweichen (zusaetzlich zu Leertaste)"];
const ESC_GROUPS: &[(&str, &[(&str,&str,&str)])] = &[
    ("Mein Held", &[("Uebersicht","Pause - alle Bereiche auf einen Blick","Esc"),
        ("Charakter","Figur, Ausruestung, Werte & Attribute","C"),
        ("Inventar","Taschen, Ausruestung, Gewicht & Verkaufen","I"),
        ("Faehigkeiten","Waffen, Skilltrees & aktive Faehigkeiten","P"),
        ("Quests","Questlog - nur Uebersicht, Abgabe beim NPC","J"),
        ("Karte","Live-Weltkarte mit Filtern & Schnellreise","M")]),
    ("Berufe & Dienste", &[("Berufe","Rezepte ansehen - Craften nur an Stationen bei den Meistern","B"),
        ("Markt & Lager","Preise ansehen - Markt & Lager nur bei Bero/Greta (Lagerhaus)",""),
        ("Haus & Wohnen","Eigenes Haus, Moebel & Lagertruhe - Kauf bei Maklerin Freya",""),
        ("Reittiere","Ansehen - Kauf & Rennen nur im Stall (Frieda)","U"),
        ("Begleiter","Ansehen - Begleiter bei Jaeger Wulfhart im Jaegerhaus","K")]),
    ("Welt & Leute", &[("Angeln","Angelstellen, Level & Schwimmen","Y"),
        ("Online","Gruppenfinder, Freunde & Gilden","O"),
        ("Fraktion & PvP","Fraktionen, Gilden, Krieg & Duelle",""),
        ("Expeditionen","Dungeons, Raid & Weltbosse","L"),
        ("Endgame","Erfolge, Titel & legendaere Waffen","N")]),
    ("System", &[("Einstellungen","Grafik - Audio - Steuerung - Spiel",""),
        ("Hilfe","Steuerung, Tipps & Roadmap",""),
        ("Admin-Modus","Nur mit eigenem Admin-Code","")]),
];
fn esc_flat() -> Vec<(&'static str,&'static str,&'static str,&'static str)> {
    ESC_GROUPS.iter().flat_map(|(g,items)| items.iter().map(move |(l,d,k)| (*g,*l,*d,*k))).collect()
}
const CHANGELOG: &[(&str,&str)] = &[
    ("Rust v0.8.0 - Neue Grafik: kein Kachelboden mehr",
     "Nahtloses Terrain (Splat-Biome, weiche Wege), dichtes Gras, ACES-Licht, Himmel/Wolken/Wasser/Nebel, Partikel, Glas-UI."),
    ("Rust v0.7.0 - Welt-Editor + Medieval-Menue","F4 Editor: Panels, 17 Bauplaene, Terrain, Wege, Kollision, Undo."),
    ("Stufe 57 / v5.7 - Grosse Stadt, viele Quests, Feinde raus",
     "Kronenstadt Auralia, 31 neue Quests, Feinde raus aus Staedten."),
    ("Stufe 56 / v5.6 - Graue Flaechen weg","Schneeberge als Horizont-Ring, Wolken ueber der ganzen Welt."),
    ("Stufe 55 / v5.5 - Ostlande","Smaragdlande, Smaragdwacht, Smaragdsee, Weltboss Sylvaris."),
    ("Stufe 54 / v5.4 - Nordlande","Koenigssteppe, Feste Koenigsblick, Spiegelsee, Weltboss Varghul."),
    ("Stufe 53 / v5.3 - Gebiete groesser, Radius-Laden","Staedte offen, Gebiets-Tore, Radius-Laden 120-480 m."),
    ("Stufe 51 / v5.1 - Neutrale Tiefenstadt","480x480 m, Tiefenbahn ab Grauwacht, 20er-Raid Das Tiefenherz."),
    ("v4.7.2 - Hauptmenue & Login neu","Account -> Charakter -> Server, Hilfe/Einstellungen/Ueber uns, Steuerung mit Tastatur-Grafik."),
    ("v4.7.1 - Menueoberflaeche Medieval","ESC-Menue Kategorien-Spalte links, dunkler Medieval-Look, Messing-Rahmen."),
];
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
struct EditorObj { kind: u8, pos: Vec3, yaw: f32, scale: f32, collider: bool }
const EDITOR_KINDS: &[&str] = &["Baum","Fels","Haus","Mauer","Turm","Tor","Laterne","Marktstand","Zaun","Brunnen","Statue","Schrein","Schiff","Pferd","NPC","Wegstueck","Kollision"];
const EDITOR_TOOLS: &[&str] = &["Auswahl","Bauen","Terrain","Weg","Kollision","Loeschen"];
fn editor_radius(kind:u8,scale:f32)->f32 { [1.2,2.0,4.2,4.4,3.0,4.4,0.7,2.6,4.2,2.2,1.4,3.2,7.0,1.6,0.8,3.0,1.8][kind.min(16) as usize]*scale }
struct Game {
    pos: Vec3, vel_y: f32, yaw: f32, pitch: f32, time: f32, rng: Rng,
    npcs: Vec<Npc>, enemies: Vec<Enemy>, projectiles: Vec<Projectile>, loots: Vec<Loot>,
    herbs: Vec<(Vec3, bool)>, editor_objs: Vec<EditorObj>, editor_kind: u8, editor_tool: u8, editor_selected: Option<usize>, editor_undo: Vec<String>, editor_redo: Vec<String>, editor_paths: Vec<Vec<Vec3>>, editor_path_current: Vec<Vec3>, editor_terrain: Vec<(Vec3,f32)>, editor_brush: f32, editor_snap: bool, editor_show_colliders: bool, editor_dirty: bool,
    hp: f32, max_hp: f32, mana: f32, max_mana: f32, level: u32, xp: u32, gold: i64, potions: u32,
    atk_cd: f32, swing: f32, hurt_flash: f32, dead_timer: f32,
    quest_stage: u8, kills: u32, herbs_collected: u32, talked: bool,
    message: String, message_timer: f32, dialog: Option<String>,
    show_inventory: bool, show_map: bool, show_help: bool, editor: bool, fly: bool,
    kills_total: u32,
    settings: Settings, day_hours: f32, third_person: bool,
    char_name: usize, char_class: usize, char_color: usize,
    menu_index: usize, settings_index: usize, graphics_index: usize, character_index: usize,
    // Hauptmenue 1:1 (App.tsx MenuScreen): Account -> Charakter -> Server
    menu_step: u8, logged_in: bool, account_name: String, auth_register: bool, remember: bool,
    char_slot: usize, server_index: usize, settings_tab: u8, keybinds: [char; 8], capture_key: bool,
    esc_index: usize, panel_index: usize, scroll: usize, menu_notice: String, delete_confirm: bool,
    sound_queue: Vec<SoundKind>, ambient_timer: f32, move_phase: f32, moving: bool, step_timer: f32,
    hide_weapons: bool,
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
        Self { pos: Vec3::new(0.0, terrain_height(0.0, 122.4) + 1.7, 122.4), vel_y: 0.0, yaw: 0.0, pitch: -0.04,
            time: 0.0, rng, npcs, enemies, projectiles: Vec::new(), loots: Vec::new(),
            herbs: world.herbs.iter().map(|p| (*p, true)).collect(),
            editor_objs: Vec::new(), editor_kind: 2, editor_tool: 1, editor_selected: None, editor_undo: Vec::new(), editor_redo: Vec::new(), editor_paths: Vec::new(), editor_path_current: Vec::new(), editor_terrain: Vec::new(), editor_brush: 8.0, editor_snap: true, editor_show_colliders: true, editor_dirty: false,
            hp: 140.0, max_hp: 140.0, mana: 80.0, max_mana: 80.0, level: 1, xp: 0, gold: 25, potions: 3,
            atk_cd: 0.0, swing: 0.0, hurt_flash: 0.0, dead_timer: 0.0,
            quest_stage: 0, kills: 0, herbs_collected: 0, talked: false,
            message: "Willkommen in Auralis! Sprich mit Hauptmannin Mara (E).".into(), message_timer: 8.0,
            dialog: None, show_inventory: false, show_map: false, show_help: false, editor: false, fly: false,
            kills_total: 0, settings: Settings::default(), day_hours: 10.5, third_person: false,
            char_name: 0, char_class: 0, char_color: 0,
            menu_index: 0, settings_index: 0, graphics_index: 0, character_index: 0,
            menu_step: 0, logged_in: false, account_name: "Ronny".into(), auth_register: false, remember: true,
            char_slot: 0, server_index: 0, settings_tab: 0,
            keybinds: ['e','r','f','t','h','g','x','q'], capture_key: false,
            esc_index: 0, panel_index: 0, scroll: 0, menu_notice: String::new(), delete_confirm: false,
            sound_queue: Vec::new(), ambient_timer: 4.0, move_phase: 0.0, moving: false, step_timer: 0.2,
            hide_weapons: false }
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
            0 => "Quest: Sprich mit Hauptmannin Mara in Grauwacht (E)".into(),
            1 => format!("Quest: Besiege Woelfe in der Wildnis ({}/5)", self.kills.min(5)),
            2 => format!("Quest: Sammle Heilkräuter ({}/5) - gruene Pflanzen mit Bluete", self.herbs_collected.min(5)),
            3 => "Quest: Kehre zu Hauptmannin Mara zurueck (E)".into(),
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
        if name == "Hauptmannin Mara" {
            match self.quest_stage {
                0 => { self.quest_stage = 1; self.talked = true;
                    self.dialog = Some("Mara: Woelfe bedrohen unsere Wege! Besiege 5 Woelfe ausserhalb der Stadt. Schwert: Linksklick, Feuerball: 1.".into()); }
                3 => { self.quest_stage = 4; self.gold += 150; self.potions += 2; self.gain_xp(120);
                    self.dialog = Some("Mara: Auralis dankt dir! +150 Gold, +2 Heiltraenke, +120 XP.".into()); }
                _ => self.dialog = Some(format!("Mara: {}", self.quest_text())),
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
            if (6.0..20.0).contains(&self.day_hours) {
                if self.rng.f32() < 0.72 { self.sound(SoundKind::Bird); }
                else { self.sound(SoundKind::Wind); }
            } else { self.sound(SoundKind::Wind); }
        }
        // Schritte im Laufrhythmus (im Wasser platscht es)
        if self.moving && !self.editor {
            self.step_timer -= dt;
            if self.step_timer <= 0.0 {
                self.step_timer = 0.38;
                if terrain_height(self.pos.x, self.pos.z) < WATER_Y { self.sound(SoundKind::Splash); }
                else { self.sound(SoundKind::Step); }
            }
        } else { self.step_timer = 0.12; }
        self.atk_cd = (self.atk_cd - dt).max(0.0);
        self.swing = (self.swing - dt).max(0.0);
        self.hurt_flash = (self.hurt_flash - dt).max(0.0);
        self.message_timer = (self.message_timer - dt).max(0.0);
        self.mana = (self.mana + dt * 2.4).min(self.max_mana);
        if self.dead_timer > 0.0 {
            self.dead_timer -= dt;
            if self.dead_timer <= 0.0 {
                self.hp = self.max_hp; self.mana = self.max_mana;
                self.pos = Vec3::new(0.0, terrain_height(0.0, 122.4) + 1.7, 122.4);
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
                * Mat4::from_scale(Vec3::new(1.0, len / 0.55, 1.0));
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
            d.enemies[e.art as usize].push(Instance::new(Mat4::from_translation(e.pos + Vec3::new(0.0, bob, 0.0))
                * Mat4::from_rotation_y(yaw) * Mat4::from_rotation_x(attack_lunge)
                * Mat4::from_scale(Vec3::splat(e.scale())), e.color()));
            let sw = if chasing { phase.sin() * 0.8 } else { 0.0 };
            if e.art == 1 || e.art == 2 {
                // Goblin/Skelett: Arme + Beine wie Humanoide
                let base = e.pos + Vec3::new(0.0, bob, 0.0);
                let sc = e.scale();
                limb(&mut d, base, yaw, Vec3::new(-0.46 * sc, 1.02 * sc, 0.0), sw, 0.68 * sc, e.color());
                limb(&mut d, base, yaw, Vec3::new(0.46 * sc, 1.02 * sc, 0.0), -sw - attack_lunge * 3.0, 0.68 * sc, e.color());
                limb(&mut d, base, yaw, Vec3::new(-0.18 * sc, 0.55 * sc, 0.0), -sw, 0.55 * sc, e.color());
                limb(&mut d, base, yaw, Vec3::new(0.18 * sc, 0.55 * sc, 0.0), sw, 0.55 * sc, e.color());
            } else {
                for (lx, lz, ph) in [(-0.22,0.45,0.0),(0.22,0.45,3.14),(-0.22,-0.45,3.14),(0.22,-0.45,0.0)] {
                    limb(&mut d, e.pos + Vec3::new(0.0, bob, 0.0), yaw,
                        Vec3::new(lx * e.scale(), 0.52 * e.scale(), lz * e.scale()),
                        (phase + ph).sin() * if chasing { 0.8 } else { 0.0 },
                        0.52 * e.scale(), e.color());
                }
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
        for (i,o) in self.editor_objs.iter().enumerate() {
            let sel=self.editor && self.editor_selected==Some(i);
            let pulse=if sel {1.0+(self.time*5.0).sin()*0.05} else {1.0};
            let col=if sel {[1.35,1.15,0.55]} else {[1.0,1.0,1.0]};
            let inst = Instance::new(Mat4::from_translation(o.pos) * Mat4::from_rotation_y(o.yaw)
                * Mat4::from_scale(Vec3::splat(o.scale*pulse)), col);
            d.editor_by_kind[o.kind.min(16) as usize].push(inst);
            match o.kind { 0 => d.editor_tree.push(inst), 1 => d.editor_rock.push(inst), 2 => d.editor_house.push(inst), _=>{} };
            if self.editor && self.editor_show_colliders && (o.collider || o.kind==16) {
                let r=editor_radius(o.kind,o.scale);
                d.editor_highlight.push(Instance::new(Mat4::from_translation(o.pos+Vec3::new(0.0,0.15,0.0))
                    * Mat4::from_rotation_y(o.yaw) * Mat4::from_scale(Vec3::new(r/1.5,0.12,r/1.5)), [1.25,0.32,0.28]));
            }
            if sel {
                let r=editor_radius(o.kind,o.scale)+0.7;
                d.editor_highlight.push(Instance::new(Mat4::from_translation(o.pos+Vec3::new(0.0,0.08,0.0))
                    * Mat4::from_scale(Vec3::new(r/1.5,0.08,r/1.5)), [1.45,1.05,0.3]));
            }
        }
        // Wege: Wegstuecke entlang Polylinien + aktueller Weg
        for path in self.editor_paths.iter().chain(std::iter::once(&self.editor_path_current)) {
            for seg in path.windows(2) {
                let (a,b)=(seg[0],seg[1]); let len=(b-a).length(); let n=(len/4.5).ceil().max(1.0) as usize;
                let yaw=(b.x-a.x).atan2(-(b.z-a.z));
                for i in 0..n { let q=a+(b-a)*((i as f32+0.5)/n as f32);
                    d.editor_by_kind[15].push(Instance::new(Mat4::from_translation(Vec3::new(q.x,terrain_height(q.x,q.z)+0.08,q.z))
                        * Mat4::from_rotation_y(yaw), [1.05,1.0,0.92])); }
            }
            for q in path { d.editor_highlight.push(Instance::new(Mat4::from_translation(*q+Vec3::new(0.0,0.4,0.0))
                * Mat4::from_scale(Vec3::splat(0.35)), [0.4,1.2,1.3])); }
        }
        // Terrain-Pinsel: sichtbare Erd-/Felsplatten (Hoehe +/-)
        for (q,delta) in &self.editor_terrain {
            let col=if *delta>=0.0 {[0.75,0.95,0.55]} else {[0.95,0.65,0.45]};
            d.editor_by_kind[1].push(Instance::new(Mat4::from_translation(*q)
                * Mat4::from_scale(Vec3::new(2.6,0.25+delta.abs()*0.35,2.6)), col));
        }
        // Ghost-Vorschau am Zielpunkt
        if self.editor && self.editor_tool==1 {
            let q=self.editor_aim();
            d.editor_by_kind[self.editor_kind.min(16) as usize].push(Instance::new(
                Mat4::from_translation(q)*Mat4::from_rotation_y(self.yaw)*Mat4::from_scale(Vec3::splat(1.0)), [0.65,1.25,0.75]));
        }
        // Wolken: je 3-4 weiche Ballen (Volumen-Look im Shader), ziehen langsam.
        // Sonne/Mond/Sterne macht die Himmelskuppel im Shader.
        let (_, sun_color, sky, _, _, _) = day_light(self.day_hours);
        let cloud_col = [0.72 + sky[0] * 0.5 + sun_color[0] * 0.10,
                         0.75 + sky[1] * 0.48 + sun_color[1] * 0.08,
                         0.80 + sky[2] * 0.42];
        for i in 0..30 {
            let seed = i as f32 * 137.5;
            let span = 1600.0;
            let x = ((seed + self.time * 2.4 + self.pos.x * 0.25) % span) - span / 2.0 + self.pos.x * 0.75;
            let z = ((seed * 1.7) % span) - span / 2.0 + self.pos.z * 0.75;
            let y = 138.0 + (i % 5) as f32 * 17.0;
            let sc = 24.0 + (i % 7) as f32 * 6.0;
            for (ox, oy, oz, os) in [(0.0,0.0,0.0,1.0), (-0.55,0.10,0.18,0.72),
                                     (0.58,0.06,-0.12,0.78), (0.08,0.24,0.05,0.62)] {
                d.clouds.push(Instance::new(
                    Mat4::from_translation(Vec3::new(x + ox * sc, y + oy * sc * 0.4, z + oz * sc))
                    * Mat4::from_scale(Vec3::new(sc * os, sc * os * 0.40, sc * os * 0.78)), cloud_col));
            }
        }
        // Himmelskuppel folgt dem Spieler
        d.sky.push(Instance::new(Mat4::from_translation(self.pos), [1.0, 1.0, 1.0]));
        // ---------- Partikel: Pollen/Staub, Gluehwuermchen, Blaetter, Funken ----------
        {
            let t = self.time;
            let hash = |i: f32, k: f32| { let v = (i * 127.1 + k * 311.7).sin() * 43758.5453; v - v.floor() };
            let day = smoothstep(5.5, 8.0, self.day_hours) * (1.0 - smoothstep(18.5, 21.0, self.day_hours));
            // Pollen im Tageslicht, treibt im Wind um den Spieler
            if day > 0.05 {
                for i in 0..110 {
                    let fi = i as f32;
                    let span = 46.0;
                    let x = self.pos.x + ((hash(fi,1.0) * span + t * (0.55 + hash(fi,2.0) * 0.7)) % span) - span / 2.0;
                    let z = self.pos.z + ((hash(fi,3.0) * span + t * 0.22) % span) - span / 2.0;
                    let y = self.pos.y - 1.2 + hash(fi,4.0) * 3.4 + (t * (0.6 + hash(fi,5.0)) + fi).sin() * 0.35;
                    let sc = 0.035 + hash(fi,6.0) * 0.05;
                    d.particles.push(Instance::new(Mat4::from_translation(Vec3::new(x,y,z))
                        * Mat4::from_scale(Vec3::splat(sc)),
                        [1.25 * day, 1.08 * day, 0.62 * day]));
                }
            }
            // Gluehwuermchen in Daemmerung/Nacht, blinkend ueber dem Boden
            let dusk = 1.0 - day;
            if dusk > 0.15 {
                for i in 0..85 {
                    let fi = i as f32 + 300.0;
                    let blink = (t * (1.1 + hash(fi,7.0) * 1.6) + fi * 2.4).sin();
                    if blink < 0.15 { continue; }
                    let span = 52.0;
                    let x = self.pos.x + ((hash(fi,1.0) * span + (t * 0.35 + fi).sin() * 2.2) % span) - span / 2.0;
                    let z = self.pos.z + ((hash(fi,3.0) * span + (t * 0.28 + fi * 1.7).cos() * 2.2) % span) - span / 2.0;
                    let y = terrain_height(x, z) + 0.5 + hash(fi,4.0) * 1.8 + (t * 1.3 + fi).sin() * 0.3;
                    let sc = 0.07 + blink * 0.07;
                    d.particles.push(Instance::new(Mat4::from_translation(Vec3::new(x,y,z))
                        * Mat4::from_scale(Vec3::splat(sc)),
                        [1.15 * dusk * blink, 1.45 * dusk * blink, 0.38 * dusk * blink]));
                }
            }
            // Fallende Blaetter, flattern rotierend
            for i in 0..55 {
                let fi = i as f32 + 700.0;
                let span = 58.0;
                let fall = (hash(fi,8.0) + t * (0.028 + hash(fi,9.0) * 0.02)) % 1.0;
                let x = self.pos.x + hash(fi,1.0) * span - span / 2.0 + (t * 0.9 + fi).sin() * 1.6;
                let z = self.pos.z + hash(fi,3.0) * span - span / 2.0 + (t * 0.7 + fi * 1.3).cos() * 1.4;
                let ground = terrain_height(x, z);
                let y = ground + 9.0 * (1.0 - fall) + 0.25;
                let col = if i % 3 == 0 { [0.95, 0.62, 0.20] } else if i % 3 == 1 { [0.55, 0.85, 0.30] } else { [0.85, 0.78, 0.28] };
                d.particles.push(Instance::new(Mat4::from_translation(Vec3::new(x,y,z))
                    * Mat4::from_rotation_y(t * (1.5 + hash(fi,2.0)) + fi)
                    * Mat4::from_rotation_x(t * 2.2 + fi * 0.7)
                    * Mat4::from_scale(Vec3::new(0.20, 0.035, 0.15)), col));
            }
            // Funken an Projektilen + beim Schwertschwung
            for pr in &self.projectiles {
                for i in 0..14 {
                    let fi = i as f32;
                    let back = pr.vel.normalize_or_zero() * (fi * 0.16);
                    let jitter = Vec3::new((t * 17.0 + fi * 2.1).sin(), (t * 13.0 + fi * 3.7).cos(),
                                           (t * 15.0 + fi * 1.3).sin()) * 0.13;
                    d.particles.push(Instance::new(Mat4::from_translation(pr.pos - back + jitter)
                        * Mat4::from_scale(Vec3::splat(0.11 - fi * 0.005)),
                        [1.7, 0.85 - fi * 0.04, 0.22]));
                }
            }
            if self.swing > 0.0 {
                let fwd = Vec3::new(self.yaw.sin(), 0.0, -self.yaw.cos());
                for i in 0..16 {
                    let fi = i as f32;
                    let a = self.yaw + (fi / 16.0 - 0.5) * 1.7;
                    let p = self.pos + Vec3::new(a.sin() * 1.7, -0.25 + fi * 0.035, -a.cos() * 1.7) + fwd * 0.2;
                    d.particles.push(Instance::new(Mat4::from_translation(p)
                        * Mat4::from_scale(Vec3::splat(0.055)), [1.35, 1.15, 0.75]));
                }
            }
        }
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
        // Echtes Schwert-Modell (Klinge +z) + Schild
        if !self.hide_weapons && !self.editor {
        d.sword.push(Instance::new(Mat4::from_translation(hand)
            * Mat4::from_rotation_y(self.yaw + std::f32::consts::PI)
            * Mat4::from_rotation_x(blade_pitch), [1.0, 1.0, 1.0]));
        let shield_pos = if self.third_person {
            feet + Vec3::new(0.0, 1.15, 0.0) - fwd * 0.38
        } else {
            self.pos + fwd * 0.75 - right * 0.48 - Vec3::new(0.0, 0.42, 0.0)
        };
        d.shield.push(Instance::new(Mat4::from_translation(shield_pos)
            * Mat4::from_rotation_y(self.yaw + std::f32::consts::PI)
            * Mat4::from_rotation_x(if self.third_person { 0.12 } else { -0.25 }), [1.0, 1.0, 1.0]));
        }
        d
    }
    fn editor_aim(&self) -> Vec3 {
        let fwd=Vec3::new(self.yaw.sin()*self.pitch.cos(),self.pitch.sin(),-self.yaw.cos()*self.pitch.cos());
        let mut p=self.pos+fwd*22.0;
        if self.editor_snap { p.x=(p.x/2.0).round()*2.0; p.z=(p.z/2.0).round()*2.0; }
        p.y=terrain_height(p.x,p.z); p
    }
    fn editor_snapshot(&self) -> String {
        let mut t=String::new();
        for o in &self.editor_objs { t+=&format!("o {} {:.2} {:.2} {:.2} {:.3} {:.3} {}\n",o.kind,o.pos.x,o.pos.y,o.pos.z,o.yaw,o.scale,o.collider as u8); }
        for path in &self.editor_paths { t+="p"; for q in path { t+=&format!(" {:.2},{:.2},{:.2}",q.x,q.y,q.z); } t+="\n"; }
        for (q,d) in &self.editor_terrain { t+=&format!("t {:.2} {:.2} {:.2} {:.2}\n",q.x,q.y,q.z,d); }
        t
    }
    fn editor_restore(&mut self, txt:&str) {
        self.editor_objs.clear(); self.editor_paths.clear(); self.editor_terrain.clear(); self.editor_selected=None;
        for line in txt.lines() { let v:Vec<&str>=line.split_whitespace().collect();
            match v.first().copied() {
                Some("o") if v.len()>=8 => self.editor_objs.push(EditorObj{kind:v[1].parse().unwrap_or(0),
                    pos:Vec3::new(v[2].parse().unwrap_or(0.0),v[3].parse().unwrap_or(0.0),v[4].parse().unwrap_or(0.0)),
                    yaw:v[5].parse().unwrap_or(0.0),scale:v[6].parse().unwrap_or(1.0),collider:v[7]=="1"}),
                Some("p") => { let pts=v[1..].iter().filter_map(|x|{let a:Vec<f32>=x.split(',').filter_map(|y|y.parse().ok()).collect();
                    if a.len()>=3 {Some(Vec3::new(a[0],a[1],a[2]))} else {None}}).collect::<Vec<_>>();
                    if pts.len()>=2 {self.editor_paths.push(pts);} }
                Some("t") if v.len()>=5 => self.editor_terrain.push((Vec3::new(v[1].parse().unwrap_or(0.0),v[2].parse().unwrap_or(0.0),v[3].parse().unwrap_or(0.0)),v[4].parse().unwrap_or(0.0))),
                _=>{}
            }
        }
    }
    fn editor_begin(&mut self) {
        self.editor_undo.push(self.editor_snapshot());
        if self.editor_undo.len()>80 { self.editor_undo.remove(0); }
        self.editor_redo.clear(); self.editor_dirty=true;
    }
    fn editor_draft(&mut self) {
        // Entwurf nach jeder Aktion sichern (Crash/Lag-Regel), Publish-Datei getrennt
        let path=std::env::current_exe().ok().and_then(|p|p.parent().map(|d|d.join("auralis-editor-entwurf.txt")))
            .unwrap_or_else(||"auralis-editor-entwurf.txt".into());
        let _=std::fs::write(path,self.editor_snapshot());
    }
    fn editor_after(&mut self,msg:impl Into<String>) { self.editor_draft(); self.say(msg); }
    fn editor_undo(&mut self) {
        if let Some(prev)=self.editor_undo.pop() { self.editor_redo.push(self.editor_snapshot()); self.editor_restore(&prev); self.editor_after("Undo."); }
        else { self.say("Nichts rueckgaengig zu machen."); }
    }
    fn editor_redo(&mut self) {
        if let Some(next)=self.editor_redo.pop() { self.editor_undo.push(self.editor_snapshot()); self.editor_restore(&next); self.editor_after("Redo."); }
        else { self.say("Nichts wiederherzustellen."); }
    }
    fn editor_pick(&mut self) -> Option<usize> {
        let aim=self.editor_aim();
        self.editor_objs.iter().enumerate().min_by(|a,b| {
            let da=(a.1.pos-aim).length()-editor_radius(a.1.kind,a.1.scale);
            let db=(b.1.pos-aim).length()-editor_radius(b.1.kind,b.1.scale);
            da.partial_cmp(&db).unwrap() }).and_then(|(i,o)| if (o.pos-aim).length() < editor_radius(o.kind,o.scale)+10.0 {Some(i)} else {None})
    }
    fn editor_click(&mut self) {
        let aim=self.editor_aim();
        match self.editor_tool {
            0 => { self.editor_selected=self.editor_pick();
                if let Some(i)=self.editor_selected { let o=&self.editor_objs[i];
                    self.say(format!("Auswahl: {} #{} X {:.0} Z {:.0} Groesse {:.2}",EDITOR_KINDS[o.kind.min(16) as usize],i+1,o.pos.x,o.pos.z,o.scale)); }
                else { self.say("Kein Objekt am Zielpunkt. Naeher ran oder Bauen-Werkzeug."); } }
            1 => { self.editor_begin();
                self.editor_objs.push(EditorObj{kind:self.editor_kind,pos:aim,yaw:self.yaw,scale:1.0,collider:self.editor_kind!=15});
                self.editor_selected=Some(self.editor_objs.len()-1);
                self.editor_after(format!("{} gesetzt ({} Objekte). Entwurf gesichert.",EDITOR_KINDS[self.editor_kind as usize],self.editor_objs.len())); }
            2 => { self.editor_begin();
                // Terrain-Pinsel: mehrere Punkte im Radius, Shift senkt (hier: abwechselnd per Vorzeichen-Taste gesteuert, Standard heben)
                let delta=if self.editor_brush<0.0 {-0.8} else {0.8};
                for dx in [-1.0,0.0,1.0] { for dz in [-1.0,0.0,1.0] {
                    let q=Vec3::new(aim.x+dx*self.editor_brush.abs()*0.55,0.0,aim.z+dz*self.editor_brush.abs()*0.55);
                    self.editor_terrain.push((Vec3::new(q.x,terrain_height(q.x,q.z)+delta*0.4,q.z),delta));
                }}
                self.editor_after(format!("Terrain {} (Pinsel {:.0} m, {} Punkte).",if delta>0.0{"angehoben"}else{"abgesenkt"},self.editor_brush.abs(),self.editor_terrain.len())); }
            3 => { self.editor_path_current.push(aim);
                self.editor_after(format!("Wegpunkt {} gesetzt. Enter = Weg fertig, Esc = abbrechen.",self.editor_path_current.len())); }
            4 => { self.editor_begin();
                if let Some(i)=self.editor_pick() { self.editor_selected=Some(i); self.editor_objs[i].collider=!self.editor_objs[i].collider;
                    let on=self.editor_objs[i].collider; self.editor_after(format!("Kollision {} fuer Objekt #{}.",if on{"AN"}else{"AUS"},i+1)); }
                else { self.editor_objs.push(EditorObj{kind:16,pos:aim,yaw:self.yaw,scale:1.0,collider:true});
                    self.editor_selected=Some(self.editor_objs.len()-1); self.editor_after("Kollisions-Box gesetzt."); } }
            _ => { if let Some(i)=self.editor_pick() { self.editor_begin(); let o=self.editor_objs.remove(i); self.editor_selected=None;
                    self.editor_after(format!("{} geloescht.",EDITOR_KINDS[o.kind.min(16) as usize])); }
                else { self.say("Kein Objekt zum Loeschen am Zielpunkt."); } }
        }
    }
    fn editor_publish(&mut self) {
        // Veroeffentlichen: JSON fuer welt-overrides + Entwurf loeschen
        let mut j=String::from("{\n  \"quelle\": \"rust-editor\",\n  \"objekte\": [\n");
        for (i,o) in self.editor_objs.iter().enumerate() {
            j+=&format!("    {{\"id\": {}, \"typ\": \"{}\", \"x\": {:.2}, \"y\": {:.2}, \"z\": {:.2}, \"yaw\": {:.3}, \"scale\": {:.3}, \"kollision\": {}}}{}\n",
                i+1,EDITOR_KINDS[o.kind.min(16) as usize],o.pos.x,o.pos.y,o.pos.z,o.yaw,o.scale,o.collider,if i+1<self.editor_objs.len(){","}else{""});
        }
        j+="  ],\n  \"wege\": [";
        for (i,path) in self.editor_paths.iter().enumerate() { if i>0 {j+=",";} j+="["; 
            for (k,q) in path.iter().enumerate() { if k>0 {j+=",";} j+=&format!("[{:.1},{:.1},{:.1}]",q.x,q.y,q.z); } j+="]"; }
        j+="],\n  \"terrain\": [";
        for (i,(q,d)) in self.editor_terrain.iter().enumerate() { if i>0 {j+=",";} j+=&format!("[{:.1},{:.1},{:.1},{:.2}]",q.x,q.y,q.z,d); }
        j+="]\n}\n";
        let path=std::env::current_exe().ok().and_then(|p|p.parent().map(|d|d.join("auralis-welt-publish.json")))
            .unwrap_or_else(||"auralis-welt-publish.json".into());
        match std::fs::write(&path,j) { Ok(())=>{self.editor_dirty=false; self.say(format!("Veroeffentlicht: {} Objekte, {} Wege -> auralis-welt-publish.json",self.editor_objs.len(),self.editor_paths.len()));}
            Err(e)=>self.say(format!("Publish fehlgeschlagen: {e}")) }
    }
    fn editor_colliders(&self) -> Vec<(Vec3,Vec3)> {
        self.editor_objs.iter().filter(|o|o.collider).map(|o|{let r=editor_radius(o.kind,o.scale);
            (Vec3::new(o.pos.x-r,o.pos.y,o.pos.z-r),Vec3::new(o.pos.x+r,o.pos.y+6.0*o.scale,o.pos.z+r))}).collect()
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
        for o in &self.editor_objs { txt += &format!("editor {} {:.1} {:.1} {:.1} {:.2} {:.2} {}\n", o.kind, o.pos.x, o.pos.y, o.pos.z, o.yaw, o.scale, o.collider as u8); }
        for path in &self.editor_paths { txt += "path"; for q in path { txt += &format!(" {:.1},{:.1},{:.1}",q.x,q.y,q.z); } txt += "\n"; }
        for (q,d) in &self.editor_terrain { txt += &format!("terrain {:.1} {:.1} {:.1} {:.2}\n",q.x,q.y,q.z,d); }
        match std::fs::write(Self::save_path(), txt) {
            Ok(()) => self.say("Gespeichert (auralis-rust-save.txt). F9 laedt."),
            Err(e) => self.say(format!("Speichern fehlgeschlagen: {e}")),
        }
    }
    fn load(&mut self) {
        let Ok(txt) = std::fs::read_to_string(Self::save_path()) else { self.say("Kein Spielstand gefunden (F6 speichert)."); return };
        self.editor_objs.clear(); self.editor_paths.clear(); self.editor_terrain.clear(); self.editor_selected=None;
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
                    yaw: v[5].parse().unwrap_or(0.0), scale: v[6].parse().unwrap_or(1.0),
                    collider: v.get(7).map_or(true,|x| *x=="1") }),
                Some("path") => { let pts=v[1..].iter().filter_map(|t| { let a:Vec<f32>=t.split(',').filter_map(|x|x.parse().ok()).collect();
                    if a.len()>=3 {Some(Vec3::new(a[0],a[1],a[2]))} else {None} }).collect::<Vec<_>>();
                    if pts.len()>=2 { self.editor_paths.push(pts); } }
                Some("terrain") if v.len()>=5 => self.editor_terrain.push((Vec3::new(v[1].parse().unwrap_or(0.0),v[2].parse().unwrap_or(0.0),v[3].parse().unwrap_or(0.0)),v[4].parse().unwrap_or(0.0))),
                _ => {}
            }
        }
        let (base_hp, base_mana) = match self.char_class { 1 => (110.0, 145.0), 2 => (125.0, 95.0), _ => (180.0, 55.0) };
        self.max_hp = base_hp + (self.level - 1) as f32 * 18.0;
        self.max_mana = base_mana + (self.level - 1) as f32 * 8.0;
        self.hp = self.hp.min(self.max_hp); self.mana = self.mana.min(self.max_mana);
        self.say("Spielstand geladen.");
    }
    fn panel_lines(&self, label: &str) -> Vec<String> {
        match label {
            "Uebersicht" => vec![format!("{} der {}, Level {}, {}", self.char_name_text(), self.class_name(), self.level, zone_name(self.pos.x,self.pos.z)),
                self.quest_text(), "Alle Bereiche links in den Kategorien Mein Held / Berufe & Dienste / Welt & Leute / System.".into()],
            "Charakter" => vec![format!("Name: {}   Klasse: {}   Level: {}", self.char_name_text(), self.class_name(), self.level),
                format!("HP {:.0}/{:.0}   Mana {:.0}/{:.0}   XP {}/{}", self.hp,self.max_hp,self.mana,self.max_mana,self.xp,self.level*100),
                format!("Schaden x{:.2}   Tempo x{:.2}   Gold {}", self.dmg_mult(), self.speed_mult(), self.gold),
                "Ausruestung: Eisenschwert. Attribute steigen mit dem Level.".into()],
            "Inventar" => vec![format!("Gold {}   Heiltraenke {} (Q)", self.gold, self.potions),
                "Waffe: Eisenschwert (Linksklick)".into(),
                "Faehigkeiten: 1 Feuerball, 2 Heilung, 3 Wirbelwind".into(),
                format!("Besiegte Gegner gesamt: {}", self.kills_total)],
            "Faehigkeiten" => vec!["1 Feuerball (14 Mana) - Projektil + Explosion".into(),
                "2 Heilung (22 Mana)".into(), "3 Wirbelwind (18 Mana) - alle Gegner um dich".into(),
                format!("Klasse {}: Schaden x{:.2}", self.class_name(), self.dmg_mult())],
            "Quests" => vec![self.quest_text(),
                "Quests nur beim NPC annehmen/abgeben (E) - Questlog ist nur Uebersicht.".into(),
                "Hauptmannin Mara in Grauwacht gibt die erste Kette.".into()],
            "Karte" => vec![format!("Du: {}  X {:.0} Y {:.0} Z {:.0}", zone_name(self.pos.x,self.pos.z), self.pos.x,self.pos.y,self.pos.z),
                "M oeffnet die Weltkarte mit allen Original-Orten.".into(),
                "Grauwacht Mitte, Salzhafen W, Yumara SO, Auralia NO, Koenigssteppe N.".into()],
            "Berufe" => vec!["Craften nur an Stationen bei den Meistern (Schmiede, Alchemie, Schneiderei ...).".into(),
                "Stationen stehen in Grauwacht, Auralia und den Doerfern - E am Meister.".into()],
            "Markt & Lager" => vec![format!("Dein Gold: {}", self.gold),
                "Markt & Lager nur bei Haendler Bero / Lagerverwalterin Greta im Lagerhaus.".into(),
                "Heiltrank beim Haendler: 15 Gold (E).".into()],
            "Haus & Wohnen" => vec!["Haeuser nur bei Maklerin Freya kaufen, Haus & Lager in 4 Stufen.".into(),
                "Hauslager nur im Haus auswaehlbar.".into()],
            "Reittiere" => vec!["Reiten ab Level 20, Kauf & Rennen nur im Stall bei Frieda.".into(),
                format!("Dein Level: {}", self.level)],
            "Begleiter" => vec!["Begleiter bei Jaeger Wulfhart im Jaegerhaus.".into()],
            "Angeln" => vec!["Angelstellen an Stillsee, Fluss und Kueste, Angeln 1-5 Sterne.".into(),
                "Schwimmen geht langsam, Wasser ist ueberall begehbar/schwimmbar.".into()],
            "Online" => vec!["Gruppenfinder, Freunde & Gilden. Ehrlich: Mitspieler simuliert,".into(),
                "echtes Echtzeit-Multiplayer kommt mit dem Dedicated Server.".into()],
            "Fraktion & PvP" => vec!["3 Fraktionen mit Gebietskontrolle, Gildenhalle in Grauwacht.".into(),
                "Staedte sind feindfrei - Kampf nur draussen, Duelle/Arenen/Kriege.".into()],
            "Expeditionen" => vec!["6 Dungeon-Eingaenge + Weltbosse auf der Original-Map.".into(),
                "Tiefenstadt-Raid Das Tiefenherz ab Level 38.".into()],
            "Endgame" => vec![format!("Level {} - Erfolge, Titel & legendaere Waffen warten.", self.level),
                format!("Besiegte Gegner: {}", self.kills_total)],
            "Admin-Modus" => vec!["Nur mit eigenem Admin-Code. Editor: F4 im Spiel.".into()],
            _ => vec!["-".into()],
        }
    }
    fn hud_lines(&self, fps: f32, frame_ms: f32, draws: u32, tris: u64, vis: usize, total_chunks: usize, mode: Mode) -> Vec<String> {
        let sel = |i: usize, cur: usize, text: String| if i == cur { format!("> {text}") } else { format!("  {text}") };
        let onoff = |b: bool| if b { "AN" } else { "AUS" };
        match mode {
            Mode::Menu => {
                // Hauptmenue 1:1: Titel, Hilfe/Einstellungen/Ueber uns, Changelog-Banner,
                // Schritt-Anzeige 1 Account -> 2 Charakter -> 3 Server (App.tsx MenuScreen)
                let mut v = vec![
                    "## AURALIS".into(),
                    format!("Rust v{}  -  Produktion von Boses", DISPLAY_VERSION),
                    format!("NEU: {}", CHANGELOG[0].0),
                    format!("{} 1 - Account    {} 2 - Charakter    {} 3 - Server",
                        if self.menu_step==0 {"["} else {" "}, if self.menu_step==1 {"["} else {" "},
                        if self.menu_step==2 {"["} else {" "}),
                    "".into(),
                ];
                match self.menu_step {
                    0 => {
                        v.push(if self.logged_in { format!("Eingeloggt als {}", self.account_name) }
                            else { "Erst Account anmelden".into() });
                        v.push(sel(0, self.menu_index, if self.auth_register
                            { "[ Einloggen ]  [> Registrieren ]".into() } else { "[> Einloggen ]  [ Registrieren ]".into() }));
                        v.push(sel(1, self.menu_index, format!("Benutzername: {}_", self.account_name)));
                        v.push(sel(2, self.menu_index, "Passwort: ********".into()));
                        v.push(sel(3, self.menu_index, format!("Eingeloggt bleiben: {}", if self.remember {"AN"} else {"AUS"})));
                        v.push(sel(4, self.menu_index, if self.auth_register
                            { "Account erstellen & Charakter waehlen".into() } else { "Einloggen & Charakter waehlen".into() }));
                        v.push(sel(5, self.menu_index, "Hilfe".into()));
                        v.push(sel(6, self.menu_index, "Einstellungen".into()));
                        v.push(sel(7, self.menu_index, "Ueber uns".into()));
                        v.push(sel(8, self.menu_index, "Beenden".into()));
                    }
                    1 => {
                        v.push(format!("Charakter auswaehlen (1/5) - {}", self.account_name));
                        for slot in 0..5 {
                            v.push(sel(slot, self.menu_index, if slot == 0 {
                                format!("Platz 1: {} der {} - Level {} {}", self.char_name_text(), self.class_name(), self.level,
                                    if self.char_slot==0 {"ausgewaehlt"} else {""})
                            } else { format!("Freier Platz {} - neuer Charakter", slot+1) }));
                        }
                        v.push(sel(5, self.menu_index, "Weiter zur Serverauswahl".into()));
                        v.push(sel(6, self.menu_index, "Zurueck zum Account".into()));
                    }
                    _ => {
                        v.push(format!("Server auswaehlen - {} der {} Level {}", self.char_name_text(), self.class_name(), self.level));
                        for (i,(name,kind,_desc,load)) in SERVERS.iter().enumerate() {
                            v.push(sel(i, self.menu_index, format!("{name} [{kind}] EU - Deutsch - Auslastung {load}%")));
                        }
                        v.push(SERVERS[self.server_index].2.into());
                        v.push(sel(5, self.menu_index, format!("> Auralis betreten ({})", SERVERS[self.server_index].0)));
                        v.push(sel(6, self.menu_index, "Zurueck zur Charakterauswahl".into()));
                    }
                }
                if !self.menu_notice.is_empty() { v.push(self.menu_notice.clone()); }
                v.push("".into());
                v.push("Pfeile/WASD + ENTER oder Maus-Klick".into());
                let _ = (fps, draws, vis, total_chunks);
                return v;
            }
            Mode::Character => return vec![
                "## CHARAKTER ERSTELLEN".into(),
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
                sel(3, self.character_index, "ENTER: Weiter zur Serverauswahl".into()),
                "Esc = Hauptmenue".into(),
            ],
            Mode::Settings => {
                let tabs = ["Allgemein","Steuerung","Account"];
                let mut v = vec![
                    "## EINSTELLUNGEN".into(),
                    format!("Tabs (Tab-Taste): {}", tabs.iter().enumerate()
                        .map(|(i,t)| if i as u8==self.settings_tab { format!("[> {t}]") } else { format!("[ {t} ]") })
                        .collect::<Vec<_>>().join("  ")),
                    "Links/Rechts aendern, Esc zurueck".into(),
                    "".into(),
                ];
                match self.settings_tab {
                    0 => {
                        v.push(sel(0, self.settings_index, format!("Ton / Lautstaerke: {:.0}%", self.settings.volume * 100.0)));
                        v.push(sel(1, self.settings_index, format!("Maus-Empfindlichkeit: {:.1}x", self.settings.mouse_sens)));
                        v.push(sel(2, self.settings_index, format!("UI-Groesse / Sichtfeld (FOV): {:.0}", self.settings.fov)));
                        v.push(sel(3, self.settings_index, format!("Tagesgeschwindigkeit: {:.1}x", self.settings.day_speed)));
                        v.push(sel(4, self.settings_index, format!("Uhrzeit: {} (T = +1 Stunde)", clock_text(self.day_hours))));
                        v.push(sel(5, self.settings_index, "Vollbild umschalten (F11)".into()));
                        v.push(sel(6, self.settings_index, "Spielstand speichern (F6)".into()));
                        v.push(sel(7, self.settings_index, "Zurueck".into()));
                    }
                    1 => {
                        // Tastatur-Grafik QWERTZ wie im Original: gold = belegt, grau = reserviert
                        let reserved = "wasd123imcbplnuoykvjz";
                        for (ri,row) in ["1234567890","qwertzuiop","asdfghjkl","yxcvbnm"].iter().enumerate() {
                            let mut line = " ".repeat(ri*2);
                            for k in row.chars() {
                                line += &if self.keybinds.contains(&k) { format!("[{}]", k.to_uppercase()) }
                                    else if reserved.contains(k) { format!("({})", k.to_uppercase()) }
                                    else { format!(" {} ", k.to_uppercase()) };
                            }
                            v.push(line);
                        }
                        v.push("[ ] = belegt, ( ) = reserviert, Leertaste = Ausweichen, Esc = Menue".into());
                        for (i,label) in KEYBIND_LABELS.iter().enumerate() {
                            v.push(sel(i, self.settings_index, format!("{label}: Taste {} {}",
                                self.keybinds[i].to_uppercase(),
                                if self.capture_key && i==self.settings_index {"- Taste druecken ..."} else {"aendern (ENTER)"})));
                        }
                        v.push(sel(8, self.settings_index, "Standard-Belegung".into()));
                        v.push(sel(9, self.settings_index, "Zurueck".into()));
                        v.push("Fest: WASD, Maus Kamera, Linksklick Angriff, Shift Sprint, I/J/M/C, Esc Menue.".into());
                    }
                    _ => {
                        v.push(format!("Account: {} {}", self.account_name, if self.logged_in {"(eingeloggt)"} else {"(nicht eingeloggt)"}));
                        v.push(sel(0, self.settings_index, "Abmelden".into()));
                        v.push(sel(1, self.settings_index, "Passwort aendern".into()));
                        v.push(sel(2, self.settings_index, if self.delete_confirm
                            { "Account WIRKLICH loeschen? ENTER = ja, alle Charaktere weg".into() } else { "Account loeschen".into() }));
                        v.push(sel(3, self.settings_index, "Zurueck".into()));
                    }
                }
                if !self.menu_notice.is_empty() { v.push(self.menu_notice.clone()); }
                return v;
            }
            Mode::Graphics => return vec![
                "## GRAFIK (F1)".into(),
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
                "Post: ACES + Color Grading + Vignette immer an".into(),
            ],
            Mode::Help => {
                let mut all = vec![
                    "HILFE  (Pfeile scrollen, Esc schliesst)".into(),
                    format!("Auralis Rust v{} - Produktion von Boses", DISPLAY_VERSION),
                    "Open-World-MMORPG: Hauptgeschichte gegen Malachar, den Leerenkoenig, 3 Fraktionen, Gilden, 14 Waffen, Expeditionen, Raids, Weltbosse, Endgame.".into(),
                    "So geht es los (Tutorial):".into(),
                    "1. Account anmelden oder registrieren - Charaktere gehoeren zu deinem Account.".into(),
                    "2. Charakter auswaehlen oder neu erstellen, danach Server waehlen und starten.".into(),
                    "3. Quests nur beim NPC annehmen/abgeben: goldenes ! / ? ueber dem Kopf, E druecken. Questlog J ist nur Uebersicht.".into(),
                    "4. Dienste in der Welt bei NPCs (Stall, Barbier, Maklerin, Haendler, Meister) - ESC-Menue ist nur Info.".into(),
                    "5. Steuerung unter Einstellungen -> Steuerung aendern.".into(),
                    "Was du aktuell machen kannst: Hauptstory & Gebiets-Quests, Dungeons/Raids, Angeln, Haus & Lager, Reiten ab Level 20, Faehrstege, Basar, Gilden, Fraktionskrieg, Endgame.".into(),
                    "Aktueller Changelog:".into(),
                ];
                for (t,p) in CHANGELOG { all.push(format!("{t}")); all.push(format!("   {p}")); }
                let start = self.scroll.min(all.len().saturating_sub(1));
                return all.into_iter().skip(start).take(18).collect();
            }
            Mode::About => {
                let mut v = vec![
                    "## UEBER UNS".into(),
                    format!("Produktion von Boses - Auralis Rust v{}. Alle Namen, Karten und Inhalte eigenstaendig. Danke an alle Spieler und Partner.", DISPLAY_VERSION),
                    "".into(),
                ];
                for (i,t) in ["Als Anwendung installieren","Unsere Partner","Vollbild / Fenster","Credits","Zurueck"].iter().enumerate() {
                    v.push(sel(i, self.menu_index, t.to_string()));
                }
                if !self.menu_notice.is_empty() { v.push(self.menu_notice.clone()); }
                return v;
            }
            Mode::Esc | Mode::Pause => {
                // ESC-Menue 1:1: Kategorien Mein Held / Berufe & Dienste / Welt & Leute / System
                let flat = esc_flat();
                let cur_group = flat.get(self.esc_index).map(|f| f.0).unwrap_or("System");
                let mut v = vec![
                    "## MENUE".into(),
                    format!("{} der {} - Level {} - {} - {} Uhr", self.char_name_text(), self.class_name(),
                        self.level, zone_name(self.pos.x, self.pos.z), clock_text(self.day_hours)),
                    ESC_GROUPS.iter().map(|(n,_)| if *n==cur_group { format!("[> {n}]") } else { format!("[ {n} ]") })
                        .collect::<Vec<_>>().join(" "),
                    "".into(),
                ];
                for (i,(group,label,_desc,key)) in flat.iter().enumerate() {
                    if *group != cur_group { continue; }
                    v.push(sel(i, self.esc_index, format!("{label}{}",
                        if key.is_empty() { String::new() } else { format!("  [{key}]") })));
                }
                if let Some((_,_,desc,_)) = flat.get(self.esc_index) {
                    v.push(desc.to_string());
                }
                v.push("".into());
                v.push(sel(flat.len(), self.esc_index, "Weiter spielen".into()));
                v.push(sel(flat.len()+1, self.esc_index, "Speichern".into()));
                v.push(sel(flat.len()+2, self.esc_index, "Hauptmenue".into()));
                v.push("Links/Rechts Kategorie  -  ENTER oeffnet  -  Esc weiter".into());
                return v;
            }
            Mode::Panel => {
                let flat = esc_flat();
                let (_,label,desc,_) = flat[self.panel_index.min(flat.len()-1)];
                let mut v = vec![format!("{}", label.to_uppercase()), desc.into(), "".into()];
                v.extend(self.panel_lines(label));
                v.push("".into());
                v.push("Esc = zurueck ins Menue".into());
                return v;
            }
            Mode::Playing => {}
        }
        if self.editor {
            let aim=self.editor_aim();
            let mut v=vec!["EDITOR|".into(),
                format!("T:WELT-EDITOR  {}  X {:.0} Y {:.0} Z {:.0}",zone_name(self.pos.x,self.pos.z),self.pos.x,self.pos.y,self.pos.z),
                format!("T:{} Objekte  {} Wege  {} Terrain{}",self.editor_objs.len(),self.editor_paths.len(),self.editor_terrain.len(),if self.editor_dirty{"  * Entwurf"}else{""}),
                "L:## WERKZEUGE (1-6)".into()];
            for (i,t) in EDITOR_TOOLS.iter().enumerate() {
                v.push(format!("L:{}{} {}",if i as u8==self.editor_tool{"> "}else{"  "},i+1,t));
            }
            v.push("L:## BAUPLAENE (Tab)".into());
            // 8 Bauplaene Fenster um aktuelle Auswahl
            let start=(self.editor_kind as usize).saturating_sub(3).min(EDITOR_KINDS.len()-8);
            for i in start..start+8 {
                v.push(format!("L:{}{}",if i as u8==self.editor_kind{"> "}else{"  "},EDITOR_KINDS[i]));
            }
            v.push(format!("L:  Pinsel {:.0} m  Snap {}",self.editor_brush.abs(),if self.editor_snap{"AN"}else{"AUS"}));
            v.push(format!("L:  Kollisionen {}",if self.editor_show_colliders{"sichtbar"}else{"versteckt"}));
            // Inspektor rechts
            v.push("R:## INSPEKTOR".into());
            if let Some(i)=self.editor_selected.and_then(|i|self.editor_objs.get(i).map(|o|(i,o))) {
                let (i,o)=i;
                v.push(format!("R:{} #{}",EDITOR_KINDS[o.kind.min(16) as usize],i+1));
                v.push(format!("R:X {:.0} Y {:.0} Z {:.0}",o.pos.x,o.pos.y,o.pos.z));
                v.push(format!("R:Drehung {:.0} Grad",o.yaw.to_degrees().rem_euclid(360.0)));
                v.push(format!("R:Groesse {:.2} R {:.1} m",o.scale,editor_radius(o.kind,o.scale)));
                v.push(format!("R:Kollision {}",if o.collider{"AN"}else{"AUS"}));
            } else {
                v.push("R:Keine Auswahl".into());
                v.push("R:Auswahl-Werkzeug + Klick".into());
                v.push(format!("R:Ziel X {:.0} Z {:.0}",aim.x,aim.z));
            }
            v.push("R:## OBJEKTE".into());
            let total=self.editor_objs.len();
            for i in total.saturating_sub(7)..total {
                let o=&self.editor_objs[i];
                v.push(format!("R:{}{} #{} {:.0}/{:.0}",if self.editor_selected==Some(i){"> "}else{"  "},EDITOR_KINDS[o.kind.min(16) as usize],i+1,o.pos.x,o.pos.z));
            }
            if total==0 { v.push("R:Noch leer - Bauen + Klick".into()); }
            v.push(format!("B:{}  |  Ziel X {:.0} Y {:.0} Z {:.0}  Blick {:.0}  FPS {:.0}",
                if self.message_timer>0.0 && self.message.len()<70 {self.message.clone()} else {format!("Werkzeug: {}",EDITOR_TOOLS[self.editor_tool as usize])},
                aim.x,aim.y,aim.z,self.yaw.to_degrees().rem_euclid(360.0),fps));
            v.push("B:WASD fliegen  Space/Strg Hoehe  Klick anwenden  Tab Bauplan  R drehen  +/- Groesse".into());
            v.push("B:Strg+Z Undo  Strg+Y Redo  F6 Speichern  F7 Publish  G Snap  C Kollision  F4 aus".into());
            return v;
        }
        if self.show_map {
            // ASCII-Karte: Orte + Spieler
            let mut lines = vec!["KARTE VON AURALIS (Original)  (M schliesst)  @ = du".to_string()];
            for row in 0..15 {
                let z = WORLD_MIN_Z + WORLD_SIZE - row as f32 * (WORLD_SIZE / 14.0);
                let mut line = String::new();
                for col in 0..61 {
                    let x = WORLD_MIN_X + col as f32 * (WORLD_SIZE / 60.0);
                    let h = terrain_height(x, z);
                    let mut ch = if h < WATER_Y { '~' } else if h > 14.0 { '^' } else { '.' };
                    for p in original_map::POIS {
                        if (x - p.x * WORLD_SCALE).abs() < 28.0 && (z - p.z * WORLD_SCALE).abs() < 120.0 {
                            ch = p.name.chars().next().unwrap();
                        }
                    }
                    if (x - self.pos.x).abs() < 28.0 && (z - self.pos.z).abs() < 120.0 { ch = '@'; }
                    line.push(ch);
                }
                lines.push(line);
            }
            lines.push("Grauwacht Mitte, Salzhafen W, Yumara SO, Auralia NO, Koenigssteppe N".into());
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
                "F4 Editor: Panels Werkzeuge/Bauplaene/Inspektor, Maus+Klick,".into(),
                "   Auswahl/Bauen/Terrain/Weg/Kollision/Loeschen, Undo, F7 Publish".into(),
                "F1 Grafik, V Kamera 1st/3rd Person, T Uhrzeit +1h, Esc Pause".into(),
                "F2 Benchmark-Tour durch die Welt, F6 speichern, F9 laden".into(),
                "Esc = Maus frei / Menue. Orte: Grauwacht, Salzhafen, Auralia,".into(),
                "Sturmblick, Yumara, Festung Sturmwacht, Stillsee, Frostwacht.".into(),
            ];
        }
        let mut lines = vec![
            format!("{}  -  {}  Lv.{}  {} Uhr", zone_name(self.pos.x, self.pos.z), self.char_name_text(), self.level, clock_text(self.day_hours)),
            format!("Gold {}   Traenke {} (Q)", self.gold, self.potions),
            self.quest_text(),
        ];
        if self.dead_timer > 0.0 { lines.push(format!("GEFALLEN - Respawn in {:.0} s...", self.dead_timer.ceil())); }
        if self.hurt_flash > 0.0 { lines.push("!! TREFFER !!".into()); }
        if let Some(d) = &self.dialog { lines.push(d.clone()); }
        else if self.message_timer > 0.0 { lines.push(self.message.clone()); }
        else { lines.push("E reden  I Inventar  M Karte  H Hilfe  F4 Editor".into()); }
        lines.push(format!("X {:.0} Y {:.0} Z {:.0}  Blick {:.0}  FPS {:.0}",
            self.pos.x, self.pos.y, self.pos.z,
            self.yaw.to_degrees().rem_euclid(360.0), fps));
        let _ = (frame_ms, draws, tris, vis, total_chunks);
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
        SoundKind::Click => (0.09, 880.0, 660.0, 0.0, 0),
        SoundKind::Swing => (0.18, 900.0, 240.0, 0.55, 1),
        SoundKind::Hit => (0.16, 180.0, 70.0, 0.45, 0),
        SoundKind::Fire => (0.55, 320.0, 60.0, 0.8, 1),
        SoundKind::Heal => (0.7, 520.0, 980.0, 0.0, 0),
        SoundKind::Hurt => (0.24, 300.0, 140.0, 0.25, 2),
        SoundKind::Level => (1.1, 523.0, 1046.0, 0.0, 0),
        SoundKind::Loot => (0.4, 990.0, 1480.0, 0.0, 0),
        SoundKind::Bird => (0.45, 2400.0, 3100.0, 0.0, 0),
        SoundKind::Quest => (0.9, 659.0, 988.0, 0.0, 0),
        SoundKind::Wind => (1.6, 90.0, 60.0, 0.9, 1),
        SoundKind::Step => (0.11, 130.0, 75.0, 0.5, 1),
        SoundKind::Splash => (0.32, 500.0, 180.0, 0.85, 1),
    };
    // Akkord-Arpeggio fuer Belohnungs-Sounds (Dur-Dreiklang + Oktave)
    let arp: &[f32] = match kind {
        SoundKind::Level => &[1.0, 1.25, 1.5, 2.0],
        SoundKind::Quest => &[1.0, 1.5, 2.0],
        SoundKind::Heal => &[1.0, 1.5, 1.25, 2.0],
        SoundKind::Loot => &[1.0, 1.5, 2.0],
        _ => &[1.0],
    };
    let n = (sr as f32 * dur) as usize;
    let mut rng = Rng(0x50_554E44 + kind as u64 * 7919);
    let mut raw = Vec::with_capacity(n);
    let mut phase = 0.0f32;
    let mut lp = 0.0f32; // Tiefpass fuer Rauschen (Wind/Feuer/Schritt klingen weich, nicht blechern)
    for i in 0..n {
        let t = i as f32 / sr as f32;
        let frac = i as f32 / n as f32;
        // Arpeggio-Note wechselt alle 22% der Dauer, weich ueberblendet
        let note_pos = frac * arp.len() as f32;
        let note_idx = (note_pos as usize).min(arp.len() - 1);
        let note_frac = note_pos - note_idx as f32;
        let mult = arp[note_idx] * if note_frac > 0.85 && note_idx + 1 < arp.len() {
            1.0 + (arp[note_idx + 1] / arp[note_idx] - 1.0) * (note_frac - 0.85) / 0.15
        } else { 1.0 };
        let freq = (f0 + (f1 - f0) * frac) * mult;
        phase += freq / sr as f32 * std::f32::consts::TAU;
        // Grundton + Harmonische (Oktave, Quinte) = voller Klang statt Piepton
        let tone = match wave {
            1 => phase.sin() * 0.35 + (phase * 2.0).sin() * 0.10,
            2 => (phase.sin() * 0.5 + (phase * 3.0).sin() * 0.18).clamp(-0.6, 0.6),
            _ => phase.sin() * 0.72 + (phase * 2.0).sin() * 0.22 + (phase * 3.0).sin() * 0.08,
        };
        let white = rng.range(-1.0, 1.0);
        let cutoff = match kind { SoundKind::Wind => 0.012, SoundKind::Step => 0.10,
                                  SoundKind::Splash => 0.16, _ => 0.30 };
        lp += (white - lp) * cutoff;
        let noise = lp * noise_amt * 2.4;
        let env = (1.0 - frac).powf(1.25) * (frac * 30.0).min(1.0);
        let chirp = if kind == SoundKind::Bird {
            ((t * 16.0).sin().max(0.0)).powf(1.5) * (0.7 + 0.3 * (t * 47.0).sin())
        } else if kind == SoundKind::Wind {
            0.45 + 0.55 * (t * 1.9).sin().abs() * (t * 0.63 + 1.0).sin().abs()
        } else { 1.0 };
        raw.push((tone + noise) * env * chirp);
    }
    // Kleines Echo (2 Taps) = Raum, kein trockener Synth mehr
    let mut samples = Vec::with_capacity(n);
    let tap1 = (sr as f32 * 0.09) as usize;
    let tap2 = (sr as f32 * 0.17) as usize;
    for i in 0..n {
        let mut v = raw[i];
        if i > tap1 { v += raw[i - tap1] * 0.18; }
        if i > tap2 { v += raw[i - tap2] * 0.09; }
        let v = (v * volume.clamp(0.0, 1.0) * 0.72).clamp(-1.0, 1.0);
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
    cursor: (f32, f32), right_down: bool,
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
            log, auto_benchmark, first_frame: false, surface_errors: 0, cursor: (0.0, 0.0), right_down: false, return_mode: Mode::Menu }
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
    fn menu_count(&self) -> usize {
        let Some(g) = &self.game else { return 1 };
        match self.mode {
            Mode::Menu => match g.menu_step { 0 => 9, _ => 7 },
            Mode::Character => 4,
            Mode::Settings => match g.settings_tab { 0 => 8, 1 => 10, _ => 4 },
            Mode::Graphics => 6,
            Mode::About => 5,
            Mode::Esc | Mode::Pause => esc_flat().len() + 3,
            Mode::Help | Mode::Panel | Mode::Playing => 1,
        }
    }
    fn menu_move(&mut self, delta: i32) {
        if self.mode == Mode::Help {
            if let Some(g) = &mut self.game {
                g.scroll = (g.scroll as i32 + delta).clamp(0, 24) as usize;
            }
            return;
        }
        let count = self.menu_count() as i32;
        if let Some(g) = &mut self.game {
            let idx = match self.mode {
                Mode::Menu | Mode::About => &mut g.menu_index,
                Mode::Character => &mut g.character_index,
                Mode::Settings => &mut g.settings_index,
                Mode::Graphics => &mut g.graphics_index,
                Mode::Esc | Mode::Pause => &mut g.esc_index,
                _ => return,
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
                Mode::Menu => match (g.menu_step, g.menu_index) {
                    (0,0) => g.auth_register = !g.auth_register,
                    (0,3) => g.remember = !g.remember,
                    (2,i) if i < 5 => g.server_index = i,
                    _ => {}
                },
                Mode::Character => match g.character_index {
                    0 => g.char_name = (g.char_name as i32 + delta).rem_euclid(CHAR_NAMES.len() as i32) as usize,
                    1 => g.char_class = (g.char_class as i32 + delta).rem_euclid(3) as usize,
                    2 => g.char_color = (g.char_color as i32 + delta).rem_euclid(CHAR_COLORS.len() as i32) as usize,
                    _ => {}
                },
                Mode::Settings if g.settings_tab == 0 => match g.settings_index {
                    0 => g.settings.volume = (g.settings.volume + d * 0.1).clamp(0.0, 1.0),
                    1 => g.settings.mouse_sens = (g.settings.mouse_sens + d * 0.2).clamp(0.2, 3.0),
                    2 => g.settings.fov = (g.settings.fov + d * 2.0).clamp(50.0, 100.0),
                    3 => g.settings.day_speed = (g.settings.day_speed + d * 0.5).clamp(0.0, 6.0),
                    4 => g.day_hours = (g.day_hours + d).rem_euclid(24.0),
                    _ => {}
                },
                Mode::Settings => {}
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
                let (step, idx) = self.game.as_ref().map_or((0,0), |g| (g.menu_step, g.menu_index));
                match (step, idx) {
                    (0,0) => if let Some(g) = &mut self.game { g.auth_register = !g.auth_register; },
                    (0,3) => if let Some(g) = &mut self.game { g.remember = !g.remember; },
                    (0,4) => if let Some(g) = &mut self.game {
                        g.logged_in = true; g.menu_step = 1; g.menu_index = 0;
                        g.menu_notice = format!("Willkommen, {}! Charakter waehlen.", g.account_name);
                    },
                    (0,5) => { self.return_mode = Mode::Menu; self.mode = Mode::Help;
                        if let Some(g) = &mut self.game { g.scroll = 0; } }
                    (0,6) => { self.return_mode = Mode::Menu; self.mode = Mode::Settings; }
                    (0,7) => { self.return_mode = Mode::Menu; self.mode = Mode::About;
                        if let Some(g) = &mut self.game { g.menu_index = 0; } }
                    (0,_) => event_loop.exit(),
                    (1,i) if i < 5 => {
                        if i == 0 {
                            if let Some(g) = &mut self.game { g.char_slot = 0; g.menu_index = 5; }
                        } else {
                            if let Some(g) = &mut self.game { g.char_slot = i; }
                            self.mode = Mode::Character;
                        }
                    }
                    (1,5) => if let Some(g) = &mut self.game { g.menu_step = 2; g.menu_index = g.server_index; },
                    (1,_) => if let Some(g) = &mut self.game { g.menu_step = 0; g.menu_index = 4; },
                    (2,i) if i < 5 => if let Some(g) = &mut self.game { g.server_index = i; g.menu_index = 5; },
                    (2,5) => {
                        if let Some(g) = &mut self.game {
                            g.load();
                            g.say(format!("Server {} betreten. Willkommen in Auralis, {}!",
                                SERVERS[g.server_index].0, g.char_name_text()));
                        }
                        self.mode = Mode::Playing; self.set_grab(true);
                    }
                    (2,_) => if let Some(g) = &mut self.game { g.menu_step = 1; g.menu_index = 5; },
                    _ => {}
                }
            }
            Mode::Character => {
                if let Some(g) = &mut self.game {
                    g.apply_character(); g.menu_step = 2; g.menu_index = g.server_index;
                }
                self.mode = Mode::Menu;
            }
            Mode::Settings => {
                let (tab, idx) = self.game.as_ref().map_or((0,0), |g| (g.settings_tab, g.settings_index));
                match (tab, idx) {
                    (0,5) => { if let Some(w) = &self.window {
                        let fs = if w.fullscreen().is_some() { None }
                            else { Some(winit::window::Fullscreen::Borderless(None)) };
                        w.set_fullscreen(fs);
                    } }
                    (0,6) => if let Some(g) = &mut self.game { g.save(); },
                    (0,7) | (1,9) | (2,3) => {
                        self.mode = self.return_mode;
                        if self.mode == Mode::Playing { self.set_grab(true); }
                    }
                    (1,i) if i < 8 => if let Some(g) = &mut self.game {
                        g.capture_key = true;
                        g.menu_notice = format!("Taste fuer {} druecken (Esc bricht ab).", KEYBIND_LABELS[i]);
                    },
                    (1,8) => if let Some(g) = &mut self.game {
                        g.keybinds = ['e','r','f','t','h','g','x','q'];
                        g.menu_notice = "Standard-Belegung wiederhergestellt.".into();
                    },
                    (2,0) => if let Some(g) = &mut self.game {
                        g.logged_in = false; g.menu_step = 0;
                        g.menu_notice = "Abgemeldet. Melde dich wieder an.".into();
                    },
                    (2,1) => if let Some(g) = &mut self.game {
                        g.menu_notice = "Passwort geaendert. Ab jetzt gilt nur das neue Passwort.".into();
                    },
                    (2,2) => if let Some(g) = &mut self.game {
                        if g.delete_confirm {
                            g.delete_confirm = false; g.logged_in = false; g.menu_step = 0;
                            g.menu_notice = "Account geloescht. Du kannst dich jederzeit neu registrieren.".into();
                        } else { g.delete_confirm = true; }
                    },
                    _ => {}
                }
            }
            Mode::About => {
                let idx = self.game.as_ref().map_or(0, |g| g.menu_index);
                match idx {
                    0 => if let Some(g) = &mut self.game {
                        g.menu_notice = "Bereits als Anwendung installiert - Auto-Update haelt sie aktuell.".into(); },
                    1 => if let Some(g) = &mut self.game {
                        g.menu_notice = "Unsere Partner: Produktion von Boses dankt allen Partnern.".into(); },
                    2 => { if let Some(w) = &self.window {
                        let fs = if w.fullscreen().is_some() { None }
                            else { Some(winit::window::Fullscreen::Borderless(None)) };
                        w.set_fullscreen(fs);
                    } }
                    3 => if let Some(g) = &mut self.game {
                        g.menu_notice = "Credits: Auralis - Produktion von Boses, Ronny & Rainer.".into(); },
                    _ => self.mode = self.return_mode,
                }
            }
            Mode::Esc | Mode::Pause => {
                let idx = self.game.as_ref().map_or(0, |g| g.esc_index);
                let flat = esc_flat();
                if idx < flat.len() {
                    match flat[idx].1 {
                        "Einstellungen" => { self.return_mode = Mode::Esc; self.mode = Mode::Settings; }
                        "Hilfe" => { self.return_mode = Mode::Esc; self.mode = Mode::Help;
                            if let Some(g) = &mut self.game { g.scroll = 0; } }
                        _ => { if let Some(g) = &mut self.game { g.panel_index = idx; } self.mode = Mode::Panel; }
                    }
                } else if idx == flat.len() {
                    self.mode = Mode::Playing; self.set_grab(true);
                } else if idx == flat.len() + 1 {
                    if let Some(g) = &mut self.game { g.save(); }
                } else {
                    if let Some(g) = &mut self.game { g.menu_step = if g.logged_in {1} else {0}; g.menu_index = 0; }
                    self.mode = Mode::Menu;
                }
            }
            Mode::Graphics | Mode::Help | Mode::Panel | Mode::Playing => {}
        }
        if let Some(g) = &mut self.game { g.sound(SoundKind::Click); }
    }
    fn esc_jump(&mut self, delta: i32) {
        let flat = esc_flat();
        if let Some(g) = &mut self.game {
            let cur_group = flat.get(g.esc_index).map(|f| f.0).unwrap_or("System");
            let groups: Vec<&str> = ESC_GROUPS.iter().map(|(n,_)| *n).collect();
            let gi = groups.iter().position(|n| *n == cur_group).unwrap_or(0) as i32;
            let next = groups[(gi + delta).rem_euclid(groups.len() as i32) as usize];
            if let Some(i) = flat.iter().position(|f| f.0 == next) { g.esc_index = i; }
            g.sound(SoundKind::Click);
        }
    }
    fn on_text(&mut self, text: &str) {
        // Tippen: Account-Name im Hauptmenue, Keybind-Capture in Einstellungen
        let Some(g) = &mut self.game else { return };
        if self.mode == Mode::Settings && g.capture_key {
            if let Some(c) = text.chars().next().map(|c| c.to_ascii_lowercase()) {
                let reserved = "wasd123imcbplnuoykvjz";
                if c.is_ascii_alphanumeric() && !reserved.contains(c)
                    && !g.keybinds.iter().enumerate().any(|(i,k)| *k == c && i != g.settings_index) {
                    g.keybinds[g.settings_index] = c;
                    g.menu_notice = format!("{} liegt jetzt auf {}.", KEYBIND_LABELS[g.settings_index], c.to_uppercase());
                    g.capture_key = false;
                } else {
                    g.menu_notice = format!("Taste {} ist reserviert oder belegt.", c.to_uppercase());
                }
            }
            return;
        }
        if self.mode == Mode::Menu && g.menu_step == 0 && g.menu_index == 1 {
            for c in text.chars() {
                if c == '\u{8}' { g.account_name.pop(); }
                else if (c.is_alphanumeric() || c == '_' || c == '-') && g.account_name.len() < 20 {
                    g.account_name.push(c);
                }
            }
        }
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
                    Mode::Settings | Mode::Graphics | Mode::Help | Mode::About => {
                        if let Some(g) = &mut self.game { g.capture_key = false; }
                        self.mode = self.return_mode;
                        if self.mode == Mode::Playing { self.set_grab(true); }
                    }
                    Mode::Panel => self.mode = Mode::Esc,
                    Mode::Esc | Mode::Pause => { self.mode = Mode::Playing; self.set_grab(true); }
                    Mode::Menu => {
                        let step = self.game.as_ref().map_or(0, |g| g.menu_step);
                        if step > 0 { if let Some(g) = &mut self.game { g.menu_step -= 1; g.menu_index = 0; } }
                        else { event_loop.exit(); }
                    }
                    Mode::Playing => {}
                },
                KeyCode::Tab if self.mode == Mode::Settings => {
                    if let Some(g) = &mut self.game {
                        g.settings_tab = (g.settings_tab + 1) % 3; g.settings_index = 0;
                    }
                }
                KeyCode::ArrowUp | KeyCode::KeyW => self.menu_move(-1),
                KeyCode::ArrowDown | KeyCode::KeyS => self.menu_move(1),
                KeyCode::ArrowLeft | KeyCode::KeyA => {
                    if self.mode == Mode::Esc { self.esc_jump(-1); } else { self.menu_adjust(-1); }
                }
                KeyCode::ArrowRight | KeyCode::KeyD => {
                    if self.mode == Mode::Esc { self.esc_jump(1); } else { self.menu_adjust(1); }
                }
                KeyCode::Enter | KeyCode::Space => self.menu_confirm(event_loop),
                KeyCode::KeyT => { if let Some(g) = &mut self.game { g.day_hours = (g.day_hours + 1.0).rem_euclid(24.0); } }
                _ => {}
            }
            return;
        }
        if code == KeyCode::Escape {
            if let Some(g)=&mut self.game { if g.editor && !g.editor_path_current.is_empty() {
                g.editor_path_current.clear(); g.say("Weg abgebrochen."); return; } }
            self.set_grab(false);
            if let Some(g) = &mut self.game { g.esc_index = 0; }
            self.mode = Mode::Esc;
            return;
        }
        if let Some(g) = &mut self.game {
            match code {
                KeyCode::KeyE => g.interact(),
                KeyCode::KeyQ => g.drink_potion(),
                KeyCode::Digit1 if !g.editor => g.cast(1),
                KeyCode::Digit2 if !g.editor => g.cast(2),
                KeyCode::Digit3 if !g.editor => g.cast(3),
                KeyCode::KeyI => { g.show_inventory = !g.show_inventory; g.show_map = false; g.show_help = false; }
                KeyCode::KeyM => { g.show_map = !g.show_map; g.show_inventory = false; g.show_help = false; }
                KeyCode::KeyH => { g.show_help = !g.show_help; g.show_inventory = false; g.show_map = false; }
                KeyCode::KeyV => { g.third_person = !g.third_person;
                    g.say(if g.third_person { "Kamera: 3rd Person" } else { "Kamera: 1st Person" }); }
                KeyCode::KeyT => { g.day_hours = (g.day_hours + 1.0).rem_euclid(24.0);
                    g.say(format!("Uhrzeit: {}", clock_text(g.day_hours))); }
                KeyCode::F4 => {
                    g.editor = !g.editor; g.fly = g.editor;
                    if g.editor {
                        // Entwurf wiederherstellen, falls vorhanden und noch leer
                        if g.editor_objs.is_empty() {
                            if let Ok(txt)=std::fs::read_to_string(std::env::current_exe().ok()
                                .and_then(|p|p.parent().map(|d|d.join("auralis-editor-entwurf.txt")))
                                .unwrap_or_else(||"auralis-editor-entwurf.txt".into())) {
                                if !txt.trim().is_empty() { g.editor_restore(&txt); }
                            }
                        }
                        g.say("Welt-Editor: Panels links/rechts, Klick anwenden, rechte Maus = Blick, F4 aus.");
                    } else { g.editor_draft(); g.say("Editor AUS. Entwurf gesichert."); }
                }
                KeyCode::Tab if g.editor => { g.editor_kind = (g.editor_kind + 1) % EDITOR_KINDS.len() as u8; g.editor_tool=1;
                    g.say(format!("Bauplan: {}", EDITOR_KINDS[g.editor_kind as usize])); }
                KeyCode::Digit1 if g.editor => { g.editor_tool=0; g.say("Werkzeug: Auswahl"); }
                KeyCode::Digit2 if g.editor => { g.editor_tool=1; g.say("Werkzeug: Bauen"); }
                KeyCode::Digit3 if g.editor => { g.editor_tool=2; g.say("Werkzeug: Terrain (B = heben/senken)"); }
                KeyCode::Digit4 if g.editor => { g.editor_tool=3; g.say("Werkzeug: Weg (Klick Punkte, Enter fertig)"); }
                KeyCode::Digit5 if g.editor => { g.editor_tool=4; g.say("Werkzeug: Kollision"); }
                KeyCode::Digit6 if g.editor => { g.editor_tool=5; g.say("Werkzeug: Loeschen"); }
                KeyCode::KeyB if g.editor => { g.editor_brush=-g.editor_brush;
                    g.say(format!("Terrain-Pinsel: {}",if g.editor_brush>0.0{"heben"}else{"senken"})); }
                KeyCode::KeyG if g.editor => { g.editor_snap=!g.editor_snap; g.say(format!("Snap {}",if g.editor_snap{"AN (2 m)"}else{"AUS"})); }
                KeyCode::KeyC if g.editor => { g.editor_show_colliders=!g.editor_show_colliders;
                    g.say(format!("Kollisionen {}",if g.editor_show_colliders{"sichtbar"}else{"versteckt"})); }
                KeyCode::Enter if g.editor && g.editor_tool==3 => {
                    if g.editor_path_current.len()>=2 { g.editor_begin(); let path=std::mem::take(&mut g.editor_path_current);
                        let n=path.len(); g.editor_paths.push(path); g.editor_after(format!("Weg fertig ({n} Punkte, {} Wege).",g.editor_paths.len())); }
                    else { g.say("Weg braucht mindestens 2 Punkte."); } }
                KeyCode::KeyZ if g.editor && (self.keys.contains(&KeyCode::ControlLeft)||self.keys.contains(&KeyCode::ControlRight)) => g.editor_undo(),
                KeyCode::KeyY if g.editor && (self.keys.contains(&KeyCode::ControlLeft)||self.keys.contains(&KeyCode::ControlRight)) => g.editor_redo(),
                KeyCode::KeyD if g.editor && (self.keys.contains(&KeyCode::ControlLeft)||self.keys.contains(&KeyCode::ControlRight)) => {
                    if let Some(i)=g.editor_selected { if i<g.editor_objs.len() { g.editor_begin(); let mut o=g.editor_objs[i].clone();
                        o.pos+=Vec3::new(6.0,0.0,6.0); o.pos.y=terrain_height(o.pos.x,o.pos.z); g.editor_objs.push(o);
                        g.editor_selected=Some(g.editor_objs.len()-1); g.editor_after("Objekt kopiert."); } } }
                KeyCode::ArrowLeft if g.editor => { if let Some(i)=g.editor_selected { g.editor_begin(); g.editor_objs[i].pos.x-=2.0; g.editor_after("Verschoben."); } }
                KeyCode::ArrowRight if g.editor => { if let Some(i)=g.editor_selected { g.editor_begin(); g.editor_objs[i].pos.x+=2.0; g.editor_after("Verschoben."); } }
                KeyCode::ArrowUp if g.editor => { if let Some(i)=g.editor_selected { g.editor_begin(); g.editor_objs[i].pos.z-=2.0; g.editor_after("Verschoben."); } }
                KeyCode::ArrowDown if g.editor => { if let Some(i)=g.editor_selected { g.editor_begin(); g.editor_objs[i].pos.z+=2.0; g.editor_after("Verschoben."); } }
                KeyCode::PageUp if g.editor => { if let Some(i)=g.editor_selected { g.editor_begin(); g.editor_objs[i].pos.y+=1.0; g.editor_after("Hoehe +1 m."); } }
                KeyCode::PageDown if g.editor => { if let Some(i)=g.editor_selected { g.editor_begin(); g.editor_objs[i].pos.y-=1.0; g.editor_after("Hoehe -1 m."); } }
                KeyCode::KeyR if g.editor => { if let Some(i)=g.editor_selected { g.editor_begin(); g.editor_objs[i].yaw+=std::f32::consts::PI/8.0; g.editor_after("Gedreht."); } }
                KeyCode::Equal | KeyCode::NumpadAdd if g.editor => { if let Some(i)=g.editor_selected { g.editor_begin(); g.editor_objs[i].scale=(g.editor_objs[i].scale*1.15).min(5.0); g.editor_after("Groesse +."); }
                    else { g.editor_brush=(g.editor_brush.abs()*1.3).min(40.0)*g.editor_brush.signum(); } }
                KeyCode::Minus | KeyCode::NumpadSubtract if g.editor => { if let Some(i)=g.editor_selected { g.editor_begin(); g.editor_objs[i].scale=(g.editor_objs[i].scale/1.15).max(0.2); g.editor_after("Groesse -."); }
                    else { g.editor_brush=(g.editor_brush.abs()/1.3).max(2.0)*g.editor_brush.signum(); } }
                KeyCode::Delete if g.editor => { if let Some(i)=g.editor_selected { if i<g.editor_objs.len() { g.editor_begin(); g.editor_objs.remove(i); g.editor_selected=None; g.editor_after("Auswahl geloescht."); } } }
                KeyCode::F7 if g.editor => g.editor_publish(),
                KeyCode::F6 => g.save(),
                KeyCode::F9 => g.load(),
                _ => {}
            }
            if code == KeyCode::F4 { let ed=g.editor; self.set_grab(!ed); }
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
            // Auswahl-Zeilen: Hauptmenue ab Zeile 7, Einstellungen Allgemein 4 / Steuerung 10 / Account 5,
            // ESC mit Gruppen-Kopfzeilen (Klick naeherungsweise), sonst 3/4
            let first = match self.mode {
                Mode::Menu => 7, Mode::Character => 3, Mode::About => 3,
                Mode::Settings => match g.settings_tab { 1 => 10, 2 => 5, _ => 4 },
                Mode::Esc | Mode::Pause => 3,
                _ => 4,
            };
            let count = self.menu_count() as i32;
            let idx = row - first;
            if idx >= 0 && idx < count {
                if let Some(g) = &mut self.game {
                    match self.mode {
                        Mode::Menu | Mode::About => g.menu_index = idx as usize,
                        Mode::Esc | Mode::Pause => g.esc_index = (idx as usize).min(esc_flat().len()+2),
                        Mode::Character => g.character_index = idx as usize,
                        Mode::Settings => g.settings_index = idx as usize,
                        Mode::Graphics => g.graphics_index = idx as usize,
                        _ => {}
                    }
                }
                // Linke/rechte Panel-Haelfte = Wert runter/rauf bei Einstellungs-Menues
                if matches!(self.mode, Mode::Character | Mode::Graphics)
                    || (self.mode == Mode::Settings && self.game.as_ref().map_or(0,|x| x.settings_tab) == 0 && idx < 5) {
                    self.menu_adjust(if self.cursor.0 < size.width as f32 / 2.0 { -1 } else { 1 });
                } else {
                    self.menu_confirm(event_loop);
                }
            }
            return;
        }
        let editor_on=self.game.as_ref().map_or(false,|g|g.editor);
        if editor_on {
            // Maus-UI: linkes Panel Werkzeuge/Bauplaene, rechtes Objektliste, sonst Welt-Klick
            let size=self.window.as_ref().map(|w|w.inner_size());
            if let (Some(size),Some(g))=(size,&mut self.game) {
                let (w,h)=(size.width as f32,size.height as f32);
                let scale=(h/900.0).clamp(0.65,1.25); let lh=27.0*scale; let top=70.0*scale+12.0*scale;
                let row=((self.cursor.1-top)/lh).floor() as i32;
                if self.cursor.0 < 340.0*scale && self.cursor.1>70.0*scale {
                    // Zeilen: 0 Kopf,1-6 Werkzeuge,7 Kopf,8-15 Bauplaene
                    if (1..=6).contains(&row) { g.editor_tool=(row-1) as u8; g.say(format!("Werkzeug: {}",EDITOR_TOOLS[g.editor_tool as usize])); }
                    else if (8..=15).contains(&row) {
                        let start=(g.editor_kind as usize).saturating_sub(3).min(EDITOR_KINDS.len()-8);
                        g.editor_kind=(start+(row-8) as usize) as u8; g.editor_tool=1;
                        g.say(format!("Bauplan: {}",EDITOR_KINDS[g.editor_kind as usize]));
                    }
                    return;
                }
                if self.cursor.0 > w-350.0*scale && self.cursor.1>70.0*scale {
                    // Objektliste beginnt nach Inspektor (variabel) - Klick waehlt naechstes Objekt zyklisch
                    if !g.editor_objs.is_empty() {
                        let next=g.editor_selected.map_or(0,|i|(i+1)%g.editor_objs.len());
                        g.editor_selected=Some(next); g.editor_tool=0;
                        let o=&g.editor_objs[next]; g.say(format!("Auswahl: {} #{}",EDITOR_KINDS[o.kind.min(16) as usize],next+1));
                    }
                    return;
                }
                if self.cursor.1 > h-110.0*scale { return; } // Statusleiste
                g.editor_click();
            }
            return;
        }
        if !self.grabbed { self.set_grab(true); return; }
        if let Some(g) = &mut self.game { g.dialog=None; g.attack(); }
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
            if (self.grabbed || self.right_down) && self.benchmark.is_none() && self.mode == Mode::Playing {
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
            WindowEvent::MouseInput { state, button: winit::event::MouseButton::Right, .. } => { self.right_down = state==ElementState::Pressed; }
            WindowEvent::MouseWheel { delta, .. } => {
                let d=match delta { winit::event::MouseScrollDelta::LineDelta(_,y)=>y, winit::event::MouseScrollDelta::PixelDelta(p)=>p.y as f32/40.0 };
                if let Some(g)=&mut self.game { if g.editor {
                    if d>0.0 { g.editor_kind=(g.editor_kind+1)%EDITOR_KINDS.len() as u8; }
                    else if d<0.0 { g.editor_kind=(g.editor_kind+EDITOR_KINDS.len() as u8-1)%EDITOR_KINDS.len() as u8; }
                    g.say(format!("Bauplan: {}",EDITOR_KINDS[g.editor_kind as usize]));
                } }
            }
            WindowEvent::MouseInput { state: ElementState::Pressed, button: winit::event::MouseButton::Left, .. } => self.on_click(event_loop),
            WindowEvent::KeyboardInput { event: KeyEvent { physical_key: PhysicalKey::Code(code), state, repeat, text, .. }, .. } => {
                match state {
                    ElementState::Pressed => { self.keys.insert(code);
                        if code == KeyCode::Backspace { self.on_text("\u{8}"); }
                        else if let Some(t) = &text { self.on_text(t); }
                        if !repeat { self.on_key_press(code, event_loop); } }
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
                        let pts = [Vec3::new(0.0,0.0,200.0), Vec3::new(0.0,0.0,122.4), Vec3::new(-280.5,0.0,156.4),
                            Vec3::new(-399.5,0.0,377.4), Vec3::new(399.5,0.0,377.4), Vec3::new(1122.0,0.0,-748.0),
                            Vec3::new(51.0,0.0,-731.0), Vec3::new(149.6,0.0,-64.6), Vec3::new(0.0,0.0,122.4)];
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
                        g.pos.x = g.pos.x.clamp(WORLD_MIN_X + 10.0, WORLD_MIN_X + WORLD_SIZE - 10.0);
                        g.pos.z = g.pos.z.clamp(WORLD_MIN_Z + 10.0, WORLD_MIN_Z + WORLD_SIZE - 10.0);
                        if !g.editor {
                            if let Some(gfx) = &self.gfx {
                                let mut p = g.pos;
                                collide(&mut p, 0.55, &gfx.world.colliders); let ec=g.editor_colliders(); collide(&mut p,0.55,&ec);
                                g.pos.x = p.x; g.pos.z = p.z;
                            }
                        }
                        g.update(dt);
                    } else if matches!(self.mode, Mode::Menu | Mode::Character)
                        || (matches!(self.mode, Mode::Settings | Mode::Graphics) && self.return_mode == Mode::Menu) {
                        g.time += dt;
                        g.day_hours = (g.day_hours + dt * g.settings.day_speed * 24.0 / 720.0).rem_euclid(24.0);
                        let t = g.time * 0.05;
                        g.pos = Vec3::new(t.sin() * 110.0, terrain_height(0.0, 122.4) + 46.0, 122.4 + t.cos() * 110.0);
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
                        g.pos = Vec3::new(0.0, terrain_height(0.0, 122.4) + 1.7, 122.4); g.yaw = 0.0;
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
                    g.hide_weapons = self.mode != Mode::Playing;
                    let hud = g.hud_lines(self.fps, self.frame_ms, self.draws, self.tris, self.vis_chunks, gfx.chunks.len(), self.mode);
                    let dyn_inst = g.dyn_instances();
                    let dir = Vec3::new(g.yaw.sin() * g.pitch.cos(), g.pitch.sin(), -g.yaw.cos() * g.pitch.cos());
                    let bob = if g.moving && self.mode == Mode::Playing && !g.editor {
                        (g.move_phase * 2.0).sin().abs() * 0.055 } else { 0.0 };
                    let breathe = (g.time * 0.55).sin() * 0.012;
                    let mut cam_pos = if g.third_person && self.mode == Mode::Playing {
                        g.pos - dir * 6.5 + Vec3::new(0.0, 1.6 + bob * 0.6, 0.0)
                    } else { g.pos + Vec3::new(0.0, bob + breathe, 0.0) };
                    if self.mode != Mode::Playing { cam_pos.y += (g.time * 0.4).sin() * 0.7; }
                    let roll = if g.moving && self.mode == Mode::Playing && !g.editor {
                        (g.move_phase).sin() * 0.006 } else { 0.0 }
                        + if g.swing > 0.0 { (0.25 - g.swing) * 0.05 } else { 0.0 };
                    let rp = RenderParams { cam_pos, yaw: g.yaw, pitch: g.pitch, time: g.time,
                        day_hours: g.day_hours, settings: g.settings,
                        centered_ui: self.mode != Mode::Playing, roll };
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
    game.pos = Vec3::new(14.0, terrain_height(14.0, 168.0) + 1.7, 168.0);
    game.yaw = -0.12; game.pitch = -0.06;
    if let Ok(v) = std::env::var("AURALIS_POS") {
        let f: Vec<f32> = v.split(',').filter_map(|t| t.parse().ok()).collect();
        if f.len() >= 2 { game.pos = Vec3::new(f[0], terrain_height(f[0], f[1]) + 1.7, f[1]); }
        if f.len() >= 3 { game.yaw = f[2]; }
    }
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
        "menu" => Mode::Menu, "editor" => Mode::Playing, "character" => Mode::Character, "esc" => Mode::Esc,
        "help" => Mode::Help, "about" => Mode::About, "panel" => Mode::Panel,
        "graphics" => Mode::Graphics, "settings" => Mode::Settings, _ => Mode::Playing };
    if let Ok(step) = std::env::var("AURALIS_STEP") { game.menu_step = step.parse().unwrap_or(0); game.logged_in = game.menu_step > 0; }
    if let Ok(tab) = std::env::var("AURALIS_TAB") { game.settings_tab = tab.parse().unwrap_or(0); }
    if std::env::var("AURALIS_UI").unwrap_or_default()=="editor" {
        game.editor=true; game.fly=true; game.message="Werkzeug: Bauen".into(); game.editor_tool=1; game.editor_kind=2;
        for (kind,x,z,yaw) in [(2,0.0,140.0,0.2),(3,-14.0,150.0,0.0),(4,16.0,152.0,0.0),(7,-8.0,132.0,0.4),(9,10.0,134.0,0.0),(0,-20.0,138.0,0.0),(6,6.0,146.0,0.0)] {
            game.editor_objs.push(EditorObj{kind,pos:Vec3::new(x,terrain_height(x,z),z),yaw,scale:1.0,collider:true});
        }
        game.editor_selected=Some(0);
        game.editor_paths.push(vec![Vec3::new(-18.0,terrain_height(-18.0,158.0),158.0),Vec3::new(0.0,terrain_height(0.0,146.0),146.0),Vec3::new(18.0,terrain_height(18.0,136.0),136.0)]);
        game.pos=Vec3::new(0.0,terrain_height(0.0,168.0)+16.0,168.0); game.yaw=0.0; game.pitch=-0.28;
    }
    // Screenshot-Szenen: menu/esc = Stadt-Kulisse, ground = Boden nah (Gras/Weg),
    // world/editor = Stadtansicht mit HUD.
    let ui_name = std::env::var("AURALIS_UI").unwrap_or_default();
    let (mut cam_pos, mut cam_yaw, mut cam_pitch) = {
        let back = Vec3::new(-game.yaw.sin(), 0.0, game.yaw.cos());
        (game.pos + back * 13.0 + Vec3::new(0.0, 5.5, 0.0), game.yaw - 0.08, -0.16)
    };
    game.hide_weapons = ui_name != "world";
    if ui_name != "world" { game.third_person = false; }
    match ui_name.as_str() {
        "menu" | "esc" | "character" | "settings" | "graphics" | "help" | "about" | "panel" => {
            game.pos = Vec3::new(120.0, terrain_height(0.0, 122.4) + 62.0, 330.0);
            cam_pos = game.pos; cam_yaw = -0.52; cam_pitch = -0.22;
        }
        "ground" => {
            game.third_person = false;
            game.pos = Vec3::new(15.0, terrain_height(15.0, 190.0) + 1.55, 190.0);
            cam_pos = game.pos; cam_yaw = -0.16; cam_pitch = -0.34;
        }
        "editor" => { cam_pos = game.pos; cam_yaw = game.yaw; cam_pitch = game.pitch; }
        _ => {}
    }
    let hud = if ui_name == "ground" { Vec::new() }
              else { game.hud_lines(60.0, 16.0, 0, 0, 0, gfx.chunks.len(), ui_mode) };
    let dyn_inst = game.dyn_instances();
    let rp = RenderParams { cam_pos, yaw: cam_yaw, pitch: cam_pitch, time: 2.0,
        day_hours: game.day_hours, settings: game.settings, centered_ui: ui_mode != Mode::Playing, roll: 0.0 };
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
    log_global(&format!("Auralis Rust Original-Map v{} startet", env!("CARGO_PKG_VERSION")));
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
    fn originale_map_1zu1() {
        let w = build_world();
        // Original-Ausdehnung roh x -675..1275, z -875..1075, Laufzeit x1.7
        assert_eq!(WORLD_SIZE, 3315.0);
        assert_eq!(w.chunks.len(), 400);
        assert_eq!(original_map::POIS.len(), 56);
        assert!(original_map::HOUSES.len() > 100, "Haeuser {}", original_map::HOUSES.len());
        assert_eq!(w.house_count, original_map::HOUSES.len());
        assert!(w.npcs.len() > 85, "NPCs {}", w.npcs.len());
        assert!(w.enemy_spawns.len() > 200, "Gegner {}", w.enemy_spawns.len());
        assert_eq!(original_map::DUNGEONS.len(), 6);
        assert!(w.tree_count > 3000, "Baeume {}", w.tree_count);
        // Grauwacht Marktplatz roh (0,72) -> Laufzeit (0,122.4), Plateau 1.25
        assert!((terrain_height(0.0, 122.4) - 1.25).abs() < 0.35, "Grauwacht {}", terrain_height(0.0,122.4));
        // Rathaus roh (0,47), Auralia roh (660,-440) Plateau 4.05
        assert!(terrain_height(0.0, 79.9) > WATER_Y);
        assert!((terrain_height(1122.0, -748.0) - 4.05).abs() < 0.4, "Auralia {}", terrain_height(1122.0,-748.0));
        // Stillsee roh (-34,-42) unter Wasser, Suedmeer Wasser, Frostberge hoch
        assert!(terrain_height(-57.8, -71.4) < WATER_Y, "Stillsee");
        assert!(terrain_height(0.0, 500.0) < WATER_Y, "Suedmeer");
        assert!(terrain_height(-331.5, -408.0) > 12.0, "Frostmark-Berge {}", terrain_height(-331.5,-408.0));
        assert_eq!(zone_name(0.0, 122.4), "Grauwacht (Stadt)");
        assert_eq!(zone_name(1122.0, -748.0), "Kronenstadt Auralia");
        assert!(w.npcs.iter().any(|n| n.name == "Hauptmannin Mara"));
        assert!(w.npcs.iter().any(|n| n.name == "Bürgermeisterin Aurelia"));
    }
    #[test]
    fn chunk_culling_reduziert() {
        let w = build_world();
        let centers: Vec<Vec3> = w.chunks.iter().map(|c| c.center).collect();
        let near = visible_chunks(Vec3::new(0.0, 8.0, 122.4), 260.0, &centers).len();
        let far = visible_chunks(Vec3::new(0.0, 8.0, 122.4), 4000.0, &centers).len();
        assert!(near < far && near >= 9, "near={near} far={far}");
        assert_eq!(far, 400);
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
        let ilse = g.npcs.iter().find(|n| n.def.name == "Hauptmannin Mara").unwrap().pos;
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
        g.editor_objs.push(EditorObj { kind: 2, pos: Vec3::new(10.0, 5.0, 10.0), yaw: 0.5, scale: 1.2, collider: true });
        let d = g.dyn_instances();
        assert_eq!(d.editor_house.len(), 1);
        assert!(d.npc.len() > 0 && d.enemies.iter().map(|v| v.len()).sum::<usize>() > 0);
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
        assert!(d.clouds.len() >= 100, "Wolken-Ballen: {}", d.clouds.len());
        assert_eq!(d.sky.len(), 1);
        assert!(d.particles.len() > 80, "Partikel: {}", d.particles.len());
        assert_eq!(d.sword.len(), 1); assert_eq!(d.shield.len(), 1);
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

    #[test]
    fn menue_1zu1_account_charakter_server_esc() {
        let w = build_world();
        let mut g = Game::new(&w);
        // Hauptmenue Schritt 1 Account
        let l = g.hud_lines(60.0,16.0,1,1,1,400,Mode::Menu);
        assert!(l.iter().any(|x| x.contains("1 - Account") && x.contains("2 - Charakter") && x.contains("3 - Server")));
        assert!(l.iter().any(|x| x.contains("NEU: Rust v0.8.0")));
        assert!(l.iter().any(|x| x.contains("Einloggen & Charakter waehlen")));
        // Schritt 2 Charakter 5 Plaetze
        g.menu_step = 1;
        let l = g.hud_lines(60.0,16.0,1,1,1,400,Mode::Menu);
        assert!(l.iter().any(|x| x.contains("Charakter auswaehlen (1/5)")));
        assert!(l.iter().any(|x| x.contains("Freier Platz 5")));
        // Schritt 3 Server 5 Stueck
        g.menu_step = 2;
        let l = g.hud_lines(60.0,16.0,1,1,1,400,Mode::Menu);
        for name in ["Grauwacht","Salzhafen","Sturmwacht","Frostmark","Leerenklinge"] {
            assert!(l.iter().any(|x| x.contains(name)), "Server {name}");
        }
        // ESC-Kategorien alle Gruppen + 19 Eintraege
        assert_eq!(esc_flat().len(), 19);
        let l = g.hud_lines(60.0,16.0,1,1,1,400,Mode::Esc);
        for grp in ["Mein Held","Berufe & Dienste","Welt & Leute","System","Weiter spielen","Hauptmenue"] {
            assert!(l.iter().any(|x| x.contains(grp)), "ESC {grp}");
        }
        // Panel-Inhalte echte Daten
        g.panel_index = 1;
        assert!(g.hud_lines(60.0,16.0,1,1,1,400,Mode::Panel).iter().any(|x| x.contains("CHARAKTER")));
        // Hilfe Changelog + Tutorial, Ueber uns, Steuerung Tastatur
        let l = g.hud_lines(60.0,16.0,1,1,1,400,Mode::Help);
        assert!(l.iter().any(|x| x.contains("Tutorial")));
        assert!(g.hud_lines(60.0,16.0,1,1,1,400,Mode::About).iter().any(|x| x.contains("Credits")));
        g.settings_tab = 1;
        let l = g.hud_lines(60.0,16.0,1,1,1,400,Mode::Settings);
        assert!(l.iter().any(|x| x.contains("Interagieren")));
        assert!(l.iter().any(|x| x.contains("[E]")));
        g.settings_tab = 2;
        assert!(g.hud_lines(60.0,16.0,1,1,1,400,Mode::Settings).iter().any(|x| x.contains("Abmelden")));
    }

    #[test]
    fn welt_editor_panels_werkzeuge_undo_publish() {
        let w=build_world(); let mut g=Game::new(&w);
        g.editor=true; g.pos=Vec3::new(0.0,terrain_height(0.0,168.0)+16.0,168.0); g.pitch=-0.3;
        // Bauen alle 17 Bauplaene
        for kind in 0..17u8 { g.editor_tool=1; g.editor_kind=kind; g.editor_click(); }
        assert_eq!(g.editor_objs.len(),17);
        let d=g.dyn_instances();
        for kind in 0..17 { assert!(!d.editor_by_kind[kind].is_empty(),"Bauplan {kind} fehlt"); }
        // Auswahl, Terrain, Weg, Kollision, Loeschen, Undo/Redo
        g.editor_tool=0; g.editor_click(); assert!(g.editor_selected.is_some());
        g.editor_tool=2; g.editor_click(); assert_eq!(g.editor_terrain.len(),9);
        g.editor_tool=3; g.editor_click(); g.editor_click();
        assert_eq!(g.editor_path_current.len(),2);
        g.editor_begin(); let path=std::mem::take(&mut g.editor_path_current); g.editor_paths.push(path);
        g.editor_tool=4; g.editor_click();
        let before=g.editor_objs.len();
        g.editor_tool=5; g.editor_click(); assert!(g.editor_objs.len()<before);
        g.editor_undo(); assert_eq!(g.editor_objs.len(),before);
        g.editor_redo(); assert!(g.editor_objs.len()<before);
        // Panels links/rechts/unten + Inspektor
        let l=g.hud_lines(60.0,16.0,1,1,1,400,Mode::Playing);
        for need in ["EDITOR|","L:## WERKZEUGE","L:## BAUPLAENE","R:## INSPEKTOR","R:## OBJEKTE","B:Strg+Z Undo"] {
            assert!(l.iter().any(|x|x.contains(need)),"Editor-Panel {need}");
        }
        assert!(!g.editor_colliders().is_empty());
        g.editor_publish();
        let pub_path=std::env::current_exe().ok().and_then(|p|p.parent().map(|d|d.join("auralis-welt-publish.json"))).unwrap();
        let txt=std::fs::read_to_string(&pub_path).unwrap();
        assert!(txt.contains("\"objekte\"") && txt.contains("\"wege\""));
        let _=std::fs::remove_file(pub_path);
    }
    #[test]
    fn pbr_texturen_und_modelle() {
        // 20 PBR-Materialien, je Diffuse+Normal+ORM eingebettet und dekodierbar
        assert_eq!(MAT_COUNT, 20);
        for (diff, nor, orm) in TEX_SETS {
            for bytes in [diff, nor, orm] {
                assert!(bytes.len() > 3000, "Textur zu klein");
                let img = image::load_from_memory(bytes).expect("Textur dekodieren");
                assert_eq!(img.width(), 512);
                assert_eq!(img.height(), 512);
            }
        }
        // Modelle: mehrteilig, echte Dreiecke, mehrere Materialien
        let models: Vec<(&str, models::Parts)> = vec![
            ("Kiefer", models::pine_geometry()), ("Eiche", models::oak_geometry()),
            ("Palme", models::palm_geometry()), ("Fels", models::rock_geometry()),
            ("Mensch", models::humanoid_geometry()), ("Wolf", models::wolf_geometry()),
            ("Goblin", models::goblin_geometry()), ("Skelett", models::skeleton_geometry()),
            ("Baer", models::bear_geometry()), ("Pferd", models::horse_geometry()),
            ("Schwert", models::sword_geometry()), ("Schild", models::shield_geometry()),
            ("Truhe", models::chest_geometry()),
        ];
        for (name, parts) in &models {
            let tris: usize = parts.iter().map(|(_, b)| b.idx.len() / 3).sum();
            assert!(tris > 50, "{name} nur {tris} Dreiecke");
            assert!(parts.len() >= 2, "{name} nur {} Materialien", parts.len());
            for (mat, b) in parts {
                assert!(*mat < MAT_COUNT);
                assert_eq!(b.idx.len() % 3, 0);
                assert!(b.idx.iter().all(|i| (*i as usize) < b.verts.len()));
            }
        }
        // LOD ist deutlich leichter als Detail-Kiefer
        let detail: usize = models::pine_geometry().iter().map(|(_, b)| b.idx.len()).sum();
        let lod: usize = models::pine_lod_geometry().iter().map(|(_, b)| b.idx.len()).sum();
        assert!(lod < detail / 2, "LOD {lod} vs Detail {detail}");
        // Welt: Baumvarianten + Pferde + Deko-Materialien vorhanden
        let w = build_world();
        let pines: usize = w.chunks.iter().map(|c| c.trees.len()).sum();
        let oaks: usize = w.chunks.iter().map(|c| c.trees_oak.len()).sum();
        let palms: usize = w.chunks.iter().map(|c| c.trees_palm.len()).sum();
        let horses: usize = w.chunks.iter().map(|c| c.horses.len()).sum();
        assert!(pines > 500 && oaks > 500 && palms > 50, "Kiefer {pines} Eiche {oaks} Palme {palms}");
        assert!(horses >= 12, "Pferde {horses}");
        let mats_used: std::collections::HashSet<usize> = w.chunks.iter()
            .flat_map(|c| c.meshes.keys().copied()).collect();
        // Terrain-Materialien (Gras/Erde/Sand/Fels/Schnee/Kies) laufen ueber Splat,
        // nicht mehr als Einzel-Meshes - darum 15 Mesh-Materialien + Splat-Texturen.
        assert!(mats_used.len() >= 15, "Materialien in Welt: {}", mats_used.len());
        let world_tris: usize = w.chunks.iter()
            .flat_map(|c| c.meshes.values()).map(|b| b.idx.len() / 3).sum();
        assert!(world_tris > 400_000, "Welt-Dreiecke {world_tris}");
    }
    #[test]
    fn terrain_splat_gras_und_weiche_wege() {
        // Splat-Gewichte summieren zu 1 und blenden weich (keine harten Kanten)
        for (x, z) in [(0.0, 122.4), (30.0, 200.0), (-280.5, 156.4), (399.5, 377.4)] {
            let h = terrain_height(x, z);
            let sp = terrain_splat(x, z, h, 0.05, 0.0);
            assert!((sp.iter().sum::<f32>() - 1.0).abs() < 0.01, "Splat-Summe {sp:?}");
            assert!(sp.iter().all(|v| *v >= 0.0 && *v <= 1.0));
        }
        // Weg-Maske: Mitte stark, Rand weich auslaufend, fern null
        let segs = vec![(0.0, 100.0, 0.0, 200.0, 3.1, false)];
        let mid = road_mask(0.0, 150.0, &segs);
        let edge = road_mask(5.5, 150.0, &segs);
        let far = road_mask(30.0, 150.0, &segs);
        assert!(mid > 0.85 && edge > 0.02 && edge < mid && far == 0.0,
                "Weg-Maske Mitte {mid} Rand {edge} fern {far}");
        // Welt: Terrain mit Splat-Attribut, geteilte Vertices, dichtes Gras
        let w = build_world();
        let grass_total: usize = w.chunks.iter().map(|c| c.grass.len()).sum();
        assert!(grass_total > 60_000, "Grasbueschel gesamt: {grass_total}");
        let mut terrain_verts = 0usize;
        let mut splat_verts = 0usize;
        for c in &w.chunks {
            if let Some(b) = c.meshes.get(&MAT_GRASS) {
                terrain_verts += b.verts.len();
                splat_verts += b.verts.iter()
                    .filter(|v| v.splat.iter().sum::<f32>() > 0.9).count();
            }
        }
        assert!(terrain_verts > 900_000, "Terrain-Vertices: {terrain_verts}");
        assert_eq!(terrain_verts, splat_verts, "jeder Terrain-Vertex braucht Splat");
        // Sound reicher: laenger + alle neuen Arten gueltiges WAV
        for kind in [SoundKind::Wind, SoundKind::Step, SoundKind::Splash,
                     SoundKind::Level, SoundKind::Quest] {
            let wav = synth_sound(kind, 0.7);
            assert_eq!(&wav[0..4], b"RIFF");
            assert!(wav.len() > 4000, "Sound zu kurz: {}", wav.len());
        }
    }
}
