/**
 * Myth of the Day - Cloudflare Worker (SSR layer in front of static assets).
 *
 * Why: the SPA's hash routes (#/myth/...) are invisible to search engines.
 * This Worker server-renders real, crawlable URLs -
 *   /                  homepage with today's myth in HTML
 *   /myth/<id>/        story page (title, meta, canonical, JSON-LD, full text)
 *   /archive/          all stories linked with clean URLs
 *   /about/            about page
 *   /random/           302 to a random story
 *   /sitemap.xml       generated from myths.json
 *   /robots.txt
 * and falls back to the static assets (index.html template, JS, CSS, lang
 * packs) for everything else. The browser app (app.js) understands the
 * clean pathname routes as well as the legacy hash routes, so navigation,
 * the language switcher, and story ambience all keep working.
 *
 * Data: worker/myths.json is generated from myths.js by
 * scripts/sync-worker-data.mjs - run it after editing myths.js.
 */
import MYTHS from "./myths.json" with { type: "json" };

const SITE = "https://mythoftheday.in";
// IndexNow key (public by design - served at /<key>.txt for verification).
const INDEXNOW_KEY = "d4a826631344472dba228764542a0b5a";
const REDIRECT_HOSTS = new Set(["www.mythoftheday.in", "myth-of-the-day.pages.dev"]);

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function mythUrl(id) {
  return `${SITE}/myth/${encodeURIComponent(id)}/`;
}

function dailyMyth() {
  const d = new Date();
  const dayNumber = Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / 86400000);
  return MYTHS[((dayNumber % MYTHS.length) + MYTHS.length) % MYTHS.length];
}

function mythCard(m) {
  return (
    `<a class="myth-card" href="/myth/${encodeURIComponent(m.id)}/">` +
    `<div class="myth-card-top"><span class="myth-card-origin">${esc(m.origin)} Mythology</span></div>` +
    `<h3 class="myth-card-title">${esc(m.title)}</h3>` +
    `<p class="myth-card-summary">${esc(m.summary)}</p>` +
    `<div class="myth-card-footer"><span>${esc(m.readTime)}</span><span class="myth-card-cta">Read &rarr;</span></div></a>`
  );
}

function storyJsonLd(m) {
  const data = [
    {
      "@type": "Article",
      headline: m.title,
      description: m.summary,
      inLanguage: "en",
      author: { "@type": "Organization", name: "Myth of the Day", url: SITE + "/" },
      publisher: { "@type": "Organization", name: "Myth of the Day", url: SITE + "/" },
      mainEntityOfPage: mythUrl(m.id),
      about: { "@type": "Thing", name: `${m.origin} mythology` },
      articleBody: m.story.join("\n\n"),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
        { "@type": "ListItem", position: 2, name: "Archive", item: SITE + "/archive/" },
        { "@type": "ListItem", position: 3, name: m.title, item: mythUrl(m.id) },
      ],
    },
  ];
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function homeHtml() {
  const daily = dailyMyth();
  const others = MYTHS.filter((m) => m.id !== daily.id).slice(-3).reverse();
  return (
    `<section class="hero"><div class="hero-main">` +
    `<p class="section-label hero-kicker">A daily journey into legend</p>` +
    `<h1 class="hero-title">Timeless stories.<br><span class="title-accent">One each day.</span></h1>` +
    `<p class="hero-lead">Short, original retellings of myths from around the world—gods, tricksters, heroes, and the truths they carried.</p>` +
    `</div></section>` +
    `<section aria-labelledby="today-heading"><article class="featured-card">` +
    `<div class="featured-art"><div class="art-top">` +
    `<p class="art-origin">${esc(daily.origin)} Mythology</p>` +
    `<h2 class="art-title" id="today-heading">${esc(daily.title)}</h2>` +
    `<p class="art-region">${esc(daily.region)}</p></div>` +
    `<div class="art-bottom"><span>${esc(daily.theme)}</span><span>${esc(daily.readTime)}</span></div></div>` +
    `<div class="featured-body"><p class="card-label">Today's myth</p>` +
    `<p class="featured-summary">${esc(daily.summary)}</p>` +
    `<p class="featured-excerpt">${esc(daily.story[0])}</p>` +
    `<p><a class="btn-read" href="/myth/${encodeURIComponent(daily.id)}/">Read the story <span aria-hidden="true">&rarr;</span></a></p>` +
    `</div></article></section>` +
    `<section class="section-block" aria-labelledby="more-heading">` +
    `<div class="section-head"><div class="section-head-left"><p class="section-label">The archive</p>` +
    `<h2 class="section-title" id="more-heading">More legends to explore</h2></div>` +
    `<a class="section-link" href="/archive/">View all stories</a></div>` +
    `<div class="myth-grid">${others.map(mythCard).join("")}</div></section>`
  );
}

