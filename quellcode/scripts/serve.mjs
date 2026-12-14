// Kleiner statischer Server für den lokalen Test (bun run dev).
// Serviert dist/ auf http://localhost:4173 – ohne eigenen Auralis-Server,
// das Spiel läuft dann lokal im Browser (Accounts/Charaktere lokal,
// Firebase-Spiegel + Cloud-Overlay wie auf GitHub Pages).
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const port = Number(process.env.PORT ?? 4173);

Bun.serve({
  port,
  async fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname === "/" ? "/index.html" : url.pathname;
    const file = Bun.file(join(dist, path));
    if (await file.exists()) return new Response(file);
    return new Response("Nicht gefunden", { status: 404 });
  },
});

console.log(`Auralis läuft lokal: http://localhost:${port}`);
