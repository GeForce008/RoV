// Performance-Fixes für Auralis Stufe 18 (nur Verschwendung/Fehler, kein Gameplay).
// Basis: bundle-patched.js (Stufe 18 + Sprachausgabe). Ergebnis: publish/bundle-perf.js
// + publish/index.html (Repo-index mit ersetztem Bundle + gedrosseltem Cloud-Overlay).
import fs from 'node:fs';

const work = new URL('.', import.meta.url).pathname;
let js = fs.readFileSync(work + 'bundle-patched.js', 'utf8');
const before = js.length;

function patch(anchor, replacement, label) {
  const count = js.split(anchor).length - 1;
  if (count !== 1) throw new Error(`anchor ${label}: found ${count}x`);
  js = js.replace(anchor, replacement);
  console.log('patched', label);
}

// 1) Bodenhöhe oe(): Memoization auf 0,25-m-Raster (oe ist ~5,5 KB mit
//    ~30 hypot + sin/cos und wird tausendfach pro Frame gerufen).
patch('function he(e,t){',
  'function he(e,t){let _x=Math.round(e*4),_z=Math.round(t*4),_k=(_x+10000)*20001+(_z+10000),_c=he._c||(he._c=new Map),_v=_c.get(_k);if(_v!==void 0)return _v;let _r=heRaw(_x/4,_z/4);if(_c.size>30000)_c.clear();return _c.set(_k,_r),_r}function heRaw(e,t){',
  'oe-memo');

// 2) Kollision Pz(): räumliches Raster statt 2x alle Collider pro Entität/Frame.
//    Kandidaten behalten Originalreihenfolge; Raster wird bei Längenänderung neu gebaut.
patch('function Qz(e,t,n){for(let a=0;a<2;a++)for(let i of e){',
  'function Qz(e,t,n){let _cand=e;try{if(!e._grid||e._gridLen!==e.length){let _g=new Map;for(let _i of e){let _ext=(_i.kind==="circle"?_i.r:Math.max(_i.hw,_i.hd))+2,_x0=Math.floor((_i.x-_ext)/16),_x1=Math.floor((_i.x+_ext)/16),_z0=Math.floor((_i.z-_ext)/16),_z1=Math.floor((_i.z+_ext)/16);for(let _x=_x0;_x<=_x1;_x++)for(let _z=_z0;_z<=_z1;_z++){let _k=_x+","+_z,_arr=_g.get(_k);if(!_arr)_g.set(_k,_arr=[]);_arr.push(_i)}}e._grid=_g,e._gridLen=e.length}_cand=e._grid.get(Math.floor(t.x/16)+","+Math.floor(t.z/16))||[]}catch(_e){_cand=e}for(let a=0;a<2;a++)for(let i of _cand){',
  'collision-grid');
// cos/sin der Box-Collider cachen (rot ist konstant)
patch('let u=Math.cos(i.rot),d=Math.sin(i.rot),l=s*u-r*d,c=s*d+r*u',
  'let u=i._c??(i._c=Math.cos(i.rot)),d=i._s??(i._s=Math.sin(i.rot)),l=s*u-r*d,c=s*d+r*u',
  'pz-cossin-cache');

// 3) segmentBlockedAt: Radius cachen + Bounding-Box-Vorfilter + cos/sin-Cache
patch('segmentBlockedAt(e,t){let n=t.x-e.x,a=t.z-e.z,i=n*n+a*a;if(i<0.0001)return null;let s=1/0;for(let r of this.colliders){if(r.active&&!r.active())continue;let o=(r.kind==="circle"?r.r:Math.hypot(r.hw,r.hd))+0.1,',
  'segmentBlockedAt(e,t){let n=t.x-e.x,a=t.z-e.z,i=n*n+a*a;if(i<0.0001)return null;let s=1/0,_mnx=Math.min(e.x,t.x)-24,_mxx=Math.max(e.x,t.x)+24,_mnz=Math.min(e.z,t.z)-24,_mxz=Math.max(e.z,t.z)+24;for(let r of this.colliders){if(r.x<_mnx||r.x>_mxx||r.z<_mnz||r.z>_mxz)continue;if(r.active&&!r.active())continue;let o=(r._o??(r._o=(r.kind==="circle"?r.r:Math.hypot(r.hw,r.hd))+0.1)),',
  'segment-bbox-radius');
