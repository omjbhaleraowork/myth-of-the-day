// Scene: odin-eye - lazy-loaded by scenes.js; helpers from window.MOTD_SCENE_HELPERS.
(function (H) {
  var rgba = H.rgba, fract = H.fract, clamp = H.clamp, hash = H.hash, rnd = H.rnd, pulse = H.pulse;
  var glow = H.glow, dot = H.dot, ring = H.ring, line = H.line, starField = H.starField;
  var bird = H.bird, flame = H.flame, drawRune = H.drawRune, leaf = H.leaf;
  var TAU = H.TAU, GOLD = H.GOLD, LIGHT = H.LIGHT, PALE = H.PALE, INK = H.INK;

  window.MOTD_SCENE("odin-eye", function (ctx, w, h, t) {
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
  });
})(window.MOTD_SCENE_HELPERS);
