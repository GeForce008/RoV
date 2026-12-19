//! Detaillierte, organische 3D-Modelle fuer Auralis Rust.
//! Alle Modelle prozedural aus gerundeten Lofts, gebogenen Pfaden und
//! unregelmaessigen Blatt-/Wolkenclustern gebaut (eigene Arbeit, CC0).
//! Keine Blockfiguren: Koerper, Baeume und Gebaeude haben runde Querschnitte,
//! weiche Uebergaenge und Farbvariation. Mehrteilig je PBR-Material.
//! Oeffentliche API und Modell-Urspruenge/-Ausrichtungen sind unveraendert.
use crate::*;
use glam::Vec3;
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
    fn dir(&self, lx: f32, ly: f32, lz: f32) -> Vec3 {
        let (s, co) = (self.yaw.sin(), self.yaw.cos());
        Vec3::new(lx * co + lz * s, ly, -lx * s + lz * co)
    }
}

const WOOD_DARK: [f32; 3] = [0.55, 0.42, 0.30];
const WOOD: [f32; 3] = [0.88, 0.76, 0.60];
const WOOD_PALE: [f32; 3] = [0.98, 0.88, 0.72];
const IRON: [f32; 3] = [0.72, 0.75, 0.82];
const IRON_DARK: [f32; 3] = [0.38, 0.40, 0.46];
const GOLD: [f32; 3] = [1.18, 0.90, 0.40];
const GLOW: [f32; 3] = [1.42, 1.02, 0.52];
const SKIN: [f32; 3] = [0.98, 0.80, 0.66];
const WHITE: [f32; 3] = [1.0, 1.0, 1.0];
const STONE: [f32; 3] = [0.88, 0.88, 0.90];
const STONE_DARK: [f32; 3] = [0.68, 0.69, 0.73];

