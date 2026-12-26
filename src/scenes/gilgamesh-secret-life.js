// Scene: gilgamesh-secret-life - lazy-loaded by scenes.js; helpers from window.MOTD_SCENE_HELPERS.
(function (H) {
  var rgba = H.rgba, fract = H.fract, clamp = H.clamp, hash = H.hash, rnd = H.rnd, pulse = H.pulse;
  var glow = H.glow, dot = H.dot, ring = H.ring, line = H.line, starField = H.starField;
  var bird = H.bird, flame = H.flame, drawRune = H.drawRune, leaf = H.leaf;
  var TAU = H.TAU, GOLD = H.GOLD, LIGHT = H.LIGHT, PALE = H.PALE, INK = H.INK;

  window.MOTD_SCENE("gilgamesh-secret-life", function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    var baseY = h * 0.86;
    starField(ctx, w, h, t, 44, 0.34, 151);

    // crescent moon
    var mx = w * 0.2, my = h * 0.2, mr = R * 0.055;
    glow(ctx, mx, my, mr * 3.2, 0.16);
    ctx.save();
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, TAU);
    ctx.arc(mx + mr * 0.42, my - mr * 0.16, mr * 0.86, 0, TAU, true);
    ctx.fillStyle = rgba(LIGHT, 0.34);
    ctx.fill("evenodd");
    ctx.restore();

    // crenellated walls of Uruk along the bottom
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, baseY);
    var bx = 0, cw = R * 0.062, gap = R * 0.03, mh = R * 0.045;
    while (bx < w) {
      ctx.lineTo(bx, baseY - mh);
      ctx.lineTo(Math.min(w, bx + cw), baseY - mh);
      ctx.lineTo(Math.min(w, bx + cw), baseY);
      bx += cw + gap;
      if (bx < w) ctx.lineTo(Math.min(w, bx), baseY);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.86);
    ctx.fill();
    ctx.strokeStyle = rgba(GOLD, 0.2);
    ctx.lineWidth = 1.3;
    ctx.stroke();
    line(ctx, 0, baseY + R * 0.018, w, baseY + R * 0.018, GOLD, 0.12, 1);

    // gate tower
    var gx = w * 0.15, gw = R * 0.07, gt = baseY - R * 0.24;
    ctx.beginPath();
    ctx.rect(gx - gw, gt, gw * 2, h - gt);
    ctx.fillStyle = rgba(INK, 0.84);
    ctx.fill();
    ctx.strokeStyle = rgba(GOLD, 0.2);
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx - gw * 0.42, h);
    ctx.lineTo(gx - gw * 0.42, baseY - R * 0.06);
    ctx.arc(gx, baseY - R * 0.06, gw * 0.42, Math.PI, 0);
    ctx.lineTo(gx + gw * 0.42, h);
    ctx.strokeStyle = rgba(GOLD, 0.22);
    ctx.stroke();

    // the glowing plant of renewal
    var pxx = w * 0.56, plen = R * 0.3;
    var sway = Math.sin(t * 0.7) * R * 0.022;
    var tipX = pxx + sway, tipY = baseY - plen;
    glow(ctx, tipX, tipY + plen * 0.3, R * 0.27, 0.15 + 0.03 * Math.sin(t * 1.3));
    ctx.beginPath();
    ctx.moveTo(pxx, baseY);
    ctx.quadraticCurveTo(pxx - R * 0.03, baseY - plen * 0.5, tipX, tipY);
    ctx.strokeStyle = rgba(LIGHT, 0.6);
    ctx.lineWidth = 2.6;
    ctx.stroke();
    var leaves = [[0.2, 1], [0.36, -1], [0.52, 1], [0.68, -1], [0.82, 1]];
    for (var l = 0; l < leaves.length; l++) {
      var u = leaves[l][0], dir = leaves[l][1];
      var lx = pxx + (tipX - pxx) * u - R * 0.03 * Math.sin(u * Math.PI);
      var ly = baseY - plen * u;
      var lene = R * (0.075 - u * 0.025);
      var wig = Math.sin(t * 0.9 + l) * 0.08;
      leaf(ctx, lx, ly, lene, R * 0.024, dir > 0 ? -0.62 + wig : -Math.PI + 0.62 - wig, GOLD, 0.16, 0.55);
    }
    glow(ctx, tipX, tipY, R * 0.06, 0.35 + 0.1 * Math.sin(t * 1.6));
    dot(ctx, tipX, tipY, 4.4 * s, PALE, 0.9);
    for (var sp = 0; sp < 14; sp++) {
      var sa = t * (0.3 + rnd(sp, 152) * 0.4) + rnd(sp, 153) * TAU;
      var sr = R * (0.09 + rnd(sp, 154) * 0.12);
      var sx = tipX + Math.cos(sa) * sr;
      var sy = tipY + plen * 0.3 + Math.sin(sa) * sr * 0.75;
      dot(ctx, sx, sy, (1.2 + 1.6 * pulse(t, 1.4, sp)) * s, PALE, 0.25 + 0.45 * pulse(t, 1.2, sp * 1.7));
    }

    // the serpent slithering along the wall
    var travel = fract(t * 0.04);
    var vis = Math.min(1, Math.sin(travel * Math.PI) * 3);
    if (vis > 0.01) {
      var headX = w * (-0.08 + travel * 1.16);
      ctx.save();
      ctx.lineCap = "round";
      for (var k = 0; k < 30; k++) {
        var qx = headX - k * R * 0.012;
        var qy = baseY - R * 0.014 - Math.sin(k * 0.55 - t * 2.4) * R * 0.022 * (1 - k / 34);
        ctx.beginPath();
        ctx.arc(qx, qy, Math.max(1, (3.4 - k * 0.085) * s), 0, TAU);
        ctx.fillStyle = rgba(k < 6 ? LIGHT : GOLD, (0.55 - k * 0.014) * vis);
        ctx.fill();
      }
      var hy = baseY - R * 0.014 - Math.sin(-t * 2.4) * R * 0.022;
      ctx.beginPath();
      ctx.ellipse(headX, hy, R * 0.024, R * 0.014, 0, 0, TAU);
      ctx.fillStyle = rgba(INK, 0.95);
      ctx.fill();
      ctx.strokeStyle = rgba(LIGHT, 0.6 * vis);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      glow(ctx, headX + R * 0.008, hy - R * 0.004, R * 0.018, 0.45 * vis);
      dot(ctx, headX + R * 0.008, hy - R * 0.004, 2 * s, PALE, 0.9 * vis);
      ctx.restore();
    }
  });
})(window.MOTD_SCENE_HELPERS);
