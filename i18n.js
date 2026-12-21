/**
 * i18n.js - language registry, UI strings, and story-pack loader.
 *
 * Story packs live in lang/<code>.js and register themselves on
 * window.MOTD_I18N[code] = { myths: {...} }.
 * English UI lives here and is the only UI shown; English stories are the
 * source MYTHS array. Switching language changes story text only — the site
 * chrome (nav, buttons, headings, About, footer) always stays English.
 */
(function () {
  "use strict";

  var STORAGE_KEY = "motd_lang";

  // Languages with a real, hand-written story translation.
  var LANGUAGES = [
    { code: "en", native: "English", english: "English", glyph: "A", locale: "en-US", dir: "ltr" },
    { code: "hi", native: "हिन्दी", english: "Hindi", glyph: "अ", locale: "hi-IN", dir: "ltr", file: "/lang/hi.js" },
    { code: "mr", native: "मराठी", english: "Marathi", glyph: "म", locale: "mr-IN", dir: "ltr", file: "/lang/mr.js" },
    { code: "es", native: "Español", english: "Spanish", glyph: "E", locale: "es-ES", dir: "ltr", file: "/lang/es.js" }
  ];

  var UI = {
    en: {
      "lang.label": "Language",
      "nav.today": "Today",
      "nav.archive": "Archive",
      "nav.random": "Random",
      "nav.about": "About",
      "nav.primary": "Primary",
      "brand.home": "Myth of the Day home",

      "footer.tagline": "One timeless story, every day.",
      "footer.archive": "Archive",
      "footer.about": "About",
      "footer.share": "Share a story",
      "footer.note": "Original retellings of public-domain myths.",

      "meta.readTime": "{n} min read",
      "meta.originMythology": "{origin} Mythology",

      "home.kicker": "A daily journey into legend",
      "home.titleA": "Timeless stories.",
      "home.titleB": "One each day.",
      "home.lead": "Short, original retellings of myths from around the world—gods, tricksters, heroes, and the truths they carried.",
      "home.dateSub": "Today's legend awaits",
      "home.todayLabel": "Today's myth",
      "home.readStory": "Read the story",
      "home.archiveLabel": "The archive",
      "home.moreTitle": "More legends to explore",
      "home.viewAll": "View all stories",
      "home.supportTitle": "Know a legend we should tell?",
      "home.supportText": "Every culture carries stories worth remembering. Send us a myth from your home, family, or favorite tradition—we may feature it on Myth of the Day.",
      "home.shareStory": "Share your story",
      "home.emailUs": "Or email us",

      "card.read": "Read",

      "archive.label": "The archive",
      "archive.title": "Every legend, in one place.",
      "archive.intro": "Browse myths from cultures around the world. Each one is a short, original retelling of a public-domain story.",
      "archive.filterAria": "Filter by origin",
      "archive.all": "All",
      "archive.showing": "Showing {count} {stories}.",
      "archive.showingFrom": "Showing {count} {stories} from {origin} mythology.",
      "archive.story": "story",
      "archive.stories": "stories",
      "archive.empty": "No stories found for this filter.",

      "story.back": "Back to archive",
      "story.takeaway": "The takeaway",
      "story.retelling": "Retelling written for this project.",
      "story.shareTitle": "Enjoyed this story?",
      "story.shareSub": "Share it with someone who loves myths.",
      "story.share": "Share",
      "story.copy": "Copy link",
      "story.shared": "Shared.",
      "story.copied": "Link copied!",
      "story.copyFail": "Could not copy link.",
      "story.prev": "Previous",
      "story.next": "Next",
      "story.keepExploring": "Keep exploring",
      "story.more": "More legends",
      "story.surprise": "Surprise me",
      "story.relatedAria": "More stories",
      "story.shareAria": "Share this story",

      "about.label": "About",
      "about.title": "Stories that outlived empires.",
      "about.intro": "Myth of the Day is a small place to pause and read one legend from world mythology—retold simply, with respect for where it came from.",
      "about.whyTitle": "Why myths?",
      "about.why1": "Myths are how people made sense of fear, love, power, nature, and death long before textbooks existed. They are old, but they are not dusty—the questions inside them are still ours.",
      "about.why2": "This site exists to make those stories easy to discover, one bite-sized read at a time.",
      "about.howTitle": "How it works",
      "about.how1": "Each day the homepage features a different myth. You can also browse the full archive by culture, or hit Random when you want a surprise.",
      "about.how2": "Every retelling here is written originally for this project and inspired by public-domain mythic traditions.",
      "about.noteTitle": "A note on the stories",
      "about.note1": "These are short retellings, not academic translations. The goal is to keep the heart of each story clear and readable while honoring its roots.",
      "about.shareTitle": "Share a legend",
      "about.shareText": "Know a myth from your culture, family, or childhood? Send it to us. We read every submission and may feature selected stories on the site (with credit, if you want).",
      "about.send": "Send your story",
      "about.emailUs": "Or email us",

      "notfound.label": "Not found",
      "notfound.title": "This story wandered off the map.",
      "notfound.text": "The myth you're looking for doesn't exist (yet). Explore the archive for tales that do.",
      "notfound.browse": "Browse the archive",

      "site.title": "Myth of the Day — Daily Legends from World Mythology",
      "site.titleMyth": "{title} — Myth of the Day",
      "site.titleArchive": "Archive — Myth of the Day",
      "site.titleAbout": "About — Myth of the Day",
      "site.titleNotFound": "Story not found — Myth of the Day",
      "site.titleNotFound2": "Not found — Myth of the Day",
      "site.submitSubject": "Story submission — Myth of the Day",

      "origins.Greek": "Greek",
      "origins.Norse": "Norse",
      "origins.Japanese": "Japanese",
      "origins.Egyptian": "Egyptian",
      "origins.Indian": "Indian",
      "origins.Mesopotamian": "Mesopotamian",
      "origins.Mayan": "Mayan",
      "origins.Polynesian": "Polynesian"
    }
  };

  var packs = {};        // code -> { myths }
  var pending = {};      // code -> Promise
  var listeners = [];
  var current = "en";
  var initialized = false;

  function meta(code) {
    for (var i = 0; i < LANGUAGES.length; i++) {
      if (LANGUAGES[i].code === code) return LANGUAGES[i];
    }
    return null;
  }

  function t(key, vars) {
    // Site chrome always stays English. Only story content is translated.
    var str = UI.en[key];
    if (str == null) str = key;
    if (vars) {
      str = str.replace(/\{(\w+)\}/g, function (m, name) {
        return vars[name] != null ? String(vars[name]) : m;
      });
    }
    return str;
  }

  function loadPack(code) {
    if (code === "en" || packs[code]) return Promise.resolve(packs[code] || null);
    var info = meta(code);
    if (!info || !info.file) return Promise.resolve(null);
    if (pending[code]) return pending[code];

    pending[code] = new Promise(function (resolve) {
      var script = document.createElement("script");
      script.src = info.file + "?v=3";
      script.async = true;
      script.onload = function () {
        var pack = window.MOTD_I18N && window.MOTD_I18N[code];
        if (pack) packs[code] = pack;
        resolve(pack || null);
      };
      script.onerror = function () { resolve(null); };
      document.head.appendChild(script);
    });
    return pending[code];
  }

  function applyDocumentLang() {
    // The page chrome is English; translated story elements get their own lang/dir.
    document.documentElement.lang = "en";
    document.documentElement.dir = "ltr";
  }

  function renderSwitcher() {
    var trigger = document.getElementById("lang-trigger");
    var currentEl = document.getElementById("lang-current");
    var options = document.getElementById("lang-options");
    if (!trigger || !options) return;

    if (!options.children.length) {
      LANGUAGES.forEach(function (lang) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "lang-option";
        btn.setAttribute("role", "menuitemradio");
        btn.setAttribute("data-lang", lang.code);
        btn.setAttribute("aria-checked", "false");

        var glyph = document.createElement("span");
        glyph.className = "lang-glyph";
        glyph.setAttribute("aria-hidden", "true");
        glyph.setAttribute("lang", lang.code);
        glyph.textContent = lang.glyph || lang.native.slice(0, 1);

        var names = document.createElement("span");
        names.className = "lang-names";
        var nativeEl = document.createElement("span");
        nativeEl.className = "lang-native";
        nativeEl.setAttribute("lang", lang.code);
        nativeEl.textContent = lang.native;
        var englishEl = document.createElement("span");
        englishEl.className = "lang-english";
        englishEl.textContent = lang.english;
        names.appendChild(nativeEl);
        names.appendChild(englishEl);

        var check = document.createElement("span");
        check.className = "lang-check";
        check.setAttribute("aria-hidden", "true");
        check.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';

        btn.appendChild(glyph);
        btn.appendChild(names);
        btn.appendChild(check);
        options.appendChild(btn);
      });
    }

    var info = meta(current) || LANGUAGES[0];
    if (currentEl) {
      currentEl.textContent = info.native;
      currentEl.setAttribute("lang", info.code);
    }
    trigger.setAttribute("aria-label", "Story language: " + info.english);

    var buttons = options.querySelectorAll(".lang-option");
    for (var i = 0; i < buttons.length; i++) {
      var active = buttons[i].getAttribute("data-lang") === current;
      buttons[i].classList.toggle("is-active", active);
      buttons[i].setAttribute("aria-checked", active ? "true" : "false");
    }
  }

  function applyStatic() {
    renderSwitcher();
  }

  function emit() {
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](current); } catch (err) { /* keep other listeners alive */ }
    }
  }

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, current); } catch (err) {}
    try {
      var url = new URL(window.location.href);
      if (current === "en") url.searchParams.delete("lang");
      else url.searchParams.set("lang", current);
      window.history.replaceState(null, "", url.toString());
    } catch (err) {}
  }

  function setLanguage(code) {
    if (!meta(code)) code = "en";
    return loadPack(code).then(function (pack) {
      if (code !== "en" && !pack) code = "en";
      current = code;
      persist();
      applyDocumentLang();
      applyStatic();
      initialized = true;
      emit();
      return current;
    });
  }

  function getLanguage() { return current; }
  function getLanguageMeta(code) { return meta(code || current); }
  function onChange(fn) { if (typeof fn === "function") listeners.push(fn); }

  function formatDate(date) {
    var opts = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
    return date.toLocaleDateString("en-US", opts);
  }

  function getMyth(id) {
    var base = null;
    for (var i = 0; i < MYTHS.length; i++) {
      if (MYTHS[i].id === id) { base = MYTHS[i]; break; }
    }
    if (!base) return null;
    var pack = packs[current];
    var tr = pack && pack.myths && pack.myths[id];
    if (!tr) return base;
    var merged = {};
    for (var k in base) if (Object.prototype.hasOwnProperty.call(base, k)) merged[k] = base[k];
    for (var m in tr) if (Object.prototype.hasOwnProperty.call(tr, m)) merged[m] = tr[m];
    merged.id = base.id;
    merged.origin = base.origin;
    return merged;
  }

  function getMyths() {
    return MYTHS.map(function (myth) { return getMyth(myth.id); });
  }

  function hasMythTranslation(id) {
    var pack = packs[current];
    return !!(pack && pack.myths && pack.myths[id]);
  }

  function readTime(myth) {
    var match = String(myth.readTime || "").match(/\d+/);
    return match ? t("meta.readTime", { n: match[0] }) : (myth.readTime || "");
  }

  function originLabel(origin) {
    return t("origins." + origin);
  }

  var readyPromise = (function init() {
    var code = null;
    try { code = new URLSearchParams(window.location.search).get("lang"); } catch (err) {}
    if (!meta(code)) {
      try { code = localStorage.getItem(STORAGE_KEY); } catch (err) {}
    }
    if (!meta(code)) {
      var nav = String(navigator.language || "en").slice(0, 2).toLowerCase();
      if (meta(nav)) code = nav;
    }
    if (!meta(code)) code = "en";

    return loadPack(code).then(function (pack) {
      if (code !== "en" && !pack) code = "en";
      current = code;
      applyDocumentLang();
      applyStatic();
      initialized = true;
      return current;
    });
  })();

  function ready() { return readyPromise; }

  window.MOTD = {
    languages: LANGUAGES,
    t: t,
    getLanguage: getLanguage,
    getLanguageMeta: getLanguageMeta,
    setLanguage: setLanguage,
    onChange: onChange,
    ready: ready,
    formatDate: formatDate,
    getMyth: getMyth,
    getMyths: getMyths,
    hasMythTranslation: hasMythTranslation,
    readTime: readTime,
    originLabel: originLabel,
    applyStatic: applyStatic
  };
})();
