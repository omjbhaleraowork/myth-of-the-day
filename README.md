# Myth of the Day

A small, static "Myth of the Day" website: one legend from world mythology featured each day, plus an archive to browse. Built with plain HTML/CSS/JS so it's easy to host for free and cheap to maintain.

## What's included

- **Today's myth** — the homepage picks a featured myth automatically (rotates daily based on the date).
- **Archive** — browse all stories, filter by culture/origin.
- **Story pages** — full retelling, a takeaway, and source note.
- **About page** — includes a simple plan for growing and monetizing the site.
- **Easy content** — all stories live in `myths.js`. Add a new entry and it shows up automatically.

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

## Notes

- The "daily" myth is chosen deterministically from the date, so it works on a static host with no backend.
- Customize the contact email in `index.html` (`hello@example.com`).
- Replace the Amazon search link with your own affiliate link when ready.
