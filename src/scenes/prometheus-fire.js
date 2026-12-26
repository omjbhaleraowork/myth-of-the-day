// Scene: prometheus-fire - lazy-loaded by scenes.js; helpers from window.MOTD_SCENE_HELPERS.
(function (H) {
  var rgba = H.rgba, fract = H.fract, clamp = H.clamp, hash = H.hash, rnd = H.rnd, pulse = H.pulse;
  var glow = H.glow, dot = H.dot, ring = H.ring, line = H.line, starField = H.starField;
  var bird = H.bird, flame = H.flame, drawRune = H.drawRune, leaf = H.leaf;
  var TAU = H.TAU, GOLD = H.GOLD, LIGHT = H.LIGHT, PALE = H.PALE, INK = H.INK;

  window.MOTD_SCENE("prometheus-fire", function (ctx, w, h, t) {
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
  });
})(window.MOTD_SCENE_HELPERS);
