/**
 * Myth of the Day — lang-switch.js — story language dropdown wiring. Loaded after i18n.js + myths.js.
 * Depends on window.MOTD helpers and app.js (MOTD_APP) where noted.
 */
(function () {
  "use strict";

  var app = document.getElementById("app");
  function t(key, vars) { return MOTD.t(key, vars); }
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

  window.MOTD_LANGSWITCH = { wireLanguageSwitch: wireLanguageSwitch };

})();
