// Scene: savitri-death - lazy-loaded by scenes.js; helpers from window.MOTD_SCENE_HELPERS.
(function (H) {
  var rgba = H.rgba, fract = H.fract, clamp = H.clamp, hash = H.hash, rnd = H.rnd, pulse = H.pulse;
  var glow = H.glow, dot = H.dot, ring = H.ring, line = H.line, starField = H.starField;
  var bird = H.bird, flame = H.flame, drawRune = H.drawRune, leaf = H.leaf;
  var TAU = H.TAU, GOLD = H.GOLD, LIGHT = H.LIGHT, PALE = H.PALE, INK = H.INK;

  window.MOTD_SCENE("savitri-death", function (ctx, w, h, t) {
    var R = Math.min(w, h), s = R / 800;
    starField(ctx, w, h, t, 34, 0.3, 141);

    // dark tree trunks framing the scene
    for (var side = -1; side <= 1; side += 2) {
      for (var k = 0; k < 3; k++) {
        var tx = side < 0 ? w * (0.03 + k * 0.055) : w * (0.97 - k * 0.055);
        var tw = R * (0.05 - k * 0.011);
        var top = h * (0.06 + k * 0.06);
        ctx.beginPath();
        ctx.moveTo(tx - tw * 0.8, h);
        ctx.quadraticCurveTo(tx - tw * 0.55, h * 0.55, tx - tw * 0.35, top);
        ctx.lineTo(tx + tw * 0.35, top);
        ctx.quadraticCurveTo(tx + tw * 0.55, h * 0.55, tx + tw * 0.8, h);
        ctx.closePath();
        ctx.fillStyle = rgba(INK, 0.68);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(tx + tw * 0.38, top + h * 0.02);
        ctx.quadraticCurveTo(tx + tw * 0.6, h * 0.5, tx + tw * 0.82, h);
        ctx.strokeStyle = rgba(GOLD, 0.14);
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
    // heavy canopy in the top corners
    for (var c = -1; c <= 1; c += 2) {
      ctx.beginPath();
      ctx.ellipse(c < 0 ? 0 : w, h * 0.04, R * 0.34, R * 0.16, 0, 0, TAU);
      ctx.fillStyle = rgba(INK, 0.5);
      ctx.fill();
    }

    // two diyas: Savitri's larger flame and Satyavan's smaller one
    var x1 = w * 0.41, x2 = w * 0.59, dy = h * 0.83;
    glow(ctx, x1, dy - R * 0.08, R * 0.32, 0.2 + 0.03 * Math.sin(t * 2.2));
    glow(ctx, x2, dy - R * 0.06, R * 0.26, 0.17 + 0.03 * Math.sin(t * 2.4 + 1));
    function diya(x, y, sc) {
      ctx.beginPath();
      ctx.moveTo(x - 30 * sc, y);
      ctx.quadraticCurveTo(x, y + 22 * sc, x + 30 * sc, y);
      ctx.quadraticCurveTo(x, y + 7 * sc, x - 30 * sc, y);
      ctx.closePath();
      ctx.fillStyle = rgba(INK, 0.92);
      ctx.fill();
      ctx.strokeStyle = rgba(LIGHT, 0.6);
      ctx.lineWidth = 1.7;
      ctx.stroke();
    }
    diya(x1, dy, s * 1.05);
    diya(x2, dy, s * 0.9);
    flame(ctx, x1, dy - 1, R * 0.072, t, 0.3, 1);
    flame(ctx, x2, dy - 1, R * 0.056, t, 1.9, 1);

    // the bond of light arcing between the two flames
    var tipY1 = dy - R * 0.072 * 1.55, tipY2 = dy - R * 0.056 * 1.55;
    var cxp = (x1 + x2) / 2, cyp = Math.min(tipY1, tipY2) - R * 0.22;
    ctx.beginPath();
    ctx.moveTo(x1, tipY1);
    ctx.quadraticCurveTo(cxp, cyp, x2, tipY2);
    ctx.strokeStyle = rgba(PALE, 0.3);
    ctx.lineWidth = 1.3;
    ctx.stroke();
    for (var p = 0; p < 5; p++) {
      var u = fract(t * 0.11 + p / 5);
      var qx = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * cxp + u * u * x2;
      var qy = (1 - u) * (1 - u) * tipY1 + 2 * (1 - u) * u * cyp + u * u * tipY2;
      var qa = Math.sin(u * Math.PI);
      glow(ctx, qx, qy, R * 0.024, 0.28 * qa);
      dot(ctx, qx, qy, 2.6 * s, PALE, 0.85 * qa);
    }

    // fireflies wandering through the trees
    for (var i = 0; i < 28; i++) {
      var bx = w * (0.08 + 0.84 * rnd(i, 142));
      var byy = h * (0.2 + 0.64 * rnd(i, 143));
      var fx = bx + Math.sin(t * (0.2 + rnd(i, 144) * 0.35) + i) * R * 0.045;
      var fy = byy + Math.cos(t * (0.18 + rnd(i, 145) * 0.3) + i * 1.3) * R * 0.035;
      var fa = 0.16 + 0.5 * Math.pow(pulse(t, 0.7 + rnd(i, 146) * 1.3, i * 2.1), 2);
      glow(ctx, fx, fy, R * 0.022, 0.2 * fa);
      dot(ctx, fx, fy, (1.3 + rnd(i, 147) * 1.2) * s, PALE, fa);
    }
  });
})(window.MOTD_SCENE_HELPERS);
