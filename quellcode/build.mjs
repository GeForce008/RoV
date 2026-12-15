// ─────────────────────────────────────────────────────────────────────────────
// Auralis – Build aus den Quellcode-Modulen (Bun-Bundler + Tailwind).
//
//   bun run build               → dist/index.html + dist/main.js + dist/main.css
//   bun run build:einzeldatei   → dist/auralis-einzeldatei.html (alles in einer
//                                 Datei, so wie bisher stufe-<N>.html)
//
// WICHTIG (KI-ANLEITUNG.md im Repo-Root): Die gebaute Einzeldatei ist noch
// NICHT die Live-Version. Vor dem Veröffentlichen als index.html müssen
// Cloud-Overlay (tools/cloud-overlay.js, Marker __auralisCloud, genau
// einmal vor </body>) und Performance-Patches (tools/perf-patch.mjs)
// angewendet und die Tests aus der Checkliste gefahren werden.
// Sprachausgabe ist pausiert (erst zum Schluss wieder einbauen).
// Die Live-index.html im Repo-Root niemals blind überschreiben.
// ─────────────────────────────────────────────────────────────────────────────

import tailwind from "bun-plugin-tailwind";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const einzeldatei = process.argv.includes("--einzeldatei");

const result = await Bun.build({
  entrypoints: [join(root, "src/main.tsx")],
  outdir: join(root, "dist"),
  target: "browser",
  format: "esm",
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [tailwind, {
    // Stufe 31 (WebGPU): "three" auf den WebGPU-Build umleiten, damit
    // nicht WebGLRenderer UND WebGPURenderer im Bundle landen (~150 KB
    // Ersparnis). three/webgpu exportiert alles aus three außer den
    // reinen WebGL-Teilen (WebGLRenderer/ShaderChunk/...), die Auralis
    // nicht mehr nutzt; Kernklassen sind identisch (three.core.js).
    name: "three-webgpu-alias",
    setup(build) {
      build.onResolve({ filter: /^three$/ }, () => ({
        path: join(root, "node_modules/three/build/three.webgpu.js"),
      }));
    },
  }, {
    // Stufe 24: JPG-Texturen als Data-URI einbetten (Bun-dataurl-Loader
    // liefert hier leere Strings, deshalb eigenes Plugin).
    name: "jpg-dataurl",
    setup(build) {
      build.onLoad({ filter: /\.jpg$/ }, async (args) => {
        const buf = await readFile(args.path);
        return { contents: `export default "data:image/jpeg;base64,${buf.toString("base64")}";`, loader: "js" };
      });
    },
  }],
});

if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}

const template = await readFile(join(root, "index.html"), "utf8");
await mkdir(join(root, "dist"), { recursive: true });

if (!einzeldatei) {
  const html = template
    .replace("<!--AURALIS-STYLE-->", '<link rel="stylesheet" href="./main.css" />')
    .replace("<!--AURALIS-SCRIPT-->", '<script type="module" src="./main.js"></script>');
  await writeFile(join(root, "dist/index.html"), html);
  console.log("Build fertig: dist/index.html (+ main.js, main.css)");
} else {
  const js = await readFile(join(root, "dist/main.js"), "utf8");
  const css = await readFile(join(root, "dist/main.css"), "utf8");
  const html = template
    .replace("<!--AURALIS-STYLE-->", `<style>\n${css}\n</style>`)
    .replace(
      "<!--AURALIS-SCRIPT-->",
      `<script type="module">\n${js.replaceAll("</script>", "<\\/script>")}\n</script>`,
    );
  await writeFile(join(root, "dist/auralis-einzeldatei.html"), html);
  console.log(
    `Einzeldatei fertig: dist/auralis-einzeldatei.html (${(html.length / 1024 / 1024).toFixed(2)} MB)`,
  );
  console.log(
    "Vor Live-Veröffentlichung: Cloud-Overlay + Performance-Patches anwenden, Tests fahren (KI-ANLEITUNG.md).",
  );
}
