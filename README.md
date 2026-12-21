# Myth of the Day

A small, static "Myth of the Day" website: one legend from world mythology featured each day, plus an archive to browse. Built with plain HTML/CSS/JS so it's easy to host for free and cheap to maintain.

## What's included

- **Today's myth** — the homepage picks a featured myth automatically (rotates daily based on the date).
- **Archive** — browse all stories, filter by culture/origin.
- **Story pages** — full retelling, a takeaway, and source note.
- **About page** — includes a simple plan for growing and monetizing the site.
- **Easy content** — all stories live in `myths.js`. Add a new entry and it shows up automatically.
- **Story ambience** — each story page has a subtle, story-specific gold/black animated background (canvas) that reflects that myth’s action.
- **Languages** — a header language switcher (English, हिन्दी, मराठी, Español) with complete story translations; only story text changes, the site stays English. See [Languages](#languages).

## Run locally

Because the site is static, you can open `index.html` directly, or serve the folder with any static server.

Examples:

```bash
# Python
python -m http.server 8000

# Node (if you have npx)
npx serve .
```

Then open `http://localhost:8000`.

## Add a new myth

Open `myths.js` and add a new object to the `MYTHS` array:

```js
{
  id: "unique-slug",
  title: "Myth Title",
  origin: "Greek",
  region: "Ancient Greece",
  theme: "Courage & Wit",
  readTime: "2 min read",
  summary: "One-line teaser.",
  story: [
    "Paragraph one...",
    "Paragraph two..."
  ],
  moral: "A short takeaway.",
  sourceNote: "Inspired by ... (public domain)."
}
```

Tips:
- Use a unique `id` (lowercase, hyphens). It becomes the URL: `#/myth/your-id`.
- Write **original retellings**. Base them on public-domain myths, not copyrighted translations.
- Keep stories short (2–3 min) so they're easy to read daily.

## Languages

The header has a language selector. Switching the language translates **story content only** — the site itself (nav, buttons, headings, About page, footer, dates, labels) always stays in English. Currently all 17 stories are translated into:

| Code | Language | Pack file |
| --- | --- | --- |
| `en` | English (source) | `myths.js` |
| `hi` | हिन्दी | `lang/hi.js` |
| `mr` | मराठी | `lang/mr.js` |
| `es` | Español | `lang/es.js` |

What changes when a reader picks another language:
- Story title, summary, region, theme, body paragraphs, moral, and source note — in the featured story, story archive cards, story pages, previous/next links, and related stories.
- The browser-tab title stays in English (it is part of the site chrome).

How it behaves:
- A visitor's choice is saved in `localStorage` (`motd_lang`).
- With no saved choice, the site follows the browser language if it is supported.
- You can force a language with a link: `?lang=hi` or `?lang=es` (e.g. `https://mythoftheday.in/?lang=hi#/myth/odin-eye`).
- The page stays `lang="en"`; translated story elements get their own `lang` / `dir` attributes so fonts, screen readers, and text direction are correct for the story text.

### Add another language

1. Copy `lang/es.js` to `lang/<code>.js`.
2. Replace the 17 `myths` entries. Keep the myth ids (`prometheus-fire`, etc.) unchanged and do not add `origin`. Translate only the story fields: `title`, `region`, `theme`, `summary`, `story` (array of paragraphs), `moral`, and `sourceNote`.
3. Register the language in `i18n.js`:
   ```js
   { code: "fr", native: "Français", english: "French", locale: "fr-FR", dir: "ltr", file: "lang/fr.js" }
   ```
   Use `dir: "rtl"` for Arabic, Hebrew, Urdu, Persian.
4. For a non-Latin script, add font loading in `index.html` and scoped `[lang="<code>"]` typography rules in `styles.css` (see the Devanagari rules for `hi`/`mr` at the end of `styles.css`).

No other code changes are needed — the selector is built from the `LANGUAGES` list, and packs load on demand, so unused languages cost nothing on page load.

Translation quality policy: every listed language has a full, hand-written translation of all 17 stories. Machine-translated packs are not listed.

## Story ambience

Each story page shows a subtle, fixed gold-on-black animated scene behind the reading column (`story-scenes.js`). Scenes are decorative (aria-hidden), pause when the tab is hidden, and render a still frame when `prefers-reduced-motion` is enabled. A soft vignette keeps the text readable.

- Add/edit a scene: in `story-scenes.js`, add `SCENES["your-myth-id"] = function (ctx, w, h, t) { ... }` (Canvas 2D, `t` is seconds). Unknown ids fall back to `SCENES.__default`.
- The router shows a scene only on `#/myth/<id>` and hides it on other routes.

## How to make money (realistic, low-maintenance)

1. **Affiliate links (easiest to start)**
   - Sign up for Amazon Associates (or a local book affiliate program).
   - Replace the "Recommended books" link in `index.html` / `app.js` with your affiliate link to a mythology book list.
   - Add a small "Books about this myth" link on story pages for relevant titles.

2. **Display ads (once you have traffic)**
   - Apply to Google AdSense and add the snippet to `index.html`.
   - Keep ads minimal so the reading experience stays good.

3. **Support link**
   - Add a Buy Me a Coffee / Ko-fi link in the support banner and footer.

4. **Digital product (later)**
   - Package your best stories into a PDF/ebook, a classroom pack, or a trivia deck and sell it on Gumroad.

## How to grow (free)

- Share one story daily on social platforms (X, Instagram, TikTok, Pinterest) with a link back.
- Post in relevant communities where it's genuinely welcome (mythology/history groups).
- Use clear page titles (good for search). This project already sets per-story titles.
- Be consistent: a small archive that grows weekly beats a big launch that stops.

## Deploy for free

- **GitHub Pages:** push this folder to a repo and enable Pages.
- **Netlify:** drag-and-drop the `myth-of-the-day` folder.
- **Vercel:** import the repo as a static site.

No build step needed.

## Cloudflare Worker (SEO rendering)

The live site runs on Cloudflare. `worker/index.js` server-renders crawlable
clean URLs (`/myth/<id>/`, `/archive/`, `/about/`, `/sitemap.xml`,
`/robots.txt`) with per-story titles, meta descriptions, canonical/OG tags,
and JSON-LD, then falls back to the static assets in `worker-assets/`.
The browser app still understands the legacy `#/myth/<id>` hash routes.

After editing `myths.js`, regenerate the Worker's data + staged assets:

```powershell
node scripts/sync-worker-data.mjs
```

Deploy with `npx wrangler deploy` (after `npx wrangler login`), then attach
`mythoftheday.in` / `www.mythoftheday.in` to the Worker in the dashboard.
Submit `https://mythoftheday.in/sitemap.xml` in Google Search Console.

## Notes

- The "daily" myth is chosen deterministically from the date, so it works on a static host with no backend.
- Customize the contact email in `index.html` (`hello@example.com`).
- Replace the Amazon search link with your own affiliate link when ready.
