// ── Stufe 18: Persönliches Berufshaus- und Handwerkssystem ─────────────────
// Grundstücke (serverseitig einmalig vergeben), 8 Berufe mit Stationen und
// Produktionsketten, 4 Ausbaustufen, Mitarbeiter mit Lohn und Produktion,
// Lager, Verkaufsstand (NPC-Kundschaft simuliert + echte Spieler über den
// Server), Auftragsbrett echter Spieler, Zugangsrechte, Gestaltung und
// Besuche bei anderen Berufshäusern. Ehrlich gekennzeichnet, was simuliert
// ist und was den Dedicated Server braucht (Echtzeit-Besucher im Haus).

import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api";
import { FIELDS } from "../fields";
import type { Engine } from "./engine";
import {
CRAFT_BANNER_COLORS,
CRAFT_HOUSE_PROFESSIONS,
CRAFT_HOUSE_STAGES,
CRAFT_PLOTS,
CRAFT_ROOF_COLORS,
CRAFT_STAFF_POOL,
HOUSE_PRODUCTION,
ITEMS,
STAFF_HIRE_FEE,
craftHouseStageDef,
marketDemand,
newCraftHouse,
todayKey,
type GameState,
} from "./state";

export interface CraftHouseProps {
  s: GameState;
  engine: Engine;
  addToast: (msg: string, color?: string) => void;
  saveNow: () => void;
  refresh: () => void;
  close: () => void;
  /** Server-Sitzung (leer = Download-Version ohne Server). */
  token: string;
}

const DAY_MS = 24 * 3600 * 1000;
const ORDERABLE_ITEMS = [
  "eisenbarren", "stahlbarren", "silberbarren", "holzbrett", "lederriemen",
  "stoff", "seidenstoff", "heiltrank", "grossheiltrank", "mahlzeit",
  "festmahl", "wein", "rum", "zahnrad", "stahlplatte", "klingenrohling",
  "lederpanzer", "geschliffenersplitter", "arkanessenz", "moebel_stuhl",
  "moebel_tisch", "erz", "holz", "kraut", "leder", "faser", "edelstein",
];

function demandLabel(itemId: string): string {
  const d = marketDemand(itemId, todayKey());
  if (d >= 1.3) return `🔥 Nachfrage hoch (${Math.round(d * 100)} %)`;
  if (d >= 1.05) return `📈 Nachfrage gut (${Math.round(d * 100)} %)`;
  if (d >= 0.85) return `➖ Nachfrage normal (${Math.round(d * 100)} %)`;
  return `📉 Nachfrage niedrig (${Math.round(d * 100)} %)`;
}

