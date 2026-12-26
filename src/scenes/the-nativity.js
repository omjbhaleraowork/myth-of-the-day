// Scene: the-nativity — lazy-loaded by scenes.js; helpers from window.MOTD_SCENE_HELPERS.
(function (H) {
  var rgba = H.rgba, fract = H.fract, clamp = H.clamp, hash = H.hash, rnd = H.rnd, pulse = H.pulse;
  var glow = H.glow, dot = H.dot, ring = H.ring, line = H.line, starField = H.starField;
  var bird = H.bird, flame = H.flame, drawRune = H.drawRune, leaf = H.leaf;
  var TAU = H.TAU, GOLD = H.GOLD, LIGHT = H.LIGHT, PALE = H.PALE, INK = H.INK;

  window.MOTD_SCENE("the-nativity", function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    starField(ctx, w, h, t, 46, 0.34, 21);

    // Hills of Bethlehem along the bottom.
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.84);
    ctx.quadraticCurveTo(w * 0.25, h * 0.72, w * 0.5, h * 0.82);
    ctx.quadraticCurveTo(w * 0.75, h * 0.9, w, h * 0.78);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = rgba(INK, 0.82);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, h * 0.84);
    ctx.quadraticCurveTo(w * 0.25, h * 0.72, w * 0.5, h * 0.82);
    ctx.quadraticCurveTo(w * 0.75, h * 0.9, w, h * 0.78);
    ctx.strokeStyle = rgba(GOLD, 0.2);
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // The guiding star: bright, twinkling high in the sky.
    var sx = w * 0.5, sy = h * 0.16;
    var tw = 0.75 + 0.25 * Math.sin(t * 1.8);
    glow(ctx, sx, sy, R * 0.22, 0.34 * tw);
    ctx.strokeStyle = rgba(PALE, 0.9 * tw);
    ctx.lineCap = "round";
    for (var k = 0; k < 4; k++) {
      var a = (k * Math.PI) / 4 + Math.PI / 8;
      var len = (k % 2 === 0 ? 34 : 20) * s * (0.9 + 0.15 * Math.sin(t * 2.2 + k));
      ctx.lineWidth = (k % 2 === 0 ? 2.4 : 1.4) * s;
      ctx.beginPath();
      ctx.moveTo(sx - Math.cos(a) * len, sy - Math.sin(a) * len);
      ctx.lineTo(sx + Math.cos(a) * len, sy + Math.sin(a) * len);
      ctx.stroke();
    }
    dot(ctx, sx, sy, 4.5 * s, PALE, 0.98);

    // Light beam down to the stable.
    var grad = ctx.createLinearGradient(sx, sy, sx, h * 0.8);
    grad.addColorStop(0, rgba(PALE, 0.16 * tw));
    grad.addColorStop(1, rgba(GOLD, 0));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(sx - 6 * s, sy);
    ctx.lineTo(sx - w * 0.16, h * 0.82);
    ctx.lineTo(sx + w * 0.16, h * 0.82);
    ctx.lineTo(sx + 6 * s, sy);
    ctx.closePath();
    ctx.fill();

    // The stable: simple shelter with a warmly lit doorway.
    var hx = w * 0.5, hy = h * 0.82;
    ctx.strokeStyle = rgba(GOLD, 0.5);
    ctx.lineWidth = 2 * s;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hx - w * 0.13, hy);
    ctx.lineTo(hx - w * 0.13, hy - h * 0.09);
    ctx.lineTo(hx, hy - h * 0.16);
    ctx.lineTo(hx + w * 0.13, hy - h * 0.09);
    ctx.lineTo(hx + w * 0.13, hy);
    ctx.stroke();
    glow(ctx, hx, hy - h * 0.045, R * 0.12, 0.4 + 0.12 * Math.sin(t * 2.4));

    // Drifting sparks of light (like falling snow / starlight).
    for (var i = 0; i < 30; i++) {
      var speed = 0.02 + rnd(i, 25) * 0.035;
      var cy = fract(rnd(i, 24) + t * speed);
      var x = rnd(i, 23) * w + Math.sin(t * (0.5 + rnd(i, 26)) + i) * 24 * s * (0.4 + cy);
      var y = h * (1.02 - cy * 0.92);
      var alpha = Math.sin(cy * Math.PI) * (0.3 + rnd(i, 27) * 0.4);
      dot(ctx, x, y, (1 + rnd(i, 28) * 2) * s, i % 3 === 0 ? PALE : GOLD, alpha);
    }
  });
})(window.MOTD_SCENE_HELPERS);
