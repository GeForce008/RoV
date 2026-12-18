#!/usr/bin/env python3
"""Auralis Rust: alle PBR-Texturen prozedural selbst erzeugt (CC0, eigene Arbeit).
Kein Fremdmaterial. Erzeugt je Material <name>_diff.jpg, <name>_nor.jpg,
<name>_orm.jpg (R=AO, G=Roughness, B=Metalness), 512x512, kachelbar.
Aufruf: python3 tools/generate-textures.py
"""
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

S = 512
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "texturen")
rng = np.random.default_rng(20261218)

def fbm(seed, octaves=5, base=4):
    """Kachelbares Value-Noise ueber FFT-Spektrum mit ganzzahligen Frequenzen."""
    r = np.random.default_rng(seed)
    total = np.zeros((S, S)); amp = 1.0; norm = 0.0
    for o in range(octaves):
        f = base * (2 ** o)
        spec = np.zeros((S, S), dtype=complex)
        ys, xs = np.mgrid[0:S, 0:S]
        fx = np.where(xs <= S // 2, xs, xs - S); fy = np.where(ys <= S // 2, ys, ys - S)
        ring = (np.abs(fx) <= f) & (np.abs(fy) <= f) & ((np.abs(fx) > f // 2) | (np.abs(fy) > f // 2) | (o == 0))
        ph = r.uniform(0, 2 * np.pi, (S, S))
        spec[ring] = np.exp(1j * ph[ring])
        # hermitesch fuer reelles Ergebnis
        spec = spec + np.conj(np.roll(np.flip(spec), (1, 1), axis=(0, 1)))
        layer = np.real(np.fft.ifft2(spec))
        layer /= (np.abs(layer).max() + 1e-9)
        total += layer * amp; norm += amp; amp *= 0.55
    total /= norm
    return (total - total.min()) / (total.max() - total.min() + 1e-9)

def speckle(seed, n, size=2):
    r = np.random.default_rng(seed); a = np.zeros((S, S))
    for _ in range(n):
        x, y = r.integers(0, S, 2); v = r.uniform(0.4, 1.0)
        for dy in range(size):
            for dx in range(size):
                a[(y + dy) % S, (x + dx) % S] = max(a[(y + dy) % S, (x + dx) % S], v)
    return a

def voronoi(seed, cells):
    """Periodisches Voronoi: Rueckgabe (Zell-ID, Abstand zur Zellgrenze 0..1, Abstand Mitte)."""
    r = np.random.default_rng(seed)
    pts = []
    for cy in range(cells):
        for cx in range(cells):
            pts.append(((cx + 0.5 + r.uniform(-0.32, 0.32)) / cells * S,
                        (cy + 0.5 + r.uniform(-0.32, 0.32)) / cells * S))
    ys, xs = np.mgrid[0:S, 0:S].astype(float)
    d1 = np.full((S, S), 1e9); d2 = np.full((S, S), 1e9); cid = np.zeros((S, S), int)
    for i, (px, py) in enumerate(pts):
        dx = np.abs(xs - px); dx = np.minimum(dx, S - dx)
        dy = np.abs(ys - py); dy = np.minimum(dy, S - dy)
        d = np.sqrt(dx * dx + dy * dy)
        closer = d < d1
        d2 = np.where(closer, d1, np.minimum(d2, d)); cid = np.where(closer, i, cid); d1 = np.minimum(d1, d)
    edge = np.clip((d2 - d1) / (S / cells) * 1.6, 0, 1)
    return cid, edge, d1 / (S / cells)

def mix(a, b, t):
    a = np.array(a, float); b = np.array(b, float)
    return a[None, None, :] * (1 - t[..., None]) + b[None, None, :] * t[..., None]

def shade(col, f):
    return np.clip(col * f[..., None], 0, 1)

Y, X = np.mgrid[0:S, 0:S].astype(float)
U, V = X / S, Y / S

def build(name):
    """Liefert (diffuse RGB 0..1, height 0..1, roughness, metalness, normal_staerke)."""
    seed = abs(hash(name)) % 100000
    n1, n2, n3 = fbm(seed + 1), fbm(seed + 2, 4, 16), fbm(seed + 3, 3, 64)
    if name == "grass":
        h = n2 * 0.6 + n3 * 0.4
        col = mix((0.09, 0.23, 0.06), (0.25, 0.43, 0.13), n1)
        col = shade(col, 0.75 + n3 * 0.55)
        col[speckle(seed, 2600, 1) > 0.75] *= 1.35  # helle Halme
        col[speckle(seed + 9, 500, 2) > 0.8] = (0.45, 0.42, 0.18)  # trockene Stellen
        return col, h, 0.95, 0.0, 1.4
    if name == "cobble":
        cid, edge, dc = voronoi(seed, 7)
        tone = np.random.default_rng(seed).uniform(0.55, 1.05, cid.max() + 1)[cid]
        h = np.clip(edge * 1.25, 0, 1) * (0.75 + n2 * 0.35)
        col = mix((0.16, 0.15, 0.14), (0.55, 0.53, 0.50), h)
        col = shade(col, tone * (0.8 + n3 * 0.4))
        col[edge < 0.12] *= 0.45  # Fugen
        return col, h, 0.9, 0.0, 2.6
    if name == "dirt":
        h = n1 * 0.5 + n2 * 0.5
        col = mix((0.23, 0.15, 0.08), (0.48, 0.34, 0.20), n1)
        col = shade(col, 0.7 + n3 * 0.6)
        sp = speckle(seed, 900, 3); col[sp > 0.7] = (0.5, 0.47, 0.44)  # Steinchen
        return col, h, 1.0, 0.0, 1.8
    if name == "gravel":
        cid, edge, dc = voronoi(seed, 26)
        tone = np.random.default_rng(seed).uniform(0.45, 1.1, cid.max() + 1)[cid]
        h = np.clip(edge * 1.4, 0, 1)
        col = shade(mix((0.25, 0.23, 0.21), (0.62, 0.59, 0.55), tone), 0.65 + h * 0.55)
        return col, h, 0.95, 0.0, 2.4
    if name == "plaster":
        h = n2 * 0.7 + n3 * 0.3
        col = mix((0.78, 0.70, 0.58), (0.94, 0.89, 0.79), n1)
        col = shade(col, 0.88 + n3 * 0.22)
        crack = (np.abs(n1 - 0.5) < 0.006) & (n2 > 0.45)
        col[crack] *= 0.55; h = np.where(crack, h - 0.35, h)
        return col, np.clip(h, 0, 1), 0.92, 0.0, 1.1
    if name == "brick":
        rows, bh = 8, S // 8
        row = (Y // bh).astype(int)
        off = np.where(row % 2 == 0, 0, S // 8)
        bx = ((X + off) % (S // 4)); by = Y % bh
        mortar = (bx < 7) | (by < 7)
        bid = row * 4 + ((X + off) // (S // 4)).astype(int)
        tone = np.random.default_rng(seed).uniform(0.7, 1.15, 64)[bid % 64]
        h = np.where(mortar, 0.15, 0.75 + n2 * 0.25)
        col = shade(mix((0.42, 0.16, 0.10), (0.66, 0.30, 0.19), n1), tone * (0.8 + n3 * 0.4))
        col[mortar] = (0.72, 0.68, 0.60)
        return col, h, 0.9, 0.0, 2.4
    if name == "stone":
        rows, bh = 5, S // 5
        row = (Y // bh).astype(int)
        off = np.where(row % 2 == 0, 0, S // 6)
        bx = ((X + off) % (S // 3)); by = Y % bh
        mortar = (bx < 9) | (by < 9)
        bid = row * 3 + ((X + off) // (S // 3)).astype(int)
        tone = np.random.default_rng(seed).uniform(0.75, 1.1, 32)[bid % 32]
        h = np.where(mortar, 0.1, 0.7 + n2 * 0.3)
        col = shade(mix((0.38, 0.38, 0.40), (0.62, 0.61, 0.60), n1), tone * (0.78 + n3 * 0.45))
        col[mortar] = (0.30, 0.29, 0.27)
        moss = (n1 > 0.86) & mortar; col[moss] = (0.20, 0.34, 0.15)
        return col, h, 0.92, 0.0, 2.6
    if name == "planks":
        boards = 5; bw = S / boards
        bid = (X // bw).astype(int); bx = X % bw
        grain = 0.5 + 0.5 * np.sin((X * 0.55 + n1 * 26 + bid * 40))
        h = 0.65 + grain * 0.2 + n3 * 0.15
        tone = np.random.default_rng(seed).uniform(0.75, 1.12, boards)[bid]
        col = shade(mix((0.34, 0.22, 0.12), (0.58, 0.42, 0.26), grain * 0.6 + n2 * 0.4), tone)
        gap = bx < 5; col[gap] *= 0.35; h[gap] = 0.1
        knot = speckle(seed, 26, 5); col[knot > 0.75] *= 0.55
        nail = speckle(seed + 4, 40, 3); col[nail > 0.85] = (0.25, 0.25, 0.28)
        return col, np.clip(h, 0, 1), 0.85, 0.0, 1.9
    if name == "roof":
        rows, rh = 7, S // 7
        row = (Y // rh).astype(int); by = Y % rh
        off = np.where(row % 2 == 0, 0, S // 16)
        tx = ((X + off) % (S // 8)) / (S // 8)
        curve = np.sin(tx * np.pi)  # gewölbte Ziegel
        h = 0.25 + curve * 0.55 + (1 - by / rh) * 0.25
        tid = row * 8 + ((X + off) // (S // 8)).astype(int)
        tone = np.random.default_rng(seed).uniform(0.72, 1.15, 96)[tid % 96]
        col = shade(mix((0.40, 0.15, 0.10), (0.68, 0.32, 0.20), curve * 0.7 + n2 * 0.3), tone)
        col[by > rh - 7] *= 0.5  # Schattenkante
        return col, np.clip(h, 0, 1), 0.88, 0.0, 2.6
    if name == "metal":
        brush = fbm(seed + 5, 3, 2) * 0.3 + np.tile(n3[:, :1], (1, S)) * 0.7
        h = 0.55 + brush * 0.2
        col = shade(mix((0.42, 0.45, 0.50), (0.72, 0.75, 0.80), brush), 0.85 + n2 * 0.3)
        seam = (X % (S // 2) < 4) | (Y % (S // 2) < 4)
        col[seam] *= 0.45; h[seam] = 0.2
        rivet = speckle(seed, 60, 4); col[rivet > 0.8] = (0.8, 0.82, 0.86); h[rivet > 0.8] = 0.95
        rust = n1 > 0.78; col[rust] = col[rust] * 0.4 + np.array([0.45, 0.24, 0.12]) * 0.6
        return col, np.clip(h, 0, 1), 0.38, 0.9, 1.6
    if name == "bark":
        ridge = 0.5 + 0.5 * np.sin(X * 0.32 + n1 * 22 + np.sin(Y * 0.012) * 3)
        h = ridge * 0.75 + n2 * 0.25
        col = shade(mix((0.16, 0.10, 0.06), (0.42, 0.30, 0.19), ridge), 0.7 + n3 * 0.55)
        col[ridge < 0.22] *= 0.5
        moss = n1 > 0.9; col[moss] = (0.18, 0.30, 0.13)
        return col, np.clip(h, 0, 1), 1.0, 0.0, 3.0
    if name == "leaves":
        img = Image.new("RGB", (S, S), (24, 52, 18)); dr = ImageDraw.Draw(img)
        r = np.random.default_rng(seed)
        for _ in range(2400):
            x, y = r.uniform(0, S, 2); ln, wd = r.uniform(14, 34), r.uniform(6, 13)
            a = r.uniform(0, 2 * np.pi); g = r.uniform(0.35, 1.0)
            colr = (int(26 + 42 * g), int(66 + 88 * g), int(22 + 32 * g))
            pts = [(x + math.cos(a) * ln / 2, y + math.sin(a) * ln / 2),
                   (x + math.cos(a + 1.57) * wd / 2, y + math.sin(a + 1.57) * wd / 2),
                   (x - math.cos(a) * ln / 2, y - math.sin(a) * ln / 2),
                   (x - math.cos(a + 1.57) * wd / 2, y - math.sin(a + 1.57) * wd / 2)]
            for ox in (-S, 0, S):
                for oy in (-S, 0, S):
                    dr.polygon([(px + ox, py + oy) for px, py in pts], fill=colr)
        col = np.asarray(img, float) / 255.0
        h = 0.35 + n2 * 0.65
        return shade(col, 0.8 + n3 * 0.4), h, 0.95, 0.0, 2.2
    if name == "cloth":
        weave = ((X // 3 + Y // 3) % 2) * 0.16 + 0.84
        h = 0.5 + ((X // 3) % 2) * 0.18 + ((Y // 3) % 2) * 0.12
        col = shade(mix((0.82, 0.78, 0.70), (0.95, 0.92, 0.85), n1), weave * (0.9 + n3 * 0.18))
        stripe = (Y % (S // 4)) < 14; col[stripe] *= np.array([0.75, 0.45, 0.45])
        return col, np.clip(h, 0, 1), 0.98, 0.0, 1.2
    if name == "leather":
        cid, edge, dc = voronoi(seed, 34)
        h = 0.45 + np.clip(edge, 0, 1) * 0.4 + n3 * 0.15
        col = shade(mix((0.30, 0.18, 0.10), (0.52, 0.34, 0.20), n1), 0.75 + n2 * 0.5)
        col[edge < 0.1] *= 0.6
        return col, np.clip(h, 0, 1), 0.72, 0.0, 1.7
    if name == "sand":
        ripple = 0.5 + 0.5 * np.sin((X * 0.7 + Y * 1.9) * 0.11 + n1 * 7)
        h = 0.35 + ripple * 0.45 + n3 * 0.2
        col = shade(mix((0.76, 0.62, 0.38), (0.93, 0.82, 0.58), ripple * 0.6 + n2 * 0.4), 0.88 + n3 * 0.24)
        return col, np.clip(h, 0, 1), 1.0, 0.0, 1.6
    if name == "snow":
        h = 0.55 + n1 * 0.35 + n3 * 0.1
        col = shade(mix((0.82, 0.88, 0.98), (0.99, 0.995, 1.0), n1), 0.94 + n3 * 0.1)
        col[speckle(seed, 1500, 1) > 0.85] = (1.0, 1.0, 1.0)  # Glitzer
        return col, np.clip(h, 0, 1), 0.55, 0.0, 0.9
    if name == "thatch":
        img = Image.new("RGB", (S, S), (110, 88, 44)); dr = ImageDraw.Draw(img)
        r = np.random.default_rng(seed)
        for _ in range(5200):
            x, y = r.uniform(0, S, 2); ln = r.uniform(30, 90); sway = r.uniform(-7, 7)
            t = r.uniform(0.5, 1.25)
            colr = (int(150 * t), int(118 * t), int(58 * t))
            for ox in (-S, 0, S):
                for oy in (-S, 0, S):
                    dr.line([(x + ox, y + oy), (x + sway + ox, y + ln + oy)], fill=colr, width=2)
        col = np.asarray(img, float) / 255.0
        band = (Y % (S // 5)) > (S // 5 - 10)
        col[band] *= 0.62
        h = 0.4 + n2 * 0.6; h[band] -= 0.25
        return col, np.clip(h, 0, 1), 1.0, 0.0, 2.4
    if name == "marble":
        vein = np.abs(np.sin((X * 0.018 + Y * 0.011 + n1 * 9)))
        h = 0.6 + n3 * 0.12
        col = mix((0.88, 0.87, 0.85), (0.97, 0.96, 0.94), n2)
        col[vein < 0.025] = (0.55, 0.57, 0.62)
        col[(vein >= 0.025) & (vein < 0.06)] *= 0.92
        return col, np.clip(h, 0, 1), 0.32, 0.0, 0.8
    if name == "fur":
        streak = fbm(seed + 7, 4, 8)
        col = shade(mix((0.28, 0.20, 0.14), (0.55, 0.44, 0.34), streak), 0.7 + n3 * 0.6)
        h = 0.4 + streak * 0.6
        return col, np.clip(h, 0, 1), 0.98, 0.0, 2.0
    raise ValueError(name)

MATERIALS = ["grass", "cobble", "dirt", "gravel", "plaster", "brick", "stone",
             "planks", "roof", "metal", "bark", "leaves", "cloth", "leather",
             "sand", "snow", "thatch", "marble", "fur"]

def normal_map(h, strength):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * strength
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * strength
    n = np.dstack([-dx, dy, np.ones_like(h)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    return (n * 0.5 + 0.5)

def main():
    os.makedirs(OUT, exist_ok=True)
    for name in MATERIALS:
        col, h, rough, metal, strength = build(name)
        blur = np.asarray(Image.fromarray((h * 255).astype(np.uint8)).filter(
            ImageFilter.GaussianBlur(6)), float) / 255.0
        ao = np.clip(1.0 - np.clip(blur - h, 0, None) * 2.4, 0.35, 1.0)
        rough_map = np.clip(rough + (fbm(abs(hash(name)) % 9999, 3, 32) - 0.5) * 0.22, 0.05, 1.0)
        orm = np.dstack([ao, rough_map, np.full_like(h, metal)])
        for suffix, arr in [("diff", col), ("nor", normal_map(h, strength)), ("orm", orm)]:
            img = Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8))
            img.save(os.path.join(OUT, f"{name}_{suffix}.jpg"), quality=90)
        print(name, "ok")
    print("Fertig:", len(MATERIALS), "Materialien x3 in", OUT)

if __name__ == "__main__":
    main()