patch('let b=Math.cos(r.rot),g=Math.sin(r.rot),S=e.x-r.x,m=e.z-r.z',
  'let b=r._c??(r._c=Math.cos(r.rot)),g=r._s??(r._s=Math.sin(r.rot)),S=e.x-r.x,m=e.z-r.z',
  'segment-cossin-cache');

// 4) Kamera: Collider per Segment-Bounding-Box vorfiltern + cos/sin-Cache
patch('{let s=t,r=a.clone(),o=1,u=14;for(let l=2;l<=u;l++){',
  '{let s=t,r=a.clone(),o=1,u=14,_mnx=Math.min(s.x,r.x)-32,_mxx=Math.max(s.x,r.x)+32,_mnz=Math.min(s.z,r.z)-32,_mxz=Math.max(s.z,r.z)+32;for(let l=2;l<=u;l++){',
  'camera-bbox-vars');
patch('for(let m of this.colliders){if(m.active&&!m.active())continue;let E=h-m.x,v=b-m.z;',
  'for(let m of this.colliders){if(m.x<_mnx||m.x>_mxx||m.z<_mnz||m.z>_mxz)continue;if(m.active&&!m.active())continue;let E=h-m.x,v=b-m.z;',
  'camera-bbox-filter');
patch('let w=Math.cos(m.rot),M=Math.sin(m.rot),y=E*w-v*M,',
  'let w=m._c??(m._c=Math.cos(m.rot)),M=m._s??(m._s=Math.sin(m.rot)),y=E*w-v*M,',
  'camera-cossin-cache');

// 5) Effekte: softSprite-Textur cachen (vorher Canvas+GPU-Upload pro Burst),
//    Ring-Geometrie teilen, Geometrie/Material beim Entfernen disposen.
patch('map:this.softSprite(),transparent:!0,depthWrite:!1,opacity:0.95',
  'map:this._softTex??(this._softTex=this.softSprite()),transparent:!0,depthWrite:!1,opacity:0.95',
  'burst-softtex-cache');
patch('ring(e,t,n){let a=new L(new Tr(0.7,1,36),',
  'ring(e,t,n){let a=new L(this._ringGeo??(this._ringGeo=new Tr(0.7,1,36)),',
  'ring-geo-shared');
patch('if(a.needsUpdate=!0,n.points.material.opacity=0.95*(1-n.life/n.maxLife),n.life>=n.maxLife)this.scene.remove(n.points),this.bursts.splice(t,1)',
  'if(a.needsUpdate=!0,n.points.material.opacity=0.95*(1-n.life/n.maxLife),n.life>=n.maxLife)this.scene.remove(n.points),n.points.geometry.dispose(),n.points.material.dispose(),this.bursts.splice(t,1)',
  'burst-dispose');
patch('if(n.mesh.scale.set(i,i,1),n.mesh.material.opacity=0.85*(1-a),a>=1)this.scene.remove(n.mesh),this.rings.splice(t,1)',
  'if(n.mesh.scale.set(i,i,1),n.mesh.material.opacity=0.85*(1-a),a>=1)this.scene.remove(n.mesh),n.mesh.material.dispose(),this.rings.splice(t,1)',
  'ring-dispose');
patch('this.scene.remove(n.mesh),this.projectiles.splice(t,1)',
  'this.scene.remove(n.mesh),n.mesh.geometry?.dispose(),n.mesh.material?.dispose(),this.projectiles.splice(t,1)',
  'projectile-dispose');

