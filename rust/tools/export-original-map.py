#!/usr/bin/env python3
"""Exportiert die originale Auralis-Map (v5.7) aus quellcode + welt-overrides
in src/original_map.rs. Liest nur Text/Daten, fuehrt keinen Repo-Code aus.
Koordinaten: Rohwerte aus engine.ts/state.ts, Laufzeit = roh * 1.7 (WORLD_SCALE).
"""
import json, re, sys
from pathlib import Path

SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home()/"workspace/goals/auralis-browser-mmorpg/hidden_files/editor-sync-v1912-work"
eng = (SRC/"quellcode/src/game/engine.ts").read_text()
st = (SRC/"quellcode/src/game/state.ts").read_text()
ov = json.loads((SRC/"welt-overrides.json").read_text())
OUT = Path(__file__).parent.parent/"src/original_map.rs"
NUM = r"-?\d+(?:\.\d+)?"

def block(text, start_marker, end_marker="];"):
    i = text.index(start_marker); j = text.index(end_marker, i)
    return text[i:j]

def objs(text):
    return re.findall(r"\{[^{}]*\}", text)

def field(o, k):
    m = re.search(rf'\b{k}:\s*"([^"]*)"', o); return m.group(1) if m else None
def fnum(o, k):
    m = re.search(rf'\b{k}:\s*({NUM})', o); return float(m.group(1)) if m else None

def rs(s):  # Rust-String
    return '"' + s.replace("\\","\\\\").replace('"','\\"') + '"'
def f(v): return f"{v:.2f}"

# --- POIs + Zonenradien ---
pois = []
for o in objs(block(eng, "const POIS_RAW", "] as const")):
    pois.append((field(o,"id"), field(o,"name"), fnum(o,"x"), fnum(o,"z")))
radii = {}
rb = block(eng, "const ZONE_RADIUS_RAW", "};")
for m in re.finditer(r'"?([\w-]+)"?\s*:\s*(\d+)', rb): radii[m.group(1)] = float(m.group(2))

# --- Strassen ---
roads = [(float(a),float(b),float(c),float(d)) for a,b,c,d in
         re.findall(rf"\[({NUM}),\s*({NUM}),\s*({NUM}),\s*({NUM})\]", block(eng,"export const ROAD_SEGMENTS"))]
# Fluss
river = [(float(a),float(b)) for a,b in re.findall(rf"\[({NUM}),\s*({NUM})\]", block(eng,"const RIVER_PATH_RAW","];" ))]
lava = [(float(a),float(b),float(c),float(d)) for a,b,c,d in
        re.findall(rf"\[({NUM}),\s*({NUM}),\s*({NUM}),\s*({NUM})\]", block(eng,"const LAVA_SEGMENTS_RAW"))]

def named_points(marker, text=eng):
    out=[]
    for o in objs(block(text, marker, "] as const")):
        if field(o,"name") and fnum(o,"x") is not None:
            out.append((field(o,"name"), fnum(o,"x"), fnum(o,"z")))
    return out
shrines = named_points("const SHRINE_POINTS_RAW")
inns = named_points("const INNS_RAW")
piers = []
for o in objs(block(eng,"const FERRY_PIERS_RAW","] as const")):
    piers.append((field(o,"from"), field(o,"to"), field(o,"captain"), fnum(o,"x"), fnum(o,"z")))

# --- Dungeons / Weltbosse / Regionen ---
dungeons=[]
for m in re.finditer(r'id:\s*"(\w+)", name:\s*"([^"]+)", region:\s*"([^"]+)", recommendedLevel:\s*(\d+),\s*entrance:\s*\{\s*x:\s*(%s),\s*z:\s*(%s),[^}]*\}, center:\s*\{[^}]*\},\s*midBoss:\s*"([^"]+)", endBoss:\s*"([^"]+)"' % (NUM,NUM), eng):
    dungeons.append(m.groups())
bosses=[]
for o in objs(block(eng,"export const WORLD_BOSSES_RAW","] as const")):
    bosses.append((field(o,"name"), field(o,"region"), fnum(o,"x"), fnum(o,"z")))
regions=[]
for o in objs(block(st,"const REGIONS_RAW")):
    regions.append((field(o,"name"), fnum(o,"x"), fnum(o,"z"), fnum(o,"r"), int(fnum(o,"levelMin")), int(fnum(o,"levelMax")), field(o,"settlement"), field(o,"biome")))

