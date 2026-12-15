// Editor v1.5 – modulares Docking-Layout (Ronny, 2026-12-15).
//
// Vorher: linke Werkzeugliste eine lange Scroll-Wurst, rechte Liste fest
// 252 px, obere Leiste lief über die Panels. Jetzt sind alle Bereiche
// eigene Module, die Ronny selbst einrichten kann:
//   - Panels per Kopfzeile ziehen: an den linken/rechten Rand = andocken,
//     in der Mitte loslassen = frei schwebend
//   - Breite/Höhe über Zieh-Kanten unten/rechts/Ecke ändern
//   - Ein-/ausklappen, ausblenden, wieder einblenden (Module-Menü oben)
//   - Layout wird in localStorage gespeichert, Reset + Presets oben
//   - Keine Überlappung im Dock: linke/rechte Spalte sind eigene
//     Flex-Spalten zwischen Kopf- und Statusleiste
//
// Die Panel-Inhalte selbst bleiben in App.tsx (alle Funktionen erhalten);
// dieses Modul liefert nur Layout-Logik + Panel-Hülle. Reine Funktionen
// (normalize/preset/dockFromDrop) sind per scripts/test-editor-layout.ts
// getestet.

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

export type EditorPanelId = "werkzeuge" | "bauen" | "bearbeiten" | "objekte";
export type EditorDockSide = "left" | "right" | "float";
export type EditorLayoutPreset = "standard" | "mapping" | "kollision" | "bauen";

export interface EditorPanelLayout {
  dock: EditorDockSide;
  /** Frei schwebend: Position in px (nur bei dock="float" relevant). */
  x: number;
  y: number;
  /** Breite in px. */
  w: number;
  /** Höhe in px, 0 = automatisch (Inhalt). */
  h: number;
  collapsed: boolean;
  hidden: boolean;
  z: number;
}

export type EditorLayout = Record<EditorPanelId, EditorPanelLayout>;

export const EDITOR_PANEL_IDS: EditorPanelId[] = ["werkzeuge", "bauen", "bearbeiten", "objekte"];
export const EDITOR_LAYOUT_KEY = "auralis-editor-layout-v15";

const panel = (dock: EditorDockSide, w: number, extra: Partial<EditorPanelLayout> = {}): EditorPanelLayout => ({
  dock, x: 320, y: 90, w, h: 0, collapsed: false, hidden: false, z: 72, ...extra,
});

export const EDITOR_LAYOUT_PRESETS: Record<EditorLayoutPreset, EditorLayout> = {
  standard: {
    werkzeuge: panel("left", 248),
    bauen: panel("left", 248),
    bearbeiten: panel("left", 268, { collapsed: true }),
    objekte: panel("right", 276),
  },
  mapping: {
    werkzeuge: panel("left", 232),
    bauen: panel("left", 280),
    bearbeiten: panel("right", 260, { collapsed: true }),
    objekte: panel("right", 300),
  },
  kollision: {
    werkzeuge: panel("left", 232),
    bauen: panel("left", 248, { collapsed: true }),
    bearbeiten: panel("right", 320),
    objekte: panel("right", 320),
  },
  bauen: {
    werkzeuge: panel("left", 232, { collapsed: true }),
    bauen: panel("left", 320),
    bearbeiten: panel("right", 260, { collapsed: true }),
    objekte: panel("right", 252, { collapsed: true }),
  },
};

export const EDITOR_PRESET_LABELS: Record<EditorLayoutPreset, string> = {
  standard: "🧩 Standard",
  mapping: "🗺️ Mapping",
  kollision: "🧱 Kollision",
  bauen: "📐 Bauen",
};

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Gespeichertes Layout säubern: unbekannte/kaputte Werte fallen auf Standard zurück. */
export function normalizeEditorLayout(raw: unknown): EditorLayout {
  const base = structuredClone(EDITOR_LAYOUT_PRESETS.standard);
  if (!raw || typeof raw !== "object") return base;
  const src = raw as Record<string, unknown>;
  for (const id of EDITOR_PANEL_IDS) {
    const p = src[id];
    if (!p || typeof p !== "object") continue;
    const q = p as Record<string, unknown>;
    if (q.dock === "left" || q.dock === "right" || q.dock === "float") base[id].dock = q.dock;
    if (typeof q.x === "number" && Number.isFinite(q.x)) base[id].x = clamp(q.x, 0, 4000);
    if (typeof q.y === "number" && Number.isFinite(q.y)) base[id].y = clamp(q.y, 0, 3000);
    if (typeof q.w === "number" && Number.isFinite(q.w)) base[id].w = clamp(q.w, 180, 640);
    if (typeof q.h === "number" && Number.isFinite(q.h)) base[id].h = q.h <= 0 ? 0 : clamp(q.h, 90, 1400);
    if (typeof q.collapsed === "boolean") base[id].collapsed = q.collapsed;
    if (typeof q.hidden === "boolean") base[id].hidden = q.hidden;
    if (typeof q.z === "number" && Number.isFinite(q.z)) base[id].z = clamp(q.z, 71, 89);
  }
  return base;
}