// 6) Projektil-Treffer: Quadratdistanz statt clone()+distanceTo pro Gegner
patch('if(s.distanceTo(r.group.position.clone().add(new z(0,1.1,0)))<o){',
  'if((s.x-r.group.position.x)**2+(s.y-r.group.position.y-1.1)**2+(s.z-r.group.position.z)**2<o*o){',
  'projectile-hit-squared');

// 7) getMapData: Quest-Marker nf() einmal statt pro NPC (Minimap alle 200 ms)
patch('getMapData(){return{',
  'getMapData(){let _qm=hf(this.state);return{',
  'mapdata-nf-once-decl');
patch('let t=e.simulatedPlayer?void 0:hf(this.state).get(e.name);',
  'let t=e.simulatedPlayer?void 0:_qm.get(e.name);',
  'mapdata-nf-once-use');

// 8) Boss-Bar: Ein-Pass-Minimum statt filter+sort mit distanceTo im Comparator
patch('let n=this.enemies.filter((i)=>this.isBossLike(i)&&i.state==="chase"&&i.hp>0).sort((i,s)=>i.group.position.distanceTo(this.player.position)-s.group.position.distanceTo(this.player.position))[0];',
  'let n=null,_bd=1/0;for(let i of this.enemies)if(i.state==="chase"&&i.hp>0&&this.isBossLike(i)){let _dx=i.group.position.x-this.player.position.x,_dz=i.group.position.z-this.player.position.z,_d=_dx*_dx+_dz*_dz;if(_d<_bd)_bd=_d,n=i}',
  'bossbar-min-pass');

// 9) Interaktions-Label nur alle 6 Frames neu suchen (interact() sucht frisch)
patch('this.nearestInteractable()?.label??""',
  '(this.frame%6===0?this._il=this.nearestInteractable()?.label??"":this._il??"")',
  'interact-label-throttle');

// 10) Gegner-Status: for..in statt Object.entries-Allokation pro Gegner/Frame
patch('let i=!1,s=!1;for(let[h,p]of Object.entries(n.statuses)){',
  'let i=!1,s=!1,h,p;for(h in n.statuses){p=n.statuses[h];',
  'enemy-status-forin');
patch('if(p.nextTick=this.now+0.9,this.applyDamage(n,Math.max(1,Math.round(p.dps*0.9)),!1,!0),n.state==="dead")break}}if(n.state==="dead")continue;',
  'if(p.nextTick=this.now+0.9,this.applyDamage(n,Math.max(1,Math.round(p.dps*0.9)),!1,!0),n.state==="dead")break}}if(n.state==="dead")continue;',
  'enemy-status-brace-check');

// 11) Ferne Entitäten nicht jeden Frame voll simulieren (unsichtbar, Aggro max. 26 m)
patch('let r=a.distanceTo(t),o=n.worldBossId||n.type==="boss"||n.raidBoss?26:',
  'let r=a.distanceTo(t);if(n.state==="idle"&&r>110&&!n.duel&&!n.war&&!n.dungeonId&&!n.raidId)continue;let o=n.worldBossId||n.type==="boss"||n.raidBoss?26:',
  'enemy-far-gate');
patch('for(let n of this.npcs){let a=n.group.position,i=!1,s=n.simulatedPlayer?3.6:1.9;',
  'for(let n of this.npcs){let a=n.group.position;if(!n.guard?.target&&Math.abs(a.x-this.player.position.x)>110||!n.guard?.target&&Math.abs(a.z-this.player.position.z)>110)continue;let i=!1,s=n.simulatedPlayer?3.6:1.9;',
  'npc-far-gate');
patch('o=a.kind==="hase"?4.6:a.kind==="reh"?3.8:2.6;if(!n(i.x,i.z)){',
  'o=a.kind==="hase"?4.6:a.kind==="reh"?3.8:2.6;if(s>110)continue;if(!n(i.x,i.z)){',
  'wildlife-far-gate');

