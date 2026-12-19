//! Detaillierte 3D-Modelle fuer Auralis Rust (v0.6).
//! Alle Modelle prozedural aus Primitiven gebaut (eigene Arbeit, CC0),
//! mehrteilig je Material, damit PBR-Texturen (Holz, Stoff, Metall, Fell ...)
//! korrekt sitzen. Instanziert + Chunk-Culling + LOD halten die FPS hoch.
use crate::*;
use glam::{Mat4, Vec3};
use std::collections::HashMap;

pub type Parts = Vec<(usize, Builder)>;

fn part(parts: &mut Parts, mat: usize) -> &mut Builder {
    if let Some(i) = parts.iter().position(|(m, _)| *m == mat) {
        &mut parts[i].1
    } else {
        parts.push((mat, Builder::default()));
        &mut parts.last_mut().unwrap().1
    }
}

/// Lokales Koordinatensystem: Ursprung + Yaw, +z = Front.
#[derive(Clone, Copy)]
pub struct Place { pub c: Vec3, pub yaw: f32 }
impl Place {
    pub fn new(c: Vec3, yaw: f32) -> Self { Self { c, yaw } }
    pub fn pt(&self, lx: f32, ly: f32, lz: f32) -> Vec3 {
        let (s, co) = (self.yaw.sin(), self.yaw.cos());
        Vec3::new(self.c.x + lx * co + lz * s, self.c.y + ly, self.c.z - lx * s + lz * co)
    }
}

const WOOD_DARK: [f32; 3] = [0.62, 0.48, 0.34];
const WOOD: [f32; 3] = [0.95, 0.85, 0.72];
const IRON: [f32; 3] = [0.85, 0.87, 0.92];
const GOLD: [f32; 3] = [1.25, 0.95, 0.42];
const GLOW: [f32; 3] = [1.45, 1.05, 0.55];
const SKIN: [f32; 3] = [0.96, 0.78, 0.62];
const WHITE: [f32; 3] = [1.0, 1.0, 1.0];

