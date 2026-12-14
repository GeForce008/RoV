// Auralis – Einstiegspunkt (Quellcode-Modul, Stufe 22/23, v2.3).
// Produktion von Boses.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { debugLog, installDebugLog } from "./game/debuglog";
import { GAME_VERSION } from "./game/sponsors";
import "./theme.css";

// Hotfix 28.3: Versions-Heartbeat sofort senden (nicht erst nach
// 5 s Bündelung) – so steht im Launcher-Log immer, welche
// Spielversion wirklich geladen wurde (Pages-Verzögerung sichtbar).
installDebugLog();
debugLog("START", `Spiel geladen: ${GAME_VERSION}, Origin=${window.location.origin}`);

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