// 12) Wachen-Zielscan höchstens alle 0,3 s statt jeden Frame über alle Gegner
patch('if(!d.target&&this.now>=d.retreatUntil){let c=null,h=10;',
  'if(!d.target&&this.now>=d.retreatUntil&&this.now>=(d.scanAt??0)){d.scanAt=this.now+0.3;let c=null,h=10;',
  'guard-scan-throttle');

// 13) updateSky: Wolken-/Fackel-Werte nur bei Wetter-/Tag-Nacht-Wechsel setzen,
//     Jahreszeit nur minütlich (ml() erzeugt ein Date)
patch('for(let w of this.torchLights)w.intensity=s?3.5:22;',
  'if(this._td!==s){this._td=s;for(let w of this.torchLights)w.intensity=s?3.5:22}',
  'torch-intensity-on-change');
patch('w.traverse((M)=>{if(M instanceof L)M.material.opacity=this.weather==="Klar"?0.42:0.8,M.material.color.set(this.weather==="Klar"?16777215:9082782)})',
  'this._cw!==this.weather&&w.traverse((M)=>{if(M instanceof L)M.material.opacity=this.weather==="Klar"?0.42:0.8,M.material.color.set(this.weather==="Klar"?16777215:9082782)})',
  'cloud-material-on-change');
patch('{let w=this.sun.position.clone().sub(o).normalize();for(let M of this.waterMats)',
  '{this._cw=this.weather;let w=this.sun.position.clone().sub(o).normalize();for(let M of this.waterMats)',
  'cloud-weather-cache-set');
patch('if(!this.adminSeason)this.season=El();',
  'if(!this.adminSeason&&this.now>(this._seasonAt??0))this._seasonAt=this.now+60,this.season=El();',
  'season-minute-cache');

// 14) Flash-Traverse: Mesh-Liste cachen statt Baum-Scan pro Frame
patch('if(n.flash>0)n.flash-=e,n.group.traverse((h)=>{if(h instanceof L){let p=h.material;if(p.emissive)p.emissive.setHex(n.flash>0?8002066:0)}});',
  'if(n.flash>0){n.flash-=e;let _fm=n._flashMats;if(!_fm){_fm=n._flashMats=[];n.group.traverse((h)=>{if(h instanceof L&&h.material.emissive)_fm.push(h.material)})}for(let p of _fm)p.emissive.setHex(n.flash>0?8002066:0)}',
  'flash-mats-cache');

