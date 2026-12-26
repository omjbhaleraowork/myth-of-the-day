// Scene: zeus-solstice-gift — lazy-loaded by scenes.js; helpers from window.MOTD_SCENE_HELPERS.
(function (H) {
  var rgba = H.rgba, fract = H.fract, clamp = H.clamp, hash = H.hash, rnd = H.rnd, pulse = H.pulse;
  var glow = H.glow, dot = H.dot, ring = H.ring, line = H.line, starField = H.starField;
  var bird = H.bird, flame = H.flame, drawRune = H.drawRune, leaf = H.leaf;
  var TAU = H.TAU, GOLD = H.GOLD, LIGHT = H.LIGHT, PALE = H.PALE, INK = H.INK;

  window.MOTD_SCENE("zeus-solstice-gift", function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    starField(ctx, w, h, t, 34, 0.3, 7);

    // Olympus silhouette along the bottom.
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.82);
    ctx.quadraticCurveTo(w * 0.18, h * 0.7, w * 0.38, h * 0.8);
    ctx.quadraticCurveTo(w * 0.56, h * 0.88, w * 0.74, h * 0.74);
    ctx.quadraticCurveTo(w * 0.9, h * 0.66, w, h * 0.78);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.82);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, h * 0.82);
    ctx.quadraticCurveTo(w * 0.18, h * 0.7, w * 0.38, h * 0.8);
    ctx.quadraticCurveTo(w * 0.56, h * 0.88, w * 0.74, h * 0.74);
    ctx.quadraticCurveTo(w * 0.9, h * 0.66, w, h * 0.78);
    ctx.strokeStyle = rgba(GOLD, 0.22);
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Zeus's thunderbolt: a zig-zag bolt that flares on a slow cycle.
    var bx = w * 0.5, by = h * 0.06;
    var boltPulse = Math.pow(pulse(t, 0.35, 1.2), 3);
    var bw = 26 * s;
    ctx.beginPath();
    ctx.moveTo(bx + bw, by);
    ctx.lineTo(bx - bw * 0.35, by + h * 0.16);
    ctx.lineTo(bx + bw * 0.25, by + h * 0.16);
    ctx.lineTo(bx - bw * 0.9, by + h * 0.34);
    ctx.lineTo(bx - bw * 0.1, by + h * 0.2);
    ctx.lineTo(bx - bw * 0.55, by + h * 0.24);
    ctx.closePath();
    ctx.fillStyle = rgba(PALE, 0.25 + 0.55 * boltPulse);
    ctx.fill();
    glow(ctx, bx, by + h * 0.18, R * 0.3, 0.12 + 0.25 * boltPulse);

    // Falling winter sparks (solstice snow of light).
    for (var i = 0; i < 42; i++) {
      var speed = 0.02 + rnd(i, 15) * 0.04;
      var cy = fract(rnd(i, 14) + t * speed);
      var x = rnd(i, 13) * w + Math.sin(t * (0.5 + rnd(i, 16)) + i) * 28 * s * (0.4 + cy);
      var y = h * (1.02 - cy * 0.94);
      var a = Math.sin(cy * Math.PI) * (0.3 + rnd(i, 17) * 0.45);
      dot(ctx, x, y, (1 + rnd(i, 18) * 2.2) * s, i % 4 === 0 ? PALE : GOLD, a);
    }

    // A guiding eagle circling the bolt.
    var ex = bx + Math.sin(t * 0.4) * w * 0.06;
    var ey = by + h * 0.12 + Math.cos(t * 0.55) * h * 0.02;
    bird(ctx, ex, ey, 1.1 * s, Math.sin(t * 1.8), 0.9);
  });
})(window.MOTD_SCENE_HELPERS);
