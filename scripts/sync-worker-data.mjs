// Syncs the browser MYTHS array (myths.js, the single source of truth)
// into worker/myths.json for the Cloudflare Worker, and regenerates the
// static sitemap.xml / robots.txt fallbacks served when the Worker is not
// in front (e.g. the legacy Pages deployment).
//
// Run after editing myths.js:  node scripts/sync-worker-data.mjs
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const SITE = "https://mythoftheday.in";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const code = readFileSync(join(root, "myths.js"), "utf8");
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
for (const f of ["index.html", "app.js", "i18n.js", "myths.js", "story-scenes.js", "styles.css", "sitemap.xml", "robots.txt"]) {
  cpSync(join(root, f), join(staging, f));
}
cpSync(join(root, "lang"), join(staging, "lang"), { recursive: true });

console.log(`Synced ${myths.length} myths -> worker/myths.json, sitemap.xml, robots.txt, worker-assets/`);