/** Loslass-Position → Dock-Seite: Randzonen docken an, Mitte schwebt frei. */
export function dockFromDropX(clientX: number, viewportWidth: number): EditorDockSide {
  if (viewportWidth <= 0) return "float";
  if (clientX < viewportWidth * 0.16) return "left";
  if (clientX > viewportWidth * 0.84) return "right";
  return "float";
}

export function loadEditorLayout(): EditorLayout {
  try {
    const raw = localStorage.getItem(EDITOR_LAYOUT_KEY);
    return raw ? normalizeEditorLayout(JSON.parse(raw)) : structuredClone(EDITOR_LAYOUT_PRESETS.standard);
  } catch {
    return structuredClone(EDITOR_LAYOUT_PRESETS.standard);
  }
}

export function useEditorLayout() {
  const [layout, setLayout] = useState<EditorLayout>(loadEditorLayout);
  const [preset, setPreset] = useState<EditorLayoutPreset | "eigen">("eigen");

  const update = useCallback((id: EditorPanelId, patch: Partial<EditorPanelLayout>) => {
    setPreset("eigen");
    setLayout((alt) => {
      const neu = { ...alt, [id]: { ...alt[id], ...patch } };
      try { localStorage.setItem(EDITOR_LAYOUT_KEY, JSON.stringify(neu)); } catch { /* voll/privat */ }
      return neu;
    });
  }, []);

  const applyPreset = useCallback((name: EditorLayoutPreset) => {
    const neu = structuredClone(EDITOR_LAYOUT_PRESETS[name]);
    setPreset(name);
    setLayout(neu);
    try { localStorage.setItem(EDITOR_LAYOUT_KEY, JSON.stringify(neu)); } catch { /* egal */ }
  }, []);

  const resetLayout = useCallback(() => applyPreset("standard"), [applyPreset]);

  return { layout, preset, update, applyPreset, resetLayout };
}

/**
 * Panel-Hülle mit Kopfzeile (Ziehen, Klappen, Dock-Knöpfe, Ausblenden)
 * und Resize-Kanten. Gedockte Panels werden per Portal in die linke/
 * rechte Spalte gehängt, schwebende in die freie Ebene – so bleibt der
 * Inhalt in App.tsx an einer Stelle und wird nie doppelt gerendert.
 */
