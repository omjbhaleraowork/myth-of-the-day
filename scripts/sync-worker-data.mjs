// Syncs the browser MYTHS array (src/js/myths.js, the single source of truth)
// into worker/myths.json for the Cloudflare Worker, regenerates the static
// sitemap.xml / robots.txt, and stages runtime files into worker-assets/
// (src/ layout: index.html + styles.css at src/, JS in src/js/, per-story
// scenes in src/scenes/, translated packs in lang/).
//
// Run after editing src/js/myths.js:  node scripts/sync-worker-data.mjs
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const SITE = "https://mythoftheday.in";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const code = readFileSync(join(root, "src/js/myths.js"), "utf8");
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(code + "\n;globalThis.__MYTHS = MYTHS;", sandbox);
const myths = sandbox.__MYTHS;
if (!Array.isArray(myths) || myths.length === 0) {
  throw new Error("MYTHS array not found in myths.js");
}

mkdirSync(join(root, "worker"), { recursive: true });
writeFileSync(join(root, "worker", "myths.json"), JSON.stringify(myths, null, 2) + "\n");

const urls = [
  { loc: SITE + "/", changefreq: "daily", priority: "1.0" },
  { loc: SITE + "/archive/", changefreq: "weekly", priority: "0.8" },
  ...myths.map((m) => ({
    loc: `${SITE}/myth/${encodeURIComponent(m.id)}/`,
    changefreq: "monthly",
    priority: "0.7",
  })),
  { loc: SITE + "/about/", changefreq: "monthly", priority: "0.5" },
  { loc: SITE + "/privacy/", changefreq: "yearly", priority: "0.3" },
];
const xml =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls
    .map(
      (u) =>
        `  <url><loc>${u.loc}</loc><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`
    )
    .join("\n") +
  "\n</urlset>\n";
writeFileSync(join(root, "sitemap.xml"), xml);

writeFileSync(
  join(root, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`
);

// Stage only the runtime site files as Worker static assets. The asset
// directory must never be the repo root (it would publish .git/, tooling,
// pin images, etc.). worker-assets/ is generated - see .gitignore.
const staging = join(root, "worker-assets");
rmSync(staging, { recursive: true, force: true });
mkdirSync(staging, { recursive: true });
cpSync(join(root, "src/index.html"), join(staging, "index.html"));
cpSync(join(root, "src/styles.css"), join(staging, "styles.css"));
for (const f of ["favicon.ico", "favicon-32x32.png", "favicon-16x16.png", "apple-touch-icon.png"]) {
  cpSync(join(root, "src", f), join(staging, f));
}
for (const f of ["app.js", "views.js", "share.js", "lang-switch.js", "i18n.js", "myths.js", "scenes.js"]) {
  cpSync(join(root, "src/js", f), join(staging, f));
}
cpSync(join(root, "src/scenes"), join(staging, "scenes"), { recursive: true });
for (const f of ["sitemap.xml", "robots.txt"]) {
  cpSync(join(root, f), join(staging, f));
}
cpSync(join(root, "lang"), join(staging, "lang"), { recursive: true });

console.log(`Synced ${myths.length} myths -> worker/myths.json, sitemap.xml, robots.txt, worker-assets/`);
