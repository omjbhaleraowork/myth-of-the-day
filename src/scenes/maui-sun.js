// Scene: maui-sun - lazy-loaded by scenes.js; helpers from window.MOTD_SCENE_HELPERS.
(function (H) {
  var rgba = H.rgba, fract = H.fract, clamp = H.clamp, hash = H.hash, rnd = H.rnd, pulse = H.pulse;
  var glow = H.glow, dot = H.dot, ring = H.ring, line = H.line, starField = H.starField;
  var bird = H.bird, flame = H.flame, drawRune = H.drawRune, leaf = H.leaf;
  var TAU = H.TAU, GOLD = H.GOLD, LIGHT = H.LIGHT, PALE = H.PALE, INK = H.INK;

  window.MOTD_SCENE("maui-sun", function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    starField(ctx, w, h, t, 22, 0.22, 71);
    var sx = w * 0.55 + Math.sin(t * 0.2) * w * 0.055;
    var sy = h * 0.36 + Math.cos(t * 0.33) * h * 0.016;
    var sr = R * 0.12;
    glow(ctx, sx, sy, sr * 3.2, 0.26);

    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(t * 0.035);
    for (var i = 0; i < 26; i++) {
      var a = i / 26 * TAU;
      var r2 = sr * (1.45 + (i % 2 ? 0.3 : 0.12) + 0.05 * Math.sin(t * 1.1 + i));
      line(ctx, Math.cos(a) * sr * 1.24, Math.sin(a) * sr * 1.24, Math.cos(a) * r2, Math.sin(a) * r2, GOLD, i % 2 ? 0.2 : 0.32, i % 2 ? 1.2 : 1.8);
    }
    ctx.restore();

    var sg = ctx.createRadialGradient(sx - sr * 0.2, sy - sr * 0.2, sr * 0.1, sx, sy, sr);
    sg.addColorStop(0, rgba(PALE, 0.52));
    sg.addColorStop(0.7, rgba(GOLD, 0.3));
    sg.addColorStop(1, rgba(GOLD, 0.06));
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill();
    ring(ctx, sx, sy, sr, LIGHT, 0.55, 1.8);

    // three coils of the magic rope
    for (var l = 0; l < 3; l++) {
      var ang = -0.55 + l * 0.5 + Math.sin(t * 0.4 + l) * 0.1;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.ellipse(0, 0, sr * 1.34, sr * 0.26, 0, 0, TAU);
      ctx.strokeStyle = rgba(GOLD, 0.18);
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, sr * 1.34, sr * 0.26, 0, 0, TAU);
      ctx.strokeStyle = rgba(LIGHT, 0.56);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // rope running down to the mountain
    var ax = w * 0.17, ay = h * 0.79;
    var endX = sx + Math.cos(t * 0.4) * sr * 1.1;
    var endY = sy + Math.sin(t * 0.4) * sr * 0.28 + sr * 0.16;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(w * 0.38, h * 0.9, endX, endY);
    ctx.strokeStyle = rgba(GOLD, 0.25);
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = rgba(LIGHT, 0.55);
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // island silhouette and tiny rope-holder
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.86);
    ctx.quadraticCurveTo(w * 0.08, h * 0.75, w * 0.16, h * 0.79);
    ctx.quadraticCurveTo(w * 0.24, h * 0.83, w * 0.34, h * 0.92);
    ctx.lineTo(w * 0.42, h);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.88);
    ctx.fill();
    ctx.strokeStyle = rgba(GOLD, 0.25);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ax, ay - R * 0.045, R * 0.012, 0, TAU);
    ctx.fillStyle = rgba(INK, 0.95);
    ctx.fill();
    ctx.strokeStyle = rgba(LIGHT, 0.5);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    line(ctx, ax, ay - R * 0.032, ax, ay - R * 0.005, GOLD, 0.45, 2);

    for (var e = 0; e < 20; e++) {
      var life = fract(t * (0.03 + rnd(e, 73) * 0.03) + rnd(e, 72));
      dot(ctx, rnd(e, 74) * w + Math.sin(t + e) * 16 * s, h * (1 - life), (1 + rnd(e, 75) * 1.4) * s, GOLD, Math.sin(life * Math.PI) * 0.32);
    }
  });
})(window.MOTD_SCENE_HELPERS);
