// Scene: feathered-serpent-maize - lazy-loaded by scenes.js; helpers from window.MOTD_SCENE_HELPERS.
(function (H) {
  var rgba = H.rgba, fract = H.fract, clamp = H.clamp, hash = H.hash, rnd = H.rnd, pulse = H.pulse;
  var glow = H.glow, dot = H.dot, ring = H.ring, line = H.line, starField = H.starField;
  var bird = H.bird, flame = H.flame, drawRune = H.drawRune, leaf = H.leaf;
  var TAU = H.TAU, GOLD = H.GOLD, LIGHT = H.LIGHT, PALE = H.PALE, INK = H.INK;

  window.MOTD_SCENE("feathered-serpent-maize", function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    var horizon = h * 0.84;
    starField(ctx, w, h, t, 26, 0.26, 161);
    glow(ctx, w * 0.5, horizon, R * 0.5, 0.09);

    // maize stalks
    for (var i = 0; i < 7; i++) {
      var x = w * (0.05 + i * 0.15) + (rnd(i, 162) - 0.5) * w * 0.05;
      var len = R * (0.17 + rnd(i, 163) * 0.09);
      var sway = Math.sin(t * 0.7 + i * 1.2) * R * 0.025;
      var topX = x + sway, topY = h * 1.01 - len;
      ctx.beginPath();
      ctx.moveTo(x, h * 1.01);
      ctx.quadraticCurveTo(x + sway * 0.5, h * 1.01 - len * 0.5, topX, topY);
      ctx.strokeStyle = rgba(GOLD, 0.22);
      ctx.lineWidth = 2 * s + 0.6;
      ctx.stroke();
      for (var l = 0; l < 3; l++) {
        var u = 0.28 + l * 0.24;
        var lx = x + sway * u;
        var ly = h * 1.01 - len * u;
        var dir = l % 2 ? -1 : 1;
        var wig = Math.sin(t * 1 + i + l) * 0.08;
        leaf(ctx, lx, ly, len * 0.44, len * 0.085, dir > 0 ? -0.55 + wig : -Math.PI + 0.55 - wig, GOLD, 0.1, 0.3);
      }
      line(ctx, topX, topY, topX + Math.sin(t * 2 + i) * R * 0.014, topY - R * 0.04, GOLD, 0.28, 1.2);
    }
    // two ripening cobs with glowing kernels
    for (var c = 0; c < 2; c++) {
      var kx = w * (c === 0 ? 0.35 : 0.65);
      var ky = h * 0.83;
      var kr = R * 0.1;
      ctx.save();
      ctx.translate(kx, ky);
      ctx.rotate(c === 0 ? 0.42 : -0.42);
      ctx.beginPath();
      ctx.ellipse(0, 0, kr * 0.34, kr, 0, 0, TAU);
      ctx.fillStyle = rgba(INK, 0.86);
      ctx.fill();
      ctx.strokeStyle = rgba(LIGHT, 0.4);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      for (var row = -3; row <= 3; row++) {
        for (var col = -1; col <= 1; col++) {
          if (Math.abs(col) === 1 && Math.abs(row) > 2) continue;
          var tw = 0.35 + 0.4 * pulse(t, 1.2, row * 0.7 + col + c);
          dot(ctx, col * kr * 0.2 + (Math.abs(row) % 2 ? kr * 0.04 : 0), row * kr * 0.24, 2.4 * s, PALE, tw);
        }
      }
      ctx.restore();
    }

    // the feathered serpent gliding right to left overhead
    var xh = w * 0.7 + Math.sin(t * 0.4) * R * 0.03;
    var cy0 = h * 0.31 + Math.sin(t * 0.5) * R * 0.025;
    function bodyPoint(u) {
      var x = xh - u * (xh + w * 0.08);
      var y = cy0 + Math.sin(u * 6.6 - t * 1.3) * R * 0.07 * (0.3 + 0.7 * u) + u * u * R * 0.05;
      var wd = R * (0.014 + 0.036 * Math.pow(1 - u, 0.7));
      return [x, y, wd];
    }
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // soft gold halo
    for (var hseg = 0; hseg < 46; hseg++) {
      var ua = hseg / 46, ub = (hseg + 0.75) / 46;
      var pa = bodyPoint(ua), pb = bodyPoint(ub);
      ctx.beginPath();
      ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]);
      ctx.strokeStyle = rgba(GOLD, 0.12);
      ctx.lineWidth = (pa[2] + pb[2]) + R * 0.024;
      ctx.stroke();
    }
    // dark body
    for (var bseg = 0; bseg < 54; bseg++) {
      var va = bseg / 54, vb = (bseg + 0.8) / 54;
      var qa = bodyPoint(va), qb = bodyPoint(vb);
      ctx.beginPath();
      ctx.moveTo(qa[0], qa[1]); ctx.lineTo(qb[0], qb[1]);
      ctx.strokeStyle = rgba(INK, 0.95);
      ctx.lineWidth = (qa[2] + qb[2]) * 0.5;
      ctx.stroke();
    }
    // bright belly line
    for (var lseg = 0; lseg < 46; lseg++) {
      var la = lseg / 46, lb = (lseg + 0.8) / 46;
      var ra = bodyPoint(la), rb = bodyPoint(lb);
      ctx.beginPath();
      ctx.moveTo(ra[0], ra[1] + ra[2] * 0.35); ctx.lineTo(rb[0], rb[1] + rb[2] * 0.35);
      ctx.strokeStyle = rgba(LIGHT, 0.42);
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    // feathers rising from its back
    for (var f = 0; f < 20; f++) {
      var fu = 0.05 + f / 22;
      var fp = bodyPoint(fu);
      var fl = R * (0.034 + 0.014 * Math.sin(f * 1.9 + t * 1.5));
      ctx.beginPath();
      ctx.moveTo(fp[0], fp[1] - fp[2] * 0.3);
      ctx.quadraticCurveTo(fp[0] - R * 0.022, fp[1] - fp[2] - fl * 0.6, fp[0] + R * 0.028, fp[1] - fp[2] - fl);
      ctx.strokeStyle = rgba(LIGHT, 0.36);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(fp[0] + R * 0.02, fp[1] - fp[2] - fl * 0.72);
      ctx.lineTo(fp[0] + R * 0.056, fp[1] - fp[2] - fl * 0.94);
      ctx.strokeStyle = rgba(GOLD, 0.26);
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
    // head and crest
    var hp = bodyPoint(0);
    glow(ctx, hp[0] + R * 0.01, hp[1], R * 0.05, 0.22);
    ctx.beginPath();
    ctx.ellipse(hp[0], hp[1], R * 0.052, R * 0.03, 0.08, 0, TAU);
    ctx.fillStyle = rgba(INK, 0.96);
    ctx.fill();
    ctx.strokeStyle = rgba(LIGHT, 0.58);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    for (var cf = 0; cf < 3; cf++) {
      ctx.beginPath();
      ctx.moveTo(hp[0] - R * 0.01, hp[1] - R * 0.024);
      ctx.quadraticCurveTo(hp[0] - R * (0.03 + cf * 0.01), hp[1] - R * (0.07 + cf * 0.01), hp[0] - R * (0.065 + cf * 0.012), hp[1] - R * (0.075 + cf * 0.008));
      ctx.strokeStyle = rgba(GOLD, 0.42);
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    glow(ctx, hp[0] + R * 0.018, hp[1] - R * 0.008, R * 0.022, 0.5);
    dot(ctx, hp[0] + R * 0.019, hp[1] - R * 0.008, 2.6 * s, PALE, 0.95);
    // forked tongue
    var tgx = hp[0] + R * 0.055, tgy = hp[1] + R * 0.002;
    var tge = R * (0.032 + 0.014 * Math.sin(t * 3));
    line(ctx, tgx, tgy, tgx + tge, tgy + R * 0.006, GOLD, 0.55, 1.3);
    line(ctx, tgx + tge, tgy + R * 0.006, tgx + tge + R * 0.012, tgy - R * 0.005, GOLD, 0.55, 1.2);
    line(ctx, tgx + tge, tgy + R * 0.006, tgx + tge + R * 0.012, tgy + R * 0.017, GOLD, 0.55, 1.2);
    ctx.restore();
  });
})(window.MOTD_SCENE_HELPERS);
