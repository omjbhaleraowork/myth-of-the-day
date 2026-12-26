// Scene: urashima-taro - lazy-loaded by scenes.js; helpers from window.MOTD_SCENE_HELPERS.
(function (H) {
  var rgba = H.rgba, fract = H.fract, clamp = H.clamp, hash = H.hash, rnd = H.rnd, pulse = H.pulse;
  var glow = H.glow, dot = H.dot, ring = H.ring, line = H.line, starField = H.starField;
  var bird = H.bird, flame = H.flame, drawRune = H.drawRune, leaf = H.leaf;
  var TAU = H.TAU, GOLD = H.GOLD, LIGHT = H.LIGHT, PALE = H.PALE, INK = H.INK;

  window.MOTD_SCENE("urashima-taro", function (ctx, w, h, t) {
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
  });
})(window.MOTD_SCENE_HELPERS);
