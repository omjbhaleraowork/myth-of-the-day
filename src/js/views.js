/**
 * Myth of the Day — views.js — HTML renderers for every route. Loaded after i18n.js + myths.js.
 * Depends on window.MOTD helpers and app.js (MOTD_APP) where noted.
 */
(function () {
  "use strict";

  var app = document.getElementById("app");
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

  window.MOTD_VIEWS = {
    escapeHTML: escapeHTML,
    storyLang: storyLang,
    mythCard: mythCard,
    originSymbol: originSymbol,
    getDailyMyth: getDailyMyth,
    getMythById: getMythById,
    getMythIndex: getMythIndex,
    pickRandomMyth: pickRandomMyth,
    getRelatedMyths: getRelatedMyths,
    notFound: notFound,
    setActiveNav: setActiveNav,
    scrollToTop: scrollToTop,
    renderHome: renderHome,
    renderArchive: renderArchive,
    renderMyth: renderMyth,
    renderAbout: renderAbout,
    renderPrivacy: renderPrivacy,
    emailLink: emailLink
  };

})();