# --- Haeuser: bigBuilding/house Literale + Schleifen-Arrays ---
houses=[]  # name,x,z,rot,w,d,wall,roof,kind
def facing_center(x,z):
    # Stadtzentren fuer facing()-Aufrufe (aus den build-Funktionen)
    centers=[(0,72),(-165,88),(-285,222),(235,222),(76,77),(264,202),(-98,48),(132,18),(208,-188),(-258,52)]
    cx,cz=min(centers,key=lambda c:(c[0]-x)**2+(c[1]-z)**2)
    import math; return math.atan2(cx-x,cz-z)
for m in re.finditer(r'this\.bigBuilding\((%s),\s*(%s),\s*([^,]+),\s*(%s),\s*(%s),\s*(0x[0-9a-fA-F]+|wallC),\s*(0x[0-9a-fA-F]+),\s*"([^"]*)",\s*"(\w+)"(?:,\s*(%s))?\)' % (NUM,NUM,NUM,NUM,NUM), eng):
    x,z,rot,w,d,wall,roof,name,kind,h = m.groups()
    x,z,w,d=float(x),float(z),float(w),float(d)
    rot = rot.strip()
    if rot=="Math.PI": r=3.14159
    elif rot.startswith(("facing","facingPlaza","facingV","facingG","facingAsh","facingReben")): r=facing_center(x,z)
    else:
        try: r=float(rot)
        except: r=0.0
    wall = 0xd8c9a8 if wall=="wallC" else int(wall,16)
    houses.append((name,x,z,r,w,d,wall,int(roof,16),kind,float(h) if h else 6.4))
for m in re.finditer(r'this\.house\((%s),\s*(%s),\s*([^,]+),\s*(%s),\s*(%s),\s*(0x[0-9a-fA-F]+),\s*(0x[0-9a-fA-F]+)\)' % (NUM,NUM,NUM,NUM), eng):
    x,z,rot,w,d,wall,roof=m.groups(); x,z,w,d=float(x),float(z),float(w),float(d)
    rot=rot.strip()
    if "atan2" in rot:
        mm=re.findall(NUM,rot); import math; r=math.atan2(float(mm[0])-x,float(mm[1])-z) if len(mm)>=2 else 0
    elif rot.startswith("facing"): r=facing_center(x,z)
    else:
        try: r=float(rot)
        except: r=0.0
    houses.append(("Wohnhaus",x,z,r,w,d,int(wall,16),int(roof,16),"wohnhaus",5.6))
# Schleifen-Arrays [x,z,w,roof] / [x,z,w,wall,roof] in den Stadt-Funktionen
for m in re.finditer(r'for \(const \[x, z, w, roof\] of \[(.*?)\] as', eng, re.S):
    for x,z,w,roof in re.findall(rf"\[({NUM}),\s*({NUM}),\s*({NUM}),\s*(0x[0-9a-fA-F]+)\]", m.group(1)):
        x,z,w=float(x),float(z),float(w)
        houses.append(("Wohnhaus",x,z,facing_center(x,z),w,w*0.85,0xe2d4b4,int(roof,16),"wohnhaus",5.6))
for m in re.finditer(r'for \(const \[x, z, w, wall, roof\] of \[(.*?)\] as', eng, re.S):
    for x,z,w,wall,roof in re.findall(rf"\[({NUM}),\s*({NUM}),\s*({NUM}),\s*(0x[0-9a-fA-F]+),\s*(0x[0-9a-fA-F]+)\]", m.group(1)):
        x,z,w=float(x),float(z),float(w)
        houses.append(("Wohnhaus",x,z,facing_center(x,z),w,w*0.85,int(wall,16),int(roof,16),"wohnhaus",5.6))
for m in re.finditer(r'for \(const \[x, z, w\] of \[(.*?)\] as', eng, re.S):
    for x,z,w in re.findall(rf"\[({NUM}),\s*({NUM}),\s*({NUM})\]", m.group(1)):
        x,z,w=float(x),float(z),float(w)
        houses.append(("Wohnhaus",x,z,facing_center(x,z),w,w*0.85,0xd8c9a8,0x7a3b2a,"wohnhaus",5.6))
# saleHouses + Auralia homes
for x,z,w,roof,name in re.findall(rf'\[({NUM}),\s*({NUM}),\s*({NUM}),\s*(0x[0-9a-fA-F]+),\s*"([^"]+)"\]', block(eng,"const saleHouses")):
    x,z,w=float(x),float(z),float(w)
    houses.append((name,x,z,facing_center(x,z),w,w*0.85,0xd8c9a8,int(roof,16),"kaufhaus",5.8))
