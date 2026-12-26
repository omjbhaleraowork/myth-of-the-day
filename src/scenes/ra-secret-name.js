// Scene: ra-secret-name - lazy-loaded by scenes.js; helpers from window.MOTD_SCENE_HELPERS.
(function (H) {
  var rgba = H.rgba, fract = H.fract, clamp = H.clamp, hash = H.hash, rnd = H.rnd, pulse = H.pulse;
  var glow = H.glow, dot = H.dot, ring = H.ring, line = H.line, starField = H.starField;
  var bird = H.bird, flame = H.flame, drawRune = H.drawRune, leaf = H.leaf;
  var TAU = H.TAU, GOLD = H.GOLD, LIGHT = H.LIGHT, PALE = H.PALE, INK = H.INK;

  window.MOTD_SCENE("ra-secret-name", function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    var horizon = h * 0.73;
    starField(ctx, w, h, t, 38, 0.32, 31);

    var sx = w * 0.5 + Math.sin(t * 0.24) * w * 0.045;
    var sy = h * 0.31 + Math.cos(t * 0.36) * h * 0.018;
    var sr = R * 0.1;
    glow(ctx, sx, sy, sr * 3.4, 0.24);
    dot(ctx, sx, sy, sr, GOLD, 0.5);
    dot(ctx, sx - sr * 0.18, sy - sr * 0.18, sr * 0.58, PALE, 0.28);
    ring(ctx, sx, sy, sr, LIGHT, 0.55, 1.8);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(t * 0.04);
    for (var i = 0; i < 16; i++) {
      var a = i / 16 * TAU;
      var r2 = sr * (1.5 + (i % 2 ? 0.16 : 0.07) + 0.03 * Math.sin(t + i));
      line(ctx, Math.cos(a) * sr * 1.25, Math.sin(a) * sr * 1.25, Math.cos(a) * r2, Math.sin(a) * r2, GOLD, 0.32, 1.4);
    }
    ctx.restore();

    ctx.fillStyle = rgba(INK, 0.58);
    ctx.fillRect(0, horizon, w, h - horizon);

    function wave(yBase, amp, len, speed, phase, alpha, lw) {
      ctx.beginPath();
      for (var x = -24; x <= w + 24; x += 18) {
        var y = yBase + Math.sin(x / len + t * speed + phase) * amp + Math.sin(x / (len * 0.47) - t * speed * 0.6 + phase) * amp * 0.35;
        if (x === -24) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = rgba(GOLD, alpha);
      ctx.lineWidth = lw;
      ctx.stroke();
    }
    for (var j = 0; j < 7; j++) {
      wave(horizon + R * 0.02 + j * R * 0.03, R * (0.011 + j * 0.0025), R * (0.11 + j * 0.02), 0.4 + j * 0.06, j * 1.3, 0.13 + (j === 0 ? 0.14 : 0), 1 + (j === 0 ? 0.6 : 0));
    }

    // The serpent's back rises and falls through the waves.
    var headX = w * 0.5 + Math.sin(t * 0.35) * w * 0.24;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    function serpentY(x) {
      var d = (x - headX) / (w * 0.5);
      return horizon + R * 0.095 + Math.sin(x / (R * 0.09) + t * 0.9) * R * 0.045 + d * d * R * 0.035;
    }
    ctx.beginPath();
    for (var x2 = -40; x2 <= w + 40; x2 += 12) {
      if (x2 === -40) ctx.moveTo(x2, serpentY(x2)); else ctx.lineTo(x2, serpentY(x2));
    }
    ctx.strokeStyle = rgba(INK, 0.92);
    ctx.lineWidth = R * 0.03;
    ctx.stroke();
    ctx.strokeStyle = rgba(GOLD, 0.4);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // scale ticks along its back
    for (var x3 = 20; x3 < w; x3 += 34) {
      var yy = serpentY(x3);
      ctx.beginPath();
      ctx.arc(x3, yy + R * 0.006, R * 0.011, Math.PI * 1.1, Math.PI * 1.9);
      ctx.strokeStyle = rgba(LIGHT, 0.28);
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    // head
    var hy = serpentY(headX);
    ctx.beginPath();
    ctx.ellipse(headX, hy, R * 0.036, R * 0.022, -0.15, 0, TAU);
    ctx.fillStyle = rgba(INK, 0.95);
    ctx.fill();
    ctx.strokeStyle = rgba(LIGHT, 0.55);
    ctx.lineWidth = 1.6;
    ctx.stroke();
    glow(ctx, headX + R * 0.012, hy - R * 0.006, R * 0.028, 0.5);
    dot(ctx, headX + R * 0.014, hy - R * 0.006, R * 0.006, PALE, 0.9);
    ctx.restore();

    // The barque of Ra, bobbing on the first wave.
    var bx = sx, by = horizon - R * 0.035 + Math.sin(t * 0.9) * R * 0.01;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(Math.sin(t * 0.9) * 0.035);
    ctx.beginPath();
    ctx.moveTo(-R * 0.2, -R * 0.005);
    ctx.quadraticCurveTo(-R * 0.11, R * 0.09, 0, R * 0.085);
    ctx.quadraticCurveTo(R * 0.11, R * 0.09, R * 0.2, -R * 0.005);
    ctx.quadraticCurveTo(R * 0.12, R * 0.035, 0, R * 0.03);
    ctx.quadraticCurveTo(-R * 0.12, R * 0.035, -R * 0.2, -R * 0.005);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.92);
    ctx.fill();
    ctx.strokeStyle = rgba(LIGHT, 0.62);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-R * 0.052, R * 0.012);
    ctx.lineTo(-R * 0.036, -R * 0.058);
    ctx.lineTo(R * 0.036, -R * 0.058);
    ctx.lineTo(R * 0.052, R * 0.012);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.85);
    ctx.fill();
    ctx.strokeStyle = rgba(GOLD, 0.45);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // tiny prow and stern finials
    line(ctx, -R * 0.2, -R * 0.005, -R * 0.225, -R * 0.055, LIGHT, 0.6, 2);
    line(ctx, R * 0.2, -R * 0.005, R * 0.225, -R * 0.055, LIGHT, 0.6, 2);
    ctx.restore();
  });
})(window.MOTD_SCENE_HELPERS);
