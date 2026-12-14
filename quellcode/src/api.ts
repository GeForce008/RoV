// ─────────────────────────────────────────────────────────────────────────────
// Auralis – Client für die Server-Aktionen (Quellcode-Modul, Stufe 22/23).
//
// In der Hauptversion beantwortet der Auralis-Server diese Aufrufe
// (siehe server/src/actions.ts). Auf GitHub Pages / in der Download-Version
// gibt es keinen Server: Der Aufruf schlägt fehl, und das Spiel fällt
// automatisch auf lokale Accounts/Charaktere im Browser zurück
// (plus Firebase-Spiegel und Cloud-Overlay, siehe README.md).
//
// Protokoll für einen eigenen Server: POST an ./actions mit
// JSON-Body { "action": "<Name>", "args": { ... } }.
// Antwort: das Ergebnis als JSON (oder { "result": <Ergebnis> }).
// Fehler: HTTP-Status != 200 oder { "error": "<Meldung>" }.
// ─────────────────────────────────────────────────────────────────────────────

/** Alle Server-Aktionen (Definitionen: server/src/actions.ts). */
export const ACTION_NAMES = [
  "registerAccount",
  "loginAccount",
  "validateSession",
  "logoutAccount",
  "changePassword",
  "deleteAccount",
  "listCharacters",
  "loadCharacter",
  "saveCharacter",
  "deleteCharacter",
  "presenceHeartbeat",
  "listOnlinePlayers",
  "presenceOffline",
  "getOnlineHub",
  "searchPlayers",
  "sendFriendRequest",
  "respondFriendRequest",
  "removeFriend",
  "createOnlineGuild",
  "joinOnlineGuild",
  "leaveOnlineGuild",
  "createGroupListing",
  "deleteGroupListing",
  "listMarketListings",
  "createMarketListing",
  "buyMarketListing",
  "cancelMarketListing",
  "claimMarketPayout",
  "postChatMessage",
  "listChatMessages",
  "listCraftPlots",
  "claimCraftPlot",
  "syncCraftHouse",
  "releaseCraftPlot",
  "grantPlotAccess",
  "revokePlotAccess",
  "listHouseShop",
  "createHouseShopOffer",
  "buyHouseShopOffer",
  "cancelHouseShopOffer",
  "listCraftOrders",
  "postCraftOrder",
  "fulfillCraftOrder",
  "cancelCraftOrder",
  "claimCraftOrderItems",
  "claimCraftPayouts",
] as const;

export type ActionName = (typeof ACTION_NAMES)[number];

// Die Argument- und Antwortformen stehen in den Zod-Schemas in
// server/src/actions.ts; der Client bleibt hier bewusst schlank.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ActionFn = (args?: Record<string, unknown>) => Promise<any>;

/** Stufe 29: Lokale Version (Launcher/GitHub Pages/Datei) hat keinen
 *  Server – gar nicht erst pollen (Log: /actions-404 alle paar Sekunden).
 *  Sofort werfen, Aufrufer nutzt den lokalen Fallback wie bisher. */
export function isLocalMode(): boolean {
  try {
    const h = window.location.hostname;
    return window.location.protocol === "file:" || h === "127.0.0.1" || h === "localhost" || h === "::1" || h.endsWith(".github.io");
  } catch { return false; }
}

async function callAction(action: string, args: Record<string, unknown>): Promise<unknown> {
  if (isLocalMode()) throw new Error(`Server-Aktion ${action}: lokale Version ohne Server`);
  const res = await fetch("./actions", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action, args }),
  });
  if (!res.ok) {
    throw new Error(`Server-Aktion ${action} fehlgeschlagen (HTTP ${res.status})`);
  }
  const data: unknown = await res.json();
  if (data && typeof data === "object" && "result" in data) {
    return (data as { result: unknown }).result;
  }
  return data;
}

/**
 * api.registerAccount({ username, email, password, legacyCharIds }) usw.
 * Wirft, wenn kein Server erreichbar ist – der Aufrufer entscheidet dann
 * über den lokalen Fallback (siehe serverReachable() in App.tsx).
 */
export const api: Record<ActionName, ActionFn> = new Proxy(
  {} as Record<ActionName, ActionFn>,
  {
    get(_target, prop) {
      if (typeof prop !== "string") return undefined;
      return (args: Record<string, unknown> = {}) => callAction(prop, args);
    },
  },
);
