/* Shared helpers for the Kids' Corner sports games: a canvas that fits its box and a simple game loop. */
(function () {
  var K = Kids;
  K.canvas = function (id, W, H) { var cv = K.$(id), g = cv.getContext("2d"), d = Math.min(2, window.devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    return { cv: cv, g: g, W: W, H: H, pos: function (e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; } }; };
  K.loop = function (fn) { var last = 0, on = true; function f(t) { if (!on) return; var dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; fn(dt); requestAnimationFrame(f); } requestAnimationFrame(f); return { stop: function () { on = false; } }; };
  K.text = function (g, t, x, y, size, col, align) { g.fillStyle = col || "#fff"; g.font = "800 " + size + "px system-ui,sans-serif"; g.textAlign = align || "center"; g.fillText(t, x, y); };
})();