function mythHtml(m) {
  const index = MYTHS.findIndex((x) => x.id === m.id);
  const prev = index > 0 ? MYTHS[index - 1] : null;
  const next = index < MYTHS.length - 1 ? MYTHS[index + 1] : null;
  const related = MYTHS.filter((x) => x.id !== m.id && x.origin === m.origin)
    .concat(MYTHS.filter((x) => x.id !== m.id && x.origin !== m.origin))
    .slice(0, 2);
  let nav = `<nav class="story-nav" aria-label="More stories">`;
  nav += prev
    ? `<a class="story-nav-link prev" href="/myth/${encodeURIComponent(prev.id)}/"><span class="story-nav-label">&larr; Previous</span><span class="story-nav-title">${esc(prev.title)}</span></a>`
    : "<span></span>";
  nav += next
    ? `<a class="story-nav-link next" href="/myth/${encodeURIComponent(next.id)}/"><span class="story-nav-label">Next &rarr;</span><span class="story-nav-title">${esc(next.title)}</span></a>`
    : "";
  nav += "</nav>";
  return (
    `<article class="story-page">` +
    `<div class="breadcrumb"><a class="back-link" href="/archive/"><span aria-hidden="true">&larr;</span> Back to archive</a></div>` +
    `<header class="story-header">` +
    `<p class="section-label story-origin">${esc(m.origin)} &middot; ${esc(m.region)}</p>` +
    `<h1 class="story-title">${esc(m.title)}</h1>` +
    `<p class="story-summary">${esc(m.summary)}</p>` +
    `<div class="story-meta"><span class="meta-pill">${esc(m.theme)}</span><span>${esc(m.readTime)}</span></div>` +
    `</header>` +
    `<div class="story-body">${m.story.map((p) => `<p>${esc(p)}</p>`).join("")}</div>` +
    `<aside class="story-moral" aria-label="The takeaway"><span class="story-moral-label">The takeaway</span><p>${esc(m.moral)}</p></aside>` +
    `<p class="story-source">${esc(m.sourceNote)} Retelling written for this project.</p>` +
    nav +
    `<section class="section-block more-stories" aria-labelledby="more-stories-heading">` +
    `<div class="section-head"><div class="section-head-left"><p class="section-label">Keep exploring</p>` +
    `<h2 class="section-title" id="more-stories-heading">More legends</h2></div>` +
    `<a class="section-link" href="/random/">Surprise me <span aria-hidden="true">&rarr;</span></a></div>` +
    `<div class="myth-grid">${related.map(mythCard).join("")}</div></section>` +
    `</article>`
  );
}

function archiveHtml() {
  return (
    `<div class="page-head"><p class="section-label">The archive</p>` +
    `<h1 class="page-title">Every legend, in one place.</h1>` +
    `<p class="page-intro">Browse myths from cultures around the world. Each one is a short, original retelling of a public-domain story.</p></div>` +
    `<div class="myth-grid">${MYTHS.map(mythCard).join("")}</div>`
  );
}

function aboutHtml() {
  return (
    `<div class="about-page"><p class="section-label">About</p>` +
    `<h1 class="page-title">Stories that outlived empires.</h1>` +
    `<p class="page-intro">Myth of the Day is a small place to pause and read one legend from world mythology—retold simply, with respect for where it came from.</p>` +
    `<div class="about-content">` +
    `<div class="about-block"><h2>Why myths?</h2><p>Myths are how people made sense of fear, love, power, nature, and death long before textbooks existed. They are old, but they are not dusty—the questions inside them are still ours.</p><p>This site exists to make those stories easy to discover, one bite-sized read at a time.</p></div>` +
    `<div class="about-block"><h2>How it works</h2><p>Each day the homepage features a different myth. You can also browse the full archive by culture, or hit Random when you want a surprise.</p><p>Every retelling here is written originally for this project and inspired by public-domain mythic traditions.</p></div>` +
    `<div class="about-block"><h2>A note on the stories</h2><p>These are short retellings, not academic translations. The goal is to keep the heart of each story clear and readable while honoring its roots.</p></div>` +
    `<div class="about-block about-callout"><h2>Share a legend</h2><p>Know a myth from your culture, family, or childhood? Send it to us. We read every submission and may feature selected stories on the site (with credit, if you want).</p>` +
    `<p style="margin-top:18px;"><a class="btn-read" href="https://forms.gle/JWvRCdUQ729AjEUw8" target="_blank" rel="noopener noreferrer">Send your story</a></p></div>` +
    `</div></div>`
  );
}

