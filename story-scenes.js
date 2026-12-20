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
  SCENES["prometheus-fire"] = function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    var sx = w * 0.78, sy = h * 0.23;
    starField(ctx, w, h, t, 26, 0.28, 1);
    glow(ctx, sx, sy, R * 0.46, 0.2);
    ctx.fillStyle = rgba(GOLD, 0.1);
    ctx.beginPath(); ctx.arc(sx, sy, R * 0.19, 0, TAU); ctx.fill();
    ring(ctx, sx, sy, R * 0.19, LIGHT, 0.32, 1.5);
    ring(ctx, sx, sy, R * 0.235, GOLD, 0.14, 1);

    var ex = sx + Math.sin(t * 0.3) * w * 0.09;
    var ey = sy + Math.cos(t * 0.45) * h * 0.03;
    bird(ctx, ex, ey, 1.45 * s, Math.sin(t * 1.5), 1);

    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.8);
    ctx.quadraticCurveTo(w * 0.2, h * 0.68, w * 0.42, h * 0.8);
    ctx.quadraticCurveTo(w * 0.62, h * 0.9, w * 0.82, h * 0.74);
    ctx.quadraticCurveTo(w * 0.93, h * 0.67, w, h * 0.76);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.8);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, h * 0.8);
    ctx.quadraticCurveTo(w * 0.2, h * 0.68, w * 0.42, h * 0.8);
    ctx.quadraticCurveTo(w * 0.62, h * 0.9, w * 0.82, h * 0.74);
    ctx.quadraticCurveTo(w * 0.93, h * 0.67, w, h * 0.76);
    ctx.strokeStyle = rgba(GOLD, 0.2);
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // A spark of stolen fire travels upward, trailing embers.
    var travel = fract(t * 0.04);
    var vis = Math.sin(travel * Math.PI);
    if (vis > 0.01) {
      for (var k = 5; k >= 0; k--) {
        var pr = fract(travel - k * 0.018);
        var tx = w * (0.14 + 0.52 * pr);
        var ty = h * (0.84 - 0.36 * pr) - Math.sin(pr * Math.PI) * h * 0.15;
        if (k === 0) {
          glow(ctx, tx, ty, R * 0.09, 0.5 * vis);
          dot(ctx, tx, ty, 3.2 * s + 1, PALE, 0.95 * vis);
          ctx.strokeStyle = rgba(GOLD, 0.6 * vis);
          ctx.lineWidth = 3 * s;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(tx, ty + 3 * s);
          ctx.lineTo(tx + 14 * s, ty + 24 * s);
          ctx.stroke();
        } else {
          dot(ctx, tx, ty, (3 - k * 0.35) * s, LIGHT, 0.42 * vis * (1 - k / 6));
        }
      }
    }

    for (var i = 0; i < 38; i++) {
      var speed = 0.025 + rnd(i, 5) * 0.045;
      var cy = fract(rnd(i, 4) + t * speed);
      var x = rnd(i, 3) * w + Math.sin(t * (0.6 + rnd(i, 6)) + i) * 22 * s * (0.4 + cy);
      var y = h * (1.02 - cy * 0.92);
      var a = Math.sin(cy * Math.PI) * (0.35 + rnd(i, 7) * 0.4);
      dot(ctx, x, y, (1 + rnd(i, 8) * 2.1) * s, i % 3 === 0 ? PALE : GOLD, a);
    }
  };

  // 2. Odin - two ravens wheel around a watching eye above Mimir's well.
  SCENES["odin-eye"] = function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    var cx = w * 0.5, cy = h * 0.34;
    starField(ctx, w, h, t, 34, 0.3, 11);

    var wy = h * 0.84;
    glow(ctx, cx, wy, R * 0.48, 0.1);
    for (var i = 0; i < 6; i++) {
      var p = fract(t * 0.06 + i / 6);
      var rx = R * (0.08 + p * 0.5);
      ring(ctx, cx, wy, rx, LIGHT, (1 - p) * 0.3, 1.4, 0.2);
    }

    ctx.strokeStyle = rgba(GOLD, 0.07);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy - R * 0.04, R * 0.5, R * 0.17, 0, 0, TAU);
    ctx.stroke();
    for (var r = 0; r < 2; r++) {
      var a = t * 0.42 + r * Math.PI;
      var bx = cx + Math.cos(a) * R * 0.5;
      var by = cy - R * 0.04 + Math.sin(a) * R * 0.17;
      var flap = Math.sin(t * 4 + r * 1.7);
      bird(ctx, bx, by, (0.92 + (Math.sin(a) > 0 ? 0.12 : -0.08)) * s, flap, r === 0 ? 0.95 : 0.75);
    }

    var open = 0.78 + 0.22 * Math.cos(t * 0.6);
    var ew = R * 0.3, eh = R * 0.115 * open;
    glow(ctx, cx, cy, R * 0.32, 0.16 + 0.05 * open);
    ctx.beginPath();
    ctx.moveTo(cx - ew, cy);
    ctx.quadraticCurveTo(cx, cy - eh * 2.1, cx + ew, cy);
    ctx.quadraticCurveTo(cx, cy + eh * 2.1, cx - ew, cy);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.62);
    ctx.fill();
    ctx.strokeStyle = rgba(LIGHT, 0.62);
    ctx.lineWidth = 2;
    ctx.stroke();

    var iris = Math.max(3, R * 0.068 * open);
    glow(ctx, cx, cy, R * 0.12, 0.35, LIGHT);
    dot(ctx, cx, cy, iris, GOLD, 0.85);
    ctx.fillStyle = rgba(INK, 0.92);
    ctx.beginPath();
    ctx.ellipse(cx + Math.sin(t * 0.4) * R * 0.022, cy, Math.max(1.5, iris * 0.32), Math.max(2, iris * 0.85), 0, 0, TAU);
    ctx.fill();
    dot(ctx, cx + iris * 0.4, cy - iris * 0.35, Math.max(1.4, iris * 0.2), PALE, 0.9);

    for (var k = 0; k < 12; k++) {
      var life = fract(t * 0.05 + rnd(k, 21));
      var rx2 = cx + (rnd(k, 22) - 0.5) * R * 1.15;
      var ry = cy + R * 0.34 - life * R * 0.72;
      var ra = Math.sin(life * Math.PI) * 0.34;
      drawRune(ctx, rx2, ry, (11 + rnd(k, 23) * 6) * s, k, ra, t * 0.25 + k);
    }
  };

  // 3. Amaterasu - the sun disc and its rays beside a dark cave arch.
  SCENES["amaterasu-cave"] = function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    var sx = w * 0.29, sy = h * 0.34, sr = R * 0.17;
    starField(ctx, w, h, t, 22, 0.22, 21);
    glow(ctx, sx, sy, sr * 3.4, 0.24);

    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(t * 0.045);
    for (var i = 0; i < 24; i++) {
      var a = i / 24 * TAU;
      var r1 = sr * 1.24;
      var r2 = sr * (1.42 + (i % 2 ? 0.34 : 0.16) + 0.05 * Math.sin(t * 1.3 + i));
      line(ctx, Math.cos(a) * r1, Math.sin(a) * r1, Math.cos(a) * r2, Math.sin(a) * r2, i % 2 ? GOLD : LIGHT, i % 2 ? 0.2 : 0.32, i % 2 ? 1.2 : 2);
    }
    ctx.restore();

    var sg = ctx.createRadialGradient(sx - sr * 0.25, sy - sr * 0.25, sr * 0.1, sx, sy, sr);
    sg.addColorStop(0, rgba(PALE, 0.46));
    sg.addColorStop(0.62, rgba(GOLD, 0.3));
    sg.addColorStop(1, rgba(GOLD, 0.06));
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill();
    ring(ctx, sx, sy, sr, LIGHT, 0.5, 1.8);
    ring(ctx, sx, sy, sr * 0.8, GOLD, 0.2, 1);

    // Rock face on the right with the cave doorway outlined in gold.
    ctx.beginPath();
    ctx.moveTo(w * 0.6, h);
    ctx.quadraticCurveTo(w * 0.6, h * 0.56, w * 0.68, h * 0.4);
    ctx.quadraticCurveTo(w * 0.71, h * 0.22, w * 0.8, h * 0.2);
    ctx.quadraticCurveTo(w * 0.86, h * 0.07, w * 0.94, h * 0.12);
    ctx.lineTo(w, h * 0.08);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.78);
    ctx.fill();

    var cx = w * 0.8, top = h * 0.35, cw = R * 0.105;
    glow(ctx, cx, top + cw, cw * 2.6, 0.18 + 0.05 * Math.sin(t * 0.8));
    ctx.beginPath();
    ctx.moveTo(cx - cw, h);
    ctx.lineTo(cx - cw, top + cw);
    ctx.arc(cx, top + cw, cw, Math.PI, 0);
    ctx.lineTo(cx + cw, h);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.93);
    ctx.fill();
    ctx.strokeStyle = rgba(LIGHT, 0.55 + 0.15 * Math.sin(t * 0.9));
    ctx.lineWidth = 2.2;
    ctx.stroke();
    // A sliver of light escapes around the cave door.
    ctx.beginPath();
    ctx.moveTo(cx - cw * 0.72, h * 0.98);
    ctx.lineTo(cx - cw * 0.72, top + cw * 1.05);
    ctx.strokeStyle = rgba(PALE, 0.26);
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Jewel / mirror glints drifting between sun and cave.
    for (var k = 0; k < 10; k++) {
      var life = fract(t * 0.035 + rnd(k, 24));
      var px = w * 0.36 + (rnd(k, 25) - 0.5) * w * 0.26 + life * w * 0.12;
      var py = h * 0.4 + (rnd(k, 26) - 0.5) * h * 0.4 - life * h * 0.2;
      var pa = Math.sin(life * Math.PI) * 0.5;
      var ps = (3 + rnd(k, 27) * 4) * s;
      glow(ctx, px, py, ps * 3.2, 0.16 * pa);
      line(ctx, px - ps, py, px + ps, py, PALE, pa, 1.2);
      line(ctx, px, py - ps, px, py + ps, PALE, pa, 1.2);
    }
  };

  // 4. Ra - the solar barque rides the night waves while a great serpent coils beneath.
  SCENES["ra-secret-name"] = function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    var horizon = h * 0.73;
    starField(ctx, w, h, t, 38, 0.32, 31);

    var sx = w * 0.5 + Math.sin(t * 0.24) * w * 0.045;
    var sy = h * 0.31 + Math.cos(t * 0.36) * h * 0.018;
    var sr = R * 0.1;
    glow(ctx, sx, sy, sr * 3.4, 0.24);
    dot(ctx, sx, sy, sr, GOLD, 0.5);
    dot(ctx, sx - sr * 0.18, sy - sr * 0.18, sr * 0.58, PALE, 0.28);
    ring(ctx, sx, sy, sr, LIGHT, 0.55, 1.8);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(t * 0.04);
    for (var i = 0; i < 16; i++) {
      var a = i / 16 * TAU;
      var r2 = sr * (1.5 + (i % 2 ? 0.16 : 0.07) + 0.03 * Math.sin(t + i));
      line(ctx, Math.cos(a) * sr * 1.25, Math.sin(a) * sr * 1.25, Math.cos(a) * r2, Math.sin(a) * r2, GOLD, 0.32, 1.4);
    }
    ctx.restore();

    ctx.fillStyle = rgba(INK, 0.58);
    ctx.fillRect(0, horizon, w, h - horizon);

    function wave(yBase, amp, len, speed, phase, alpha, lw) {
      ctx.beginPath();
      for (var x = -24; x <= w + 24; x += 18) {
        var y = yBase + Math.sin(x / len + t * speed + phase) * amp + Math.sin(x / (len * 0.47) - t * speed * 0.6 + phase) * amp * 0.35;
        if (x === -24) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = rgba(GOLD, alpha);
      ctx.lineWidth = lw;
      ctx.stroke();
    }
    for (var j = 0; j < 7; j++) {
      wave(horizon + R * 0.02 + j * R * 0.03, R * (0.011 + j * 0.0025), R * (0.11 + j * 0.02), 0.4 + j * 0.06, j * 1.3, 0.13 + (j === 0 ? 0.14 : 0), 1 + (j === 0 ? 0.6 : 0));
    }

    // The serpent's back rises and falls through the waves.
    var headX = w * 0.5 + Math.sin(t * 0.35) * w * 0.24;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    function serpentY(x) {
      var d = (x - headX) / (w * 0.5);
      return horizon + R * 0.095 + Math.sin(x / (R * 0.09) + t * 0.9) * R * 0.045 + d * d * R * 0.035;
    }
    ctx.beginPath();
    for (var x2 = -40; x2 <= w + 40; x2 += 12) {
      if (x2 === -40) ctx.moveTo(x2, serpentY(x2)); else ctx.lineTo(x2, serpentY(x2));
    }
    ctx.strokeStyle = rgba(INK, 0.92);
    ctx.lineWidth = R * 0.03;
    ctx.stroke();
    ctx.strokeStyle = rgba(GOLD, 0.4);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // scale ticks along its back
    for (var x3 = 20; x3 < w; x3 += 34) {
      var yy = serpentY(x3);
      ctx.beginPath();
      ctx.arc(x3, yy + R * 0.006, R * 0.011, Math.PI * 1.1, Math.PI * 1.9);
      ctx.strokeStyle = rgba(LIGHT, 0.28);
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    // head
    var hy = serpentY(headX);
    ctx.beginPath();
    ctx.ellipse(headX, hy, R * 0.036, R * 0.022, -0.15, 0, TAU);
    ctx.fillStyle = rgba(INK, 0.95);
    ctx.fill();
    ctx.strokeStyle = rgba(LIGHT, 0.55);
    ctx.lineWidth = 1.6;
    ctx.stroke();
    glow(ctx, headX + R * 0.012, hy - R * 0.006, R * 0.028, 0.5);
    dot(ctx, headX + R * 0.014, hy - R * 0.006, R * 0.006, PALE, 0.9);
    ctx.restore();

    // The barque of Ra, bobbing on the first wave.
    var bx = sx, by = horizon - R * 0.035 + Math.sin(t * 0.9) * R * 0.01;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(Math.sin(t * 0.9) * 0.035);
    ctx.beginPath();
    ctx.moveTo(-R * 0.2, -R * 0.005);
    ctx.quadraticCurveTo(-R * 0.11, R * 0.09, 0, R * 0.085);
    ctx.quadraticCurveTo(R * 0.11, R * 0.09, R * 0.2, -R * 0.005);
    ctx.quadraticCurveTo(R * 0.12, R * 0.035, 0, R * 0.03);
    ctx.quadraticCurveTo(-R * 0.12, R * 0.035, -R * 0.2, -R * 0.005);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.92);
    ctx.fill();
    ctx.strokeStyle = rgba(LIGHT, 0.62);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-R * 0.052, R * 0.012);
    ctx.lineTo(-R * 0.036, -R * 0.058);
    ctx.lineTo(R * 0.036, -R * 0.058);
    ctx.lineTo(R * 0.052, R * 0.012);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.85);
    ctx.fill();
    ctx.strokeStyle = rgba(GOLD, 0.45);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // tiny prow and stern finials
    line(ctx, -R * 0.2, -R * 0.005, -R * 0.225, -R * 0.055, LIGHT, 0.6, 2);
    line(ctx, R * 0.2, -R * 0.005, R * 0.225, -R * 0.055, LIGHT, 0.6, 2);
    ctx.restore();
  };

  function lotus(ctx, x, y, r, petals, rot, alpha, open) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    for (var i = 0; i < petals; i++) {
      ctx.save();
      ctx.rotate(i / petals * TAU);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.18);
      ctx.quadraticCurveTo(r * 0.32 * open, -r * 0.62, 0, -r);
      ctx.quadraticCurveTo(-r * 0.32 * open, -r * 0.62, 0, -r * 0.18);
      ctx.closePath();
      ctx.fillStyle = rgba(GOLD, 0.06 * alpha);
      ctx.fill();
      ctx.strokeStyle = rgba(LIGHT, alpha);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function mouse(ctx, x, y, s, dir, phase, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir * s, s);
    // tail
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.bezierCurveTo(-22, 3 + Math.sin(phase) * 4, -25, -8, -34, -3 + Math.cos(phase) * 3);
    ctx.strokeStyle = rgba(GOLD, 0.6 * alpha);
    ctx.lineWidth = 2 / s;
    ctx.lineCap = "round";
    ctx.stroke();
    // body
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 8, 0, 0, TAU);
    ctx.fillStyle = rgba(INK, 0.94);
    ctx.fill();
    ctx.strokeStyle = rgba(LIGHT, 0.66 * alpha);
    ctx.lineWidth = 1.4 / s;
    ctx.stroke();
    // head and ears
    ctx.beginPath();
    ctx.arc(13, -3, 6.5, 0, TAU);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.arc(11, -9, 4.2, 0, TAU);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.arc(16.5, -7, 3.4, 0, TAU);
    ctx.fill(); ctx.stroke();
    dot(ctx, 15.5, -4, 1.2, PALE, 0.9 * alpha);
    ctx.restore();
  }

  // 5. Ganesha - a little mouse runs endless circles around a turning lotus.
  SCENES["ganesha-race"] = function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    var cx = w * 0.5, cy = h * 0.5, lr = R * 0.25, orbit = R * 0.37;
    starField(ctx, w, h, t, 24, 0.25, 41);
    glow(ctx, cx, cy, lr * 2.6, 0.16);
    ring(ctx, cx, cy, orbit, GOLD, 0.14, 1.2);

    lotus(ctx, cx, cy, lr * (0.94 + 0.04 * Math.sin(t * 0.8)), 12, t * 0.05, 0.24, 0.82 + 0.1 * Math.sin(t * 0.8));
    lotus(ctx, cx, cy, lr * 0.66, 8, -t * 0.075 + 0.3, 0.34, 0.72);
    glow(ctx, cx, cy, lr * 0.4, 0.28 + 0.08 * Math.sin(t * 1.7));
    dot(ctx, cx, cy, R * 0.03, PALE, 0.55);

    // footprints of light ahead of the mouse
    var theta = t * 0.85;
    for (var k = 14; k >= 1; k--) {
      var th = theta - k * 0.045;
      dot(ctx, cx + Math.cos(th) * orbit, cy + Math.sin(th) * orbit, 1.8 * s, LIGHT, 0.3 * (1 - k / 15));
    }
    var mx = cx + Math.cos(theta) * orbit;
    var my = cy + Math.sin(theta) * orbit;
    var dir = -Math.sin(theta) >= 0 ? 1 : -1;
    glow(ctx, mx, my, R * 0.07, 0.14);
    mouse(ctx, mx, my, 1.35 * s, dir, t * 12, 1);

    // marigold-like motes drifting upward
    for (var i = 0; i < 22; i++) {
      var life = fract(t * (0.03 + rnd(i, 43) * 0.03) + rnd(i, 42));
      var x = rnd(i, 44) * w + Math.sin(t * 0.7 + i) * 18 * s;
      var y = h * (1 - life);
      dot(ctx, x, y, (1 + rnd(i, 45) * 1.6) * s, i % 3 ? GOLD : PALE, Math.sin(life * Math.PI) * 0.4);
    }
  };

  // 6. Inanna - a point of light descends through seven narrowing gates.
  SCENES["inanna-descent"] = function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    var cx = w * 0.5;
    starField(ctx, w, h, t, 30, 0.28, 51);
    glow(ctx, cx, h * 0.9, R * 0.48, 0.1);

    var p = fract(t * 0.032);
    var descending = p < 0.72;
    var depth = descending ? p / 0.72 : 1 - (p - 0.72) / 0.28;
    var bright = descending ? 1 - depth * 0.62 : 0.38 + depth * 0.62;

    for (var i = 0; i < 7; i++) {
      var gateW = R * (0.46 - i * 0.043);
      var topY = h * (0.075 + i * 0.104);
      var gateH = h * 0.14;
      var ga = (0.15 + 0.05 * Math.sin(t * 0.8 + i)) * (0.65 + 0.35 * (i / 6));
      ctx.beginPath();
      ctx.moveTo(cx - gateW, topY + gateH);
      ctx.lineTo(cx - gateW, topY + gateW * 0.6);
      ctx.quadraticCurveTo(cx - gateW, topY, cx, topY);
      ctx.quadraticCurveTo(cx + gateW, topY, cx + gateW, topY + gateW * 0.6);
      ctx.lineTo(cx + gateW, topY + gateH);
      ctx.strokeStyle = rgba(GOLD, ga);
      ctx.lineWidth = i === 0 ? 1.8 : 1.1;
      ctx.stroke();
      dot(ctx, cx, topY, 1.8 * s, LIGHT, 0.35);
      // a small seven-pointed mark on each threshold
      for (var k = -1; k <= 1; k++) {
        dot(ctx, cx + k * gateW * 0.4, topY + gateH * 0.55, 1.2 * s, GOLD, ga * 0.7);
      }
    }

    var gy = h * (0.06 + depth * 0.78);
    var gx = cx + Math.sin(t * 0.6) * R * 0.022;
    glow(ctx, gx, gy, R * 0.13, 0.38 * bright);
    dot(ctx, gx, gy, R * 0.022 + 2 * s, PALE, 0.85 * bright);
    ring(ctx, gx, gy, R * 0.04, LIGHT, 0.4 * bright, 1.2);
    // tiny crown above the traveller
    for (var c = -1; c <= 1; c++) {
      line(ctx, gx + c * R * 0.012, gy - R * 0.036, gx + c * R * 0.02, gy - R * 0.055, LIGHT, 0.5 * bright, 1.2);
    }
    for (var q = 1; q <= 5; q++) {
      dot(ctx, gx + Math.sin(t * 0.9 + q) * R * 0.02, gy + q * R * 0.035, (2.6 - q * 0.35) * s, GOLD, 0.22 * bright * (1 - q / 6));
    }
  };

  function jackalEyes(ctx, x, y, spread, alpha, blink) {
    for (var i = 0; i < 2; i++) {
      var ex = x + (i ? spread : -spread);
      var dir = i ? 1 : -1;
      ctx.save();
      ctx.translate(ex, y);
      ctx.rotate(dir * 0.2);
      var open = Math.max(0.08, blink);
      ctx.beginPath();
      ctx.ellipse(0, 0, spread * 0.42, spread * 0.17 * open, 0, 0, TAU);
      ctx.fillStyle = rgba(INK, 0.88);
      ctx.fill();
      ctx.strokeStyle = rgba(GOLD, 0.55 * alpha);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      if (open > 0.2) {
        glow(ctx, 0, 0, spread * 0.22, 0.34 * alpha);
        dot(ctx, 0, 0, Math.max(1.4, spread * 0.07), PALE, 0.82 * alpha);
      }
      ctx.restore();
    }
  }

  // 7. Hero Twins - the sacred ball bounces across the ballcourt, watched from the dark.
  SCENES["hero-twins"] = function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    var floor = h * 0.84;
    starField(ctx, w, h, t, 26, 0.26, 61);
    glow(ctx, w * 0.5, floor + R * 0.05, R * 0.45, 0.08);

    // dark ground and the ballcourt line
    ctx.fillStyle = rgba(INK, 0.72);
    ctx.fillRect(0, floor, w, h - floor);
    line(ctx, w * 0.06, floor, w * 0.94, floor, GOLD, 0.22, 1.4);
    for (var m = 0; m < 9; m++) {
      var mx = w * (0.1 + m * 0.1);
      line(ctx, mx, floor, mx + w * 0.04, h, GOLD, 0.07, 1);
    }
    ring(ctx, w * 0.5, floor + R * 0.16, R * 0.24, GOLD, 0.07, 1.2, 0.24);

    // two pairs of underworld eyes, blinking out of rhythm
    var blinkA = fract(t * 0.055 + 0.2) > 0.92 ? 0.12 : 1;
    var blinkB = fract(t * 0.055 + 0.68) > 0.93 ? 0.12 : 1;
    jackalEyes(ctx, w * 0.18, floor - R * 0.025, R * 0.028, 0.9, blinkA);
    jackalEyes(ctx, w * 0.82, floor - R * 0.035, R * 0.024, 0.7, blinkB);

    function ballAt(tt) {
      var p = fract(tt / 6.5);
      var x = w * (0.16 + 0.68 * (0.5 - 0.5 * Math.cos(p * TAU)));
      var bounce = Math.abs(Math.sin(tt * 2.35)) * R * 0.17 * (0.35 + 0.65 * Math.sin(p * Math.PI));
      return [x, floor - R * 0.055 - bounce];
    }

    // glowing trail
    for (var k = 9; k >= 1; k--) {
      var prev = ballAt(t - k * 0.055);
      dot(ctx, prev[0], prev[1], (4.4 - k * 0.28) * s, GOLD, 0.25 * (1 - k / 10));
    }
    var bp = ballAt(t);
    glow(ctx, bp[0], bp[1], R * 0.1, 0.32);
    dot(ctx, bp[0], bp[1], R * 0.026, INK, 0.95);
    ring(ctx, bp[0], bp[1], R * 0.026, LIGHT, 0.7, 2);
    ctx.save();
    ctx.translate(bp[0], bp[1]);
    ctx.rotate(t * 1.6);
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 0.022, R * 0.011, 0.5, 0, TAU);
    ctx.strokeStyle = rgba(GOLD, 0.5);
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();

    // dust kicked up where the ball touches the court
    for (var d = 0; d < 8; d++) {
      var dx = bp[0] + (rnd(d, 66) - 0.5) * R * 0.12;
      var dy = floor - rnd(d, 67) * R * 0.02;
      dot(ctx, dx, dy, 1.2 * s, LIGHT, 0.18 * pulse(t, 2, d));
    }
  };

  // 8. Maui - the sun is caught in a rope noose above the island.
  SCENES["maui-sun"] = function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    starField(ctx, w, h, t, 22, 0.22, 71);
    var sx = w * 0.55 + Math.sin(t * 0.2) * w * 0.055;
    var sy = h * 0.36 + Math.cos(t * 0.33) * h * 0.016;
    var sr = R * 0.12;
    glow(ctx, sx, sy, sr * 3.2, 0.26);

    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(t * 0.035);
    for (var i = 0; i < 26; i++) {
      var a = i / 26 * TAU;
      var r2 = sr * (1.45 + (i % 2 ? 0.3 : 0.12) + 0.05 * Math.sin(t * 1.1 + i));
      line(ctx, Math.cos(a) * sr * 1.24, Math.sin(a) * sr * 1.24, Math.cos(a) * r2, Math.sin(a) * r2, GOLD, i % 2 ? 0.2 : 0.32, i % 2 ? 1.2 : 1.8);
    }
    ctx.restore();

    var sg = ctx.createRadialGradient(sx - sr * 0.2, sy - sr * 0.2, sr * 0.1, sx, sy, sr);
    sg.addColorStop(0, rgba(PALE, 0.52));
    sg.addColorStop(0.7, rgba(GOLD, 0.3));
    sg.addColorStop(1, rgba(GOLD, 0.06));
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill();
    ring(ctx, sx, sy, sr, LIGHT, 0.55, 1.8);

    // three coils of the magic rope
    for (var l = 0; l < 3; l++) {
      var ang = -0.55 + l * 0.5 + Math.sin(t * 0.4 + l) * 0.1;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.ellipse(0, 0, sr * 1.34, sr * 0.26, 0, 0, TAU);
      ctx.strokeStyle = rgba(GOLD, 0.18);
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, sr * 1.34, sr * 0.26, 0, 0, TAU);
      ctx.strokeStyle = rgba(LIGHT, 0.56);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // rope running down to the mountain
    var ax = w * 0.17, ay = h * 0.79;
    var endX = sx + Math.cos(t * 0.4) * sr * 1.1;
    var endY = sy + Math.sin(t * 0.4) * sr * 0.28 + sr * 0.16;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(w * 0.38, h * 0.9, endX, endY);
    ctx.strokeStyle = rgba(GOLD, 0.25);
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = rgba(LIGHT, 0.55);
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // island silhouette and tiny rope-holder
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.86);
    ctx.quadraticCurveTo(w * 0.08, h * 0.75, w * 0.16, h * 0.79);
    ctx.quadraticCurveTo(w * 0.24, h * 0.83, w * 0.34, h * 0.92);
    ctx.lineTo(w * 0.42, h);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.88);
    ctx.fill();
    ctx.strokeStyle = rgba(GOLD, 0.25);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ax, ay - R * 0.045, R * 0.012, 0, TAU);
    ctx.fillStyle = rgba(INK, 0.95);
    ctx.fill();
    ctx.strokeStyle = rgba(LIGHT, 0.5);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    line(ctx, ax, ay - R * 0.032, ax, ay - R * 0.005, GOLD, 0.45, 2);

    for (var e = 0; e < 20; e++) {
      var life = fract(t * (0.03 + rnd(e, 73) * 0.03) + rnd(e, 72));
      dot(ctx, rnd(e, 74) * w + Math.sin(t + e) * 16 * s, h * (1 - life), (1 + rnd(e, 75) * 1.4) * s, GOLD, Math.sin(life * Math.PI) * 0.32);
    }
  };

  function blossom(ctx, x, y, r, rot, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    for (var i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate(i / 6 * TAU);
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.62, r * 0.26, r * 0.5, 0, 0, TAU);
      ctx.fillStyle = rgba(GOLD, 0.16 * alpha);
      ctx.fill();
      ctx.strokeStyle = rgba(LIGHT, 0.55 * alpha);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
    glow(ctx, 0, 0, r * 0.8, 0.3 * alpha);
    dot(ctx, 0, 0, r * 0.18, PALE, 0.7 * alpha);
    ctx.restore();
  }

  function branch(ctx, x, y, len, ang, depth, seed, t, alpha) {
    var sway = Math.sin(t * 0.4 + seed * 2.1 + depth) * 0.025;
    var ex = x + Math.cos(ang + sway) * len;
    var ey = y + Math.sin(ang + sway) * len;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(ex, ey);
    ctx.strokeStyle = rgba(GOLD, alpha);
    ctx.lineWidth = Math.max(1, depth * 1.05);
    ctx.stroke();
    if (depth <= 0) return;
    for (var i = 0; i < 2; i++) {
      var spread = 0.42 + hash(seed * 3.1 + i) * 0.28;
      var dir = i === 0 ? -1 : 1;
      branch(ctx, ex, ey, len * (0.62 + hash(seed * 5.7 + i) * 0.12), ang + dir * spread + sway, depth - 1, seed * 2.3 + i * 7.1, t, alpha * 0.86);
    }
  }

  // 9. Persephone - blossoms and spring on one side, bare branches and snow on the other.
  SCENES["persephone-pomegranate"] = function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    var mid = w * 0.5;
    glow(ctx, w * 0.24, h * 0.62, R * 0.42, 0.1, PALE);
    glow(ctx, w * 0.8, h * 0.28, R * 0.36, 0.055, LIGHT);
    starField(ctx, w, h, t, 18, 0.2, 95);

    // left: blossoms blooming and petals drifting upward
    for (var i = 0; i < 9; i++) {
      var bx = w * (0.04 + 0.4 * rnd(i, 96));
      var by = h * (0.16 + 0.76 * rnd(i, 97));
      var br = R * (0.02 + 0.024 * rnd(i, 98));
      var bloom = 0.82 + 0.18 * Math.sin(t * 0.65 + i * 1.4);
      blossom(ctx, bx, by, br * bloom, t * 0.06 + i, 0.85);
    }
    for (var p = 0; p < 18; p++) {
      var life = fract(t * (0.025 + rnd(p, 100) * 0.025) + rnd(p, 101));
      var px = w * (0.03 + 0.44 * rnd(p, 102)) + Math.sin(t * 0.8 + p) * 14 * s;
      var py = h * (1.02 - life * 0.98);
      leaf(ctx, px, py, (7 + rnd(p, 103) * 6) * s * 1.4, (3 + rnd(p, 104) * 2.5) * s, t * 0.5 + p, GOLD, 0.3 * Math.sin(life * Math.PI), 0.4 * Math.sin(life * Math.PI));
    }

    // right: a bare winter tree and falling snow
    branch(ctx, w * 1.02, h * 0.94, R * 0.15, -2.35, 4, 3, t, 0.3);
    branch(ctx, w * 0.9, h * 1.02, R * 0.13, -1.95, 4, 8, t, 0.24);
    for (var n = 0; n < 40; n++) {
      var sl = fract(rnd(n, 107) + t * (0.025 + rnd(n, 108) * 0.035));
      var nx = w * (0.52 + 0.48 * rnd(n, 109)) + Math.sin(t * 0.7 + n) * 16 * s;
      var ny = sl * h;
      var na = Math.sin(sl * Math.PI) * (0.22 + rnd(n, 110) * 0.25);
      if (n % 4 === 0) ring(ctx, nx, ny, (2.5 + rnd(n, 111) * 2) * s, LIGHT, na, 1);
      else dot(ctx, nx, ny, (0.9 + rnd(n, 112) * 1.6) * s, PALE, na);
    }

    // the pomegranate's seeds hang between the two seasons
    line(ctx, mid, h * 0.1, mid, h * 0.9, GOLD, 0.1, 1);
    for (var k = 0; k < 7; k++) {
      var sy = h * (0.18 + k * 0.1 + 0.02 * Math.sin(t * 0.5 + k));
      var sx = mid + Math.sin(t * 0.4 + k * 0.9) * R * 0.03;
      var pu = 0.5 + 0.5 * Math.sin(t * 0.9 + k * 1.7);
      glow(ctx, sx, sy, R * 0.045, 0.25 + 0.12 * pu);
      dot(ctx, sx, sy, (3.2 + pu * 1.4) * s, k % 2 ? PALE : LIGHT, 0.75 + 0.2 * pu);
    }
  };

  // 10. Thor - lightning over the waves, the World Serpent arching through the sea, a fishing line.
  SCENES["thor-world-serpent"] = function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    var horizon = h * 0.7;
    starField(ctx, w, h, t, 14, 0.14, 121);

    // storm clouds massed along the top
    for (var c = 0; c < 6; c++) {
      var ccx = w * (0.08 + c * 0.18) + Math.sin(t * 0.12 + c) * 26 * s;
      var ccy = h * (0.05 + 0.06 * rnd(c, 122));
      var crx = R * (0.18 + 0.08 * rnd(c, 123));
      var cry = R * 0.06;
      ctx.beginPath();
      ctx.ellipse(ccx, ccy, crx, cry, 0, 0, TAU);
      ctx.fillStyle = rgba(INK, 0.55);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(ccx, ccy, crx * 0.86, cry * 0.86, 0, Math.PI * 1.08, Math.PI * 1.92);
      ctx.strokeStyle = rgba(GOLD, 0.15);
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    function wave(y, amp, len, speed, phase, a, lw) {
      ctx.beginPath();
      for (var x = -24; x <= w + 24; x += 18) {
        var yy = y + Math.sin(x / len + t * speed + phase) * amp + Math.sin(x / (len * 0.45) - t * speed * 0.6 + phase) * amp * 0.35;
        if (x === -24) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.strokeStyle = rgba(GOLD, a);
      ctx.lineWidth = lw;
      ctx.stroke();
    }

    ctx.fillStyle = rgba(INK, 0.6);
    ctx.fillRect(0, horizon, w, h - horizon);
    for (var j = 0; j < 6; j++) {
      wave(horizon + R * 0.02 + j * R * 0.032, R * (0.012 + j * 0.0025), R * (0.1 + j * 0.02), 0.45 + j * 0.07, j * 1.4, 0.12 + (j === 0 ? 0.14 : 0), 1 + (j === 0 ? 0.6 : 0));
    }

    // lightning
    var flash = fract(t / 4.6 + 0.15);
    if (flash < 0.07) {
      var fa = Math.sin(flash / 0.07 * Math.PI) * (0.68 + 0.32 * Math.sin(t * 68));
      var x0 = w * 0.72, y0 = h * 0.08;
      ctx.save();
      glow(ctx, x0, h * 0.3, R * 0.34, 0.2 * fa);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 - w * 0.028, h * 0.23);
      ctx.lineTo(x0 + w * 0.02, h * 0.25);
      ctx.lineTo(x0 - w * 0.012, h * 0.41);
      ctx.lineTo(x0 + w * 0.036, h * 0.43);
      ctx.lineTo(x0 + w * 0.014, horizon);
      ctx.strokeStyle = rgba(PALE, 0.72 * fa);
      ctx.lineWidth = 2.4;
      ctx.lineJoin = "miter";
      ctx.stroke();
      ctx.restore();
    }

    // the World Serpent's back arches above the waves
    function serpY(x) {
      var k = Math.abs(Math.sin(x / (w * 0.25) + t * 0.32));
      return horizon + R * 0.075 - Math.pow(k, 1.5) * R * 0.17;
    }
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (var x = -30; x <= w + 30; x += 10) {
      if (x === -30) ctx.moveTo(x, serpY(x)); else ctx.lineTo(x, serpY(x));
    }
    ctx.strokeStyle = rgba(GOLD, 0.12);
    ctx.lineWidth = R * 0.062;
    ctx.stroke();
    ctx.strokeStyle = rgba(INK, 0.96);
    ctx.lineWidth = R * 0.046;
    ctx.stroke();
    ctx.strokeStyle = rgba(LIGHT, 0.55);
    ctx.lineWidth = 2;
    ctx.stroke();
    for (var xx = 12; xx < w; xx += 26) {
      var sy2 = serpY(xx);
      if (sy2 < horizon) {
        ctx.beginPath();
        ctx.arc(xx, sy2 + R * 0.012, R * 0.012, Math.PI * 1.12, Math.PI * 1.88);
        ctx.strokeStyle = rgba(GOLD, 0.35);
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
    // head at the crest nearest the middle
    var u = w * 0.52 / (w * 0.25);
    var n = Math.round((u - Math.PI / 2 - t * 0.32) / Math.PI);
    var hx = (Math.PI / 2 + n * Math.PI - t * 0.32) * w * 0.25;
    var hy = serpY(hx);
    ctx.beginPath();
    ctx.ellipse(hx, hy - R * 0.008, R * 0.042, R * 0.026, 0, 0, TAU);
    ctx.fillStyle = rgba(INK, 0.96);
    ctx.fill();
    ctx.strokeStyle = rgba(LIGHT, 0.55);
    ctx.lineWidth = 1.6;
    ctx.stroke();
    line(ctx, hx - R * 0.018, hy - R * 0.028, hx - R * 0.035, hy - R * 0.06, GOLD, 0.5, 1.6);
    line(ctx, hx + R * 0.018, hy - R * 0.028, hx + R * 0.035, hy - R * 0.06, GOLD, 0.5, 1.6);
    glow(ctx, hx + R * 0.012, hy - R * 0.012, R * 0.022, 0.5);
    dot(ctx, hx + R * 0.013, hy - R * 0.012, R * 0.006, PALE, 0.9);
    ctx.restore();

    // Thor's boat, mast, and the line dropping into the deep
    var bx = w * 0.24, by = horizon - R * 0.012 + Math.sin(t * 1.1) * R * 0.008;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(Math.sin(t * 1.1) * 0.035);
    ctx.beginPath();
    ctx.moveTo(-R * 0.15, -R * 0.015);
    ctx.quadraticCurveTo(-R * 0.07, R * 0.065, 0, R * 0.06);
    ctx.quadraticCurveTo(R * 0.07, R * 0.065, R * 0.15, -R * 0.015);
    ctx.quadraticCurveTo(R * 0.07, R * 0.02, 0, R * 0.018);
    ctx.quadraticCurveTo(-R * 0.07, R * 0.02, -R * 0.15, -R * 0.015);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.95);
    ctx.fill();
    ctx.strokeStyle = rgba(LIGHT, 0.55);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    line(ctx, 0, R * 0.015, 0, -R * 0.15, GOLD, 0.45, 2.4);
    // sail
    ctx.beginPath();
    ctx.moveTo(R * 0.008, -R * 0.145);
    ctx.quadraticCurveTo(R * 0.095, -R * 0.085, R * 0.008, -R * 0.025);
    ctx.closePath();
    ctx.fillStyle = rgba(GOLD, 0.12);
    ctx.fill();
    ctx.strokeStyle = rgba(LIGHT, 0.5);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    var mastX = bx, mastY = by - R * 0.15;
    var lineEndX = w * 0.5 + Math.sin(t * 0.7) * R * 0.02;
    var lineEndY = horizon + R * 0.11 + Math.sin(t * 1.3) * R * 0.015;
    ctx.beginPath();
    ctx.moveTo(mastX, mastY);
    ctx.quadraticCurveTo(w * 0.36, mastY - R * 0.02, lineEndX, lineEndY);
    ctx.strokeStyle = rgba(PALE, 0.4);
    ctx.lineWidth = 1.3;
    ctx.stroke();
    glow(ctx, lineEndX, lineEndY, R * 0.035, 0.35 + 0.1 * Math.sin(t * 2));
    dot(ctx, lineEndX, lineEndY, 3 * s, PALE, 0.85);
  };

  function seaPlant(ctx, x, baseY, len, ang, t, phase, alpha) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.rotate(Math.sin(t * 0.6 + phase) * 0.08);
    for (var i = -2; i <= 2; i++) {
      var a = ang + i * 0.22;
      var ex = Math.cos(a) * len * (1 - Math.abs(i) * 0.12);
      var ey = Math.sin(a) * len * (1 - Math.abs(i) * 0.12);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(ex * 0.25, ey * 0.65, ex, ey);
      ctx.strokeStyle = rgba(GOLD, alpha * (1 - Math.abs(i) * 0.12));
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  function turtle(ctx, x, y, sc, t, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 0.35) * 0.045);
    var stroke = rgba(LIGHT, 0.6 * alpha);
    var fill = rgba(INK, 0.86);
    // rear and front flippers, gently rowing
    var flapF = Math.sin(t * 1.3) * 0.28;
    var flapR = Math.sin(t * 1.3 + 1.3) * 0.2;
    ctx.save();
    ctx.translate(58 * sc, 38 * sc);
    ctx.rotate(0.45 + flapF);
    ctx.beginPath(); ctx.ellipse(0, 0, 42 * sc, 14 * sc, 0, 0, TAU);
    ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(-62 * sc, 34 * sc);
    ctx.rotate(0.5 + flapR);
    ctx.beginPath(); ctx.ellipse(0, 0, 28 * sc, 10 * sc, 0, 0, TAU);
    ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    // head
    ctx.beginPath();
    ctx.ellipse(116 * sc, -4 * sc, 30 * sc, 21 * sc, -0.08, 0, TAU);
    ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 2.2; ctx.stroke();
    dot(ctx, 128 * sc, -9 * sc, 3.4 * sc, PALE, 0.9 * alpha);
    // tail
    ctx.beginPath();
    ctx.moveTo(-108 * sc, 2 * sc); ctx.lineTo(-140 * sc, 8 * sc); ctx.lineTo(-104 * sc, 16 * sc);
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 1.8; ctx.stroke();
    // shell
    ctx.beginPath();
    ctx.ellipse(0, 0, 104 * sc, 64 * sc, 0, 0, TAU);
    ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, 92 * sc, 52 * sc, 0, 0, TAU);
    ctx.strokeStyle = rgba(GOLD, 0.35 * alpha); ctx.lineWidth = 1.4; ctx.stroke();
    // shell plates
    var cols = [-64, -32, 0, 32, 64];
    var rows = [-24, 0, 24];
    for (var r = 0; r < rows.length; r++) {
      for (var c = 0; c < cols.length; c++) {
        var px = (cols[c] + (r === 1 ? 16 : 0)) * sc;
        var py = rows[r] * sc;
        if ((px * px) / (82 * sc * 82 * sc) + (py * py) / (44 * sc * 44 * sc) > 1) continue;
        ctx.beginPath();
        ctx.ellipse(px, py, 12 * sc, 9 * sc, 0.2, 0, TAU);
        ctx.strokeStyle = rgba(GOLD, 0.35 * alpha); ctx.lineWidth = 1.3; ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 11. Urashima Taro - a turtle glides under the sea among bubbles and sea fans.
  SCENES["urashima-taro"] = function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    glow(ctx, w * 0.5, h * 0.12, R * 0.5, 0.12, PALE);

    // surface swell lines high above
    for (var j = 0; j < 4; j++) {
      ctx.beginPath();
      for (var x = -20; x <= w + 20; x += 20) {
        var yy = h * 0.1 + j * R * 0.03 + Math.sin(x / (R * 0.16) + t * (0.5 + j * 0.1) + j) * R * 0.012;
        if (x === -20) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.strokeStyle = rgba(GOLD, 0.16 - j * 0.02);
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }

    // slanted shafts of light filtering down
    for (var b = 0; b < 5; b++) {
      var x0 = w * (0.08 + b * 0.2) + Math.sin(t * 0.2 + b) * R * 0.04;
      var topW = R * 0.1, botW = R * 0.22, len = h * 0.92;
      var lg = ctx.createLinearGradient(0, h * 0.08, 0, h);
      lg.addColorStop(0, rgba(GOLD, 0.07 + 0.02 * Math.sin(t * 0.5 + b)));
      lg.addColorStop(1, rgba(GOLD, 0));
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(x0 - topW * 0.4, h * 0.08);
      ctx.lineTo(x0 + topW * 0.4, h * 0.08);
      ctx.lineTo(x0 + R * 0.16 + botW * 0.5, len);
      ctx.lineTo(x0 + R * 0.16 - botW * 0.5, len);
      ctx.closePath();
      ctx.fill();
    }

    // sea fans along the bottom
    for (var p = 0; p < 7; p++) {
      var px = w * (0.05 + p * 0.15) + (rnd(p, 115) - 0.5) * w * 0.06;
      var len = R * (0.12 + rnd(p, 116) * 0.1);
      seaPlant(ctx, px, h + 6, len, -Math.PI / 2 - 0.1 + (rnd(p, 117) - 0.5) * 0.3, t, p * 1.3, 0.2 + rnd(p, 118) * 0.1);
    }

    // the turtle
    var tx = w * (0.5 + 0.1 * Math.sin(t * 0.24));
    var ty = h * 0.54 + Math.sin(t * 0.6) * h * 0.022;
    glow(ctx, tx, ty, R * 0.27, 0.08);
    turtle(ctx, tx, ty, R / 800 * 0.95, t, 1);

    // rising bubbles
    for (var i = 0; i < 34; i++) {
      var life = fract(rnd(i, 91) + t * (0.018 + rnd(i, 92) * 0.03));
      var bx = rnd(i, 93) * w + Math.sin(t * (0.5 + rnd(i, 94)) + i) * R * 0.022;
      var by = h * (1.04 - life * 1.04);
      var ba = Math.sin(life * Math.PI) * (0.3 + rnd(i, 95) * 0.25);
      var br = (1.4 + rnd(i, 96) * 3.4) * s;
      if (i % 3 === 0) {
        ring(ctx, bx, by, br, LIGHT, ba * 0.8, 1.2);
        dot(ctx, bx - br * 0.3, by - br * 0.3, Math.max(0.8, br * 0.22), PALE, ba);
      } else {
        dot(ctx, bx, by, br * 0.6, LIGHT, ba * 0.7);
      }
    }

    // the tide-jewel box resting on the seabed, glowing softly
    var kx = w * 0.8, ky = h * 0.84 + Math.sin(t * 0.8) * 2 * s;
    ctx.save();
    ctx.translate(kx, ky);
    ctx.rotate(-0.08 + Math.sin(t * 0.5) * 0.03);
    glow(ctx, 0, 0, R * 0.1, 0.22 + 0.05 * Math.sin(t * 1.2));
    ctx.strokeStyle = rgba(LIGHT, 0.55);
    ctx.lineWidth = 1.6;
    ctx.fillStyle = rgba(INK, 0.86);
    ctx.beginPath(); ctx.rect(-31 * s, -12 * s, 62 * s, 38 * s); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.rect(-36 * s, -25 * s, 72 * s, 14 * s); ctx.fill(); ctx.stroke();
    line(ctx, -11 * s, -25 * s, -11 * s, 26 * s, GOLD, 0.4, 1.4);
    line(ctx, 11 * s, -25 * s, 11 * s, 26 * s, GOLD, 0.4, 1.4);
    glow(ctx, 0, -4 * s, 12 * s, 0.4);
    dot(ctx, 0, -4 * s, 3 * s, PALE, 0.9);
    ctx.restore();
  };

  function wing(ctx, x, y, dir, span, flap, t, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.rotate(-0.05 + flap);
    // leading edge of the wing
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(span * 0.35, -span * 0.44, span, -span * 0.36);
    ctx.strokeStyle = rgba(LIGHT, 0.55 * alpha);
    ctx.lineWidth = 2.2;
    ctx.stroke();
    // long flight feathers fanning downward
    for (var i = 0; i < 9; i++) {
      var u = (i + 1) / 9;
      var ox = span * u * 0.94;
      var oy = -span * 0.38 * Math.sin(u * Math.PI / 2);
      var fl = span * (0.3 - 0.12 * u);
      var tx = ox + span * 0.15;
      var ty = oy + fl;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.quadraticCurveTo(ox + span * 0.17, oy + fl * 0.32, tx, ty);
      ctx.strokeStyle = rgba(LIGHT, 0.42 * alpha);
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    // a shorter row of coverts
    for (var k = 0; k < 8; k++) {
      var v = (k + 1) / 8;
      var cx0 = span * v * 0.78;
      var cy0 = -span * 0.35 * Math.sin(v * Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(cx0, cy0);
      ctx.quadraticCurveTo(cx0 + span * 0.1, cy0 + span * 0.07, cx0 + span * 0.11, cy0 + span * 0.19);
      ctx.strokeStyle = rgba(GOLD, 0.34 * alpha);
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
  }

  // 12. Isis - outstretched wings beat on either side of a Djed pillar as scattered pieces gather.
  SCENES["isis-searches-osiris"] = function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    var cx = w * 0.5, cy = h * 0.52;
    starField(ctx, w, h, t, 28, 0.26, 131);
    glow(ctx, cx, cy, R * 0.42, 0.14);

    var span = Math.min(R * 0.42, w * 0.42);
    var flap = Math.sin(t * 0.85) * 0.07;
    wing(ctx, cx, cy - R * 0.07, -1, span, flap, t, 0.95);
    wing(ctx, cx, cy - R * 0.07, 1, span, flap, t, 0.95);

    // Djed pillar: a shaft with four crossbars, each bar pulsing in turn
    var top = cy - R * 0.05, bottom = cy + R * 0.35;
    var shaftW = R * 0.038;
    ctx.fillStyle = rgba(INK, 0.8);
    ctx.strokeStyle = rgba(LIGHT, 0.48);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.rect(cx - shaftW / 2, top, shaftW, bottom - top);
    ctx.fill();
    ctx.stroke();
    line(ctx, cx, top + R * 0.01, cx, bottom - R * 0.01, GOLD, 0.3, 1.2);
    for (var i = 0; i < 4; i++) {
      var bw = R * (0.17 - i * 0.018);
      var by = top + R * 0.03 + i * R * 0.058;
      var ba = 0.45 + 0.28 * Math.sin(t * 1.1 - i * 0.7);
      ctx.fillStyle = rgba(GOLD, 0.09);
      ctx.strokeStyle = rgba(LIGHT, ba);
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.rect(cx - bw / 2, by, bw, R * 0.026);
      ctx.fill();
      ctx.stroke();
    }

    // scattered fragments drifting in toward the pillar
    for (var k = 0; k < 26; k++) {
      var ang = rnd(k, 132) * TAU + t * (0.05 + rnd(k, 133) * 0.07) * (k % 2 ? 1 : -1);
      var gather = 0.74 + 0.26 * Math.cos(t * 0.32 + k * 1.7);
      var rad = R * (0.17 + 0.3 * rnd(k, 134)) * gather;
      var fx = cx + Math.cos(ang) * rad;
      var fy = cy + Math.sin(ang) * rad * 1.15;
      var fa = (0.3 + 0.35 * pulse(t, 1.1, k)) * gather;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(ang + t * 0.3);
      var fs = (4 + rnd(k, 135) * 7) * s;
      ctx.strokeStyle = rgba(k % 3 === 0 ? PALE : GOLD, fa);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-fs, 0); ctx.lineTo(fs, 0);
      ctx.stroke();
      ctx.restore();
    }
  };

  // 13. Savitri - two steady diya flames linked by a thread of light in a night forest.
  SCENES["savitri-death"] = function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    starField(ctx, w, h, t, 34, 0.3, 141);

    // dark tree trunks framing the scene
    for (var side = -1; side <= 1; side += 2) {
      for (var k = 0; k < 3; k++) {
        var tx = side < 0 ? w * (0.03 + k * 0.055) : w * (0.97 - k * 0.055);
        var tw = R * (0.05 - k * 0.011);
        var top = h * (0.06 + k * 0.06);
        ctx.beginPath();
        ctx.moveTo(tx - tw * 0.8, h);
        ctx.quadraticCurveTo(tx - tw * 0.55, h * 0.55, tx - tw * 0.35, top);
        ctx.lineTo(tx + tw * 0.35, top);
        ctx.quadraticCurveTo(tx + tw * 0.55, h * 0.55, tx + tw * 0.8, h);
        ctx.closePath();
        ctx.fillStyle = rgba(INK, 0.68);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(tx + tw * 0.38, top + h * 0.02);
        ctx.quadraticCurveTo(tx + tw * 0.6, h * 0.5, tx + tw * 0.82, h);
        ctx.strokeStyle = rgba(GOLD, 0.14);
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
    // heavy canopy in the top corners
    for (var c = -1; c <= 1; c += 2) {
      ctx.beginPath();
      ctx.ellipse(c < 0 ? 0 : w, h * 0.04, R * 0.34, R * 0.16, 0, 0, TAU);
      ctx.fillStyle = rgba(INK, 0.5);
      ctx.fill();
    }

    // two diyas: Savitri's larger flame and Satyavan's smaller one
    var x1 = w * 0.41, x2 = w * 0.59, dy = h * 0.83;
    glow(ctx, x1, dy - R * 0.08, R * 0.32, 0.2 + 0.03 * Math.sin(t * 2.2));
    glow(ctx, x2, dy - R * 0.06, R * 0.26, 0.17 + 0.03 * Math.sin(t * 2.4 + 1));
    function diya(x, y, sc) {
      ctx.beginPath();
      ctx.moveTo(x - 30 * sc, y);
      ctx.quadraticCurveTo(x, y + 22 * sc, x + 30 * sc, y);
      ctx.quadraticCurveTo(x, y + 7 * sc, x - 30 * sc, y);
      ctx.closePath();
      ctx.fillStyle = rgba(INK, 0.92);
      ctx.fill();
      ctx.strokeStyle = rgba(LIGHT, 0.6);
      ctx.lineWidth = 1.7;
      ctx.stroke();
    }
    diya(x1, dy, s * 1.05);
    diya(x2, dy, s * 0.9);
    flame(ctx, x1, dy - 1, R * 0.072, t, 0.3, 1);
    flame(ctx, x2, dy - 1, R * 0.056, t, 1.9, 1);

    // the bond of light arcing between the two flames
    var tipY1 = dy - R * 0.072 * 1.55, tipY2 = dy - R * 0.056 * 1.55;
    var cxp = (x1 + x2) / 2, cyp = Math.min(tipY1, tipY2) - R * 0.22;
    ctx.beginPath();
    ctx.moveTo(x1, tipY1);
    ctx.quadraticCurveTo(cxp, cyp, x2, tipY2);
    ctx.strokeStyle = rgba(PALE, 0.3);
    ctx.lineWidth = 1.3;
    ctx.stroke();
    for (var p = 0; p < 5; p++) {
      var u = fract(t * 0.11 + p / 5);
      var qx = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * cxp + u * u * x2;
      var qy = (1 - u) * (1 - u) * tipY1 + 2 * (1 - u) * u * cyp + u * u * tipY2;
      var qa = Math.sin(u * Math.PI);
      glow(ctx, qx, qy, R * 0.024, 0.28 * qa);
      dot(ctx, qx, qy, 2.6 * s, PALE, 0.85 * qa);
    }

    // fireflies wandering through the trees
    for (var i = 0; i < 28; i++) {
      var bx = w * (0.08 + 0.84 * rnd(i, 142));
      var byy = h * (0.2 + 0.64 * rnd(i, 143));
      var fx = bx + Math.sin(t * (0.2 + rnd(i, 144) * 0.35) + i) * R * 0.045;
      var fy = byy + Math.cos(t * (0.18 + rnd(i, 145) * 0.3) + i * 1.3) * R * 0.035;
      var fa = 0.16 + 0.5 * Math.pow(pulse(t, 0.7 + rnd(i, 146) * 1.3, i * 2.1), 2);
      glow(ctx, fx, fy, R * 0.022, 0.2 * fa);
      dot(ctx, fx, fy, (1.3 + rnd(i, 147) * 1.2) * s, PALE, fa);
    }
  };

  // 14. Gilgamesh - the plant of renewal glows beyond the walls of Uruk while a serpent slips past.
  SCENES["gilgamesh-secret-life"] = function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    var baseY = h * 0.86;
    starField(ctx, w, h, t, 44, 0.34, 151);

    // crescent moon
    var mx = w * 0.2, my = h * 0.2, mr = R * 0.055;
    glow(ctx, mx, my, mr * 3.2, 0.16);
    ctx.save();
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, TAU);
    ctx.arc(mx + mr * 0.42, my - mr * 0.16, mr * 0.86, 0, TAU, true);
    ctx.fillStyle = rgba(LIGHT, 0.34);
    ctx.fill("evenodd");
    ctx.restore();

    // crenellated walls of Uruk along the bottom
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, baseY);
    var bx = 0, cw = R * 0.062, gap = R * 0.03, mh = R * 0.045;
    while (bx < w) {
      ctx.lineTo(bx, baseY - mh);
      ctx.lineTo(Math.min(w, bx + cw), baseY - mh);
      ctx.lineTo(Math.min(w, bx + cw), baseY);
      bx += cw + gap;
      if (bx < w) ctx.lineTo(Math.min(w, bx), baseY);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.86);
    ctx.fill();
    ctx.strokeStyle = rgba(GOLD, 0.2);
    ctx.lineWidth = 1.3;
    ctx.stroke();
    line(ctx, 0, baseY + R * 0.018, w, baseY + R * 0.018, GOLD, 0.12, 1);

    // gate tower
    var gx = w * 0.15, gw = R * 0.07, gt = baseY - R * 0.24;
    ctx.beginPath();
    ctx.rect(gx - gw, gt, gw * 2, h - gt);
    ctx.fillStyle = rgba(INK, 0.84);
    ctx.fill();
    ctx.strokeStyle = rgba(GOLD, 0.2);
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx - gw * 0.42, h);
    ctx.lineTo(gx - gw * 0.42, baseY - R * 0.06);
    ctx.arc(gx, baseY - R * 0.06, gw * 0.42, Math.PI, 0);
    ctx.lineTo(gx + gw * 0.42, h);
    ctx.strokeStyle = rgba(GOLD, 0.22);
    ctx.stroke();

    // the glowing plant of renewal
    var pxx = w * 0.56, plen = R * 0.3;
    var sway = Math.sin(t * 0.7) * R * 0.022;
    var tipX = pxx + sway, tipY = baseY - plen;
    glow(ctx, tipX, tipY + plen * 0.3, R * 0.27, 0.15 + 0.03 * Math.sin(t * 1.3));
    ctx.beginPath();
    ctx.moveTo(pxx, baseY);
    ctx.quadraticCurveTo(pxx - R * 0.03, baseY - plen * 0.5, tipX, tipY);
    ctx.strokeStyle = rgba(LIGHT, 0.6);
    ctx.lineWidth = 2.6;
    ctx.stroke();
    var leaves = [[0.2, 1], [0.36, -1], [0.52, 1], [0.68, -1], [0.82, 1]];
    for (var l = 0; l < leaves.length; l++) {
      var u = leaves[l][0], dir = leaves[l][1];
      var lx = pxx + (tipX - pxx) * u - R * 0.03 * Math.sin(u * Math.PI);
      var ly = baseY - plen * u;
      var lene = R * (0.075 - u * 0.025);
      var wig = Math.sin(t * 0.9 + l) * 0.08;
      leaf(ctx, lx, ly, lene, R * 0.024, dir > 0 ? -0.62 + wig : -Math.PI + 0.62 - wig, GOLD, 0.16, 0.55);
    }
    glow(ctx, tipX, tipY, R * 0.06, 0.35 + 0.1 * Math.sin(t * 1.6));
    dot(ctx, tipX, tipY, 4.4 * s, PALE, 0.9);
    for (var sp = 0; sp < 14; sp++) {
      var sa = t * (0.3 + rnd(sp, 152) * 0.4) + rnd(sp, 153) * TAU;
      var sr = R * (0.09 + rnd(sp, 154) * 0.12);
      var sx = tipX + Math.cos(sa) * sr;
      var sy = tipY + plen * 0.3 + Math.sin(sa) * sr * 0.75;
      dot(ctx, sx, sy, (1.2 + 1.6 * pulse(t, 1.4, sp)) * s, PALE, 0.25 + 0.45 * pulse(t, 1.2, sp * 1.7));
    }

    // the serpent slithering along the wall
    var travel = fract(t * 0.04);
    var vis = Math.min(1, Math.sin(travel * Math.PI) * 3);
    if (vis > 0.01) {
      var headX = w * (-0.08 + travel * 1.16);
      ctx.save();
      ctx.lineCap = "round";
      for (var k = 0; k < 30; k++) {
        var qx = headX - k * R * 0.012;
        var qy = baseY - R * 0.014 - Math.sin(k * 0.55 - t * 2.4) * R * 0.022 * (1 - k / 34);
        ctx.beginPath();
        ctx.arc(qx, qy, Math.max(1, (3.4 - k * 0.085) * s), 0, TAU);
        ctx.fillStyle = rgba(k < 6 ? LIGHT : GOLD, (0.55 - k * 0.014) * vis);
        ctx.fill();
      }
      var hy = baseY - R * 0.014 - Math.sin(-t * 2.4) * R * 0.022;
      ctx.beginPath();
      ctx.ellipse(headX, hy, R * 0.024, R * 0.014, 0, 0, TAU);
      ctx.fillStyle = rgba(INK, 0.95);
      ctx.fill();
      ctx.strokeStyle = rgba(LIGHT, 0.6 * vis);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      glow(ctx, headX + R * 0.008, hy - R * 0.004, R * 0.018, 0.45 * vis);
      dot(ctx, headX + R * 0.008, hy - R * 0.004, 2 * s, PALE, 0.9 * vis);
      ctx.restore();
    }
  };

  // 15. Feathered Serpent - a plumed sky serpent glides above rustling maize.
  SCENES["feathered-serpent-maize"] = function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    var horizon = h * 0.84;
    starField(ctx, w, h, t, 26, 0.26, 161);
    glow(ctx, w * 0.5, horizon, R * 0.5, 0.09);

    // maize stalks
    for (var i = 0; i < 7; i++) {
      var x = w * (0.05 + i * 0.15) + (rnd(i, 162) - 0.5) * w * 0.05;
      var len = R * (0.17 + rnd(i, 163) * 0.09);
      var sway = Math.sin(t * 0.7 + i * 1.2) * R * 0.025;
      var topX = x + sway, topY = h * 1.01 - len;
      ctx.beginPath();
      ctx.moveTo(x, h * 1.01);
      ctx.quadraticCurveTo(x + sway * 0.5, h * 1.01 - len * 0.5, topX, topY);
      ctx.strokeStyle = rgba(GOLD, 0.22);
      ctx.lineWidth = 2 * s + 0.6;
      ctx.stroke();
      for (var l = 0; l < 3; l++) {
        var u = 0.28 + l * 0.24;
        var lx = x + sway * u;
        var ly = h * 1.01 - len * u;
        var dir = l % 2 ? -1 : 1;
        var wig = Math.sin(t * 1 + i + l) * 0.08;
        leaf(ctx, lx, ly, len * 0.44, len * 0.085, dir > 0 ? -0.55 + wig : -Math.PI + 0.55 - wig, GOLD, 0.1, 0.3);
      }
      line(ctx, topX, topY, topX + Math.sin(t * 2 + i) * R * 0.014, topY - R * 0.04, GOLD, 0.28, 1.2);
    }
    // two ripening cobs with glowing kernels
    for (var c = 0; c < 2; c++) {
      var kx = w * (c === 0 ? 0.35 : 0.65);
      var ky = h * 0.83;
      var kr = R * 0.1;
      ctx.save();
      ctx.translate(kx, ky);
      ctx.rotate(c === 0 ? 0.42 : -0.42);
      ctx.beginPath();
      ctx.ellipse(0, 0, kr * 0.34, kr, 0, 0, TAU);
      ctx.fillStyle = rgba(INK, 0.86);
      ctx.fill();
      ctx.strokeStyle = rgba(LIGHT, 0.4);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      for (var row = -3; row <= 3; row++) {
        for (var col = -1; col <= 1; col++) {
          if (Math.abs(col) === 1 && Math.abs(row) > 2) continue;
          var tw = 0.35 + 0.4 * pulse(t, 1.2, row * 0.7 + col + c);
          dot(ctx, col * kr * 0.2 + (Math.abs(row) % 2 ? kr * 0.04 : 0), row * kr * 0.24, 2.4 * s, PALE, tw);
        }
      }
      ctx.restore();
    }

    // the feathered serpent gliding right to left overhead
    var xh = w * 0.7 + Math.sin(t * 0.4) * R * 0.03;
    var cy0 = h * 0.31 + Math.sin(t * 0.5) * R * 0.025;
    function bodyPoint(u) {
      var x = xh - u * (xh + w * 0.08);
      var y = cy0 + Math.sin(u * 6.6 - t * 1.3) * R * 0.07 * (0.3 + 0.7 * u) + u * u * R * 0.05;
      var wd = R * (0.014 + 0.036 * Math.pow(1 - u, 0.7));
      return [x, y, wd];
    }
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // soft gold halo
    for (var hseg = 0; hseg < 46; hseg++) {
      var ua = hseg / 46, ub = (hseg + 0.75) / 46;
      var pa = bodyPoint(ua), pb = bodyPoint(ub);
      ctx.beginPath();
      ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]);
      ctx.strokeStyle = rgba(GOLD, 0.12);
      ctx.lineWidth = (pa[2] + pb[2]) + R * 0.024;
      ctx.stroke();
    }
    // dark body
    for (var bseg = 0; bseg < 54; bseg++) {
      var va = bseg / 54, vb = (bseg + 0.8) / 54;
      var qa = bodyPoint(va), qb = bodyPoint(vb);
      ctx.beginPath();
      ctx.moveTo(qa[0], qa[1]); ctx.lineTo(qb[0], qb[1]);
      ctx.strokeStyle = rgba(INK, 0.95);
      ctx.lineWidth = (qa[2] + qb[2]) * 0.5;
      ctx.stroke();
    }
    // bright belly line
    for (var lseg = 0; lseg < 46; lseg++) {
      var la = lseg / 46, lb = (lseg + 0.8) / 46;
      var ra = bodyPoint(la), rb = bodyPoint(lb);
      ctx.beginPath();
      ctx.moveTo(ra[0], ra[1] + ra[2] * 0.35); ctx.lineTo(rb[0], rb[1] + rb[2] * 0.35);
      ctx.strokeStyle = rgba(LIGHT, 0.42);
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    // feathers rising from its back
    for (var f = 0; f < 20; f++) {
      var fu = 0.05 + f / 22;
      var fp = bodyPoint(fu);
      var fl = R * (0.034 + 0.014 * Math.sin(f * 1.9 + t * 1.5));
      ctx.beginPath();
      ctx.moveTo(fp[0], fp[1] - fp[2] * 0.3);
      ctx.quadraticCurveTo(fp[0] - R * 0.022, fp[1] - fp[2] - fl * 0.6, fp[0] + R * 0.028, fp[1] - fp[2] - fl);
      ctx.strokeStyle = rgba(LIGHT, 0.36);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(fp[0] + R * 0.02, fp[1] - fp[2] - fl * 0.72);
      ctx.lineTo(fp[0] + R * 0.056, fp[1] - fp[2] - fl * 0.94);
      ctx.strokeStyle = rgba(GOLD, 0.26);
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
    // head and crest
    var hp = bodyPoint(0);
    glow(ctx, hp[0] + R * 0.01, hp[1], R * 0.05, 0.22);
    ctx.beginPath();
    ctx.ellipse(hp[0], hp[1], R * 0.052, R * 0.03, 0.08, 0, TAU);
    ctx.fillStyle = rgba(INK, 0.96);
    ctx.fill();
    ctx.strokeStyle = rgba(LIGHT, 0.58);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    for (var cf = 0; cf < 3; cf++) {
      ctx.beginPath();
      ctx.moveTo(hp[0] - R * 0.01, hp[1] - R * 0.024);
      ctx.quadraticCurveTo(hp[0] - R * (0.03 + cf * 0.01), hp[1] - R * (0.07 + cf * 0.01), hp[0] - R * (0.065 + cf * 0.012), hp[1] - R * (0.075 + cf * 0.008));
      ctx.strokeStyle = rgba(GOLD, 0.42);
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    glow(ctx, hp[0] + R * 0.018, hp[1] - R * 0.008, R * 0.022, 0.5);
    dot(ctx, hp[0] + R * 0.019, hp[1] - R * 0.008, 2.6 * s, PALE, 0.95);
    // forked tongue
    var tgx = hp[0] + R * 0.055, tgy = hp[1] + R * 0.002;
    var tge = R * (0.032 + 0.014 * Math.sin(t * 3));
    line(ctx, tgx, tgy, tgx + tge, tgy + R * 0.006, GOLD, 0.55, 1.3);
    line(ctx, tgx + tge, tgy + R * 0.006, tgx + tge + R * 0.012, tgy - R * 0.005, GOLD, 0.55, 1.2);
    line(ctx, tgx + tge, tgy + R * 0.006, tgx + tge + R * 0.012, tgy + R * 0.017, GOLD, 0.55, 1.2);
    ctx.restore();
  };

  // 16. Pele - a volcano breathes fire and sparks into the night.
  SCENES["pele-fire-goddess"] = function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    var cx = w * 0.7, peakY = h * 0.6;
    starField(ctx, w, h, t, 20, 0.2, 171);
    glow(ctx, cx, peakY + R * 0.02, R * 0.56, 0.2 + 0.04 * Math.sin(t * 0.9));

    // drifting smoke lit from below
    for (var k = 0; k < 5; k++) {
      var life = fract(t * 0.028 + k / 5);
      var sx = cx + life * R * 0.13 + Math.sin(t * 0.5 + k) * R * 0.03;
      var sy = peakY - life * R * 0.5;
      ctx.beginPath();
      ctx.ellipse(sx, sy, R * (0.09 + life * 0.16), R * (0.055 + life * 0.1), 0.2, 0, TAU);
      ctx.fillStyle = rgba(GOLD, 0.05 * (1 - life));
      ctx.fill();
    }

    // mountain
    ctx.beginPath();
    ctx.moveTo(w * 0.24, h);
    ctx.quadraticCurveTo(w * 0.46, h * 0.93, cx - R * 0.14, peakY + R * 0.07);
    ctx.lineTo(cx - R * 0.055, peakY);
    ctx.lineTo(cx + R * 0.05, peakY - R * 0.006);
    ctx.lineTo(cx + R * 0.16, peakY + R * 0.08);
    ctx.quadraticCurveTo(w * 0.9, h * 0.86, w * 1.02, h);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.9);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - R * 0.14, peakY + R * 0.07);
    ctx.lineTo(cx - R * 0.055, peakY);
    ctx.lineTo(cx + R * 0.05, peakY - R * 0.006);
    ctx.lineTo(cx + R * 0.16, peakY + R * 0.08);
    ctx.strokeStyle = rgba(GOLD, 0.25);
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // glowing crater lake
    var craterW = R * (0.055 + 0.008 * Math.sin(t * 1.4));
    ctx.beginPath();
    ctx.ellipse(cx, peakY, craterW, R * 0.012, -0.02, 0, TAU);
    ctx.fillStyle = rgba(PALE, 0.72);
    ctx.fill();
    glow(ctx, cx, peakY, R * 0.1, 0.42 + 0.1 * Math.sin(t * 1.4));

    // lava streams down the slopes
    function flow(x0, y0, c1x, c1y, x1, y1, lw, a) {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(c1x, c1y, x1, y1);
      ctx.strokeStyle = rgba(GOLD, 0.22 * a);
      ctx.lineWidth = lw * 3.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(c1x, c1y, x1, y1);
      ctx.strokeStyle = rgba(PALE, 0.5 * a);
      ctx.lineWidth = lw;
      ctx.stroke();
    }
    flow(cx - R * 0.045, peakY + R * 0.015, cx - R * 0.12, peakY + R * 0.12, cx - R * 0.27, h * 0.9, 2.2, 0.8 + 0.2 * Math.sin(t * 1.2));
    flow(cx + R * 0.04, peakY + R * 0.015, cx + R * 0.11, peakY + R * 0.14, cx + R * 0.31, h * 0.9, 2, 0.72 + 0.2 * Math.sin(t * 1.1 + 1));
    flow(cx - R * 0.09, peakY + R * 0.075, cx - R * 0.17, peakY + R * 0.19, cx - R * 0.42, h * 0.95, 1.5, 0.55);

    // lava fountain: arcs of sparks thrown from the crater
    for (var i = 0; i < 46; i++) {
      var speed = 0.16 + rnd(i, 172) * 0.2;
      var cyc = fract(t * speed + rnd(i, 173));
      var vx = (rnd(i, 174) - 0.5) * 2 * R * 0.44;
      var vy = R * (0.28 + rnd(i, 175) * 0.36);
      var x = cx + vx * cyc * 0.5;
      var y = peakY - vy * 4 * cyc * (1 - cyc) + cyc * R * 0.05;
      var a = Math.pow(Math.max(0, 1 - cyc), 1.15) * (0.45 + 0.45 * rnd(i, 176));
      if (i % 6 === 0) {
        glow(ctx, x, y, R * 0.022, a * 0.6);
        dot(ctx, x, y, 2.6 * s, PALE, a);
      } else {
        dot(ctx, x, y, (1 + rnd(i, 177) * 2) * s, i % 3 === 0 ? PALE : GOLD, a);
      }
    }

    // embers drifting up on the hot wind
    for (var e = 0; e < 26; e++) {
      var el = fract(t * (0.022 + rnd(e, 178) * 0.03) + rnd(e, 179));
      var ex = cx + (rnd(e, 180) - 0.5) * R * 0.55 + Math.sin(t * 0.6 + e) * R * 0.035;
      var ey = peakY - el * R * 0.56;
      dot(ctx, ex, ey, (1.1 + rnd(e, 181) * 1.7) * s, GOLD, Math.sin(el * Math.PI) * 0.42);
    }
  };

  // 17. Ghatotkacha - a towering silhouette with burning eyes beneath falling arrows and a veiled moon.
  function arrowStreak(ctx, x, y, len, alpha, s) {
    if (alpha <= 0.01) return;
    var dx = len * 0.82, dy = len * 0.57;
    glow(ctx, x, y, 16 * s, 0.2 * alpha);
    var g = ctx.createLinearGradient(x - dx, y - dy, x, y);
    g.addColorStop(0, rgba(GOLD, 0));
    g.addColorStop(1, rgba(PALE, 0.75 * alpha));
    ctx.strokeStyle = g;
    ctx.lineWidth = 2 * s + 0.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - dx, y - dy);
    ctx.lineTo(x, y);
    ctx.stroke();
    // head
    ctx.strokeStyle = rgba(PALE, 0.85 * alpha);
    ctx.lineWidth = 1.8 * s + 0.3;
    ctx.beginPath();
    ctx.moveTo(x - dx * 0.11 - 12 * s * 0.3, y - dy * 0.11);
    ctx.lineTo(x, y);
    ctx.lineTo(x - dx * 0.11 + 12 * s * 0.3, y - dy * 0.11);
    ctx.stroke();
  }

  SCENES["ghatotkacha"] = function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    starField(ctx, w, h, t, 34, 0.3, 181);

    // moon behind a passing cloud
    var mx = w * 0.2, my = h * 0.22, mr = R * 0.085;
    glow(ctx, mx, my, mr * 3.2, 0.16);
    dot(ctx, mx, my, mr, LIGHT, 0.26);
    dot(ctx, mx - mr * 0.2, my - mr * 0.2, mr * 0.55, PALE, 0.16);
    ring(ctx, mx, my, mr, LIGHT, 0.34, 1.6);
    var cl = Math.sin(t * 0.22) * w * 0.04;
    ctx.beginPath();
    ctx.ellipse(mx + cl + R * 0.03, my + R * 0.03, R * 0.15, R * 0.024, -0.08, 0, TAU);
    ctx.fillStyle = rgba(INK, 0.88);
    ctx.fill();
    ctx.strokeStyle = rgba(GOLD, 0.2);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    line(ctx, mx + cl - R * 0.1, my + R * 0.06, mx + cl + R * 0.12, my + R * 0.055, GOLD, 0.18, 1.4);

    // golden arrows falling across the night sky
    for (var i = 0; i < 6; i++) {
      var cyc = fract(t * (0.065 + rnd(i, 182) * 0.035) + rnd(i, 183));
      var ax = w * (0.02 + rnd(i, 184) * 0.72) - w * 0.06 + cyc * w * 0.36;
      var ay = h * (0.06 + rnd(i, 185) * 0.34) + cyc * h * 0.32;
      var aa = Math.sin(cyc * Math.PI);
      arrowStreak(ctx, ax, ay, R * (0.08 + 0.035 * rnd(i, 186)), aa * (0.55 + 0.35 * rnd(i, 187)), s);
    }

    // dark ridge of the battlefield
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.87);
    ctx.quadraticCurveTo(w * 0.25, h * 0.82, w * 0.5, h * 0.88);
    ctx.quadraticCurveTo(w * 0.75, h * 0.93, w, h * 0.85);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.8);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, h * 0.87);
    ctx.quadraticCurveTo(w * 0.25, h * 0.82, w * 0.5, h * 0.88);
    ctx.quadraticCurveTo(w * 0.75, h * 0.93, w, h * 0.85);
    ctx.strokeStyle = rgba(GOLD, 0.16);
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Ghatotkacha towering over the field, growing with each breath
    var grow = 1 + 0.035 * Math.sin(t * 0.45);
    var gx = w * 0.72, gy = h * 1.02;
    var gs = (R / 800) * 1.16 * grow;
    glow(ctx, gx, gy - 400 * gs, R * 0.36, 0.09 + 0.03 * Math.sin(t * 0.45));
    ctx.save();
    ctx.translate(gx, gy);
    ctx.scale(gs, gs);
    var ink = rgba(INK, 0.93), rim = rgba(GOLD, 0.36), rimLw = 2.4 / gs;

    // mace held at his side
    ctx.lineCap = "round";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.moveTo(128, -150);
    ctx.lineTo(196, -330);
    ctx.stroke();
    ctx.strokeStyle = rgba(GOLD, 0.28);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(138, -153);
    ctx.lineTo(206, -333);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(204, -360, 44, 0, TAU);
    ctx.fillStyle = ink;
    ctx.fill();
    ctx.strokeStyle = rim;
    ctx.lineWidth = rimLw;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(204, -360, 28, 0, TAU);
    ctx.strokeStyle = rgba(GOLD, 0.25);
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // body silhouette: wide shoulders, great head, tapering into the dark ground
    ctx.beginPath();
    ctx.moveTo(-178, 0);
    ctx.quadraticCurveTo(-158, -112, -124, -196);
    ctx.quadraticCurveTo(-112, -232, -102, -246);
    ctx.quadraticCurveTo(-126, -268, -106, -288);
    ctx.quadraticCurveTo(-82, -300, -50, -300);
    ctx.quadraticCurveTo(-42, -330, -46, -350);
    ctx.quadraticCurveTo(-40, -404, 0, -406);
    ctx.quadraticCurveTo(40, -404, 46, -350);
    ctx.quadraticCurveTo(42, -330, 50, -300);
    ctx.quadraticCurveTo(82, -300, 106, -288);
    ctx.quadraticCurveTo(126, -268, 102, -246);
    ctx.quadraticCurveTo(112, -232, 124, -196);
    ctx.quadraticCurveTo(158, -112, 178, 0);
    ctx.closePath();
    ctx.fillStyle = ink;
    ctx.fill();
    ctx.strokeStyle = rim;
    ctx.lineWidth = rimLw;
    ctx.stroke();

    // ear rings
    ring(ctx, -47, -346, 10, LIGHT, 0.36, 1.8 / gs);
    ring(ctx, 47, -346, 10, LIGHT, 0.36, 1.8 / gs);

    // burning eyes
    var eyeGlow = 0.6 + 0.25 * Math.sin(t * 1.1);
    glow(ctx, -20, -352, 46, 0.34 * eyeGlow);
    glow(ctx, 20, -352, 46, 0.34 * eyeGlow);
    for (var e = -1; e <= 1; e += 2) {
      ctx.save();
      ctx.translate(e * 20, -352);
      ctx.rotate(e * 0.22);
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 5.6 + 1.2 * Math.sin(t * 0.9), 0, 0, TAU);
      ctx.fillStyle = rgba(PALE, 0.88);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(e * -1.4, 0, 2.8, 0, TAU);
      ctx.fillStyle = rgba(INK, 0.95);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // low drifting battle-fire motes
    for (var m = 0; m < 20; m++) {
      var lf = fract(t * (0.025 + rnd(m, 188) * 0.03) + rnd(m, 189));
      var px = rnd(m, 190) * w + Math.sin(t * 0.6 + m) * 20 * s;
      var py = h * (0.95 - lf * 0.34);
      dot(ctx, px, py, (1 + rnd(m, 191) * 1.7) * s, m % 3 === 0 ? PALE : GOLD, Math.sin(lf * Math.PI) * 0.4);
    }
  };

  // Fallback for any future story that has not had a scene drawn for it yet.
  SCENES.__default = function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    var cx = w * 0.5, cy = h * 0.5;
    starField(ctx, w, h, t, 30, 0.26, 199);
    glow(ctx, cx, cy, R * 0.5, 0.12);
    ring(ctx, cx, cy, R * (0.27 + 0.015 * Math.sin(t * 0.5)), GOLD, 0.14, 1.4);
    ring(ctx, cx, cy, R * (0.31 + 0.015 * Math.sin(t * 0.5 + 1)), GOLD, 0.08, 1, 0.82);
    for (var i = 0; i < 34; i++) {
      var life = fract(t * (0.03 + rnd(i, 200) * 0.035) + rnd(i, 201));
      var x = rnd(i, 202) * w + Math.sin(t * 0.6 + i) * 26 * s;
      var y = h * (1.04 - life * 1.04);
      dot(ctx, x, y, (1.1 + rnd(i, 203) * 2) * s, i % 3 === 0 ? PALE : GOLD, Math.sin(life * Math.PI) * 0.4);
    }
  };

  // ---------- Engine ----------
  var wrap = null, canvas = null, ctx = null;
  var activeId = null, rafId = 0, running = false, reduced = false;
  var startTime = 0, lastT = 0, viewW = 0, viewH = 0, dpr = 1;
  var warned = {};
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  function readReduced() { reduced = !!(mq && mq.matches); }
  function sceneFor(id) { return SCENES[id] || SCENES.__default; }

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