// ---------- Deko-Bausteine (in Chunk-Meshes gebacken) ----------
pub fn barrel(m: &mut HashMap<usize, Builder>, c: Vec3) {
    m.entry(MAT_PLANKS).or_default().lathe(c,
        &[(0.30, 0.0), (0.38, 0.25), (0.42, 0.55), (0.38, 0.85), (0.30, 1.05), (0.02, 1.08)], 12, WOOD);
    let iron = m.entry(MAT_METAL).or_default();
    for y in [0.18, 0.55, 0.92] {
        iron.lathe(c + Vec3::new(0.0, y, 0.0), &[(0.415, 0.0), (0.425, 0.07)], 12, IRON);
    }
}
pub fn crate_box(m: &mut HashMap<usize, Builder>, c: Vec3, yaw: f32, s: f32) {
    let p = Place::new(c, yaw);
    m.entry(MAT_PLANKS).or_default().bx_rot(c + Vec3::new(0.0, s / 2.0, 0.0), Vec3::splat(s), yaw, WOOD);
    let b = m.entry(MAT_BARK).or_default();
    for (lx, lz) in [(-0.5, -0.5), (0.5, -0.5), (-0.5, 0.5), (0.5, 0.5)] {
        b.bx_rot(p.pt(lx * s, s / 2.0, lz * s), Vec3::new(0.12 * s, s * 1.02, 0.12 * s), yaw, WOOD_DARK);
    }
    b.bx_rot(c + Vec3::new(0.0, s * 0.98, 0.0), Vec3::new(s * 1.04, 0.1 * s, s * 1.04), yaw, WOOD_DARK);
}
pub fn lantern(m: &mut HashMap<usize, Builder>, c: Vec3, yaw: f32) {
    let p = Place::new(c, yaw);
    let iron = m.entry(MAT_METAL).or_default();
    iron.frustum(c, 0.16, 0.09, 3.4, 8, [0.35, 0.36, 0.40]);
    iron.tube(p.pt(0.0, 3.35, 0.0), p.pt(0.0, 3.55, 0.85), 0.05, 6, [0.35, 0.36, 0.40]);
    iron.tube(p.pt(0.0, 3.55, 0.85), p.pt(0.0, 3.15, 0.85), 0.03, 5, [0.35, 0.36, 0.40]);
    iron.cone(p.pt(0.0, 3.02, 0.85) - Vec3::new(0.0, 0.0, 0.0), 0.34, 0.3, 4, [0.30, 0.31, 0.35]);
    m.entry(MAT_PLASTER).or_default().sphere(p.pt(0.0, 2.82, 0.85), 0.17, GLOW);
}
pub fn torch(m: &mut HashMap<usize, Builder>, c: Vec3) {
    m.entry(MAT_BARK).or_default().tube(c, c + Vec3::new(0.12, 1.1, 0.0), 0.06, 6, WOOD_DARK);
    m.entry(MAT_METAL).or_default().lathe(c + Vec3::new(0.12, 1.05, 0.0),
        &[(0.07, 0.0), (0.17, 0.22), (0.20, 0.30)], 9, IRON);
    let glow = m.entry(MAT_PLASTER).or_default();
    glow.cone(c + Vec3::new(0.12, 1.28, 0.0), 0.16, 0.55, 8, [1.45, 0.72, 0.25]);
    glow.cone(c + Vec3::new(0.12, 1.36, 0.0), 0.09, 0.42, 7, [1.45, 1.05, 0.45]);
}
pub fn stall(m: &mut HashMap<usize, Builder>, c: Vec3, yaw: f32, cloth: [f32; 3], seed: u32) {
    let p = Place::new(c, yaw);
    let wood = m.entry(MAT_PLANKS).or_default();
    for (lx, lz) in [(-1.7, -0.9), (1.7, -0.9), (-1.7, 0.9), (1.7, 0.9)] {
        wood.tube(p.pt(lx, 0.0, lz), p.pt(lx, 2.7, lz), 0.09, 7, WOOD_DARK);
    }
    wood.bx_rot(p.pt(0.0, 1.0, 0.35), Vec3::new(3.7, 0.14, 1.7), yaw, WOOD);
    wood.bx_rot(p.pt(0.0, 0.5, 0.95), Vec3::new(3.7, 1.0, 0.12), yaw, WOOD_DARK);
    // Gestreiftes Schrägdach aus Stoff
    let cl = m.entry(MAT_CLOTH).or_default();
    cl.quad2([p.pt(-2.0, 2.55, 1.35), p.pt(2.0, 2.55, 1.35), p.pt(2.0, 3.25, -1.25), p.pt(-2.0, 3.25, -1.25)],
        Vec3::new(yaw.sin() * 0.4, 0.9, yaw.cos() * 0.4).normalize(), 2.4, cloth);
    // Waren: Kisten, Saecke, Obstkugeln, Stoffballen
    crate_box(m, p.pt(-2.3, 0.0, 0.7), yaw + 0.3, 0.85);
    barrel(m, p.pt(2.35, 0.0, 0.5));
    let goods = m.entry(MAT_LEATHER).or_default();
    goods.ellipsoid(p.pt(-0.9, 1.32, 0.35), Vec3::new(0.42, 0.30, 0.42), [0.85, 0.72, 0.52]);
    goods.ellipsoid(p.pt(0.15, 1.30, 0.5), Vec3::new(0.38, 0.28, 0.38), [0.72, 0.60, 0.44]);
    let fruit_cols = [[1.15, 0.35, 0.28], [1.15, 0.72, 0.25], [0.55, 0.85, 0.35], [0.75, 0.45, 0.95]];
    let fr = m.entry(MAT_PLASTER).or_default();
    for i in 0..9 {
        let fx = 0.85 + (i % 3) as f32 * 0.34;
        let fz = 0.05 + (i / 3) as f32 * 0.34;
        fr.sphere(p.pt(fx, 1.24, fz), 0.15, fruit_cols[(seed as usize + i) % 4]);
    }
}
pub fn bench(m: &mut HashMap<usize, Builder>, c: Vec3, yaw: f32) {
    let p = Place::new(c, yaw);
    let wood = m.entry(MAT_PLANKS).or_default();
    wood.bx_rot(p.pt(0.0, 0.48, 0.0), Vec3::new(2.2, 0.12, 0.55), yaw, WOOD);
    wood.bx_rot(p.pt(0.0, 0.92, -0.30), Vec3::new(2.2, 0.5, 0.1), yaw, WOOD);
    for lx in [-0.95, 0.95] {
        wood.bx_rot(p.pt(lx, 0.24, 0.0), Vec3::new(0.14, 0.48, 0.5), yaw, WOOD_DARK);
    }
}
pub fn signpost(m: &mut HashMap<usize, Builder>, c: Vec3, yaw: f32) {
    let p = Place::new(c, yaw);
    m.entry(MAT_BARK).or_default().frustum(c, 0.13, 0.09, 2.9, 8, WOOD_DARK);
    let wood = m.entry(MAT_PLANKS).or_default();
    wood.bx_rot(p.pt(0.55, 2.45, 0.0), Vec3::new(1.5, 0.34, 0.08), yaw, WOOD);
    wood.bx_rot(p.pt(-0.5, 1.95, 0.0), Vec3::new(1.3, 0.32, 0.08), yaw + 0.5, WOOD);
    m.entry(MAT_ROOF).or_default().cone(c + Vec3::new(0.0, 2.9, 0.0), 0.42, 0.4, 4, [0.8, 0.5, 0.42]);
}
pub fn fence(m: &mut HashMap<usize, Builder>, a: Vec3, b: Vec3) {
    let len = (b - a).length();
    let n = (len / 1.6).ceil() as usize;
    let wood = m.entry(MAT_BARK).or_default();
    for i in 0..=n {
        let p = a + (b - a) * (i as f32 / n.max(1) as f32);
        wood.frustum(p, 0.09, 0.07, 1.15, 6, WOOD_DARK);
        wood.cone(p + Vec3::new(0.0, 1.15, 0.0), 0.09, 0.18, 6, WOOD_DARK);
    }
    for y in [0.45, 0.9] {
        wood.tube(a + Vec3::new(0.0, y, 0.0), b + Vec3::new(0.0, y, 0.0), 0.055, 6, WOOD);
    }
}
pub fn cart(m: &mut HashMap<usize, Builder>, c: Vec3, yaw: f32) {
    let p = Place::new(c, yaw);
    let wood = m.entry(MAT_PLANKS).or_default();
    wood.bx_rot(p.pt(0.0, 0.95, 0.0), Vec3::new(1.7, 0.16, 2.7), yaw, WOOD);
    for lx in [-0.82, 0.82] {
        wood.bx_rot(p.pt(lx, 1.3, 0.0), Vec3::new(0.1, 0.75, 2.7), yaw, WOOD_DARK);
    }
    wood.bx_rot(p.pt(0.0, 1.3, 1.32), Vec3::new(1.7, 0.75, 0.1), yaw, WOOD_DARK);
    wood.tube(p.pt(-0.55, 0.85, 1.3), p.pt(-0.55, 0.25, 3.0), 0.06, 6, WOOD_DARK);
    wood.tube(p.pt(0.55, 0.85, 1.3), p.pt(0.55, 0.25, 3.0), 0.06, 6, WOOD_DARK);
    // Speichenraeder
    for lx in [-0.95, 0.95] {
        let hub = p.pt(lx, 0.72, -0.25);
        wood.torus(hub, 0.68, 0.07, yaw + std::f32::consts::FRAC_PI_2, WOOD_DARK);
        for k in 0..6 {
            let a = k as f32 / 6.0 * std::f32::consts::TAU;
            let rim = p.pt(lx, 0.72 + a.sin() * 0.66, -0.25 + a.cos() * 0.66);
            wood.tube(hub, rim, 0.04, 5, WOOD);
        }
    }
    // Heu + Saecke auf der Ladeflaeche
    m.entry(MAT_THATCH).or_default().ellipsoid(p.pt(0.0, 1.45, -0.5), Vec3::new(0.75, 0.45, 1.0), [1.05, 0.92, 0.6]);
    m.entry(MAT_LEATHER).or_default().ellipsoid(p.pt(0.3, 1.35, 0.75), Vec3::new(0.4, 0.32, 0.45), [0.85, 0.72, 0.52]);
}
pub fn well(m: &mut HashMap<usize, Builder>, c: Vec3, yaw: f32) {
    let p = Place::new(c, yaw);
    m.entry(MAT_STONE).or_default().lathe(c,
        &[(1.55, 0.0), (1.65, 0.35), (1.6, 0.95), (1.72, 1.12), (1.45, 1.12), (1.38, 0.5)], 16, [0.95, 0.95, 0.97]);
    m.entry(MAT_WATER).or_default().cylinder(c + Vec3::new(0.0, 0.62, 0.0), 1.38, 0.06, 16, [0.20, 0.48, 1.45]);
    let wood = m.entry(MAT_BARK).or_default();
    for lx in [-1.35, 1.35] {
        wood.tube(p.pt(lx, 0.0, 0.0), p.pt(lx, 2.9, 0.0), 0.11, 7, WOOD_DARK);
    }
    wood.tube(p.pt(-1.5, 2.55, 0.0), p.pt(1.5, 2.55, 0.0), 0.09, 7, WOOD);
    wood.tube(p.pt(0.0, 2.55, 0.0), p.pt(0.0, 1.55, 0.0), 0.025, 4, [0.4, 0.32, 0.22]);
    m.entry(MAT_ROOF).or_default().roof_rot(c, 3.6, 2.6, c.y + 2.95, 1.0, yaw, [0.95, 0.62, 0.5]);
    barrel(m, p.pt(2.0, 0.0, 0.8));
}
pub fn statue(m: &mut HashMap<usize, Builder>, c: Vec3, yaw: f32) {
    let p = Place::new(c, yaw);
    let stone = m.entry(MAT_MARBLE).or_default();
    stone.bx_rot(p.pt(0.0, 0.45, 0.0), Vec3::new(1.7, 0.9, 1.7), yaw, [0.96, 0.96, 0.98]);
    stone.bx_rot(p.pt(0.0, 1.05, 0.0), Vec3::new(1.25, 0.35, 1.25), yaw, [0.92, 0.92, 0.95]);
    // Krieger: Beine, Torso, Kopf mit Helm, Schwert + Schild
    for lx in [-0.24, 0.24] {
        stone.tube(p.pt(lx, 1.2, 0.0), p.pt(lx, 2.15, 0.0), 0.17, 8, [0.94, 0.94, 0.96]);
    }
    stone.bx_taper(p.pt(0.0, 2.1, 0.0), Vec3::new(0.78, 0.5, 0.0), Vec3::new(0.98, 0.58, 0.0), 1.05, yaw, [0.96, 0.96, 0.98]);
    stone.sphere(p.pt(0.0, 3.5, 0.0), 0.30, [0.96, 0.96, 0.98]);
    stone.cone(p.pt(0.0, 3.62, 0.0), 0.36, 0.55, 10, [0.88, 0.88, 0.92]);
    stone.tube(p.pt(0.55, 3.0, 0.0), p.pt(0.95, 2.35, 0.25), 0.14, 7, [0.94, 0.94, 0.96]);
    stone.tube(p.pt(0.95, 2.35, 0.25), p.pt(1.05, 1.25, 0.35), 0.055, 6, [0.9, 0.9, 0.94]);
    stone.tube(p.pt(-0.55, 3.0, 0.0), p.pt(-0.85, 2.45, 0.3), 0.14, 7, [0.94, 0.94, 0.96]);
    stone.ellipsoid(p.pt(-0.9, 2.35, 0.42), Vec3::new(0.42, 0.62, 0.10), [0.9, 0.9, 0.94]);
}
pub fn crystal(m: &mut HashMap<usize, Builder>, c: Vec3, col: [f32; 3], s: f32) {
    let b = m.entry(MAT_MARBLE).or_default();
    for (dx, dz, h, tilt) in [(0.0, 0.0, 2.4, 0.0), (0.55, 0.2, 1.5, 0.35), (-0.5, 0.3, 1.15, -0.3), (0.15, -0.55, 0.9, 0.2)] {
        let base = c + Vec3::new(dx * s, 0.0, dz * s);
        let tip = base + Vec3::new(tilt * s, h * s, 0.0);
        b.tube(base, tip, 0.30 * s, 6, col);
        b.cone(tip - Vec3::new(0.0, 0.05, 0.0), 0.30 * s, 0.55 * s, 6, col);
    }
}
/// Segelschiff mit Rumpf, Deck, Heckkastell, 2 Masten, geblaehten Segeln, Rigging.
pub fn ship(m: &mut HashMap<usize, Builder>, c: Vec3, yaw: f32, s: f32) {
    let p = Place::new(c, yaw);
    let hull = m.entry(MAT_PLANKS).or_default();
    hull.bx_taper(p.pt(0.0, 0.0, 0.0), Vec3::new(3.4 * s, 13.0 * s, 0.0), Vec3::new(5.4 * s, 17.5 * s, 0.0), 2.9 * s, yaw, [0.72, 0.58, 0.44]);
    // Bugspitze + Heck
    hull.bx_taper(p.pt(0.0, 0.4 * s, 8.2 * s), Vec3::new(2.6 * s, 2.5 * s, 0.0), Vec3::new(0.5 * s, 0.6 * s, 0.0), 2.6 * s, yaw, [0.72, 0.58, 0.44]);
    hull.bx_rot(p.pt(0.0, 3.6 * s, -6.4 * s), Vec3::new(4.6 * s, 1.9 * s, 4.2 * s), yaw, [0.78, 0.64, 0.48]);
    hull.bx_rot(p.pt(0.0, 2.95 * s, 0.6 * s), Vec3::new(5.0 * s, 0.18 * s, 15.5 * s), yaw, WOOD);
    // Reling + Bullaugen
    let iron = m.entry(MAT_METAL).or_default();
    for lx in [-2.55, 2.55] {
        iron.tube(p.pt(lx * s, 3.75 * s, -7.6 * s), p.pt(lx * s, 3.75 * s, 7.4 * s), 0.07 * s, 6, WOOD_DARK);
        for i in 0..7 {
            let lz = -6.5 + i as f32 * 2.1;
            iron.sphere(p.pt(lx * s, 1.9 * s, lz * s), 0.20 * s, [0.45, 0.38, 0.25]);
        }
    }
    // Kabinenfenster Heck
    let win = m.entry(MAT_PLASTER).or_default();
    for lx in [-1.5, -0.5, 0.5, 1.5] {
        win.bx_rot(p.pt(lx * s, 3.7 * s, -8.56 * s), Vec3::new(0.62 * s, 0.8 * s, 0.1), yaw, GLOW);
    }
    // Masten, Rahen, Segel (geblaehte Flaechen), Rigging, Fahnen
    for (mz, mh) in [(3.2, 13.5), (-3.4, 11.0)] {
        m.entry(MAT_BARK).or_default().tube(p.pt(0.0, 2.8 * s, mz * s), p.pt(0.0, (2.8 + mh) * s, mz * s), 0.17 * s, 8, WOOD_DARK);
        for (ry, rw) in [(0.62, 4.6), (0.85, 3.6)] {
            let y = (2.8 + mh * ry) * s;
            m.entry(MAT_BARK).or_default().tube(p.pt(-rw * s, y, mz * s), p.pt(rw * s, y, mz * s), 0.08 * s, 6, WOOD_DARK);
        }
        m.entry(MAT_BARK).or_default().tube(p.pt(0.0, (2.8 + mh) * s, mz * s), p.pt(0.0, 3.4 * s, 8.6 * s), 0.03 * s, 4, [0.3, 0.25, 0.2]);
        m.entry(MAT_BARK).or_default().tube(p.pt(0.0, (2.8 + mh) * s, mz * s), p.pt(0.0, 4.2 * s, -8.4 * s), 0.03 * s, 4, [0.3, 0.25, 0.2]);
        // Segel: 4x3-Gitter mit Bauch
        let sail = m.entry(MAT_CLOTH).or_default();
        for (top_y, bot_y, half_w) in [((2.8 + mh * 0.85), (2.8 + mh * 0.64), 3.5), ((2.8 + mh * 0.62), (2.8 + mh * 0.30), 4.5)] {
            let (gx, gy) = (4usize, 3usize);
            for iy in 0..gy {
                for ix in 0..gx {
                    let pt = |fx: f32, fy: f32| {
                        let lx = (fx * 2.0 - 1.0) * half_w;
                        let ly = bot_y + (top_y - bot_y) * fy;
                        let bulge = (1.0 - (fx * 2.0 - 1.0).powi(2)) * (fy * (1.0 - fy) * 4.0) * 0.85;
                        p.pt(lx * s, ly * s, (mz + bulge) * s)
                    };
                    let (fx0, fx1) = (ix as f32 / gx as f32, (ix + 1) as f32 / gx as f32);
                    let (fy0, fy1) = (iy as f32 / gy as f32, (iy + 1) as f32 / gy as f32);
                    sail.quad2([pt(fx0, fy0), pt(fx1, fy0), pt(fx1, fy1), pt(fx0, fy1)],
                        Vec3::new(yaw.sin(), 0.0, yaw.cos()), 1.6, [1.02, 0.99, 0.94]);
                }
            }
        }
        // Fahne
        let flag = m.entry(MAT_CLOTH).or_default();
        let top = p.pt(0.0, (2.8 + mh) * s, mz * s);
        flag.quad2([top, p.pt(1.7 * s, (2.35 + mh) * s, mz * s),
                    p.pt(1.7 * s, (1.85 + mh) * s, mz * s), p.pt(0.0, (2.1 + mh) * s, mz * s)],
            Vec3::new(yaw.cos(), 0.0, -yaw.sin()), 0.8, [0.95, 0.35, 0.32]);
    }
    // Bugspriet + Anker + Faesser an Deck
    m.entry(MAT_BARK).or_default().tube(p.pt(0.0, 3.2 * s, 8.2 * s), p.pt(0.0, 5.2 * s, 11.6 * s), 0.10 * s, 7, WOOD_DARK);
    barrel(m, p.pt(1.6 * s, 3.05 * s, -1.2 * s));
    crate_box(m, p.pt(-1.7 * s, 3.05 * s, 0.6 * s), yaw + 0.4, 1.0 * s);
    lantern(m, p.pt(0.0, 4.55 * s, -8.2 * s), yaw + std::f32::consts::PI);
}

