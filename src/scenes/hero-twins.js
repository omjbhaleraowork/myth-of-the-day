// Scene: hero-twins - lazy-loaded by scenes.js; helpers from window.MOTD_SCENE_HELPERS.
(function (H) {
  var rgba = H.rgba, fract = H.fract, clamp = H.clamp, hash = H.hash, rnd = H.rnd, pulse = H.pulse;
  var glow = H.glow, dot = H.dot, ring = H.ring, line = H.line, starField = H.starField;
  var bird = H.bird, flame = H.flame, drawRune = H.drawRune, leaf = H.leaf;
  var TAU = H.TAU, GOLD = H.GOLD, LIGHT = H.LIGHT, PALE = H.PALE, INK = H.INK;

  window.MOTD_SCENE("hero-twins", function (ctx, w, h, t) {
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
  });
})(window.MOTD_SCENE_HELPERS);
