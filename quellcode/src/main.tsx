// Auralis – Einstiegspunkt (Quellcode-Modul, Stufe 22/23, v2.3).
// Produktion von Boses.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { debugLog, installDebugLog } from "./game/debuglog";
import "./theme.css";

// Stufe 28.2: Debug-Log ab App-Start (Lade-Fehler inklusive).
installDebugLog();
debugLog("START", "App geladen");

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