function privacyHtml() {
  return (
    `<div class="about-page"><p class="section-label">Privacy</p>` +
    `<h1 class="page-title">Privacy Policy</h1>` +
    `<p class="page-intro">Last updated: December 2026. Myth of the Day is a free mythology story website at mythoftheday.in, operated by the Myth of the Day project. Contact: mythofthedayforyou@gmail.com.</p>` +
    `<div class="about-content">` +
    `<div class="about-block"><h2>What we collect</h2><p>Reading stories on this site requires no account and sets no tracking cookies of our own. When you visit, our hosting provider (Cloudflare) processes standard technical information such as pages visited, browser/device type, country, and referring site, in aggregate form, to operate and secure the site and understand readership.</p></div>` +
    `<div class="about-block"><h2>Analytics</h2><p>We use Cloudflare Web Analytics, a cookieless measurement service, to see aggregate visit counts, most-read stories, and referrers. It does not build advertising profiles.</p></div>` +
    `<div class="about-block"><h2>Fonts and external links</h2><p>Text fonts are loaded from Google Fonts. Stories link to external services (for example a Google Form for submissions and our Pinterest profile); those services have their own privacy policies, and this policy does not cover them.</p></div>` +
    `<div class="about-block"><h2>Story submissions</h2><p>If you send us a story suggestion by email or form, we use it only to review and possibly publish a retelling, with credit when requested. We do not sell personal information.</p></div>` +
    `<div class="about-block"><h2>Your choices</h2><p>To ask what information we hold about you, or to request correction or deletion, email mythofthedayforyou@gmail.com and we will respond.</p></div>` +
    `</div></div>`
  );
}

function notFoundHtml() {
  return (
    `<div class="story-page"><p class="section-label">Not found</p>` +
    `<h1 class="page-title">This story wandered off the map.</h1>` +
    `<p class="page-intro">The myth you're looking for doesn't exist (yet). Explore the archive for tales that do.</p>` +
    `<p style="margin-top:28px;"><a class="btn-read" href="/archive/">Browse the archive</a></p></div>`
  );
}

function sitemapXml() {
  const urls = [
    `${SITE}/`,
    `${SITE}/archive/`,
    ...MYTHS.map((m) => mythUrl(m.id)),
    `${SITE}/about/`,
    `${SITE}/privacy/`,
  ];
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => `  <url><loc>${esc(u)}</loc></url>`).join("\n") +
    "\n</urlset>\n"
  );
}