export function EditorDockPanel(props: {
  id: EditorPanelId;
  title: string;
  icon: string;
  layout: EditorPanelLayout;
  onChange: (patch: Partial<EditorPanelLayout>) => void;
  children: ReactNode;
}) {
  const { id, title, icon, layout: p, onChange, children } = props;
  const [ziel, setZiel] = useState<HTMLElement | null>(null);
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number; bewegt: boolean } | null>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const containerId = p.dock === "left" ? "editor-dock-left" : p.dock === "right" ? "editor-dock-right" : "editor-dock-float";
    setZiel(document.getElementById(containerId));
  }, [p.dock]);

  if (p.hidden || !ziel) return null;

  const startDrag = (e: ReactPointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.preventDefault();
    const rect = (e.currentTarget as HTMLElement).closest("[data-editor-panel]")?.getBoundingClientRect();
    dragRef.current = {
      startX: e.clientX, startY: e.clientY,
      origX: rect?.left ?? p.x, origY: rect?.top ?? p.y, bewegt: false,
    };
    const move = (ev: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const dx = ev.clientX - d.startX;
      const dy = ev.clientY - d.startY;
      if (Math.abs(dx) + Math.abs(dy) > 4) d.bewegt = true;
      if (d.bewegt) setDragPos({ x: clamp(d.origX + dx, 0, window.innerWidth - 120), y: clamp(d.origY + dy, 0, window.innerHeight - 60) });
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      const d = dragRef.current;
      dragRef.current = null;
      setDragPos(null);
      if (!d?.bewegt) return;
      const dock = dockFromDropX(ev.clientX, window.innerWidth);
      onChange({
        dock,
        x: clamp(d.origX + ev.clientX - d.startX, 0, window.innerWidth - 160),
        y: clamp(d.origY + ev.clientY - d.startY, 56, window.innerHeight - 80),
        z: 80,
      });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const startResize = (richtung: "w" | "h" | "wh") => (e: ReactPointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const startW = p.w;
    const panelEl = (e.currentTarget as HTMLElement).closest("[data-editor-panel]") as HTMLElement | null;
    const startH = p.h > 0 ? p.h : (panelEl?.getBoundingClientRect().height ?? 300);
    const move = (ev: PointerEvent) => {
      const patch: Partial<EditorPanelLayout> = {};
      if (richtung.includes("w")) patch.w = clamp(startW + (p.dock === "right" ? startX - ev.clientX : ev.clientX - startX), 180, 640);
      if (richtung.includes("h")) patch.h = clamp(startH + ev.clientY - startY, 90, window.innerHeight - 130);
      onChange(patch);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const schwebend = p.dock === "float" || dragPos !== null;
  const reihenfolge = { werkzeuge: 1, bauen: 2, bearbeiten: 3, objekte: 4 }[id];
  const style: React.CSSProperties = schwebend
    ? {
        position: "absolute",
        left: dragPos?.x ?? p.x,
        top: dragPos?.y ?? p.y,
        width: p.w,
        height: p.collapsed ? undefined : p.h > 0 ? p.h : undefined,
        maxHeight: "calc(100dvh - 120px)",
        zIndex: dragPos ? 88 : p.z,
      }
    : {
        order: reihenfolge,
        width: p.w,
        height: p.collapsed ? undefined : p.h > 0 ? p.h : undefined,
        maxHeight: "100%",
      };

  const knopf = "flex h-6 w-5 shrink-0 items-center justify-center text-[11px] font-black text-[#9db3a8] transition-colors hover:bg-[#c9a24b]/20 hover:text-[#ffe082]";

  return createPortal(
    <section
      data-editor-panel={id}
      aria-label={title}
      onPointerDown={() => { if (p.dock === "float" && p.z < 85) onChange({ z: 85 }); }}
      className={`pointer-events-auto relative flex min-h-0 shrink-0 flex-col overflow-hidden border bg-[#10161acc] text-[#d8ddd2] shadow-[0_12px_40px_rgba(0,0,0,0.6)] backdrop-blur-md ${
        dragPos ? "border-[#e6c87a]" : "border-[#8a743f]/70"
      }`}
      style={{ ...style, clipPath: "polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)" }}
    >
      <header
        onPointerDown={startDrag}
        title="Ziehen: an linken/rechten Rand = andocken, Mitte = frei schwebend"
        className="flex min-h-10 shrink-0 cursor-grab touch-none select-none items-center gap-1.5 border-b border-[#8a743f]/50 bg-gradient-to-b from-[#1c2426]/95 to-[#12181a]/95 px-2.5 py-1 active:cursor-grabbing"
      >
        <span aria-hidden="true" className="flex h-6 w-6 rotate-45 items-center justify-center border border-[#c9a24b]/70 bg-black/40">
          <span className="-rotate-45 text-[11px]">{icon}</span>
        </span>
        <span className="min-w-0 flex-1 truncate pl-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#e8dcc0]">{title}</span>
        <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-[#c9a24b]" />
        
        <button type="button" className={knopf} title="Links andocken" onClick={() => onChange({ dock: "left" })}>◀</button>
        <button type="button" className={knopf} title="Frei schwebend" onClick={() => onChange({ dock: "float", x: Math.max(80, window.innerWidth / 2 - p.w / 2), y: 90, z: 85 })}>⧉</button>
        <button type="button" className={knopf} title="Rechts andocken" onClick={() => onChange({ dock: "right" })}>▶</button>
        <button
          type="button" className={knopf}
          title={p.collapsed ? "Ausklappen" : "Einklappen"}
          onClick={() => onChange({ collapsed: !p.collapsed })}
        >{p.collapsed ? "▸" : "▾"}</button>
        <button type="button" className={knopf} title="Ausblenden (oben über „Module“ wieder einblenden)" onClick={() => onChange({ hidden: true })}>✕</button>
      </header>
      {!p.collapsed && (
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto overscroll-contain p-3">
          {children}
        </div>
      )}
      {!p.collapsed && (
        <>
          <div
            role="separator" aria-label={`${title} Breite ziehen`} title="Breite ziehen"
            onPointerDown={startResize("w")}
            className={`absolute top-0 h-full w-2 cursor-ew-resize touch-none ${p.dock === "right" && !schwebend ? "left-0" : "right-0"}`}
          />
          <div
            role="separator" aria-label={`${title} Höhe ziehen`} title="Höhe ziehen"
            onPointerDown={startResize("h")}
            className="absolute bottom-0 left-0 h-2 w-full cursor-ns-resize touch-none"
          />
          <div
            role="separator" aria-label={`${title} Größe ziehen`} title="Größe ziehen"
            onPointerDown={startResize("wh")}
            className={`absolute bottom-0 h-4 w-4 cursor-nwse-resize touch-none ${p.dock === "right" && !schwebend ? "left-0" : "right-0"}`}
          />
        </>
      )}
    </section>,
    ziel,
  );
}
