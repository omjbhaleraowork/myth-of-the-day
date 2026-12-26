/**
 * Myth of the Day — share.js — archive filters + share/copy buttons. Loaded after i18n.js + myths.js.
 * Depends on window.MOTD helpers and app.js (MOTD_APP) where noted.
 */
(function () {
  "use strict";

  var app = document.getElementById("app");
  function t(key, vars) { return MOTD.t(key, vars); }
  // ---------- Archive filter handling ----------
  var currentFilter = "All";

  // Injected by app.js: re-render hooks for the archive route.
  var onFilterChange = null;
  function setOnFilterChange(fn) { onFilterChange = fn; }

  function wireArchiveFilters() {
    var buttons = app.querySelectorAll(".filter-btn[data-filter]");
    if (!buttons.length) return;
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        currentFilter = btn.getAttribute("data-filter") || "All";
        if (onFilterChange) onFilterChange(currentFilter);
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

  window.MOTD_SHARE = {
    getCurrentFilter: function () { return currentFilter; },
    setCurrentFilter: function (v) { currentFilter = v; },
    setOnFilterChange: setOnFilterChange,
    wireArchiveFilters: wireArchiveFilters,
    wireShareButtons: wireShareButtons
  };

})();
