// ── Stufe 21: Maklerhaus am Marktplatz von Grauwacht ────────────────────────
// Freie Häuser & Grundstücke ansehen (Preis, Größe, Lage auf der Karte),
// Besichtigung per Hinzoomen oder Hinlaufen (goldener Lichtstrahl +
// Karten-Marker), Kauf oder Abbruch – danach geht es sauber zurück zum
// Maklerhaus (Rückkehrpunkt = Startpunkt der Besichtigung, siehe App.tsx).
// Grundstücks-Besitz bleibt serverseitig einmalig (claimCraftPlot), Häuser
// laufen über den Spielstand wie bisher in „Haus & Wohnen“.

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api";
import type { Engine } from "./engine";
import {
  CRAFT_HOUSE_PROFESSIONS,
  CRAFT_PLOTS,
  HOUSES,
  type GameState,
} from "./state";

export interface Viewing {
  kind: "haus" | "grundstueck";
  id: string;
  name: string;
  price: number;
  /** Punkt vor der Tür / am Tor (Besichtigungs-Standort). */
  x: number;
  z: number;
  /** Rückkehrpunkt: dort, wo die Besichtigung angenommen wurde. */
  returnX: number;
  returnZ: number;
  /** Beruf für ein Grundstück (beim Kauf nötig). */
  profession: string;
  /** true = hingezoomt, false = hinlaufen (Marker + Entfernung). */
  teleported: boolean;
}

export interface MaklerProps {
  s: GameState;
  engine: Engine;
  addToast: (msg: string, color?: string) => void;
  close: () => void;
  /** Server-Sitzung (leer = Download-Version ohne Server). */
  token: string;
  onStartViewing: (v: Omit<Viewing, "returnX" | "returnZ">) => void;
}

interface Listing {
  kind: "haus" | "grundstueck";
  id: string;
  name: string;
  city: string;
  price: number;
  desc: string;
  sizeInfo: string;
  x: number;
  z: number;
  frontX: number;
  frontZ: number;
  status: "frei" | "eigen" | "vergeben";
  statusText: string;
}

