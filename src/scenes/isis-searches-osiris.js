// Scene: isis-searches-osiris - lazy-loaded by scenes.js; helpers from window.MOTD_SCENE_HELPERS.
(function (H) {
  var rgba = H.rgba, fract = H.fract, clamp = H.clamp, hash = H.hash, rnd = H.rnd, pulse = H.pulse;
  var glow = H.glow, dot = H.dot, ring = H.ring, line = H.line, starField = H.starField;
  var bird = H.bird, flame = H.flame, drawRune = H.drawRune, leaf = H.leaf;
  var TAU = H.TAU, GOLD = H.GOLD, LIGHT = H.LIGHT, PALE = H.PALE, INK = H.INK;

  window.MOTD_SCENE("isis-searches-osiris", function (ctx, w, h, t) {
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
  });
})(window.MOTD_SCENE_HELPERS);
