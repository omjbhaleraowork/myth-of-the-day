/**
 * Myth of the Day - app.js
 * Simple hash-based router + renderer.
 * Depends on MYTHS (myths.js) and MOTD (i18n.js).
 */
(function () {
  "use strict";

  var app = document.getElementById("app");
  var footerYear = document.getElementById("footer-year");
  if (footerYear) footerYear.textContent = new Date().getFullYear();

  function t(key, vars) { return MOTD.t(key, vars); }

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
    return MOTD.getMyth(id);
  }

  function getMythIndex(id) {
    return MYTHS.findIndex(function (m) { return m.id === id; });
  }

  // lang/dir attributes for translated story elements only (empty in English).
  // Site chrome stays English, so it inherits the page's lang="en".
  function storyLang(langMyth) {
    var code = MOTD.getLanguage();
    if (code === "en" || !langMyth || !MOTD.hasMythTranslation(langMyth.id)) return "";
    var info = MOTD.getLanguageMeta(code) || {};
    return ' lang="' + escapeHTML(code) + '" dir="' + escapeHTML(info.dir || "ltr") + '"';
  }

  // Deterministic "myth of the day" based on local date.
  function getDailyMyth(date) {
    var d = date || new Date();
    var localMidnight = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var dayNumber = Math.floor(localMidnight.getTime() / 86400000);
    var index = ((dayNumber % MYTHS.length) + MYTHS.length) % MYTHS.length;
    return MOTD.getMyth(MYTHS[index].id);
  }

  function originSymbol(origin) {
    var map = {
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
      '<a class="myth-card" href="/myth/' + encodeURIComponent(myth.id) + '/">' +
        '<div class="myth-card-top">' +
          '<span class="myth-card-origin">' + escapeHTML(MOTD.originLabel(myth.origin)) + "</span>" +
          '<span class="myth-card-symbol" aria-hidden="true">' + originSymbol(myth.origin) + "</span>" +
        "</div>" +
        '<h3 class="myth-card-title"' + storyLang(myth) + ">" + escapeHTML(myth.title) + "</h3>" +
        '<p class="myth-card-summary"' + storyLang(myth) + ">" + escapeHTML(myth.summary) + "</p>" +
        '<div class="myth-card-footer">' +
          "<span>" + escapeHTML(MOTD.readTime(myth)) + "</span>" +
          '<span class="myth-card-cta">' + escapeHTML(t("card.read")) + ' <span aria-hidden="true">&rarr;</span></span>' +
        "</div>" +
      "</a>"
    );
  }

  function pickRandomMyth(excludeId) {
    var pool = MYTHS.filter(function (m) { return m.id !== excludeId; });
    var list = pool.length > 0 ? pool : MYTHS;
    return MOTD.getMyth(list[Math.floor(Math.random() * list.length)].id);
  }

  function getRelatedMyths(myth, count) {
    var sameOrigin = MYTHS.filter(function (m) { return m.id !== myth.id && m.origin === myth.origin; });
    var others = MYTHS.filter(function (m) { return m.id !== myth.id && m.origin !== myth.origin; });
    return sameOrigin.concat(others).slice(0, count).map(function (m) { return MOTD.getMyth(m.id); });
  }

  function setActiveNav(routeName) {
    document.querySelectorAll(".nav-link[data-route]").forEach(function (link) {
      var isActive = link.getAttribute("data-route") === routeName;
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

  function emailLink(subject) {
    return "https://mail.google.com/mail/?view=cm&fs=1&to=mythofthedayforyou@gmail.com&su=" +
      encodeURIComponent(subject);
  }

  function notFound() {
    return (
      '<div class="story-page">' +
        '<p class="section-label">' + escapeHTML(t("notfound.label")) + "</p>" +
        '<h1 class="page-title">' + escapeHTML(t("notfound.title")) + "</h1>" +
        '<p class="page-intro">' + escapeHTML(t("notfound.text")) + "</p>" +
        '<p style="margin-top:28px;"><a class="btn-read" href="/archive/">' + escapeHTML(t("notfound.browse")) + ' <span class="arrow" aria-hidden="true">&rarr;</span></a></p>' +
      "</div>"
    );
  }

  // ---------- Views ----------
  function renderHome() {
    var today = new Date();
    var daily = getDailyMyth(today);
    var others = MYTHS
      .filter(function (m) { return m.id !== daily.id; })
      .slice(-3)
      .reverse()
      .map(function (m) { return MOTD.getMyth(m.id); });
    var excerpt = daily.story[0];

    return (
      '<section class="hero">' +
        '<div class="hero-main">' +
          '<p class="section-label hero-kicker">' + escapeHTML(t("home.kicker")) + "</p>" +
          '<h1 class="hero-title">' + escapeHTML(t("home.titleA")) + '<br><span class="title-accent">' + escapeHTML(t("home.titleB")) + "</span></h1>" +
          '<p class="hero-lead">' + escapeHTML(t("home.lead")) + "</p>" +
        "</div>" +
        '<div class="hero-aside">' +
          '<p class="date-display">' + escapeHTML(MOTD.formatDate(today)) + "</p>" +
          '<p class="date-sub">' + escapeHTML(t("home.dateSub")) + "</p>" +
        "</div>" +
      "</section>" +

      '<section aria-labelledby="today-heading">' +
        '<article class="featured-card">' +
          '<div class="featured-art">' +
            '<div class="art-top">' +
              '<p class="art-origin">' + escapeHTML(t("meta.originMythology", { origin: MOTD.originLabel(daily.origin) })) + "</p>" +
              '<span class="art-symbol" aria-hidden="true">' + originSymbol(daily.origin) + "</span>" +
              '<h2 class="art-title" id="today-heading"' + storyLang(daily) + ">" + escapeHTML(daily.title) + "</h2>" +
              '<p class="art-region"' + storyLang(daily) + ">" + escapeHTML(daily.region) + "</p>" +
            "</div>" +
            '<div class="art-bottom">' +
              '<span><span class="dot" aria-hidden="true"></span><span' + storyLang(daily) + ">" + escapeHTML(daily.theme) + "</span></span>" +
              "<span><span class=\"dot\" aria-hidden=\"true\"></span>" + escapeHTML(MOTD.readTime(daily)) + "</span>" +
            "</div>" +
          "</div>" +
          '<div class="featured-body">' +
            '<p class="card-label">' + escapeHTML(t("home.todayLabel")) + "</p>" +
            '<p class="featured-summary"' + storyLang(daily) + ">" + escapeHTML(daily.summary) + "</p>" +
            '<p class="featured-excerpt"' + storyLang(daily) + ">" + escapeHTML(excerpt) + "</p>" +
            '<div class="card-meta">' +
              "<span>" + escapeHTML(MOTD.originLabel(daily.origin)) + "</span>" +
              '<span class="meta-sep" aria-hidden="true">&bull;</span>' +
              "<span" + storyLang(daily) + ">" + escapeHTML(daily.theme) + "</span>" +
              '<span class="meta-sep" aria-hidden="true">&bull;</span>' +
              "<span>" + escapeHTML(MOTD.readTime(daily)) + "</span>" +
            "</div>" +
            '<a class="btn-read" href="/myth/' + encodeURIComponent(daily.id) + '/">' + escapeHTML(t("home.readStory")) + ' <span class="arrow" aria-hidden="true">&rarr;</span></a>' +
          "</div>" +
        "</article>" +
      "</section>" +

      '<section class="section-block" aria-labelledby="more-heading">' +
        '<div class="section-head">' +
          '<div class="section-head-left">' +
            '<p class="section-label">' + escapeHTML(t("home.archiveLabel")) + "</p>" +
            '<h2 class="section-title" id="more-heading">' + escapeHTML(t("home.moreTitle")) + "</h2>" +
          "</div>" +
          '<a class="section-link" href="/archive/">' + escapeHTML(t("home.viewAll")) + ' <span aria-hidden="true">&rarr;</span></a>' +
        "</div>" +
        '<div class="myth-grid">' +
          others.map(mythCard).join("") +
        "</div>" +
      "</section>" +

      '<aside class="support-banner" aria-label="' + escapeHTML(t("home.shareStory")) + '">' +
        '<div class="support-banner-text">' +
          "<h3>" + escapeHTML(t("home.supportTitle")) + "</h3>" +
          "<p>" + escapeHTML(t("home.supportText")) + "</p>" +
        "</div>" +
        '<div class="support-actions">' +
          '<a class="btn-secondary" href="https://forms.gle/JWvRCdUQ729AjEUw8" target="_blank" rel="noopener noreferrer">' + escapeHTML(t("home.shareStory")) + "</a>" +
          '<a class="btn-ghost" href="' + emailLink(t("site.submitSubject")) + '" target="_blank" rel="noopener noreferrer">' + escapeHTML(t("home.emailUs")) + ' <span aria-hidden="true">&rarr;</span></a>' +
          '<span class="email-note">mythofthedayforyou@gmail.com</span>' +
        "</div>" +
      "</aside>"
    );
  }

  function renderArchive(filterOrigin) {
    var origins = Array.from(new Set(MYTHS.map(function (m) { return m.origin; })));
    var active = filterOrigin && origins.indexOf(filterOrigin) !== -1 ? filterOrigin : "All";
    var filtered = (active === "All" ? MYTHS : MYTHS.filter(function (m) { return m.origin === active; }))
      .map(function (m) { return MOTD.getMyth(m.id); });

    var filterButtons = ['<button class="filter-btn' + (active === "All" ? " is-active" : "") + '" data-filter="All" type="button">' + escapeHTML(t("archive.all")) + "</button>"]
      .concat(
        origins.map(function (o) {
          return (
            '<button class="filter-btn' + (active === o ? " is-active" : "") + '" data-filter="' + escapeHTML(o) + '" type="button">' +
              escapeHTML(MOTD.originLabel(o)) +
            "</button>"
          );
        })
      )
      .join("");

    var countText = active === "All"
      ? t("archive.showing", { count: filtered.length, stories: t(filtered.length === 1 ? "archive.story" : "archive.stories") })
      : t("archive.showingFrom", { count: filtered.length, stories: t(filtered.length === 1 ? "archive.story" : "archive.stories"), origin: MOTD.originLabel(active) });

    return (
      '<div class="archive-header">' +
        '<p class="section-label">' + escapeHTML(t("archive.label")) + "</p>" +
        '<h1 class="page-title">' + escapeHTML(t("archive.title")) + "</h1>" +
        '<p class="page-intro">' + escapeHTML(t("archive.intro")) + "</p>" +
      "</div>" +
      '<div class="filter-bar" aria-label="' + escapeHTML(t("archive.filterAria")) + '">' +
        filterButtons +
      "</div>" +
      '<p class="archive-count">' + escapeHTML(countText) + "</p>" +
      (filtered.length > 0
        ? '<div class="myth-grid">' + filtered.map(mythCard).join("") + "</div>"
        : '<p class="empty-state">' + escapeHTML(t("archive.empty")) + "</p>")
    );
  }

  function renderMyth(id) {
    var myth = getMythById(id);
    if (!myth) {
      return notFound();
    }

    var index = getMythIndex(id);
    var prev = index > 0 ? MOTD.getMyth(MYTHS[index - 1].id) : null;
    var next = index < MYTHS.length - 1 ? MOTD.getMyth(MYTHS[index + 1].id) : null;
    var related = getRelatedMyths(myth, 2);

    var paragraphs = myth.story
      .map(function (p) { return "<p>" + escapeHTML(p) + "</p>"; })
      .join("");

    var nav = '<nav class="story-nav" aria-label="' + escapeHTML(t("story.relatedAria")) + '">';
    if (prev) {
      nav +=
        '<a class="story-nav-link prev" href="/myth/' + encodeURIComponent(prev.id) + '/">' +
          '<span class="story-nav-label">&larr; ' + escapeHTML(t("story.prev")) + "</span>" +
          '<span class="story-nav-title"' + storyLang(prev) + ">" + escapeHTML(prev.title) + "</span>" +
        "</a>";
    } else {
      nav += "<span></span>";
    }
    if (next) {
      nav +=
        '<a class="story-nav-link next" href="/myth/' + encodeURIComponent(next.id) + '/">' +
          '<span class="story-nav-label">' + escapeHTML(t("story.next")) + ' &rarr;</span>' +
          '<span class="story-nav-title"' + storyLang(next) + ">" + escapeHTML(next.title) + "</span>" +
        "</a>";
    }
    nav += "</nav>";

    var shareUrl = window.location.origin + "/myth/" + encodeURIComponent(myth.id) + "/";
    var shareText = myth.title + " — " + myth.summary;

    return (
      '<article class="story-page">' +
        '<div class="breadcrumb">' +
          '<a class="back-link" href="/archive/"><span aria-hidden="true">&larr;</span> ' + escapeHTML(t("story.back")) + "</a>" +
        "</div>" +
        '<header class="story-header">' +
          '<p class="section-label story-origin">' + escapeHTML(MOTD.originLabel(myth.origin)) + " &middot; <span" + storyLang(myth) + ">" + escapeHTML(myth.region) + "</span></p>" +
          '<h1 class="story-title"' + storyLang(myth) + ">" + escapeHTML(myth.title) + "</h1>" +
          '<p class="story-summary"' + storyLang(myth) + ">" + escapeHTML(myth.summary) + "</p>" +
          '<div class="story-meta">' +
            '<span class="meta-pill"' + storyLang(myth) + ">" + escapeHTML(myth.theme) + "</span>" +
            '<span class="meta-sep" aria-hidden="true">&bull;</span>' +
            "<span>" + escapeHTML(MOTD.readTime(myth)) + "</span>" +
          "</div>" +
        "</header>" +
        '<div class="story-body"' + storyLang(myth) + ">" +
          paragraphs +
        "</div>" +
        '<aside class="story-moral" aria-label="' + escapeHTML(t("story.takeaway")) + '">' +
          '<span class="story-moral-label">' + escapeHTML(t("story.takeaway")) + "</span>" +
          "<p" + storyLang(myth) + ">" + escapeHTML(myth.moral) + "</p>" +
        "</aside>" +
        '<p class="story-source"><span' + storyLang(myth) + ">" + escapeHTML(myth.sourceNote) + "</span> " + escapeHTML(t("story.retelling")) + "</p>" +

        '<div class="share-bar" aria-label="' + escapeHTML(t("story.shareAria")) + '">' +
          '<div class="share-bar-text">' +
            '<p class="share-label">' + escapeHTML(t("story.shareTitle")) + "</p>" +
            '<p class="share-sub">' + escapeHTML(t("story.shareSub")) + "</p>" +
          "</div>" +
          '<div class="share-actions">' +
            '<button class="btn-secondary share-btn" type="button" id="share-story" data-title="' + escapeHTML(myth.title) + '" data-text="' + escapeHTML(shareText) + '" data-url="' + escapeHTML(shareUrl) + '">' + escapeHTML(t("story.share")) + "</button>" +
            '<button class="btn-ghost share-btn" type="button" id="copy-story-link" data-url="' + escapeHTML(shareUrl) + '">' + escapeHTML(t("story.copy")) + "</button>" +
            '<span class="share-status" id="share-status" aria-live="polite"></span>' +
          "</div>" +
        "</div>" +

        nav +

        '<section class="section-block more-stories" aria-labelledby="more-stories-heading">' +
          '<div class="section-head">' +
            '<div class="section-head-left">' +
              '<p class="section-label">' + escapeHTML(t("story.keepExploring")) + "</p>" +
              '<h2 class="section-title" id="more-stories-heading">' + escapeHTML(t("story.more")) + "</h2>" +
            "</div>" +
            '<a class="section-link" href="/random/">' + escapeHTML(t("story.surprise")) + ' <span aria-hidden="true">&rarr;</span></a>' +
          "</div>" +
          '<div class="myth-grid">' + related.map(mythCard).join("") + "</div>" +
        "</section>" +
      "</article>"
    );
  }

  function renderAbout() {
    return (
      '<div class="about-page">' +
        '<p class="section-label">' + escapeHTML(t("about.label")) + "</p>" +
        '<h1 class="page-title">' + escapeHTML(t("about.title")) + "</h1>" +
        '<p class="page-intro">' + escapeHTML(t("about.intro")) + "</p>" +

        '<div class="about-content">' +
          '<div class="about-block">' +
            "<h2>" + escapeHTML(t("about.whyTitle")) + "</h2>" +
            "<p>" + escapeHTML(t("about.why1")) + "</p>" +
            "<p>" + escapeHTML(t("about.why2")) + "</p>" +
          "</div>" +

          '<div class="about-block">' +
            "<h2>" + escapeHTML(t("about.howTitle")) + "</h2>" +
            "<p>" + escapeHTML(t("about.how1")) + "</p>" +
            "<p>" + escapeHTML(t("about.how2")) + "</p>" +
          "</div>" +

          '<div class="about-block">' +
            "<h2>" + escapeHTML(t("about.noteTitle")) + "</h2>" +
            "<p>" + escapeHTML(t("about.note1")) + "</p>" +
          "</div>" +

          '<div class="about-block about-callout">' +
            "<h2>" + escapeHTML(t("about.shareTitle")) + "</h2>" +
            "<p>" + escapeHTML(t("about.shareText")) + "</p>" +
            '<p style="margin-top:18px; display:flex; gap:14px; flex-wrap:wrap;">' +
              '<a class="btn-read" href="https://forms.gle/JWvRCdUQ729AjEUw8" target="_blank" rel="noopener noreferrer">' + escapeHTML(t("about.send")) + ' <span class="arrow" aria-hidden="true">&rarr;</span></a>' +
              '<a class="btn-ghost" href="' + emailLink(t("site.submitSubject")) + '" target="_blank" rel="noopener noreferrer">' + escapeHTML(t("about.emailUs")) + ' <span aria-hidden="true">&rarr;</span></a>' +
              '<span class="email-note">mythofthedayforyou@gmail.com</span>' +
            "</p>" +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  function renderPrivacy() {
    return (
      '<div class="about-page">' +
        '<p class="section-label">Privacy</p>' +
        '<h1 class="page-title">Privacy Policy</h1>' +
        '<p class="page-intro">Last updated: December 2026. Myth of the Day is a free mythology story website at mythoftheday.in, operated by the Myth of the Day project. Contact: mythofthedayforyou@gmail.com.</p>' +
        '<div class="about-content">' +
          '<div class="about-block"><h2>What we collect</h2><p>Reading stories on this site requires no account and sets no tracking cookies of our own. When you visit, our hosting provider (Cloudflare) processes standard technical information such as pages visited, browser/device type, country, and referring site, in aggregate form, to operate and secure the site and understand readership.</p></div>' +
          '<div class="about-block"><h2>Analytics</h2><p>We use Cloudflare Web Analytics, a cookieless measurement service, to see aggregate visit counts, most-read stories, and referrers. It does not build advertising profiles.</p></div>' +
          '<div class="about-block"><h2>Fonts and external links</h2><p>Text fonts are loaded from Google Fonts. Stories link to external services (for example a Google Form for submissions and our Pinterest profile); those services have their own privacy policies, and this policy does not cover them.</p></div>' +
          '<div class="about-block"><h2>Story submissions</h2><p>If you send us a story suggestion by email or form, we use it only to review and possibly publish a retelling, with credit when requested. We do not sell personal information.</p></div>' +
          '<div class="about-block"><h2>Your choices</h2><p>To ask what information we hold about you, or to request correction or deletion, email mythofthedayforyou@gmail.com and we will respond.</p></div>' +
        "</div>" +
      "</div>"
    );
  }

  // ---------- Router ----------
  var lastMythId = null;

  function parseHash() {
    var hash = window.location.hash || "#/";
    var cleaned = hash.replace(/^#\/?/, "");
    return cleaned.split("/").filter(Boolean);
  }

  // Clean URLs are the routes now (server-rendered by the Worker:
  // /myth/<id>/, /archive/, /about/, /random/). Legacy hash links
  // (#/myth/<id>, ...) are upgraded to the clean URL on sight so old
  // shared/bookmarked links keep working without the "#" lingering.
  function parsePath() {
    var segs = window.location.pathname.split("/").filter(Boolean);
    return segs.length && ["myth", "archive", "about", "privacy", "random"].indexOf(segs[0]) !== -1 ? segs : [];
  }

  function parseRouteParts() {
    var pathParts = parsePath();
    if (pathParts.length) return pathParts;
    if (window.location.hash && window.location.hash !== "#") return parseHash();
    return [];
  }

  function upgradeLegacyHash() {
    if (!window.location.hash || window.location.hash === "#") return;
    var legacy = parseHash();
    if (legacy.length) {
      window.history.replaceState({}, "", "/" + legacy.map(encodeURIComponent).join("/") + "/");
    }
  }

  function route() {
    upgradeLegacyHash();
    var parts = parseRouteParts();
    var html = "";
    var routeName = "home";
    var sceneId = null;
    var title = t("site.title");

    if (parts.length === 0) {
      html = renderHome();
      routeName = "home";
    } else if (parts[0] === "archive") {
      html = renderArchive(currentFilter);
      routeName = "archive";
      title = t("site.titleArchive");
    } else if (parts[0] === "random") {
      var pick = pickRandomMyth(lastMythId);
      window.history.replaceState({}, "", "/myth/" + encodeURIComponent(pick.id) + "/");
      route();
      return;
    } else if (parts[0] === "myth" && parts[1]) {
      var myth = getMythById(parts[1]);
      html = renderMyth(parts[1]);
      routeName = "home";
      if (myth) {
        // Browser tab title stays English; the story text itself is translated.
        var baseMyth = MYTHS[getMythIndex(myth.id)];
        title = t("site.titleMyth", { title: baseMyth ? baseMyth.title : myth.title });
        lastMythId = myth.id;
        sceneId = myth.id;
      } else {
        title = t("site.titleNotFound");
      }
    } else if (parts[0] === "about") {
      html = renderAbout();
      routeName = "about";
      title = t("site.titleAbout");
    } else if (parts[0] === "privacy") {
      html = renderPrivacy();
      routeName = "about";
      title = "Privacy Policy — Myth of the Day";
    } else {
      html = notFound();
      routeName = "home";
      title = t("site.titleNotFound2");
    }

    app.innerHTML = html;
    document.title = title;
    setActiveNav(routeName);
    // Gold-and-black story ambience plays only on story pages.
    if (window.MOTD_SCENES) {
      if (sceneId) window.MOTD_SCENES.show(sceneId);
      else window.MOTD_SCENES.hide();
    }
    scrollToTop();
    wireArchiveFilters();
    wireShareButtons();
  }

  // ---------- Archive filter handling ----------
  var currentFilter = "All";

  function wireArchiveFilters() {
    var buttons = app.querySelectorAll(".filter-btn[data-filter]");
    if (!buttons.length) return;
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        currentFilter = btn.getAttribute("data-filter") || "All";
        var parts = parseRouteParts();
        if (parts[0] === "archive") {
          app.innerHTML = renderArchive(currentFilter);
          document.title = t("site.titleArchive");
          setActiveNav("archive");
          wireArchiveFilters();
          var filterBar = app.querySelector(".filter-bar");
          if (filterBar) {
            var top = filterBar.getBoundingClientRect().top + window.scrollY - 100;
            window.scrollTo({ top: Math.max(0, top), left: 0, behavior: "auto" });
          }
        }
      });
    });
  }

  // ---------- Share buttons ----------
  function wireShareButtons() {
    var shareBtn = document.getElementById("share-story");
    var copyBtn = document.getElementById("copy-story-link");
    var status = document.getElementById("share-status");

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
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "absolute";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    }

    if (shareBtn) {
      shareBtn.addEventListener("click", async function () {
        var shareTitle = shareBtn.getAttribute("data-title") || "Myth of the Day";
        var text = shareBtn.getAttribute("data-text") || "";
        var url = shareBtn.getAttribute("data-url") || window.location.href;
        if (navigator.share) {
          try {
            await navigator.share({ title: shareTitle, text: text, url: url });
            showStatus(t("story.shared"));
            return;
          } catch (err) {
            // user cancelled or share failed; fall back to copy
          }
        }
        try {
          await copyText(url);
          showStatus(t("story.copied"));
        } catch (err) {
          showStatus(t("story.copyFail"));
        }
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", async function () {
        var url = copyBtn.getAttribute("data-url") || window.location.href;
        try {
          await copyText(url);
          showStatus(t("story.copied"));
        } catch (err) {
          showStatus(t("story.copyFail"));
        }
      });
    }
  }

  // ---------- Language switch (story language dropdown) ----------
  function wireLanguageSwitch() {
    var root = document.getElementById("lang-switch");
    var trigger = document.getElementById("lang-trigger");
    var menu = document.getElementById("lang-menu");
    var options = document.getElementById("lang-options");
    if (!root || !trigger || !menu || !options) return;

    function optionButtons() {
      return Array.prototype.slice.call(options.querySelectorAll(".lang-option"));
    }

    function isOpen() {
      return root.classList.contains("is-open");
    }

    function setOpen(open) {
      root.classList.toggle("is-open", open);
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
      menu.hidden = !open;
    }

    function focusOption(index) {
      var list = optionButtons();
      if (!list.length) return;
      var i = ((index % list.length) + list.length) % list.length;
      if (list[i]) list[i].focus();
    }

    function choose(code) {
      if (!code) return;
      setOpen(false);
      if (code === MOTD.getLanguage()) {
        trigger.focus();
        return;
      }
      root.classList.add("is-loading");
      trigger.disabled = true;
      trigger.setAttribute("aria-busy", "true");
      MOTD.setLanguage(code).then(function () {
        trigger.disabled = false;
        trigger.removeAttribute("aria-busy");
        root.classList.remove("is-loading");
        // Wait for the Enter/Space keyup that activated the option to finish,
        // otherwise the focused trigger would reopen the menu immediately.
        window.setTimeout(function () {
          if (document.activeElement === document.body || root.contains(document.activeElement)) {
            trigger.focus();
          }
        }, 0);
      });
    }

    trigger.addEventListener("click", function () {
      var open = !isOpen();
      setOpen(open);
      if (open) {
        var list = optionButtons();
        var activeIndex = 0;
        for (var i = 0; i < list.length; i++) {
          if (list[i].classList.contains("is-active")) { activeIndex = i; break; }
        }
        focusOption(activeIndex);
      }
    });

    trigger.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (!isOpen()) setOpen(true);
        var list = optionButtons();
        focusOption(event.key === "ArrowDown" ? 0 : list.length - 1);
      }
    });

    options.addEventListener("click", function (event) {
      var btn = event.target.closest ? event.target.closest(".lang-option") : null;
      if (btn) choose(btn.getAttribute("data-lang"));
    });

    menu.addEventListener("keydown", function (event) {
      var list = optionButtons();
      var index = list.indexOf(document.activeElement);
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        trigger.focus();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        focusOption(index + 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        focusOption(index - 1);
      } else if (event.key === "Home") {
        event.preventDefault();
        focusOption(0);
      } else if (event.key === "End") {
        event.preventDefault();
        focusOption(list.length - 1);
      } else if (event.key === "Tab") {
        setOpen(false);
      }
    });

    document.addEventListener("click", function (event) {
      if (isOpen() && !root.contains(event.target)) setOpen(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isOpen()) {
        setOpen(false);
        trigger.focus();
      }
    });
  }

  // ---------- Init ----------
  MOTD.onChange(function () { route(); });

  MOTD.ready().then(function () {
    wireLanguageSwitch();
    window.addEventListener("hashchange", route);
    window.addEventListener("popstate", route);
    // SPA navigation for clean internal links: pushState + render,
    // no full reload and no "#" in the address bar.
    document.addEventListener("click", function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      var link = event.target && event.target.closest ? event.target.closest("a") : null;
      if (!link || link.target === "_blank") return;
      var href = link.getAttribute("href") || "";
      if (href.charAt(0) !== "/" || href.indexOf("//") === 0) return;
      var url;
      try {
        url = new URL(link.href);
      } catch (e) {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (!/^\/$|^\/(myth\/[^/]+\/|archive\/|about\/|privacy\/|random\/)$/.test(url.pathname)) return;
      event.preventDefault();
      if (url.pathname !== window.location.pathname) {
        window.history.pushState({}, "", url.pathname);
      }
      route();
    });
    route();
  });
})();