export function MaklerPanel(props: MaklerProps) {
  const { s, engine, addToast, close, token, onStartViewing } = props;
  const [filter, setFilter] = useState<"alle" | "haus" | "grundstueck">("alle");
  const [selectedId, setSelectedId] = useState<string>("");
  const [profession, setProfession] = useState<string>("schmieden");

  const plotsQuery = useQuery({
    queryKey: ["craft-plots", token],
    enabled: !!token,
    refetchInterval: 30000,
    queryFn: async () => api.listCraftPlots({ sessionToken: token }),
  });
  const serverPlots = plotsQuery.data?.ok ? plotsQuery.data.plots : [];

  const player = engine.getMapData();
  const listings = useMemo<Listing[]>(() => {
    const houses: Listing[] = HOUSES.map((h) => {
      const owned = s.ownedHouses.includes(h.id);
      return {
        kind: "haus",
        id: h.id,
        name: h.name,
        city: h.city,
        price: h.price,
        desc: h.desc,
        sizeInfo: `Komfort ${h.comfort} · ${h.furnitureSlots} Möbelplätze · ${h.trophySlots} Trophäen · Lagertruhe ${h.chestCapacity} · 🌱 ${h.gardenSlots} Gartenbeete · Steuern ${h.taxPerWeek} Gold/Woche`,
        x: h.x,
        z: h.z,
        frontX: h.x,
        frontZ: h.z,
        status: owned ? "eigen" : "frei",
        statusText: owned ? "✅ Gehört dir" : "Frei",
      };
    });
    const plots: Listing[] = CRAFT_PLOTS.map((p) => {
      const owner = serverPlots.find((sp: any) => sp.plotId === p.id);
      const mine = s.craftHouse?.plotId === p.id;
      const taken = !!owner && !mine;
      return {
        kind: "grundstueck",
        id: p.id,
        name: p.name,
        city: p.city,
        price: p.price,
        desc: p.desc,
        sizeInfo: `Berufshaus-Grundstück (15 × 15 m, 4 Ausbaustufen) · Unterhalt ${p.taxPerWeek} Gold/Woche`,
        x: p.x,
        z: p.z,
        frontX: p.x,
        frontZ: p.z - 9.5,
        status: mine ? "eigen" : taken ? "vergeben" : "frei",
        statusText: mine
          ? "✅ Dein Berufshaus"
          : taken
            ? `Vergeben an ${owner?.ownerChar}`
            : s.craftHouse
              ? "Frei (du hast schon ein Berufshaus)"
              : "Frei",
      };
    });
    return [...houses, ...plots].sort((a, b) => a.price - b.price);
    // serverPlots kommt aus der Query; s wird bei jedem Render frisch gelesen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plotsQuery.data, s.ownedHouses.length, s.craftHouse?.plotId]);

  const visible = listings.filter((l) => filter === "alle" || l.kind === filter);
  const selected = listings.find((l) => `${l.kind}:${l.id}` === selectedId) ?? null;

  const startViewing = (l: Listing, teleported: boolean) => {
    if (l.status !== "frei") {
      addToast(
        l.status === "eigen"
          ? `${l.name} gehört schon dir.`
          : `${l.name} ist schon vergeben (${l.statusText}).`,
        "#ffb74d",
      );
      return;
    }
    if (l.kind === "grundstueck" && s.craftHouse) {
      addToast(
        "Du hast schon ein Berufshaus-Grundstück. Verkaufe es erst in „Haus & Wohnen“, dann kannst du ein neues kaufen.",
        "#ffb74d",
      );
      return;
    }
    onStartViewing({
      kind: l.kind,
      id: l.id,
      name: l.name,
      price: l.price,
      x: l.frontX,
      z: l.frontZ,
      profession,
      teleported,
    });
    close();
  };

  // Kleine Übersichtskarte: alle Angebote + Spieler + Maklerhaus.
  const mapBounds = { minX: -330 * 1.7, maxX: 330 * 1.7, minZ: -300 * 1.7, maxZ: 300 * 1.7 }; // Stufe 30: Welt 1,7x
  const toPct = (x: number, z: number) => ({
    left: `${(((x - mapBounds.minX) / (mapBounds.maxX - mapBounds.minX)) * 100).toFixed(1)}%`,
    top: `${(((z - mapBounds.minZ) / (mapBounds.maxZ - mapBounds.minZ)) * 100).toFixed(1)}%`,
  });

  return (
    <div>
      <div className="text-sm leading-relaxed text-[#cfe0d4]">
        🏠 <b className="text-[#ffe082]">Maklerhaus am Marktplatz von Grauwacht</b> – Maklerin Freya
        zeigt dir alle freien Häuser und Grundstücke mit Preis, Größe und Lage. Tippe ein Angebot an,
        sieh es auf der Karte, und starte die <b>Besichtigung</b>: hinzoomen oder dem goldenen
        Lichtstrahl nachlaufen. Nach Kauf oder Abbruch landest du sauber wieder hier beim Makler.
      </div>
      <div className="mt-2 text-sm font-bold text-[#ffe082]">Dein Gold: {s.gold}</div>

      {/* Übersichtskarte mit allen Angeboten */}
      <div
        className="relative mt-3 h-44 overflow-hidden rounded-lg border border-[#3a4a42] bg-[#1d3a2c]"
        role="img"
        aria-label="Übersichtskarte: Punkte sind Häuser und Grundstücke, der goldene Punkt bist du, das Haus-Symbol ist das Maklerhaus in Grauwacht."
      >
        <span className="absolute left-2 top-1.5 text-[11px] font-bold text-[#9db3a8]">
          🗺️ Lage aller Angebote (antippen = auswählen)
        </span>
        {listings.map((l) => {
          const key = `${l.kind}:${l.id}`;
          const isSel = key === selectedId;
          return (
            <button
              key={key}
              type="button"
              aria-label={`${l.name} in ${l.city}, ${l.price} Gold, ${l.statusText} – auf der Karte auswählen`}
              aria-pressed={isSel}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[11px]"
              style={{
                ...toPct(l.x, l.z),
                width: isSel ? 24 : 17,
                height: isSel ? 24 : 17,
                background: isSel
                  ? "#ffd54f"
                  : l.status === "frei"
                    ? l.kind === "haus"
                      ? "rgba(102,187,106,0.9)"
                      : "rgba(79,195,247,0.9)"
                    : "rgba(120,120,120,0.75)",
                border: isSel ? "2px solid #fff3e0" : "1px solid rgba(0,0,0,0.6)",
                zIndex: isSel ? 3 : 1,
              }}
              onClick={() => setSelectedId(key)}
            >
              {l.kind === "haus" ? "🏠" : "🏭"}
            </button>
          );
        })}
        <span
          className="absolute -translate-x-1/2 -translate-y-1/2 text-sm"
          style={{ ...toPct(-11 * 1.7, 90 * 1.7), zIndex: 2 }}
          title="Maklerhaus, Marktplatz Grauwacht"
        >
          🔑
        </span>
        <span
          className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#ffd54f]"
          style={{ ...toPct(player.x, player.z), zIndex: 4 }}
          title="Du bist hier"
        />
        <span className="absolute bottom-1.5 left-2 text-[10px] text-[#9db3a8]">
          🏠 Haus · 🏭 Grundstück · 🔑 Maklerhaus · goldener Punkt = du
        </span>
      </div>

      {/* Filter */}
      <div className="mt-3 flex gap-1.5" role="group" aria-label="Angebote filtern">
        {([
          ["alle", "Alle Angebote"],
          ["haus", "🏠 Häuser"],
          ["grundstueck", "🏭 Grundstücke"],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            className={`${filter === id ? "btn-gold" : "btn-dark"} min-h-10 flex-1 rounded-md text-sm font-bold`}
            onClick={() => setFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Beruf für Grundstückskauf */}
      <label className="mt-3 block text-xs font-bold text-[#9db3a8]">
        Beruf für dein Berufshaus (nur bei Grundstücken nötig)
        <select
          aria-label="Beruf für das Berufshaus wählen"
          className="btn-dark mt-1 min-h-11 w-full rounded-md px-2 text-sm"
          value={profession}
          onChange={(e) => setProfession(e.target.value)}
        >
          {CRAFT_HOUSE_PROFESSIONS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.icon} {p.label} – {p.station}
            </option>
          ))}
        </select>
      </label>

      {/* Ausgewähltes Angebot groß */}
      {selected && (
        <div className="mt-3 rounded-lg border border-[#c9a24b] bg-black/40 px-3 py-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="game-font font-bold text-[#ffe082]">
              {selected.kind === "haus" ? "🏠" : "🏭"} {selected.name}
            </span>
            <span className="shrink-0 text-sm font-bold text-[#ffe082]">{selected.price} Gold</span>
          </div>
          <div className="mt-0.5 text-xs text-[#9db3a8]">
            📍 {selected.city} · {selected.statusText} ·{" "}
            {Math.round(Math.hypot(selected.frontX - player.x, selected.frontZ - player.z))} m von dir
          </div>
          <div className="mt-1 text-xs leading-relaxed text-[#cfe0d4]">{selected.desc}</div>
          <div className="mt-1 text-[11px] text-[#9db3a8]">{selected.sizeInfo}</div>
          {selected.status === "frei" ? (
            <div className="mt-2.5 flex flex-col gap-1.5">
              <button
                type="button"
                aria-label={`Besichtigung von ${selected.name}: direkt hinzoomen`}
                className="btn-gold min-h-11 rounded-md text-sm font-bold"
                onClick={() => startViewing(selected, true)}
              >
                🔍 Besichtigung – direkt hinzoomen
              </button>
              <button
                type="button"
                aria-label={`Besichtigung von ${selected.name}: selbst hinlaufen, Ziel wird markiert`}
                className="btn-dark min-h-11 rounded-md text-sm font-bold"
                onClick={() => startViewing(selected, false)}
              >
                🚶 Besichtigung – selbst hinlaufen (goldener Lichtstrahl)
              </button>
              <div className="text-[11px] leading-relaxed text-[#9db3a8]">
                Vor Ort entscheidest du: <b className="text-[#ffe082]">Kaufen</b> oder{" "}
                <b className="text-[#ffe082]">Nicht kaufen</b> – danach wirst du zurück zum
                Maklerhaus teleportiert, genau dorthin, wo du die Besichtigung gestartet hast.
              </div>
            </div>
          ) : (
            <div className="mt-2 text-xs font-bold text-[#ffb74d]">{selected.statusText}</div>
          )}
        </div>
      )}

      {/* Angebotsliste */}
      <div className="mt-3 flex flex-col gap-2">
        {visible.map((l) => {
          const key = `${l.kind}:${l.id}`;
          const isSel = key === selectedId;
          const dist = Math.round(Math.hypot(l.frontX - player.x, l.frontZ - player.z));
          return (
            <button
              key={key}
              type="button"
              aria-pressed={isSel}
              aria-label={`${l.name} in ${l.city} ansehen, ${l.price} Gold, ${l.statusText}`}
              className="rounded-lg border bg-black/30 px-3 py-2.5 text-left"
              style={{ borderColor: isSel ? "#ffd54f" : "#3a4a42" }}
              onClick={() => setSelectedId(key)}
            >
              <span className="flex items-baseline justify-between gap-2">
                <span className="font-bold text-[#ffe082]">
                  {l.kind === "haus" ? "🏠" : "🏭"} {l.name}
                </span>
                <span className="shrink-0 text-xs font-bold text-[#ffe082]">
                  {l.status === "frei" ? `${l.price} Gold` : l.statusText}
                </span>
              </span>
              <span className="mt-0.5 block text-[11px] text-[#9db3a8]">
                📍 {l.city} · {dist} m entfernt · {l.sizeInfo}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 text-[11px] leading-relaxed text-[#9db3a8]">
        Ehrlich: Häuser gehören deinem Charakter (Spielstand), Grundstücke sind in der Hauptversion
        serverseitig auf deinen Account eingetragen – jedes Grundstück nur einmal, ein Berufshaus pro
        Account. In der Download-Version ohne Server bleibt der Grundstückskauf lokal.
        {token ? "" : " Du bist gerade ohne Server-Sitzung unterwegs (Download-Version)."}
      </div>
    </div>
  );
}