for x,z,rot,wall,roof in re.findall(rf'\[({NUM}),\s*({NUM}),\s*(Math\.PI(?:\s*/\s*2)?|-Math\.PI\s*/\s*2|0),\s*(0x[0-9a-fA-F]+),\s*(0x[0-9a-fA-F]+)\]', block(eng,"const homes:")):
    r={"0":0.0,"Math.PI":3.14159,"Math.PI / 2":1.5708,"-Math.PI / 2":-1.5708}[rot.replace(" ","").replace("Math.PI/2","Math.PI / 2").replace("-Math.PI/2","-Math.PI / 2")]
    houses.append(("Wohnhaus Auralia",float(x),float(z),r,10,8.5,int(wall,16),int(roof,16),"wohnhaus",5.8))
# village()-Aufrufe
for m in re.finditer(r'village\((%s),\s*(%s),\s*(0x[0-9a-fA-F]+),\s*(0x[0-9a-fA-F]+),\s*"([^"]+)",\s*\[(.*?)\]\);' % (NUM,NUM), eng, re.S):
    cx,cz,wall,roof,label,arr=m.groups()
    for dx,dz,rot in re.findall(rf"\[({NUM}),\s*({NUM}),\s*({NUM})\]", arr):
        houses.append((label,float(cx)+float(dx),float(cz)+float(dz),float(rot),9,8,int(wall,16),int(roof,16),"dorfhaus",5.4))
# Feste Koenigsblick + Smaragdwacht + Vorstaedte (fx/fz-Offsets)
for fx,fz,roof in [(30,-430,0x7a3b2a),(560,-120,0x2a7a4a)]:
    offs=[(-16,-14,3.14159,10,8.5,0xe2d4b4),(17,-13,3.14159,9,8,0xd8c9a8),(-18,10,1.5708,9,8,0xe0d0ae),(18,12,-1.5708,10,8.5,0xe6d8bc),(-4,-20,3.14159,11,9,0xdcc9a0)]
    if fx==560: offs.append((6,20,0,9,8,0xe2d4b4))
    for dx,dz,r,w,d,wall in offs:
        houses.append(("Feste/Smaragdwacht",fx+dx,fz+dz,r,w,d,wall,roof,"wohnhaus",5.6))
    for dx,dz,r in [(-40,-34,0),(-14,-44,0),(16,-44,0),(42,-32,-0.785),(-44,30,3.14159),(-16,44,3.14159),(18,44,3.14159),(44,28,0.785),(-48,-6,1.5708),(48,-8,-1.5708)]:
        houses.append(("Vorstadt",fx+dx,fz+dz,r,9.5,8,0xe2d4b4,roof,"wohnhaus",5.6))
# Spielerhaus + Gildenhalle + Kaufhaeuser aus state
houses.append(("Spielerhaus (Westtor)",-30,70,1.5708,11,9,0xd8c9a8,0x7a3b2a,"spielerhaus",6.0))
houses.append(("Gildenhalle von Grauwacht",-38,68,1.5708,18,13,0xe4d6b8,0x4a5a6a,"gildenhalle",7.6))
# Stationen
stations=[]
for o in objs(block(st,"export const STATIONS_RAW")):
    stations.append((field(o,"name"),field(o,"place"),fnum(o,"x"),fnum(o,"z")))

# --- NPCs: mk("Name","Rolle",x,z,cloth,...) nur Oberwelt ---
npcs=[]
for m in re.finditer(r'mk\("([^"]+)",\s*"([^"]+)",\s*(%s),\s*(%s),\s*(0x[0-9a-fA-F]+)' % (NUM,NUM), eng):
    name,role,x,z,cloth=m.groups(); x,z=float(x),float(z)
    if x>1100: continue
    npcs.append((name,role,x,z,int(cloth,16)))
# Basar-Staende aus state
for o in objs(block(st,"const BAZAAR_STALLS_RAW")):
    if field(o,"npc"):
        # BAZAAR x/z sind roh? scaleXZ danach -> roh
        npcs.append((field(o,"npc"), "Basar · "+(field(o,"title") or ""), fnum(o,"x"), fnum(o,"z"), 0x7a3b5e))

