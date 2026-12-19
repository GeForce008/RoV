// Auralis – Einstiegspunkt (Quellcode-Modul, Stufe 22/23, v2.3).
// Produktion von boses & GeForce008.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { debugLog, installDebugLog } from "./game/debuglog";
import { GAME_VERSION } from "./game/sponsors";
import { EDITOR_VERSION, EDITOR_VERSION_NUMMER, hasEditorMarker, isEditorAppLocation } from "./game/editorBoot";
import "./theme.css";

// Hotfix 28.3: Versions-Heartbeat sofort senden (nicht erst nach
// 5 s Bündelung) – so steht im Launcher-Log immer, welche
// Spielversion wirklich geladen wurde (Pages-Verzögerung sichtbar).
installDebugLog();
// Stufe 41: Editor- und Spiel-Version getrennt loggen + Fenstertitel
// setzen (Desktop-App/WebView übernimmt document.title).
const IS_EDITOR = isEditorAppLocation(window.location.pathname, window.location.search, hasEditorMarker(window, document));
document.title = IS_EDITOR ? `Auralis – Welt-Editor v${EDITOR_VERSION_NUMMER}` : "Auralis – MMORPG";
debugLog("START", IS_EDITOR
  ? `Editor geladen: Welt-Editor ${EDITOR_VERSION} (unabhängig vom Spiel ${GAME_VERSION}), Origin=${window.location.origin}`
  : `Spiel geladen: ${GAME_VERSION}, Origin=${window.location.origin}`);

const queryClient = new QueryClient();

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("missing #root element");
}

createRoot(rootEl).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