export function CraftHouseSection(props: CraftHouseProps) {
  const { s, engine, addToast, saveNow, refresh, close, token } = props;
  const queryClient = useQueryClient();
  const [profession, setProfession] = useState<string>("schmieden");
  const [busy, setBusy] = useState(false);
  const [confirmSell, setConfirmSell] = useState(false);
  const [houseName, setHouseName] = useState<string>(s.craftHouse?.name ?? "");
  const [grantName, setGrantName] = useState("");
  const [grantRole, setGrantRole] = useState<"besucher" | "mitarbeiter">("besucher");
  const [shopItem, setShopItem] = useState("");
  const [shopQty, setShopQty] = useState("5");
  const [shopPrice, setShopPrice] = useState("50");
  const [orderItem, setOrderItem] = useState("eisenbarren");
  const [orderQty, setOrderQty] = useState("5");
  const [orderPrice, setOrderPrice] = useState("");
  const processedRef = useRef(false);

  const plotsQuery = useQuery({
    queryKey: ["craft-plots", token],
    enabled: !!token,
    refetchInterval: 30000,
    queryFn: async () => api.listCraftPlots({ sessionToken: token }),
  });
  const shopQuery = useQuery({
    queryKey: ["craft-house-shop", token],
    enabled: !!token,
    refetchInterval: 30000,
    queryFn: async () => api.listHouseShop({ sessionToken: token }),
  });
  const ordersQuery = useQuery({
    queryKey: ["craft-orders", token],
    enabled: !!token,
    refetchInterval: 30000,
    queryFn: async () => api.listCraftOrders({ sessionToken: token }),
  });
  const reload = () => {
    void queryClient.invalidateQueries({ queryKey: ["craft-plots"] });
    void queryClient.invalidateQueries({ queryKey: ["craft-house-shop"] });
    void queryClient.invalidateQueries({ queryKey: ["craft-orders"] });
  };

  const serverPlots = plotsQuery.data?.ok ? plotsQuery.data.plots : [];

  // Häuser echter Spieler in der Welt anzeigen.
  useEffect(() => {
    if (plotsQuery.data?.ok) {
      engine.setServerPlots(
        plotsQuery.data.plots.map((p: any) => ({
          plotId: p.plotId, ownerChar: p.ownerChar, profession: p.profession,
          stage: p.stage, houseName: p.houseName,
          roofColor: p.roofColor, bannerColor: p.bannerColor,
        })),
      );
    }
  }, [plotsQuery.data, engine]);

  const syncHouse = async (silent = false): Promise<boolean> => {
    const ch = s.craftHouse;
    if (!ch || !token) return false;
    try {
      const res = await api.syncCraftHouse({
        sessionToken: token,
        plotId: ch.plotId,
        charName: s.name,
        profession: ch.profession,
        stage: ch.stage,
        access: ch.access,
        houseName: ch.name,
        roofColor: ch.roofColor,
        bannerColor: ch.bannerColor,
      });
      if (res.ok) {
        if (!ch.serverRegistered) {
          ch.serverRegistered = true;
          if (!silent) addToast("🌐 Berufshaus auf dem Server registriert – andere Spieler sehen es jetzt in der Welt.", "#a5d6a7");
          saveNow();
        }
        reload();
        return true;
      }
      if (!silent) addToast(res.error || "Server-Sync fehlgeschlagen.", "#ef9a9a");
      return false;
    } catch {
      if (!silent) addToast("Server nicht erreichbar – Änderung bleibt lokal gespeichert.", "#ffb74d");
      return false;
    }
  };

  // Löhne + Produktion abrechnen (beim Öffnen und dann alle 30 s).
  const processHouse = () => {
    const ch = s.craftHouse;
    if (!ch) return;
    let changed = false;
    // Produktion fertig?
    if (ch.production && Date.now() >= ch.production.doneAt) {
      const def = HOUSE_PRODUCTION.find((r) => r.id === ch.production!.recipeId);
      const batches = ch.production.batches;
      ch.production = null;
      changed = true;
      if (def) {
        const cap = craftHouseStageDef(s).storageCap;
        const used = Object.values(ch.storage).reduce((a, n) => a + n, 0);
        let room = Math.max(0, cap - used);
        const gained: string[] = [];
        for (const [id, n] of Object.entries(def.gives)) {
          const total = n * batches;
          const toStorage = Math.min(total, room);
          room -= toStorage;
          if (toStorage > 0) ch.storage[id] = (ch.storage[id] ?? 0) + toStorage;
          if (total - toStorage > 0) engine.addItem(id, total - toStorage);
          gained.push(`${total}× ${ITEMS[id]?.name ?? id}`);
        }
        engine.gainProfessionXp(ch.profession, 10 * batches);
        addToast(`🏭 Produktion fertig: ${gained.join(", ")} (Lager/Inventar).`, "#a5d6a7");
        engine.sound("pickup");
      }
      // Auto-Produktion: Mitarbeiter starten die nächste Runde.
      if (ch.autoProduce && def && ch.staffMembers.length > 0) {
        startProduction(def.id, batches, true);
      }
    }
    // Löhne (pro echtem Tag)
    if (ch.staffMembers.length > 0) {
      const days = Math.floor((Date.now() - ch.lastWageAt) / DAY_MS);
      if (days >= 1) {
        const due = ch.staffMembers.reduce((sum, m) => sum + m.wage, 0) * days;
        ch.lastWageAt += days * DAY_MS;
        changed = true;
        if (s.gold >= due) {
          s.gold -= due;
          s.goldSpent += due;
          addToast(`🧑‍🏭 Lohn ausgezahlt: ${due} Gold für ${days} Tag(e) an ${ch.staffMembers.length} Mitarbeiter.`, "#cfe0d4");
        } else {
          const paid = s.gold;
          s.gold = 0;
          s.goldSpent += paid;
          const names = ch.staffMembers.map((m) => m.name).join(", ");
          ch.staffMembers = [];
          ch.staff = 0;
          ch.autoProduce = false;
          addToast(`⚠️ Lohn nicht bezahlbar (${due} Gold nötig, ${paid} gezahlt) – deine Mitarbeiter (${names}) haben gekündigt!`, "#ef9a9a");
          engine.refreshCraftHouse();
        }
      }
    }
    if (changed) {
      saveNow();
      refresh();
    }
  };

  useEffect(() => {
    if (!processedRef.current) {
      processedRef.current = true;
      processHouse();
      // Stufe-17-Haus nachträglich auf dem Server registrieren.
      if (s.craftHouse && token && !s.craftHouse.serverRegistered) void syncHouse(false);
    }
    const timer = window.setInterval(processHouse, 30000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startProduction = (recipeId: string, batches: number, silent = false): boolean => {
    const ch = s.craftHouse;
    const def = HOUSE_PRODUCTION.find((r) => r.id === recipeId);
    if (!ch || !def) return false;
    if (ch.production) {
      if (!silent) addToast("Es läuft schon eine Produktion – erst fertig werden lassen.", "#ffb74d");
      return false;
    }
    if (ch.stage < def.minStage) {
      if (!silent) addToast(`„${def.name}“ braucht Ausbaustufe ${def.minStage}.`, "#ffb74d");
      return false;
    }
    // Material: erst Lager, dann Inventar.
    for (const [id, n] of Object.entries(def.needs)) {
      const have = (ch.storage[id] ?? 0) + (s.inventory[id] ?? 0);
      if (have < n * batches) {
        if (!silent) addToast(`Material fehlt: ${n * batches}× ${ITEMS[id]?.name ?? id} (hast ${have} in Lager+Inventar). Sammeln oder am Markt kaufen!`, "#ef9a9a");
        return false;
      }
    }
    for (const [id, n] of Object.entries(def.needs)) {
      let need = n * batches;
      const fromStorage = Math.min(need, ch.storage[id] ?? 0);
      if (fromStorage > 0) {
        ch.storage[id] = (ch.storage[id] ?? 0) - fromStorage;
        if (ch.storage[id] <= 0) delete ch.storage[id];
        need -= fromStorage;
      }
      if (need > 0) s.inventory[id] = (s.inventory[id] ?? 0) - need;
    }
    const speed = 1 + ch.staffMembers.reduce((sum, m) => sum + (m.speed - 1), 0);
    const minutes = (def.minutes * batches) / Math.max(0.5, speed);
    ch.production = {
      recipeId, batches,
      startedAt: Date.now(),
      doneAt: Date.now() + minutes * 60 * 1000,
    };
    if (!silent) {
      addToast(`🏭 Produktion gestartet: ${def.name} ×${batches} – fertig in ca. ${Math.max(1, Math.round(minutes))} Min.`, "#a5d6a7");
      saveNow();
      refresh();
    }
    return true;
  };

  const buyPlot = async (plotId: string) => {
    const plot = CRAFT_PLOTS.find((p) => p.id === plotId);
    if (!plot || busy) return;
    if (s.gold < plot.price) {
      addToast(`${plot.name} kostet ${plot.price} Gold – dir fehlen ${plot.price - s.gold}.`, "#ef9a9a");
      return;
    }
    setBusy(true);
    try {
      if (token) {
        const res = await api.claimCraftPlot({
          sessionToken: token, plotId, charName: s.name, profession,
        });
        if (!res.ok) {
          addToast(res.error || "Grundstück konnte nicht beansprucht werden.", "#ef9a9a");
          reload();
          return;
        }
      }
      s.gold -= plot.price;
      s.goldSpent += plot.price;
      s.craftHouse = newCraftHouse(plotId, profession);
      s.craftHouse.serverRegistered = !!token;
      setHouseName("");
      engine.refreshCraftHouse();
      engine.sound("levelup");
      addToast(
        token
          ? `🏭 ${plot.name} gehört dir – serverseitig auf deinen Account eingetragen! Baue jetzt deine kleine Werkstatt.`
          : `🏭 ${plot.name} gehört dir (lokal, Download-Version)! Baue jetzt deine kleine Werkstatt.`,
        "#ffe082",
      );
      saveNow();
      refresh();
      reload();
    } catch {
      addToast("Server nicht erreichbar – Grundstück nicht gekauft, kein Gold abgezogen.", "#ef9a9a");
    } finally {
      setBusy(false);
    }
  };

  const sellPlot = async () => {
    const ch = s.craftHouse;
    if (!ch || busy) return;
    const plot = CRAFT_PLOTS.find((p) => p.id === ch.plotId);
    const invested = CRAFT_HOUSE_STAGES.slice(1, ch.stage + 1).reduce((sum, st) => sum + st.gold, 0);
    const refund = Math.floor((plot?.price ?? 0) * 0.5 + invested * 0.25);
    setBusy(true);
    try {
      let returned: { itemId: string; qty: number }[] = [];
      if (token && ch.serverRegistered) {
        const res = await api.releaseCraftPlot({ sessionToken: token });
        if (!res.ok) {
          addToast(res.error || "Verkauf auf dem Server fehlgeschlagen.", "#ef9a9a");
          return;
        }
        returned = res.returned;
      }
      for (const [id, n] of Object.entries(ch.storage)) if (n > 0) engine.addItem(id, n);
      for (const offer of ch.shop) engine.addItem(offer.itemId, offer.qty);
      for (const r of returned) engine.addItem(r.itemId, r.qty);
      s.gold += refund;
      s.goldEarned += refund;
      s.craftHouse = null;
      setConfirmSell(false);
      engine.refreshCraftHouse();
      engine.sound("pickup");
      addToast(`🏭 Grundstück verkauft: +${refund} Gold (50 % Grundstück + 25 % Ausbau). Lager, Stand und Server-Angebote sind zurück in deinem Inventar – das Grundstück ist wieder frei.`, "#ffe082");
      saveNow();
      refresh();
      reload();
    } catch {
      addToast("Server nicht erreichbar – Verkauf nicht ausgeführt.", "#ef9a9a");
    } finally {
      setBusy(false);
    }
  };

  const ch = s.craftHouse;
  const profDef = CRAFT_HOUSE_PROFESSIONS.find((p) => p.id === (ch?.profession ?? profession));
  const stageDef = craftHouseStageDef(s);
  const nextStage = ch ? CRAFT_HOUSE_STAGES[ch.stage + 1] : undefined;
  const storageUsed = ch ? Object.values(ch.storage).reduce((a, n) => a + n, 0) : 0;
  const bagItems = Object.keys(s.inventory).filter((id) => (s.inventory[id] ?? 0) > 0 && ITEMS[id]);
  const upkeepDue = ch ? ch.upkeepPaidUntil < Date.now() : false;
  const plotDef = ch ? CRAFT_PLOTS.find((p) => p.id === ch.plotId) : undefined;
  const payoutGold = plotsQuery.data?.ok ? plotsQuery.data.payoutGold : 0;
  const deliverable = plotsQuery.data?.ok ? plotsQuery.data.deliverable : [];
  const myGrants = plotsQuery.data?.ok ? plotsQuery.data.myGrants : [];
  const topDemand = [...ORDERABLE_ITEMS]
    .sort((a, b) => marketDemand(b, todayKey()) - marketDemand(a, todayKey()))
    .slice(0, 4);

  const claimPayouts = async () => {
    if (busy || !token) return;
    setBusy(true);
    try {
      const res = await api.claimCraftPayouts({ sessionToken: token });
      if (res.ok && res.gold > 0) {
        s.gold += res.gold;
        s.goldEarned += res.gold;
        if (ch) {
          ch.salesGold += res.gold;
          ch.reputation += res.sales * 2;
        }
        addToast(`💰 Auszahlung abgeholt: +${res.gold} Gold aus ${res.sales} Verkauf/Verkäufen & Aufträgen an echte Spieler (5 % Gebühr abgezogen).`, "#ffe082");
        engine.sound("levelup");
        saveNow();
        refresh();
      } else {
        addToast(res.error || "Keine offene Auszahlung.", "#ffb74d");
      }
      reload();
    } catch {
      addToast("Server nicht erreichbar – Auszahlung bleibt offen.", "#ef9a9a");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="game-font mt-5 font-bold text-[#c9a24b]">🏭 Dein Berufshaus & Grundstück (Stufe 18)</div>
      <div className="mt-1 text-xs leading-relaxed text-[#cfe0d4]">
        Eigenes Grundstück, eigener Beruf, vier Ausbaustufen – mit Lager, Produktion,
        Mitarbeitern, Verkaufsstand und Aufträgen.{" "}
        {token
          ? "Besitz, Zugangsrechte, Haus-Shop und Auftragsbrett laufen echt über den Server: Jedes Grundstück gibt es nur einmal, echte Spieler sehen dein Haus in der Welt, kaufen bei dir und geben dir Aufträge."
          : "In der Download-Version ohne Server läuft alles lokal; NPC-Kundschaft und Mitarbeiter sind simuliert. In der Hauptversion kommen echte Spieler dazu."}
      </div>
      <div className="mt-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2 text-xs leading-relaxed text-[#cfe0d4]">
        📊 <b className="text-[#ffe082]">Nachfrage heute:</b>{" "}
        {topDemand.map((id) => `${ITEMS[id]?.icon} ${ITEMS[id]?.name} ${Math.round(marketDemand(id, todayKey()) * 100)} %`).join(" · ")}
        <span className="text-[#9db3a8]"> – hohe Nachfrage = NPC-Kundschaft zahlt eher höhere Preise.</span>
      </div>

      {(payoutGold > 0 || deliverable.length > 0) && (
        <div className="mt-2 flex flex-col gap-1.5 rounded-lg border border-[#66bb6a]/60 bg-black/30 px-3 py-2.5">
          {payoutGold > 0 && (
            <button type="button" aria-label="Auszahlung von Haus-Shop und Aufträgen abholen"
              className="btn-gold min-h-10 w-full rounded-md text-sm font-bold" disabled={busy}
              onClick={() => void claimPayouts()}>
              💰 Auszahlung abholen: {payoutGold} Gold (echte Spieler)
            </button>
          )}
          {deliverable.map((d: any) => (
            <button key={d.id} type="button"
              aria-label={`Gelieferte Ware abholen: ${d.qty} mal ${d.itemName}`}
              className="btn-dark min-h-10 w-full rounded-md text-sm" disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  const res = await api.claimCraftOrderItems({ sessionToken: token, id: d.id });
                  if (res.ok) {
                    engine.addItem(res.itemId, res.qty);
                    addToast(`📦 Lieferung abgeholt: ${res.qty}× ${res.itemName} von ${d.fulfillerChar}.`, "#a5d6a7");
                    saveNow();
                    refresh();
                  } else addToast(res.error || "Abholung fehlgeschlagen.", "#ef9a9a");
                  reload();
                } catch {
                  addToast("Server nicht erreichbar.", "#ef9a9a");
                } finally {
                  setBusy(false);
                }
              }}>
              📦 {d.qty}× {d.itemName} abholen (geliefert von {d.fulfillerChar})
            </button>
          ))}
        </div>
      )}

      {!ch ? (
        <div className="mt-2 flex flex-col gap-2">
          <div className="text-xs leading-relaxed text-[#cfe0d4]">
            Wähle deinen Beruf und ein freies Grundstück. Jeder Beruf hat eigene Station,
            Werkzeuge und Produktionskette:
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Beruf für dein Berufshaus wählen">
            {CRAFT_HOUSE_PROFESSIONS.map((pr) => (
              <button key={pr.id} type="button"
                aria-label={`Beruf ${pr.label} wählen`} aria-pressed={profession === pr.id}
                className={profession === pr.id ? "btn-gold min-h-10 rounded-md px-2.5 text-sm font-bold" : "btn-dark min-h-10 rounded-md px-2.5 text-sm"}
                onClick={() => setProfession(pr.id)}>
                {pr.icon} {pr.label}
              </button>
            ))}
          </div>
          {profDef && (
            <div className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2 text-xs leading-relaxed text-[#cfe0d4]">
              <b style={{ color: profDef.color }}>{profDef.icon} {profDef.label}</b> · Station: {profDef.station} ·
              Werkzeuge: {profDef.tools}<br />Produktionskette: {profDef.chain}
            </div>
          )}
          {token && plotsQuery.isLoading && (
            <div className="text-sm text-[#9db3a8]" role="status">Lade Grundstücksbesitzer vom Server …</div>
          )}
          {CRAFT_PLOTS.map((plot) => {
            const owner = serverPlots.find((p: any) => p.plotId === plot.id);
            const taken = !!owner && !owner.mine;
            return (
              <div key={plot.id} className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-bold text-[#ffe082]">🏭 {plot.name}</span>
                  <span className="shrink-0 text-xs text-[#9db3a8]">{plot.price} Gold · {plot.taxPerWeek}/Woche</span>
                </div>
                <div className="mt-0.5 text-xs leading-relaxed text-[#cfe0d4]">{plot.desc}</div>
                <div className="mt-1 text-[11px] text-[#9db3a8]">
                  📍 {plot.city} · Beruf: {profDef?.label}
                  {owner && (
                    <> · Besitzer: <b className="text-[#a8e6ff]">{owner.ownerChar}</b> ({CRAFT_HOUSE_PROFESSIONS.find((p) => p.id === owner.profession)?.label}, Stufe {owner.stage}/4)</>
                  )}
                </div>
                <div className="mt-2 flex gap-1.5">
                  <button type="button"
                    aria-label={taken ? `${plot.name} ist vergeben an ${owner?.ownerChar}` : `${plot.name} kaufen für ${plot.price} Gold`}
                    className="btn-gold min-h-10 flex-1 rounded-md text-sm font-bold"
                    disabled={busy || taken}
                    onClick={() => void buyPlot(plot.id)}>
                    {taken ? `Vergeben an ${owner?.ownerChar}` : `Grundstück kaufen (${plot.price} Gold)`}
                  </button>
                  <button type="button" aria-label={`Zu ${plot.name} reisen und ansehen`}
                    className="btn-dark min-h-10 rounded-md px-3 text-sm"
                    onClick={() => { close(); engine.teleportTo(plot.x, plot.z - 9, plot.name); }}>
                    Ansehen
                  </button>
                </div>
              </div>
            );
          })}
          <div className="text-[11px] leading-relaxed text-[#9db3a8]">
            Ehrlich: {token
              ? "Grundstücksbesitz ist serverseitig einmalig (kein Doppelbesitz). Gold und Waren liegen im Charakter-Spielstand; NPC-Kundschaft/Mitarbeiter sind simuliert. Echtzeit-Besucher im Haus braucht den Dedicated Server."
              : "Ohne Server ist der Besitz nur lokal gespeichert und NPC-Kundschaft simuliert. Echte Spieler, Rechte und Aufträge gibt es in der Hauptversion."}
          </div>
        </div>
      ) : (
        <div className="mt-2 flex flex-col gap-2">
          <div className="rounded-lg border border-[#c9a24b] bg-black/30 px-3 py-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-bold text-[#ffe082]">
                {profDef?.icon} {ch.name || stageDef.name} · {profDef?.label}
              </span>
              <span className="shrink-0 text-xs text-[#9db3a8]">Stufe {ch.stage}/4</span>
            </div>
            <div className="mt-0.5 text-xs leading-relaxed text-[#cfe0d4]">{stageDef.desc}</div>
            <div className="mt-1 text-[11px] leading-relaxed text-[#9db3a8]">
              📍 {plotDef?.name} ({plotDef?.city}) · Station: {profDef?.station} · Werkzeuge: {profDef?.tools}<br />
              +{Math.round(stageDef.qualityBonus * 100)} % Qualität · +{Math.round(stageDef.xpBonus * 100)} % Berufs-XP
              (eigener Beruf, sonst halb) · Lager {storageUsed}/{stageDef.storageCap} ·
              Verkaufsplätze {ch.shop.length}/{stageDef.shopSlots} · Mitarbeiter {ch.staffMembers.length}/{stageDef.maxStaff} ·
              Ruf {ch.reputation} · Umsatz {ch.salesGold} Gold · Aufträge erledigt {ch.ordersDone}<br />
              {token
                ? ch.serverRegistered
                  ? "🌐 Auf dem Server eingetragen – echte Spieler sehen dein Haus und können (je nach Zugang) bei dir kaufen."
                  : "⚠️ Noch nicht auf dem Server eingetragen."
                : "💾 Lokaler Besitz (Download-Version)."}
              {upkeepDue
                ? <span className="text-[#ef9a9a]"> · ⚠️ Unterhalt überfällig – Verkaufsstand geschlossen, bis du zahlst!</span>
                : <> · Unterhalt bezahlt bis {new Date(ch.upkeepPaidUntil).toLocaleDateString("de-DE")}</>}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button type="button" aria-label="Zu deinem Berufshaus reisen"
                className="btn-dark min-h-10 rounded-md px-3 text-sm"
                onClick={() => { if (plotDef) { close(); engine.teleportTo(plotDef.x, plotDef.z - 9, ch.name || "Dein Berufshaus"); } }}>
                📍 Hinreisen
              </button>
              <button type="button" aria-label={`Unterhalt für eine Woche zahlen: ${plotDef?.taxPerWeek ?? 0} Gold`}
                className="btn-dark min-h-10 rounded-md px-3 text-sm"
                onClick={() => {
                  const tax = plotDef?.taxPerWeek ?? 0;
                  if (s.gold < tax) { addToast(`Unterhalt kostet ${tax} Gold/Woche – dir fehlen ${tax - s.gold}.`, "#ef9a9a"); return; }
                  s.gold -= tax;
                  s.goldSpent += tax;
                  ch.upkeepPaidUntil = Math.max(Date.now(), ch.upkeepPaidUntil) + 7 * DAY_MS;
                  addToast(`🏠 Unterhalt bezahlt: ${tax} Gold für eine weitere Woche.`, "#a5d6a7");
                  saveNow();
                  refresh();
                }}>
                Unterhalt zahlen ({plotDef?.taxPerWeek} Gold/Woche)
              </button>
              {token && !ch.serverRegistered && (
                <button type="button" aria-label="Berufshaus auf dem Server registrieren"
                  className="btn-gold min-h-10 rounded-md px-3 text-sm font-bold" disabled={busy}
                  onClick={async () => { setBusy(true); await syncHouse(false); setBusy(false); refresh(); }}>
                  🌐 Auf Server registrieren
                </button>
              )}
              {!confirmSell ? (
                <button type="button" aria-label="Grundstück und Berufshaus verkaufen"
                  className="btn-dark min-h-10 rounded-md px-3 text-sm"
                  onClick={() => setConfirmSell(true)}>
                  Grundstück verkaufen
                </button>
              ) : (
                <>
                  <button type="button" aria-label="Verkauf endgültig bestätigen"
                    className="min-h-10 rounded-md bg-[#b71c1c] px-3 text-sm font-bold text-white" disabled={busy}
                    onClick={() => void sellPlot()}>
                    Wirklich verkaufen? (Rückzahlung 50 % + 25 % Ausbau)
                  </button>
                  <button type="button" aria-label="Verkauf abbrechen"
                    className="btn-dark min-h-10 rounded-md px-3 text-sm"
                    onClick={() => setConfirmSell(false)}>
                    Abbrechen
                  </button>
                </>
              )}
            </div>
            {nextStage && (
              <button type="button" aria-label={`Berufshaus auf ${nextStage.name} ausbauen`}
                className="btn-gold mt-2 min-h-10 w-full rounded-md text-sm font-bold"
                onClick={async () => {
                  const missing = Object.entries(nextStage.needs).filter(([id, n]) =>
                    (s.inventory[id] ?? 0) + (ch.storage[id] ?? 0) < n);
                  if (s.gold < nextStage.gold) {
                    addToast(`Ausbau kostet ${nextStage.gold} Gold – dir fehlen ${nextStage.gold - s.gold}.`, "#ef9a9a");
                    return;
                  }
                  if (missing.length > 0) {
                    addToast(`Material fehlt: ${missing.map(([id, n]) => `${n}× ${ITEMS[id]?.name ?? id}`).join(", ")} (Inventar+Lager).`, "#ef9a9a");
                    return;
                  }
                  s.gold -= nextStage.gold;
                  s.goldSpent += nextStage.gold;
                  for (const [id, n] of Object.entries(nextStage.needs)) {
                    let need = n;
                    const fromStorage = Math.min(need, ch.storage[id] ?? 0);
                    if (fromStorage > 0) {
                      ch.storage[id] = (ch.storage[id] ?? 0) - fromStorage;
                      if (ch.storage[id] <= 0) delete ch.storage[id];
                      need -= fromStorage;
                    }
                    if (need > 0) s.inventory[id] = (s.inventory[id] ?? 0) - need;
                  }
                  ch.stage = nextStage.stage;
                  engine.refreshCraftHouse();
                  engine.sound("levelup");
                  addToast(`🏭 Berufshaus ausgebaut: ${nextStage.name}! Neu: ${nextStage.unlocks}. Das Gebäude ist in der Welt gewachsen.`, "#ffe082");
                  saveNow();
                  refresh();
                  if (token) await syncHouse(true);
                }}>
                Ausbauen: {nextStage.name} ({nextStage.gold} Gold
                {Object.keys(nextStage.needs).length > 0
                  ? ` + ${Object.entries(nextStage.needs).map(([id, n]) => `${n}× ${ITEMS[id]?.name ?? id}`).join(", ")}`
                  : ""}) – {nextStage.unlocks}
              </button>
            )}
            <div className="mt-2 text-[11px] text-[#9db3a8]">
              Ausbaustufen: {CRAFT_HOUSE_STAGES.slice(1).map((st) =>
                `${st.stage}. ${st.name}${ch.stage >= st.stage ? " ✅" : ""}`).join(" · ")}
            </div>
          </div>

          {/* Gestaltung & Zugang */}
          <div className="game-font font-bold text-[#c9a24b]">🎨 Gestaltung & Zugangsrechte</div>
          <div className="flex flex-wrap items-center gap-1.5">
            <input {...FIELDS.syncCraftHouse.houseName} aria-label="Name deines Berufshauses" value={houseName}
              onChange={(e) => setHouseName(e.target.value.slice(0, 40))}
              placeholder="Name deines Berufshauses (Schild)"
              className="min-h-10 flex-1 rounded-md border border-[#3a4a42] bg-black/40 px-2 text-sm text-[#e8dcc0]" />
            <button type="button" aria-label="Berufshaus-Name speichern"
              className="btn-dark min-h-10 rounded-md px-3 text-sm"
              onClick={async () => {
                ch.name = houseName.trim();
                engine.refreshCraftHouse();
                addToast(ch.name ? `🏭 Dein Berufshaus heißt jetzt „${ch.name}“.` : "Namensschild entfernt.", "#a5d6a7");
                saveNow();
                refresh();
                if (token) await syncHouse(true);
              }}>
              Name speichern
            </button>
          </div>
          {ch.stage >= 3 ? (
            <>
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Dachfarbe wählen">
                <span className="text-xs text-[#9db3a8]">Dach:</span>
                {CRAFT_ROOF_COLORS.map((c) => (
                  <button key={c} type="button" aria-label={`Dachfarbe ${c} wählen`}
                    aria-pressed={ch.roofColor === c}
                    className="min-h-9 min-w-9 rounded-md border-2"
                    style={{ background: c, borderColor: ch.roofColor === c ? "#ffe082" : "#3a4a42" }}
                    onClick={async () => {
                      ch.roofColor = c;
                      engine.refreshCraftHouse();
                      saveNow();
                      refresh();
                      if (token) await syncHouse(true);
                    }} />
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Bannerfarbe wählen">
                <span className="text-xs text-[#9db3a8]">Banner:</span>
                {CRAFT_BANNER_COLORS.map((c) => (
                  <button key={c} type="button" aria-label={`Bannerfarbe ${c} wählen`}
                    aria-pressed={ch.bannerColor === c}
                    className="min-h-9 min-w-9 rounded-md border-2"
                    style={{ background: c, borderColor: ch.bannerColor === c ? "#ffe082" : "#3a4a42" }}
                    onClick={async () => {
                      ch.bannerColor = c;
                      engine.refreshCraftHouse();
                      saveNow();
                      refresh();
                      if (token) await syncHouse(true);
                    }} />
                ))}
              </div>
            </>
          ) : (
            <div className="text-xs text-[#9db3a8]">Dach- und Bannerfarben schaltet der professionelle Betrieb (Stufe 3) frei.</div>
          )}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Zugangsrechte für dein Berufshaus">
            {([["privat", "🔒 Privat"], ["besucher", "👋 Besucher erlaubt"], ["mitarbeiter", "🧑‍🏭 Nur Mitarbeiter"]] as const).map(([id, label]) => (
              <button key={id} type="button" aria-label={`Zugang: ${label}`} aria-pressed={ch.access === id}
                className={ch.access === id ? "btn-gold min-h-10 rounded-md px-2.5 text-sm font-bold" : "btn-dark min-h-10 rounded-md px-2.5 text-sm"}
                onClick={async () => {
                  ch.access = id;
                  addToast(token
                    ? `Zugangsrecht: ${label}. Der Server prüft das bei jedem Kauf in deinem Haus-Shop.`
                    : `Zugangsrecht: ${label} (lokal gespeichert).`, "#cfe0d4");
                  saveNow();
                  refresh();
                  if (token) await syncHouse(true);
                }}>
                {label}
              </button>
            ))}
          </div>
          {token && (
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <input {...FIELDS.grantPlotAccess.charName} aria-label="Charaktername für Zugangsrecht" value={grantName}
                  onChange={(e) => setGrantName(e.target.value.slice(0, 24))}
                  placeholder="Charaktername (echter Spieler)"
                  className="min-h-10 flex-1 rounded-md border border-[#3a4a42] bg-black/40 px-2 text-sm text-[#e8dcc0]" />
                <select aria-label="Rolle für das Zugangsrecht" value={grantRole}
                  onChange={(e) => setGrantRole(e.target.value as "besucher" | "mitarbeiter")}
                  className="min-h-10 rounded-md border border-[#3a4a42] bg-black/40 px-2 text-sm text-[#e8dcc0]">
                  <option value="besucher">👋 Besucher</option>
                  <option value="mitarbeiter">🧑‍🏭 Mitarbeiter</option>
                </select>
                <button type="button" aria-label="Zugangsrecht vergeben" disabled={busy || !grantName.trim()}
                  className="btn-gold min-h-10 rounded-md px-3 text-sm font-bold"
                  onClick={async () => {
                    setBusy(true);
                    try {
                      const res = await api.grantPlotAccess({
                        sessionToken: token, charName: grantName.trim(), role: grantRole,
                      });
                      if (res.ok) {
                        addToast(`🔑 ${grantName.trim()} hat jetzt ${grantRole === "mitarbeiter" ? "Mitarbeiter" : "Besucher"}-Rechte in deinem Berufshaus.`, "#a5d6a7");
                        setGrantName("");
                      } else addToast(res.error || "Recht konnte nicht vergeben werden.", "#ef9a9a");
                      reload();
                    } catch {
                      addToast("Server nicht erreichbar.", "#ef9a9a");
                    } finally {
                      setBusy(false);
                    }
                  }}>
                  Recht geben
                </button>
              </div>
              {myGrants.map((g: any) => (
                <div key={g.accountId} className="flex items-center gap-2 rounded-md bg-black/30 px-2.5 py-1.5 text-sm">
                  <span className="flex-1">{g.role === "mitarbeiter" ? "🧑‍🏭" : "👋"} {g.charName} · {g.role}</span>
                  <button type="button" aria-label={`Zugangsrecht von ${g.charName} entziehen`}
                    className="btn-dark min-h-9 rounded-md px-2 text-xs" disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      try {
                        const res = await api.revokePlotAccess({ sessionToken: token, accountId: g.accountId });
                        addToast(res.ok ? `🔒 Recht von ${g.charName} entzogen.` : res.error, res.ok ? "#cfe0d4" : "#ef9a9a");
                        reload();
                      } catch {
                        addToast("Server nicht erreichbar.", "#ef9a9a");
                      } finally {
                        setBusy(false);
                      }
                    }}>
                    Entziehen
                  </button>
                </div>
              ))}
              {myGrants.length === 0 && (
                <div className="text-xs text-[#9db3a8]">Noch keine persönlichen Zugangsrechte vergeben.</div>
              )}
            </div>
          )}

          {ch.stage >= 1 && (
            <>
              {/* Lager */}
              <div className="game-font font-bold text-[#c9a24b]">📦 Lager ({storageUsed}/{stageDef.storageCap})</div>
              <div className="flex flex-col gap-1">
                {bagItems.slice(0, 8).map((id) => (
                  <div key={`bag-${id}`} className="flex items-center gap-2 rounded-md bg-black/30 px-2.5 py-1.5 text-sm">
                    <span className="flex-1">{ITEMS[id]?.icon} {ITEMS[id]?.name} ×{s.inventory[id]}</span>
                    <button type="button" aria-label={`${ITEMS[id]?.name} ins Berufshaus-Lager legen`}
                      className="btn-dark min-h-9 rounded-md px-2 text-xs"
                      onClick={() => {
                        const move = Math.min(10, s.inventory[id] ?? 0, stageDef.storageCap - storageUsed);
                        if (move <= 0) { addToast("Lager ist voll – baue das Berufshaus aus.", "#ef9a9a"); return; }
                        s.inventory[id] = (s.inventory[id] ?? 0) - move;
                        ch.storage[id] = (ch.storage[id] ?? 0) + move;
                        saveNow();
                        refresh();
                      }}>Einlagern ×10</button>
                  </div>
                ))}
                {Object.entries(ch.storage).filter(([, n]) => n > 0).map(([id, n]) => (
                  <div key={`store-${id}`} className="flex items-center gap-2 rounded-md bg-black/20 px-2.5 py-1.5 text-sm">
                    <span className="flex-1">📦 {ITEMS[id]?.icon} {ITEMS[id]?.name} ×{n}</span>
                    <button type="button" aria-label={`${ITEMS[id]?.name} aus dem Lager nehmen`}
                      className="btn-dark min-h-9 rounded-md px-2 text-xs"
                      onClick={() => {
                        const move = Math.min(10, n);
                        ch.storage[id] = n - move;
                        if (ch.storage[id] <= 0) delete ch.storage[id];
                        s.inventory[id] = (s.inventory[id] ?? 0) + move;
                        saveNow();
                        refresh();
                      }}>Entnehmen ×10</button>
                  </div>
                ))}
                {bagItems.length === 0 && storageUsed === 0 && (
                  <div className="text-xs text-[#9db3a8]">Noch leer – sammle Rohstoffe, stelle Waren her und lagere sie hier ein.</div>
                )}
              </div>

              {/* Produktion */}
              <div className="game-font font-bold text-[#c9a24b]">🏭 Produktion ({profDef?.chain})</div>
              {ch.production ? (
                <div className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2.5 text-sm">
                  {(() => {
                    const def = HOUSE_PRODUCTION.find((r) => r.id === ch.production!.recipeId);
                    const total = Math.max(1, ch.production.doneAt - ch.production.startedAt);
                    const pct = Math.min(100, Math.max(0, Math.round(((Date.now() - ch.production.startedAt) / total) * 100)));
                    const minsLeft = Math.max(0, Math.ceil((ch.production.doneAt - Date.now()) / 60000));
                    return (
                      <>
                        <div>⚙️ {def?.name} ×{ch.production.batches} – {pct} % · noch ca. {minsLeft} Min.
                          {ch.autoProduce ? " · Auto-Produktion an" : ""}</div>
                        <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-black/50" role="progressbar"
                          aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}
                          aria-label={`Produktionsfortschritt ${pct} Prozent`}>
                          <div className="h-full bg-[#c9a24b]" style={{ width: `${pct}%` }} />
                        </div>
                        <button type="button" aria-label="Produktion abbrechen und Material zurückholen"
                          className="btn-dark mt-2 min-h-9 rounded-md px-2 text-xs"
                          onClick={() => {
                            if (def) {
                              for (const [id, n] of Object.entries(def.needs)) {
                                engine.addItem(id, n * ch.production!.batches);
                              }
                            }
                            ch.production = null;
                            addToast("Produktion abgebrochen – Material zurück im Inventar.", "#cfe0d4");
                            saveNow();
                            refresh();
                          }}>
                          Abbrechen (Material zurück)
                        </button>
                      </>
                    );
                  })()}
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  {HOUSE_PRODUCTION.filter((r) => r.profession === ch.profession).map((def) => {
                    const locked = ch.stage < def.minStage;
                    return (
                      <div key={def.id} className="flex flex-wrap items-center gap-2 rounded-md bg-black/30 px-2.5 py-1.5 text-sm">
                        <span className="flex-1">
                          {def.name}: {Object.entries(def.needs).map(([id, n]) => `${n}× ${ITEMS[id]?.name ?? id}`).join(" + ")}
                          {" → "}{Object.entries(def.gives).map(([id, n]) => `${n}× ${ITEMS[id]?.name ?? id}`).join(" + ")}
                          <span className="text-[#9db3a8]"> · {def.minutes} Min.{locked ? ` · ab Stufe ${def.minStage}` : ""}</span>
                        </span>
                        <button type="button" aria-label={`Produktion starten: ${def.name}`} disabled={locked}
                          className="btn-dark min-h-9 rounded-md px-2 text-xs"
                          onClick={() => startProduction(def.id, 1)}>Start ×1</button>
                        <button type="button" aria-label={`Produktion fünffach starten: ${def.name}`} disabled={locked}
                          className="btn-dark min-h-9 rounded-md px-2 text-xs"
                          onClick={() => startProduction(def.id, 5)}>×5</button>
                      </div>
                    );
                  })}
                  <div className="text-xs text-[#9db3a8]">
                    Material kommt aus Lager/Inventar (gesammelt oder gekauft – keine unbegrenzten Ressourcen).
                    Ergebnis landet im Lager. Mitarbeiter beschleunigen die Produktion.
                  </div>
                </div>
              )}

              {/* Mitarbeiter */}
              <div className="game-font font-bold text-[#c9a24b]">
                🧑‍🏭 Mitarbeiter ({ch.staffMembers.length}/{stageDef.maxStaff})
              </div>
              {stageDef.maxStaff === 0 ? (
                <div className="text-xs text-[#9db3a8]">Ab der erweiterten Werkstatt (Stufe 2) kannst du Mitarbeiter einstellen.</div>
              ) : (
                <div className="flex flex-col gap-1">
                  {ch.staffMembers.map((m) => (
                    <div key={m.id} className="flex items-center gap-2 rounded-md bg-black/30 px-2.5 py-1.5 text-sm">
                      <span className="flex-1">🧑‍🏭 {m.name} · {m.role} · Lohn {m.wage} Gold/Tag · Tempo ×{m.speed}</span>
                      <button type="button" aria-label={`${m.name} entlassen`}
                        className="btn-dark min-h-9 rounded-md px-2 text-xs"
                        onClick={() => {
                          ch.staffMembers = ch.staffMembers.filter((x) => x.id !== m.id);
                          ch.staff = ch.staffMembers.length;
                          if (ch.staffMembers.length === 0) ch.autoProduce = false;
                          engine.refreshCraftHouse();
                          addToast(`${m.name} entlassen.`, "#cfe0d4");
                          saveNow();
                          refresh();
                        }}>Entlassen</button>
                    </div>
                  ))}
                  {ch.staffMembers.length < stageDef.maxStaff && CRAFT_STAFF_POOL
                    .filter((c) => !ch.staffMembers.some((m) => m.id === c.id))
                    .map((c) => (
                      <div key={c.id} className="flex items-center gap-2 rounded-md bg-black/20 px-2.5 py-1.5 text-sm">
                        <span className="flex-1">{c.name} · {c.role} · Lohn {c.wage} Gold/Tag · Tempo ×{c.speed}</span>
                        <button type="button" aria-label={`${c.name} einstellen für ${STAFF_HIRE_FEE} Gold`}
                          className="btn-dark min-h-9 rounded-md px-2 text-xs"
                          onClick={() => {
                            if (s.gold < STAFF_HIRE_FEE) {
                              addToast(`Einstellung kostet ${STAFF_HIRE_FEE} Gold Gebühr – dir fehlen ${STAFF_HIRE_FEE - s.gold}.`, "#ef9a9a");
                              return;
                            }
                            s.gold -= STAFF_HIRE_FEE;
                            s.goldSpent += STAFF_HIRE_FEE;
                            ch.staffMembers.push({ ...c, hiredAt: Date.now() });
                            ch.staff = ch.staffMembers.length;
                            ch.lastWageAt = Date.now();
                            engine.refreshCraftHouse();
                            addToast(`🧑‍🏭 ${c.name} eingestellt – steht sichtbar an deinem Haus, beschleunigt Produktion (+2 % Qualität). Lohn ${c.wage} Gold/Tag wird täglich abgerechnet.`, "#a5d6a7");
                            saveNow();
                            refresh();
                          }}>Einstellen ({STAFF_HIRE_FEE} Gold)</button>
                      </div>
                    ))}
                  {ch.staffMembers.length > 0 && (
                    <button type="button" aria-label="Auto-Produktion der Mitarbeiter umschalten"
                      aria-pressed={ch.autoProduce}
                      className={ch.autoProduce ? "btn-gold min-h-10 rounded-md px-3 text-sm font-bold" : "btn-dark min-h-10 rounded-md px-3 text-sm"}
                      onClick={() => {
                        ch.autoProduce = !ch.autoProduce;
                        addToast(ch.autoProduce
                          ? "🏭 Auto-Produktion an: Mitarbeiter starten die nächste Runde, solange Material im Lager ist."
                          : "Auto-Produktion aus.", "#cfe0d4");
                        saveNow();
                        refresh();
                      }}>
                      Auto-Produktion: {ch.autoProduce ? "AN" : "AUS"}
                    </button>
                  )}
                  <div className="text-xs text-[#9db3a8]">
                    Mitarbeiter sind NPCs (simuliert) mit echtem Lohn aus deinem Gold.
                    Echte Spieler als Mitarbeiter gibst du oben über Zugangsrechte frei –
                    sie dürfen dann in deinem Haus einkaufen; gemeinsame Produktion in
                    Echtzeit braucht den Dedicated Server.
                  </div>
                </div>
              )}

              {/* Verkaufsstand NPC */}
              <div className="game-font font-bold text-[#c9a24b]">🛒 Verkaufsstand ({ch.shop.length}/{stageDef.shopSlots})</div>
              <div className="flex flex-wrap items-center gap-1.5">
                <select aria-label="Ware für den Verkaufsstand wählen" value={shopItem}
                  onChange={(e) => {
                    setShopItem(e.target.value);
                    const v = ITEMS[e.target.value]?.value ?? 10;
                    setShopPrice(String(Math.max(1, Math.round(v * marketDemand(e.target.value, todayKey()) * 1.2))));
                  }}
                  className="min-h-10 flex-1 rounded-md border border-[#3a4a42] bg-black/40 px-2 text-sm text-[#e8dcc0]">
                  <option value="">Ware wählen …</option>
                  {bagItems.map((id) => (
                    <option key={id} value={id}>{ITEMS[id]?.icon} {ITEMS[id]?.name} ×{s.inventory[id]}</option>
                  ))}
                </select>
                <input aria-label="Menge für den Verkaufsstand" value={shopQty} inputMode="numeric"
                  onChange={(e) => setShopQty(e.target.value.replace(/[^0-9]/g, "").slice(0, 3))}
                  className="min-h-10 w-16 rounded-md border border-[#3a4a42] bg-black/40 px-2 text-sm text-[#e8dcc0]" />
                <input aria-label="Verkaufspreis in Gold" value={shopPrice} inputMode="numeric"
                  onChange={(e) => setShopPrice(e.target.value.replace(/[^0-9]/g, "").slice(0, 7))}
                  className="min-h-10 w-24 rounded-md border border-[#3a4a42] bg-black/40 px-2 text-sm text-[#e8dcc0]" />
                <button type="button" aria-label="Ware am Verkaufsstand anbieten (NPC-Kundschaft)"
                  className="btn-gold min-h-10 rounded-md px-3 text-sm font-bold"
                  onClick={() => {
                    const price = Math.max(1, Math.floor(Number(shopPrice) || 0));
                    const qtyWanted = Math.max(1, Math.floor(Number(shopQty) || 1));
                    if (!shopItem || (s.inventory[shopItem] ?? 0) <= 0) { addToast("Wähle eine Ware aus deinem Inventar.", "#ef9a9a"); return; }
                    if (ch.shop.length >= stageDef.shopSlots) { addToast("Alle Verkaufsplätze belegt – baue aus oder nimm Waren zurück.", "#ef9a9a"); return; }
                    const qty = Math.min(qtyWanted, s.inventory[shopItem] ?? 0);
                    s.inventory[shopItem] = (s.inventory[shopItem] ?? 0) - qty;
                    ch.shop.push({ itemId: shopItem, price, qty });
                    addToast(`🛒 ${qty}× ${ITEMS[shopItem]?.name} für je ${price} Gold angeboten (${demandLabel(shopItem)}).`, "#a5d6a7");
                    saveNow();
                    refresh();
                  }}>
                  Anbieten
                </button>
                {token && (
                  <button type="button" aria-label="Ware im Haus-Shop für echte Spieler anbieten"
                    className="btn-dark min-h-10 rounded-md px-3 text-sm" disabled={busy}
                    onClick={async () => {
                      const price = Math.max(1, Math.floor(Number(shopPrice) || 0));
                      const qtyWanted = Math.max(1, Math.floor(Number(shopQty) || 1));
                      if (!shopItem || (s.inventory[shopItem] ?? 0) <= 0) { addToast("Wähle eine Ware aus deinem Inventar.", "#ef9a9a"); return; }
                      if (!ch.serverRegistered) { addToast("Erst Berufshaus auf dem Server registrieren.", "#ffb74d"); return; }
                      const qty = Math.min(qtyWanted, s.inventory[shopItem] ?? 0);
                      setBusy(true);
                      s.inventory[shopItem] = (s.inventory[shopItem] ?? 0) - qty;
                      try {
                        const res = await api.createHouseShopOffer({
                          sessionToken: token, sellerChar: s.name, itemId: shopItem,
                          itemName: ITEMS[shopItem]?.name ?? shopItem, qty, price,
                        });
                        if (res.ok) {
                          addToast(`🌐 Im Haus-Shop veröffentlicht: ${qty}× ${ITEMS[shopItem]?.name} für je ${price} Gold – echte Spieler mit Zutritt können kaufen.`, "#a5d6a7");
                          saveNow();
                        } else {
                          engine.addItem(shopItem, qty);
                          addToast(res.error || "Angebot fehlgeschlagen – Ware zurück im Inventar.", "#ef9a9a");
                        }
                        refresh();
                        reload();
                      } catch {
                        engine.addItem(shopItem, qty);
                        addToast("Server nicht erreichbar – Ware zurück im Inventar.", "#ef9a9a");
                        refresh();
                      } finally {
                        setBusy(false);
                      }
                    }}>
                    🌐 Für echte Spieler
                  </button>
                )}
              </div>
              {shopItem && (
                <div className="text-xs text-[#9db3a8]">
                  {ITEMS[shopItem]?.name}: Grundwert {ITEMS[shopItem]?.value} Gold · {demandLabel(shopItem)} ·
                  empfohlener Preis ca. {Math.max(1, Math.round((ITEMS[shopItem]?.value ?? 10) * marketDemand(shopItem, todayKey()) * 1.2))} Gold
                </div>
              )}
              {ch.shop.map((offer, idx) => (
                <div key={`offer-${idx}`} className="flex items-center gap-2 rounded-md bg-black/30 px-2.5 py-1.5 text-sm">
                  <span className="flex-1">
                    {ITEMS[offer.itemId]?.icon} {ITEMS[offer.itemId]?.name} ×{offer.qty} · je {offer.price} Gold
                    <span className="text-[#9db3a8]"> · {demandLabel(offer.itemId)}</span>
                  </span>
                  <button type="button" aria-label={`${ITEMS[offer.itemId]?.name} vom Verkaufsstand zurücknehmen`}
                    className="btn-dark min-h-9 rounded-md px-2 text-xs"
                    onClick={() => {
                      s.inventory[offer.itemId] = (s.inventory[offer.itemId] ?? 0) + offer.qty;
                      ch.shop.splice(idx, 1);
                      saveNow();
                      refresh();
                    }}>Zurücknehmen</button>
                </div>
              ))}
              {ch.shop.length > 0 && (
                <button type="button" aria-label="NPC-Kundschaft am Verkaufsstand empfangen"
                  className="btn-gold min-h-10 w-full rounded-md text-sm font-bold"
                  onClick={() => {
                    if (upkeepDue) {
                      addToast("⚠️ Unterhalt überfällig – der Stand ist geschlossen. Zahle den Unterhalt, dann kommt Kundschaft.", "#ef9a9a");
                      return;
                    }
                    let earned = 0;
                    let sold = 0;
                    const visitorBonus = ch.access === "besucher" ? 0.15 : ch.access === "mitarbeiter" ? -0.1 : 0;
                    const repBonus = Math.min(0.2, ch.reputation * 0.005);
                    const sellerBonus = ch.staffMembers.some((m) => m.role === "Verkauf") ? 0.15 : 0;
                    for (const offer of ch.shop) {
                      const value = ITEMS[offer.itemId]?.value ?? 10;
                      const demand = marketDemand(offer.itemId, todayKey());
                      const fairPrice = value * demand * 1.6;
                      const ratio = offer.price / Math.max(1, fairPrice);
                      const chance = Math.max(0.05, Math.min(0.95,
                        0.8 - (ratio - 0.6) * 0.7 + visitorBonus + repBonus + sellerBonus));
                      if (Math.random() < chance && offer.qty > 0) {
                        const n = Math.min(offer.qty, 1 + Math.floor(Math.random() * (demand > 1.2 ? 8 : 5)));
                        offer.qty -= n;
                        sold += n;
                        earned += n * offer.price;
                      }
                    }
                    ch.shop = ch.shop.filter((o) => o.qty > 0);
                    if (earned > 0) {
                      s.gold += earned;
                      s.goldEarned += earned;
                      ch.salesGold += earned;
                      ch.reputation += 1;
                      addToast(`🛒 Kundschaft war da: ${sold} Stück verkauft, +${earned} Gold! (NPC-Kunden simuliert – Nachfrage, Ruf und Zugang beeinflussen den Verkauf.)`, "#ffe082");
                      engine.sound("pickup");
                    } else {
                      addToast("Heute keine Kundschaft – Preise an der Nachfrage ausrichten oder Zugang auf „Besucher“ stellen.", "#cfe0d4");
                    }
                    saveNow();
                    refresh();
                  }}>
                  🛒 Kundschaft empfangen (NPC-Kunden)
                </button>
              )}
            </>
          )}
        </div>
      )}

      {/* Haus-Shops & Besuche echter Spieler */}
      {token && (
        <>
          <div className="game-font mt-4 font-bold text-[#a5d6a7]">🌐 Berufshäuser echter Spieler besuchen & einkaufen</div>
          {plotsQuery.isLoading && <div className="text-sm text-[#9db3a8]" role="status">Lade Berufshäuser …</div>}
          {serverPlots.filter((p: any) => !p.mine).length === 0 && !plotsQuery.isLoading && (
            <div className="text-xs text-[#9db3a8]">Noch kein anderer Spieler hat ein Berufshaus auf dem Server – du kannst der Erste sein.</div>
          )}
          {serverPlots.filter((p: any) => !p.mine).map((p: any) => {
            const plot = CRAFT_PLOTS.find((pl) => pl.id === p.plotId);
            const pr = CRAFT_HOUSE_PROFESSIONS.find((x) => x.id === p.profession);
            return (
              <div key={p.plotId} className="mt-1.5 flex flex-wrap items-center gap-2 rounded-md bg-black/30 px-2.5 py-1.5 text-sm">
                <span className="flex-1">
                  {pr?.icon} {p.houseName || `Berufshaus von ${p.ownerChar}`} · {p.ownerChar} · {pr?.label} Stufe {p.stage}/4 · {plot?.city}
                  <span className="text-[#9db3a8]">
                    {" "}· Zugang: {p.access === "besucher" ? "👋 offen" : p.access === "mitarbeiter" ? "🧑‍🏭 nur Mitarbeiter" : "🔒 privat"}
                    {p.myRole ? ` · deine Rechte: ${p.myRole}` : ""}
                  </span>
                </span>
                {plot && (
                  <button type="button" aria-label={`Berufshaus von ${p.ownerChar} besuchen (hinreisen)`}
                    className="btn-dark min-h-9 rounded-md px-2 text-xs"
                    onClick={() => { close(); engine.teleportTo(plot.x, plot.z - 9, p.houseName || `Berufshaus von ${p.ownerChar}`); }}>
                    Besuchen
                  </button>
                )}
              </div>
            );
          })}
          {(shopQuery.data?.offers ?? []).length > 0 && (
            <div className="mt-2 flex flex-col gap-1">
              <div className="text-xs font-bold text-[#cfe0d4]">Angebote in Haus-Shops:</div>
              {(shopQuery.data?.offers ?? []).map((o: any) => {
                const plot = CRAFT_PLOTS.find((pl) => pl.id === o.plotId);
                const total = o.price * o.qty;
                return (
                  <div key={o.id} className="flex flex-wrap items-center gap-2 rounded-md bg-black/30 px-2.5 py-1.5 text-sm">
                    <span className="flex-1">
                      {ITEMS[o.itemId]?.icon} {o.itemName} ×{o.qty} · je {o.price} Gold ({total} gesamt)
                      <span className="text-[#9db3a8]"> · {o.mine ? "dein Angebot" : `von ${o.sellerChar}`} · {plot?.city}
                        {!o.canEnter && !o.mine ? " · 🔒 kein Zutritt" : ""}</span>
                    </span>
                    {o.mine ? (
                      <button type="button" aria-label={`Eigenes Haus-Angebot zurücknehmen: ${o.itemName}`}
                        className="btn-dark min-h-9 rounded-md px-2 text-xs" disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          try {
                            const res = await api.cancelHouseShopOffer({ sessionToken: token, id: o.id });
                            if (res.ok) {
                              engine.addItem(res.itemId, res.qty);
                              addToast(`Angebot zurückgenommen: ${res.qty}× ${ITEMS[res.itemId]?.name ?? res.itemId} zurück im Inventar.`, "#a8e6ff");
                              saveNow();
                              refresh();
                            } else addToast(res.error, "#ef9a9a");
                            reload();
                          } catch {
                            addToast("Server nicht erreichbar.", "#ef9a9a");
                          } finally {
                            setBusy(false);
                          }
                        }}>Zurücknehmen</button>
                    ) : (
                      <button type="button" aria-label={`${o.itemName} von ${o.sellerChar} kaufen für ${total} Gold`}
                        className="btn-gold min-h-9 rounded-md px-2 text-xs font-bold" disabled={busy || !o.canEnter}
                        onClick={async () => {
                          if (s.gold < total) { addToast(`Dafür brauchst du ${total} Gold – du hast ${s.gold}.`, "#ef9a9a"); return; }
                          setBusy(true);
                          try {
                            const res = await api.buyHouseShopOffer({ sessionToken: token, id: o.id, buyerChar: s.name });
                            if (res.ok) {
                              s.gold -= res.total;
                              s.goldSpent += res.total;
                              s.tradesDone += 1;
                              engine.addItem(res.itemId, res.qty);
                              addToast(`🌐 Gekauft im Berufshaus von ${o.sellerChar}: ${res.qty}× ${res.itemName} für ${res.total} Gold.`, "#a5d6a7");
                              engine.sound("pickup");
                              saveNow();
                              refresh();
                            } else addToast(res.error || "Kauf fehlgeschlagen.", "#ef9a9a");
                            reload();
                          } catch {
                            addToast("Server nicht erreichbar – Kauf nicht ausgeführt.", "#ef9a9a");
                          } finally {
                            setBusy(false);
                          }
                        }}>Kaufen ({total} Gold)</button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Auftragsbrett echter Spieler */}
          <div className="game-font mt-4 font-bold text-[#a5d6a7]">📋 Auftragsbrett echter Spieler</div>
          <div className="text-xs leading-relaxed text-[#cfe0d4]">
            Stelle einen Auftrag ein (Gold wird hinterlegt) oder liefere Ware für andere
            Handwerker-Kunden. Alle Berufe sind verbunden: Schmiede brauchen Lederriemen,
            Köche brauchen Bretter – kauft euch gegenseitig die Rohstoffe ab.
            NPC-Aufträge gibt es zusätzlich am Handwerker-Auftragsbrett (Crafting-Menü).
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <select aria-label="Ware für deinen Auftrag wählen" value={orderItem}
              onChange={(e) => { setOrderItem(e.target.value); setOrderPrice(""); }}
              className="min-h-10 flex-1 rounded-md border border-[#3a4a42] bg-black/40 px-2 text-sm text-[#e8dcc0]">
              {ORDERABLE_ITEMS.map((id) => (
                <option key={id} value={id}>{ITEMS[id]?.icon} {ITEMS[id]?.name}</option>
              ))}
            </select>
            <input aria-label="Auftragsmenge" value={orderQty} inputMode="numeric"
              onChange={(e) => setOrderQty(e.target.value.replace(/[^0-9]/g, "").slice(0, 3))}
              className="min-h-10 w-16 rounded-md border border-[#3a4a42] bg-black/40 px-2 text-sm text-[#e8dcc0]" />
            <input aria-label="Preis pro Stück in Gold"
              value={orderPrice || String(Math.max(1, Math.round((ITEMS[orderItem]?.value ?? 10) * marketDemand(orderItem, todayKey()) * 1.4)))}
              inputMode="numeric"
              onChange={(e) => setOrderPrice(e.target.value.replace(/[^0-9]/g, "").slice(0, 7))}
              className="min-h-10 w-24 rounded-md border border-[#3a4a42] bg-black/40 px-2 text-sm text-[#e8dcc0]" />
            <button type="button" aria-label="Auftrag am Auftragsbrett einstellen" disabled={busy}
              className="btn-gold min-h-10 rounded-md px-3 text-sm font-bold"
              onClick={async () => {
                const qty = Math.max(1, Math.floor(Number(orderQty) || 1));
                const pricePer = Math.max(1, Math.floor(Number(orderPrice) ||
                  Math.round((ITEMS[orderItem]?.value ?? 10) * marketDemand(orderItem, todayKey()) * 1.4)));
                const total = qty * pricePer;
                if (s.gold < total) { addToast(`Auftrag hinterlegt ${total} Gold – du hast ${s.gold}.`, "#ef9a9a"); return; }
                setBusy(true);
                s.gold -= total;
                s.goldSpent += total;
                try {
                  const res = await api.postCraftOrder({
                    sessionToken: token, buyerChar: s.name, itemId: orderItem,
                    itemName: ITEMS[orderItem]?.name ?? orderItem, qty, pricePer,
                  });
                  if (res.ok) {
                    addToast(`📋 Auftrag eingestellt: ${qty}× ${ITEMS[orderItem]?.name} für je ${pricePer} Gold (${total} hinterlegt). Echte Handwerker können jetzt liefern.`, "#a5d6a7");
                    saveNow();
                  } else {
                    s.gold += total;
                    s.goldSpent -= total;
                    addToast(res.error || "Auftrag fehlgeschlagen – Gold zurück.", "#ef9a9a");
                  }
                  refresh();
                  reload();
                } catch {
                  s.gold += total;
                  s.goldSpent -= total;
                  addToast("Server nicht erreichbar – Gold zurück.", "#ef9a9a");
                  refresh();
                } finally {
                  setBusy(false);
                }
              }}>
              Auftrag einstellen
            </button>
          </div>
          <div className="text-xs text-[#9db3a8]">
            {ITEMS[orderItem]?.name}: Grundwert {ITEMS[orderItem]?.value} Gold · {demandLabel(orderItem)}
          </div>
          {ordersQuery.isLoading && <div className="text-sm text-[#9db3a8]" role="status">Lade Aufträge …</div>}
          <div className="mt-1.5 flex flex-col gap-1">
            {(ordersQuery.data?.orders ?? []).map((o: any) => {
              const total = o.pricePer * o.qty;
              const have = s.inventory[o.itemId] ?? 0;
              return (
                <div key={o.id} className="flex flex-wrap items-center gap-2 rounded-md bg-black/30 px-2.5 py-1.5 text-sm">
                  <span className="flex-1">
                    {ITEMS[o.itemId]?.icon} {o.qty}× {o.itemName} · je {o.pricePer} Gold ({total} gesamt)
                    <span className="text-[#9db3a8]">
                      {" "}· {o.mine ? "dein Auftrag" : `von ${o.buyerChar}`}
                      {o.status === "fulfilled" ? ` · ✅ geliefert von ${o.fulfillerChar}${o.itemsClaimed ? " (abgeholt)" : ""}` : ""}
                      {o.status === "open" && !o.mine ? ` · du hast ${have}` : ""}
                    </span>
                  </span>
                  {o.status === "open" && o.mine && (
                    <button type="button" aria-label={`Eigenen Auftrag zurücknehmen: ${o.itemName}`}
                      className="btn-dark min-h-9 rounded-md px-2 text-xs" disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        try {
                          const res = await api.cancelCraftOrder({ sessionToken: token, id: o.id });
                          if (res.ok) {
                            s.gold += res.refund;
                            s.goldEarned += res.refund;
                            addToast(`Auftrag zurückgenommen: ${res.refund} Gold zurück.`, "#a8e6ff");
                            saveNow();
                            refresh();
                          } else addToast(res.error, "#ef9a9a");
                          reload();
                        } catch {
                          addToast("Server nicht erreichbar.", "#ef9a9a");
                        } finally {
                          setBusy(false);
                        }
                      }}>Zurücknehmen</button>
                  )}
                  {o.status === "open" && !o.mine && (
                    <button type="button" aria-label={`Auftrag liefern: ${o.qty} mal ${o.itemName} an ${o.buyerChar}`}
                      className="btn-gold min-h-9 rounded-md px-2 text-xs font-bold" disabled={busy || have < o.qty}
                      onClick={async () => {
                        setBusy(true);
                        s.inventory[o.itemId] = have - o.qty;
                        try {
                          const res = await api.fulfillCraftOrder({
                            sessionToken: token, id: o.id, fulfillerChar: s.name,
                          });
                          if (res.ok) {
                            if (ch) {
                              ch.ordersDone += 1;
                              ch.reputation += 3;
                            }
                            addToast(`📋 Auftrag geliefert: ${res.qty}× ${ITEMS[res.itemId]?.name ?? res.itemId} an ${o.buyerChar}. Auszahlung ${res.total} Gold oben abholen!`, "#a5d6a7");
                            engine.sound("levelup");
                            saveNow();
                          } else {
                            engine.addItem(o.itemId, o.qty);
                            addToast(res.error || "Lieferung fehlgeschlagen – Ware zurück.", "#ef9a9a");
                          }
                          refresh();
                          reload();
                        } catch {
                          engine.addItem(o.itemId, o.qty);
                          addToast("Server nicht erreichbar – Ware zurück im Inventar.", "#ef9a9a");
                          refresh();
                        } finally {
                          setBusy(false);
                        }
                      }}>
                      {have < o.qty ? `Liefern (fehlen ${o.qty - have})` : `Liefern (+${Math.floor(total * 0.95)} Gold)`}
                    </button>
                  )}
                </div>
              );
            })}
            {(ordersQuery.data?.orders ?? []).length === 0 && !ordersQuery.isLoading && (
              <div className="text-xs text-[#9db3a8]">Keine offenen Aufträge – stelle den ersten ein oder warte auf Kunden.</div>
            )}
          </div>
        </>
      )}

      <div className="mt-3 text-[11px] leading-relaxed text-[#9db3a8]">
        Ehrlich: Besitz, Rechte, Haus-Shop-Käufe und Aufträge echter Spieler laufen über
        den Server (atomar, kein Doppelkauf/Doppelbesitz). Gold/Waren liegen im
        Charakter-Spielstand, NPC-Kundschaft und Mitarbeiter-NPCs sind simuliert.
        Besucher siehst du als echte Spieler in der Welt; gemeinsames Produzieren in
        Echtzeit und Betreten fremder Innenräume braucht den Dedicated Server (UE5-Stufe).
      </div>
    </div>
  );
}
