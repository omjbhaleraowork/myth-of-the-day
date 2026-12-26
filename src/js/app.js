/**
 * Myth of the Day — app.js — router + init (clean-URL History routing). Loaded after i18n.js + myths.js.
 * Depends on window.MOTD helpers and app.js (MOTD_APP) where noted.
 */
(function () {
  "use strict";

  var app = document.getElementById("app");
  function t(key, vars) { return MOTD.t(key, vars); }
  var escapeHTML = MOTD_VIEWS.escapeHTML;
  var storyLang = MOTD_VIEWS.storyLang;
  var mythCard = MOTD_VIEWS.mythCard;
  var getDailyMyth = MOTD_VIEWS.getDailyMyth;
  var getMythById = MOTD_VIEWS.getMythById;
  var getMythIndex = MOTD_VIEWS.getMythIndex;
  var setActiveNav = MOTD_VIEWS.setActiveNav;
  var scrollToTop = MOTD_VIEWS.scrollToTop;
  var pickRandomMyth = MOTD_VIEWS.pickRandomMyth;
  var notFound = MOTD_VIEWS.notFound;
  var renderHome = MOTD_VIEWS.renderHome;
  var renderArchive = MOTD_VIEWS.renderArchive;
  var renderMyth = MOTD_VIEWS.renderMyth;
  var renderAbout = MOTD_VIEWS.renderAbout;
  var renderPrivacy = MOTD_VIEWS.renderPrivacy;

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
      html = renderArchive(MOTD_SHARE.getCurrentFilter());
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
    MOTD_SHARE.wireArchiveFilters();
    MOTD_SHARE.wireShareButtons();
  }

  // Archive filter re-render (elements live in share.js; hook injected here).
  MOTD_SHARE.setOnFilterChange(function (filter) {
    var parts = parseRouteParts();
    if (parts[0] !== "archive") return;
    app.innerHTML = renderArchive(filter);
    document.title = t("site.titleArchive");
    setActiveNav("archive");
    MOTD_SHARE.wireArchiveFilters();
    var filterBar = app.querySelector(".filter-bar");
    if (filterBar) {
      var top = filterBar.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top: Math.max(0, top), left: 0, behavior: "auto" });
    }
  });

  // ---------- Init ----------
  MOTD.onChange(function () { route(); });

  MOTD.ready().then(function () {
    MOTD_LANGSWITCH.wireLanguageSwitch();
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
