// Scene: pele-fire-goddess - lazy-loaded by scenes.js; helpers from window.MOTD_SCENE_HELPERS.
(function (H) {
  var rgba = H.rgba, fract = H.fract, clamp = H.clamp, hash = H.hash, rnd = H.rnd, pulse = H.pulse;
  var glow = H.glow, dot = H.dot, ring = H.ring, line = H.line, starField = H.starField;
  var bird = H.bird, flame = H.flame, drawRune = H.drawRune, leaf = H.leaf;
  var TAU = H.TAU, GOLD = H.GOLD, LIGHT = H.LIGHT, PALE = H.PALE, INK = H.INK;

  window.MOTD_SCENE("pele-fire-goddess", function (ctx, w, h, t) {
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
  });
})(window.MOTD_SCENE_HELPERS);