# --- Gegner: spawnOld Schleifen + Einzel ---
enemies=[]
spawn = eng[eng.index("private spawnAll()"):eng.index("this.buildInns();", eng.index("private spawnAll()"))]
for m in re.finditer(r'for \(const \[x, z\] of \[(.*?)\] as \[number, number\]\[\]\)\s*this\.spawnOld\("(\w+)", x, z(?:, \{([^}]*)\})?\)', spawn, re.S):
    arr,typ,opts=m.groups(); opts=opts or ""
    nm=re.search(r'name:\s*"([^"]+)"',opts); lv=re.search(r'level:\s*(\d+)',opts)
    for x,z in re.findall(rf"\[({NUM}),\s*({NUM})\]",arr):
        enemies.append((typ, nm.group(1) if nm else typ, float(x),float(z), int(lv.group(1)) if lv else 0))
for m in re.finditer(r'this\.spawnOld\("(\w+)",\s*(%s),\s*(%s)(?:, \{([^}]*)\})?\)' % (NUM,NUM), spawn):
    typ,x,z,opts=m.groups(); opts=opts or ""
    nm=re.search(r'name:\s*"([^"]+)"',opts); lv=re.search(r'level:\s*(\d+)',opts)
    enemies.append((typ, nm.group(1) if nm else typ, float(x),float(z), int(lv.group(1)) if lv else 0))

# --- welt-overrides: Ronnys Editor-Stand (Laufzeit-Koordinaten!) ---
ov_new=[(o["typ"],o["name"],o["x"],o["z"],o.get("rot",0),o.get("scale",1)) for o in ov["neueObjekte"]]
ov_roads=[]
for w in ov["wege"]:
    if not w.get("geloescht"):
        pts=[(p["x"],p["z"]) for p in w["punkte"]]
        ov_roads.append((w["name"],w.get("breite",5),pts))
ov_moved=[(a["typ"],a["name"],a["neu"]["x"],a["neu"]["z"]) for a in ov["aenderungen"]
          if a["aktion"]=="geaendert" and a["typ"] in ("haus","npc","gegner","turm","tor","schrein","station")]
deltas=ov["terrain"]["deltas"]  # {index: wert} oder Liste
deltas=[(float(d['x']),float(d['z']),float(d['delta'])) for d in deltas]

print(f"POIs {len(pois)} Strassen {len(roads)} Haeuser {len(houses)} NPCs {len(npcs)} Gegner {len(enemies)} "
      f"Dungeons {len(dungeons)} Bosse {len(bosses)} Regionen {len(regions)} Schreine {len(shrines)} "
      f"Stationen {len(stations)} OverrideNeu {len(ov_new)} OverrideWege {len(ov_roads)} Deltas {len(deltas)}")

L=[]
L.append("// AUTOMATISCH EXPORTIERT aus quellcode/engine.ts + state.ts + welt-overrides.json (v5.7).")
L.append("// Nicht von Hand editieren - neu erzeugen: python3 tools/export-original-map.py")
L.append("// Alle x/z sind ROH-Koordinaten wie im Original; Laufzeit = roh * WORLD_SCALE (1.7).")
L.append("// Ausnahme: OVERRIDE_* sind Laufzeit-Koordinaten aus welt-overrides.json.")
L.append("pub struct Poi { pub id: &'static str, pub name: &'static str, pub x: f32, pub z: f32, pub radius: f32 }")
L.append("pub const POIS: &[Poi] = &[")
for i,n,x,z in pois: L.append(f'    Poi {{ id: {rs(i)}, name: {rs(n)}, x: {f(x)}, z: {f(z)}, radius: {f(radii.get(i,60))} }},')
L.append("];")
L.append("pub const ROADS: &[(f32,f32,f32,f32)] = &[")
for a,b,c,d in roads: L.append(f"    ({f(a)},{f(b)},{f(c)},{f(d)}),")
L.append("];")
L.append("pub const RIVER: &[(f32,f32)] = &[" + ",".join(f"({f(x)},{f(z)})" for x,z in river) + "];")
L.append("pub const LAVA: &[(f32,f32,f32,f32)] = &[" + ",".join(f"({f(a)},{f(b)},{f(c)},{f(d)})" for a,b,c,d in lava) + "];")
for name,data in [("SHRINES",shrines),("INNS",inns)]:
    L.append(f"pub const {name}: &[(&str,f32,f32)] = &[")
    for n,x,z in data: L.append(f"    ({rs(n)},{f(x)},{f(z)}),")
    L.append("];")
