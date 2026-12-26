// Scene: ganesha-race - lazy-loaded by scenes.js; helpers from window.MOTD_SCENE_HELPERS.
(function (H) {
  var rgba = H.rgba, fract = H.fract, clamp = H.clamp, hash = H.hash, rnd = H.rnd, pulse = H.pulse;
  var glow = H.glow, dot = H.dot, ring = H.ring, line = H.line, starField = H.starField;
  var bird = H.bird, flame = H.flame, drawRune = H.drawRune, leaf = H.leaf;
  var TAU = H.TAU, GOLD = H.GOLD, LIGHT = H.LIGHT, PALE = H.PALE, INK = H.INK;

  window.MOTD_SCENE("ganesha-race", function (ctx, w, h, t) {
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
  });
})(window.MOTD_SCENE_HELPERS);