const ROBOTS_TXT = `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;

async function renderPage(env, request, { title, description, canonical, html, jsonLd, cacheSeconds }) {
  const templateRes = await env.ASSETS.fetch(new Request(new URL("/index.html", request.url)));
  let doc = await templateRes.text();
  doc = doc.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  doc = doc.replace(
    /<meta name="description" content="[^"]*">/,
    `<meta name="description" content="${esc(description)}">`
  );
  doc = doc.replace(/<link rel="canonical"[^>]*>\n?/g, "");
  const headExtra =
    `<link rel="canonical" href="${esc(canonical)}">\n` +
    `<meta property="og:type" content="article">\n` +
    `<meta property="og:site_name" content="Myth of the Day">\n` +
    `<meta property="og:title" content="${esc(title)}">\n` +
    `<meta property="og:description" content="${esc(description)}">\n` +
    `<meta property="og:url" content="${esc(canonical)}">\n` +
    `<meta name="twitter:card" content="summary">\n` +
    `<meta name="twitter:title" content="${esc(title)}">\n` +
    `<meta name="twitter:description" content="${esc(description)}">\n` +
    `<meta name="robots" content="index, follow">\n` +
    (jsonLd ? `<script type="application/ld+json">${jsonLd}</script>\n` : "");
  doc = doc.replace("</head>", `${headExtra}</head>`);
  doc = doc.replace(/<main([^>]*)>[\s\S]*?<\/main>/, (_m, attrs) => `<main${attrs}>${html}</main>`);
  return new Response(doc, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": `public, max-age=${cacheSeconds}, stale-while-revalidate=86400`,
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Canonical host: apex only (www and the old pages.dev host 301 here).
    if (REDIRECT_HOSTS.has(url.hostname)) {
      return Response.redirect(`${SITE}${url.pathname}${url.search}`, 301);
    }

    const path = url.pathname;

    if (path === `/${INDEXNOW_KEY}.txt`) {
      return new Response(INDEXNOW_KEY, {
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=86400" },
      });
    }

    if (path === "/robots.txt") {
      return new Response(ROBOTS_TXT, {
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
      });
    }
    if (path === "/sitemap.xml") {
      return new Response(sitemapXml(), {
        headers: {
          "content-type": "application/xml; charset=utf-8",
          "cache-control": "public, max-age=3600",
        },
      });
    }
    if (path === "/random/") {
      const pick = MYTHS[Math.floor(Math.random() * MYTHS.length)];
      return Response.redirect(`${SITE}/myth/${encodeURIComponent(pick.id)}/`, 302);
    }

    // Clean page URLs end in "/"; files (app.js, styles.css, ...) do not.
    const lastSegment = path.split("/").pop();
    if (path !== "/" && !path.endsWith("/") && !lastSegment.includes(".")) {
      return Response.redirect(`${SITE}${path}/${url.search}`, 301);
    }

    if (path === "/") {
      const daily = dailyMyth();
      return renderPage(env, request, {
        title: "Myth of the Day — Daily Legends from World Mythology",
        description:
          "Discover a new legend from world mythology every day. Short, original retellings of timeless stories from Greek, Norse, Egyptian, Indian, and more.",
        canonical: SITE + "/",
        html: homeHtml(),
        jsonLd: storyJsonLd(daily),
        cacheSeconds: 300,
      });
    }

    const mythMatch = path.match(/^\/myth\/([^/]+)\/$/);
    if (mythMatch) {
      const m = MYTHS.find((x) => x.id === decodeURIComponent(mythMatch[1]));
      if (!m) {
        const res = await renderPage(env, request, {
          title: "Story not found — Myth of the Day",
          description: "This myth could not be found. Browse the Myth of the Day archive for world legends.",
          canonical: SITE + "/archive/",
          html: notFoundHtml(),
          cacheSeconds: 300,
        });
        return new Response(res.body, { status: 404, headers: res.headers });
      }
      return renderPage(env, request, {
        title: `${m.title} — Myth of the Day`,
        description: `${m.summary} ${m.moral}`,
        canonical: mythUrl(m.id),
        html: mythHtml(m),
        jsonLd: storyJsonLd(m),
        cacheSeconds: 300,
      });
    }

    if (path === "/archive/") {
      return renderPage(env, request, {
        title: "Archive — Myth of the Day",
        description:
          "Browse every legend in the Myth of the Day archive — short, original retellings of myths from Greek, Norse, Egyptian, Indian, Japanese, and more traditions.",
        canonical: SITE + "/archive/",
        html: archiveHtml(),
        cacheSeconds: 300,
      });
    }

    if (path === "/about/") {
      return renderPage(env, request, {
        title: "About — Myth of the Day",
        description:
          "Myth of the Day is a small place to pause and read one legend from world mythology each day — original retellings of public-domain myths.",
        canonical: SITE + "/about/",
        html: aboutHtml(),
        cacheSeconds: 300,
      });
    }

    if (path === "/privacy/") {
      return renderPage(env, request, {
        title: "Privacy Policy — Myth of the Day",
        description:
          "How Myth of the Day handles privacy: no accounts or tracking cookies, cookieless Cloudflare Web Analytics, and how to contact us about your data.",
        canonical: SITE + "/privacy/",
        html: privacyHtml(),
        cacheSeconds: 300,
      });
    }

    // Unknown clean URL -> branded 404 (only for extension-less paths).
    if (!lastSegment.includes(".")) {
      const res = await renderPage(env, request, {
        title: "Not found — Myth of the Day",
        description: "This page could not be found. Browse the Myth of the Day archive for world legends.",
        canonical: SITE + "/",
        html: notFoundHtml(),
        cacheSeconds: 300,
      });
      return new Response(res.body, { status: 404, headers: res.headers });
    }

    // Static assets (JS, CSS, lang packs, images).
    return env.ASSETS.fetch(request);
  },
};