// ===== Runde 2: GPU (Dorf-FPS) =====
// 15) PointLight-Pool: ~100 echte Lichter -> 14 Pool-Lichter, Rest virtuelle
//     Quellen (emissive Meshes bleiben). Pool immer in Szene = keine
//     Shader-Neukompilierung. Naechste Quellen werden sanft eingeblendet.
const gpuMethods = `
_gpuCollect(){let src=this._lightSrc||(this._lightSrc=[]),found=[];this.scene.traverse((o)=>{if(o.isPointLight&&!o.userData._pool)found.push(o)});for(let o of found){let p=new z;o.getWorldPosition(p);let ex=null;for(let s of src)if(Math.abs(s.x-p.x)<0.6&&Math.abs(s.y-p.y)<0.6&&Math.abs(s.z-p.z)<0.6&&s.color===o.color.getHex()){ex=s;break}if(ex)ex.light=o,ex.torch=this.torchLights.includes(o);else src.push({x:p.x,y:p.y,z:p.z,color:o.color.getHex(),distance:o.distance||20,decay:o.decay,light:o,torch:this.torchLights.includes(o)});if(o.parent)o.parent.remove(o)}return found.length}
_gpuInit(){this._gpu=1;this._lightSrc=[];this._gpuCollect();this._pool=[];for(let i=0;i<14;i++){let l=new In(16777215,0,20,1.6);l.userData._pool=1;l.position.set(0,-200,0);this.scene.add(l);this._pool.push({l:l,src:null})}this._poolAt=0;this._rescanAt=this.now+1;this._cullAt=0;this._gpuFrame=0;
let ex=new Set([this.player,this.sun,this.hemi,this.sun.target,this.skyDome,this.stars,this.water,this.extraVeg,this.lightShafts,this.leafFall,this.pollen,this.rain]);for(let c of this.clouds||[])ex.add(c);for(let c of this.animated||[])ex.add(c);for(let l of[this.npcs,this.enemies,this.wildlife,this.nodes])for(let e of l||[])if(e.group)ex.add(e.group);
this._cull=[];for(let o of this.scene.children){if(ex.has(o)||o.isLight||o===this.camera||o.name||!o.visible)continue;let r=0;if(o.isMesh&&o.geometry){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();let b=o.geometry.boundingSphere;if(b)r=b.radius*Math.max(o.scale.x,o.scale.y,o.scale.z)}else if(o.children)for(let c of o.children){if(c.isMesh&&c.geometry){if(!c.geometry.boundingSphere)c.geometry.computeBoundingSphere();let b=c.geometry.boundingSphere;if(b)r=Math.max(r,Math.hypot(c.position.x,c.position.z)+b.radius)}}if(r>0&&r<160)this._cull.push({o:o,x:o.position.x,z:o.position.z,r:r,culled:!1})}
this.scene.traverse((o)=>{if(o.isMesh&&o.castShadow&&o.geometry){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();let b=o.geometry.boundingSphere;if(b&&b.radius*Math.max(o.scale.x,o.scale.y,o.scale.z)<0.3)o.castShadow=!1}})}
_gpuTick(dt){if(!this._gpu)this._gpuInit();this._gpuFrame++;
if(this.renderer.shadowMap.enabled&&this._gpuFrame%(this.fps<22?3:2)===0)this.renderer.shadowMap.needsUpdate=!0;
let px=this.player.position.x,pz=this.player.position.z;
if(this.now>=this._rescanAt){this._rescanAt=this.now+1;this._gpuCollect()}
if(this.now>=this._poolAt){this._poolAt=this.now+0.12;let cand=[];for(let s of this._lightSrc){let dx=s.x-px,dz=s.z-pz,d=dx*dx+dz*dz;if(d<4900)cand.push([d,s])}cand.sort((a,b)=>a[0]-b[0]);let want=new Set(cand.slice(0,14).map((c)=>c[1]));for(let slot of this._pool)if(slot.src&&!want.has(slot.src))slot.src=null;for(let s of want){let taken=!1;for(let slot of this._pool)if(slot.src===s){taken=!0;break}if(!taken)for(let slot of this._pool)if(!slot.src){slot.src=s;slot.l.position.set(s.x,s.y,s.z);slot.l.color.setHex(s.color);slot.l.distance=s.distance;slot.l.decay=s.decay;break}}}
let k=Math.min(1,dt*9);for(let slot of this._pool){let t=0;if(slot.src){t=slot.src.light.intensity;if(slot.src.torch)t*=0.92+0.05*Math.sin(this.now*13+slot.src.x*3.1)+0.03*Math.sin(this.now*29+slot.src.z*5.7)}slot.l.intensity+=(t-slot.l.intensity)*k;if(!slot.src&&slot.l.intensity<0.02)slot.l.intensity=0}
if(this.now>=this._cullAt){this._cullAt=this.now+0.3;let thr=Math.min(this.viewFar||300,300);for(let c of this._cull){let dx=c.x-px,dz=c.z-pz,far=Math.sqrt(dx*dx+dz*dz)-c.r>thr;if(far&&c.o.visible)c.o.visible=!1,c.culled=!0;else if(!far&&c.culled)c.o.visible=!0,c.culled=!1}}}
`;
patch('start(){this.clockT.start();', gpuMethods + 'start(){this.clockT.start();', 'gpu-methods');
patch('this.update(n),this.renderer.render(this.scene,this.camera)',
  'this.update(n),this._gpuTick(n),this.renderer.render(this.scene,this.camera)', 'gpu-tick-call');

