// Scene: ghatotkacha - lazy-loaded by scenes.js; helpers from window.MOTD_SCENE_HELPERS.
(function (H) {
  var rgba = H.rgba, fract = H.fract, clamp = H.clamp, hash = H.hash, rnd = H.rnd, pulse = H.pulse;
  var glow = H.glow, dot = H.dot, ring = H.ring, line = H.line, starField = H.starField;
  var bird = H.bird, flame = H.flame, drawRune = H.drawRune, leaf = H.leaf;
  var TAU = H.TAU, GOLD = H.GOLD, LIGHT = H.LIGHT, PALE = H.PALE, INK = H.INK;

  window.MOTD_SCENE("ghatotkacha", function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    starField(ctx, w, h, t, 34, 0.3, 181);

    // moon behind a passing cloud
    var mx = w * 0.2, my = h * 0.22, mr = R * 0.085;
    glow(ctx, mx, my, mr * 3.2, 0.16);
    dot(ctx, mx, my, mr, LIGHT, 0.26);
    dot(ctx, mx - mr * 0.2, my - mr * 0.2, mr * 0.55, PALE, 0.16);
    ring(ctx, mx, my, mr, LIGHT, 0.34, 1.6);
    var cl = Math.sin(t * 0.22) * w * 0.04;
    ctx.beginPath();
    ctx.ellipse(mx + cl + R * 0.03, my + R * 0.03, R * 0.15, R * 0.024, -0.08, 0, TAU);
    ctx.fillStyle = rgba(INK, 0.88);
    ctx.fill();
    ctx.strokeStyle = rgba(GOLD, 0.2);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    line(ctx, mx + cl - R * 0.1, my + R * 0.06, mx + cl + R * 0.12, my + R * 0.055, GOLD, 0.18, 1.4);

    // golden arrows falling across the night sky
    for (var i = 0; i < 6; i++) {
      var cyc = fract(t * (0.065 + rnd(i, 182) * 0.035) + rnd(i, 183));
      var ax = w * (0.02 + rnd(i, 184) * 0.72) - w * 0.06 + cyc * w * 0.36;
      var ay = h * (0.06 + rnd(i, 185) * 0.34) + cyc * h * 0.32;
      var aa = Math.sin(cyc * Math.PI);
      arrowStreak(ctx, ax, ay, R * (0.08 + 0.035 * rnd(i, 186)), aa * (0.55 + 0.35 * rnd(i, 187)), s);
    }

    // dark ridge of the battlefield
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.87);
    ctx.quadraticCurveTo(w * 0.25, h * 0.82, w * 0.5, h * 0.88);
    ctx.quadraticCurveTo(w * 0.75, h * 0.93, w, h * 0.85);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.8);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, h * 0.87);
    ctx.quadraticCurveTo(w * 0.25, h * 0.82, w * 0.5, h * 0.88);
    ctx.quadraticCurveTo(w * 0.75, h * 0.93, w, h * 0.85);
    ctx.strokeStyle = rgba(GOLD, 0.16);
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Ghatotkacha towering over the field, growing with each breath
    var grow = 1 + 0.035 * Math.sin(t * 0.45);
    var gx = w * 0.72, gy = h * 1.02;
    var gs = (R / 800) * 1.16 * grow;
    glow(ctx, gx, gy - 400 * gs, R * 0.36, 0.09 + 0.03 * Math.sin(t * 0.45));
    ctx.save();
    ctx.translate(gx, gy);
    ctx.scale(gs, gs);
    var ink = rgba(INK, 0.93), rim = rgba(GOLD, 0.36), rimLw = 2.4 / gs;

    // mace held at his side
    ctx.lineCap = "round";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.moveTo(128, -150);
    ctx.lineTo(196, -330);
    ctx.stroke();
    ctx.strokeStyle = rgba(GOLD, 0.28);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(138, -153);
    ctx.lineTo(206, -333);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(204, -360, 44, 0, TAU);
    ctx.fillStyle = ink;
    ctx.fill();
    ctx.strokeStyle = rim;
    ctx.lineWidth = rimLw;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(204, -360, 28, 0, TAU);
    ctx.strokeStyle = rgba(GOLD, 0.25);
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // body silhouette: wide shoulders, great head, tapering into the dark ground
    ctx.beginPath();
    ctx.moveTo(-178, 0);
    ctx.quadraticCurveTo(-158, -112, -124, -196);
    ctx.quadraticCurveTo(-112, -232, -102, -246);
    ctx.quadraticCurveTo(-126, -268, -106, -288);
    ctx.quadraticCurveTo(-82, -300, -50, -300);
    ctx.quadraticCurveTo(-42, -330, -46, -350);
    ctx.quadraticCurveTo(-40, -404, 0, -406);
    ctx.quadraticCurveTo(40, -404, 46, -350);
    ctx.quadraticCurveTo(42, -330, 50, -300);
    ctx.quadraticCurveTo(82, -300, 106, -288);
    ctx.quadraticCurveTo(126, -268, 102, -246);
    ctx.quadraticCurveTo(112, -232, 124, -196);
    ctx.quadraticCurveTo(158, -112, 178, 0);
    ctx.closePath();
    ctx.fillStyle = ink;
    ctx.fill();
    ctx.strokeStyle = rim;
    ctx.lineWidth = rimLw;
    ctx.stroke();

    // ear rings
    ring(ctx, -47, -346, 10, LIGHT, 0.36, 1.8 / gs);
    ring(ctx, 47, -346, 10, LIGHT, 0.36, 1.8 / gs);

    // burning eyes
    var eyeGlow = 0.6 + 0.25 * Math.sin(t * 1.1);
    glow(ctx, -20, -352, 46, 0.34 * eyeGlow);
    glow(ctx, 20, -352, 46, 0.34 * eyeGlow);
    for (var e = -1; e <= 1; e += 2) {
      ctx.save();
      ctx.translate(e * 20, -352);
      ctx.rotate(e * 0.22);
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 5.6 + 1.2 * Math.sin(t * 0.9), 0, 0, TAU);
      ctx.fillStyle = rgba(PALE, 0.88);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(e * -1.4, 0, 2.8, 0, TAU);
      ctx.fillStyle = rgba(INK, 0.95);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // low drifting battle-fire motes
    for (var m = 0; m < 20; m++) {
      var lf = fract(t * (0.025 + rnd(m, 188) * 0.03) + rnd(m, 189));
      var px = rnd(m, 190) * w + Math.sin(t * 0.6 + m) * 20 * s;
      var py = h * (0.95 - lf * 0.34);
      dot(ctx, px, py, (1 + rnd(m, 191) * 1.7) * s, m % 3 === 0 ? PALE : GOLD, Math.sin(lf * Math.PI) * 0.4);
    }
  });
})(window.MOTD_SCENE_HELPERS);
