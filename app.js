/**
 * Myth of the Day - app.js
 * Simple hash-based router + renderer.
 * Depends on MYTHS from myths.js.
 */
(function () {
  "use strict";

  const app = document.getElementById("app");
  const footerYear = document.getElementById("footer-year");
  if (footerYear) footerYear.textContent = new Date().getFullYear();

  // ---------- Helpers ----------
  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getMythById(id) {
    return MYTHS.find((m) => m.id === id) || null;
  }

  function getMythIndex(id) {
    return MYTHS.findIndex((m) => m.id === id);
  }

  // Deterministic "myth of the day" based on local date.
  function getDailyMyth(date) {
    const d = date || new Date();
    // Days since epoch (local) to rotate daily
    const localMidnight = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const dayNumber = Math.floor(localMidnight.getTime() / 86400000);
    const index = ((dayNumber % MYTHS.length) + MYTHS.length) % MYTHS.length;
    return MYTHS[index];
  }

  function formatLongDate(date) {
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  function originSymbol(origin) {
    const map = {
      Greek: "&#8968;&#9670;&#8971;",
      Norse: "&#10041;",
      Japanese: "&#9788;",
      Egyptian: "&#9788;",
      Indian: "&#10035;",
      Mesopotamian: "&#9733;",
      Mayan: "&#9670;",
      Polynesian: "&#9789;"
    };
    return map[origin] || "&#10022;";
  }

  function mythCard(myth) {
    return (
      '<a class="myth-card" href="#/myth/' + encodeURIComponent(myth.id) + '">' +
        '<div class="myth-card-top">' +
          '<span class="myth-card-origin">' + escapeHTML(myth.origin) + "</span>" +
          '<span class="myth-card-symbol" aria-hidden="true">' + originSymbol(myth.origin) + "</span>" +
        "</div>" +
        '<h3 class="myth-card-title">' + escapeHTML(myth.title) + "</h3>" +
        '<p class="myth-card-summary">' + escapeHTML(myth.summary) + "</p>" +
        '<div class="myth-card-footer">' +
          "<span>" + escapeHTML(myth.readTime) + "</span>" +
          '<span class="myth-card-cta">Read <span aria-hidden="true">&rarr;</span></span>' +
        "</div>" +
      "</a>"
    );
  }

  function pickRandomMyth(excludeId) {
    const pool = MYTHS.filter((m) => m.id !== excludeId);
    const list = pool.length > 0 ? pool : MYTHS;
    return list[Math.floor(Math.random() * list.length)];
  }

  function getRelatedMyths(myth, count) {
    const sameOrigin = MYTHS.filter((m) => m.id !== myth.id && m.origin === myth.origin);
    const others = MYTHS.filter((m) => m.id !== myth.id && m.origin !== myth.origin);
    return sameOrigin.concat(others).slice(0, count);
  }

  function setActiveNav(routeName) {
    document.querySelectorAll(".nav-link[data-route]").forEach((link) => {
      const isActive = link.getAttribute("data-route") === routeName;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }

  function notFound() {
    return (
      '<div class="story-page">' +
        '<p class="section-label">Not found</p>' +
        '<h1 class="page-title">This story wandered off the map.</h1>' +
        '<p class="page-intro">The myth you\'re looking for doesn\'t exist (yet). Explore the archive for tales that do.</p>' +
        '<p style="margin-top:28px;"><a class="btn-read" href="#/archive">Browse the archive <span class="arrow" aria-hidden="true">&rarr;</span></a></p>' +
      "</div>"
    );
  }

  // ---------- Views ----------
  function renderHome() {
    const today = new Date();
    const daily = getDailyMyth(today);
    const others = MYTHS.filter((m) => m.id !== daily.id).slice(0, 3);
    const excerpt = daily.story[0];

    return (
      '<section class="hero">' +
        '<div class="hero-main">' +
          '<p class="section-label hero-kicker">A daily journey into legend</p>' +
          '<h1 class="hero-title">Timeless stories.<br><span class="title-accent">One each day.</span></h1>' +
          '<p class="hero-lead">Short, original retellings of myths from around the world&mdash;gods, tricksters, heroes, and the truths they carried.</p>' +
        "</div>" +
        '<div class="hero-aside">' +
          '<p class="date-display">' + escapeHTML(formatLongDate(today)) + "</p>" +
          '<p class="date-sub">Today\'s legend awaits</p>' +
        "</div>" +
      "</section>" +

      '<section aria-labelledby="today-heading">' +
        '<article class="featured-card">' +
          '<div class="featured-art">' +
            '<div class="art-top">' +
              '<p class="art-origin">' + escapeHTML(daily.origin) + " Mythology</p>" +
              '<span class="art-symbol" aria-hidden="true">' + originSymbol(daily.origin) + "</span>" +
              '<h2 class="art-title" id="today-heading">' + escapeHTML(daily.title) + "</h2>" +
              '<p class="art-region">' + escapeHTML(daily.region) + "</p>" +
            "</div>" +
            '<div class="art-bottom">' +
              '<span><span class="dot" aria-hidden="true"></span>' + escapeHTML(daily.theme) + "</span>" +
              "<span><span class=\"dot\" aria-hidden=\"true\"></span>" + escapeHTML(daily.readTime) + "</span>" +
            "</div>" +
          "</div>" +
          '<div class="featured-body">' +
            '<p class="card-label">Today\'s myth</p>' +
            '<p class="featured-summary">' + escapeHTML(daily.summary) + "</p>" +
            '<p class="featured-excerpt">' + escapeHTML(excerpt) + "</p>" +
            '<div class="card-meta">' +
              "<span>" + escapeHTML(daily.origin) + "</span>" +
              '<span class="meta-sep" aria-hidden="true">&bull;</span>' +
              "<span>" + escapeHTML(daily.theme) + "</span>" +
              '<span class="meta-sep" aria-hidden="true">&bull;</span>' +
              "<span>" + escapeHTML(daily.readTime) + "</span>" +
            "</div>" +
            '<a class="btn-read" href="#/myth/' + encodeURIComponent(daily.id) + '">Read the story <span class="arrow" aria-hidden="true">&rarr;</span></a>' +
          "</div>" +
        "</article>" +
      "</section>" +

      '<section class="section-block" aria-labelledby="more-heading">' +
        '<div class="section-head">' +
          '<div class="section-head-left">' +
            '<p class="section-label">The archive</p>' +
            '<h2 class="section-title" id="more-heading">More legends to explore</h2>' +
          "</div>" +
          '<a class="section-link" href="#/archive">View all stories <span aria-hidden="true">&rarr;</span></a>' +
        "</div>" +
        '<div class="myth-grid">' +
          others.map(mythCard).join("") +
        "</div>" +
      "</section>" +

      '<aside class="support-banner" aria-label="Support">' +
        '<div class="support-banner-text">' +
          "<h3>Love these stories?</h3>" +
          "<p>This is a small independent project. You can support it by sharing a story with a friend, or by grabbing a recommended mythology book.</p>" +
        "</div>" +
        '<div class="support-actions">' +
          '<a class="btn-secondary" href="https://www.amazon.com/s?k=mythology+books" target="_blank" rel="noopener noreferrer">Recommended books</a>' +
          '<a class="btn-ghost" href="#/about">About this project <span aria-hidden="true">&rarr;</span></a>' +
        "</div>" +
      "</aside>"
    );
  }

  function renderArchive(filterOrigin) {
    const origins = Array.from(new Set(MYTHS.map((m) => m.origin)));
    const active = filterOrigin && origins.indexOf(filterOrigin) !== -1 ? filterOrigin : "All";
    const filtered = active === "All" ? MYTHS : MYTHS.filter((m) => m.origin === active);

    const filterButtons = ['<button class="filter-btn' + (active === "All" ? " is-active" : "") + '" data-filter="All" type="button">All</button>']
      .concat(
        origins.map((o) => {
          return (
            '<button class="filter-btn' + (active === o ? " is-active" : "") + '" data-filter="' + escapeHTML(o) + '" type="button">' +
              escapeHTML(o) +
            "</button>"
          );
        })
      )
      .join("");

    return (
      '<div class="archive-header">' +
        '<p class="section-label">The archive</p>' +
        '<h1 class="page-title">Every legend, in one place.</h1>' +
        '<p class="page-intro">Browse myths from cultures around the world. Each one is a short, original retelling of a public-domain story.</p>' +
      "</div>" +
      '<div class="filter-bar" aria-label="Filter by origin">' +
        filterButtons +
      "</div>" +
      '<p class="archive-count">Showing ' + filtered.length + " " + (filtered.length === 1 ? "story" : "stories") +
        (active !== "All" ? " from " + escapeHTML(active) + " mythology" : "") +
      ".</p>" +
      (filtered.length > 0
        ? '<div class="myth-grid">' + filtered.map(mythCard).join("") + "</div>"
        : '<p class="empty-state">No stories found for this filter.</p>')
    );
  }

  function renderMyth(id) {
    const myth = getMythById(id);
    if (!myth) {
      return notFound();
    }

    const index = getMythIndex(id);
    const prev = index > 0 ? MYTHS[index - 1] : null;
    const next = index < MYTHS.length - 1 ? MYTHS[index + 1] : null;
    const related = getRelatedMyths(myth, 2);

    const paragraphs = myth.story
      .map((p) => "<p>" + escapeHTML(p) + "</p>")
      .join("");

    let nav = '<nav class="story-nav" aria-label="More stories">';
    if (prev) {
      nav +=
        '<a class="story-nav-link prev" href="#/myth/' + encodeURIComponent(prev.id) + '">' +
          '<span class="story-nav-label">&larr; Previous</span>' +
          '<span class="story-nav-title">' + escapeHTML(prev.title) + "</span>" +
        "</a>";
    } else {
      nav += '<span></span>';
    }
    if (next) {
      nav +=
        '<a class="story-nav-link next" href="#/myth/' + encodeURIComponent(next.id) + '">' +
          '<span class="story-nav-label">Next &rarr;</span>' +
          '<span class="story-nav-title">' + escapeHTML(next.title) + "</span>" +
        "</a>";
    }
    nav += "</nav>";

    const shareUrl = window.location.origin + window.location.pathname + "#/myth/" + encodeURIComponent(myth.id);
    const shareText = myth.title + " — " + myth.summary;

    return (
      '<article class="story-page">' +
        '<div class="breadcrumb">' +
          '<a class="back-link" href="#/archive"><span aria-hidden="true">&larr;</span> Back to archive</a>' +
        "</div>" +
        '<header class="story-header">' +
          '<p class="section-label story-origin">' + escapeHTML(myth.origin) + " &middot; " + escapeHTML(myth.region) + "</p>" +
          '<h1 class="story-title">' + escapeHTML(myth.title) + "</h1>" +
          '<p class="story-summary">' + escapeHTML(myth.summary) + "</p>" +
          '<div class="story-meta">' +
            '<span class="meta-pill">' + escapeHTML(myth.theme) + "</span>" +
            '<span class="meta-sep" aria-hidden="true">&bull;</span>' +
            "<span>" + escapeHTML(myth.readTime) + "</span>" +
          "</div>" +
        "</header>" +
        '<div class="story-body">' +
          paragraphs +
        "</div>" +
        '<aside class="story-moral" aria-label="Takeaway">' +
          '<span class="story-moral-label">The takeaway</span>' +
          "<p>" + escapeHTML(myth.moral) + "</p>" +
        "</aside>" +
        '<p class="story-source">' + escapeHTML(myth.sourceNote) + " Retelling written for this project.</p>" +

        '<div class="share-bar" aria-label="Share this story">' +
          '<div class="share-bar-text">' +
            '<p class="share-label">Enjoyed this story?</p>' +
            '<p class="share-sub">Share it with someone who loves myths.</p>' +
          "</div>" +
          '<div class="share-actions">' +
            '<button class="btn-secondary share-btn" type="button" id="share-story" data-title="' + escapeHTML(myth.title) + '" data-text="' + escapeHTML(shareText) + '" data-url="' + escapeHTML(shareUrl) + '">Share</button>' +
            '<button class="btn-ghost share-btn" type="button" id="copy-story-link" data-url="' + escapeHTML(shareUrl) + '">Copy link</button>' +
            '<span class="share-status" id="share-status" aria-live="polite"></span>' +
          "</div>" +
        "</div>" +

        nav +

        '<section class="section-block more-stories" aria-labelledby="more-stories-heading">' +
          '<div class="section-head">' +
            '<div class="section-head-left">' +
              '<p class="section-label">Keep exploring</p>' +
              '<h2 class="section-title" id="more-stories-heading">More legends</h2>' +
            "</div>" +
            '<a class="section-link" href="#/random">Surprise me <span aria-hidden="true">&rarr;</span></a>' +
          "</div>" +
          '<div class="myth-grid">' + related.map(mythCard).join("") + "</div>" +
        "</section>" +
      "</article>"
    );
  }

  function renderAbout() {
    return (
      '<div class="about-page">' +
        '<p class="section-label">About</p>' +
        '<h1 class="page-title">Stories that outlived empires.</h1>' +
        '<p class="page-intro">Myth of the Day is a small project that shares one short legend from world mythology every day&mdash;retold simply, with respect for where it came from.</p>' +

        '<div class="about-content">' +
          '<div class="about-block">' +
            "<h2>Why myths?</h2>" +
            "<p>Myths are how people made sense of fear, love, power, nature, and death long before textbooks existed. They are old, but they are not dusty&mdash;the questions inside them are still ours.</p>" +
            "<p>This site exists to make those stories easy to discover, one bite-sized read at a time.</p>" +
          "</div>" +

          '<div class="about-block">' +
            "<h2>How it works</h2>" +
            "<p>Each day the homepage features a different myth. You can also browse the full archive by culture and read at your own pace.</p>" +
            "<p>Every retelling here is written originally for this project and based on public-domain mythic traditions.</p>" +
          "</div>" +

          '<div class="about-block">' +
            "<h2>How this can make money (the plan)</h2>" +
            "<p>This site is built to be low-maintenance and easy to grow. A few honest ways it can earn a small, consistent income:</p>" +
            "<ul>" +
              "<li><strong>Affiliate links</strong> &mdash; recommend mythology books or courses (e.g., Amazon Associates) and earn a small commission per sale.</li>" +
              "<li><strong>Display ads</strong> &mdash; add a light ad network (like Google AdSense) once traffic grows.</li>" +
              "<li><strong>Support/donations</strong> &mdash; a &ldquo;Buy me a coffee&rdquo; or Ko-fi link for readers who want to support the project.</li>" +
              "<li><strong>Digital product</strong> &mdash; sell a themed bundle later (e.g., a printable mythology guide or a quiz pack).</li>" +
            "</ul>" +
          "</div>" +

          '<div class="about-block about-callout">' +
            "<h2>How to grow it (free)</h2>" +
            "<ul>" +
              "<li>Post one story a day on social media with a link back to the site.</li>" +
              "<li>Add a new myth to the archive every week (consistency matters more than volume).</li>" +
              "<li>Share in history/mythology communities (Reddit, Discord, forums) where it&rsquo;s genuinely useful.</li>" +
              "<li>Use clear titles so people can find stories through search (e.g., &ldquo;Prometheus steals fire &ndash; Greek myth&rdquo;).</li>" +
            "</ul>" +
          "</div>" +

          '<div class="about-block">' +
            "<h2>Add your own myths</h2>" +
            "<p>The stories live in <code>myths.js</code>. To add one, copy an existing entry, give it a unique <code>id</code>, and write your own retelling. The site will pick it up automatically.</p>" +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  // ---------- Router ----------
  let lastMythId = null;

  function parseHash() {
    const hash = window.location.hash || "#/";
    const cleaned = hash.replace(/^#\/?/, "");
    const parts = cleaned.split("/").filter(Boolean);
    return parts;
  }

  function route() {
    const parts = parseHash();
    let html = "";
    let routeName = "home";
    let title = "Myth of the Day — Daily Legends from World Mythology";

    if (parts.length === 0) {
      html = renderHome();
      routeName = "home";
    } else if (parts[0] === "archive") {
      html = renderArchive(currentFilter);
      routeName = "archive";
      title = "Archive — Myth of the Day";
    } else if (parts[0] === "random") {
      const pick = pickRandomMyth(lastMythId);
      window.location.hash = "#/myth/" + encodeURIComponent(pick.id);
      return;
    } else if (parts[0] === "myth" && parts[1]) {
      const myth = getMythById(parts[1]);
      html = renderMyth(parts[1]);
      routeName = "home"; // keep nav neutral; story belongs to the collection
      if (myth) {
        title = myth.title + " — Myth of the Day";
        lastMythId = myth.id;
      } else {
        title = "Story not found — Myth of the Day";
      }
    } else if (parts[0] === "about") {
      html = renderAbout();
      routeName = "about";
      title = "About — Myth of the Day";
    } else {
      html = notFound();
      routeName = "home";
      title = "Not found — Myth of the Day";
    }

    app.innerHTML = html;
    document.title = title;
    setActiveNav(routeName);
    scrollToTop();
    wireArchiveFilters();
    wireShareButtons();
  }

  // ---------- Archive filter handling ----------
  let currentFilter = "All";

  function wireArchiveFilters() {
    const buttons = app.querySelectorAll(".filter-btn[data-filter]");
    if (!buttons.length) return;
    buttons.forEach((btn) => {
      btn.addEventListener("click", function () {
        currentFilter = btn.getAttribute("data-filter") || "All";
        // Re-render archive in place
        const parts = parseHash();
        if (parts[0] === "archive") {
          app.innerHTML = renderArchive(currentFilter);
          document.title = "Archive — Myth of the Day";
          setActiveNav("archive");
          wireArchiveFilters();
          // keep scroll position near filters on filter change
          const filterBar = app.querySelector(".filter-bar");
          if (filterBar) {
            const top = filterBar.getBoundingClientRect().top + window.scrollY - 100;
            window.scrollTo({ top: Math.max(0, top), left: 0, behavior: "auto" });
          }
        }
      });
    });
  }

  // ---------- Share buttons ----------
  function wireShareButtons() {
    const shareBtn = document.getElementById("share-story");
    const copyBtn = document.getElementById("copy-story-link");
    const status = document.getElementById("share-status");

    function showStatus(msg) {
      if (!status) return;
      status.textContent = msg;
      window.clearTimeout(showStatus._t);
      showStatus._t = window.setTimeout(function () {
        status.textContent = "";
      }, 2200);
    }

    async function copyText(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "absolute";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    }

    if (shareBtn) {
      shareBtn.addEventListener("click", async function () {
        const title = shareBtn.getAttribute("data-title") || "Myth of the Day";
        const text = shareBtn.getAttribute("data-text") || "";
        const url = shareBtn.getAttribute("data-url") || window.location.href;
        if (navigator.share) {
          try {
            await navigator.share({ title: title, text: text, url: url });
            showStatus("Shared.");
            return;
          } catch (err) {
            // user cancelled or share failed; fall back to copy
          }
        }
        try {
          await copyText(url);
          showStatus("Link copied!");
        } catch (err) {
          showStatus("Could not copy link.");
        }
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", async function () {
        const url = copyBtn.getAttribute("data-url") || window.location.href;
        try {
          await copyText(url);
          showStatus("Link copied!");
        } catch (err) {
          showStatus("Could not copy link.");
        }
      });
    }
  }

  // ---------- Init ----------
  window.addEventListener("hashchange", route);
  route();
})();