// 16) Schatten: Map deckeln (4096->2048, 2048->1536), Kamera enger,
//     autoUpdate aus (needsUpdate getaktet in _gpuTick)
patch('let a=t==="ultra"?4096:t==="hoch"?2048:1024;',
  'let a=t==="ultra"?2048:t==="hoch"?1536:1024;', 'shadow-map-cap');
patch('let i=t==="ultra"?110:t==="hoch"?82:t==="mittel"?58:44;',
  'let i=t==="ultra"?72:t==="hoch"?60:t==="mittel"?48:40;', 'shadow-camera-tight');
patch('this.renderer.shadowMap.enabled=n,',
  'this.renderer.shadowMap.enabled=n,this.renderer.shadowMap.autoUpdate=!1,this.renderer.shadowMap.needsUpdate=!0,',
  'shadow-autoupdate-off');

// 17) Kamera-Far an Nebel/Sichtweite koppeln statt viewFar+420
js = js.split('this.viewFar+420').join('this.viewFar+70');
console.log('patched camera-far');

// 18) pixelRatio-Basis deckeln (ultra 2->1.5, hoch 1.5->1.25) und
//     dynamische Aufloesung staerker: Boden 0.45 statt 0.65, schnellere Schritte
patch('t==="hoch"?Math.min(Math.max(s*1.25,1.35),2):Math.min(Math.max(s*1.5,1.6),2.5)',
  't==="hoch"?Math.min(s,1.25):Math.min(s,1.5)', 'pixelratio-cap');
patch('if(this.fps<45&&this.autoPixelScale>0.88)this.autoPixelScale=Math.max(0.88,this.autoPixelScale-0.06),this.autoQualityCooldown=this.now+4,this.applySettings();else if(this.fps>58&&this.autoPixelScale<1)this.autoPixelScale=Math.min(1,this.autoPixelScale+0.08),this.autoQualityCooldown=this.now+6,this.applySettings()',
  'if(this.fps<25&&this.autoPixelScale>0.45)this.autoPixelScale=Math.max(0.45,this.autoPixelScale-0.18),this.autoQualityCooldown=this.now+2,this.applySettings();else if(this.fps<45&&this.autoPixelScale>0.45)this.autoPixelScale=Math.max(0.45,this.autoPixelScale-0.1),this.autoQualityCooldown=this.now+3,this.applySettings();else if(this.fps>58&&this.autoPixelScale<1)this.autoPixelScale=Math.min(1,this.autoPixelScale+0.06),this.autoQualityCooldown=this.now+8,this.applySettings()',
  'autoquality-stronger');

// ===== Runde 3: Himmel-Bogen-Fix (Far-Plane vs. SkyDome) =====
// Bug (Ronny, Screenshot Hoch): heller Bogen + dunkelblaue Seiten. Runde 2
// setzte camera.far=viewFar+70 (Hoch 490, Ultra 630, niedrig 290), aber
// SkyDome-Radius ist 820, Sonne/Mond standen 720 entfernt, Sterne 780 ->
// Far-Plane schnitt den Dome ab. Fix: Himmel-Objekte an camera.far koppeln
// (Winkelgroesse bleibt gleich), statt far wieder gross zu machen.
// 19) applySettings: Dome/Sterne direkt nach far-Setzung skalieren
patch('this.camera.far!==this.viewFar+70)this.camera.far=this.viewFar+70,this.camera.updateProjectionMatrix()',
  'this.camera.far!==this.viewFar+70)this.camera.far=this.viewFar+70,this.camera.updateProjectionMatrix();if(this.skyDome)this.skyDome.scale.setScalar(this.camera.far*0.92/820);if(this.stars)this.stars.scale.setScalar(this.camera.far*0.9/780);',
  'sky-scale-applySettings');