L.append("pub const PIERS: &[(&str,&str,&str,f32,f32)] = &[")
for a,b,c,x,z in piers: L.append(f"    ({rs(a)},{rs(b)},{rs(c)},{f(x)},{f(z)}),")
L.append("];")
L.append("pub struct Dungeon { pub id: &'static str, pub name: &'static str, pub region: &'static str, pub level: u32, pub x: f32, pub z: f32, pub mid_boss: &'static str, pub end_boss: &'static str }")
L.append("pub const DUNGEONS: &[Dungeon] = &[")
for i,n,reg,lv,x,z,mid,end in dungeons:
    L.append(f'    Dungeon {{ id: {rs(i)}, name: {rs(n)}, region: {rs(reg)}, level: {lv}, x: {f(float(x))}, z: {f(float(z))}, mid_boss: {rs(mid)}, end_boss: {rs(end)} }},')
L.append("];")
L.append("pub const WORLD_BOSSES: &[(&str,&str,f32,f32)] = &[")
for n,reg,x,z in bosses: L.append(f"    ({rs(n)},{rs(reg)},{f(x)},{f(z)}),")
L.append("];")
L.append("pub struct Region { pub name: &'static str, pub x: f32, pub z: f32, pub r: f32, pub level_min: u32, pub level_max: u32, pub settlement: &'static str, pub biome: &'static str }")
L.append("pub const REGIONS: &[Region] = &[")
for n,x,z,r,a,b,s,bi in regions:
    L.append(f'    Region {{ name: {rs(n)}, x: {f(x)}, z: {f(z)}, r: {f(r)}, level_min: {a}, level_max: {b}, settlement: {rs(s)}, biome: {rs(bi)} }},')
L.append("];")
L.append("pub struct House { pub name: &'static str, pub x: f32, pub z: f32, pub rot: f32, pub w: f32, pub d: f32, pub wall: u32, pub roof: u32, pub kind: &'static str, pub h: f32 }")
L.append("pub const HOUSES: &[House] = &[")
for n,x,z,r,w,d,wall,roof,kind,h in houses:
    L.append(f'    House {{ name: {rs(n)}, x: {f(x)}, z: {f(z)}, rot: {f(r)}, w: {f(w)}, d: {f(d)}, wall: 0x{wall:06x}, roof: 0x{roof:06x}, kind: {rs(kind)}, h: {f(h)} }},')
L.append("];")
L.append("pub const STATIONS: &[(&str,&str,f32,f32)] = &[")
for n,p,x,z in stations: L.append(f"    ({rs(n)},{rs(p)},{f(x)},{f(z)}),")
L.append("];")
L.append("pub struct Npc { pub name: &'static str, pub role: &'static str, pub x: f32, pub z: f32, pub cloth: u32 }")
L.append("pub const NPCS: &[Npc] = &[")
for n,r,x,z,c in npcs: L.append(f'    Npc {{ name: {rs(n)}, role: {rs(r)}, x: {f(x)}, z: {f(z)}, cloth: 0x{c:06x} }},')
L.append("];")
L.append("pub struct EnemySpawn { pub kind: &'static str, pub name: &'static str, pub x: f32, pub z: f32, pub level: u32 }")
L.append("pub const ENEMIES: &[EnemySpawn] = &[")
for t,n,x,z,lv in enemies: L.append(f'    EnemySpawn {{ kind: {rs(t)}, name: {rs(n)}, x: {f(x)}, z: {f(z)}, level: {lv} }},')
L.append("];")
L.append("// welt-overrides.json (Ronnys Editor-Stand), Laufzeit-Koordinaten")
L.append("pub const OVERRIDE_NEW: &[(&str,&str,f32,f32,f32,f32)] = &[")
for t,n,x,z,r,s in ov_new: L.append(f"    ({rs(t)},{rs(n)},{f(x)},{f(z)},{f(r)},{f(s)}),")
L.append("];")
L.append("pub const OVERRIDE_ROADS: &[(&str,f32,&[(f32,f32)])] = &[")
for n,b,pts in ov_roads:
    L.append(f"    ({rs(n)},{f(b)},&[" + ",".join(f"({f(x)},{f(z)})" for x,z in pts) + "]),")
L.append("];")
L.append("pub const OVERRIDE_MOVED: &[(&str,&str,f32,f32)] = &[")
for t,n,x,z in ov_moved: L.append(f"    ({rs(t)},{rs(n)},{f(x)},{f(z)}),")
L.append("];")
L.append("pub const TERRAIN_DELTAS: &[(f32,f32,f32)] = &[" + ",".join(f"({x:.1f},{z:.1f},{v:.3f})" for x,z,v in deltas) + "];")
OUT.write_text("\n".join(L)+"\n")
print("geschrieben:", OUT, len(L), "Zeilen")