// ---------- Instanzierte Modelle (mehrteilig je Material) ----------
pub fn pine_geometry() -> Parts {
    let mut parts = Parts::new();
    let bark = part(&mut parts, MAT_BARK);
    bark.frustum(Vec3::ZERO, 0.34, 0.16, 3.2, 9, [0.85, 0.72, 0.58]);
    for i in 0..5 {
        let a = i as f32 / 5.0 * std::f32::consts::TAU;
        bark.tube(Vec3::new(0.0, 2.2 + i as f32 * 0.55, 0.0),
            Vec3::new(a.sin() * 1.5, 2.9 + i as f32 * 0.55, a.cos() * 1.5), 0.07, 5, [0.8, 0.68, 0.54]);
    }
    let leaf = part(&mut parts, MAT_LEAVES);
    for (y, r, h, tint) in [(2.1, 2.35, 3.6, 0.72), (3.9, 1.85, 3.2, 0.82), (5.6, 1.3, 2.8, 0.92), (7.1, 0.75, 2.0, 1.02)] {
        leaf.cone(Vec3::new(0.0, y, 0.0), r, h, 11, [tint * 0.75, tint, tint * 0.78]);
    }
    parts
}
pub fn pine_lod_geometry() -> Parts {
    // Ferne Chunks: 2 Kegel statt Detail (LOD)
    let mut parts = Parts::new();
    part(&mut parts, MAT_BARK).frustum(Vec3::ZERO, 0.3, 0.18, 2.6, 6, [0.85, 0.72, 0.58]);
    let leaf = part(&mut parts, MAT_LEAVES);
    leaf.cone(Vec3::new(0.0, 2.0, 0.0), 2.3, 4.2, 7, [0.62, 0.82, 0.66]);
    leaf.cone(Vec3::new(0.0, 5.2, 0.0), 1.3, 3.4, 7, [0.7, 0.9, 0.72]);
    parts
}
pub fn oak_geometry() -> Parts {
    let mut parts = Parts::new();
    let bark = part(&mut parts, MAT_BARK);
    bark.frustum(Vec3::ZERO, 0.52, 0.30, 3.4, 10, [0.88, 0.76, 0.62]);
    for i in 0..6 {
        let a = i as f32 / 6.0 * std::f32::consts::TAU + 0.4;
        bark.tube(Vec3::new(0.0, 3.0, 0.0),
            Vec3::new(a.sin() * 2.1, 5.0 + (i % 3) as f32 * 0.5, a.cos() * 2.1), 0.13, 6, [0.84, 0.72, 0.58]);
    }
    let leaf = part(&mut parts, MAT_LEAVES);
    for (x, y, z, r, tint) in [(0.0, 6.4, 0.0, 2.9, 0.95), (-1.9, 5.4, 0.6, 2.0, 0.82), (1.9, 5.6, -0.5, 2.1, 0.88),
                               (0.5, 5.2, 1.9, 1.9, 0.78), (-0.6, 5.3, -1.9, 1.85, 0.85), (0.0, 7.9, 0.0, 2.0, 1.05)] {
        leaf.ellipsoid(Vec3::new(x, y, z), Vec3::new(r, r * 0.78, r), [tint * 0.8, tint, tint * 0.8]);
    }
    // Aepfel
    let fruit = part(&mut parts, MAT_PLASTER);
    for i in 0..10 {
        let a = i as f32 * 2.4;
        fruit.sphere(Vec3::new(a.sin() * 2.5, 5.4 + (i % 4) as f32 * 0.6, a.cos() * 2.5), 0.13, [1.15, 0.32, 0.26]);
    }
    parts
}
pub fn palm_geometry() -> Parts {
    let mut parts = Parts::new();
    let bark = part(&mut parts, MAT_BARK);
    let mut prev = Vec3::ZERO;
    for i in 1..=5 {
        let t = i as f32 / 5.0;
        let cur = Vec3::new(t * t * 1.6, t * 6.4, 0.0);
        bark.tube(prev, cur, 0.26 - t * 0.1, 8, [0.95, 0.85, 0.68]);
        prev = cur;
    }
    let top = Vec3::new(1.6, 6.4, 0.0);
    let leaf = part(&mut parts, MAT_LEAVES);
    for i in 0..9 {
        let a = i as f32 / 9.0 * std::f32::consts::TAU;
        let dir = Vec3::new(a.sin(), 0.0, a.cos());
        let mid = top + dir * 1.7 + Vec3::new(0.0, 0.75, 0.0);
        let end = top + dir * 3.4 + Vec3::new(0.0, -0.7, 0.0);
        let side = Vec3::new(dir.z, 0.0, -dir.x) * 0.34;
        leaf.quad2([top + side, top - side, mid - side * 0.7, mid + side * 0.7], Vec3::Y, 1.2, [0.62, 1.0, 0.62]);
        leaf.quad2([mid + side * 0.7, mid - side * 0.7, end, end], Vec3::Y, 1.2, [0.55, 0.92, 0.56]);
    }
    let nuts = part(&mut parts, MAT_LEATHER);
    for i in 0..4 {
        let a = i as f32 * 1.7;
        nuts.sphere(top + Vec3::new(a.sin() * 0.35, -0.3, a.cos() * 0.35), 0.19, [0.8, 0.65, 0.45]);
    }
    parts
}
pub fn rock_geometry() -> Parts {
    // Verformter Fels: Kugel mit Richtungs-Noise, flache Facetten
    let mut parts = Parts::new();
    let b = part(&mut parts, MAT_STONE);
    let (rings, seg) = (8usize, 12usize);
    let disp = |d: Vec3| 1.0 + 0.30 * (d.x * 5.1 + d.y * 3.7).sin() * (d.z * 4.3 - d.y * 2.9).cos()
        + 0.14 * (d.x * 11.0 - d.z * 9.0).sin();
    for ri in 0..rings {
        let t0 = ri as f32 / rings as f32 * std::f32::consts::PI;
        let t1 = (ri + 1) as f32 / rings as f32 * std::f32::consts::PI;
        for si in 0..seg {
            let a0 = si as f32 / seg as f32 * std::f32::consts::TAU;
            let a1 = (si + 1) as f32 / seg as f32 * std::f32::consts::TAU;
            let pt = |t: f32, a: f32| {
                let d = Vec3::new(t.sin() * a.sin(), t.cos(), t.sin() * a.cos());
                d * disp(d)
            };
            let (p0, p1, p2, p3) = (pt(t1, a0), pt(t1, a1), pt(t0, a1), pt(t0, a0));
            let n = (p1 - p0).cross(p3 - p0).normalize_or_zero();
            let shade = 0.82 + 0.3 * ((ri * 7 + si * 13) % 5) as f32 / 5.0;
            b.quad([p0, p1, p2, p3], n, 0.8, [shade, shade, shade * 1.02]);
        }
    }
    // Moospolster auf der Oberseite
    let moss = part(&mut parts, MAT_LEAVES);
    for (x, y, z, r) in [(0.3, 0.92, 0.2, 0.42), (-0.45, 0.78, -0.3, 0.34), (0.05, 1.02, -0.45, 0.3)] {
        moss.ellipsoid(Vec3::new(x, y, z), Vec3::new(r, r * 0.32, r), [0.72, 1.0, 0.72]);
    }
    parts
}
pub fn humanoid_geometry() -> Parts {
    // NPC/Spieler: Tunika (Instanzfarbe), Guertel, Kopf, Haare, Hut, Umhang, Stiefel-Ansatz.
    // Arme/Beine kommen animiert als Gliedmassen dazu.
    let mut parts = Parts::new();
    let cloth = part(&mut parts, MAT_CLOTH);
    cloth.bx_taper(Vec3::new(0.0, 0.52, 0.0), Vec3::new(0.72, 0.46, 0.0), Vec3::new(0.88, 0.52, 0.0), 0.85, 0.0, WHITE);
    cloth.cone(Vec3::new(0.0, 0.18, 0.0), 0.46, 0.55, 10, [0.92, 0.92, 0.92]); // Tunika-Saum
    cloth.bx(Vec3::new(0.0, 0.98, -0.34), Vec3::new(0.78, 1.05, 0.10), [0.72, 0.72, 0.78]); // Umhang
    cloth.ellipsoid(Vec3::new(-0.47, 1.30, 0.0), Vec3::new(0.17, 0.15, 0.17), WHITE); // Schultern
    cloth.ellipsoid(Vec3::new(0.47, 1.30, 0.0), Vec3::new(0.17, 0.15, 0.17), WHITE);
    let leather = part(&mut parts, MAT_LEATHER);
    leather.bx(Vec3::new(0.0, 0.86, 0.0), Vec3::new(0.80, 0.14, 0.54), [0.9, 0.78, 0.6]); // Guertel
    leather.bx(Vec3::new(0.34, 0.72, 0.24), Vec3::new(0.24, 0.30, 0.14), [0.85, 0.72, 0.55]); // Beutel
    let skin = part(&mut parts, MAT_PLASTER);
    skin.ellipsoid(Vec3::new(0.0, 1.62, 0.0), Vec3::new(0.235, 0.28, 0.25), SKIN); // Kopf
    skin.sphere(Vec3::new(0.0, 1.58, 0.25), 0.055, SKIN); // Nase
    skin.sphere(Vec3::new(-0.24, 1.62, 0.0), 0.06, SKIN); // Ohren
    skin.sphere(Vec3::new(0.24, 1.62, 0.0), 0.06, SKIN);
    skin.bx(Vec3::new(-0.085, 1.66, 0.235), Vec3::new(0.05, 0.05, 0.03), [0.12, 0.10, 0.10]); // Augen
    skin.bx(Vec3::new(0.085, 1.66, 0.235), Vec3::new(0.05, 0.05, 0.03), [0.12, 0.10, 0.10]);
    let hair = part(&mut parts, MAT_FUR);
    hair.ellipsoid(Vec3::new(0.0, 1.74, -0.045), Vec3::new(0.26, 0.22, 0.27), [0.62, 0.48, 0.36]); // Haare
    hair.cone(Vec3::new(0.0, 1.82, 0.0), 0.40, 0.34, 10, [0.85, 0.72, 0.5]); // Hut
    hair.cylinder(Vec3::new(0.0, 1.80, 0.0), 0.42, 0.045, 12, [0.8, 0.68, 0.47]); // Hutkrempe
    parts
}
pub fn wolf_geometry() -> Parts {
    let mut parts = Parts::new();
    let fur = part(&mut parts, MAT_FUR);
    fur.ellipsoid(Vec3::new(0.0, 0.72, -0.05), Vec3::new(0.34, 0.36, 0.72), WHITE);
    fur.ellipsoid(Vec3::new(0.0, 0.92, 0.62), Vec3::new(0.30, 0.30, 0.34), [0.95, 0.95, 0.95]); // Kopf
    fur.bx_taper(Vec3::new(0.0, 0.78, 0.88), Vec3::new(0.30, 0.30, 0.0), Vec3::new(0.16, 0.42, 0.0), 0.24, 0.0, [0.9, 0.9, 0.9]); // Schnauze
    for lx in [-0.16, 0.16] {
        fur.cone(Vec3::new(lx, 1.16, 0.52), 0.11, 0.30, 6, [0.88, 0.88, 0.88]); // Ohren
    }
    fur.tube(Vec3::new(0.0, 0.82, -0.72), Vec3::new(0.0, 0.55, -1.25), 0.11, 7, [0.92, 0.92, 0.92]); // Rute
    let dark = part(&mut parts, MAT_PLASTER);
    dark.sphere(Vec3::new(0.0, 0.90, 1.12), 0.07, [0.10, 0.09, 0.09]); // Nase
    dark.bx(Vec3::new(-0.12, 1.0, 0.92), Vec3::new(0.07, 0.07, 0.04), [1.3, 0.25, 0.15]); // Augen
    dark.bx(Vec3::new(0.12, 1.0, 0.92), Vec3::new(0.07, 0.07, 0.04), [1.3, 0.25, 0.15]);
    for i in 0..4 { // Zaehne
        dark.cone(Vec3::new(-0.09 + i as f32 * 0.06, 0.62, 1.02), 0.025, 0.12, 4, [1.05, 1.05, 1.0]);
    }
    parts
}
pub fn goblin_geometry() -> Parts {
    let mut parts = Parts::new();
    let skin = part(&mut parts, MAT_PLASTER);
    skin.bx_taper(Vec3::new(0.0, 0.45, 0.0), Vec3::new(0.62, 0.42, 0.0), Vec3::new(0.78, 0.48, 0.0), 0.72, 0.0, WHITE);
    skin.ellipsoid(Vec3::new(0.0, 1.42, 0.02), Vec3::new(0.30, 0.30, 0.30), [0.96, 0.96, 0.96]);
    skin.cone(Vec3::new(0.0, 1.30, 0.30), 0.09, 0.34, 6, [0.92, 0.92, 0.92]); // lange Nase
    for sx in [-1.0, 1.0] { // spitze Ohren
        skin.tube(Vec3::new(sx * 0.26, 1.48, 0.0), Vec3::new(sx * 0.72, 1.72, -0.05), 0.09, 6, [0.94, 0.94, 0.94]);
    }
    skin.bx(Vec3::new(-0.11, 1.48, 0.28), Vec3::new(0.07, 0.07, 0.04), [1.3, 0.3, 0.15]);
    skin.bx(Vec3::new(0.11, 1.48, 0.28), Vec3::new(0.07, 0.07, 0.04), [1.3, 0.3, 0.15]);
    let leather = part(&mut parts, MAT_LEATHER);
    leather.bx(Vec3::new(0.0, 0.78, 0.0), Vec3::new(0.70, 0.16, 0.50), [0.85, 0.72, 0.55]);
    leather.cone(Vec3::new(0.0, 0.22, 0.0), 0.42, 0.42, 9, [0.8, 0.68, 0.52]); // Lendenschurz
    let metal = part(&mut parts, MAT_METAL);
    metal.tube(Vec3::new(0.52, 0.95, 0.15), Vec3::new(0.62, 0.55, 0.55), 0.035, 5, IRON); // Dolch
    parts
}
pub fn skeleton_geometry() -> Parts {
    let mut parts = Parts::new();
    let bone = part(&mut parts, MAT_PLASTER);
    bone.ellipsoid(Vec3::new(0.0, 1.58, 0.0), Vec3::new(0.24, 0.29, 0.26), WHITE); // Schaedel
    bone.bx(Vec3::new(0.0, 1.34, 0.10), Vec3::new(0.30, 0.16, 0.28), [0.94, 0.94, 0.92]); // Kiefer
    bone.bx(Vec3::new(-0.09, 1.62, 0.235), Vec3::new(0.09, 0.11, 0.04), [0.08, 0.08, 0.10]); // Augenhoehlen
    bone.bx(Vec3::new(0.09, 1.62, 0.235), Vec3::new(0.09, 0.11, 0.04), [0.08, 0.08, 0.10]);
    bone.sphere(Vec3::new(-0.09, 1.62, 0.25), 0.035, [0.35, 0.95, 1.25]); // Geisterlichter
    bone.sphere(Vec3::new(0.09, 1.62, 0.25), 0.035, [0.35, 0.95, 1.25]);
    bone.tube(Vec3::new(0.0, 0.72, 0.0), Vec3::new(0.0, 1.38, 0.0), 0.09, 7, [0.94, 0.94, 0.92]); // Wirbelsaeule
    for i in 0..4 { // Rippen als Boegen
        let y = 1.28 - i as f32 * 0.17;
        let r = 0.34 - i as f32 * 0.03;
        for sx in [-1.0, 1.0] {
            bone.tube(Vec3::new(0.0, y, -0.05), Vec3::new(sx * r, y - 0.06, 0.10), 0.045, 5, [0.94, 0.94, 0.92]);
            bone.tube(Vec3::new(sx * r, y - 0.06, 0.10), Vec3::new(sx * r * 0.55, y - 0.14, 0.30), 0.045, 5, [0.94, 0.94, 0.92]);
        }
    }
    bone.bx(Vec3::new(0.0, 0.66, 0.0), Vec3::new(0.52, 0.20, 0.34), [0.92, 0.92, 0.90]); // Becken
    let metal = part(&mut parts, MAT_METAL);
    metal.tube(Vec3::new(0.55, 1.05, 0.1), Vec3::new(0.72, 0.45, 0.5), 0.04, 5, [0.7, 0.72, 0.78]); // Rostschwert
    parts
}
pub fn bear_geometry() -> Parts {
    let mut parts = Parts::new();
    let fur = part(&mut parts, MAT_FUR);
    fur.ellipsoid(Vec3::new(0.0, 0.85, -0.1), Vec3::new(0.55, 0.58, 0.95), WHITE);
    fur.ellipsoid(Vec3::new(0.0, 1.22, 0.42), Vec3::new(0.48, 0.42, 0.5), [0.96, 0.96, 0.96]); // Buckel
    fur.ellipsoid(Vec3::new(0.0, 1.12, 0.95), Vec3::new(0.36, 0.34, 0.38), [0.94, 0.94, 0.94]); // Kopf
    fur.ellipsoid(Vec3::new(0.0, 0.98, 1.32), Vec3::new(0.20, 0.17, 0.24), [0.85, 0.78, 0.68]); // Schnauze
    for lx in [-0.24, 0.24] {
        fur.sphere(Vec3::new(lx, 1.42, 0.82), 0.13, [0.9, 0.9, 0.9]); // runde Ohren
    }
    fur.sphere(Vec3::new(0.0, 0.95, -1.05), 0.17, [0.92, 0.92, 0.92]); // Stummelschwanz
    let dark = part(&mut parts, MAT_PLASTER);
    dark.sphere(Vec3::new(0.0, 1.04, 1.54), 0.085, [0.10, 0.09, 0.09]);
    dark.bx(Vec3::new(-0.15, 1.2, 1.28), Vec3::new(0.07, 0.07, 0.04), [1.25, 0.3, 0.15]);
    dark.bx(Vec3::new(0.15, 1.2, 1.28), Vec3::new(0.07, 0.07, 0.04), [1.25, 0.3, 0.15]);
    parts
}
pub fn horse_geometry() -> Parts {
    // Reittier mit Sattel, Zaumzeug, Maehne, Schweif (Instanzfarbe = Fell)
    let mut parts = Parts::new();
    let fur = part(&mut parts, MAT_FUR);
    fur.ellipsoid(Vec3::new(0.0, 1.32, -0.1), Vec3::new(0.42, 0.46, 1.05), WHITE); // Rumpf
    fur.ellipsoid(Vec3::new(0.0, 1.38, 0.78), Vec3::new(0.40, 0.44, 0.45), [0.97, 0.97, 0.97]); // Brust
    fur.tube(Vec3::new(0.0, 1.55, 0.95), Vec3::new(0.0, 2.25, 1.55), 0.27, 9, [0.97, 0.97, 0.97]); // Hals
    fur.bx_taper(Vec3::new(0.0, 2.02, 1.62), Vec3::new(0.42, 0.62, 0.0), Vec3::new(0.30, 0.85, 0.0), 0.42, 0.0, [0.96, 0.96, 0.96]); // Kopf
    fur.ellipsoid(Vec3::new(0.0, 2.08, 2.12), Vec3::new(0.17, 0.17, 0.24), [0.88, 0.82, 0.74]); // Maul
    for lx in [-0.15, 0.15] {
        fur.cone(Vec3::new(lx, 2.44, 1.48), 0.08, 0.30, 6, [0.94, 0.94, 0.94]); // Ohren
    }
    for (lx, lz) in [(-0.26, 0.72), (0.26, 0.72), (-0.26, -0.82), (0.26, -0.82)] {
        fur.tube(Vec3::new(lx, 1.15, lz), Vec3::new(lx, 0.12, lz), 0.115, 8, [0.95, 0.95, 0.95]); // Beine
        fur.bx(Vec3::new(lx, 0.07, lz + 0.05), Vec3::new(0.20, 0.14, 0.30), [0.35, 0.30, 0.28]); // Hufe
    }
    fur.tube(Vec3::new(0.0, 1.55, -1.12), Vec3::new(0.0, 0.55, -1.45), 0.13, 7, [0.55, 0.45, 0.38]); // Schweif
    // Maehne entlang des Halses
    for i in 0..6 {
        let t = i as f32 / 5.0;
        fur.ellipsoid(Vec3::new(0.0, 1.72 + t * 0.72, 0.78 + t * 0.62), Vec3::new(0.10, 0.30, 0.24), [0.5, 0.42, 0.35]);
    }
    let leather = part(&mut parts, MAT_LEATHER);
    leather.bx(Vec3::new(0.0, 1.82, -0.05), Vec3::new(0.78, 0.16, 0.95), [0.95, 0.8, 0.62]); // Sattel
    leather.bx(Vec3::new(0.0, 1.98, -0.42), Vec3::new(0.62, 0.22, 0.14), [0.9, 0.75, 0.58]); // Sattelknauf hinten
    leather.bx(Vec3::new(0.0, 1.95, 0.34), Vec3::new(0.55, 0.18, 0.12), [0.9, 0.75, 0.58]);
    leather.torus(Vec3::new(0.0, 1.30, -0.05), 0.52, 0.045, 0.0, [0.85, 0.7, 0.52]); // Bauchgurt
    let cloth = part(&mut parts, MAT_CLOTH);
    cloth.bx(Vec3::new(0.0, 1.66, -0.05), Vec3::new(0.92, 0.10, 1.15), [0.85, 0.42, 0.40]); // Satteldecke
    let dark = part(&mut parts, MAT_PLASTER);
    dark.bx(Vec3::new(-0.20, 2.28, 1.86), Vec3::new(0.06, 0.06, 0.05), [0.10, 0.09, 0.09]);
    dark.bx(Vec3::new(0.20, 2.28, 1.86), Vec3::new(0.06, 0.06, 0.05), [0.10, 0.09, 0.09]);
    parts
}
pub fn sword_geometry() -> Parts {
    // Klinge zeigt +z, Griff bei z<0; Instanz transformiert in die Hand.
    let mut parts = Parts::new();
    let metal = part(&mut parts, MAT_METAL);
    metal.bx_taper(Vec3::new(0.0, -0.035, 0.12), Vec3::new(0.085, 1.05, 0.0), Vec3::new(0.012, 0.10, 0.0), 0.07, 0.0, [1.15, 1.18, 1.25]);
    metal.bx(Vec3::new(0.0, 0.0, 0.10), Vec3::new(0.34, 0.055, 0.09), GOLD); // Parierstange
    metal.sphere(Vec3::new(0.0, 0.0, -0.30), 0.075, GOLD); // Knauf
    let leather = part(&mut parts, MAT_LEATHER);
    leather.tube(Vec3::new(0.0, 0.0, -0.24), Vec3::new(0.0, 0.0, 0.06), 0.045, 8, [0.85, 0.7, 0.55]);
    parts
}
pub fn shield_geometry() -> Parts {
    let mut parts = Parts::new();
    let wood = part(&mut parts, MAT_PLANKS);
    wood.ellipsoid(Vec3::ZERO, Vec3::new(0.42, 0.55, 0.09), [0.95, 0.88, 0.78]);
    let metal = part(&mut parts, MAT_METAL);
    metal.torus(Vec3::new(0.0, 0.0, 0.05), 0.46, 0.045, 0.0, IRON);
    metal.sphere(Vec3::new(0.0, 0.0, 0.10), 0.14, IRON); // Schildbuckel
    let cloth = part(&mut parts, MAT_CLOTH);
    cloth.bx(Vec3::new(0.0, 0.0, 0.085), Vec3::new(0.16, 0.95, 0.03), [0.9, 0.38, 0.34]); // Wappenstreifen
    cloth.bx(Vec3::new(0.0, 0.12, 0.085), Vec3::new(0.72, 0.16, 0.03), [0.9, 0.38, 0.34]);
    parts
}
pub fn limb_geometry() -> Parts {
    // Animiertes Glied: Kapsel mit Hand/Fuss, Ursprung oben, zeigt -y.
    let mut parts = Parts::new();
    let cloth = part(&mut parts, MAT_CLOTH);
    cloth.frustum(Vec3::new(0.0, -0.55, 0.0), 0.085, 0.115, 0.55, 8, WHITE);
    cloth.sphere(Vec3::new(0.0, -0.58, 0.02), 0.095, [0.96, 0.9, 0.85]);
    parts
}
pub fn chest_geometry() -> Parts {
    let mut parts = Parts::new();
    let wood = part(&mut parts, MAT_PLANKS);
    wood.bx(Vec3::new(0.0, 0.28, 0.0), Vec3::new(0.85, 0.56, 0.60), WOOD);
    wood.bx_taper(Vec3::new(0.0, 0.56, 0.0), Vec3::new(0.85, 0.60, 0.0), Vec3::new(0.62, 0.42, 0.0), 0.30, 0.0, WOOD_DARK);
    let metal = part(&mut parts, MAT_METAL);
    for lx in [-0.30, 0.30] {
        metal.bx(Vec3::new(lx, 0.45, 0.0), Vec3::new(0.10, 0.92, 0.64), IRON);
    }
    metal.bx(Vec3::new(0.0, 0.52, 0.32), Vec3::new(0.20, 0.26, 0.08), GOLD); // Schloss
    parts
}
pub fn herb_geometry() -> Parts {
    let mut parts = Parts::new();
    let leaf = part(&mut parts, MAT_LEAVES);
    for i in 0..7 {
        let a = i as f32 / 7.0 * std::f32::consts::TAU;
        leaf.tube(Vec3::ZERO, Vec3::new(a.sin() * 0.34, 0.62, a.cos() * 0.34), 0.035, 5, [0.7, 1.05, 0.7]);
        leaf.ellipsoid(Vec3::new(a.sin() * 0.38, 0.68, a.cos() * 0.38), Vec3::new(0.13, 0.07, 0.13), [0.75, 1.1, 0.75]);
    }
    part(&mut parts, MAT_PLASTER).sphere(Vec3::new(0.0, 0.88, 0.0), 0.16, [1.1, 0.55, 0.95]);
    parts
}
pub fn editor_house_geometry() -> Parts {
    let mut parts = Parts::new();
    let wall = part(&mut parts, MAT_PLASTER);
    wall.bx(Vec3::new(0.0, 1.8, 0.0), Vec3::new(6.0, 3.6, 5.0), [1.0, 0.96, 0.88]);
    let timber = part(&mut parts, MAT_BARK);
    for lx in [-2.95, -1.0, 1.0, 2.95] {
        timber.bx(Vec3::new(lx, 1.8, 2.52), Vec3::new(0.24, 3.6, 0.10), WOOD_DARK);
    }
    timber.bx(Vec3::new(0.0, 3.45, 2.52), Vec3::new(6.1, 0.26, 0.10), WOOD_DARK);
    timber.bx(Vec3::new(0.0, 0.25, 2.52), Vec3::new(6.1, 0.3, 0.10), WOOD_DARK);
    part(&mut parts, MAT_ROOF).roof(Vec3::ZERO, 6.0, 5.0, 3.6, 2.3, true, [0.98, 0.66, 0.52]);
    let door = part(&mut parts, MAT_PLANKS);
    door.bx(Vec3::new(0.0, 1.05, 2.56), Vec3::new(1.15, 2.1, 0.12), WOOD_DARK);
    for lx in [-1.9, 1.9] {
        door.bx(Vec3::new(lx, 2.2, 2.56), Vec3::new(1.0, 1.2, 0.10), GLOW);
    }
    parts
}
pub fn cloud_geometry() -> Parts {
    // Weiche Wolke aus mehreren Kugeln statt einer flachen Scheibe.
    let mut parts = Parts::new();
    let b = part(&mut parts, MAT_PLASTER);
    for (x, y, z, r) in [(0.0, 0.0, 0.0, 1.0), (-0.85, -0.12, 0.15, 0.72), (0.85, -0.10, -0.1, 0.78),
                         (-0.35, 0.28, -0.3, 0.66), (0.4, 0.30, 0.28, 0.62), (0.0, -0.22, 0.55, 0.7)] {
        b.ellipsoid(Vec3::new(x, y, z), Vec3::new(r, r * 0.52, r * 0.8), WHITE);
    }
    parts
}
pub fn fireball_geometry() -> Parts {
    let mut parts = Parts::new();
    let b = part(&mut parts, MAT_PLASTER);
    b.sphere(Vec3::ZERO, 0.32, [1.45, 0.85, 0.35]);
    b.sphere(Vec3::new(0.1, 0.08, -0.12), 0.20, [1.45, 1.15, 0.55]);
    parts
}
// ---------- Editor-Bauplaene v0.7 ----------
fn wrap(f: impl FnOnce(&mut HashMap<usize, Builder>)) -> Parts {
    let mut m = HashMap::new(); f(&mut m); m.into_iter().collect()
}
pub fn editor_wall_geometry() -> Parts { wrap(|m| {
    let s=m.entry(MAT_STONE).or_default();
    s.bx(Vec3::new(0.0,2.2,0.0),Vec3::new(8.0,4.4,1.2),[0.95,0.95,0.97]);
    s.bx(Vec3::new(0.0,4.65,0.0),Vec3::new(8.3,0.5,1.7),[0.9,0.9,0.93]);
    for x in [-3.4,-1.7,0.0,1.7,3.4] { s.bx(Vec3::new(x,5.25,0.55),Vec3::new(0.9,0.75,0.45),[0.92,0.92,0.95]); }
    m.entry(MAT_CLOTH).or_default().bx(Vec3::new(0.0,2.8,0.68),Vec3::new(1.4,2.4,0.08),[0.75,0.25,0.3]);
})}
pub fn editor_tower_geometry() -> Parts { wrap(|m| {
    m.entry(MAT_STONE).or_default().frustum(Vec3::ZERO,2.5,2.0,9.0,14,[0.95,0.95,0.97]);
    m.entry(MAT_STONE).or_default().cylinder(Vec3::new(0.0,9.2,0.0),2.65,0.55,14,[0.9,0.9,0.93]);
    m.entry(MAT_ROOF).or_default().cone(Vec3::new(0.0,9.45,0.0),2.9,3.2,14,[0.72,0.42,0.36]);
    m.entry(MAT_PLASTER).or_default().bx(Vec3::new(0.0,6.8,2.18),Vec3::new(0.8,1.2,0.12),GLOW);
    m.entry(MAT_PLANKS).or_default().bx(Vec3::new(0.0,1.25,2.42),Vec3::new(1.2,2.5,0.14),WOOD_DARK);
})}
pub fn editor_gate_geometry() -> Parts { wrap(|m| {
    for x in [-3.2,3.2] {
        m.entry(MAT_STONE).or_default().bx(Vec3::new(x,3.0,0.0),Vec3::new(1.7,6.0,1.7),[0.95,0.95,0.97]);
        m.entry(MAT_ROOF).or_default().cone(Vec3::new(x,6.0,0.0),1.45,1.7,4,[0.75,0.45,0.38]);
    }
    m.entry(MAT_STONE).or_default().bx(Vec3::new(0.0,5.65,0.0),Vec3::new(8.2,1.1,1.5),[0.92,0.92,0.95]);
    m.entry(MAT_METAL).or_default().bx(Vec3::new(0.0,4.9,0.0),Vec3::new(4.8,0.18,0.18),IRON);
    for x in [-2.0,-1.0,0.0,1.0,2.0] { m.entry(MAT_METAL).or_default().bx(Vec3::new(x,4.35,0.0),Vec3::new(0.12,1.0,0.12),IRON); }
})}
pub fn editor_shrine_geometry() -> Parts { wrap(|m| {
    m.entry(MAT_MARBLE).or_default().cylinder(Vec3::new(0.0,0.25,0.0),2.6,0.5,18,[0.97,0.97,0.99]);
    for i in 0..6 { let a=i as f32/6.0*std::f32::consts::TAU;
        m.entry(MAT_MARBLE).or_default().frustum(Vec3::new(a.sin()*2.0,0.5,a.cos()*2.0),0.28,0.22,3.4,10,[0.95,0.95,0.98]); }
    m.entry(MAT_MARBLE).or_default().cylinder(Vec3::new(0.0,4.05,0.0),2.75,0.45,18,[0.96,0.96,0.98]);
    m.entry(MAT_ROOF).or_default().cone(Vec3::new(0.0,4.28,0.0),2.95,1.8,18,[0.55,0.65,0.9]);
    crystal(m,Vec3::new(0.0,0.5,0.0),[0.55,0.95,1.35],0.9);
})}
pub fn editor_lantern_geometry() -> Parts { wrap(|m| lantern(m,Vec3::ZERO,0.0)) }
pub fn editor_stall_geometry() -> Parts { wrap(|m| stall(m,Vec3::ZERO,0.0,[0.85,0.35,0.3],3)) }
pub fn editor_fence_geometry() -> Parts { wrap(|m| fence(m,Vec3::new(-4.0,0.0,0.0),Vec3::new(4.0,0.0,0.0))) }
pub fn editor_well_geometry() -> Parts { wrap(|m| well(m,Vec3::ZERO,0.0)) }
pub fn editor_statue_geometry() -> Parts { wrap(|m| statue(m,Vec3::ZERO,0.0)) }
pub fn editor_ship_geometry() -> Parts { wrap(|m| ship(m,Vec3::ZERO,0.0,0.65)) }
pub fn editor_path_geometry() -> Parts { wrap(|m| {
    m.entry(MAT_COBBLE).or_default().bx(Vec3::new(0.0,0.06,0.0),Vec3::new(4.2,0.12,6.0),[1.0,1.0,1.0]);
})}
pub fn editor_collider_geometry() -> Parts { wrap(|m| {
    m.entry(MAT_PLASTER).or_default().bx(Vec3::new(0.0,1.5,0.0),Vec3::new(3.0,3.0,3.0),[1.35,0.35,0.3]);
})}