fn shade(c: [f32; 3], f: f32) -> [f32; 3] { [c[0] * f, c[1] * f, c[2] * f] }
fn mixc(a: [f32; 3], b: [f32; 3], t: f32) -> [f32; 3] {
    [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
}
/// Deterministische 0..1-Variation (kein Zufall, Modelle bleiben stabil).
fn hash01(n: f32) -> f32 { let v = (n * 127.1 + 311.7).sin() * 43758.5453; v - v.floor() }
fn vary(c: [f32; 3], seed: f32, amount: f32) -> [f32; 3] {
    shade(c, 1.0 - amount + hash01(seed) * amount * 2.0)
}

// ---------- Organische Grundformen ----------

/// Gerundetes Ellipsoid mit echten Pol-Faechern (keine degenerierten Quads),
/// optionaler unregelmaessiger Oberflaeche und Farbvariation je Facette.
/// `bands` = Breitengrade, `seg` = Laengengrade. Dreiecke: seg*(2*bands-2).
fn ell(b: &mut Builder, c: Vec3, r: Vec3, bands: usize, seg: usize, color: [f32; 3], seed: f32, rough: f32) {
    let bands = bands.max(2); let seg = seg.max(5);
    let pt = |t: f32, a: f32| -> Vec3 {
        let d = Vec3::new(t.sin() * a.sin(), t.cos(), t.sin() * a.cos());
        let wobble = 1.0 + rough * ((d.x * 4.7 + seed).sin() * (d.z * 3.9 - seed * 0.7).cos()
            + 0.55 * (d.y * 6.3 + d.x * 2.1 + seed * 1.3).sin());
        c + Vec3::new(d.x * r.x, d.y * r.y, d.z * r.z) * wobble
    };
    let nrm = |p: Vec3| Vec3::new((p.x - c.x) / (r.x * r.x).max(1e-5),
        (p.y - c.y) / (r.y * r.y).max(1e-5), (p.z - c.z) / (r.z * r.z).max(1e-5)).normalize_or_zero();
    // Nordpol-Faecher
    let top = pt(0.0, 0.0);
    for si in 0..seg {
        let a0 = si as f32 / seg as f32 * std::f32::consts::TAU;
        let a1 = (si + 1) as f32 / seg as f32 * std::f32::consts::TAU;
        let t1 = std::f32::consts::PI / bands as f32;
        let (p0, p1) = (pt(t1, a0), pt(t1, a1));
        b.tri([top, p0, p1], nrm((top + p0 + p1) / 3.0), vary(color, seed + si as f32 * 1.7, 0.05));
    }
    for ri in 1..bands - 1 {
        let t0 = ri as f32 / bands as f32 * std::f32::consts::PI;
        let t1 = (ri + 1) as f32 / bands as f32 * std::f32::consts::PI;
        for si in 0..seg {
            let a0 = si as f32 / seg as f32 * std::f32::consts::TAU;
            let a1 = (si + 1) as f32 / seg as f32 * std::f32::consts::TAU;
            let quad = [pt(t1, a0), pt(t1, a1), pt(t0, a1), pt(t0, a0)];
            let mid = (quad[0] + quad[2]) * 0.5;
            b.quad(quad, nrm(mid), 0.45, vary(color, seed + ri as f32 * 13.1 + si as f32 * 2.3, 0.06));
        }
    }
    // Suedpol-Faecher
    let bot = pt(std::f32::consts::PI, 0.0);
    let t0 = (bands - 1) as f32 / bands as f32 * std::f32::consts::PI;
    for si in 0..seg {
        let a0 = si as f32 / seg as f32 * std::f32::consts::TAU;
        let a1 = (si + 1) as f32 / seg as f32 * std::f32::consts::TAU;
        let (p0, p1) = (pt(t0, a0), pt(t0, a1));
        b.tri([bot, p1, p0], nrm((bot + p0 + p1) / 3.0), vary(color, seed + 40.0 + si as f32 * 1.9, 0.05));
    }
}
fn ball(b: &mut Builder, c: Vec3, r: f32, color: [f32; 3]) {
    ell(b, c, Vec3::splat(r), 4, 8, color, c.x * 3.1 + c.y, 0.0);
}
/// Unregelmaessiges Blattcluster: abgeflachtes, verwackeltes Ellipsoid.
fn leaf_cluster(b: &mut Builder, c: Vec3, r: Vec3, color: [f32; 3], seed: f32) {
    ell(b, c, r, 4, 7, color, seed, 0.16);
}

/// Gebogener, verjuengter Pfad (Ast, Hals, Schwanz, Seil, Gelaender ...).
/// Punkte mit zugehoerigen Radien, runde Endkappen.
fn path(b: &mut Builder, pts: &[Vec3], radii: &[f32], seg: usize, color: [f32; 3]) {
    if pts.len() < 2 { return; }
    let seg = seg.max(4);
    let mut rings: Vec<Vec<Vec3>> = Vec::with_capacity(pts.len());
    let mut u = Vec3::X;
    for i in 0..pts.len() {
        let tangent = if i == 0 { pts[1] - pts[0] }
            else if i == pts.len() - 1 { pts[i] - pts[i - 1] }
            else { pts[i + 1] - pts[i - 1] };
        let tangent = tangent.normalize_or_zero();
        if (u - tangent * u.dot(tangent)).length_squared() < 0.01 {
            u = if tangent.y.abs() > 0.9 { Vec3::X } else { Vec3::Y };
        }
        u = (u - tangent * u.dot(tangent)).normalize_or_zero();
        let v = tangent.cross(u);
        let r = radii.get(i).copied().unwrap_or(*radii.last().unwrap_or(&0.05));
        let mut ring = Vec::with_capacity(seg);
        for si in 0..seg {
            let a = si as f32 / seg as f32 * std::f32::consts::TAU;
            ring.push(pts[i] + (u * a.cos() + v * a.sin()) * r);
        }
        rings.push(ring);
    }
    for i in 0..rings.len() - 1 {
        for si in 0..seg {
            let sj = (si + 1) % seg;
            let quad = [rings[i][si], rings[i][sj], rings[i + 1][sj], rings[i + 1][si]];
            let n = ((quad[0] + quad[2]) * 0.5 - (pts[i] + pts[i + 1]) * 0.5).normalize_or_zero();
            b.quad(quad, n, 0.4, vary(color, i as f32 * 7.3 + si as f32 * 1.3, 0.045));
        }
    }
    // Endkappen (nur wenn Radius sichtbar)
    let cap_radii = [radii.first().copied().unwrap_or(0.0), radii.last().copied().unwrap_or(0.0)];
    for (idx, (ring, center, flip)) in [(&rings[0], pts[0], true), (rings.last().unwrap(), *pts.last().unwrap(), false)].into_iter().enumerate() {
        if cap_radii[idx] < 0.085 { continue; }
        for si in 0..seg {
            let sj = (si + 1) % seg;
            let tri = if flip { [center, ring[sj], ring[si]] } else { [center, ring[si], ring[sj]] };
            let n = ((ring[si] + ring[sj]) * 0.5 - center).normalize_or_zero();
            b.tri(tri, n, shade(color, 0.92));
        }
    }
}

/// Elliptischer Loft entlang Y: Abschnitte (y, rx, rz, z-Versatz).
/// Fuer Torso, Kleid, Turm, Hut, Flamme, Saeule.
fn loft_y(b: &mut Builder, c: Vec3, sections: &[(f32, f32, f32, f32)], seg: usize, color: [f32; 3], cap: bool) {
    if sections.len() < 2 { return; }
    let seg = seg.max(6);
    let pt = |s: &(f32, f32, f32, f32), a: f32| Vec3::new(c.x + s.1 * a.sin(), c.y + s.0, c.z + s.3 + s.2 * a.cos());
    for w in sections.windows(2) {
        for si in 0..seg {
            let a0 = si as f32 / seg as f32 * std::f32::consts::TAU;
            let a1 = (si + 1) as f32 / seg as f32 * std::f32::consts::TAU;
            let quad = [pt(&w[0], a0), pt(&w[0], a1), pt(&w[1], a1), pt(&w[1], a0)];
            let am = (a0 + a1) * 0.5;
            let n = Vec3::new(am.sin(), (w[0].1 - w[1].1) / (w[1].0 - w[0].0).abs().max(0.05) * 0.6, am.cos()).normalize_or_zero();
            b.quad(quad, n, 0.55, vary(color, w[0].0 * 9.1 + si as f32 * 1.37, 0.04));
        }
    }
    if cap {
        let (first, last) = (sections[0], *sections.last().unwrap());
        for si in 0..seg {
            let a0 = si as f32 / seg as f32 * std::f32::consts::TAU;
            let a1 = (si + 1) as f32 / seg as f32 * std::f32::consts::TAU;
            if first.1 > 0.02 {
                b.tri([Vec3::new(c.x, c.y + first.0, c.z + first.3), pt(&first, a1), pt(&first, a0)], -Vec3::Y, shade(color, 0.9));
            }
            if last.1 > 0.02 {
                b.tri([Vec3::new(c.x, c.y + last.0, c.z + last.3), pt(&last, a0), pt(&last, a1)], Vec3::Y, shade(color, 0.96));
            }
        }
    }
}

/// Elliptischer Loft entlang Z: Abschnitte (z, cy, rx, ry), hinten -> vorne.
/// Fuer Tierkoerper, Koepfe, Schiffsrumpf, Klinge.
fn loft_z(b: &mut Builder, sections: &[(f32, f32, f32, f32)], seg: usize, color: [f32; 3]) {
    if sections.len() < 2 { return; }
    let seg = seg.max(6);
    let pt = |s: &(f32, f32, f32, f32), a: f32| Vec3::new(s.2 * a.sin(), s.1 + s.3 * a.cos(), s.0);
    for w in sections.windows(2) {
        for si in 0..seg {
            let a0 = si as f32 / seg as f32 * std::f32::consts::TAU;
            let a1 = (si + 1) as f32 / seg as f32 * std::f32::consts::TAU;
            let quad = [pt(&w[0], a0), pt(&w[1], a0), pt(&w[1], a1), pt(&w[0], a1)];
            let am = (a0 + a1) * 0.5;
            let n = Vec3::new(am.sin(), am.cos(), (w[0].2 - w[1].2) * 0.5).normalize_or_zero();
            b.quad(quad, n, 0.55, vary(color, w[0].0 * 7.7 + si as f32 * 1.53, 0.04));
        }
    }
    let (first, last) = (sections[0], *sections.last().unwrap());
    for si in 0..seg {
        let a0 = si as f32 / seg as f32 * std::f32::consts::TAU;
        let a1 = (si + 1) as f32 / seg as f32 * std::f32::consts::TAU;
        if first.2 > 0.02 {
            b.tri([Vec3::new(0.0, first.1, first.0), pt(&first, a0), pt(&first, a1)], -Vec3::Z, shade(color, 0.92));
        }
        if last.2 > 0.02 {
            b.tri([Vec3::new(0.0, last.1, last.0), pt(&last, a1), pt(&last, a0)], Vec3::Z, shade(color, 0.96));
        }
    }
}

/// Geschlossener Ring um die Y-Achse (Guertel, Fassreifen, Halsband, Kranz)
/// als gerundetes Band.
fn ring_y(b: &mut Builder, c: Vec3, rx: f32, rz: f32, tube_r: f32, seg: usize, color: [f32; 3]) {
    loft_y(b, c, &[(-tube_r, rx, rz, 0.0), (0.0, rx + tube_r * 0.7, rz + tube_r * 0.7, 0.0),
                   (tube_r, rx, rz, 0.0)], seg, color, false);
}

/// Gerundete Box (Superellipsoid): Sack, Stein, Sattel, Kissen, Truhe.
/// `exp` < 1 macht es kantiger, bleibt aber immer rund.
fn rounded_box(b: &mut Builder, c: Vec3, half: Vec3, yaw: f32, color: [f32; 3], exp: f32) {
    let (bands, seg) = (4usize, 9usize);
    let (sn, cs) = (yaw.sin(), yaw.cos());
    let pt = |t: f32, a: f32| -> Vec3 {
        let d = Vec3::new(t.sin() * a.sin(), t.cos(), t.sin() * a.cos());
        let shaped = Vec3::new(
            d.x.signum() * d.x.abs().powf(exp) * half.x,
            d.y.signum() * d.y.abs().powf(exp) * half.y,
            d.z.signum() * d.z.abs().powf(exp) * half.z);
        c + Vec3::new(shaped.x * cs + shaped.z * sn, shaped.y, -shaped.x * sn + shaped.z * cs)
    };
    let top = pt(0.0, 0.0);
    let t1 = std::f32::consts::PI / bands as f32;
    for si in 0..seg {
        let a0 = si as f32 / seg as f32 * std::f32::consts::TAU;
        let a1 = (si + 1) as f32 / seg as f32 * std::f32::consts::TAU;
        let (p0, p1) = (pt(t1, a0), pt(t1, a1));
        b.tri([top, p0, p1], Vec3::Y, vary(color, si as f32 * 1.71, 0.04));
    }
    for ri in 1..bands - 1 {
        let t0 = ri as f32 / bands as f32 * std::f32::consts::PI;
        let t1 = (ri + 1) as f32 / bands as f32 * std::f32::consts::PI;
        for si in 0..seg {
            let a0 = si as f32 / seg as f32 * std::f32::consts::TAU;
            let a1 = (si + 1) as f32 / seg as f32 * std::f32::consts::TAU;
            let quad = [pt(t1, a0), pt(t1, a1), pt(t0, a1), pt(t0, a0)];
            let n = (((quad[0] + quad[2]) * 0.5 - c) / half.max(Vec3::splat(0.01))).normalize_or_zero();
            b.quad(quad, n, 0.5, vary(color, ri as f32 * 11.3 + si as f32 * 1.71, 0.04));
        }
    }
    let bot = pt(std::f32::consts::PI, 0.0);
    let t0 = (bands - 1) as f32 / bands as f32 * std::f32::consts::PI;
    for si in 0..seg {
        let a0 = si as f32 / seg as f32 * std::f32::consts::TAU;
        let a1 = (si + 1) as f32 / seg as f32 * std::f32::consts::TAU;
        let (p0, p1) = (pt(t0, a0), pt(t0, a1));
        b.tri([bot, p1, p0], -Vec3::Y, vary(color, 40.0 + si as f32 * 1.71, 0.04));
    }
}

/// Prisma mit abgerundeten Ecken und leichter Bauchung (Hauswand, Mauer, Podest).
/// Ringe: (y, Skalierung). Mittelpunkt c, Halbmesser hx/hz, Eckenradius cr.
fn prism_rounded(b: &mut Builder, c: Vec3, hx: f32, hz: f32, cr: f32, rings: &[(f32, f32)], yaw: f32, color: [f32; 3]) {
    let cr = cr.min(hx).min(hz);
    let mut perimeter: Vec<(f32, f32)> = Vec::new();
    // Umfang: Front links->rechts, rechte Seite nach hinten, Rueckseite, linke Seite.
    for (cx, cz, a0) in [(hx - cr, hz - cr, 0.0f32), (hx - cr, -(hz - cr), std::f32::consts::FRAC_PI_2),
                          (-(hx - cr), -(hz - cr), std::f32::consts::PI), (-(hx - cr), hz - cr, 3.0 * std::f32::consts::FRAC_PI_2)] {
        for i in 0..4 {
            let a = a0 + i as f32 / 4.0 * std::f32::consts::FRAC_PI_2;
            perimeter.push((cx + cr * a.sin(), cz + cr * a.cos()));
        }
    }
    let (sn, cs) = (yaw.sin(), yaw.cos());
    let pt = |p: (f32, f32), y: f32, s: f32| Vec3::new(
        c.x + (p.0 * s) * cs + (p.1 * s) * sn, c.y + y, c.z - (p.0 * s) * sn + (p.1 * s) * cs);
    let n = perimeter.len();
    for w in rings.windows(2) {
        for i in 0..n {
            let j = (i + 1) % n;
            let quad = [pt(perimeter[i], w[0].0, w[0].1), pt(perimeter[j], w[0].0, w[0].1),
                        pt(perimeter[j], w[1].0, w[1].1), pt(perimeter[i], w[1].0, w[1].1)];
            let mid = (quad[0] + quad[2]) * 0.5;
            let normal = Vec3::new(mid.x - c.x, 0.0, mid.z - c.z).normalize_or_zero();
            b.quad(quad, normal, 0.9, vary(color, w[0].0 * 5.3 + i as f32 * 2.17, 0.05));
        }
    }
    if let (Some(first), Some(last)) = (rings.first(), rings.last()) {
        for i in 0..n {
            let j = (i + 1) % n;
            b.tri([Vec3::new(c.x, c.y + last.0, c.z), pt(perimeter[i], last.0, last.1), pt(perimeter[j], last.0, last.1)],
                Vec3::Y, shade(color, 0.95));
            b.tri([Vec3::new(c.x, c.y + first.0, c.z), pt(perimeter[j], first.0, first.1), pt(perimeter[i], first.0, first.1)],
                -Vec3::Y, shade(color, 0.88));
        }
    }
}

/// Rundbogen-Platte (Tuer, Fenster): Breite w, Hoehe h inkl. Bogen, Tiefe d.
/// `c` = Mitte der Unterkante, Front zeigt lokal +z, gedreht um yaw.
fn arch_panel(b: &mut Builder, c: Vec3, w: f32, h: f32, d: f32, yaw: f32, color: [f32; 3]) {
    let r = w * 0.5;
    let spring = (h - r).max(0.1);
    let mut outline: Vec<(f32, f32)> = vec![(-r, 0.0), (r, 0.0), (r, spring)];
    for i in 1..5 {
        let a = i as f32 / 5.0 * std::f32::consts::PI;
        outline.push((r * a.cos(), spring + r * a.sin()));
    }
    outline.push((-r, spring));
    let (sn, cs) = (yaw.sin(), yaw.cos());
    let pt = |p: (f32, f32), lz: f32| Vec3::new(c.x + p.0 * cs + lz * sn, c.y + p.1, c.z - p.0 * sn + lz * cs);
    let front_n = Vec3::new(sn, 0.0, cs);
    let centroid = (0.0, h * 0.42);
    let n = outline.len();
    for i in 0..n {
        let j = (i + 1) % n;
        b.tri([pt(centroid, d * 0.5), pt(outline[i], d * 0.5), pt(outline[j], d * 0.5)], front_n, vary(color, i as f32 * 3.7, 0.03));
        b.tri([pt(centroid, -d * 0.5), pt(outline[j], -d * 0.5), pt(outline[i], -d * 0.5)], -front_n, shade(color, 0.9));
        let side_n = Vec3::new((outline[j].1 - outline[i].1) * cs, -(outline[j].0 - outline[i].0),
            -(outline[j].1 - outline[i].1) * sn).normalize_or_zero();
        b.quad([pt(outline[i], -d * 0.5), pt(outline[j], -d * 0.5), pt(outline[j], d * 0.5), pt(outline[i], d * 0.5)],
            side_n, 0.35, shade(color, 0.94));
    }
}

/// Gebogenes Blatt / Grashalm / Farnwedel als verjuengter, beidseitiger Streifen.
/// Von `base` ueber `mid` nach `tip`, Breite w0 -> 0.
fn blade(b: &mut Builder, base: Vec3, mid: Vec3, tip: Vec3, w0: f32, side: Vec3, color: [f32; 3]) {
    let side = side.normalize_or_zero();
    let steps = 3usize;
    let mut prev: Option<(Vec3, Vec3)> = None;
    for i in 0..=steps {
        let t = i as f32 / steps as f32;
        let p = base * (1.0 - t) * (1.0 - t) + mid * 2.0 * (1.0 - t) * t + tip * t * t;
        let w = w0 * (1.0 - t * 0.92) * 0.5;
        let cur = (p - side * w, p + side * w);
        if let Some((pl, pr)) = prev {
            let n = (pr - pl).cross(cur.0 - pl).normalize_or_zero();
            b.quad2([pl, pr, cur.1, cur.0], n, 0.35, vary(color, t * 17.0 + base.x, 0.07));
        }
        prev = Some(cur);
    }
}

/// Wellenfoermige Stoffflaeche (Baldachin, Banner, Umhang, Segel-Ersatz).
/// Gitter ueber vier Eckpunkten mit Bauchung/Wellen in Normalenrichtung.
fn cloth_grid(b: &mut Builder, corners: [Vec3; 4], nx: usize, ny: usize, wave: f32, color: [f32; 3], stripes: Option<[f32; 3]>) {
    let nrm = (corners[1] - corners[0]).cross(corners[3] - corners[0]).normalize_or_zero();
    let pt = |fx: f32, fy: f32| {
        let top = corners[3] * (1.0 - fx) + corners[2] * fx;
        let bot = corners[0] * (1.0 - fx) + corners[1] * fx;
        let bulge = (fx * std::f32::consts::PI).sin() * (fy * std::f32::consts::PI).sin();
        let ripple = (fx * 9.0 + fy * 3.0).sin() * 0.35 + (fy * 7.0).sin() * 0.2;
        bot * (1.0 - fy) + top * fy + nrm * wave * (bulge + ripple * 0.4)
    };
    for iy in 0..ny {
        for ix in 0..nx {
            let (fx0, fx1) = (ix as f32 / nx as f32, (ix + 1) as f32 / nx as f32);
            let (fy0, fy1) = (iy as f32 / ny as f32, (iy + 1) as f32 / ny as f32);
            let col = match stripes {
                Some(s) if ix % 2 == 1 => s,
                _ => color,
            };
            b.quad2([pt(fx0, fy0), pt(fx1, fy0), pt(fx1, fy1), pt(fx0, fy1)], nrm, 0.8,
                vary(col, ix as f32 * 3.1 + iy as f32 * 7.7, 0.04));
        }
    }
}

/// Lathe mit Farbvariation je Segment (Fass, Krug, Eimer, Saeulenbasis).
fn lathe_vary(b: &mut Builder, c: Vec3, profile: &[(f32, f32)], seg: usize, color: [f32; 3]) {
    for w in profile.windows(2) {
        let (r0, y0) = w[0]; let (r1, y1) = w[1];
        for i in 0..seg {
            let a0 = i as f32 / seg as f32 * std::f32::consts::TAU;
            let a1 = (i + 1) as f32 / seg as f32 * std::f32::consts::TAU;
            let n = Vec3::new((a0.sin() + a1.sin()) / 2.0, (r0 - r1) / ((y1 - y0).abs() + 0.05),
                (a0.cos() + a1.cos()) / 2.0).normalize_or_zero();
            b.quad([
                Vec3::new(c.x + r0 * a0.sin(), c.y + y0, c.z + r0 * a0.cos()),
                Vec3::new(c.x + r0 * a1.sin(), c.y + y0, c.z + r0 * a1.cos()),
                Vec3::new(c.x + r1 * a1.sin(), c.y + y1, c.z + r1 * a1.cos()),
                Vec3::new(c.x + r1 * a0.sin(), c.y + y1, c.z + r1 * a0.cos())],
                n, 0.5, vary(color, i as f32 * 2.71 + y0 * 13.0, 0.07));
        }
    }
}

// ---------- Deko-Bausteine (in Chunk-Meshes gebacken) ----------
pub fn barrel(m: &mut HashMap<usize, Builder>, c: Vec3) {
    let wood = m.entry(MAT_PLANKS).or_default();
    lathe_vary(wood, c, &[(0.27, 0.0), (0.36, 0.14), (0.415, 0.42), (0.43, 0.58),
        (0.40, 0.86), (0.31, 1.04), (0.28, 1.08), (0.02, 1.10)], 12, WOOD);
    // Deckelfugen
    for lx in [-0.16, 0.0, 0.16] {
        path(wood, &[c + Vec3::new(lx, 1.105, -0.24), c + Vec3::new(lx, 1.115, 0.0), c + Vec3::new(lx, 1.105, 0.24)],
            &[0.012, 0.012, 0.012], 4, WOOD_DARK);
    }
    let iron = m.entry(MAT_METAL).or_default();
    for (y, r) in [(0.16, 0.385), (0.56, 0.445), (0.94, 0.385)] {
        ring_y(iron, c + Vec3::new(0.0, y, 0.0), r, r, 0.028, 12, IRON_DARK);
    }
}
pub fn crate_box(m: &mut HashMap<usize, Builder>, c: Vec3, yaw: f32, s: f32) {
    let p = Place::new(c, yaw);
    let wood = m.entry(MAT_PLANKS).or_default();
    rounded_box(wood, c + Vec3::new(0.0, s * 0.5, 0.0), Vec3::splat(s * 0.5), yaw, WOOD, 0.55);
    // Rahmenleisten und Diagonalstreben statt nackter Box
    let bark = m.entry(MAT_BARK).or_default();
    for (lx, lz) in [(-0.48, -0.48), (0.48, -0.48), (-0.48, 0.48), (0.48, 0.48)] {
        path(bark, &[p.pt(lx * s, 0.03 * s, lz * s), p.pt(lx * s, s * 0.52, lz * s), p.pt(lx * s, s * 0.99, lz * s)],
            &[0.065 * s, 0.06 * s, 0.065 * s], 4, WOOD_DARK);
    }
    for ly in [0.08, 0.92] {
        for (a, b) in [((-0.5, 0.5), (0.5, 0.5)), ((0.5, 0.5), (0.5, -0.5)),
                       ((0.5, -0.5), (-0.5, -0.5)), ((-0.5, -0.5), (-0.5, 0.5))] {
            path(bark, &[p.pt(a.0 * s, ly * s, a.1 * s), p.pt(b.0 * s, ly * s, b.1 * s)],
                &[0.05 * s, 0.05 * s], 4, WOOD_DARK);
        }
    }
    path(bark, &[p.pt(-0.44 * s, 0.12 * s, 0.52 * s), p.pt(0.0, 0.5 * s, 0.54 * s), p.pt(0.44 * s, 0.88 * s, 0.52 * s)],
        &[0.045 * s, 0.045 * s, 0.045 * s], 5, WOOD_DARK);
}
pub fn lantern(m: &mut HashMap<usize, Builder>, c: Vec3, yaw: f32) {
    let p = Place::new(c, yaw);
    let stone = m.entry(MAT_STONE).or_default();
    lathe_vary(stone, c, &[(0.34, 0.0), (0.30, 0.16), (0.20, 0.34), (0.16, 0.48)], 10, STONE_DARK);
    let iron = m.entry(MAT_METAL).or_default();
    // Leicht gebogener Mast mit Schnecken-Arm
    path(iron, &[p.pt(0.0, 0.35, 0.0), p.pt(0.03, 1.7, 0.0), p.pt(0.0, 3.05, 0.05), p.pt(0.0, 3.42, 0.38), p.pt(0.0, 3.52, 0.82)],
        &[0.085, 0.065, 0.055, 0.045, 0.04], 7, IRON_DARK);
    path(iron, &[p.pt(0.0, 2.72, 0.02), p.pt(0.0, 3.05, 0.42), p.pt(0.0, 3.38, 0.72)],
        &[0.028, 0.024, 0.02], 5, IRON_DARK);
    ring_y(iron, p.pt(0.0, 1.05, 0.015), 0.085, 0.085, 0.025, 9, IRON);
    ring_y(iron, p.pt(0.0, 2.45, 0.04), 0.07, 0.07, 0.022, 9, IRON);
    // Laternenkaefig: Streben, gewölbtes Dach, tropfenfoermiges Glas
    let lamp = p.pt(0.0, 0.0, 0.85);
    path(iron, &[p.pt(0.0, 3.52, 0.82), p.pt(0.0, 3.28, 0.85)], &[0.025, 0.025], 5, IRON_DARK);
    loft_y(iron, lamp, &[(3.02, 0.30, 0.30, 0.0), (3.16, 0.34, 0.34, 0.0), (3.34, 0.16, 0.16, 0.0), (3.44, 0.03, 0.03, 0.0)], 9, IRON_DARK, true);
    for i in 0..4 {
        let a = i as f32 / 4.0 * std::f32::consts::TAU + 0.4;
        let (lx, lz) = (a.sin() * 0.24, 0.85 + a.cos() * 0.24);
        path(iron, &[p.pt(lx, 2.52, lz), p.pt(lx * 1.08, 2.80, 0.85 + (lz - 0.85) * 1.08), p.pt(lx * 0.8, 3.05, 0.85 + (lz - 0.85) * 0.8)],
            &[0.022, 0.02, 0.02], 4, IRON_DARK);
    }
    ring_y(iron, p.pt(0.0, 2.52, 0.85), 0.25, 0.25, 0.025, 10, IRON_DARK);
    let glass = m.entry(MAT_PLASTER).or_default();
    loft_y(glass, lamp, &[(2.48, 0.05, 0.05, 0.0), (2.60, 0.17, 0.17, 0.0), (2.82, 0.20, 0.20, 0.0),
        (3.02, 0.13, 0.13, 0.0), (3.10, 0.04, 0.04, 0.0)], 9, GLOW, true);
    ball(glass, p.pt(0.0, 2.80, 0.85), 0.09, [1.5, 1.18, 0.62]);
}
pub fn torch(m: &mut HashMap<usize, Builder>, c: Vec3) {
    let bark = m.entry(MAT_BARK).or_default();
    path(bark, &[c, c + Vec3::new(0.05, 0.55, 0.02), c + Vec3::new(0.13, 1.08, 0.0)],
        &[0.075, 0.06, 0.05], 7, WOOD_DARK);
    let iron = m.entry(MAT_METAL).or_default();
    lathe_vary(iron, c + Vec3::new(0.13, 1.0, 0.0),
        &[(0.06, 0.0), (0.13, 0.10), (0.19, 0.26), (0.21, 0.34), (0.17, 0.38)], 10, IRON_DARK);
    ring_y(iron, c + Vec3::new(0.10, 0.82, 0.01), 0.075, 0.075, 0.02, 8, IRON);
    let flame = m.entry(MAT_PLASTER).or_default();
    // Geschichtete Tropfenflamme statt Kegel
    loft_y(flame, c + Vec3::new(0.13, 1.30, 0.0),
        &[(0.0, 0.13, 0.13, 0.0), (0.16, 0.17, 0.17, 0.01), (0.38, 0.11, 0.11, 0.04),
          (0.62, 0.045, 0.045, 0.08), (0.78, 0.005, 0.005, 0.11)], 9, [1.45, 0.62, 0.20], true);
    loft_y(flame, c + Vec3::new(0.13, 1.34, 0.0),
        &[(0.0, 0.075, 0.075, 0.0), (0.14, 0.095, 0.095, 0.01), (0.32, 0.05, 0.05, 0.03),
          (0.50, 0.005, 0.005, 0.06)], 8, [1.5, 1.08, 0.45], true);
    for i in 0..4 {
        let a = i as f32 * 1.9;
        ell(flame, c + Vec3::new(0.13 + a.sin() * 0.14, 1.48 + i as f32 * 0.16, a.cos() * 0.12),
            Vec3::splat(0.028), 3, 6, [1.5, 0.85, 0.35], i as f32, 0.2);
    }
}
pub fn stall(m: &mut HashMap<usize, Builder>, c: Vec3, yaw: f32, cloth: [f32; 3], seed: u32) {
    let p = Place::new(c, yaw);
    let wood = m.entry(MAT_PLANKS).or_default();
    for (lx, lz) in [(-1.7, -0.9), (1.7, -0.9), (-1.7, 0.9), (1.7, 0.9)] {
        let lean = if lx < 0.0 { -0.05 } else { 0.05 };
        path(wood, &[p.pt(lx, 0.0, lz), p.pt(lx + lean, 1.4, lz), p.pt(lx, 2.78, lz)],
            &[0.10, 0.085, 0.07], 7, WOOD_DARK);
    }
    // Theke als gerundetes Prisma mit Plankenfront
    prism_rounded(wood, p.pt(0.0, 0.0, 0.30), 1.85, 0.78, 0.22,
        &[(0.06, 0.97), (0.55, 1.0), (1.02, 1.02)], yaw, WOOD);
    for lx in [-1.45, -0.72, 0.0, 0.72, 1.45] {
        path(wood, &[p.pt(lx, 0.14, 1.10), p.pt(lx, 0.58, 1.13), p.pt(lx, 0.98, 1.10)],
            &[0.035, 0.035, 0.035], 4, WOOD_DARK);
    }
    rounded_box(wood, p.pt(0.0, 1.10, 0.32), Vec3::new(1.95, 0.07, 0.88), yaw, WOOD_PALE, 0.6);
    // Gestreifter, welliger Baldachin mit Fransen
    let cl = m.entry(MAT_CLOTH).or_default();
    cloth_grid(cl, [p.pt(-2.05, 2.58, 1.38), p.pt(2.05, 2.58, 1.38),
                    p.pt(2.05, 3.32, -1.28), p.pt(-2.05, 3.32, -1.28)],
        8, 4, 0.16, cloth, Some(shade(cloth, 1.45)));
    for i in 0..9 {
        let lx = -1.9 + i as f32 * 0.475;
        blade(cl, p.pt(lx, 2.60, 1.40), p.pt(lx + 0.03, 2.42, 1.44), p.pt(lx, 2.30, 1.42),
            0.16, p.dir(1.0, 0.0, 0.0), if i % 2 == 0 { cloth } else { shade(cloth, 1.4) });
    }
    crate_box(m, p.pt(-2.35, 0.0, 0.75), yaw + 0.3, 0.85);
    barrel(m, p.pt(2.4, 0.0, 0.55));
    // Waren: Saecke, Kruege, Brot, Obst
    let goods = m.entry(MAT_LEATHER).or_default();
    ell(goods, p.pt(-1.15, 1.38, 0.30), Vec3::new(0.40, 0.30, 0.38), 4, 8, [0.82, 0.70, 0.52], 3.0, 0.08);
    ell(goods, p.pt(-0.42, 1.34, 0.52), Vec3::new(0.34, 0.26, 0.34), 4, 8, [0.70, 0.58, 0.43], 5.0, 0.08);
    ring_y(goods, p.pt(-1.15, 1.60, 0.30), 0.20, 0.19, 0.035, 9, [0.62, 0.50, 0.36]);
    let clay = m.entry(MAT_BRICK).or_default();
    for (lx, lz, s) in [(-1.62, 0.72, 1.0), (1.62, 0.05, 0.8)] {
        lathe_vary(clay, p.pt(lx, 1.16, lz), &[(0.16 * s, 0.0), (0.24 * s, 0.16 * s), (0.20 * s, 0.38 * s),
            (0.11 * s, 0.52 * s), (0.14 * s, 0.62 * s)], 10, [0.92, 0.72, 0.58]);
    }
    let food = m.entry(MAT_PLASTER).or_default();
    for i in 0..3 {
        ell(food, p.pt(0.12 + i as f32 * 0.34, 1.28, 0.68), Vec3::new(0.20, 0.11, 0.12), 3, 7,
            [1.02, 0.80, 0.55], i as f32 * 2.0, 0.05);
    }
    let fruit_cols = [[1.08, 0.36, 0.30], [1.12, 0.70, 0.28], [0.58, 0.82, 0.38], [0.72, 0.48, 0.92]];
    // Obstpyramide in flacher Schale
    lathe_vary(m.entry(MAT_PLANKS).or_default(), p.pt(1.05, 1.14, 0.45), &[(0.18, 0.0), (0.52, 0.10), (0.58, 0.18)], 11, WOOD_DARK);
    let food = m.entry(MAT_PLASTER).or_default();
    for i in 0..10 {
        let layer = if i < 7 { 0 } else { 1 };
        let a = i as f32 * 2.4;
        let rr = if layer == 0 { 0.34 } else { 0.16 };
        ell(food, p.pt(1.05 + a.sin() * rr, 1.40 + layer as f32 * 0.20, 0.45 + a.cos() * rr),
            Vec3::splat(0.135), 3, 7, fruit_cols[(seed as usize + i) % 4], i as f32 * 1.3, 0.04);
    }
}
pub fn bench(m: &mut HashMap<usize, Builder>, c: Vec3, yaw: f32) {
    let p = Place::new(c, yaw);
    let wood = m.entry(MAT_PLANKS).or_default();
    // Gebogene Sitz- und Rueckenlatten
    for lz in [-0.18, 0.02, 0.22] {
        for i in 0..3 {
            let lx = -0.72 + i as f32 * 0.72;
            let sag = if i == 1 { -0.025 } else { 0.0 };
            rounded_box(wood, p.pt(lx, 0.50 + sag, lz), Vec3::new(0.38, 0.045, 0.085), yaw, WOOD, 0.6);
        }
    }
    for ly in [0.82, 1.04] {
        for i in 0..3 {
            let lx = -0.72 + i as f32 * 0.72;
            rounded_box(wood, p.pt(lx, ly, -0.34 - (ly - 0.82) * 0.35), Vec3::new(0.38, 0.085, 0.04), yaw, WOOD, 0.6);
        }
    }
    let iron = m.entry(MAT_METAL).or_default();
    for lx in [-0.92, 0.92] {
        path(iron, &[p.pt(lx, 0.02, 0.30), p.pt(lx, 0.28, 0.26), p.pt(lx, 0.50, 0.18)], &[0.055, 0.05, 0.045], 6, IRON_DARK);
        path(iron, &[p.pt(lx, 0.02, -0.34), p.pt(lx, 0.45, -0.34), p.pt(lx, 1.12, -0.46)], &[0.055, 0.05, 0.04], 6, IRON_DARK);
        path(iron, &[p.pt(lx, 0.68, -0.38), p.pt(lx, 0.72, 0.05), p.pt(lx, 0.62, 0.32)], &[0.04, 0.038, 0.04], 6, IRON_DARK);
    }
}
pub fn signpost(m: &mut HashMap<usize, Builder>, c: Vec3, yaw: f32) {
    let p = Place::new(c, yaw);
    let bark = m.entry(MAT_BARK).or_default();
    path(bark, &[c, c + Vec3::new(0.03, 1.5, 0.0), c + Vec3::new(-0.02, 2.95, 0.02)],
        &[0.15, 0.115, 0.085], 8, WOOD_DARK);
    // Wurzelansatz und Steine
    for i in 0..4 {
        let a = i as f32 * 1.7 + 0.4;
        path(bark, &[c + Vec3::new(0.0, 0.28, 0.0), c + Vec3::new(a.sin() * 0.34, 0.05, a.cos() * 0.34)],
            &[0.07, 0.03], 5, WOOD_DARK);
    }
    let wood = m.entry(MAT_PLANKS).or_default();
    for (lx, ly, dir_yaw, len) in [(0.62, 2.48, yaw, 1.55), (-0.55, 1.98, yaw + 0.55, 1.35)] {
        let bp = Place::new(p.pt(lx, ly, 0.0), dir_yaw);
        rounded_box(wood, bp.c, Vec3::new(len * 0.5, 0.17, 0.045), dir_yaw, WOOD, 0.62);
        ell(wood, bp.pt(len * 0.52, 0.0, 0.0), Vec3::new(0.20, 0.15, 0.045), 3, 7, WOOD, ly, 0.05);
        // Eingeschnitzte Zeilen
        for row in [-0.06, 0.05] {
            path(wood, &[bp.pt(-len * 0.34, row, 0.055), bp.pt(0.0, row + 0.01, 0.06), bp.pt(len * 0.30, row, 0.055)],
                &[0.014, 0.014, 0.014], 4, WOOD_DARK);
        }
    }
    // Mini-Dach aus gebogenen Schindeln
    let roof = m.entry(MAT_ROOF).or_default();
    cloth_grid(roof, [p.pt(-0.48, 2.98, 0.42), p.pt(0.48, 2.98, 0.42), p.pt(0.48, 3.34, 0.0), p.pt(-0.48, 3.34, 0.0)],
        4, 2, 0.03, [0.78, 0.52, 0.42], None);
    cloth_grid(roof, [p.pt(0.48, 2.98, -0.42), p.pt(-0.48, 2.98, -0.42), p.pt(-0.48, 3.34, 0.0), p.pt(0.48, 3.34, 0.0)],
        4, 2, 0.03, [0.72, 0.48, 0.40], None);
    let stone = m.entry(MAT_STONE).or_default();
    for i in 0..5 {
        let a = i as f32 * 1.35;
        ell(stone, c + Vec3::new(a.sin() * 0.42, 0.08, a.cos() * 0.42), Vec3::new(0.20, 0.11, 0.16),
            3, 7, STONE_DARK, i as f32 * 2.1, 0.18);
    }
}
pub fn fence(m: &mut HashMap<usize, Builder>, a: Vec3, b: Vec3) {
    let len = (b - a).length();
    let n = (len / 1.6).ceil().max(1.0) as usize;
    let dir = (b - a).normalize_or_zero();
    let side = Vec3::new(dir.z, 0.0, -dir.x);
    let wood = m.entry(MAT_BARK).or_default();
    let mut tops: Vec<Vec3> = Vec::new();
    for i in 0..=n {
        let base = a + (b - a) * (i as f32 / n as f32);
        let h = 1.08 + hash01(base.x * 1.7 + base.z) * 0.16;
        let lean = (hash01(base.z * 2.3 + i as f32) - 0.5) * 0.10;
        let top = base + side * lean + Vec3::new(0.0, h, 0.0);
        path(wood, &[base - Vec3::new(0.0, 0.08, 0.0), base + Vec3::new(0.0, h * 0.55, 0.0), top],
            &[0.095, 0.08, 0.055], 5, WOOD_DARK);
        ell(wood, top + Vec3::new(0.0, 0.05, 0.0), Vec3::new(0.065, 0.10, 0.065), 2, 5, WOOD_DARK, i as f32, 0.1);
        tops.push(base);
    }
    // Durchhaengende Riegel je Feld
    for i in 0..n {
        for y in [0.46, 0.90] {
            let p0 = tops[i] + Vec3::new(0.0, y, 0.0) + side * 0.07;
            let p1 = tops[i + 1] + Vec3::new(0.0, y + (hash01(i as f32 * 3.0 + y) - 0.5) * 0.05, 0.0) + side * 0.07;
            let mid = (p0 + p1) * 0.5 - Vec3::new(0.0, 0.045, 0.0);
            path(wood, &[p0, mid, p1], &[0.052, 0.048, 0.052], 5, WOOD);
        }
    }
    // Efeu an einzelnen Pfosten
    let leaf = m.entry(MAT_LEAVES).or_default();
    for (i, base) in tops.iter().enumerate() {
        if hash01(base.x + base.z * 1.3) > 0.55 {
            ell(leaf, *base + side * 0.13 + Vec3::new(0.0, 0.78, 0.0),
                Vec3::new(0.24, 0.34, 0.20), 3, 6, [0.42, 0.72, 0.44], i as f32 * 3.3, 0.16);
        }
    }
}
pub fn cart(m: &mut HashMap<usize, Builder>, c: Vec3, yaw: f32) {
    let p = Place::new(c, yaw);
    let wood = m.entry(MAT_PLANKS).or_default();
    prism_rounded(wood, p.pt(0.0, 0.0, 0.0), 0.88, 1.38, 0.24,
        &[(0.78, 0.94), (0.98, 1.0), (1.62, 1.04)], yaw, WOOD);
    // Seitenleisten und Eckpfosten
    let bark = m.entry(MAT_BARK).or_default();
    for lx in [-0.92, 0.92] {
        path(bark, &[p.pt(lx, 1.66, -1.42), p.pt(lx, 1.72, 0.0), p.pt(lx, 1.66, 1.42)],
            &[0.06, 0.06, 0.06], 6, WOOD_DARK);
        for lz in [-1.35, -0.45, 0.45, 1.35] {
            path(bark, &[p.pt(lx * 0.96, 0.92, lz), p.pt(lx, 1.68, lz)], &[0.055, 0.05], 5, WOOD_DARK);
        }
    }
    path(bark, &[p.pt(-0.55, 0.88, 1.32), p.pt(-0.58, 0.48, 2.25), p.pt(-0.55, 0.22, 3.05)],
        &[0.065, 0.055, 0.045], 6, WOOD_DARK);
    path(bark, &[p.pt(0.55, 0.88, 1.32), p.pt(0.58, 0.48, 2.25), p.pt(0.55, 0.22, 3.05)],
        &[0.065, 0.055, 0.045], 6, WOOD_DARK);
    // Speichenraeder mit Eisenreifen und Nabe
    for lx in [-0.98, 0.98] {
        let hub = p.pt(lx, 0.72, -0.25);
        {
            let wood = m.entry(MAT_PLANKS).or_default();
            let rim_pts: Vec<Vec3> = (0..=13).map(|i| {
                let a = i as f32 / 13.0 * std::f32::consts::TAU;
                p.pt(lx, 0.72 + a.sin() * 0.66, -0.25 + a.cos() * 0.66)
            }).collect();
            path(wood, &rim_pts, &vec![0.075; rim_pts.len()], 5, WOOD_DARK);
            ell(wood, hub, Vec3::new(0.13, 0.16, 0.16), 3, 7, WOOD_DARK, lx, 0.05);
            for k in 0..7 {
                let a = k as f32 / 7.0 * std::f32::consts::TAU;
                let rim = p.pt(lx, 0.72 + a.sin() * 0.62, -0.25 + a.cos() * 0.62);
                path(wood, &[hub, (hub + rim) * 0.5, rim], &[0.045, 0.04, 0.038], 5, WOOD);
            }
        }
        {
            let iron_pts: Vec<Vec3> = (0..=13).map(|i| {
                let a = i as f32 / 13.0 * std::f32::consts::TAU;
                p.pt(lx, 0.72 + a.sin() * 0.72, -0.25 + a.cos() * 0.72)
            }).collect();
            path(m.entry(MAT_METAL).or_default(), &iron_pts, &vec![0.032; iron_pts.len()], 4, IRON_DARK);
        }
    }
    path(m.entry(MAT_PLANKS).or_default(), &[p.pt(-0.98, 0.72, -0.25), p.pt(0.98, 0.72, -0.25)], &[0.07, 0.07], 6, WOOD_DARK);
    // Heu, Saecke, Krug
    let hay = m.entry(MAT_THATCH).or_default();
    for (lx, ly, lz, r, seed) in [(0.0, 1.72, -0.62, 0.72, 1.0), (-0.38, 1.62, -0.05, 0.52, 4.0), (0.36, 1.66, -0.18, 0.56, 7.0)] {
        leaf_cluster(hay, p.pt(lx, ly, lz), Vec3::new(r, r * 0.55, r * 1.15), [1.02, 0.88, 0.56], seed);
    }
    let goods = m.entry(MAT_LEATHER).or_default();
    ell(goods, p.pt(0.30, 1.72, 0.78), Vec3::new(0.40, 0.34, 0.46), 4, 8, [0.84, 0.72, 0.54], 2.0, 0.08);
    ell(goods, p.pt(-0.34, 1.66, 0.88), Vec3::new(0.34, 0.28, 0.38), 4, 8, [0.72, 0.60, 0.45], 6.0, 0.08);
}
pub fn well(m: &mut HashMap<usize, Builder>, c: Vec3, yaw: f32) {
    let p = Place::new(c, yaw);
    // Einzelne gerundete Mauersteine in zwei Reihen
    let stone = m.entry(MAT_STONE).or_default();
    for row in 0..3 {
        let y = 0.24 + row as f32 * 0.34;
        let count = 10;
        for i in 0..count {
            let a = (i as f32 + row as f32 * 0.5) / count as f32 * std::f32::consts::TAU;
            let rr = 1.48 + (hash01(i as f32 * 3.1 + row as f32) - 0.5) * 0.07;
            ell_rot(stone, c + Vec3::new(a.sin() * rr, y, a.cos() * rr),
                Vec3::new(0.50, 0.20, 0.30), a, 3, 6, vary(STONE, i as f32 + row as f32 * 9.0, 0.08), i as f32 * 1.7, 0.14);
        }
    }
    ring_y(stone, c + Vec3::new(0.0, 1.12, 0.0), 1.52, 1.52, 0.13, 16, STONE_DARK);
    m.entry(MAT_WATER).or_default().cylinder(c + Vec3::new(0.0, 0.66, 0.0), 1.34, 0.06, 18, [0.22, 0.50, 1.42]);
    let wood = m.entry(MAT_BARK).or_default();
    for lx in [-1.38, 1.38] {
        path(wood, &[p.pt(lx, 0.0, 0.0), p.pt(lx * 1.02, 1.55, 0.03), p.pt(lx, 2.92, 0.0)],
            &[0.13, 0.11, 0.09], 7, WOOD_DARK);
        path(wood, &[p.pt(lx, 2.25, 0.0), p.pt(lx * 0.72, 2.78, 0.0)], &[0.05, 0.04], 5, WOOD_DARK);
    }
    // Winde mit Kurbel, Seil und Eimer
    path(wood, &[p.pt(-1.55, 2.55, 0.0), p.pt(1.55, 2.55, 0.0)], &[0.10, 0.10], 8, WOOD);
    path(wood, &[p.pt(1.55, 2.55, 0.0), p.pt(1.82, 2.55, 0.0), p.pt(1.82, 2.18, 0.0)], &[0.04, 0.04, 0.04], 5, WOOD_DARK);
    path(wood, &[p.pt(0.0, 2.55, 0.0), p.pt(0.03, 2.05, 0.02), p.pt(0.0, 1.68, 0.0)], &[0.026, 0.024, 0.026], 4, [0.45, 0.37, 0.26]);
    let bucket = m.entry(MAT_PLANKS).or_default();
    lathe_vary(bucket, p.pt(0.0, 1.22, 0.0), &[(0.20, 0.0), (0.26, 0.18), (0.30, 0.42), (0.27, 0.46)], 10, WOOD);
    ring_y(m.entry(MAT_METAL).or_default(), p.pt(0.0, 1.52, 0.0), 0.29, 0.29, 0.02, 10, IRON_DARK);
    // Gebogenes Schindeldach
    let roof = m.entry(MAT_ROOF).or_default();
    cloth_grid(roof, [p.pt(-1.95, 2.92, 1.45), p.pt(1.95, 2.92, 1.45), p.pt(1.95, 3.85, 0.0), p.pt(-1.95, 3.85, 0.0)],
        6, 3, 0.05, [0.88, 0.60, 0.48], None);
    cloth_grid(roof, [p.pt(1.95, 2.92, -1.45), p.pt(-1.95, 2.92, -1.45), p.pt(-1.95, 3.85, 0.0), p.pt(1.95, 3.85, 0.0)],
        6, 3, 0.05, [0.82, 0.56, 0.45], None);
    path(m.entry(MAT_BARK).or_default(), &[p.pt(-2.0, 3.88, 0.0), p.pt(0.0, 3.94, 0.0), p.pt(2.0, 3.88, 0.0)], &[0.07, 0.075, 0.07], 6, WOOD_DARK);
    barrel(m, p.pt(2.15, 0.0, 0.85));
}
pub fn statue(m: &mut HashMap<usize, Builder>, c: Vec3, yaw: f32) {
    let p = Place::new(c, yaw);
    let stone = m.entry(MAT_MARBLE).or_default();
    // Gestufter, gerundeter Sockel mit Inschriftplatte
    prism_rounded(stone, c, 0.92, 0.92, 0.28, &[(0.0, 1.05), (0.34, 1.0), (0.72, 0.92)], yaw, [0.90, 0.90, 0.93]);
    prism_rounded(stone, c, 0.68, 0.68, 0.22, &[(0.70, 1.0), (1.02, 0.96), (1.22, 1.02)], yaw, [0.94, 0.94, 0.96]);
    arch_panel(stone, p.pt(0.0, 0.18, 0.88), 0.86, 0.62, 0.07, yaw, [0.82, 0.82, 0.86]);
    let fig = Place::new(p.pt(0.0, 1.22, 0.0), yaw);
    let marble = [0.95, 0.95, 0.97];
    // Proportionierter Krieger: Beine mit Knien, Becken, Torso-Loft
    for (lx, lz) in [(-0.24, 0.06), (0.26, -0.10)] {
        path(stone, &[fig.pt(lx, 0.10, lz + 0.10), fig.pt(lx, 0.55, lz), fig.pt(lx * 0.82, 1.02, lz * 0.5)],
            &[0.13, 0.155, 0.19], 8, marble);
        ell_rot(stone, fig.pt(lx, 0.07, lz + 0.16), Vec3::new(0.13, 0.08, 0.24), yaw, 3, 7, marble, lx * 10.0, 0.03);
    }
    loft_y(stone, fig.c, &[(0.92, 0.34, 0.24, 0.0), (1.18, 0.38, 0.26, 0.0), (1.48, 0.34, 0.24, 0.01),
        (1.82, 0.46, 0.30, 0.02), (2.08, 0.50, 0.30, 0.0), (2.24, 0.30, 0.22, -0.01)], 12, marble, true);
    // Brustpanzer-Linien, Guertel, Schulterplatten
    ring_y(stone, fig.pt(0.0, 1.24, 0.0), 0.40, 0.28, 0.045, 12, [0.86, 0.86, 0.90]);
    for lx in [-0.52, 0.52] {
        ell(stone, fig.pt(lx, 2.08, 0.0), Vec3::new(0.24, 0.20, 0.26), 4, 8, marble, lx * 7.0, 0.04);
    }
    // Kopf mit Helm, Nasenschutz und Helmbusch
    path(stone, &[fig.pt(0.0, 2.18, 0.0), fig.pt(0.0, 2.38, 0.01)], &[0.13, 0.12], 8, marble);
    ell(stone, fig.pt(0.0, 2.58, 0.02), Vec3::new(0.24, 0.30, 0.26), 5, 10, marble, 3.0, 0.02);
    ell(stone, fig.pt(0.0, 2.52, 0.27), Vec3::new(0.055, 0.11, 0.07), 3, 6, marble, 5.0, 0.02);
    loft_y(stone, fig.c, &[(2.66, 0.31, 0.33, 0.0), (2.82, 0.30, 0.32, -0.01), (3.02, 0.18, 0.20, -0.02), (3.12, 0.04, 0.05, -0.02)],
        11, [0.88, 0.88, 0.92], true);
    for i in 0..5 {
        let t = i as f32 / 4.0;
        ell(stone, fig.pt(0.0, 3.08 - (t - 0.5).abs() * 0.22, 0.22 - t * 0.48),
            Vec3::new(0.045, 0.17, 0.13), 3, 6, [0.84, 0.84, 0.88], i as f32, 0.08);
    }
    // Arme: rechts Schwert gesenkt, links Schild
    path(stone, &[fig.pt(0.54, 2.02, 0.0), fig.pt(0.78, 1.58, 0.14), fig.pt(0.84, 1.18, 0.28)],
        &[0.16, 0.13, 0.105], 8, marble);
    path(stone, &[fig.pt(-0.54, 2.02, 0.0), fig.pt(-0.76, 1.62, 0.18), fig.pt(-0.80, 1.30, 0.38)],
        &[0.16, 0.13, 0.105], 8, marble);
    ell_rot(stone, fig.pt(0.86, 0.72, 0.34), Vec3::new(0.035, 0.48, 0.09), yaw, 4, 7, [0.90, 0.90, 0.94], 8.0, 0.02);
    path(stone, &[fig.pt(0.72, 1.20, 0.30), fig.pt(1.0, 1.20, 0.30)], &[0.035, 0.035], 5, [0.86, 0.86, 0.90]);
    ell_rot(stone, fig.pt(-0.86, 1.38, 0.48), Vec3::new(0.44, 0.62, 0.10), yaw, 5, 9, [0.92, 0.92, 0.95], 9.0, 0.03);
    ell_rot(stone, fig.pt(-0.86, 1.38, 0.58), Vec3::new(0.15, 0.15, 0.08), yaw, 3, 7, [0.86, 0.86, 0.90], 10.0, 0.03);
    // Umhang als wellige Flaeche
    cloth_grid(stone, [fig.pt(-0.48, 0.55, -0.34), fig.pt(0.48, 0.55, -0.34),
                       fig.pt(0.42, 2.12, -0.30), fig.pt(-0.42, 2.12, -0.30)],
        5, 5, -0.10, [0.88, 0.88, 0.91], None);
}
pub fn crystal(m: &mut HashMap<usize, Builder>, c: Vec3, col: [f32; 3], s: f32) {
    let b = m.entry(MAT_MARBLE).or_default();
    // Facettierte Kristalle (hier bewusst kantig) auf gerundetem Felsbett
    for (dx, dz, h, tilt, seed) in [(0.0, 0.0, 2.5, 0.0, 1.0), (0.58, 0.22, 1.6, 0.34, 4.0),
                                    (-0.52, 0.30, 1.22, -0.30, 7.0), (0.18, -0.58, 0.95, 0.18, 10.0),
                                    (-0.34, -0.42, 0.72, -0.16, 13.0)] {
        let base = c + Vec3::new(dx * s, -0.08 * s, dz * s);
        let mid = base + Vec3::new(tilt * s * 0.55, h * s * 0.62, dz * s * 0.2);
        let tip = base + Vec3::new(tilt * s, h * s, dz * s * 0.35);
        path(b, &[base, mid, tip], &[0.30 * s, 0.21 * s, 0.012 * s], 6, vary(col, seed, 0.08));
        path(b, &[base + Vec3::new(0.05 * s, 0.10 * s, 0.16 * s), mid + Vec3::new(0.02 * s, 0.0, 0.10 * s),
                  tip - Vec3::new(0.0, 0.18 * s, 0.0)],
            &[0.10 * s, 0.07 * s, 0.01 * s], 5, shade(col, 1.22));
    }
    let rock = m.entry(MAT_STONE).or_default();
    for i in 0..6 {
        let a = i as f32 * 1.12;
        ell(rock, c + Vec3::new(a.sin() * 0.62 * s, 0.02 * s, a.cos() * 0.62 * s),
            Vec3::new(0.34 * s, 0.18 * s, 0.30 * s), 3, 7, STONE_DARK, i as f32 * 2.7, 0.22);
    }
    let glow = m.entry(MAT_PLASTER).or_default();
    ell(glow, c + Vec3::new(0.0, 0.55 * s, 0.30 * s), Vec3::splat(0.16 * s), 3, 7, shade(col, 1.35), 2.0, 0.1);
}

/// Loft entlang lokaler Z-Achse eines Place (Schiffsrumpf).
fn loft_place(b: &mut Builder, p: &Place, sections: &[(f32, f32, f32, f32)], seg: usize, color: [f32; 3]) {
    let pt = |s: &(f32, f32, f32, f32), a: f32| p.pt(s.2 * a.sin(), s.1 + s.3 * a.cos(), s.0);
    for w in sections.windows(2) {
        for si in 0..seg {
            let a0 = si as f32 / seg as f32 * std::f32::consts::TAU;
            let a1 = (si + 1) as f32 / seg as f32 * std::f32::consts::TAU;
            let am = (a0 + a1) * 0.5;
            let n = p.dir(am.sin(), am.cos(), (w[0].2 - w[1].2) * 0.4).normalize_or_zero();
            b.quad([pt(&w[0], a0), pt(&w[1], a0), pt(&w[1], a1), pt(&w[0], a1)],
                n, 0.8, vary(color, w[0].0 * 3.3 + si as f32 * 1.41, 0.05));
        }
    }
}

/// Segelschiff: geschwungener Rumpf-Loft, Deck, Heckkastell, 2 Masten,
/// geblaehte Segel mit Naehten, Rigging, Galionsfigur, Anker.
pub fn ship(m: &mut HashMap<usize, Builder>, c: Vec3, yaw: f32, s: f32) {
    let p = Place::new(c, yaw);
    let hull_col = [0.66, 0.52, 0.40];
    // Rumpfabschnitte Heck -> Bug: (z, Mitte y, Halbbreite, Hoehenradius)
    let sections: Vec<(f32, f32, f32, f32)> = [
        (-8.6, 2.55, 1.55, 1.55), (-7.6, 2.15, 2.35, 1.95), (-5.0, 1.85, 2.72, 2.05),
        (-1.5, 1.72, 2.85, 2.08), (2.0, 1.72, 2.80, 2.05), (5.2, 1.88, 2.45, 1.95),
        (7.6, 2.25, 1.55, 1.72), (9.0, 2.85, 0.55, 1.30), (9.7, 3.45, 0.10, 0.75),
    ].iter().map(|(z, cy, rx, ry)| (z * s, cy * s, rx * s, ry * s)).collect();
    let hull = m.entry(MAT_PLANKS).or_default();
    loft_place(hull, &p, &sections, 14, hull_col);
    // Plankengaenge entlang der Bordwand
    for side in [-1.0f32, 1.0] {
        for (fy, col) in [(0.62f32, WOOD_DARK), (0.30, [0.76, 0.60, 0.46]), (-0.08, WOOD_DARK), (-0.48, [0.58, 0.45, 0.34])] {
            let pts: Vec<Vec3> = sections[1..8].iter().map(|sec| {
                let x = side * sec.2 * (1.0 - fy * fy).sqrt() * 1.005;
                p.pt(x, sec.1 + fy * sec.3, sec.0)
            }).collect();
            path(hull, &pts, &vec![0.045 * s; pts.len()], 4, col);
        }
        // Reling mit Stuetzen
        let rail: Vec<Vec3> = sections[1..8].iter().map(|sec| {
            p.pt(side * sec.2 * 0.88, sec.1 + sec.3 * 0.92 + 0.42 * s, sec.0)
        }).collect();
        path(hull, &rail, &vec![0.06 * s; rail.len()], 5, WOOD_DARK);
        for sec in &sections[1..8] {
            path(hull, &[p.pt(side * sec.2 * 0.90, sec.1 + sec.3 * 0.78, sec.0),
                         p.pt(side * sec.2 * 0.88, sec.1 + sec.3 * 0.92 + 0.42 * s, sec.0)],
                &[0.04 * s, 0.04 * s], 4, WOOD_DARK);
        }
    }
    // Deck als leicht gewölbte Flaeche
    let deck = m.entry(MAT_PLANKS).or_default();
    cloth_grid(deck, [p.pt(-2.35 * s, 3.62 * s, -7.4 * s), p.pt(2.35 * s, 3.62 * s, -7.4 * s),
                      p.pt(1.35 * s, 3.95 * s, 7.6 * s), p.pt(-1.35 * s, 3.95 * s, 7.6 * s)],
        5, 8, 0.10 * s, WOOD_PALE, None);
    // Heckkastell mit Rundbogenfenstern
    let hull = m.entry(MAT_PLANKS).or_default();
    prism_rounded(hull, p.pt(0.0, 0.0, -6.55 * s), 2.25 * s, 1.95 * s, 0.55 * s,
        &[(3.45 * s, 1.0), (4.55 * s, 0.97), (5.35 * s, 0.92)], yaw, [0.74, 0.60, 0.46]);
    rounded_box(hull, p.pt(0.0, 5.52 * s, -6.55 * s), Vec3::new(2.15 * s, 0.20 * s, 1.95 * s), yaw, WOOD_DARK, 0.62);
    let win = m.entry(MAT_PLASTER).or_default();
    for lx in [-1.45, -0.5, 0.5, 1.45] {
        arch_panel(win, p.pt(lx * s, 4.05 * s, -8.52 * s), 0.62 * s, 0.95 * s, 0.10, yaw + std::f32::consts::PI, GLOW);
    }
    // Bullaugen
    let iron = m.entry(MAT_METAL).or_default();
    for side in [-1.0f32, 1.0] {
        for i in 0..6 {
            let lz = -5.6 + i as f32 * 2.05;
            ell(iron, p.pt(side * 2.78 * s, 2.35 * s, lz * s), Vec3::new(0.07 * s, 0.19 * s, 0.19 * s),
                3, 7, [0.52, 0.44, 0.30], i as f32, 0.03);
        }
    }
    // Galionsfigur: geschwungener Hals + Kopf + Fluegel
    let figure = m.entry(MAT_BARK).or_default();
    path(figure, &[p.pt(0.0, 3.55 * s, 8.9 * s), p.pt(0.0, 4.45 * s, 9.75 * s), p.pt(0.0, 5.15 * s, 10.05 * s)],
        &[0.20 * s, 0.15 * s, 0.11 * s], 7, [0.82, 0.66, 0.48]);
    ell(figure, p.pt(0.0, 5.30 * s, 10.12 * s), Vec3::new(0.17 * s, 0.22 * s, 0.26 * s), 4, 8, [0.88, 0.72, 0.54], 3.0, 0.05);
    for side in [-1.0f32, 1.0] {
        blade(figure, p.pt(side * 0.10 * s, 4.65 * s, 9.55 * s), p.pt(side * 0.85 * s, 5.25 * s, 9.15 * s),
            p.pt(side * 1.45 * s, 5.05 * s, 8.55 * s), 0.55 * s, p.dir(0.0, 1.0, 0.0), [0.78, 0.62, 0.44]);
    }
    // Masten, Rahen, Segel, Rigging, Fahnen
    for (mz, mh) in [(3.2f32, 13.5f32), (-3.4, 11.0)] {
        let bark = m.entry(MAT_BARK).or_default();
        path(bark, &[p.pt(0.0, 3.4 * s, mz * s), p.pt(0.0, (3.4 + mh * 0.55) * s, mz * s), p.pt(0.0, (3.4 + mh) * s, mz * s)],
            &[0.20 * s, 0.15 * s, 0.09 * s], 8, WOOD_DARK);
        // Mars (Kraehennest)
        lathe_vary(bark, p.pt(0.0, (3.4 + mh * 0.66) * s, mz * s),
            &[(0.34 * s, 0.0), (0.52 * s, 0.18 * s), (0.55 * s, 0.48 * s), (0.46 * s, 0.55 * s)], 10, WOOD);
        for (ry, rw) in [(0.60, 4.7), (0.84, 3.7)] {
            let y = (3.4 + mh * ry) * s;
            path(bark, &[p.pt(-rw * s, y - 0.18 * s, mz * s), p.pt(0.0, y + 0.10 * s, mz * s), p.pt(rw * s, y - 0.18 * s, mz * s)],
                &[0.055 * s, 0.075 * s, 0.055 * s], 6, WOOD_DARK);
        }
        for (top_y, bot_y, half_w) in [((3.4 + mh * 0.84), (3.4 + mh * 0.63), 3.55),
                                       ((3.4 + mh * 0.60), (3.4 + mh * 0.28), 4.55)] {
            let sail = m.entry(MAT_CLOTH).or_default();
            cloth_grid(sail, [p.pt(-half_w * s, bot_y * s, mz * s), p.pt(half_w * s, bot_y * s, mz * s),
                              p.pt(half_w * 0.94 * s, top_y * s, mz * s), p.pt(-half_w * 0.94 * s, top_y * s, mz * s)],
                7, 5, 0.95 * s, [1.0, 0.97, 0.90], Some([0.92, 0.88, 0.80]));
        }
        let rig = m.entry(MAT_BARK).or_default();
        let top = p.pt(0.0, (3.4 + mh) * s, mz * s);
        for target in [p.pt(0.0, 4.4 * s, 9.3 * s), p.pt(0.0, 5.5 * s, -8.3 * s),
                       p.pt(-2.55 * s, 4.15 * s, mz * s), p.pt(2.55 * s, 4.15 * s, mz * s)] {
            path(rig, &[top, (top + target) * 0.5 - Vec3::new(0.0, 0.25 * s, 0.0), target],
                &[0.028 * s, 0.026 * s, 0.028 * s], 4, [0.34, 0.29, 0.23]);
        }
        // Wimpel
        let flag = m.entry(MAT_CLOTH).or_default();
        cloth_grid(flag, [top - Vec3::new(0.0, 0.55 * s, 0.0), p.pt(1.85 * s, (3.15 + mh) * s, mz * s),
                          p.pt(1.85 * s, (3.62 + mh) * s, mz * s), top],
            5, 2, 0.16 * s, [0.88, 0.36, 0.32], None);
    }
    // Bugspriet, Anker, Ladung, Hecklaterne
    let bark = m.entry(MAT_BARK).or_default();
    path(bark, &[p.pt(0.0, 4.0 * s, 8.6 * s), p.pt(0.0, 5.0 * s, 10.6 * s), p.pt(0.0, 5.9 * s, 12.3 * s)],
        &[0.13 * s, 0.09 * s, 0.05 * s], 7, WOOD_DARK);
    let iron = m.entry(MAT_METAL).or_default();
    path(iron, &[p.pt(2.55 * s, 3.7 * s, 6.4 * s), p.pt(2.85 * s, 2.6 * s, 6.4 * s), p.pt(2.85 * s, 1.75 * s, 6.4 * s)],
        &[0.07 * s, 0.07 * s, 0.07 * s], 6, IRON_DARK);
    path(iron, &[p.pt(2.85 * s, 2.15 * s, 5.75 * s), p.pt(2.95 * s, 1.62 * s, 6.4 * s), p.pt(2.85 * s, 2.15 * s, 7.05 * s)],
        &[0.06 * s, 0.06 * s, 0.06 * s], 6, IRON_DARK);
    barrel(m, p.pt(1.55 * s, 3.72 * s, -1.3 * s));
    crate_box(m, p.pt(-1.65 * s, 3.72 * s, 0.7 * s), yaw + 0.4, 1.0 * s);
    let lamp = m.entry(MAT_PLASTER).or_default();
    ell(lamp, p.pt(0.0, 6.05 * s, -8.15 * s), Vec3::new(0.24 * s, 0.34 * s, 0.24 * s), 4, 8, GLOW, 4.0, 0.03);
    loft_y(m.entry(MAT_METAL).or_default(), p.pt(0.0, 0.0, -8.15 * s),
        &[(6.32 * s, 0.34 * s, 0.34 * s, 0.0), (6.58 * s, 0.20 * s, 0.20 * s, 0.0), (6.78 * s, 0.03 * s, 0.03 * s, 0.0)],
        9, IRON_DARK, true);
}

// ---------- Instanzierte Modelle (mehrteilig je Material) ----------

/// Ellipsoid, um Y gedreht (Blattcluster entlang eines Astes, Sattel, Maul).
fn ell_rot(b: &mut Builder, c: Vec3, r: Vec3, yaw: f32, bands: usize, seg: usize, color: [f32; 3], seed: f32, rough: f32) {
    let (sn, cs) = (yaw.sin(), yaw.cos());
    let bands = bands.max(2); let seg = seg.max(5);
    let pt = |t: f32, a: f32| -> Vec3 {
        let d = Vec3::new(t.sin() * a.sin(), t.cos(), t.sin() * a.cos());
        let wobble = 1.0 + rough * ((d.x * 4.7 + seed).sin() * (d.z * 3.9 - seed * 0.7).cos()
            + 0.55 * (d.y * 6.3 + d.x * 2.1 + seed * 1.3).sin());
        let local = Vec3::new(d.x * r.x, d.y * r.y, d.z * r.z) * wobble;
        c + Vec3::new(local.x * cs + local.z * sn, local.y, -local.x * sn + local.z * cs)
    };
    let top = pt(0.0, 0.0);
    let t1 = std::f32::consts::PI / bands as f32;
    for si in 0..seg {
        let a0 = si as f32 / seg as f32 * std::f32::consts::TAU;
        let a1 = (si + 1) as f32 / seg as f32 * std::f32::consts::TAU;
        let (p0, p1) = (pt(t1, a0), pt(t1, a1));
        b.tri([top, p0, p1], ((top + p0 + p1) / 3.0 - c).normalize_or_zero(), vary(color, seed + si as f32 * 1.7, 0.05));
    }
    for ri in 1..bands - 1 {
        let t0 = ri as f32 / bands as f32 * std::f32::consts::PI;
        let t1 = (ri + 1) as f32 / bands as f32 * std::f32::consts::PI;
        for si in 0..seg {
            let a0 = si as f32 / seg as f32 * std::f32::consts::TAU;
            let a1 = (si + 1) as f32 / seg as f32 * std::f32::consts::TAU;
            let quad = [pt(t1, a0), pt(t1, a1), pt(t0, a1), pt(t0, a0)];
            let n = ((quad[0] + quad[2]) * 0.5 - c).normalize_or_zero();
            b.quad(quad, n, 0.45, vary(color, seed + ri as f32 * 13.1 + si as f32 * 2.3, 0.06));
        }
    }
    let bot = pt(std::f32::consts::PI, 0.0);
    let t0 = (bands - 1) as f32 / bands as f32 * std::f32::consts::PI;
    for si in 0..seg {
        let a0 = si as f32 / seg as f32 * std::f32::consts::TAU;
        let a1 = (si + 1) as f32 / seg as f32 * std::f32::consts::TAU;
        let (p0, p1) = (pt(t0, a0), pt(t0, a1));
        b.tri([bot, p1, p0], ((bot + p0 + p1) / 3.0 - c).normalize_or_zero(), vary(color, seed + 40.0 + si as f32 * 1.9, 0.05));
    }
}
/// Einzelnes Fiederblatt (Palme/Farn) als spitz zulaufendes, beidseitiges Quad.
fn leaflet(b: &mut Builder, base: Vec3, tip: Vec3, width: f32, side: Vec3, color: [f32; 3]) {
    let side = side.normalize_or_zero() * width * 0.5;
    let n = (tip - base).cross(side).normalize_or_zero();
    b.quad2([base - side, base + side, tip, tip], n, 0.3, color);
}

pub fn pine_geometry() -> Parts {
    let mut parts = Parts::new();
    let bark = part(&mut parts, MAT_BARK);
    // Leicht gebogener Stamm mit Wurzelanlaeufen und Rindenplatten
    path(bark, &[Vec3::new(0.0, -0.15, 0.0), Vec3::new(0.05, 2.2, 0.02), Vec3::new(-0.04, 4.8, -0.02),
                 Vec3::new(0.03, 7.0, 0.0), Vec3::new(0.0, 8.35, 0.0)],
        &[0.38, 0.29, 0.20, 0.13, 0.045], 9, [0.78, 0.65, 0.52]);
    for i in 0..6 {
        let a = i as f32 / 6.0 * std::f32::consts::TAU + 0.35;
        path(bark, &[Vec3::new(0.0, 0.42, 0.0), Vec3::new(a.sin() * 0.55, 0.10, a.cos() * 0.55),
                     Vec3::new(a.sin() * 0.95, -0.12, a.cos() * 0.95)],
            &[0.16, 0.10, 0.035], 5, [0.72, 0.59, 0.47]);
    }
    for i in 0..5 {
        let a = i as f32 * 2.4;
        let y = 0.7 + i as f32 * 0.85;
        let rr = 0.34 - i as f32 * 0.025;
        ell_rot(bark, Vec3::new(a.sin() * rr, y, a.cos() * rr), Vec3::new(0.13, 0.30, 0.06),
            a, 3, 6, [0.62, 0.50, 0.40], i as f32 * 2.0, 0.15);
    }
    // Astquirle: haengende Aeste mit unregelmaessigen Nadelclustern,
    // unten dunkles Blaugruen, oben helleres Gelbgruen.
    let levels = [(2.05, 2.30, 5usize), (2.95, 2.18, 5), (3.85, 1.95, 4), (4.75, 1.68, 4),
                  (5.60, 1.40, 4), (6.40, 1.10, 3), (7.15, 0.78, 3)];
    for (li, (y, len, count)) in levels.iter().enumerate() {
        let t = li as f32 / (levels.len() - 1) as f32;
        let base_col = mixc([0.36, 0.60, 0.42], [0.52, 0.80, 0.50], t);
        for bi in 0..*count {
            let a = bi as f32 / *count as f32 * std::f32::consts::TAU + li as f32 * 0.83;
            let dir = Vec3::new(a.sin(), 0.0, a.cos());
            let jitter = 0.88 + hash01(li as f32 * 17.0 + bi as f32 * 3.7) * 0.28;
            let blen = len * jitter;
            let start = Vec3::new(0.0, *y, 0.0);
            let mid = start + dir * (blen * 0.52) - Vec3::new(0.0, 0.30, 0.0);
            let end = start + dir * blen + Vec3::new(0.0, 0.10, 0.0);
            let bark = part(&mut parts, MAT_BARK);
            path(bark, &[start, mid, end], &[0.075, 0.048, 0.018], 4, [0.70, 0.57, 0.45]);
            let leaf = part(&mut parts, MAT_LEAVES);
            let col = mixc(base_col, [0.62, 0.86, 0.52], hash01(bi as f32 * 5.1 + li as f32) * 0.45);
            // Hauptcluster entlang des Astes + versetztes Nebencluster (Luecken statt Kegel)
            let center = start + dir * (blen * 0.66) - Vec3::new(0.0, 0.16, 0.0);
            ell_rot(leaf, center, Vec3::new(0.52, 0.30, blen * 0.46), a, 3, 6, col, li as f32 * 10.0 + bi as f32 * 3.0, 0.22);
            if bi % 2 == 0 {
                let side = Vec3::new(dir.z, 0.0, -dir.x);
                ell_rot(leaf, center + side * 0.34 + Vec3::new(0.0, 0.20, 0.0),
                    Vec3::new(0.40, 0.24, blen * 0.32), a + 0.34, 3, 6, shade(col, 1.10), li as f32 * 7.0 + bi as f32, 0.24);
            }
        }
    }
    // Wipfel
    let leaf = part(&mut parts, MAT_LEAVES);
    ell_rot(leaf, Vec3::new(0.0, 8.05, 0.0), Vec3::new(0.42, 0.72, 0.42), 0.4, 4, 7, [0.54, 0.82, 0.52], 31.0, 0.20);
    ell_rot(leaf, Vec3::new(0.10, 8.62, -0.06), Vec3::new(0.24, 0.46, 0.24), 1.1, 3, 6, [0.58, 0.86, 0.54], 37.0, 0.20);
    // Zapfen
    let cones = part(&mut parts, MAT_BARK);
    for i in 0..4 {
        let a = i as f32 * 2.25;
        let y = 3.1 + (i % 3) as f32 * 1.15;
        ell(cones, Vec3::new(a.sin() * 1.55, y, a.cos() * 1.55), Vec3::new(0.09, 0.17, 0.09),
            3, 6, [0.58, 0.44, 0.32], i as f32 * 3.0, 0.18);
    }
    parts
}
pub fn pine_lod_geometry() -> Parts {
    // Ferne Chunks: Stamm + drei versetzte Cluster statt Detail (LOD)
    let mut parts = Parts::new();
    let bark = part(&mut parts, MAT_BARK);
    path(bark, &[Vec3::new(0.0, -0.1, 0.0), Vec3::new(0.03, 3.2, 0.0), Vec3::new(0.0, 6.4, 0.0)],
        &[0.34, 0.20, 0.06], 6, [0.76, 0.63, 0.50]);
    let leaf = part(&mut parts, MAT_LEAVES);
    for (x, y, z, r, col, seed) in [(0.0, 3.1, 0.0, 2.15, [0.40, 0.64, 0.45], 3.0),
                                    (-0.35, 5.0, 0.25, 1.55, [0.46, 0.72, 0.48], 9.0),
                                    (0.25, 6.7, -0.2, 1.05, [0.52, 0.79, 0.50], 15.0),
                                    (0.0, 8.15, 0.0, 0.55, [0.56, 0.84, 0.52], 21.0)] {
        ell_rot(leaf, Vec3::new(x, y, z), Vec3::new(r, r * 0.78, r), seed, 3, 7, col, seed, 0.20);
    }
    parts
}
pub fn oak_geometry() -> Parts {
    let mut parts = Parts::new();
    let bark = part(&mut parts, MAT_BARK);
    // Knorriger Stamm, der sich in mehrere Hauptäste gabelt
    path(bark, &[Vec3::new(0.0, -0.15, 0.0), Vec3::new(0.10, 1.6, 0.05), Vec3::new(-0.06, 3.1, -0.03)],
        &[0.58, 0.46, 0.34], 10, [0.80, 0.68, 0.55]);
    for i in 0..6 {
        let a = i as f32 / 6.0 * std::f32::consts::TAU + 0.2;
        path(bark, &[Vec3::new(0.0, 0.55, 0.0), Vec3::new(a.sin() * 0.75, 0.12, a.cos() * 0.75),
                     Vec3::new(a.sin() * 1.25, -0.14, a.cos() * 1.25)],
            &[0.20, 0.12, 0.04], 5, [0.74, 0.61, 0.49]);
    }
    // Kronencluster-Zentren (unregelmaessig, mit Luecken)
    let clusters: [(f32, f32, f32, f32); 15] = [
        (0.0, 7.0, 0.0, 1.75), (-1.85, 6.0, 0.55, 1.35), (1.85, 6.25, -0.45, 1.42),
        (0.55, 5.75, 1.85, 1.28), (-0.65, 5.9, -1.80, 1.24), (0.15, 8.35, 0.25, 1.38),
        (-2.55, 5.15, -0.85, 1.02), (2.60, 5.35, 0.95, 1.06), (-1.15, 6.95, 1.55, 1.10),
        (1.30, 7.15, 1.35, 1.04), (-1.45, 7.30, -1.25, 1.08), (1.55, 7.45, -1.45, 1.00),
        (0.0, 5.35, 2.55, 0.92), (-2.85, 6.15, 1.15, 0.88), (2.90, 6.45, -1.05, 0.90),
    ];
    let greens = [[0.46, 0.74, 0.46], [0.54, 0.82, 0.50], [0.62, 0.86, 0.50], [0.50, 0.76, 0.58], [0.68, 0.88, 0.52]];
    // Haupt- und Nebenäste zu den Clustern
    for (i, (x, y, z, _)) in clusters.iter().enumerate() {
        let target = Vec3::new(*x, *y - 0.35, *z);
        let start = Vec3::new(-0.06, 3.0, -0.03);
        let mid = start.lerp(target, 0.48) + Vec3::new((hash01(i as f32 * 3.0) - 0.5) * 0.5, 0.25, (hash01(i as f32 * 7.0) - 0.5) * 0.5);
        let r0 = if i < 6 { 0.20 } else { 0.11 };
        path(bark, &[start, mid, target], &[r0, r0 * 0.62, 0.035], if i < 6 { 6 } else { 5 }, [0.76, 0.64, 0.51]);
    }
    let leaf = part(&mut parts, MAT_LEAVES);
    for (i, (x, y, z, r)) in clusters.iter().enumerate() {
        let col = greens[i % greens.len()];
        leaf_cluster(leaf, Vec3::new(*x, *y, *z), Vec3::new(*r, r * 0.76, *r), col, i as f32 * 4.7 + 2.0);
        // Kleines helles Nebencluster am Rand fuer gebrochene Silhouette
        let a = i as f32 * 2.39;
        ell(leaf, Vec3::new(x + a.sin() * r * 0.82, y + r * 0.38, z + a.cos() * r * 0.82),
            Vec3::new(r * 0.46, r * 0.34, r * 0.46), 3, 6, shade(col, 1.13), i as f32 * 6.1 + 20.0, 0.18);
    }
    // Aepfel mit Stiel
    let apple_pos: Vec<Vec3> = (0..9).map(|i| {
        let a = i as f32 * 2.4 + 0.7;
        Vec3::new(a.sin() * 2.65, 5.15 + (i % 4) as f32 * 0.62, a.cos() * 2.65)
    }).collect();
    let fruit = part(&mut parts, MAT_PLASTER);
    for (i, pos) in apple_pos.iter().enumerate() {
        ell(fruit, *pos, Vec3::new(0.125, 0.14, 0.125), 3, 7, [1.05, 0.38, 0.30], i as f32 * 2.0, 0.05);
    }
    let stems = part(&mut parts, MAT_BARK);
    for pos in &apple_pos {
        path(stems, &[*pos + Vec3::new(0.0, 0.12, 0.0), *pos + Vec3::new(0.03, 0.28, 0.0)],
            &[0.016, 0.012], 4, WOOD_DARK);
    }
    parts
}
pub fn palm_geometry() -> Parts {
    let mut parts = Parts::new();
    let bark = part(&mut parts, MAT_BARK);
    // Gebogener Stamm mit Ringnarben
    let mut prev = Vec3::new(0.0, -0.12, 0.0);
    let mut centers = Vec::new();
    for i in 1..=6 {
        let t = i as f32 / 6.0;
        let cur = Vec3::new(t * t * 1.65, t * 6.45, (t * 2.2).sin() * 0.10);
        path(bark, &[prev, cur], &[0.30 - (t - 1.0 / 6.0) * 0.13, 0.30 - t * 0.13], 9, [0.88, 0.77, 0.60]);
        centers.push(cur);
        prev = cur;
    }
    for (i, c) in centers.iter().enumerate() {
        let r = 0.30 - (i as f32 + 1.0) / 6.0 * 0.13;
        ring_y(bark, *c, r + 0.015, r + 0.015, 0.035, 9, [0.72, 0.60, 0.45]);
    }
    for i in 0..5 {
        let a = i as f32 * 1.35;
        path(bark, &[Vec3::new(0.0, 0.35, 0.0), Vec3::new(a.sin() * 0.62, -0.10, a.cos() * 0.62)],
            &[0.13, 0.035], 5, [0.80, 0.68, 0.52]);
    }
    let top = Vec3::new(1.65, 6.45, 0.08);
    let leaf = part(&mut parts, MAT_LEAVES);
    // Wedel: gebogene Mittelrippe mit Fiederblaettern beidseits
    for i in 0..11 {
        let a = i as f32 / 11.0 * std::f32::consts::TAU + (hash01(i as f32 * 3.0) - 0.5) * 0.25;
        let dir = Vec3::new(a.sin(), 0.0, a.cos());
        let side = Vec3::new(dir.z, 0.0, -dir.x);
        let lift = 0.75 + hash01(i as f32 * 7.0) * 0.65;
        let len = 3.05 + hash01(i as f32 * 11.0) * 0.75;
        let mid = top + dir * (len * 0.52) + Vec3::new(0.0, lift, 0.0);
        let end = top + dir * len + Vec3::new(0.0, lift - 1.55, 0.0);
        let col = mixc([0.42, 0.78, 0.48], [0.60, 0.92, 0.54], hash01(i as f32 * 5.0));
        blade(leaf, top, mid, end, 0.10, side, shade(col, 0.82));
        for k in 1..=7 {
            let t = k as f32 / 8.0;
            let base = top * (1.0 - t) * (1.0 - t) + mid * 2.0 * (1.0 - t) * t + end * t * t;
            let flen = (0.95 - t * 0.42) * (0.85 + hash01(i as f32 * 13.0 + k as f32) * 0.3);
            for sgn in [-1.0f32, 1.0] {
                let tip = base + side * (sgn * flen) + dir * (flen * 0.38) - Vec3::new(0.0, flen * 0.30, 0.0);
                leaflet(leaf, base, tip, 0.085, dir, vary(col, i as f32 * 20.0 + k as f32 * 2.0 + sgn, 0.09));
            }
        }
    }
    // Trockene Wedel als Rock unter der Krone
    let dry = part(&mut parts, MAT_THATCH);
    for i in 0..7 {
        let a = i as f32 / 7.0 * std::f32::consts::TAU + 0.3;
        let dir = Vec3::new(a.sin(), 0.0, a.cos());
        blade(dry, top - Vec3::new(0.0, 0.18, 0.0), top + dir * 0.75 - Vec3::new(0.0, 0.75, 0.0),
            top + dir * 1.05 - Vec3::new(0.0, 1.65, 0.0), 0.20, Vec3::new(dir.z, 0.0, -dir.x), [0.92, 0.78, 0.50]);
    }
    let nuts = part(&mut parts, MAT_LEATHER);
    for i in 0..5 {
        let a = i as f32 * 1.45;
        ell(nuts, top + Vec3::new(a.sin() * 0.34, -0.34 - (i % 2) as f32 * 0.14, a.cos() * 0.34),
            Vec3::new(0.18, 0.21, 0.18), 3, 7, [0.72, 0.58, 0.40], i as f32 * 2.0, 0.06);
    }
    parts
}
pub fn rock_geometry() -> Parts {
    let mut parts = Parts::new();
    let stone = part(&mut parts, MAT_STONE);
    // Verformter Hauptfels plus Nebenfelsen, Schichtlinien, Moos und Flechten
    ell(stone, Vec3::ZERO, Vec3::new(1.12, 0.88, 1.02), 7, 13, [0.86, 0.87, 0.90], 4.0, 0.26);
    ell(stone, Vec3::new(0.78, -0.38, 0.42), Vec3::new(0.58, 0.44, 0.52), 5, 9, [0.80, 0.81, 0.85], 11.0, 0.28);
    ell(stone, Vec3::new(-0.72, -0.48, -0.38), Vec3::new(0.50, 0.38, 0.46), 5, 9, [0.83, 0.84, 0.87], 17.0, 0.28);
    ell(stone, Vec3::new(0.18, 0.62, -0.52), Vec3::new(0.55, 0.42, 0.48), 5, 9, [0.90, 0.90, 0.93], 23.0, 0.24);
    for (y, r) in [(-0.28, 1.10), (0.12, 1.13), (0.48, 0.98)] {
        ring_y(stone, Vec3::new(0.0, y, 0.0), r, r * 0.92, 0.035, 14, [0.70, 0.71, 0.76]);
    }
    let moss = part(&mut parts, MAT_LEAVES);
    for (x, y, z, r, seed) in [(0.30, 0.82, 0.22, 0.46, 3.0), (-0.48, 0.66, -0.30, 0.36, 8.0),
                               (0.05, 0.94, -0.42, 0.32, 13.0), (0.82, 0.18, 0.62, 0.30, 18.0),
                               (-0.88, 0.05, 0.48, 0.27, 23.0)] {
        leaf_cluster(moss, Vec3::new(x, y, z), Vec3::new(r, r * 0.34, r), [0.48, 0.76, 0.50], seed);
    }
    let lichen = part(&mut parts, MAT_PLASTER);
    for i in 0..6 {
        let a = i as f32 * 1.25;
        ell_rot(lichen, Vec3::new(a.sin() * 1.02, 0.28 + (i % 3) as f32 * 0.24, a.cos() * 0.94),
            Vec3::new(0.16, 0.10, 0.05), a, 3, 6, [0.78, 0.84, 0.66], i as f32 * 3.0, 0.15);
    }
    parts
}

/// Ring in der YZ-Ebene (Steigbuegel, Truhengriff).
fn ring_yz(b: &mut Builder, c: Vec3, r: f32, tube_r: f32, seg: usize, color: [f32; 3]) {
    let mut pts = Vec::with_capacity(seg + 1);
    for i in 0..=seg {
        let a = i as f32 / seg as f32 * std::f32::consts::TAU;
        pts.push(Vec3::new(c.x, c.y + r * a.cos(), c.z + r * a.sin()));
    }
    path(b, &pts, &vec![tube_r; seg + 1], 4, color);
}
/// Ring in der XY-Ebene (Bauchgurt, Nasenband, Halsband eines Tieres).
fn ring_z(b: &mut Builder, c: Vec3, rx: f32, ry: f32, tube_r: f32, seg: usize, color: [f32; 3]) {
    let mut pts = Vec::with_capacity(seg + 1);
    for i in 0..=seg {
        let a = i as f32 / seg as f32 * std::f32::consts::TAU;
        pts.push(Vec3::new(c.x + rx * a.sin(), c.y + ry * a.cos(), c.z));
    }
    path(b, &pts, &vec![tube_r; seg + 1], 4, color);
}

pub fn humanoid_geometry() -> Parts {
    // NPC/Spieler, proportioniert (~1,9 m ohne Hut): Torso-Loft mit Taille,
    // Weste, Guertel mit Beutel, Umhang, Kopf mit Gesicht, Haaren und Hut.
    // Arme/Beine kommen animiert als Gliedmassen dazu (Schulter +-0.46/1.02,
    // Huefte +-0.18/0.55 bleiben die Andockpunkte).
    let mut parts = Parts::new();
    {
        let cloth = part(&mut parts, MAT_CLOTH);
        // Tunika-Torso: Huefte -> Taille -> Brust -> Schultern
        loft_y(cloth, Vec3::ZERO, &[(0.46, 0.30, 0.205, 0.0), (0.66, 0.335, 0.23, 0.0),
            (0.88, 0.305, 0.21, 0.005), (1.06, 0.355, 0.24, 0.01), (1.23, 0.395, 0.255, 0.005),
            (1.35, 0.365, 0.23, -0.01), (1.43, 0.19, 0.155, -0.01)], 14, WHITE, true);
        // Ausgestellter Tunika-Saum
        loft_y(cloth, Vec3::ZERO, &[(0.36, 0.415, 0.30, 0.0), (0.50, 0.375, 0.27, 0.0),
            (0.68, 0.34, 0.24, 0.0)], 14, [0.94, 0.94, 0.94], false);
        // Aermelansatz von Schulterplatte zum Arm-Andockpunkt
        for lx in [-0.455, 0.455] {
            ell(cloth, Vec3::new(lx, 1.16, 0.0), Vec3::new(0.145, 0.20, 0.15), 4, 8, WHITE, lx * 10.0, 0.03);
        }
        // Umhang mit Wellen und Schal
        cloth_grid(cloth, [Vec3::new(-0.40, 0.42, -0.40), Vec3::new(0.40, 0.42, -0.40),
                           Vec3::new(0.36, 1.36, -0.27), Vec3::new(-0.36, 1.36, -0.27)],
            6, 6, -0.09, [0.70, 0.70, 0.76], None);
        ring_y(cloth, Vec3::new(0.0, 1.415, 0.0), 0.20, 0.165, 0.055, 12, [0.88, 0.88, 0.88]);
        blade(cloth, Vec3::new(0.10, 1.40, 0.22), Vec3::new(0.14, 1.12, 0.31), Vec3::new(0.11, 0.92, 0.30),
            0.15, Vec3::X, [0.90, 0.90, 0.90]);
    }
    {
        let leather = part(&mut parts, MAT_LEATHER);
        // Weste ueber der Tunika, vorne offen wirkend durch helles Brustdreieck (Stoff)
        loft_y(leather, Vec3::ZERO, &[(0.90, 0.33, 0.235, 0.005), (1.08, 0.375, 0.26, 0.01),
            (1.25, 0.41, 0.27, 0.005), (1.34, 0.36, 0.235, -0.005)], 14, [0.94, 0.84, 0.72], false);
        // Guertel, Beutel, Trankflasche, Dolchscheide, Schulterriemen
        ring_y(leather, Vec3::new(0.0, 0.855, 0.005), 0.325, 0.23, 0.055, 14, [0.82, 0.68, 0.52]);
        ell(leather, Vec3::new(0.34, 0.70, 0.20), Vec3::new(0.13, 0.17, 0.10), 4, 8, [0.88, 0.74, 0.56], 4.0, 0.06);
        ell(leather, Vec3::new(-0.36, 0.72, 0.10), Vec3::new(0.11, 0.14, 0.09), 4, 8, [0.84, 0.70, 0.53], 7.0, 0.06);
        path(leather, &[Vec3::new(-0.30, 1.32, 0.22), Vec3::new(0.02, 1.08, 0.30), Vec3::new(0.32, 0.86, 0.22)],
            &[0.045, 0.045, 0.045], 5, [0.80, 0.66, 0.50]);
        path(leather, &[Vec3::new(-0.34, 0.82, 0.16), Vec3::new(-0.42, 0.58, 0.20), Vec3::new(-0.44, 0.42, 0.18)],
            &[0.055, 0.045, 0.02], 6, [0.78, 0.64, 0.48]);
    }
    {
        let cloth = part(&mut parts, MAT_CLOTH);
        cloth_grid(cloth, [Vec3::new(-0.16, 0.94, 0.285), Vec3::new(0.16, 0.94, 0.285),
                           Vec3::new(0.07, 1.34, 0.265), Vec3::new(-0.07, 1.34, 0.265)],
            3, 4, 0.02, WHITE, None);
    }
    {
        let metal = part(&mut parts, MAT_METAL);
        // Schulterplatten, Guertelschnalle, Dolchgriff
        for lx in [-0.44, 0.44] {
            ell_rot(metal, Vec3::new(lx, 1.335, 0.0), Vec3::new(0.19, 0.115, 0.20), lx, 4, 9,
                [0.96, 0.98, 1.02], lx * 8.0, 0.03);
            ell_rot(metal, Vec3::new(lx * 1.04, 1.24, 0.0), Vec3::new(0.16, 0.09, 0.17), lx, 3, 8,
                [0.88, 0.90, 0.96], lx * 9.0, 0.03);
        }
        rounded_box(metal, Vec3::new(0.0, 0.855, 0.255), Vec3::new(0.085, 0.065, 0.03), 0.0, GOLD, 0.6);
        path(metal, &[Vec3::new(-0.33, 0.84, 0.17), Vec3::new(-0.30, 0.96, 0.19)], &[0.032, 0.028], 6, IRON);
        ball(metal, Vec3::new(-0.295, 0.99, 0.195), 0.045, GOLD);
        // Brustmedaillon
        ell(metal, Vec3::new(0.0, 1.20, 0.285), Vec3::new(0.055, 0.07, 0.025), 3, 7, GOLD, 2.0, 0.02);
    }
    {
        let skin = part(&mut parts, MAT_PLASTER);
        path(skin, &[Vec3::new(0.0, 1.34, 0.0), Vec3::new(0.0, 1.52, 0.01)], &[0.095, 0.085], 9, SKIN);
        // Kopf mit Kiefer, Wangen, Nase, Brauen, Augen, Ohren, Mund
        ell(skin, Vec3::new(0.0, 1.67, 0.0), Vec3::new(0.205, 0.255, 0.225), 6, 12, SKIN, 3.0, 0.015);
        ell(skin, Vec3::new(0.0, 1.52, 0.055), Vec3::new(0.155, 0.13, 0.16), 4, 9, shade(SKIN, 0.97), 5.0, 0.02);
        ell(skin, Vec3::new(0.0, 1.625, 0.235), Vec3::new(0.042, 0.075, 0.055), 3, 7, shade(SKIN, 0.99), 6.0, 0.02);
        for lx in [-0.205, 0.205] {
            ell(skin, Vec3::new(lx, 1.66, 0.0), Vec3::new(0.035, 0.065, 0.05), 3, 6, SKIN, lx * 20.0, 0.02);
        }
        for lx in [-0.078, 0.078] {
            ell(skin, Vec3::new(lx, 1.705, 0.208), Vec3::new(0.030, 0.021, 0.016), 3, 6, [0.14, 0.11, 0.10], lx * 30.0, 0.0);
            path(skin, &[Vec3::new(lx - 0.045, 1.755, 0.205), Vec3::new(lx, 1.77, 0.22), Vec3::new(lx + 0.045, 1.755, 0.205)],
                &[0.013, 0.015, 0.013], 4, [0.42, 0.32, 0.24]);
        }
        path(skin, &[Vec3::new(-0.055, 1.525, 0.205), Vec3::new(0.0, 1.515, 0.22), Vec3::new(0.055, 1.525, 0.205)],
            &[0.011, 0.012, 0.011], 4, [0.72, 0.46, 0.40]);
        // Trankflasche am Guertel (leuchtet leicht)
        lathe_vary(skin, Vec3::new(0.40, 0.62, -0.10), &[(0.055, 0.0), (0.085, 0.09), (0.06, 0.20), (0.035, 0.27)],
            8, [0.55, 1.15, 0.85]);
    }
    {
        let hair = part(&mut parts, MAT_FUR);
        // Haarkappe, Seitenhaare, Zopf
        ell(hair, Vec3::new(0.0, 1.79, -0.045), Vec3::new(0.225, 0.20, 0.24), 5, 11, [0.58, 0.44, 0.33], 8.0, 0.07);
        for lx in [-0.20, 0.20] {
            ell(hair, Vec3::new(lx, 1.62, -0.05), Vec3::new(0.07, 0.19, 0.13), 4, 7, [0.55, 0.42, 0.32], lx * 12.0, 0.08);
        }
        path(hair, &[Vec3::new(0.0, 1.78, -0.24), Vec3::new(0.04, 1.48, -0.34), Vec3::new(0.0, 1.18, -0.36)],
            &[0.075, 0.06, 0.025], 7, [0.56, 0.43, 0.32]);
        // Hut: geschwungene Krempe, gerundete Krone, Band
        loft_y(hair, Vec3::ZERO, &[(1.845, 0.40, 0.40, -0.01), (1.875, 0.42, 0.42, -0.01),
            (1.91, 0.27, 0.27, -0.01)], 13, [0.78, 0.65, 0.47], false);
        loft_y(hair, Vec3::ZERO, &[(1.89, 0.255, 0.255, -0.01), (2.02, 0.235, 0.235, -0.01),
            (2.10, 0.17, 0.17, -0.01), (2.14, 0.05, 0.05, -0.01)], 12, [0.82, 0.69, 0.50], true);
        ring_y(hair, Vec3::new(0.0, 1.93, -0.01), 0.26, 0.26, 0.035, 13, [0.55, 0.42, 0.30]);
        // Feder am Hut
        blade(hair, Vec3::new(0.22, 1.94, -0.05), Vec3::new(0.38, 2.14, -0.12), Vec3::new(0.46, 2.30, -0.20),
            0.11, Vec3::Z, [0.72, 0.82, 0.95]);
    }
    parts
}
pub fn wolf_geometry() -> Parts {
    let mut parts = Parts::new();
    {
        let fur = part(&mut parts, MAT_FUR);
        // Rumpf-Loft: Kruppe -> Ruecken -> Brust -> Nacken
        loft_z(fur, &[(-1.08, 0.78, 0.16, 0.22), (-0.78, 0.74, 0.32, 0.36), (-0.28, 0.71, 0.365, 0.395),
            (0.24, 0.72, 0.37, 0.40), (0.60, 0.80, 0.325, 0.365), (0.88, 0.93, 0.24, 0.28)], 13, WHITE);
        // Schulter- und Oberschenkelmuskeln ueber den animierten Beinen
        for lx in [-0.27, 0.27] {
            ell(fur, Vec3::new(lx, 0.64, 0.46), Vec3::new(0.16, 0.31, 0.30), 4, 8, [0.96, 0.96, 0.96], lx * 10.0, 0.05);
            ell(fur, Vec3::new(lx, 0.66, -0.55), Vec3::new(0.18, 0.33, 0.36), 4, 8, [0.95, 0.95, 0.95], lx * 12.0, 0.05);
        }
        // Maehne/Kragen, Rueckenstreifen, Bauch
        ell(fur, Vec3::new(0.0, 0.92, 0.66), Vec3::new(0.34, 0.38, 0.34), 5, 10, [0.88, 0.88, 0.90], 6.0, 0.14);
        ell(fur, Vec3::new(0.0, 1.02, -0.18), Vec3::new(0.24, 0.16, 0.78), 4, 8, [0.80, 0.80, 0.84], 9.0, 0.12);
        ell(fur, Vec3::new(0.0, 0.48, 0.02), Vec3::new(0.28, 0.20, 0.66), 4, 8, [1.04, 1.04, 1.02], 12.0, 0.06);
        // Kopf-Loft mit verjuengter Schnauze
        loft_z(fur, &[(0.80, 0.96, 0.245, 0.27), (1.04, 1.01, 0.225, 0.245), (1.24, 0.97, 0.165, 0.185),
            (1.44, 0.91, 0.11, 0.125), (1.58, 0.89, 0.055, 0.07)], 11, [0.97, 0.97, 0.97]);
        // Unterkiefer
        loft_z(fur, &[(0.96, 0.82, 0.16, 0.11), (1.22, 0.80, 0.12, 0.09), (1.46, 0.81, 0.07, 0.06)], 9, [0.92, 0.92, 0.92]);
        for lx in [-0.15, 0.15] {
            ell_rot(fur, Vec3::new(lx, 1.27, 0.90), Vec3::new(0.075, 0.17, 0.05), lx * 2.0, 3, 7, [0.90, 0.90, 0.92], lx * 20.0, 0.05);
            ell(fur, Vec3::new(lx * 0.92, 1.08, 1.16), Vec3::new(0.075, 0.045, 0.06), 3, 6, [0.86, 0.86, 0.88], lx * 22.0, 0.05);
        }
        // Buschige Rute, gebogen
        path(fur, &[Vec3::new(0.0, 0.86, -1.02), Vec3::new(0.05, 0.72, -1.38), Vec3::new(0.02, 0.48, -1.62),
                    Vec3::new(-0.03, 0.34, -1.78)], &[0.10, 0.145, 0.12, 0.04], 8, [0.90, 0.90, 0.92]);
    }
    {
        let dark = part(&mut parts, MAT_PLASTER);
        ell(dark, Vec3::new(0.0, 0.92, 1.60), Vec3::new(0.065, 0.055, 0.05), 3, 7, [0.12, 0.10, 0.10], 2.0, 0.02);
        for lx in [-0.115, 0.115] {
            ell(dark, Vec3::new(lx, 1.06, 1.22), Vec3::new(0.032, 0.028, 0.02), 3, 6, [1.35, 0.55, 0.18], lx * 30.0, 0.0);
            ell(dark, Vec3::new(lx, 1.27, 0.94), Vec3::new(0.04, 0.10, 0.025), 3, 6, [0.95, 0.72, 0.66], lx * 24.0, 0.02);
        }
        // Fangzaehne und Zunge
        for lx in [-0.075, 0.075] {
            ell(dark, Vec3::new(lx, 0.80, 1.44), Vec3::new(0.022, 0.075, 0.022), 3, 5, [1.08, 1.06, 0.98], lx * 40.0, 0.0);
        }
        for i in 0..4 {
            ell(dark, Vec3::new(-0.045 + i as f32 * 0.03, 0.845, 1.50), Vec3::new(0.013, 0.035, 0.013), 2, 5,
                [1.08, 1.06, 0.98], i as f32, 0.0);
        }
        ell(dark, Vec3::new(0.0, 0.78, 1.42), Vec3::new(0.055, 0.025, 0.14), 3, 6, [1.02, 0.52, 0.55], 7.0, 0.03);
    }
    parts
}
pub fn goblin_geometry() -> Parts {
    let mut parts = Parts::new();
    {
        let skin = part(&mut parts, MAT_PLASTER);
        // Gebueckter Torso-Loft (Front wandert nach vorne)
        loft_y(skin, Vec3::ZERO, &[(0.40, 0.29, 0.205, 0.0), (0.63, 0.335, 0.24, 0.02),
            (0.86, 0.315, 0.225, 0.06), (1.06, 0.365, 0.25, 0.105), (1.23, 0.34, 0.23, 0.14),
            (1.34, 0.19, 0.155, 0.165)], 13, WHITE, true);
        ell(skin, Vec3::new(0.0, 0.72, 0.20), Vec3::new(0.27, 0.28, 0.20), 4, 9, [0.98, 0.98, 0.98], 4.0, 0.04);
        for lx in [-0.44, 0.44] {
            ell(skin, Vec3::new(lx, 1.14, 0.10), Vec3::new(0.14, 0.19, 0.15), 4, 8, WHITE, lx * 10.0, 0.04);
        }
        // Kopf: Schaedel, Kiefer, Brauenwulst, lange Nase, spitze Ohren
        path(skin, &[Vec3::new(0.0, 1.28, 0.16), Vec3::new(0.0, 1.44, 0.20)], &[0.11, 0.10], 8, WHITE);
        ell(skin, Vec3::new(0.0, 1.56, 0.20), Vec3::new(0.27, 0.28, 0.27), 6, 12, [0.98, 0.98, 0.98], 6.0, 0.03);
        ell(skin, Vec3::new(0.0, 1.40, 0.30), Vec3::new(0.19, 0.13, 0.18), 4, 9, [0.96, 0.96, 0.96], 8.0, 0.03);
        ell(skin, Vec3::new(0.0, 1.63, 0.43), Vec3::new(0.20, 0.075, 0.09), 4, 8, [0.94, 0.94, 0.94], 10.0, 0.04);
        path(skin, &[Vec3::new(0.0, 1.58, 0.44), Vec3::new(0.0, 1.50, 0.62), Vec3::new(0.0, 1.42, 0.74)],
            &[0.065, 0.05, 0.028], 7, [0.97, 0.97, 0.97]);
        for sx in [-1.0f32, 1.0] {
            path(skin, &[Vec3::new(sx * 0.24, 1.60, 0.16), Vec3::new(sx * 0.52, 1.72, 0.10), Vec3::new(sx * 0.78, 1.86, 0.02)],
                &[0.095, 0.065, 0.012], 7, [0.96, 0.96, 0.96]);
            blade(skin, Vec3::new(sx * 0.30, 1.60, 0.22), Vec3::new(sx * 0.55, 1.70, 0.18), Vec3::new(sx * 0.74, 1.82, 0.10),
                0.10, Vec3::Y, [1.02, 0.78, 0.70]);
        }
        for lx in [-0.11, 0.11] {
            ell(skin, Vec3::new(lx, 1.60, 0.455), Vec3::new(0.038, 0.032, 0.02), 3, 6, [1.35, 0.32, 0.16], lx * 30.0, 0.0);
        }
        // Hauer von unten, Zaehne von oben
        for lx in [-0.10, 0.10] {
            ell(skin, Vec3::new(lx, 1.38, 0.46), Vec3::new(0.025, 0.085, 0.025), 3, 5, [1.10, 1.05, 0.92], lx * 40.0, 0.0);
        }
        for i in 0..5 {
            ell(skin, Vec3::new(-0.08 + i as f32 * 0.04, 1.42, 0.47), Vec3::new(0.015, 0.04, 0.015), 2, 5,
                [1.08, 1.03, 0.90], i as f32, 0.0);
        }
        // Warzen
        for (x, y, z) in [(0.16, 1.48, 0.42), (-0.20, 1.70, 0.36), (0.08, 1.78, 0.38)] {
            ball(skin, Vec3::new(x, y, z), 0.028, [0.90, 0.90, 0.88]);
        }
    }
    {
        let leather = part(&mut parts, MAT_LEATHER);
        // Zerfetzte Weste, Guertel, Lendenschurz-Streifen, Beutel
        loft_y(leather, Vec3::ZERO, &[(0.92, 0.345, 0.255, 0.07), (1.10, 0.385, 0.27, 0.11),
            (1.25, 0.35, 0.24, 0.145)], 13, [0.82, 0.70, 0.56], false);
        ring_y(leather, Vec3::new(0.0, 0.82, 0.045), 0.335, 0.25, 0.06, 13, [0.78, 0.64, 0.48]);
        for i in 0..7 {
            let a = i as f32 / 7.0 * std::f32::consts::TAU;
            let dir = Vec3::new(a.sin(), 0.0, a.cos());
            blade(leather, dir * 0.30 + Vec3::new(0.0, 0.80, 0.04), dir * 0.36 + Vec3::new(0.0, 0.55, 0.04),
                dir * 0.34 + Vec3::new(0.0, 0.34 + hash01(i as f32 * 3.0) * 0.10, 0.04),
                0.17, Vec3::new(dir.z, 0.0, -dir.x), [0.80, 0.67, 0.51]);
        }
        ell(leather, Vec3::new(0.36, 0.66, 0.18), Vec3::new(0.12, 0.15, 0.10), 4, 7, [0.84, 0.71, 0.54], 5.0, 0.07);
        path(leather, &[Vec3::new(-0.28, 1.24, 0.30), Vec3::new(0.05, 1.02, 0.36), Vec3::new(0.34, 0.84, 0.26)],
            &[0.04, 0.04, 0.04], 5, [0.76, 0.62, 0.47]);
    }
    {
        let metal = part(&mut parts, MAT_METAL);
        // Schrott-Schulterplatte, Ohrring, Dolch in der Scheide
        ell_rot(metal, Vec3::new(-0.46, 1.27, 0.10), Vec3::new(0.20, 0.12, 0.21), -0.4, 4, 8, [0.82, 0.84, 0.90], 3.0, 0.08);
        ring_yz(metal, Vec3::new(0.56, 1.62, 0.12), 0.075, 0.016, 9, GOLD);
        path(metal, &[Vec3::new(0.38, 0.80, 0.22), Vec3::new(0.46, 0.58, 0.30), Vec3::new(0.50, 0.42, 0.34)],
            &[0.045, 0.035, 0.012], 6, [0.88, 0.90, 0.96]);
        path(metal, &[Vec3::new(0.32, 0.82, 0.20), Vec3::new(0.36, 0.94, 0.22)], &[0.03, 0.026], 5, IRON_DARK);
    }
    {
        let hair = part(&mut parts, MAT_FUR);
        for i in 0..6 {
            let a = i as f32 * 1.15;
            blade(hair, Vec3::new(a.sin() * 0.14, 1.80, 0.16 + a.cos() * 0.14),
                Vec3::new(a.sin() * 0.22, 2.02, 0.12 + a.cos() * 0.20),
                Vec3::new(a.sin() * 0.30, 2.10, 0.08 + a.cos() * 0.24),
                0.09, Vec3::new(a.cos(), 0.0, -a.sin()), [0.40, 0.34, 0.28]);
        }
    }
    parts
}
pub fn skeleton_geometry() -> Parts {
    let mut parts = Parts::new();
    {
        let bone = part(&mut parts, MAT_PLASTER);
        // Schaedel mit Gesicht, Wangen, Kiefer und Zaehnen
        ell(bone, Vec3::new(0.0, 1.62, -0.01), Vec3::new(0.235, 0.28, 0.26), 6, 12, WHITE, 3.0, 0.02);
        ell(bone, Vec3::new(0.0, 1.50, 0.13), Vec3::new(0.175, 0.16, 0.15), 4, 9, [0.97, 0.97, 0.95], 5.0, 0.02);
        for lx in [-0.16, 0.16] {
            ell(bone, Vec3::new(lx, 1.52, 0.16), Vec3::new(0.07, 0.09, 0.07), 3, 7, [0.96, 0.96, 0.94], lx * 20.0, 0.02);
        }
        ell(bone, Vec3::new(0.0, 1.36, 0.10), Vec3::new(0.16, 0.09, 0.17), 4, 9, [0.95, 0.95, 0.93], 7.0, 0.02);
        for i in 0..7 {
            let lx = -0.09 + i as f32 * 0.03;
            ell(bone, Vec3::new(lx, 1.435, 0.245), Vec3::new(0.013, 0.035, 0.013), 2, 5, [1.04, 1.03, 0.98], i as f32, 0.0);
            ell(bone, Vec3::new(lx, 1.405, 0.24), Vec3::new(0.012, 0.028, 0.012), 2, 5, [1.02, 1.01, 0.96], i as f32 + 9.0, 0.0);
        }
        // Augenhoehlen, Geisterlichter, Nasenhoehle, Schaedelriss
        for lx in [-0.09, 0.09] {
            ell(bone, Vec3::new(lx, 1.64, 0.225), Vec3::new(0.055, 0.065, 0.03), 3, 7, [0.07, 0.07, 0.09], lx * 30.0, 0.0);
            ball(bone, Vec3::new(lx, 1.64, 0.245), 0.030, [0.40, 1.05, 1.35]);
        }
        ell(bone, Vec3::new(0.0, 1.53, 0.26), Vec3::new(0.032, 0.055, 0.025), 3, 6, [0.08, 0.08, 0.10], 4.0, 0.0);
        path(bone, &[Vec3::new(0.10, 1.88, 0.10), Vec3::new(0.14, 1.76, 0.16), Vec3::new(0.11, 1.66, 0.20)],
            &[0.008, 0.008, 0.008], 4, [0.45, 0.45, 0.44]);
        // Wirbelsaeule aus einzelnen Wirbeln
        for i in 0..7 {
            let y = 0.78 + i as f32 * 0.095;
            ell(bone, Vec3::new(0.0, y, -0.06), Vec3::new(0.085, 0.045, 0.075), 3, 7, [0.96, 0.96, 0.94], i as f32 * 2.0, 0.03);
            path(bone, &[Vec3::new(0.0, y, -0.12), Vec3::new(0.0, y - 0.03, -0.22)], &[0.025, 0.012], 4, [0.94, 0.94, 0.92]);
        }
        // Rippen als gebogene Boegen zum Brustbein
        for i in 0..5 {
            let y = 1.30 - i as f32 * 0.135;
            let r = 0.35 - i as f32 * 0.022;
            for sx in [-1.0f32, 1.0] {
                path(bone, &[Vec3::new(0.0, y, -0.10), Vec3::new(sx * r, y - 0.05, 0.02),
                             Vec3::new(sx * r * 0.82, y - 0.13, 0.20), Vec3::new(sx * 0.07, y - 0.17, 0.27)],
                    &[0.032, 0.030, 0.028, 0.024], 5, [0.96, 0.96, 0.94]);
            }
        }
        path(bone, &[Vec3::new(0.0, 1.34, 0.26), Vec3::new(0.0, 0.92, 0.24)], &[0.045, 0.038], 6, [0.95, 0.95, 0.93]);
        // Schluesselbeine, Schulterblaetter, Becken
        for sx in [-1.0f32, 1.0] {
            path(bone, &[Vec3::new(0.0, 1.36, 0.22), Vec3::new(sx * 0.28, 1.34, 0.14), Vec3::new(sx * 0.46, 1.26, 0.02)],
                &[0.032, 0.03, 0.036], 5, [0.96, 0.96, 0.94]);
            ell(bone, Vec3::new(sx * 0.24, 1.18, -0.22), Vec3::new(0.17, 0.24, 0.045), 4, 7, [0.94, 0.94, 0.92], sx * 8.0, 0.04);
            ell(bone, Vec3::new(sx * 0.24, 0.72, 0.0), Vec3::new(0.17, 0.20, 0.16), 4, 8, [0.95, 0.95, 0.93], sx * 10.0, 0.03);
            ell(bone, Vec3::new(sx * 0.46, 1.24, 0.0), Vec3::new(0.11, 0.13, 0.12), 3, 7, [0.96, 0.96, 0.94], sx * 12.0, 0.03);
        }
        ell(bone, Vec3::new(0.0, 0.70, -0.04), Vec3::new(0.20, 0.17, 0.15), 4, 8, [0.94, 0.94, 0.92], 9.0, 0.03);
    }
    {
        let metal = part(&mut parts, MAT_METAL);
        // Rostige Ruestungsreste: Brustplatte, Schulterplatte, Guertel, Schwert
        ell(metal, Vec3::new(0.17, 1.18, 0.24), Vec3::new(0.20, 0.27, 0.07), 4, 8, [0.78, 0.72, 0.66], 4.0, 0.10);
        ell_rot(metal, Vec3::new(-0.48, 1.32, 0.0), Vec3::new(0.19, 0.11, 0.20), -0.4, 4, 8, [0.80, 0.76, 0.70], 6.0, 0.10);
        ring_y(metal, Vec3::new(0.0, 0.84, 0.0), 0.30, 0.22, 0.045, 12, [0.72, 0.68, 0.62]);
        path(metal, &[Vec3::new(0.40, 0.82, 0.14), Vec3::new(0.52, 0.52, 0.28), Vec3::new(0.56, 0.30, 0.36)],
            &[0.045, 0.038, 0.012], 6, [0.82, 0.84, 0.90]);
        path(metal, &[Vec3::new(0.34, 0.84, 0.12), Vec3::new(0.30, 0.98, 0.14)], &[0.03, 0.026], 5, IRON_DARK);
    }
    {
        let cloth = part(&mut parts, MAT_CLOTH);
        // Zerfetzter Umhang
        cloth_grid(cloth, [Vec3::new(-0.38, 0.38, -0.34), Vec3::new(0.38, 0.46, -0.34),
                           Vec3::new(0.34, 1.34, -0.26), Vec3::new(-0.34, 1.34, -0.26)],
            5, 5, -0.08, [0.42, 0.40, 0.48], None);
        for i in 0..4 {
            let lx = -0.30 + i as f32 * 0.20;
            blade(cloth, Vec3::new(lx, 0.48, -0.35), Vec3::new(lx + 0.03, 0.28, -0.38), Vec3::new(lx, 0.12, -0.36),
                0.13, Vec3::X, [0.40, 0.38, 0.46]);
        }
    }
    parts
}
pub fn bear_geometry() -> Parts {
    let mut parts = Parts::new();
    {
        let fur = part(&mut parts, MAT_FUR);
        loft_z(fur, &[(-1.18, 0.88, 0.30, 0.40), (-0.88, 0.86, 0.52, 0.56), (-0.30, 0.84, 0.58, 0.60),
            (0.30, 0.88, 0.56, 0.60), (0.72, 1.00, 0.48, 0.55), (1.02, 1.10, 0.36, 0.42)], 14, WHITE);
        // Schulterbuckel, Brust, Bauch
        ell(fur, Vec3::new(0.0, 1.34, 0.42), Vec3::new(0.44, 0.36, 0.52), 5, 10, [0.97, 0.97, 0.97], 5.0, 0.10);
        ell(fur, Vec3::new(0.0, 0.52, -0.05), Vec3::new(0.44, 0.30, 0.80), 4, 9, [1.03, 1.03, 1.01], 8.0, 0.07);
        for lx in [-0.34, 0.34] {
            ell(fur, Vec3::new(lx, 0.68, 0.48), Vec3::new(0.22, 0.38, 0.36), 4, 8, [0.96, 0.96, 0.96], lx * 10.0, 0.07);
            ell(fur, Vec3::new(lx, 0.70, -0.62), Vec3::new(0.25, 0.42, 0.44), 4, 8, [0.95, 0.95, 0.95], lx * 12.0, 0.07);
        }
        // Kopf-Loft mit Schnauze und Kiefer
        loft_z(fur, &[(0.92, 1.14, 0.34, 0.36), (1.18, 1.16, 0.32, 0.34), (1.42, 1.08, 0.24, 0.26),
            (1.64, 1.00, 0.165, 0.185), (1.80, 0.98, 0.10, 0.12)], 12, [0.97, 0.97, 0.97]);
        loft_z(fur, &[(1.10, 0.92, 0.22, 0.15), (1.42, 0.88, 0.16, 0.12), (1.68, 0.89, 0.10, 0.085)], 10, [0.93, 0.93, 0.93]);
        ell(fur, Vec3::new(0.0, 1.00, 1.58), Vec3::new(0.19, 0.16, 0.24), 4, 8, [0.90, 0.84, 0.76], 11.0, 0.04);
        for lx in [-0.25, 0.25] {
            ell(fur, Vec3::new(lx, 1.48, 1.02), Vec3::new(0.13, 0.14, 0.07), 4, 8, [0.93, 0.93, 0.93], lx * 16.0, 0.06);
            ell(fur, Vec3::new(lx * 1.15, 1.02, 1.22), Vec3::new(0.16, 0.24, 0.22), 4, 8, [0.94, 0.94, 0.94], lx * 18.0, 0.12);
        }
        // Fellzotten am Ruecken, Stummelschwanz
        for i in 0..7 {
            let z = -0.85 + i as f32 * 0.28;
            leaf_cluster(fur, Vec3::new((hash01(i as f32 * 3.0) - 0.5) * 0.4, 1.42 - (i as f32 - 3.0).abs() * 0.05, z),
                Vec3::new(0.34, 0.20, 0.30), [0.90, 0.90, 0.90], i as f32 * 4.0);
        }
        ell(fur, Vec3::new(0.0, 0.98, -1.24), Vec3::new(0.17, 0.17, 0.20), 4, 8, [0.94, 0.94, 0.94], 14.0, 0.10);
    }
    {
        let dark = part(&mut parts, MAT_PLASTER);
        ell(dark, Vec3::new(0.0, 1.04, 1.82), Vec3::new(0.095, 0.075, 0.06), 3, 7, [0.12, 0.10, 0.10], 2.0, 0.02);
        for lx in [-0.16, 0.16] {
            ell(dark, Vec3::new(lx, 1.24, 1.42), Vec3::new(0.036, 0.032, 0.022), 3, 6, [1.30, 0.42, 0.18], lx * 30.0, 0.0);
            ell(dark, Vec3::new(lx * 1.55, 1.48, 1.08), Vec3::new(0.07, 0.08, 0.03), 3, 6, [0.96, 0.78, 0.70], lx * 24.0, 0.02);
            ell(dark, Vec3::new(lx * 0.55, 0.90, 1.70), Vec3::new(0.026, 0.085, 0.026), 3, 5, [1.08, 1.05, 0.96], lx * 40.0, 0.0);
        }
        path(dark, &[Vec3::new(-0.10, 0.92, 1.78), Vec3::new(0.0, 0.89, 1.82), Vec3::new(0.10, 0.92, 1.78)],
            &[0.014, 0.014, 0.014], 4, [0.25, 0.20, 0.18]);
    }
    parts
}
pub fn horse_geometry() -> Parts {
    // Reittier: Rumpf-Loft, gebogener Hals, Kopf-Loft, gegliederte Beine mit
    // Hufen, Maehnen-/Schweifstraehnen, Sattel mit Steigbuegeln, Zaumzeug.
    // Instanzfarbe = Fell.
    let mut parts = Parts::new();
    {
        let fur = part(&mut parts, MAT_FUR);
        loft_z(fur, &[(-1.28, 1.40, 0.30, 0.40), (-0.90, 1.37, 0.445, 0.505), (-0.25, 1.35, 0.465, 0.525),
            (0.42, 1.37, 0.445, 0.505), (0.84, 1.45, 0.385, 0.46), (1.10, 1.60, 0.29, 0.37)], 14, WHITE);
        for lx in [-0.28, 0.28] {
            ell(fur, Vec3::new(lx, 1.40, -0.94), Vec3::new(0.24, 0.45, 0.48), 5, 9, [0.97, 0.97, 0.97], lx * 10.0, 0.04);
            ell(fur, Vec3::new(lx, 1.36, 0.70), Vec3::new(0.22, 0.42, 0.40), 5, 9, [0.97, 0.97, 0.97], lx * 12.0, 0.04);
        }
        ell(fur, Vec3::new(0.0, 1.02, -0.08), Vec3::new(0.38, 0.28, 0.85), 4, 9, [1.02, 1.02, 1.01], 6.0, 0.04);
        // Hals als gebogener, verjuengter Pfad mit Wangen
        path(fur, &[Vec3::new(0.0, 1.52, 0.88), Vec3::new(0.0, 1.92, 1.22), Vec3::new(0.0, 2.26, 1.50)],
            &[0.345, 0.285, 0.225], 12, [0.98, 0.98, 0.98]);
        ell(fur, Vec3::new(0.0, 1.78, 1.02), Vec3::new(0.30, 0.42, 0.42), 4, 9, [0.97, 0.97, 0.97], 8.0, 0.04);
        // Kopf-Loft bis zum Maul
        loft_z(fur, &[(1.40, 2.36, 0.20, 0.265), (1.66, 2.31, 0.18, 0.24), (1.94, 2.21, 0.14, 0.19),
            (2.18, 2.13, 0.11, 0.15), (2.36, 2.09, 0.082, 0.11)], 11, [0.97, 0.97, 0.97]);
        ell(fur, Vec3::new(0.0, 2.18, 1.52), Vec3::new(0.19, 0.20, 0.24), 4, 8, [0.96, 0.96, 0.96], 10.0, 0.03);
        for lx in [-0.14, 0.14] {
            ell_rot(fur, Vec3::new(lx, 2.62, 1.44), Vec3::new(0.06, 0.17, 0.045), lx * 2.0, 3, 7, [0.94, 0.94, 0.94], lx * 20.0, 0.04);
        }
        // Beine: Oberbein, Gelenk, Roehrbein, Fessel (Hufe separat dunkel)
        for lx in [-0.27, 0.27] {
            path(fur, &[Vec3::new(lx, 1.22, 0.72), Vec3::new(lx, 0.72, 0.75), Vec3::new(lx, 0.30, 0.72)],
                &[0.165, 0.105, 0.072], 9, [0.96, 0.96, 0.96]);
            path(fur, &[Vec3::new(lx, 1.18, -0.92), Vec3::new(lx * 1.06, 0.68, -1.02), Vec3::new(lx, 0.30, -0.88)],
                &[0.19, 0.105, 0.072], 9, [0.96, 0.96, 0.96]);
            ell(fur, Vec3::new(lx, 0.24, 0.72), Vec3::new(0.085, 0.11, 0.10), 3, 7, [0.94, 0.94, 0.94], lx * 14.0, 0.04);
            ell(fur, Vec3::new(lx, 0.24, -0.88), Vec3::new(0.085, 0.11, 0.10), 3, 7, [0.94, 0.94, 0.94], lx * 16.0, 0.04);
            // Fesselbehang
            leaf_cluster(fur, Vec3::new(lx, 0.30, 0.64), Vec3::new(0.10, 0.16, 0.10), [0.88, 0.88, 0.88], lx * 30.0);
            leaf_cluster(fur, Vec3::new(lx, 0.30, -0.96), Vec3::new(0.10, 0.16, 0.10), [0.88, 0.88, 0.88], lx * 34.0);
        }
        // Maehne: abgeflachte Straehnen entlang des Halskamms, Schopf
        for i in 0..8 {
            let t = i as f32 / 7.0;
            let pos = Vec3::new(0.10, 1.86 + t * 0.78, 0.82 + t * 0.60);
            ell_rot(fur, pos, Vec3::new(0.075, 0.34 - t * 0.08, 0.20), 0.5, 3, 6,
                [0.46, 0.39, 0.33], i as f32 * 3.0, 0.16);
        }
        leaf_cluster(fur, Vec3::new(0.0, 2.56, 1.58), Vec3::new(0.16, 0.20, 0.22), [0.48, 0.41, 0.35], 21.0);
        // Schweif aus mehreren Straehnen
        for i in 0..5 {
            let off = (i as f32 - 2.0) * 0.055;
            path(fur, &[Vec3::new(off, 1.66, -1.24), Vec3::new(off * 1.7, 1.10, -1.50), Vec3::new(off * 2.1, 0.52, -1.44)],
                &[0.075, 0.065, 0.022], 6, [0.48, 0.41, 0.35]);
        }
    }
    {
        let dark = part(&mut parts, MAT_PLASTER);
        for (lx, lz) in [(-0.27, 0.74), (0.27, 0.74), (-0.27, -0.86), (0.27, -0.86)] {
            ell(dark, Vec3::new(lx, 0.085, lz), Vec3::new(0.105, 0.09, 0.14), 4, 8, [0.34, 0.30, 0.28], lx * 20.0 + lz, 0.04);
        }
        for lx in [-0.175, 0.175] {
            ell(dark, Vec3::new(lx, 2.38, 1.72), Vec3::new(0.028, 0.036, 0.045), 3, 6, [0.12, 0.10, 0.10], lx * 30.0, 0.0);
            ell(dark, Vec3::new(lx * 0.45, 2.10, 2.36), Vec3::new(0.035, 0.045, 0.03), 3, 6, [0.30, 0.24, 0.22], lx * 34.0, 0.02);
            ell(dark, Vec3::new(lx * 0.82, 2.58, 1.47), Vec3::new(0.03, 0.09, 0.02), 3, 5, [0.92, 0.72, 0.66], lx * 26.0, 0.02);
        }
        path(dark, &[Vec3::new(-0.07, 2.00, 2.34), Vec3::new(0.0, 1.98, 2.38), Vec3::new(0.07, 2.00, 2.34)],
            &[0.012, 0.012, 0.012], 4, [0.35, 0.28, 0.25]);
        // Blesse auf der Stirn
        ell(dark, Vec3::new(0.0, 2.34, 1.86), Vec3::new(0.055, 0.20, 0.10), 3, 6, [1.06, 1.05, 1.03], 5.0, 0.03);
    }
    {
        let cloth = part(&mut parts, MAT_CLOTH);
        // Satteldecke mit haengenden Seiten und Bordüre
        rounded_box(cloth, Vec3::new(0.0, 1.80, -0.08), Vec3::new(0.52, 0.09, 0.62), 0.0, [0.82, 0.40, 0.38], 0.62);
        for sx in [-1.0f32, 1.0] {
            cloth_grid(cloth, [Vec3::new(sx * 0.52, 1.18, -0.66), Vec3::new(sx * 0.52, 1.18, 0.50),
                               Vec3::new(sx * 0.50, 1.82, 0.52), Vec3::new(sx * 0.50, 1.82, -0.68)],
                5, 3, -sx * 0.05, [0.82, 0.40, 0.38], Some([0.92, 0.72, 0.42]));
        }
    }
    {
        let leather = part(&mut parts, MAT_LEATHER);
        // Sattelsitz, Vorder-/Hinterzwiesel, Sattelblaetter
        ell_rot(leather, Vec3::new(0.0, 1.93, -0.08), Vec3::new(0.36, 0.13, 0.52), 0.0, 4, 10, [0.92, 0.78, 0.60], 3.0, 0.03);
        ell(leather, Vec3::new(0.0, 2.04, 0.36), Vec3::new(0.26, 0.16, 0.13), 4, 8, [0.88, 0.74, 0.56], 5.0, 0.03);
        ell(leather, Vec3::new(0.0, 2.07, -0.52), Vec3::new(0.30, 0.19, 0.14), 4, 8, [0.88, 0.74, 0.56], 7.0, 0.03);
        ball(leather, Vec3::new(0.0, 2.16, 0.38), 0.075, [0.84, 0.70, 0.52]);
        for sx in [-1.0f32, 1.0] {
            ell(leather, Vec3::new(sx * 0.44, 1.66, 0.08), Vec3::new(0.08, 0.30, 0.42), 4, 8, [0.90, 0.76, 0.58], sx * 9.0, 0.03);
            // Steigbuegelriemen
            path(leather, &[Vec3::new(sx * 0.42, 1.86, -0.02), Vec3::new(sx * 0.54, 1.42, -0.02), Vec3::new(sx * 0.55, 1.12, -0.02)],
                &[0.035, 0.032, 0.032], 5, [0.82, 0.68, 0.50]);
        }
        // Bauchgurt, Brustgurt, Zaumzeug und Zuegel
        ring_z(leather, Vec3::new(0.0, 1.36, -0.02), 0.50, 0.56, 0.045, 14, [0.84, 0.70, 0.52]);
        ring_z(leather, Vec3::new(0.0, 2.14, 2.14), 0.145, 0.185, 0.028, 11, [0.80, 0.66, 0.48]);
        for sx in [-1.0f32, 1.0] {
            path(leather, &[Vec3::new(sx * 0.13, 2.16, 2.14), Vec3::new(sx * 0.20, 2.42, 1.78), Vec3::new(sx * 0.16, 2.58, 1.48)],
                &[0.026, 0.026, 0.024], 5, [0.80, 0.66, 0.48]);
            path(leather, &[Vec3::new(sx * 0.15, 2.08, 2.20), Vec3::new(sx * 0.34, 1.96, 1.55),
                            Vec3::new(sx * 0.30, 2.02, 0.85), Vec3::new(sx * 0.10, 2.10, 0.40)],
                &[0.022, 0.020, 0.020, 0.022], 5, [0.78, 0.64, 0.47]);
        }
        path(leather, &[Vec3::new(-0.40, 1.52, 0.72), Vec3::new(0.0, 1.30, 1.02), Vec3::new(0.40, 1.52, 0.72)],
            &[0.04, 0.04, 0.04], 5, [0.82, 0.68, 0.50]);
        // Satteltaschen
        for sx in [-1.0f32, 1.0] {
            rounded_box(leather, Vec3::new(sx * 0.50, 1.58, -0.72), Vec3::new(0.13, 0.24, 0.30), 0.0, [0.86, 0.72, 0.54], 0.58);
        }
    }
    {
        let metal = part(&mut parts, MAT_METAL);
        for sx in [-1.0f32, 1.0] {
            ring_yz(metal, Vec3::new(sx * 0.55, 1.02, -0.02), 0.11, 0.022, 10, IRON);
            ring_yz(metal, Vec3::new(sx * 0.16, 2.08, 2.20), 0.055, 0.014, 8, IRON);
        }
        ell(metal, Vec3::new(0.0, 1.34, 1.04), Vec3::new(0.07, 0.09, 0.035), 3, 7, GOLD, 4.0, 0.02);
    }
    parts
}
pub fn limb_geometry() -> Parts {
    // Animiertes Glied: organischer, verjuengter Pfad mit Gelenk und
    // gerundetem Ende (Hand/Fuss/Pfote), Ursprung oben, zeigt -y, Laenge 0.55.
    // Ein Material, Farbverlauf Aermel -> Haut/Fell ueber Vertexfarben.
    let mut parts = Parts::new();
    let b = part(&mut parts, MAT_CLOTH);
    path(b, &[Vec3::new(0.0, 0.03, 0.0), Vec3::new(0.0, -0.16, 0.005), Vec3::new(0.0, -0.30, 0.01),
             Vec3::new(0.0, -0.44, 0.02), Vec3::new(0.0, -0.53, 0.035)],
        &[0.105, 0.092, 0.078, 0.064, 0.055], 8, WHITE);
    // Gelenk- und Muskelwoelbung
    ell(b, Vec3::new(0.0, -0.15, 0.0), Vec3::new(0.10, 0.15, 0.10), 3, 7, [0.98, 0.98, 0.98], 3.0, 0.03);
    ell(b, Vec3::new(0.0, -0.31, 0.015), Vec3::new(0.082, 0.09, 0.085), 3, 7, [0.96, 0.95, 0.94], 5.0, 0.03);
    // Manschette oben, Hand/Fuss/Pfote unten mit Zehenansatz
    ring_y(b, Vec3::new(0.0, -0.045, 0.0), 0.105, 0.105, 0.028, 10, [0.86, 0.86, 0.88]);
    ell(b, Vec3::new(0.0, -0.565, 0.075), Vec3::new(0.075, 0.055, 0.13), 3, 7, [1.04, 0.88, 0.74], 7.0, 0.03);
    for lx in [-0.04, 0.0, 0.04] {
        ell(b, Vec3::new(lx, -0.575, 0.19), Vec3::new(0.024, 0.032, 0.045), 2, 5, [1.03, 0.87, 0.73], lx * 60.0, 0.02);
    }
    parts
}
pub fn sword_geometry() -> Parts {
    // Klinge zeigt +z, Griff bei z<0; Instanz transformiert in die Hand.
    let mut parts = Parts::new();
    {
        let metal = part(&mut parts, MAT_METAL);
        // Klinge als verjuengter Loft mit Diamant-Querschnitt und Hohlkehle
        loft_z(metal, &[(0.04, 0.0, 0.034, 0.056), (0.38, 0.0, 0.029, 0.052),
            (0.72, 0.0, 0.023, 0.044), (0.96, 0.0, 0.014, 0.028), (1.10, 0.0, 0.002, 0.004)],
            8, [1.12, 1.15, 1.22]);
        for sx in [-1.0f32, 1.0] {
            path(metal, &[Vec3::new(sx * 0.033, 0.0, 0.12), Vec3::new(sx * 0.028, 0.0, 0.50), Vec3::new(sx * 0.020, 0.0, 0.84)],
                &[0.008, 0.007, 0.005], 4, [0.72, 0.76, 0.86]);
        }
        // Gebogene Parierstange mit Knaufen, Knauf mit Edelstein
        path(metal, &[Vec3::new(-0.21, -0.035, 0.02), Vec3::new(-0.10, 0.01, 0.05), Vec3::new(0.0, 0.02, 0.06),
                      Vec3::new(0.10, 0.01, 0.05), Vec3::new(0.21, -0.035, 0.02)],
            &[0.030, 0.036, 0.040, 0.036, 0.030], 7, GOLD);
        for lx in [-0.22, 0.22] { ball(metal, Vec3::new(lx, -0.04, 0.02), 0.048, GOLD); }
        ell(metal, Vec3::new(0.0, 0.0, -0.34), Vec3::new(0.070, 0.070, 0.085), 4, 8, GOLD, 3.0, 0.02);
    }
    {
        let leather = part(&mut parts, MAT_LEATHER);
        path(leather, &[Vec3::new(0.0, 0.0, -0.28), Vec3::new(0.0, 0.0, -0.12), Vec3::new(0.0, 0.0, 0.03)],
            &[0.046, 0.050, 0.046], 9, [0.80, 0.66, 0.50]);
        for i in 0..5 {
            ring_z(leather, Vec3::new(0.0, 0.0, -0.24 + i as f32 * 0.06), 0.052, 0.052, 0.010, 9, [0.68, 0.54, 0.40]);
        }
    }
    {
        let gem = part(&mut parts, MAT_PLASTER);
        ell(gem, Vec3::new(0.0, 0.0, -0.42), Vec3::new(0.038, 0.038, 0.038), 3, 7, [0.55, 0.85, 1.35], 5.0, 0.05);
    }
    parts
}
pub fn shield_geometry() -> Parts {
    let mut parts = Parts::new();
    // Gewoelbter Schildkoerper als Gitter mit zulaufender Unterkante
    let rows: [(f32, f32); 7] = [(-0.62, 0.06), (-0.48, 0.30), (-0.24, 0.42), (0.02, 0.46),
                                 (0.28, 0.45), (0.50, 0.40), (0.62, 0.30)];
    {
        let wood = part(&mut parts, MAT_PLANKS);
        let cols = 6usize;
        let pt = |row: (f32, f32), fx: f32| {
            let x = (fx * 2.0 - 1.0) * row.1;
            let bulge = 0.13 * (1.0 - (fx * 2.0 - 1.0).powi(2)) + 0.03;
            Vec3::new(x, row.0, bulge)
        };
        for ri in 0..rows.len() - 1 {
            for ci in 0..cols {
                let fx0 = ci as f32 / cols as f32;
                let fx1 = (ci + 1) as f32 / cols as f32;
                wood.quad2([pt(rows[ri], fx0), pt(rows[ri], fx1), pt(rows[ri + 1], fx1), pt(rows[ri + 1], fx0)],
                    Vec3::Z, 0.45, vary([0.94, 0.86, 0.74], ri as f32 * 7.0 + ci as f32 * 2.0, 0.05));
            }
        }
        // Plankenfugen
        for lx in [-0.22, 0.0, 0.22] {
            path(wood, &[Vec3::new(lx * 0.4, -0.52, 0.10), Vec3::new(lx, 0.0, 0.16), Vec3::new(lx * 0.85, 0.54, 0.12)],
                &[0.012, 0.012, 0.012], 4, WOOD_DARK);
        }
    }
    {
        let metal = part(&mut parts, MAT_METAL);
        // Rand als geschlossener Pfad um die Kontur
        let mut rim: Vec<Vec3> = Vec::new();
        for (y, hw) in rows { rim.push(Vec3::new(-hw, y, 0.045)); }
        for (y, hw) in rows.iter().rev() { rim.push(Vec3::new(*hw, *y, 0.045)); }
        rim.push(rim[0]);
        path(metal, &rim, &vec![0.035; rim.len()], 6, IRON);
        ell(metal, Vec3::new(0.0, 0.05, 0.17), Vec3::new(0.15, 0.15, 0.09), 4, 9, IRON, 3.0, 0.02);
        for (x, y) in [(-0.34, 0.42), (0.34, 0.42), (-0.38, -0.05), (0.38, -0.05), (0.0, -0.50)] {
            ball(metal, Vec3::new(x, y, 0.11), 0.032, GOLD);
        }
        // Griff auf der Rueckseite
        path(metal, &[Vec3::new(-0.16, 0.05, -0.06), Vec3::new(0.0, 0.05, -0.14), Vec3::new(0.16, 0.05, -0.06)],
            &[0.028, 0.028, 0.028], 6, IRON_DARK);
    }
    {
        let cloth = part(&mut parts, MAT_CLOTH);
        // Aufgemaltes Wappenkreuz als leicht erhabene Streifen
        rounded_box(cloth, Vec3::new(0.0, 0.02, 0.145), Vec3::new(0.075, 0.52, 0.018), 0.0, [0.86, 0.38, 0.34], 0.65);
        rounded_box(cloth, Vec3::new(0.0, 0.20, 0.135), Vec3::new(0.30, 0.075, 0.018), 0.0, [0.86, 0.38, 0.34], 0.65);
    }
    parts
}
pub fn chest_geometry() -> Parts {
    let mut parts = Parts::new();
    {
        let wood = part(&mut parts, MAT_PLANKS);
        prism_rounded(wood, Vec3::ZERO, 0.45, 0.32, 0.16,
            &[(0.04, 0.96), (0.28, 1.0), (0.54, 1.02)], 0.0, WOOD);
        // Gewoelbter Deckel
        ell(wood, Vec3::new(0.0, 0.56, 0.0), Vec3::new(0.46, 0.25, 0.33), 5, 11, WOOD_DARK, 4.0, 0.03);
        for lx in [-0.22, 0.0, 0.22] {
            path(wood, &[Vec3::new(lx, 0.62, -0.30), Vec3::new(lx, 0.80, 0.0), Vec3::new(lx, 0.62, 0.30)],
                &[0.014, 0.014, 0.014], 4, [0.48, 0.37, 0.26]);
        }
        for (lx, lz) in [(-0.36, -0.24), (0.36, -0.24), (-0.36, 0.24), (0.36, 0.24)] {
            ell(wood, Vec3::new(lx, 0.035, lz), Vec3::new(0.09, 0.05, 0.09), 3, 7, WOOD_DARK, lx * 20.0, 0.05);
        }
    }
    {
        let metal = part(&mut parts, MAT_METAL);
        // Baender ueber den Deckel und um den Koerper
        for lx in [-0.29, 0.29] {
            path(metal, &[Vec3::new(lx, 0.08, 0.34), Vec3::new(lx, 0.52, 0.36), Vec3::new(lx, 0.78, 0.16),
                          Vec3::new(lx, 0.82, 0.0), Vec3::new(lx, 0.78, -0.16), Vec3::new(lx, 0.52, -0.36),
                          Vec3::new(lx, 0.08, -0.34)],
                &[0.038; 7], 6, IRON);
        }
        ring_y(metal, Vec3::new(0.0, 0.54, 0.0), 0.47, 0.34, 0.032, 14, IRON_DARK);
        // Schloss mit Buegel und Schluesselloch
        rounded_box(metal, Vec3::new(0.0, 0.50, 0.36), Vec3::new(0.11, 0.14, 0.045), 0.0, GOLD, 0.58);
        path(metal, &[Vec3::new(-0.07, 0.62, 0.37), Vec3::new(0.0, 0.72, 0.38), Vec3::new(0.07, 0.62, 0.37)],
            &[0.022, 0.022, 0.022], 5, IRON_DARK);
        ell(metal, Vec3::new(0.0, 0.52, 0.41), Vec3::new(0.028, 0.045, 0.018), 3, 6, [0.16, 0.14, 0.12], 2.0, 0.0);
        for sx in [-1.0f32, 1.0] {
            ring_yz(metal, Vec3::new(sx * 0.49, 0.38, 0.0), 0.10, 0.020, 10, IRON_DARK);
        }
    }
    parts
}
pub fn herb_geometry() -> Parts {
    // Grasbueschel mit Farnwedeln und Blueten statt abstraktem Kraut.
    let mut parts = Parts::new();
    {
        let leaf = part(&mut parts, MAT_LEAVES);
        // Grashalme in alle Richtungen, gebogen und farblich variiert
        for i in 0..20 {
            let a = i as f32 / 20.0 * std::f32::consts::TAU + hash01(i as f32 * 3.0) * 0.4;
            let dir = Vec3::new(a.sin(), 0.0, a.cos());
            let rr = 0.06 + hash01(i as f32 * 7.0) * 0.22;
            let h = 0.48 + hash01(i as f32 * 11.0) * 0.42;
            let lean = 0.16 + hash01(i as f32 * 13.0) * 0.30;
            let col = mixc([0.40, 0.72, 0.42], [0.62, 0.92, 0.50], hash01(i as f32 * 17.0));
            blade(leaf, dir * rr, dir * (rr + lean * 0.4) + Vec3::new(0.0, h * 0.62, 0.0),
                dir * (rr + lean) + Vec3::new(0.0, h, 0.0), 0.075, Vec3::new(dir.z, 0.0, -dir.x), col);
        }
        // Farnwedel mit Fiederblaettern
        for i in 0..4 {
            let a = i as f32 / 4.0 * std::f32::consts::TAU + 0.55;
            let dir = Vec3::new(a.sin(), 0.0, a.cos());
            let side = Vec3::new(dir.z, 0.0, -dir.x);
            let base = dir * 0.08;
            let mid = dir * 0.34 + Vec3::new(0.0, 0.52, 0.0);
            let end = dir * 0.68 + Vec3::new(0.0, 0.42, 0.0);
            blade(leaf, base, mid, end, 0.045, side, [0.38, 0.68, 0.42]);
            for k in 1..=6 {
                let t = k as f32 / 7.0;
                let bp = base * (1.0 - t) * (1.0 - t) + mid * 2.0 * (1.0 - t) * t + end * t * t;
                let flen = 0.26 * (1.0 - t * 0.55);
                for sgn in [-1.0f32, 1.0] {
                    leaflet(leaf, bp, bp + side * (sgn * flen) + dir * (flen * 0.35) - Vec3::new(0.0, flen * 0.22, 0.0),
                        0.055, dir, [0.44, 0.76, 0.46]);
                }
            }
        }
        // Bodenblaetter
        for i in 0..6 {
            let a = i as f32 * 1.12;
            ell_rot(leaf, Vec3::new(a.sin() * 0.30, 0.07, a.cos() * 0.30), Vec3::new(0.16, 0.045, 0.26),
                a, 3, 7, [0.46, 0.78, 0.48], i as f32 * 3.0, 0.10);
        }
    }
    {
        let flower = part(&mut parts, MAT_PLASTER);
        let petal_cols = [[1.08, 0.52, 0.72], [0.92, 0.66, 1.08], [1.12, 0.82, 0.42], [1.05, 0.58, 0.48]];
        for i in 0..4 {
            let a = i as f32 * 1.72 + 0.4;
            let base = Vec3::new(a.sin() * 0.16, 0.0, a.cos() * 0.16);
            let head = Vec3::new(a.sin() * 0.30, 0.72 + (i % 2) as f32 * 0.14, a.cos() * 0.30);
            path(flower, &[base, (base + head) * 0.5 + Vec3::new(0.03, 0.0, 0.0), head],
                &[0.022, 0.018, 0.016], 5, [0.42, 0.72, 0.44]);
            for k in 0..6 {
                let pa = k as f32 / 6.0 * std::f32::consts::TAU + i as f32;
                let dir = Vec3::new(pa.sin(), 0.0, pa.cos());
                blade(flower, head, head + dir * 0.10 + Vec3::new(0.0, 0.045, 0.0),
                    head + dir * 0.19 - Vec3::new(0.0, 0.02, 0.0), 0.085,
                    Vec3::new(dir.z, 0.0, -dir.x), petal_cols[i % 4]);
            }
            ell(flower, head + Vec3::new(0.0, 0.035, 0.0), Vec3::new(0.055, 0.045, 0.055), 3, 7,
                [1.18, 0.92, 0.42], i as f32 * 2.0, 0.08);
        }
        // Gluehende Knospe in der Mitte (Heilkraut-Signal)
        ell(flower, Vec3::new(0.0, 0.62, 0.0), Vec3::new(0.10, 0.14, 0.10), 4, 8, [0.72, 1.25, 0.82], 9.0, 0.08);
    }
    parts
}

/// Rundbogenfenster mit Rahmen, Sprossen, Laeden und optionalem Blumenkasten.
/// `base` = Mitte der Unterkante auf der Wand, Front = lokale +z-Richtung.
fn house_window(parts: &mut Parts, base: Vec3, yaw: f32, flowers: bool) {
    let p = Place::new(base, yaw);
    {
        let timber = part(parts, MAT_BARK);
        arch_panel(timber, p.pt(0.0, -0.06, 0.02), 1.06, 1.52, 0.14, yaw, WOOD_DARK);
        path(timber, &[p.pt(0.0, 0.02, 0.12), p.pt(0.0, 0.78, 0.13), p.pt(0.0, 1.34, 0.10)],
            &[0.032, 0.032, 0.028], 5, WOOD_DARK);
        path(timber, &[p.pt(-0.42, 0.72, 0.12), p.pt(0.0, 0.74, 0.13), p.pt(0.42, 0.72, 0.12)],
            &[0.030, 0.030, 0.030], 5, WOOD_DARK);
        rounded_box(timber, p.pt(0.0, -0.10, 0.14), Vec3::new(0.62, 0.07, 0.20), yaw, WOOD_DARK, 0.62);
    }
    {
        let glass = part(parts, MAT_PLASTER);
        arch_panel(glass, p.pt(0.0, 0.0, 0.07), 0.88, 1.38, 0.08, yaw, GLOW);
    }
    {
        let cloth = part(parts, MAT_CLOTH);
        for lx in [-0.70, 0.70] {
            ell_rot(cloth, p.pt(lx, 0.68, 0.06), Vec3::new(0.21, 0.72, 0.045), yaw, 4, 7, [0.52, 0.68, 0.62], lx * 10.0, 0.03);
            for ly in [0.34, 0.68, 1.02] {
                path(cloth, &[p.pt(lx - 0.16, ly, 0.115), p.pt(lx + 0.16, ly, 0.115)],
                    &[0.016, 0.016], 4, [0.42, 0.56, 0.51]);
            }
        }
    }
    if flowers {
        {
            let wood = part(parts, MAT_PLANKS);
            rounded_box(wood, p.pt(0.0, -0.24, 0.24), Vec3::new(0.58, 0.13, 0.20), yaw, WOOD_DARK, 0.60);
        }
        let leaf = part(parts, MAT_LEAVES);
        for i in 0..4 {
            let lx = -0.42 + i as f32 * 0.28;
            ell(leaf, p.pt(lx, -0.08, 0.26), Vec3::new(0.20, 0.13, 0.17), 3, 6, [0.48, 0.78, 0.50], i as f32 * 3.0 + base.x, 0.16);
        }
        let bloom = part(parts, MAT_PLASTER);
        for i in 0..6 {
            let lx = -0.48 + i as f32 * 0.19;
            ell(bloom, p.pt(lx, 0.02 + (i % 2) as f32 * 0.06, 0.34), Vec3::splat(0.055), 2, 6,
                [[1.10, 0.45, 0.48], [1.12, 0.82, 0.40], [0.95, 0.62, 1.05]][i % 3], i as f32 * 2.0, 0.05);
        }
    }
}

pub fn editor_house_geometry() -> Parts {
    // Fachwerk-Cottage: gerundete Waende mit Bauchung, gebogenes Schindeldach,
    // Giebel, Gaube, Kamin, Rundbogentuer/-fenster, Efeu und Gartenweg.
    let mut parts = Parts::new();
    {
        let stone = part(&mut parts, MAT_STONE);
        prism_rounded(stone, Vec3::ZERO, 3.18, 2.68, 0.48,
            &[(-0.08, 1.03), (0.32, 1.0), (0.62, 0.98)], 0.0, STONE_DARK);
        for i in 0..9 {
            let lx = -2.7 + i as f32 * 0.675;
            ell(stone, Vec3::new(lx, 0.28, 2.66), Vec3::new(0.34, 0.24, 0.14), 3, 7, vary(STONE, i as f32 * 2.0, 0.08), i as f32, 0.16);
            ell(stone, Vec3::new(lx, 0.28, -2.66), Vec3::new(0.34, 0.24, 0.14), 3, 7, vary(STONE, i as f32 * 3.0, 0.08), i as f32 + 9.0, 0.16);
        }
        // Gartenweg aus Trittsteinen
        for i in 0..4 {
            ell(stone, Vec3::new((hash01(i as f32 * 3.0) - 0.5) * 0.35, 0.03, 3.35 + i as f32 * 0.78),
                Vec3::new(0.52, 0.07, 0.38), 3, 8, [0.82, 0.82, 0.84], i as f32 * 2.0, 0.14);
        }
        ell(stone, Vec3::new(0.0, 0.22, 2.95), Vec3::new(0.85, 0.20, 0.48), 4, 9, STONE, 4.0, 0.08);
    }
    {
        let wall = part(&mut parts, MAT_PLASTER);
        prism_rounded(wall, Vec3::ZERO, 3.0, 2.5, 0.58,
            &[(0.55, 0.99), (1.55, 1.018), (2.75, 1.0), (3.68, 0.982)], 0.0, [1.0, 0.95, 0.86]);
        // Giebelfelder mit geschwungener Kontur
        for sx in [-1.0f32, 1.0] {
            let outline = [(-2.42, 3.62), (-1.80, 4.52), (-0.90, 5.32), (0.0, 5.76),
                           (0.90, 5.32), (1.80, 4.52), (2.42, 3.62)];
            let centroid = Vec3::new(sx * 2.94, 4.45, 0.0);
            for w in outline.windows(2) {
                let a = Vec3::new(sx * 2.94, w[0].1, w[0].0);
                let b = Vec3::new(sx * 2.94, w[1].1, w[1].0);
                if sx > 0.0 { wall.tri([centroid, b, a], Vec3::X, [0.98, 0.93, 0.84]); }
                else { wall.tri([centroid, a, b], -Vec3::X, [0.98, 0.93, 0.84]); }
            }
            // Rundes Giebelfenster
            ell(wall, Vec3::new(sx * 2.99, 4.72, 0.0), Vec3::new(0.06, 0.34, 0.34), 4, 9, GLOW, sx * 5.0, 0.02);
        }
        // Gaubenkoerper
        prism_rounded(wall, Vec3::new(1.55, 0.0, 1.52), 0.58, 0.52, 0.20,
            &[(4.35, 1.0), (4.95, 1.02), (5.40, 0.98)], 0.0, [1.0, 0.95, 0.86]);
    }
    {
        let timber = part(&mut parts, MAT_BARK);
        // Eckpfaehle, Schwellen, Staender und Streben (Front/Rueckseite)
        for sz in [-1.0f32, 1.0] {
            let z = sz * 2.53;
            for lx in [-2.72, -0.95, 0.95, 2.72] {
                path(timber, &[Vec3::new(lx, 0.62, z), Vec3::new(lx + 0.03, 2.1, z + sz * 0.03), Vec3::new(lx, 3.66, z)],
                    &[0.11, 0.10, 0.11], 6, WOOD_DARK);
            }
            for ly in [0.78, 3.58] {
                path(timber, &[Vec3::new(-2.95, ly, z), Vec3::new(0.0, ly - 0.035, z + sz * 0.02), Vec3::new(2.95, ly, z)],
                    &[0.095, 0.095, 0.095], 6, WOOD_DARK);
            }
            path(timber, &[Vec3::new(-0.95, 0.85, z), Vec3::new(-1.38, 1.32, z)], &[0.065, 0.065], 5, WOOD_DARK);
            path(timber, &[Vec3::new(0.95, 0.85, z), Vec3::new(1.38, 1.32, z)], &[0.065, 0.065], 5, WOOD_DARK);
            path(timber, &[Vec3::new(-2.72, 3.52, z), Vec3::new(-1.95, 3.02, z)], &[0.065, 0.065], 5, WOOD_DARK);
            path(timber, &[Vec3::new(2.72, 3.52, z), Vec3::new(1.95, 3.02, z)], &[0.065, 0.065], 5, WOOD_DARK);
            path(timber, &[Vec3::new(-0.95, 3.52, z), Vec3::new(-0.45, 3.05, z)], &[0.06, 0.06], 5, WOOD_DARK);
            path(timber, &[Vec3::new(0.95, 3.52, z), Vec3::new(0.45, 3.05, z)], &[0.06, 0.06], 5, WOOD_DARK);
        }
        // Seitenstaender und Giebelbalken
        for sx in [-1.0f32, 1.0] {
            let x = sx * 3.03;
            for lz in [-1.55, 1.55] {
                path(timber, &[Vec3::new(x, 0.62, lz), Vec3::new(x + sx * 0.03, 2.1, lz), Vec3::new(x, 3.66, lz)],
                    &[0.10, 0.095, 0.10], 6, WOOD_DARK);
            }
            path(timber, &[Vec3::new(x, 3.58, -2.45), Vec3::new(x, 3.58, 2.45)], &[0.095, 0.095], 6, WOOD_DARK);
            let outline = [(-2.42, 3.62), (-1.80, 4.52), (-0.90, 5.32), (0.0, 5.76),
                           (0.90, 5.32), (1.80, 4.52), (2.42, 3.62)];
            let pts: Vec<Vec3> = outline.iter().map(|(z, y)| Vec3::new(sx * 2.99, *y, *z)).collect();
            path(timber, &pts, &vec![0.075; pts.len()], 5, WOOD_DARK);
            ring_yz(timber, Vec3::new(sx * 3.02, 4.72, 0.0), 0.38, 0.045, 11, WOOD_DARK);
        }
        // Holzstapel an der Seite
        for row in 0..3 {
            for i in 0..4 {
                let ly = 0.24 + row as f32 * 0.34;
                let lz = -1.55 + i as f32 * 0.42;
                path(timber, &[Vec3::new(3.02, ly, lz), Vec3::new(3.78, ly, lz)],
                    &[0.16, 0.16], 8, vary(WOOD, row as f32 * 7.0 + i as f32, 0.10));
            }
        }
    }
    {
        let roof = part(&mut parts, MAT_ROOF);
        // Gebogene Dachflaechen mit Schindelreihen, First- und Traufrollen
        cloth_grid(roof, [Vec3::new(-3.58, 3.70, 3.08), Vec3::new(3.58, 3.70, 3.08),
                          Vec3::new(3.58, 6.00, 0.0), Vec3::new(-3.58, 6.00, 0.0)],
            9, 5, 0.055, [0.92, 0.60, 0.47], None);
        cloth_grid(roof, [Vec3::new(3.58, 3.70, -3.08), Vec3::new(-3.58, 3.70, -3.08),
                          Vec3::new(-3.58, 6.00, 0.0), Vec3::new(3.58, 6.00, 0.0)],
            9, 5, 0.055, [0.88, 0.57, 0.45], None);
        for sz in [-1.0f32, 1.0] {
            for t in [0.22, 0.45, 0.68, 0.88] {
                let y = 3.76 + t * 2.22;
                let z = sz * (3.02 - t * 2.95);
                path(roof, &[Vec3::new(-3.55, y, z), Vec3::new(0.0, y - 0.045, z), Vec3::new(3.55, y, z)],
                    &[0.045, 0.045, 0.045], 5, [0.80, 0.50, 0.40]);
            }
            path(roof, &[Vec3::new(-3.60, 3.68, sz * 3.10), Vec3::new(0.0, 3.64, sz * 3.12), Vec3::new(3.60, 3.68, sz * 3.10)],
                &[0.075, 0.075, 0.075], 6, [0.78, 0.49, 0.39]);
        }
        path(roof, &[Vec3::new(-3.62, 6.02, 0.0), Vec3::new(0.0, 6.08, 0.0), Vec3::new(3.62, 6.02, 0.0)],
            &[0.11, 0.12, 0.11], 7, [0.82, 0.52, 0.41]);
        // Gaubendach
        cloth_grid(roof, [Vec3::new(0.78, 5.38, 2.18), Vec3::new(1.55, 5.88, 2.18),
                          Vec3::new(1.55, 5.88, 1.05), Vec3::new(0.78, 5.38, 1.05)],
            3, 3, 0.03, [0.90, 0.58, 0.46], None);
        cloth_grid(roof, [Vec3::new(2.32, 5.38, 2.18), Vec3::new(1.55, 5.88, 2.18),
                          Vec3::new(1.55, 5.88, 1.05), Vec3::new(2.32, 5.38, 1.05)],
            3, 3, 0.03, [0.86, 0.55, 0.44], None);
        // Vordach ueber der Tuer
        cloth_grid(roof, [Vec3::new(-1.05, 3.02, 3.28), Vec3::new(1.05, 3.02, 3.28),
                          Vec3::new(1.05, 3.42, 2.52), Vec3::new(-1.05, 3.42, 2.52)],
            5, 2, 0.04, [0.90, 0.58, 0.46], None);
    }
    {
        let brick = part(&mut parts, MAT_BRICK);
        loft_y(brick, Vec3::new(-1.92, 0.0, -0.35), &[(4.55, 0.44, 0.44, 0.0), (5.45, 0.40, 0.40, 0.0),
            (6.28, 0.35, 0.35, 0.0)], 10, [0.94, 0.76, 0.66], false);
        lathe_vary(brick, Vec3::new(-1.92, 6.28, -0.35), &[(0.30, 0.0), (0.34, 0.22), (0.27, 0.42), (0.30, 0.52)],
            10, [0.90, 0.72, 0.62]);
    }
    {
        let stone = part(&mut parts, MAT_STONE);
        ring_y(stone, Vec3::new(-1.92, 6.30, -0.35), 0.42, 0.42, 0.07, 11, STONE);
    }
    {
        let smoke = part(&mut parts, MAT_PLASTER);
        for (x, y, z, r) in [(-1.86, 7.05, -0.38, 0.30), (-1.66, 7.48, -0.48, 0.42), (-1.38, 7.95, -0.58, 0.56)] {
            ell(smoke, Vec3::new(x, y, z), Vec3::new(r, r * 0.72, r * 0.85), 4, 8, [0.90, 0.91, 0.94], y, 0.14);
        }
    }
    // Tuer mit Rahmen, Plankenfugen, Beschlaegen und Ringgriff
    {
        let timber = part(&mut parts, MAT_BARK);
        arch_panel(timber, Vec3::new(0.0, 0.52, 2.50), 1.42, 2.52, 0.18, 0.0, WOOD_DARK);
        for lx in [-0.82, 0.82] {
            path(timber, &[Vec3::new(lx, 2.92, 2.58), Vec3::new(lx * 0.92, 3.18, 3.05)], &[0.055, 0.045], 5, WOOD_DARK);
        }
    }
    {
        let door = part(&mut parts, MAT_PLANKS);
        arch_panel(door, Vec3::new(0.0, 0.56, 2.56), 1.18, 2.36, 0.13, 0.0, [0.66, 0.52, 0.38]);
        for lx in [-0.36, -0.12, 0.12, 0.36] {
            path(door, &[Vec3::new(lx, 0.66, 2.64), Vec3::new(lx, 1.70, 2.65), Vec3::new(lx * 0.8, 2.62, 2.62)],
                &[0.018, 0.018, 0.016], 4, WOOD_DARK);
        }
        ell(door, Vec3::new(0.0, 2.18, 2.64), Vec3::new(0.20, 0.26, 0.035), 4, 8, GLOW, 3.0, 0.02);
    }
    {
        let iron = part(&mut parts, MAT_METAL);
        for ly in [1.02, 1.72, 2.42] {
            path(iron, &[Vec3::new(-0.52, ly, 2.65), Vec3::new(0.0, ly + 0.03, 2.67), Vec3::new(0.52, ly, 2.65)],
                &[0.032, 0.032, 0.032], 5, IRON_DARK);
        }
        ring_z(iron, Vec3::new(0.42, 1.58, 2.70), 0.11, 0.11, 0.020, 10, IRON_DARK);
        ball(iron, Vec3::new(0.42, 1.72, 2.67), 0.045, GOLD);
        // Wandleuchte neben der Tuer
        path(iron, &[Vec3::new(-1.02, 2.55, 2.58), Vec3::new(-1.02, 2.78, 2.86)], &[0.028, 0.024], 5, IRON_DARK);
        loft_y(iron, Vec3::new(-1.02, 0.0, 2.88), &[(2.52, 0.17, 0.17, 0.0), (2.66, 0.11, 0.11, 0.0), (2.76, 0.02, 0.02, 0.0)],
            8, IRON_DARK, true);
    }
    {
        let glass = part(&mut parts, MAT_PLASTER);
        ell(glass, Vec3::new(-1.02, 2.38, 2.88), Vec3::new(0.11, 0.15, 0.11), 4, 8, GLOW, 6.0, 0.03);
    }
    // Fenster an allen Seiten plus Gaube
    house_window(&mut parts, Vec3::new(-1.82, 1.42, 2.52), 0.0, true);
    house_window(&mut parts, Vec3::new(1.82, 1.42, 2.52), 0.0, true);
    house_window(&mut parts, Vec3::new(-1.65, 1.42, -2.52), std::f32::consts::PI, false);
    house_window(&mut parts, Vec3::new(1.65, 1.42, -2.52), std::f32::consts::PI, false);
    house_window(&mut parts, Vec3::new(3.02, 1.42, 0.0), std::f32::consts::FRAC_PI_2, true);
    house_window(&mut parts, Vec3::new(-3.02, 1.42, 0.0), -std::f32::consts::FRAC_PI_2, false);
    {
        let timber = part(&mut parts, MAT_BARK);
        arch_panel(timber, Vec3::new(1.55, 4.58, 2.03), 0.72, 0.86, 0.12, 0.0, WOOD_DARK);
    }
    {
        let glass = part(&mut parts, MAT_PLASTER);
        arch_panel(glass, Vec3::new(1.55, 4.62, 2.08), 0.56, 0.76, 0.08, 0.0, GLOW);
    }
    // Efeu, Gras und Blumen am Sockel
    {
        let leaf = part(&mut parts, MAT_LEAVES);
        for (x, y, z, r, seed) in [(-2.92, 1.15, 2.42, 0.62, 3.0), (-2.98, 2.05, 2.30, 0.50, 8.0),
                                   (2.95, 0.95, 2.45, 0.54, 13.0), (-3.05, 1.55, -1.55, 0.58, 18.0)] {
            leaf_cluster(leaf, Vec3::new(x, y, z), Vec3::new(r * 0.55, r, r * 0.55), [0.46, 0.76, 0.48], seed);
        }
        for i in 0..16 {
            let lx = -3.1 + i as f32 * 0.42;
            if lx.abs() < 0.85 { continue; }
            let a = hash01(i as f32 * 7.0) * 0.8 - 0.4;
            blade(leaf, Vec3::new(lx, 0.02, 2.86), Vec3::new(lx + a * 0.2, 0.34, 3.02),
                Vec3::new(lx + a * 0.42, 0.58, 3.14), 0.09, Vec3::X,
                mixc([0.42, 0.74, 0.44], [0.60, 0.90, 0.50], hash01(i as f32 * 3.0)));
        }
    }
    parts
}
pub fn cloud_geometry() -> Parts {
    // Wolke aus vielen unregelmaessigen, abgeflachten Puffern:
    // helle Kuppen, graublaue Unterseite, auslaufende Schleier.
    let mut parts = Parts::new();
    let b = part(&mut parts, MAT_PLASTER);
    let puffs: [(f32, f32, f32, f32); 16] = [
        (0.0, 0.10, 0.0, 0.92), (-0.78, -0.02, 0.14, 0.68), (0.80, 0.0, -0.10, 0.72),
        (-0.38, 0.30, -0.28, 0.62), (0.42, 0.32, 0.26, 0.58), (-1.28, -0.14, -0.05, 0.48),
        (1.30, -0.12, 0.10, 0.50), (-0.15, -0.20, 0.52, 0.60), (0.25, -0.22, -0.55, 0.58),
        (-0.95, 0.16, -0.42, 0.50), (0.98, 0.20, 0.42, 0.48), (-0.55, -0.26, -0.30, 0.52),
        (0.62, -0.28, 0.30, 0.54), (0.05, 0.42, -0.05, 0.55), (-1.55, -0.24, 0.28, 0.34),
        (1.58, -0.22, -0.28, 0.36),
    ];
    for (i, (x, y, z, r)) in puffs.iter().enumerate() {
        let col = if *y > 0.18 { [1.03, 1.01, 1.0] }
            else if *y < -0.16 { [0.76, 0.81, 0.90] }
            else { [0.93, 0.95, 0.99] };
        ell(b, Vec3::new(*x, *y, *z), Vec3::new(*r, r * 0.54, r * 0.82), 4, 9, col, i as f32 * 4.3 + 2.0, 0.13);
    }
    // Schleier an den Raendern
    for (x, y, z, rx, seed) in [(-1.85, -0.30, 0.05, 0.55, 31.0), (1.88, -0.28, -0.05, 0.58, 37.0),
                                (-0.7, -0.42, 0.62, 0.62, 41.0), (0.85, -0.44, -0.60, 0.66, 43.0)] {
        ell(b, Vec3::new(x, y, z), Vec3::new(rx, 0.13, 0.34), 3, 8, [0.84, 0.88, 0.95], seed, 0.16);
    }
    parts
}
pub fn fireball_geometry() -> Parts {
    let mut parts = Parts::new();
    let b = part(&mut parts, MAT_PLASTER);
    ell(b, Vec3::ZERO, Vec3::new(0.34, 0.32, 0.38), 5, 10, [1.45, 0.72, 0.28], 3.0, 0.16);
    ell(b, Vec3::new(0.06, 0.05, 0.10), Vec3::new(0.21, 0.19, 0.23), 4, 8, [1.5, 1.08, 0.48], 7.0, 0.14);
    ell(b, Vec3::new(-0.03, 0.02, -0.34), Vec3::new(0.22, 0.20, 0.30), 4, 8, [1.42, 0.58, 0.22], 11.0, 0.18);
    ell(b, Vec3::new(0.04, -0.03, -0.68), Vec3::new(0.14, 0.13, 0.24), 3, 7, [1.35, 0.45, 0.18], 15.0, 0.20);
    for i in 0..6 {
        let a = i as f32 * 1.25;
        ell(b, Vec3::new(a.sin() * 0.34, a.cos() * 0.26, -0.18 - i as f32 * 0.09),
            Vec3::splat(0.045), 3, 5, [1.5, 0.92, 0.40], i as f32 * 3.0, 0.15);
    }
    parts
}

// ---------- Editor-Bauplaene ----------
fn wrap(f: impl FnOnce(&mut HashMap<usize, Builder>)) -> Parts {
    let mut m = HashMap::new(); f(&mut m); m.into_iter().collect()
}
pub fn editor_wall_geometry() -> Parts { wrap(|m| {
    {
        let stone = m.entry(MAT_STONE).or_default();
        prism_rounded(stone, Vec3::ZERO, 4.0, 0.62, 0.50,
            &[(-0.05, 1.04), (1.4, 1.0), (3.1, 0.985), (4.38, 1.0)], 0.0, STONE);
        // Mauerwerksbaende und Stossfugen
        for sz in [-1.0f32, 1.0] {
            for ly in [1.35, 2.75] {
                path(stone, &[Vec3::new(-3.95, ly, sz * 0.64), Vec3::new(0.0, ly - 0.03, sz * 0.66), Vec3::new(3.95, ly, sz * 0.64)],
                    &[0.055, 0.055, 0.055], 5, STONE_DARK);
            }
            for i in 0..8 {
                let lx = -3.5 + i as f32 * 1.0;
                path(stone, &[Vec3::new(lx, 0.25, sz * 0.65), Vec3::new(lx, 1.28, sz * 0.65)], &[0.035, 0.035], 4, STONE_DARK);
                path(stone, &[Vec3::new(lx + 0.5, 1.45, sz * 0.65), Vec3::new(lx + 0.5, 2.68, sz * 0.65)], &[0.035, 0.035], 4, STONE_DARK);
            }
        }
        // Wehrgang und gerundete Zinnen beidseits
        rounded_box(stone, Vec3::new(0.0, 4.52, 0.0), Vec3::new(4.12, 0.17, 0.86), 0.0, [0.90, 0.90, 0.93], 0.62);
        for sz in [-0.62, 0.62] {
            for i in 0..6 {
                let lx = -3.45 + i as f32 * 1.38;
                rounded_box(stone, Vec3::new(lx, 5.08, sz), Vec3::new(0.42, 0.42, 0.24), 0.0,
                    vary(STONE, i as f32 * 2.0 + sz, 0.05), 0.60);
            }
        }
        // Schiessscharten
        for lx in [-2.6, 2.6] {
            arch_panel(stone, Vec3::new(lx, 2.55, 0.63), 0.34, 1.05, 0.10, 0.0, [0.20, 0.20, 0.24]);
        }
        for i in 0..7 {
            let lx = -3.6 + i as f32 * 1.2;
            ell(stone, Vec3::new(lx, 0.10, 0.78), Vec3::new(0.42, 0.18, 0.26), 3, 7, STONE_DARK, i as f32 * 2.0, 0.18);
        }
    }
    {
        let cloth = m.entry(MAT_CLOTH).or_default();
        cloth_grid(cloth, [Vec3::new(-0.72, 1.55, 0.72), Vec3::new(0.72, 1.55, 0.72),
                           Vec3::new(0.72, 4.05, 0.68), Vec3::new(-0.72, 4.05, 0.68)],
            5, 6, 0.07, [0.72, 0.28, 0.32], Some([0.82, 0.62, 0.34]));
        ell(cloth, Vec3::new(0.0, 3.05, 0.78), Vec3::new(0.30, 0.38, 0.05), 4, 8, [0.95, 0.78, 0.42], 3.0, 0.03);
    }
    {
        let leaf = m.entry(MAT_LEAVES).or_default();
        for (x, y, z, seed) in [(-3.75, 1.25, 0.58, 3.0), (3.80, 0.95, 0.55, 8.0), (-3.55, 2.35, -0.58, 13.0)] {
            leaf_cluster(leaf, Vec3::new(x, y, z), Vec3::new(0.55, 0.85, 0.34), [0.46, 0.76, 0.48], seed);
        }
    }
    torch(m, Vec3::new(-1.65, 2.45, 0.78));
    torch(m, Vec3::new(1.65, 2.45, 0.78));
})}
pub fn editor_tower_geometry() -> Parts { wrap(|m| {
    {
        let stone = m.entry(MAT_STONE).or_default();
        loft_y(stone, Vec3::ZERO, &[(-0.08, 2.72, 2.72, 0.0), (0.55, 2.58, 2.58, 0.0),
            (2.6, 2.42, 2.42, 0.0), (5.4, 2.28, 2.28, 0.0), (8.2, 2.16, 2.16, 0.0), (9.05, 2.14, 2.14, 0.0)],
            16, STONE, true);
        for ly in [2.9, 5.8, 8.55] {
            let r = 2.48 - ly * 0.045;
            ring_y(stone, Vec3::new(0.0, ly, 0.0), r, r, 0.09, 16, STONE_DARK);
        }
        // Zinnenkranz
        loft_y(stone, Vec3::ZERO, &[(9.0, 2.52, 2.52, 0.0), (9.42, 2.62, 2.62, 0.0), (9.62, 2.52, 2.52, 0.0)],
            16, [0.90, 0.90, 0.93], false);
        for i in 0..10 {
            let a = i as f32 / 10.0 * std::f32::consts::TAU;
            rounded_box(stone, Vec3::new(a.sin() * 2.48, 9.98, a.cos() * 2.48),
                Vec3::new(0.46, 0.40, 0.26), a, vary(STONE, i as f32 * 2.0, 0.05), 0.60);
        }
        // Strebepfeiler
        for i in 0..4 {
            let a = i as f32 / 4.0 * std::f32::consts::TAU + 0.78;
            let dir = Vec3::new(a.sin(), 0.0, a.cos());
            path(stone, &[dir * 3.05 - Vec3::new(0.0, 0.05, 0.0), dir * 2.72 + Vec3::new(0.0, 2.3, 0.0),
                          dir * 2.38 + Vec3::new(0.0, 4.65, 0.0)],
                &[0.42, 0.34, 0.20], 7, [0.86, 0.86, 0.89]);
        }
        arch_panel(stone, Vec3::new(0.0, 0.0, 2.52), 1.55, 2.85, 0.22, 0.0, STONE_DARK);
    }
    {
        let roof = m.entry(MAT_ROOF).or_default();
        // Geschwungener Kegeldach-Loft mit Schindelringen
        loft_y(roof, Vec3::ZERO, &[(9.48, 2.92, 2.92, 0.0), (10.15, 2.55, 2.55, 0.0),
            (11.05, 1.78, 1.78, 0.0), (11.95, 0.92, 0.92, 0.0), (12.62, 0.10, 0.10, 0.0)],
            16, [0.68, 0.48, 0.42], true);
        for (ly, r) in [(10.05, 2.62), (10.85, 1.95), (11.65, 1.22)] {
            ring_y(roof, Vec3::new(0.0, ly, 0.0), r, r, 0.055, 16, [0.58, 0.40, 0.36]);
        }
    }
    {
        let metal = m.entry(MAT_METAL).or_default();
        ball(metal, Vec3::new(0.0, 12.82, 0.0), 0.20, GOLD);
        path(metal, &[Vec3::new(0.0, 12.62, 0.0), Vec3::new(0.0, 13.35, 0.0)], &[0.035, 0.02], 5, GOLD);
        path(metal, &[Vec3::new(-0.34, 13.12, 0.0), Vec3::new(0.34, 13.12, 0.0)], &[0.028, 0.028], 5, GOLD);
    }
    {
        let door = m.entry(MAT_PLANKS).or_default();
        arch_panel(door, Vec3::new(0.0, 0.04, 2.60), 1.30, 2.62, 0.16, 0.0, [0.64, 0.50, 0.37]);
        for lx in [-0.36, 0.0, 0.36] {
            path(door, &[Vec3::new(lx, 0.18, 2.70), Vec3::new(lx, 1.55, 2.71), Vec3::new(lx * 0.75, 2.42, 2.68)],
                &[0.02, 0.02, 0.018], 4, WOOD_DARK);
        }
    }
    // Schmale Bogenfenster rundum (ohne Laeden, folgen der Rundwand)
    for (a, ly) in [(0.0f32, 6.35f32), (1.57, 5.15), (-1.57, 6.85), (3.14, 5.9)] {
        let p = Place::new(Vec3::new(a.sin() * 2.24, ly, a.cos() * 2.24), a);
        {
            let timber = m.entry(MAT_BARK).or_default();
            arch_panel(timber, p.pt(0.0, -0.05, 0.0), 0.78, 1.42, 0.16, a, WOOD_DARK);
            path(timber, &[p.pt(0.0, 0.02, 0.10), p.pt(0.0, 1.22, 0.08)], &[0.028, 0.024], 4, WOOD_DARK);
            rounded_box(timber, p.pt(0.0, -0.12, 0.10), Vec3::new(0.48, 0.06, 0.16), a, WOOD_DARK, 0.62);
        }
        let glass = m.entry(MAT_PLASTER).or_default();
        arch_panel(glass, p.pt(0.0, 0.0, 0.05), 0.62, 1.30, 0.10, a, GLOW);
    }
    {
        let cloth = m.entry(MAT_CLOTH).or_default();
        cloth_grid(cloth, [Vec3::new(-0.62, 3.65, 2.48), Vec3::new(0.62, 3.65, 2.48),
                           Vec3::new(0.62, 6.05, 2.38), Vec3::new(-0.62, 6.05, 2.38)],
            5, 6, 0.08, [0.42, 0.52, 0.82], Some([0.88, 0.78, 0.48]));
    }
    {
        let leaf = m.entry(MAT_LEAVES).or_default();
        for (x, y, z, seed) in [(-2.28, 1.55, 1.05, 3.0), (-2.42, 3.05, 0.55, 8.0), (2.35, 1.05, -0.85, 13.0)] {
            leaf_cluster(leaf, Vec3::new(x, y, z), Vec3::new(0.42, 0.85, 0.42), [0.46, 0.76, 0.48], seed);
        }
    }
})}
pub fn editor_gate_geometry() -> Parts { wrap(|m| {
    {
        let stone = m.entry(MAT_STONE).or_default();
        // Zwei Rundtuerme
        for sx in [-3.2f32, 3.2] {
            loft_y(stone, Vec3::new(sx, 0.0, 0.0), &[(-0.08, 1.72, 1.72, 0.0), (0.6, 1.60, 1.60, 0.0),
                (3.2, 1.46, 1.46, 0.0), (5.9, 1.38, 1.38, 0.0), (6.25, 1.52, 1.52, 0.0)],
                14, STONE, true);
            for ly in [2.5, 4.9] {
                ring_y(stone, Vec3::new(sx, ly, 0.0), 1.52 - ly * 0.03, 1.52 - ly * 0.03, 0.07, 14, STONE_DARK);
            }
            arch_panel(stone, Vec3::new(sx, 3.55, 1.42), 0.52, 1.15, 0.14, 0.0, [0.22, 0.22, 0.26]);
        }
        // Torbogen-Bruecke ueber der Durchfahrt
        prism_rounded(stone, Vec3::ZERO, 4.15, 0.88, 0.42,
            &[(4.82, 0.99), (5.65, 1.0), (6.38, 0.98)], 0.0, [0.90, 0.90, 0.92]);
        for sz in [-0.92, 0.92] {
            let arch: Vec<Vec3> = (0..=8).map(|i| {
                let t = i as f32 / 8.0;
                let x = -2.45 + t * 4.9;
                let y = 3.72 + (1.0 - (t * 2.0 - 1.0).powi(2)) * 1.28;
                Vec3::new(x, y, sz)
            }).collect();
            path(stone, &arch, &vec![0.17; arch.len()], 7, STONE_DARK);
            for i in 0..6 {
                let lx = -3.45 + i as f32 * 1.38;
                rounded_box(stone, Vec3::new(lx, 6.82, sz * 0.72), Vec3::new(0.42, 0.40, 0.24), 0.0,
                    vary(STONE, i as f32 * 2.0 + sz, 0.05), 0.60);
            }
        }
        rounded_box(stone, Vec3::new(0.0, 6.48, 0.0), Vec3::new(4.25, 0.16, 0.98), 0.0, [0.92, 0.92, 0.94], 0.62);
    }
    {
        let roof = m.entry(MAT_ROOF).or_default();
        for sx in [-3.2f32, 3.2] {
            loft_y(roof, Vec3::new(sx, 0.0, 0.0), &[(6.18, 1.82, 1.82, 0.0), (6.75, 1.42, 1.42, 0.0),
                (7.45, 0.72, 0.72, 0.0), (7.98, 0.08, 0.08, 0.0)], 14, [0.70, 0.48, 0.41], true);
        }
    }
    {
        let metal = m.entry(MAT_METAL).or_default();
        // Fallgitter mit Spitzen
        for i in 0..9 {
            let lx = -2.0 + i as f32 * 0.5;
            path(metal, &[Vec3::new(lx, 4.95, 0.0), Vec3::new(lx, 3.55, 0.0), Vec3::new(lx, 2.72, 0.0)],
                &[0.045, 0.045, 0.012], 5, IRON_DARK);
        }
        for ly in [3.25, 4.05, 4.80] {
            path(metal, &[Vec3::new(-2.25, ly, 0.0), Vec3::new(0.0, ly - 0.03, 0.0), Vec3::new(2.25, ly, 0.0)],
                &[0.04, 0.04, 0.04], 5, IRON_DARK);
        }
        for sx in [-3.2f32, 3.2] { ball(metal, Vec3::new(sx, 8.12, 0.0), 0.14, GOLD); }
    }
    {
        let door = m.entry(MAT_PLANKS).or_default();
        // Geoeffnete Torfluegel mit Beschlaegen
        for (sx, yaw) in [(-1.0f32, -0.72f32), (1.0, 0.72)] {
            let p = Place::new(Vec3::new(sx * 2.42, 0.0, 0.55), yaw);
            arch_panel(door, p.pt(sx * -1.05, 0.02, 0.0), 2.15, 3.85, 0.16, yaw, [0.64, 0.50, 0.37]);
            for ly in [0.85, 2.05, 3.15] {
                path(door, &[p.pt(sx * -2.02, ly, 0.12), p.pt(sx * -1.05, ly + 0.03, 0.13), p.pt(sx * -0.12, ly, 0.12)],
                    &[0.04, 0.04, 0.04], 5, WOOD_DARK);
            }
        }
    }
    {
        let cloth = m.entry(MAT_CLOTH).or_default();
        for sx in [-3.2f32, 3.2] {
            cloth_grid(cloth, [Vec3::new(sx - 0.48, 2.05, 1.52), Vec3::new(sx + 0.48, 2.05, 1.52),
                               Vec3::new(sx + 0.48, 3.45, 1.48), Vec3::new(sx - 0.48, 3.45, 1.48)],
                4, 5, 0.06, [0.72, 0.30, 0.34], Some([0.90, 0.74, 0.42]));
        }
    }
    {
        let glass = m.entry(MAT_PLASTER).or_default();
        for sx in [-2.55f32, 2.55] {
            ell(glass, Vec3::new(sx, 4.42, 1.02), Vec3::new(0.14, 0.19, 0.14), 4, 8, GLOW, sx, 0.03);
        }
    }
})}
pub fn editor_shrine_geometry() -> Parts { wrap(|m| {
    {
        let marble = m.entry(MAT_MARBLE).or_default();
        // Gestufte, runde Basis
        loft_y(marble, Vec3::ZERO, &[(0.0, 2.95, 2.95, 0.0), (0.30, 2.90, 2.90, 0.0), (0.38, 2.55, 2.55, 0.0),
            (0.66, 2.50, 2.50, 0.0), (0.74, 2.22, 2.22, 0.0), (0.98, 2.18, 2.18, 0.0)],
            18, [0.95, 0.95, 0.97], true);
        // Saeulen mit Basis, Kannelierung-Andeutung und Kapitell
        for i in 0..6 {
            let a = i as f32 / 6.0 * std::f32::consts::TAU;
            let base = Vec3::new(a.sin() * 1.92, 0.92, a.cos() * 1.92);
            lathe_vary(marble, base, &[(0.36, 0.0), (0.30, 0.18), (0.24, 0.34)], 10, [0.93, 0.93, 0.96]);
            path(marble, &[base + Vec3::new(0.0, 0.28, 0.0), base + Vec3::new(0.0, 1.85, 0.0), base + Vec3::new(0.0, 3.28, 0.0)],
                &[0.245, 0.225, 0.205], 11, [0.96, 0.96, 0.98]);
            lathe_vary(marble, base + Vec3::new(0.0, 3.22, 0.0), &[(0.22, 0.0), (0.34, 0.22), (0.40, 0.40)],
                10, [0.94, 0.94, 0.97]);
        }
        // Gebaelk-Ring und geschwungene Kuppel
        ring_y(marble, Vec3::new(0.0, 4.62, 0.0), 2.28, 2.28, 0.24, 18, [0.95, 0.95, 0.97]);
        loft_y(marble, Vec3::ZERO, &[(4.78, 2.62, 2.62, 0.0), (5.22, 2.28, 2.28, 0.0),
            (5.72, 1.55, 1.55, 0.0), (6.08, 0.72, 0.72, 0.0), (6.28, 0.10, 0.10, 0.0)],
            18, [0.72, 0.80, 0.98], true);
        // Altar
        prism_rounded(marble, Vec3::ZERO, 0.72, 0.55, 0.20,
            &[(0.96, 1.05), (1.42, 0.98), (1.72, 1.04)], 0.0, [0.94, 0.94, 0.96]);
        rounded_box(marble, Vec3::new(0.0, 1.82, 0.0), Vec3::new(0.82, 0.11, 0.64), 0.0, [0.96, 0.96, 0.98], 0.62);
    }
    crystal(m, Vec3::new(0.0, 1.88, 0.0), [0.55, 0.95, 1.35], 0.82);
    {
        let metal = m.entry(MAT_METAL).or_default();
        ball(metal, Vec3::new(0.0, 6.48, 0.0), 0.17, GOLD);
        path(metal, &[Vec3::new(0.0, 6.28, 0.0), Vec3::new(0.0, 6.86, 0.0)], &[0.03, 0.018], 5, GOLD);
        // Haengelaternen zwischen den Saeulen
        for i in 0..3 {
            let a = i as f32 / 3.0 * std::f32::consts::TAU + 0.52;
            let pos = Vec3::new(a.sin() * 1.92, 0.0, a.cos() * 1.92);
            path(metal, &[pos + Vec3::new(0.0, 4.55, 0.0), pos + Vec3::new(0.0, 3.92, 0.0)], &[0.018, 0.018], 4, IRON_DARK);
            loft_y(metal, pos, &[(3.78, 0.17, 0.17, 0.0), (3.92, 0.10, 0.10, 0.0), (4.00, 0.02, 0.02, 0.0)],
                8, IRON_DARK, true);
        }
    }
    {
        let glass = m.entry(MAT_PLASTER).or_default();
        for i in 0..3 {
            let a = i as f32 / 3.0 * std::f32::consts::TAU + 0.52;
            ell(glass, Vec3::new(a.sin() * 1.92, 3.62, a.cos() * 1.92), Vec3::new(0.11, 0.15, 0.11), 4, 8, GLOW, i as f32, 0.03);
        }
        // Opferschalen mit Fruechten
        for lx in [-1.05, 1.05] {
            lathe_vary(glass, Vec3::new(lx, 1.02, 0.72), &[(0.14, 0.0), (0.34, 0.14), (0.38, 0.24)], 10, [0.92, 0.78, 0.52]);
            for k in 0..4 {
                let a = k as f32 * 1.7;
                ell(glass, Vec3::new(lx + a.sin() * 0.16, 1.34, 0.72 + a.cos() * 0.16), Vec3::splat(0.085), 3, 6,
                    [[1.08, 0.42, 0.40], [1.12, 0.76, 0.36], [0.62, 0.86, 0.44]][k % 3], k as f32, 0.04);
            }
        }
    }
    {
        let leaf = m.entry(MAT_LEAVES).or_default();
        for i in 0..6 {
            let a = i as f32 / 6.0 * std::f32::consts::TAU;
            if i % 2 == 0 {
                leaf_cluster(leaf, Vec3::new(a.sin() * 2.08, 2.25, a.cos() * 2.08),
                    Vec3::new(0.30, 0.72, 0.30), [0.48, 0.78, 0.52], i as f32 * 4.0);
            }
        }
        for i in 0..8 {
            let a = i as f32 * 0.85;
            blade(leaf, Vec3::new(a.sin() * 2.72, 0.05, a.cos() * 2.72),
                Vec3::new(a.sin() * 2.92, 0.42, a.cos() * 2.92),
                Vec3::new(a.sin() * 3.08, 0.66, a.cos() * 3.08), 0.10,
                Vec3::new(a.cos(), 0.0, -a.sin()), [0.50, 0.80, 0.52]);
        }
    }
})}
pub fn editor_lantern_geometry() -> Parts { wrap(|m| lantern(m, Vec3::ZERO, 0.0)) }
pub fn editor_stall_geometry() -> Parts { wrap(|m| stall(m, Vec3::ZERO, 0.0, [0.82, 0.36, 0.32], 3)) }
pub fn editor_fence_geometry() -> Parts { wrap(|m| fence(m, Vec3::new(-4.0, 0.0, 0.0), Vec3::new(4.0, 0.0, 0.0))) }
pub fn editor_well_geometry() -> Parts { wrap(|m| well(m, Vec3::ZERO, 0.0)) }
pub fn editor_statue_geometry() -> Parts { wrap(|m| statue(m, Vec3::ZERO, 0.0)) }
pub fn editor_ship_geometry() -> Parts { wrap(|m| ship(m, Vec3::ZERO, 0.0, 0.65)) }
pub fn editor_path_geometry() -> Parts { wrap(|m| {
    // Weg aus einzelnen, gerundeten Pflastersteinen statt flacher Platte
    let stone = m.entry(MAT_COBBLE).or_default();
    for row in 0..6 {
        for col in 0..3 {
            let lx = -1.35 + col as f32 * 1.35 + (hash01(row as f32 * 7.0 + col as f32) - 0.5) * 0.22;
            let lz = -2.55 + row as f32 * 1.02 + (hash01(row as f32 * 3.0 + col as f32 * 5.0) - 0.5) * 0.18;
            ell(stone, Vec3::new(lx, 0.055, lz), Vec3::new(0.62, 0.085, 0.47), 3, 8,
                vary([0.96, 0.95, 0.93], row as f32 * 5.0 + col as f32 * 2.0, 0.07),
                row as f32 * 4.0 + col as f32, 0.12);
        }
    }
    let leaf = m.entry(MAT_LEAVES).or_default();
    for i in 0..10 {
        let side = if i % 2 == 0 { -2.15 } else { 2.15 };
        let lz = -2.7 + i as f32 * 0.58;
        blade(leaf, Vec3::new(side, 0.02, lz), Vec3::new(side * 1.04, 0.30, lz + 0.08),
            Vec3::new(side * 1.10, 0.48, lz + 0.16), 0.09, Vec3::Z, [0.48, 0.78, 0.50]);
    }
})}
pub fn editor_collider_geometry() -> Parts { wrap(|m| {
    // Kollisions-Anzeige bleibt ein Volumen, aber mit gerundeten Kanten
    rounded_box(m.entry(MAT_PLASTER).or_default(), Vec3::new(0.0, 1.5, 0.0),
        Vec3::new(1.5, 1.5, 1.5), 0.0, [1.32, 0.36, 0.32], 0.42);
})}

#[cfg(test)]
mod tests {
    use super::*;
    fn tris(p: &Parts) -> usize { p.iter().map(|(_, b)| b.idx.len() / 3).sum() }
    fn bounds(p: &Parts) -> (Vec3, Vec3) {
        let mut lo = Vec3::splat(f32::MAX);
        let mut hi = Vec3::splat(f32::MIN);
        for (_, b) in p { for v in &b.verts {
            lo = lo.min(Vec3::from(v.pos)); hi = hi.max(Vec3::from(v.pos));
        }}
        (lo, hi)
    }
    #[test]
    fn model_triangle_report() {
        let baked = |f: &dyn Fn(&mut HashMap<usize, Builder>)| { let mut m = HashMap::new(); f(&mut m); m.values().map(|b| b.idx.len() / 3).sum::<usize>() };
        for (name, n) in [
            ("pine", tris(&pine_geometry())), ("pine_lod", tris(&pine_lod_geometry())),
            ("oak", tris(&oak_geometry())), ("palm", tris(&palm_geometry())),
            ("rock", tris(&rock_geometry())), ("humanoid", tris(&humanoid_geometry())),
            ("wolf", tris(&wolf_geometry())), ("goblin", tris(&goblin_geometry())),
            ("skeleton", tris(&skeleton_geometry())), ("bear", tris(&bear_geometry())),
            ("horse", tris(&horse_geometry())), ("limb", tris(&limb_geometry())),
            ("herb", tris(&herb_geometry())), ("cloud", tris(&cloud_geometry())),
            ("house", tris(&editor_house_geometry())), ("wall", tris(&editor_wall_geometry())),
            ("tower", tris(&editor_tower_geometry())), ("gate", tris(&editor_gate_geometry())),
            ("shrine", tris(&editor_shrine_geometry())),
            ("stall", baked(&|m| stall(m, Vec3::ZERO, 0.0, [0.8,0.4,0.3], 3))),
            ("well", baked(&|m| well(m, Vec3::ZERO, 0.0))),
            ("statue", baked(&|m| statue(m, Vec3::ZERO, 0.0))),
            ("ship", baked(&|m| ship(m, Vec3::ZERO, 0.0, 1.0))),
            ("lantern", baked(&|m| lantern(m, Vec3::ZERO, 0.0))),
            ("cart", baked(&|m| cart(m, Vec3::ZERO, 0.0))),
        ] { eprintln!("MODEL_TRIS {name} {n}"); }
    }
    #[test]
    fn models_are_valid_and_organic_sized() {
        let all: Vec<(&str, Parts)> = vec![
            ("pine", pine_geometry()), ("oak", oak_geometry()), ("palm", palm_geometry()),
            ("humanoid", humanoid_geometry()), ("wolf", wolf_geometry()), ("goblin", goblin_geometry()),
            ("skeleton", skeleton_geometry()), ("bear", bear_geometry()), ("horse", horse_geometry()),
            ("cloud", cloud_geometry()), ("house", editor_house_geometry()),
            ("tower", editor_tower_geometry()), ("gate", editor_gate_geometry()),
        ];
        for (name, parts) in &all {
            assert!(parts.len() >= 2 || *name == "cloud", "{name}: zu wenige Materialien");
            for (mat, b) in parts {
                assert!(*mat < MAT_COUNT, "{name}: Material {mat}");
                assert_eq!(b.idx.len() % 3, 0, "{name}: Indexzahl");
                assert!(b.idx.iter().all(|i| (*i as usize) < b.verts.len()), "{name}: Indexbereich");
                for v in &b.verts {
                    assert!(v.pos.iter().all(|x| x.is_finite()), "{name}: Position");
                    assert!(v.normal.iter().all(|x| x.is_finite()), "{name}: Normale");
                    let nl = Vec3::from(v.normal).length();
                    assert!(nl > 0.5 && nl < 1.6, "{name}: Normalenlaenge {nl}");
                }
            }
        }
        // Urspruenge/Groessen bleiben im bisherigen Rahmen (Andockpunkte, Kollision)
        let (_, hi) = bounds(&pine_geometry()); assert!(hi.y > 8.2 && hi.y < 9.6, "Kiefer Hoehe {}", hi.y);
        let (lo, hi) = bounds(&humanoid_geometry());
        assert!(lo.y > 0.2 && hi.y > 2.0 && hi.y < 2.45, "Mensch y {}..{}", lo.y, hi.y);
        let (lo, hi) = bounds(&horse_geometry());
        assert!(lo.y > -0.05 && hi.y > 2.55 && hi.y < 2.95, "Pferd y {}..{}", lo.y, hi.y);
        assert!(hi.z > 2.25 && hi.z < 2.65, "Pferd Front {}", hi.z);
        let (lo, hi) = bounds(&cloud_geometry());
        assert!(hi.x - lo.x > 3.4 && hi.y - lo.y < 1.6, "Wolke {:?}..{:?}", lo, hi);
        assert!(tris(&pine_lod_geometry()) * 2 < tris(&pine_geometry()), "LOD zu schwer");
    }
}
