// Scene: persephone-pomegranate - lazy-loaded by scenes.js; helpers from window.MOTD_SCENE_HELPERS.
(function (H) {
  var rgba = H.rgba, fract = H.fract, clamp = H.clamp, hash = H.hash, rnd = H.rnd, pulse = H.pulse;
  var glow = H.glow, dot = H.dot, ring = H.ring, line = H.line, starField = H.starField;
  var bird = H.bird, flame = H.flame, drawRune = H.drawRune, leaf = H.leaf;
  var TAU = H.TAU, GOLD = H.GOLD, LIGHT = H.LIGHT, PALE = H.PALE, INK = H.INK;

  window.MOTD_SCENE("persephone-pomegranate", function (ctx, w, h, t) {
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
  });
})(window.MOTD_SCENE_HELPERS);
