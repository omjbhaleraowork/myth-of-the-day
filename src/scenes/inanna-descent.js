// Scene: inanna-descent - lazy-loaded by scenes.js; helpers from window.MOTD_SCENE_HELPERS.
(function (H) {
  var rgba = H.rgba, fract = H.fract, clamp = H.clamp, hash = H.hash, rnd = H.rnd, pulse = H.pulse;
  var glow = H.glow, dot = H.dot, ring = H.ring, line = H.line, starField = H.starField;
  var bird = H.bird, flame = H.flame, drawRune = H.drawRune, leaf = H.leaf;
  var TAU = H.TAU, GOLD = H.GOLD, LIGHT = H.LIGHT, PALE = H.PALE, INK = H.INK;

  window.MOTD_SCENE("inanna-descent", function (ctx, w, h, t) {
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
  });
})(window.MOTD_SCENE_HELPERS);