// 20) updateSky: Dome folgt Spieler schon (position), Skalierung dort auch
//     setzen (falls buildSky erst nach applySettings lief) + Sterne
patch('this.skyDome.position.set(o.x,0,o.z);',
  'this.skyDome.position.set(o.x,0,o.z),this.skyDome.scale.setScalar(this.camera.far*0.92/820);',
  'sky-scale-updateSky');
patch('this.stars.material.opacity=s?0:0.9,this.stars.position.set(o.x,0,o.z);',
  'this.stars.material.opacity=s?0:0.9,this.stars.position.set(o.x,0,o.z),this.stars.scale.setScalar(this.camera.far*0.9/780);',
  'stars-scale-updateSky');
// 21) Sonne/Mond: Distanz min(720, far*0.78), Sprite-Skala proportional
//     (210 bzw. 120 bei 720), damit sie gleich gross wirken und inkl.
//     Sprite-Ecken + Kamera-Offset innerhalb der Far-Plane bleiben
patch('this.sunSprite.position.copy(o).add(w.multiplyScalar(720)),this.sunSprite.material.opacity=',
  'let _sd=Math.min(720,this.camera.far*0.78);this.sunSprite.position.copy(o).add(w.multiplyScalar(_sd)),this.sunSprite.scale.set(210*_sd/720,210*_sd/720,1),this.sunSprite.material.opacity=',
  'sun-distance-far');
patch('this.moonSprite.position.copy(o).add(M.multiplyScalar(720)),this.moonSprite.material.opacity=',
  'let _md=Math.min(720,this.camera.far*0.78);this.moonSprite.position.copy(o).add(M.multiplyScalar(_md)),this.moonSprite.scale.set(120*_md/720,120*_md/720,1),this.moonSprite.material.opacity=',
  'moon-distance-far');
// Frustum-Culling (Ronnys Wunsch "nur rendern, wohin man schaut"): bereits
// aktiv, kein Patch noetig. Three.js-Default frustumCulled=true pro
// Mesh/Line/Points/Sprite; im Spielcode wird nirgends frustumCulled=false
// gesetzt (nur Three-Lib-Default/Serialisierung). Gruppen (Doerfer) heben
// das nicht aus: Renderer traversiert Kinder und cullt jedes Mesh einzeln
// per BoundingSphere. Explizites Setzen waere ein No-Op mit Risiko bei
// InstancedMesh/Points, daher bewusst kein Eingriff.

fs.mkdirSync(work + 'publish', { recursive: true });
fs.writeFileSync(work + 'publish/bundle-perf.js', js);
console.log('bundle bytes', before, '->', js.length);

// index.html zusammenbauen: Repo-index, Bundle ersetzen, Cloud-Overlay ersetzen
const repoIndex = fs.readFileSync(work + 'publish/index-voice.html', 'utf8');
const m = repoIndex.match(/<script async src="data:application\/javascript;base64,([^"]+)"><\/script>/);
if (!m) throw new Error('bundle script not found in repo index');
const b64 = Buffer.from(js, 'utf8').toString('base64');
let html = repoIndex.replace(m[0], '<script async src="data:application/javascript;base64,' + b64 + '"></script>');

// Cloud-Overlay durch aktuelle Quelle ersetzen (gedrosselter Sync, s. cloud-overlay.js)
const overlay = fs.readFileSync(work + 'cloud-overlay.js', 'utf8');
const startMarker = '/* Auralis Cloud-Spielstände';
const si = html.indexOf(startMarker);
if (si >= 0) {
  const ei = html.indexOf('</script>', si);
  if (ei < 0) throw new Error('cloud overlay end not found');
  html = html.slice(0, si) + overlay.trim() + '\n' + html.slice(ei);
} else {
  html = html.replace('</body>', '<script>\n' + overlay.trim() + '\n</script>\n</body>');
}

fs.writeFileSync(work + 'publish/index.html', html);
console.log('publish/index.html bytes', Buffer.byteLength(html));
console.log('voice marker', html.includes('__auralisVoice'), 'cloud marker', html.includes('__auralisCloud'));
