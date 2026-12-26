// Scene: amaterasu-cave - lazy-loaded by scenes.js; helpers from window.MOTD_SCENE_HELPERS.
(function (H) {
  var rgba = H.rgba, fract = H.fract, clamp = H.clamp, hash = H.hash, rnd = H.rnd, pulse = H.pulse;
  var glow = H.glow, dot = H.dot, ring = H.ring, line = H.line, starField = H.starField;
  var bird = H.bird, flame = H.flame, drawRune = H.drawRune, leaf = H.leaf;
  var TAU = H.TAU, GOLD = H.GOLD, LIGHT = H.LIGHT, PALE = H.PALE, INK = H.INK;

  window.MOTD_SCENE("amaterasu-cave", function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    var sx = w * 0.29, sy = h * 0.34, sr = R * 0.17;
    starField(ctx, w, h, t, 22, 0.22, 21);
    glow(ctx, sx, sy, sr * 3.4, 0.24);

    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(t * 0.045);
    for (var i = 0; i < 24; i++) {
      var a = i / 24 * TAU;
      var r1 = sr * 1.24;
      var r2 = sr * (1.42 + (i % 2 ? 0.34 : 0.16) + 0.05 * Math.sin(t * 1.3 + i));
      line(ctx, Math.cos(a) * r1, Math.sin(a) * r1, Math.cos(a) * r2, Math.sin(a) * r2, i % 2 ? GOLD : LIGHT, i % 2 ? 0.2 : 0.32, i % 2 ? 1.2 : 2);
    }
    ctx.restore();

    var sg = ctx.createRadialGradient(sx - sr * 0.25, sy - sr * 0.25, sr * 0.1, sx, sy, sr);
    sg.addColorStop(0, rgba(PALE, 0.46));
    sg.addColorStop(0.62, rgba(GOLD, 0.3));
    sg.addColorStop(1, rgba(GOLD, 0.06));
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill();
    ring(ctx, sx, sy, sr, LIGHT, 0.5, 1.8);
    ring(ctx, sx, sy, sr * 0.8, GOLD, 0.2, 1);

    // Rock face on the right with the cave doorway outlined in gold.
    ctx.beginPath();
    ctx.moveTo(w * 0.6, h);
    ctx.quadraticCurveTo(w * 0.6, h * 0.56, w * 0.68, h * 0.4);
    ctx.quadraticCurveTo(w * 0.71, h * 0.22, w * 0.8, h * 0.2);
    ctx.quadraticCurveTo(w * 0.86, h * 0.07, w * 0.94, h * 0.12);
    ctx.lineTo(w, h * 0.08);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.78);
    ctx.fill();

    var cx = w * 0.8, top = h * 0.35, cw = R * 0.105;
    glow(ctx, cx, top + cw, cw * 2.6, 0.18 + 0.05 * Math.sin(t * 0.8));
    ctx.beginPath();
    ctx.moveTo(cx - cw, h);
    ctx.lineTo(cx - cw, top + cw);
    ctx.arc(cx, top + cw, cw, Math.PI, 0);
    ctx.lineTo(cx + cw, h);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.93);
    ctx.fill();
    ctx.strokeStyle = rgba(LIGHT, 0.55 + 0.15 * Math.sin(t * 0.9));
    ctx.lineWidth = 2.2;
    ctx.stroke();
    // A sliver of light escapes around the cave door.
    ctx.beginPath();
    ctx.moveTo(cx - cw * 0.72, h * 0.98);
    ctx.lineTo(cx - cw * 0.72, top + cw * 1.05);
    ctx.strokeStyle = rgba(PALE, 0.26);
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Jewel / mirror glints drifting between sun and cave.
    for (var k = 0; k < 10; k++) {
      var life = fract(t * 0.035 + rnd(k, 24));
      var px = w * 0.36 + (rnd(k, 25) - 0.5) * w * 0.26 + life * w * 0.12;
      var py = h * 0.4 + (rnd(k, 26) - 0.5) * h * 0.4 - life * h * 0.2;
      var pa = Math.sin(life * Math.PI) * 0.5;
      var ps = (3 + rnd(k, 27) * 4) * s;
      glow(ctx, px, py, ps * 3.2, 0.16 * pa);
      line(ctx, px - ps, py, px + ps, py, PALE, pa, 1.2);
      line(ctx, px, py - ps, px, py + ps, PALE, pa, 1.2);
    }
  });
})(window.MOTD_SCENE_HELPERS);
