/**
 * story-scenes.js - a small gold-on-black ambient scene for every myth.
 *
 * Each story page gets a fixed, decorative canvas behind the text. The scene
 * is chosen by myth id and drawn from the story's own imagery (fire stolen
 * from Olympus, ravens around Odin's eye, a ball game in the underworld...).
 *
 * - Canvas 2D only; no assets, no libraries, no network requests.
 * - Pauses when the tab is hidden and on non-story routes.
 * - prefers-reduced-motion: draws one still frame instead of animating.
 * - Purely decorative (aria-hidden, pointer-events: none).
 */
(function () {
  "use strict";

  var TAU = Math.PI * 2;
  var GOLD = [201, 162, 90];
  var LIGHT = [227, 201, 138];
  var PALE = [255, 238, 204];
  var INK = [6, 5, 4];

  function rgba(c, a) {
    return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + Math.max(0, Math.min(1, a)) + ")";
  }
  function fract(x) { return x - Math.floor(x); }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function hash(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }
  function rnd(i, salt) { return hash(i * 12.9898 + (salt + 1) * 78.233); }
  function pulse(t, speed, phase) { return 0.5 + 0.5 * Math.sin(t * speed + (phase || 0)); }

  function glow(ctx, x, y, r, a, color) {
    if (r <= 0 || a <= 0) return;
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    var c = color || PALE;
    g.addColorStop(0, rgba(c, a));
    g.addColorStop(0.35, rgba(GOLD, a * 0.55));
    g.addColorStop(1, rgba(GOLD, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  function dot(ctx, x, y, r, c, a) {
    if (a <= 0 || r <= 0) return;
    ctx.fillStyle = rgba(c || LIGHT, a);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  function ring(ctx, x, y, r, c, a, lw, squash) {
    ctx.strokeStyle = rgba(c || GOLD, a);
    ctx.lineWidth = lw || 1.3;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (squash || 1), 0, 0, TAU);
    ctx.stroke();
  }

  function line(ctx, x1, y1, x2, y2, c, a, lw) {
    ctx.strokeStyle = rgba(c || GOLD, a);
    ctx.lineWidth = lw || 1.3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function starField(ctx, w, h, t, count, alpha, seed) {
    for (var i = 0; i < count; i++) {
      var x = rnd(i, seed) * w;
      var y = rnd(i, seed + 1) * h * 0.82;
      var tw = 0.3 + 0.7 * pulse(t, 0.5 + rnd(i, seed + 2) * 1.6, rnd(i, seed + 3) * TAU);
      dot(ctx, x, y, 0.6 + rnd(i, seed + 4) * 1.3, PALE, alpha * tw);
    }
  }

  function bird(ctx, x, y, s, flap, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    var lift = flap * 9;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(-13, -15 - lift, -34, -8 - lift * 1.3);
    ctx.quadraticCurveTo(-18, -2, -9, 5);
    ctx.quadraticCurveTo(-3, 8, 0, 4);
    ctx.quadraticCurveTo(3, 8, 9, 5);
    ctx.quadraticCurveTo(18, -2, 34, -8 - lift * 1.3);
    ctx.quadraticCurveTo(13, -15 - lift, 0, 2);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.9 * alpha);
    ctx.fill();
    ctx.strokeStyle = rgba(GOLD, 0.55 * alpha);
    ctx.lineWidth = 1.4 / s;
    ctx.stroke();
    ctx.restore();
  }

  function flame(ctx, x, y, size, t, phase, alpha) {
    var sway = Math.sin(t * 2.6 + phase) * size * 0.16;
    var stretch = 1 + 0.08 * Math.sin(t * 4.1 + phase * 1.7);
    var hgt = size * 1.55 * stretch;
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(-size * 0.42, 0);
    ctx.bezierCurveTo(-size * 0.62, -hgt * 0.35, -size * 0.26, -hgt * 0.62, sway, -hgt);
    ctx.bezierCurveTo(size * 0.24, -hgt * 0.6, size * 0.6, -hgt * 0.32, size * 0.42, 0);
    ctx.quadraticCurveTo(0, size * 0.22, -size * 0.42, 0);
    ctx.closePath();
    ctx.fillStyle = rgba(GOLD, 0.5 * alpha);
    ctx.fill();
    ctx.strokeStyle = rgba(LIGHT, 0.7 * alpha);
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-size * 0.2, 0);
    ctx.bezierCurveTo(-size * 0.3, -hgt * 0.25, -size * 0.1, -hgt * 0.45, sway * 0.4, -hgt * 0.62);
    ctx.bezierCurveTo(size * 0.12, -hgt * 0.4, size * 0.28, -hgt * 0.2, size * 0.2, 0);
    ctx.quadraticCurveTo(0, size * 0.12, -size * 0.2, 0);
    ctx.fillStyle = rgba(PALE, 0.62 * alpha);
    ctx.fill();
    ctx.restore();
  }

  function drawRune(ctx, x, y, size, seed, alpha, rot) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = rgba(LIGHT, alpha);
    ctx.lineWidth = 1.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(0, size);
    var kind = seed % 4;
    if (kind === 0) {
      ctx.moveTo(0, -size); ctx.lineTo(size * 0.6, -size * 0.3); ctx.lineTo(0, size * 0.1);
    } else if (kind === 1) {
      ctx.moveTo(0, -size * 0.5); ctx.lineTo(size * 0.6, -size);
      ctx.moveTo(0, size * 0.1); ctx.lineTo(size * 0.6, size * 0.7);
    } else if (kind === 2) {
      ctx.moveTo(-size * 0.5, -size * 0.8); ctx.lineTo(size * 0.5, size * 0.7);
      ctx.moveTo(size * 0.5, -size * 0.8); ctx.lineTo(-size * 0.5, size * 0.7);
    } else {
      ctx.moveTo(-size * 0.55, 0); ctx.lineTo(0, -size * 0.6); ctx.lineTo(size * 0.55, 0);
      ctx.moveTo(0, -size * 0.6); ctx.lineTo(0, size);
    }
    ctx.stroke();
    ctx.restore();
  }

  function leaf(ctx, x, y, len, wid, rot, c, a, strokeA) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
    ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
    ctx.closePath();
    ctx.fillStyle = rgba(c || GOLD, a);
    ctx.fill();
    if (strokeA) {
      ctx.strokeStyle = rgba(LIGHT, strokeA);
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
  }

  var SCENES = {};

  // 1. Prometheus - eagle circling the sun-disc while a stolen ember crosses the sky.
  var SCENES = {};
  var loading = {};

  function sceneFor(id) { return SCENES[id] || SCENES.__default; }

  function loadScene(id) {
    if (SCENES[id] || loading[id]) return;
    loading[id] = true;
    var s = document.createElement("script");
    s.src = "/scenes/" + encodeURIComponent(id) + ".js?v=11";
    s.onload = function () { delete loading[id]; };
    s.onerror = function () { delete loading[id]; };
    document.head.appendChild(s);
  }

  window.MOTD_SCENE_HELPERS = {
    TAU: TAU, GOLD: GOLD, LIGHT: LIGHT, PALE: PALE, INK: INK,
    rgba: rgba, fract: fract, clamp: clamp, hash: hash, rnd: rnd, pulse: pulse,
    glow: glow, dot: dot, ring: ring, line: line, starField: starField,
    bird: bird, flame: flame, drawRune: drawRune, leaf: leaf
  };

  window.MOTD_SCENE = function (id, fn) {
    SCENES[id] = fn;
  };

  // ---------- Engine state ----------
  var wrap = null, canvas = null, ctx = null;
  var activeId = null, rafId = 0, running = false, reduced = false;
  var startTime = 0, lastT = 0, viewW = 0, viewH = 0, dpr = 1;
  var warned = {};
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  function readReduced() { reduced = !!(mq && mq.matches); }

  function drawAt(tt) {
    if (!ctx || !canvas) return;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.lineCap = "butt";
    ctx.lineJoin = "round";
    ctx.setLineDash([]);
    ctx.clearRect(0, 0, viewW, viewH);
    ctx.beginPath();
    ctx.rect(0, 0, viewW, viewH);
    ctx.clip();
    try {
      sceneFor(activeId)(ctx, viewW, viewH, tt);
    } catch (err) {
      if (!warned[activeId] && window.console) {
        warned[activeId] = true;
        console.warn("MOTD scene failed for " + activeId, err);
      }
    }
    ctx.restore();
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function tick(now) {
    rafId = 0;
    if (!activeId || !running) return;
    lastT = Math.max(0, (now - startTime) / 1000);
    drawAt(lastT);
    if (running && !reduced && !document.hidden) rafId = requestAnimationFrame(tick);
  }

  function start() {
    stopLoop();
    readReduced();
    if (!activeId) return;
    if (reduced) {
      running = false;
      lastT = 12.5;
      drawAt(lastT);
      return;
    }
    running = true;
    startTime = performance.now() - lastT * 1000;
    if (!document.hidden) rafId = requestAnimationFrame(tick);
  }

  function syncSize() {
    if (!ctx) return false;
    var nw = Math.max(1, window.innerWidth || 1);
    var nh = Math.max(1, window.innerHeight || 1);
    var nd = Math.min(window.devicePixelRatio || 1, 2);
    if (nw === viewW && nh === viewH && nd === dpr) return false;
    viewW = nw;
    viewH = nh;
    dpr = nd;
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return true;
  }

  function handleResize() {
    if (!syncSize() || !activeId) return;
    if (reduced) {
      lastT = 12.5;
      drawAt(lastT);
    } else if (running) {
      drawAt(lastT);
    }
  }

  function show(id) {
    if (id && !SCENES[id]) loadScene(id);
    if (!ctx || !wrap) return;
    readReduced();
    var same = activeId === id;
    if (!same) {
      activeId = id || "__default";
      lastT = 0;
      warned[activeId] = false;
    }
    syncSize();
    wrap.classList.add("is-active");
    if (!running || !same) {
      start();
    } else if (!rafId && !document.hidden) {
      startTime = performance.now() - lastT * 1000;
      rafId = requestAnimationFrame(tick);
    }
  }

  function hide() {
    activeId = null;
    running = false;
    stopLoop();
    if (wrap) wrap.classList.remove("is-active");
    if (ctx && canvas) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
  }

  function onMotionChange() {
    readReduced();
    if (!activeId) return;
    stopLoop();
    if (reduced) {
      running = false;
      lastT = 12.5;
      drawAt(lastT);
    } else {
      running = true;
      startTime = performance.now() - lastT * 1000;
      if (!document.hidden) rafId = requestAnimationFrame(tick);
    }
  }

  function init() {
    wrap = document.getElementById("story-ambience");
    canvas = document.getElementById("story-ambience-canvas");
    if (!wrap || !canvas) return;
    try {
      ctx = canvas.getContext("2d");
    } catch (err) {
      ctx = null;
    }
    if (!ctx) {
      wrap.style.display = "none";
      return;
    }
    readReduced();
    syncSize();
    if (mq) {
      if (mq.addEventListener) mq.addEventListener("change", onMotionChange);
      else if (mq.addListener) mq.addListener(onMotionChange);
    }
    var resizeTimer = 0;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(handleResize, 80);
    });
    document.addEventListener("visibilitychange", function () {
      if (!activeId) return;
      if (document.hidden) {
        stopLoop();
      } else if (running && !reduced) {
        startTime = performance.now() - lastT * 1000;
        if (!rafId) rafId = requestAnimationFrame(tick);
      }
    });
  }

  window.MOTD_SCENES = {
    show: show,
    hide: hide,
    has: function (id) { return !!SCENES[id]; },
    ids: function () {
      return Object.keys(SCENES).filter(function (k) { return k !== "__default"; });
    }
  };

  init();
})();

