// Scene: thor-world-serpent - lazy-loaded by scenes.js; helpers from window.MOTD_SCENE_HELPERS.
(function (H) {
  var rgba = H.rgba, fract = H.fract, clamp = H.clamp, hash = H.hash, rnd = H.rnd, pulse = H.pulse;
  var glow = H.glow, dot = H.dot, ring = H.ring, line = H.line, starField = H.starField;
  var bird = H.bird, flame = H.flame, drawRune = H.drawRune, leaf = H.leaf;
  var TAU = H.TAU, GOLD = H.GOLD, LIGHT = H.LIGHT, PALE = H.PALE, INK = H.INK;

  window.MOTD_SCENE("thor-world-serpent", function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    var horizon = h * 0.7;
    starField(ctx, w, h, t, 14, 0.14, 121);

    // storm clouds massed along the top
    for (var c = 0; c < 6; c++) {
      var ccx = w * (0.08 + c * 0.18) + Math.sin(t * 0.12 + c) * 26 * s;
      var ccy = h * (0.05 + 0.06 * rnd(c, 122));
      var crx = R * (0.18 + 0.08 * rnd(c, 123));
      var cry = R * 0.06;
      ctx.beginPath();
      ctx.ellipse(ccx, ccy, crx, cry, 0, 0, TAU);
      ctx.fillStyle = rgba(INK, 0.55);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(ccx, ccy, crx * 0.86, cry * 0.86, 0, Math.PI * 1.08, Math.PI * 1.92);
      ctx.strokeStyle = rgba(GOLD, 0.15);
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    function wave(y, amp, len, speed, phase, a, lw) {
      ctx.beginPath();
      for (var x = -24; x <= w + 24; x += 18) {
        var yy = y + Math.sin(x / len + t * speed + phase) * amp + Math.sin(x / (len * 0.45) - t * speed * 0.6 + phase) * amp * 0.35;
        if (x === -24) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.strokeStyle = rgba(GOLD, a);
      ctx.lineWidth = lw;
      ctx.stroke();
    }

    ctx.fillStyle = rgba(INK, 0.6);
    ctx.fillRect(0, horizon, w, h - horizon);
    for (var j = 0; j < 6; j++) {
      wave(horizon + R * 0.02 + j * R * 0.032, R * (0.012 + j * 0.0025), R * (0.1 + j * 0.02), 0.45 + j * 0.07, j * 1.4, 0.12 + (j === 0 ? 0.14 : 0), 1 + (j === 0 ? 0.6 : 0));
    }

    // lightning
    var flash = fract(t / 4.6 + 0.15);
    if (flash < 0.07) {
      var fa = Math.sin(flash / 0.07 * Math.PI) * (0.68 + 0.32 * Math.sin(t * 68));
      var x0 = w * 0.72, y0 = h * 0.08;
      ctx.save();
      glow(ctx, x0, h * 0.3, R * 0.34, 0.2 * fa);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 - w * 0.028, h * 0.23);
      ctx.lineTo(x0 + w * 0.02, h * 0.25);
      ctx.lineTo(x0 - w * 0.012, h * 0.41);
      ctx.lineTo(x0 + w * 0.036, h * 0.43);
      ctx.lineTo(x0 + w * 0.014, horizon);
      ctx.strokeStyle = rgba(PALE, 0.72 * fa);
      ctx.lineWidth = 2.4;
      ctx.lineJoin = "miter";
      ctx.stroke();
      ctx.restore();
    }

    // the World Serpent's back arches above the waves
    function serpY(x) {
      var k = Math.abs(Math.sin(x / (w * 0.25) + t * 0.32));
      return horizon + R * 0.075 - Math.pow(k, 1.5) * R * 0.17;
    }
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (var x = -30; x <= w + 30; x += 10) {
      if (x === -30) ctx.moveTo(x, serpY(x)); else ctx.lineTo(x, serpY(x));
    }
    ctx.strokeStyle = rgba(GOLD, 0.12);
    ctx.lineWidth = R * 0.062;
    ctx.stroke();
    ctx.strokeStyle = rgba(INK, 0.96);
    ctx.lineWidth = R * 0.046;
    ctx.stroke();
    ctx.strokeStyle = rgba(LIGHT, 0.55);
    ctx.lineWidth = 2;
    ctx.stroke();
    for (var xx = 12; xx < w; xx += 26) {
      var sy2 = serpY(xx);
      if (sy2 < horizon) {
        ctx.beginPath();
        ctx.arc(xx, sy2 + R * 0.012, R * 0.012, Math.PI * 1.12, Math.PI * 1.88);
        ctx.strokeStyle = rgba(GOLD, 0.35);
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
    // head at the crest nearest the middle
    var u = w * 0.52 / (w * 0.25);
    var n = Math.round((u - Math.PI / 2 - t * 0.32) / Math.PI);
    var hx = (Math.PI / 2 + n * Math.PI - t * 0.32) * w * 0.25;
    var hy = serpY(hx);
    ctx.beginPath();
    ctx.ellipse(hx, hy - R * 0.008, R * 0.042, R * 0.026, 0, 0, TAU);
    ctx.fillStyle = rgba(INK, 0.96);
    ctx.fill();
    ctx.strokeStyle = rgba(LIGHT, 0.55);
    ctx.lineWidth = 1.6;
    ctx.stroke();
    line(ctx, hx - R * 0.018, hy - R * 0.028, hx - R * 0.035, hy - R * 0.06, GOLD, 0.5, 1.6);
    line(ctx, hx + R * 0.018, hy - R * 0.028, hx + R * 0.035, hy - R * 0.06, GOLD, 0.5, 1.6);
    glow(ctx, hx + R * 0.012, hy - R * 0.012, R * 0.022, 0.5);
    dot(ctx, hx + R * 0.013, hy - R * 0.012, R * 0.006, PALE, 0.9);
    ctx.restore();

    // Thor's boat, mast, and the line dropping into the deep
    var bx = w * 0.24, by = horizon - R * 0.012 + Math.sin(t * 1.1) * R * 0.008;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(Math.sin(t * 1.1) * 0.035);
    ctx.beginPath();
    ctx.moveTo(-R * 0.15, -R * 0.015);
    ctx.quadraticCurveTo(-R * 0.07, R * 0.065, 0, R * 0.06);
    ctx.quadraticCurveTo(R * 0.07, R * 0.065, R * 0.15, -R * 0.015);
    ctx.quadraticCurveTo(R * 0.07, R * 0.02, 0, R * 0.018);
    ctx.quadraticCurveTo(-R * 0.07, R * 0.02, -R * 0.15, -R * 0.015);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.95);
    ctx.fill();
    ctx.strokeStyle = rgba(LIGHT, 0.55);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    line(ctx, 0, R * 0.015, 0, -R * 0.15, GOLD, 0.45, 2.4);
    // sail
    ctx.beginPath();
    ctx.moveTo(R * 0.008, -R * 0.145);
    ctx.quadraticCurveTo(R * 0.095, -R * 0.085, R * 0.008, -R * 0.025);
    ctx.closePath();
    ctx.fillStyle = rgba(GOLD, 0.12);
    ctx.fill();
    ctx.strokeStyle = rgba(LIGHT, 0.5);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    var mastX = bx, mastY = by - R * 0.15;
    var lineEndX = w * 0.5 + Math.sin(t * 0.7) * R * 0.02;
    var lineEndY = horizon + R * 0.11 + Math.sin(t * 1.3) * R * 0.015;
    ctx.beginPath();
    ctx.moveTo(mastX, mastY);
    ctx.quadraticCurveTo(w * 0.36, mastY - R * 0.02, lineEndX, lineEndY);
    ctx.strokeStyle = rgba(PALE, 0.4);
    ctx.lineWidth = 1.3;
    ctx.stroke();
    glow(ctx, lineEndX, lineEndY, R * 0.035, 0.35 + 0.1 * Math.sin(t * 2));
    dot(ctx, lineEndX, lineEndY, 3 * s, PALE, 0.85);
  });
})(window.MOTD_SCENE_HELPERS);
