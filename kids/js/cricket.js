/* Cricket Match: a two-player (or one player against the computer) six-over cricket game for children.
   Everything is drawn here on a canvas and every sound is made here with Web Audio: nothing is loaded from other websites.
   Rules on this page: 6 players a side, 5 wickets and the innings is over, 6 overs an innings, a wicketkeeper who does not bowl,
   one bowler may bowl 2 overs and the others 1 each, never two overs in a row, 3 reviews (DRS) a side in each innings. */
(function () {
  "use strict";
  var K = Kids, cv = K.$("cm-canvas"), g = cv.getContext("2d"), W = 720, H = 880;
  /* The game is drawn in 3D by /kids/js/cricket3d.js when this device can (WebGL); otherwise, or with ?flat=1, it is drawn flat as before.
     The 3D file is loaded here, after the page, so the game can start straight away. */
  var D3 = null, use3D = !/[?&]flat=1/.test(location.search) && !!window.WebGLRenderingContext, collect = null;
  try { if (localStorage.getItem("oow-cricket-3d") === "0") use3D = false; } catch (e) {}
  (function () { if (!window.WebGLRenderingContext) return; var sc = document.createElement("script"); sc.src = "/kids/js/cricket3d.js"; sc.async = true; document.head.appendChild(sc); })();
  var FAST = /[?&]cmfast=(\d+)/.exec(location.search), SPEED = FAST ? Math.min(20, +FAST[1]) : 1;
  function fit() { var d = Math.min(2, window.devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
  fit();

  /* ---------- the view: a television camera behind the bowler's end, looking at the striker ----------
     While the ball is bowled the camera is zoomed in on the striker, so you see the batter's face and bat.
     Once the ball is hit (or the batters run) it widens out to show the field, and zooms back in for the next ball. */
  var CX = 360;
  /* The stadium behind the field and the players' and umpires' faces come from one picture made with an AI image tool
     (see the note on the page). Until it has loaded, everything is drawn in code. */
  var IMG = { faces: new Image(), stadium: new Image() }, ready = { faces: false, stadium: false };
  IMG.faces.onload = function () { ready.faces = true; }; IMG.stadium.onload = function () { ready.stadium = true; };
  IMG.faces.src = "/kids/img/cricket-faces.png"; IMG.stadium.src = "/kids/img/cricket-stadium.webp";
  var FACE = { ump: { r: [0, 0, 348, 276], c: [168, 171], rx: 87, skin: "#eba380" },        // where each face is in the sheet, its centre and half-width
               kp: { r: [358, 0, 156, 138], c: [78, 69], rx: 63, skin: "#ba7250" },
               bat: { r: [524, 0, 180, 174], c: [90, 81], rx: 75, skin: "#d8946a" } };
  /* One camera, high up on the off side and a little towards the bowler's end, looking across the pitch: from here you see the
     striker's face and the keeper on the left, the bowler running in and the umpire behind the stumps on the right, the umpire
     at square leg, the fielders, and the crowd behind them. x is the off side of a right-handed batter, z runs from the
     striker's stumps (0) to the bowler's (20), h is height; all in metres. People are drawn a little larger than true scale (PS),
     as in a picture book, so their faces show. */
  var CAM = { x: 12, h: 10, z: 39, tx: -2, th: 0, tz: 8, foc: 1400, cy: 380 }, PS = 1.7, showMap = true;
  var CB = (function () {                                  // the camera's own right, up and forward directions
    var fx = CAM.tx - CAM.x, fh = CAM.th - CAM.h, fz = CAM.tz - CAM.z, fl = Math.hypot(fx, fh, fz); fx /= fl; fh /= fl; fz /= fl;
    var rx = fz, rh = 0, rz = -fx, rl = Math.hypot(rx, rz); rx /= rl; rz /= rl;           // right = up x forward
    var ux = rh * fz - rz * fh, uh = rz * fx - rx * fz, uz = rx * fh - rh * fx;             // up = right x forward, flipped below
    if (uh < 0) { ux = -ux; uh = -uh; uz = -uz; }
    return { f: [fx, fh, fz], r: [rx, rh, rz], u: [ux, uh, uz] };
  })();
  function depth(x, z, h) { return (x - CAM.x) * CB.f[0] + ((h || 0) - CAM.h) * CB.f[1] + (z - CAM.z) * CB.f[2]; }
  function P(x, z, h) { return D3 && use3D ? D3.project(x, z, h) : P2(x, z, h); }
  function P2(x, z, h) {
    var dx = x - CAM.x, dh = (h || 0) - CAM.h, dz = z - CAM.z, Z = dx * CB.f[0] + dh * CB.f[1] + dz * CB.f[2]; if (Z < 0.6) Z = 0.6;
    var X = dx * CB.r[0] + dh * CB.r[1] + dz * CB.r[2], Y = dx * CB.u[0] + dh * CB.u[1] + dz * CB.u[2], s = CAM.foc / Z;
    return { x: CX + X * s, y: CAM.cy - Y * s, s: s };
  }
  function ground(sx, sy) { return D3 && use3D ? D3.ground(sx, sy) : ground2(sx, sy); }
  function ground2(sx, sy) {                               // where a tap on the screen meets the ground
    var a = (sx - CX) / CAM.foc, b = -(sy - CAM.cy) / CAM.foc, d = [0, 1, 2].map(function (i) { return CB.f[i] + a * CB.r[i] + b * CB.u[i]; });
    if (d[1] >= 0) return null; var t = -CAM.h / d[1]; return { x: CAM.x + d[0] * t, z: CAM.z + d[2] * t };
  }
  function moveCam() {}
  function wideView() { return !!shot || !!run || st === "throw"; }   // the ball is in play: the 3D camera follows it
  var ROPE_TOP = 400;
  function facing(x, z, lx, lz) {                          // does a person at (x, z) looking along (lx, lz) face the camera?
    var cx = CAM.x - x, cz = CAM.z - z, n = Math.hypot(cx, cz) * (Math.hypot(lx, lz) || 1); return (cx * lx + cz * lz) / n > -0.25;
  }
  var BC = { x: 0, z: 10 }, BR = 32;                       // the boundary rope: a circle round the middle of the pitch
  ROPE_TOP = (function () { var m = 1e9; for (var a = 0; a < 360; a += 2) m = Math.min(m, P(BC.x + BR * Math.sin(a * Math.PI / 180), BC.z + BR * Math.cos(a * Math.PI / 180), 0).y); return m; })();
  var END = [0, 20], CREASE = [1.2, 18.8];                  // stumps at each end, and the popping creases

  /* ---------- helpers ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.z - b.z); }
  function $(id) { return K.$(id); }
  var tick = $("cm-tick");
  function say(t) { tick.textContent = t; }

  /* ---------- sounds, all made on this device ---------- */
  function ac() { return K.muted ? null : K.audio(); }
  var nbuf = null;
  function noiseBuf(c) { if (nbuf) return nbuf; nbuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); var d = nbuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return nbuf; }
  function burst(c, t, dur, freq, q, vol, type) {
    var s = c.createBufferSource(); s.buffer = noiseBuf(c); var f = c.createBiquadFilter(); f.type = type || "bandpass"; f.frequency.value = freq; f.Q.value = q;
    var gn = c.createGain(); gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(f); f.connect(gn); gn.connect(c.destination); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  function tone(c, t, f, dur, type, vol) {
    var o = c.createOscillator(), gn = c.createGain(); o.type = type || "sine"; o.frequency.setValueAtTime(f, t);
    gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(vol || 0.15, t + 0.015); gn.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(gn); gn.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  var SFX = {
    bat: function (c, t) { burst(c, t, 0.12, 1900, 2, 0.9); tone(c, t, 700, 0.06, "triangle", 0.2); },
    bounce: function (c, t) { tone(c, t, 140, 0.12, "sine", 0.25); burst(c, t, 0.05, 500, 1, 0.2); },
    stumps: function (c, t) { for (var i = 0; i < 4; i++) burst(c, t + i * 0.045, 0.09, 1200 + i * 300, 4, 0.5); },
    cheer: function (c, t) { var s = c.createBufferSource(); s.buffer = noiseBuf(c); var f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 1400;
      var gn = c.createGain(); gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(0.35, t + 0.35); gn.gain.linearRampToValueAtTime(0.25, t + 1.2); gn.gain.exponentialRampToValueAtTime(0.001, t + 2.4);
      s.connect(f); f.connect(gn); gn.connect(c.destination); s.start(t, Math.random()); s.stop(t + 2.5); },
    groan: function (c, t) { var o = c.createOscillator(), gn = c.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(260, t); o.frequency.linearRampToValueAtTime(150, t + 0.9);
      var f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 700; gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(0.08, t + 0.1); gn.gain.exponentialRampToValueAtTime(0.001, t + 1);
      o.connect(f); f.connect(gn); gn.connect(c.destination); o.start(t); o.stop(t + 1.05); },
    drum: function (c, t) { for (var i = 0; i < 26; i++) burst(c, t + i * 0.09 * (1 - i / 60), 0.06, 220, 1, 0.35 + i * 0.012, "lowpass"); },
    horn: function (c, t) { [262, 330, 392].forEach(function (f) { tone(c, t, f, 0.75, "sawtooth", 0.06); }); },
    buzz: function (c, t) { tone(c, t, 110, 0.6, "square", 0.08); },
    coin: function (c, t) { tone(c, t, 1568, 0.25, "sine", 0.12); tone(c, t + 0.08, 2093, 0.3, "sine", 0.08); },
    appeal: function (c, t) { tone(c, t, 520, 0.18, "triangle", 0.16); tone(c, t + 0.16, 700, 0.3, "triangle", 0.16); },
    click: function (c, t) { tone(c, t, 880, 0.05, "square", 0.05); },
    throw: function (c, t) { burst(c, t, 0.2, 3000, 0.8, 0.2, "highpass"); }
  };
  function sfx(n) { var c = ac(); if (c && SFX[n]) SFX[n](c, c.currentTime + 0.01); }

  /* ---------- teams ---------- */
  var COLORS = [["#1f5fd1", "Royal blue"], ["#d0213a", "Crimson red"], ["#1e9a4b", "Green"], ["#f0a81c", "Gold"], ["#7a3fc4", "Purple"], ["#f06aa8", "Pink"], ["#0fa3b1", "Teal"], ["#f26b1d", "Orange"]];
  var NAMES = [["Aarav", "Meera", "Kabir", "Zoya", "Ishaan", "Anya"], ["Rohan", "Diya", "Arjun", "Sara", "Vivaan", "Tara"]];
  var SKIN = ["#f1c7a1", "#d9a477", "#b97a4f", "#8d5a36", "#e8b48c", "#a86b43"];
  var T = [], inn = null, innNo = 0, first = 0, match = null;
  function makeTeam(i, name, color, human) {
    return { name: name, color: color, human: human, short: name.replace(/[^A-Za-z ]/g, "").split(/\s+/).map(function (w) { return w[0] || ""; }).join("").slice(0, 2).toUpperCase() || "T" + (i + 1),
      players: NAMES[i].map(function (n, k) { return { name: n, no: k + 1, skin: SKIN[(k * 2 + i) % SKIN.length], runs: 0, balls: 0, out: false, how: "", overs: 0, wk: 0, given: 0 }; }) };
  }
  var KEEPER = 5;

  /* ---------- the state of play ---------- */
  var st = "setup", stT = 0, now = 0, banner = null, umpSig = null, crowdX = 0, particles = [], review = null, prompt = null, sbFlash = null;
  var ran = 0, line = 0.15, len = null, dtype = "fast", aim = 1, ball = null, shot = null, run = null, fielders = [], hold = null, throwB = null, clock = 0, bowlerAnim = 0, batSwing = -1, appealWin = null, decided = null;
  var stumpsDown = [0, 0], bails = [];

  function batT() { return T[inn.bat]; }
  function bowlT() { return T[1 - inn.bat]; }
  function oversTxt(b) { return Math.floor(b / 6) + "." + (b % 6); }

  /* ---------- the over and bowler quota ---------- */
  function maxFor(team, k) { var two = team.players.some(function (p, j) { return j !== k && p.overs >= 2; }); return two ? 1 : 2; }
  function feasible(ov, prev, left) {                    // can the remaining overs still be bowled within the rules?
    if (left === 0) return true;
    var two = ov.some(function (o) { return o >= 2; });
    for (var k = 0; k < 5; k++) { if (k === prev) continue; var mx = two && ov[k] < 2 ? 1 : 2; if (ov[k] >= mx) continue;
      var n = ov.slice(); n[k]++; if (feasible(n, k, left - 1)) return true; }
    return false;
  }
  function canBowl(k) {
    var team = bowlT(); if (k === KEEPER) return false; var p = team.players[k];
    if (p.overs >= maxFor(team, k) || k === inn.prevBowler) return false;
    var ov = team.players.slice(0, 5).map(function (q) { return q.overs; }); ov[k]++;
    return feasible(ov, k, 6 - Math.ceil((inn.balls + 1) / 6) - 0);
  }

  /* ---------- screens shown over the field ---------- */
  var ov = $("cm-over");
  function overlay(html) { ov.innerHTML = html; ov.hidden = !html; }
  function setupScreen() {
    st = "setup"; overlay(
      '<div class="cm-card"><h2>🏏 Cricket Match</h2><p>Two teams of 6. Six overs each. Lose 5 wickets and your innings is over!</p>' +
      [0, 1].map(function (i) {
        return '<fieldset class="cm-team"><legend>Team ' + (i + 1) + '</legend><label>Name <input id="cm-n' + i + '" maxlength="18" value="' + (i ? "Red Royals" : "Blue Strikers") + '"></label>' +
          '<div class="cm-sw" role="radiogroup" aria-label="Team ' + (i + 1) + ' jersey colour">' + COLORS.map(function (c, k) {
            return '<button type="button" class="cm-col" data-t="' + i + '" data-c="' + c[0] + '" style="background:' + c[0] + '" aria-label="' + c[1] + '" aria-pressed="' + (k === i) + '"></button>'; }).join("") + '</div>' +
          '<label class="cm-who">Played by <select id="cm-h' + i + '"><option value="1">a person</option><option value="0"' + (i ? " selected" : "") + '>the computer</option></select></label></fieldset>';
      }).join("") + '<p><button type="button" class="kids-btn" id="cm-go">To the coin toss ➜</button></p></div>');
    [].forEach.call(ov.querySelectorAll(".cm-col"), function (b) { b.addEventListener("click", function () {
      [].forEach.call(ov.querySelectorAll('.cm-col[data-t="' + b.dataset.t + '"]'), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); sfx("click"); }); });
    $("cm-go").addEventListener("click", function () {
      var col = [0, 1].map(function (i) { return ov.querySelector('.cm-col[data-t="' + i + '"][aria-pressed="true"]').dataset.c; });
      if (col[0] === col[1]) { col[1] = col[0] === COLORS[1][0] ? COLORS[0][0] : COLORS[1][0]; }
      T = [0, 1].map(function (i) { return makeTeam(i, ($("cm-n" + i).value || (i ? "Red Royals" : "Blue Strikers")).trim().slice(0, 18), col[i], $("cm-h" + i).value === "1"); });
      tossScreen();
    });
  }
  function tossScreen() {
    st = "toss"; var caller = T[0].human ? 0 : 1;
    overlay('<div class="cm-card"><h2>The coin toss</h2><div class="cm-coin" id="cm-coin"><b class="h">H</b><b class="t">T</b></div>' +
      '<p id="cm-tq">' + esc(T[caller].name) + ', call it!</p><p class="kg-row" id="cm-tb"><button type="button" class="kids-btn" data-call="H">Heads</button> <button type="button" class="kids-btn" data-call="T">Tails</button></p></div>');
    function flip(call) {
      $("cm-tb").innerHTML = ""; var res = Math.random() < 0.5 ? "H" : "T", coin = $("cm-coin"), t0 = performance.now(), spins = 6 + (res === "T" ? 0.5 : 0); sfx("coin");
      (function spin(t) { var k = Math.min(1, (t - t0) / (1600 / SPEED)), e = 1 - Math.pow(1 - k, 3); coin.style.transform = "rotateY(" + (e * spins * 360) + "deg) translateY(" + (-Math.sin(k * Math.PI) * 60) + "px)";
        if (k < 1) requestAnimationFrame(spin); else { sfx("coin"); var win = call === res ? caller : 1 - caller;
          $("cm-tq").textContent = (res === "H" ? "Heads" : "Tails") + "! " + T[win].name + " won the toss."; choose(win); } })(t0);
    }
    function choose(win) {
      if (!T[win].human) { var bat = Math.random() < 0.5; setTimeout(function () { $("cm-tq").textContent += " They choose to " + (bat ? "bat" : "bowl") + " first."; setTimeout(function () { startMatch(bat ? win : 1 - win); }, 1400 / SPEED); }, 500 / SPEED); return; }
      $("cm-tb").innerHTML = '<button type="button" class="kids-btn" id="cm-bat">🏏 Bat first</button> <button type="button" class="kids-btn alt" id="cm-bowl">🔴 Bowl first</button>';
      $("cm-bat").onclick = function () { startMatch(win); }; $("cm-bowl").onclick = function () { startMatch(1 - win); };
    }
    if (!T[caller].human) setTimeout(function () { flip(pick(["H", "T"])); }, 700 / SPEED);
    [].forEach.call(ov.querySelectorAll("[data-call]"), function (b) { b.addEventListener("click", function () { flip(b.dataset.call); }); });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function startMatch(batFirst) { first = batFirst; innNo = 0; match = { scores: [null, null] }; startInnings(batFirst); }
  function startInnings(b) {
    innNo++; inn = { bat: b, runs: 0, wk: 0, balls: 0, extras: 0, prevBowler: -1, bowler: -1, ob: 0, next: 2, end: [0, 1], drs: [3, 3], freeHit: false, target: innNo === 2 ? match.scores[1 - b] + 1 : null, log: [] };
    T[b].players.forEach(function (p) { p.runs = 0; p.balls = 0; p.out = false; p.how = ""; });
    T[1 - b].players.forEach(function (p) { p.overs = 0; p.wk = 0; p.given = 0; });
    placeFielders(); overlay(""); banner = { t: (innNo === 1 ? "1st" : "2nd") + " innings", sub: T[b].name + " bat" + (inn.target ? ": " + inn.target + " to win" : ""), at: now, dur: 2.2, col: T[b].color };
    say(T[b].name + " are batting." + (inn.target ? " They need " + inn.target + " runs to win." : ""));
    K.stars(0); setTimeout(chooseBowler, 2000 / SPEED);
  }
  function chooseBowler() {
    st = "bowler"; var team = bowlT();
    var ok = []; for (var k = 0; k < 5; k++) if (canBowl(k)) ok.push(k);
    if (!ok.length) { for (k = 0; k < 5; k++) if (team.players[k].overs < maxFor(team, k)) ok.push(k); }   // never get stuck
    if (!team.human) { var k2 = ok.slice().sort(function (a, b) { return team.players[a].overs - team.players[b].overs || Math.random() - 0.5; })[0]; setTimeout(function () { setBowler(k2); }, 500 / SPEED); overlay(""); say(team.name + " are choosing a bowler…"); return; }
    overlay('<div class="cm-card"><h2>Over ' + (Math.floor(inn.balls / 6) + 1) + ': who will bowl?</h2><p>' + esc(team.name) + ', pick your bowler. One bowler may bowl 2 overs, the others 1 each, and nobody bowls two overs in a row.</p><div class="cm-bl">' +
      team.players.map(function (p, k) {
        var why = k === KEEPER ? "Wicketkeeper" : ok.indexOf(k) < 0 ? (k === inn.prevBowler ? "Bowled the last over" : "No overs left") : (maxFor(team, k) - p.overs) + " over" + (maxFor(team, k) - p.overs > 1 ? "s" : "") + " left";
        return '<button type="button" class="cm-pl" data-k="' + k + '"' + (ok.indexOf(k) < 0 ? " disabled" : "") + '><span class="cm-dot" style="background:' + team.color + '">' + p.no + '</span> ' + esc(p.name) + '<small>' + why + " · " + p.overs + "-" + p.given + "-" + p.wk + '</small></button>';
      }).join("") + '</div></div>');
    [].forEach.call(ov.querySelectorAll(".cm-pl"), function (b) { b.addEventListener("click", function () { if (!b.disabled) setBowler(+b.dataset.k); }); });
  }
  function setBowler(k) { inn.bowler = k; inn.ob = 0; overlay(""); say(bowlT().players[k].name + " will bowl to " + batT().players[inn.end[0]].name + "."); readyBall(); }

  /* ---------- the field ---------- */
  // Where the four fielders stand (x > 0 is the off side of a right-handed batter). A fast bowler gets a slip for the edge and a fine leg;
  // a spinner brings the field in to save singles, with the keeper right up at the stumps.
  var FIELDS = {
    fast: [{ x: 2.6, z: -10, n: "Slip" }, { x: 13, z: 1.5, n: "Point" }, { x: -12, z: 9, n: "Midwicket" }, { x: -15, z: -13, n: "Fine leg" }],
    swing: [{ x: 2.4, z: -6.5, n: "Slip" }, { x: 11, z: 10, n: "Cover" }, { x: -12, z: 9, n: "Midwicket" }, { x: -6, z: 31, n: "Long-on" }],
    spin: [{ x: 10, z: 1.5, n: "Point" }, { x: 9, z: 9, n: "Cover" }, { x: -10, z: 8, n: "Midwicket" }, { x: -6, z: 31, n: "Long-on" }]
  };
  var KEEP = { fast: { x: 0.9, z: -11 }, swing: { x: 0.7, z: -6 }, spin: { x: 0.55, z: -0.9 } };   // standing back, half back, standing up
  var RUN = { fast: { z: 31, x: 1.1, t: 1.25 }, swing: { z: 28, x: 1.0, t: 1.1 }, spin: { z: 24.5, x: 0.8, t: 0.85 } };  // run-up start and time
  var SPOTS = FIELDS.fast;
  function placeFielders() {                          // the keeper and five others; their places are set when the bowler is known
    fielders = [{ id: KEEPER, home: { x: KEEP.fast.x, z: KEEP.fast.z }, x: KEEP.fast.x, z: KEEP.fast.z, keeper: true }];
    [0, 1, 2, 3, 4].forEach(function (j) { fielders.push({ id: j, home: null, x: 0, z: 0 }); });
  }
  function fieldNote() {
    say({ fast: "Fast bowling: the keeper stands well back, a slip waits for an edge, and fine leg guards the boundary behind.",
          swing: "Swing bowling: the keeper stands half way back, with a slip for the edge.",
          spin: "Spin bowling: the keeper comes right up to the stumps, ready to stump, and the fielders come in to save singles." }[dtype]);
  }
  function arrangeField() {
    var spot = 0; SPOTS = FIELDS[dtype] || FIELDS.fast; var kp = KEEP[dtype] || KEEP.fast, ru = RUN[dtype] || RUN.fast;
    fielders.forEach(function (f) {
      if (f.keeper) { f.home = { x: kp.x, z: kp.z }; f.n = "Keeper"; return; }                   // walks to the new place
      if (f.id === inn.bowler) { f.bowler = true; f.n = "Bowler"; f.home = { x: ru.x, z: ru.z }; return; }
      f.bowler = false; var s2 = SPOTS[spot++ % SPOTS.length]; f.n = s2.n; f.home = { x: s2.x, z: s2.z };
    });
    fielders.forEach(function (f) { if (!f.placed) { f.x = f.home.x; f.z = f.home.z; f.placed = true; } });   // at the start of an innings, everyone is already in place
  }

  /* ---------- each ball ---------- */
  function readyBall() {
    fielders.forEach(function (f) { f.rush = false; }); ran = 0; ball = null; shot = null; run = null; hold = null; throwB = null; appealWin = null; decided = null; batSwing = -1; stumpsDown = [0, 0]; bails = []; umpSig = null;
    len = null; st = "ready"; stT = now; clock = 10; bowlerAnim = 0;
    if (inn.freeHit) banner = { t: "FREE HIT!", sub: "You can't be out this ball, except run out", at: now, dur: 1.8, col: "#f0a81c" };
    var bt = bowlT();
    if (!bt.human) { dtype = bt.players[inn.bowler].style || (bt.players[inn.bowler].style = pick(["fast", "fast", "swing", "spin"])); line = clamp(rnd(-0.35, 0.75) + (Math.random() < 0.08 ? 0.9 : 0), -1.0, 1.6); cpuBowlAt = now + rnd(1.2, 2.4); }
    if (!batT().human) aim = pick([-1, 0, 1, 1, 2]);
    arrangeField(); drawButtons();
  }
  var cpuBowlAt = 0;
  function lengthFor(t) { return len != null ? len : t === "fast" ? 7 : t === "swing" ? 6 : 4.2; }
  function bowl() {
    if (st !== "ready") return; st = "runup"; stT = now; bowlerAnim = 0; sfx("click");
    var b = bowlT().players[inn.bowler];
    var noBall = !inn.freeHit && dtype === "fast" && Math.random() < 0.06;
    var zp = lengthFor(dtype), T0 = { fast: 0.95, swing: 1.1, spin: 1.4 }[dtype];
    var swing = dtype === "swing" ? (line > 0.2 ? -0.5 : 0.5) * rnd(0.6, 1) : 0, turn = dtype === "spin" ? rnd(-0.45, 0.45) : 0;
    var lx = line + rnd(-0.12, 0.12), ha = { fast: 0.62, swing: 0.52, spin: 0.45 }[dtype] + (5.5 - zp) * 0.05 + rnd(-0.08, 0.08);
    ball = { t0: 0, T: T0, zp: zp, line: lx, swing: swing, turn: turn, xp: lx - turn, ha: ha, noBall: noBall, released: false, fp: (19 - zp) / (19 - 0.6), wide: lx > 1.25 || lx < -0.8, bounced: false,
      x: 0.27, z: 19, h: 2.15, by: b.name };
    say(b.name + " runs in… " + { fast: "a fast ball", swing: "a swinging ball", spin: "a spinning ball" }[dtype] + "!");
  }
  function ballPos(b, u) {                               // u: 0 at the bowler's hand, 1 at the batsman (z = 0.6)
    var z = 19 + (0.6 - 19) * u, x, h;
    if (u <= b.fp) { var k = u / b.fp; x = 0.27 + (b.xp - 0.27) * k + b.swing * Math.sin(Math.PI * k) * 0.6; h = 2.1 * (1 - k) + 0.9 * Math.sin(Math.PI * k) * 0.5; if (b.swing && k > 0) x += b.swing * k * 0.15; }
    else { var k2 = (u - b.fp) / (1 - b.fp); x = b.xp + (b.line - b.xp) * k2; h = b.ha * Math.sin(Math.PI * 0.5 * k2) + (u > 1 ? (u - 1) * 0.6 : 0); }
    return { x: x, z: z, h: Math.max(0, h) };
  }
  function atStumps(b) { var s = (b.line - b.xp) / Math.max(0.2, (1 - b.fp) * 18.4); return { x: b.line + s * 0.6, h: b.ha + 0.06 }; }

  function hit() {
    if (st !== "delivery" || batSwing >= 0) { if (st === "ready" || st === "runup") batSwing = batSwing < 0 ? now : batSwing; return; }
    batSwing = now;
  }
  function judgeAtBat() {                                // the ball has reached the batsman
    var b = ball, ta = b.t0 + b.T, e = batSwing >= 0 ? batSwing - ta : null, q;
    if (e == null) q = "leave"; else { var a = Math.abs(e); q = a < 0.07 ? "perfect" : a < 0.16 ? "good" : a < 0.24 ? "edge" : "miss"; }
    var ideal = b.line > 0.5 ? [1, 2] : b.line < -0.2 ? [-1, -2] : [-1, 0, 1];
    if ((q === "perfect" || q === "good") && ideal.indexOf(aim) < 0 && Math.random() < 0.55) q = q === "perfect" ? "good" : "edge";
    if (b.wide && (q === "leave" || q === "miss")) return wide();
    var bt = batT(), p = bt.players[inn.end[0]]; p.balls += b.noBall ? 0 : 1; inn.hitter = inn.end[0];
    if (q === "perfect" || q === "good") return playShot(q);
    if (q === "edge") { var r0 = Math.random(); if (r0 < 0.3) return edgeBehind(true); if (r0 < 0.6) return topEdge(); return playShot("good"); }
    return missed(e);
  }
  function wide() {
    inn.runs++; inn.extras++; bowlT().players[inn.bowler].given++; umpire("wide"); banner = { t: "WIDE", sub: "1 extra run, bowl again", at: now, dur: 1.4, col: "#2a7fb0" };
    say("Wide ball! One extra run, and the ball is bowled again."); ballDone(false, 0);
  }
  function playShot(q) {
    sfx("bat"); var b = ball, ang = (aim * 40 + rnd(-12, 12)) * Math.PI / 180, lofted = q === "perfect" ? Math.random() < 0.55 : Math.random() < 0.22;
    var D = q === "perfect" ? (lofted ? rnd(30, 46) : rnd(28, 42)) : (lofted ? rnd(14, 30) : rnd(10, 30));
    shot = { x: 0, z: 0.8, h: 0.7, dx: Math.sin(ang), dz: Math.cos(ang), lofted: lofted, D: D, t0: now, T: lofted ? clamp(D / 16, 1.2, 2.6) : 0, k: 0.75, v0: 0, landed: !lofted, rolled: 0, edge: false };
    shot.v0 = (lofted ? D * 0.3 : D) * shot.k / (1 - Math.exp(-shot.k * 4)) * 1.0;
    st = "inplay"; stT = now; planFielding();
    say(q === "perfect" ? "What a shot!" : "Good shot!"); crowdX = 0.6;
  }
  function topEdge() {
    sfx("bat"); var ang = (aim * 40 + rnd(-60, 60)) * Math.PI / 180, D = rnd(8, 20);
    shot = { x: 0, z: 0.8, h: 0.8, dx: Math.sin(ang), dz: Math.cos(ang), lofted: true, D: D, t0: now, T: clamp(D / 9, 1.1, 2.2), k: 0.9, v0: 0, landed: false, edge: true };
    shot.v0 = D * 0.3 * shot.k / (1 - Math.exp(-shot.k * 4)); st = "inplay"; stT = now; planFielding(); say("It's a top edge! It goes up in the air…");
  }
  function edgeBehind(truth) {                           // a thin edge: the keeper takes it and the fielders appeal
    sfx("bat"); ball.toKeeper = true; ball.edgeTruth = truth;
    st = "keeper"; stT = now; decided = { kind: "caught behind", truth: truth, review: { type: "edge", edge: truth } };
    say("A thin edge? The keeper takes it! HOWZAT!"); setTimeout(function () { sfx("appeal"); askUmpire(); }, 700 / SPEED);
  }
  function missed(e) {
    var b = ball, s = atStumps(b), hitting = Math.abs(s.x) < 0.13 && s.h < 0.71, batX = 0.05;
    if (dtype === "spin" && e != null && e < -0.22 && !b.noBall) {        // came down the pitch too early and missed: a stumping chance
      var m = rnd(-0.35, 0.6); st = "keeper"; stT = now; ball.toKeeper = true;
      decided = { kind: "stumped", truth: m > 0, review: { type: "crease", margin: m, what: "stumping" } };
      say("Missed it, and out of the crease! The keeper whips off the bails…"); setTimeout(function () { sfx("stumps"); stumpsDown[0] = 1; flyBails(0); if (Math.abs(m) < 0.25) askUmpire(true); else finishDecision(m > 0, false); }, 600 / SPEED); return;
    }
    if (hitting && Math.random() < 0.55) { return bowled(); }
    if (Math.abs(b.line - batX) < 0.42) {                // hits the pad
      sfx("bounce"); st = "keeper"; stT = now; ball.toKeeper = true;
      var pitchedIn = b.xp >= -0.14, impactIn = Math.abs(b.line) <= 0.16, truth = pitchedIn && impactIn && hitting;
      decided = { kind: "LBW", truth: truth, review: { type: "lbw", xp: b.xp, zp: b.zp, xi: b.line, xw: s.x, hw: s.h, pitchedIn: pitchedIn, impactIn: impactIn, hitting: hitting } };
      say("It hits the pad!"); openAppeal(); return;
    }
    st = "keeper"; stT = now; ball.toKeeper = true;
    if (e != null && Math.abs(b.line - 0.4) < 0.32) { var truth2 = Math.random() < 0.2; decided = { kind: "caught behind", truth: truth2, review: { type: "edge", edge: truth2 } }; say("Past the bat! Was there a tiny edge?"); openAppeal(); return; }
    say(e == null ? "Left alone. The keeper takes it." : "Swing and a miss! The keeper takes it."); setTimeout(function () { ballDone(true, 0); }, 900 / SPEED);
  }
  function bowled() {
    if (ball.noBall || inn.freeHit) { sfx("stumps"); stumpsDown[0] = 1; flyBails(0); say(ball.noBall ? "It hits the stumps, but it was a no ball: not out!" : "It hits the stumps, but it's a free hit: not out!"); st = "keeper"; setTimeout(function () { ballDone(true, 0); }, 1200 / SPEED); return; }
    sfx("stumps"); stumpsDown[0] = 1; flyBails(0); st = "keeper"; stT = now; say("BOWLED! The stumps go flying!"); setTimeout(function () { outNow("bowled", inn.end[0]); }, 500 / SPEED);
  }
  function flyBails(end) { var p = { x: 0, z: END[end] }; for (var i = 0; i < 2; i++) bails.push({ x: p.x + (i ? 0.06 : -0.06), z: p.z, h: 0.72, vx: rnd(-2, 2), vz: rnd(-3, 1), vh: rnd(3, 5) }); }

  /* ---------- appeals, the umpire and DRS ---------- */
  function openAppeal() {
    appealWin = { until: now + 2.5 }; st = "appeal"; drawButtons();
    if (!bowlT().human) { var p = decided.truth ? 0.85 : 0.35; if (Math.random() < p) setTimeout(function () { appeal(); }, rnd(400, 1100) / SPEED); }
    say((bowlT().human ? "Bowler: press HOWZAT! if you think it's out." : "Will the fielders appeal?"));
  }
  function appeal() { if (st !== "appeal") return; appealWin = null; sfx("appeal"); say("HOWZAT!"); banner = { t: "HOWZAT?", sub: "", at: now, dur: 1, col: "#f0a81c" }; setTimeout(function () { askUmpire(); }, 900 / SPEED); }
  function askUmpire() {
    st = "umpire"; var d = decided, err = d.kind === "LBW" ? 0.25 : d.kind === "caught behind" ? 0.2 : 0.3;
    if (inn.freeHit || ball.noBall) { if (d.kind !== "run out") { finishDecision(false, false, "free"); return; } }
    var given = Math.random() < err ? !d.truth : d.truth; d.given = given;
    if (given) { umpire("out"); sfx(d.kind === "LBW" ? "groan" : "groan"); banner = { t: "OUT!", sub: d.kind, at: now, dur: 1.5, col: "#d0213a" }; }
    else { umpire("none"); banner = { t: "NOT OUT", sub: d.kind, at: now, dur: 1.4, col: "#1e9a4b" }; }
    var who = given ? inn.bat : 1 - inn.bat;
    say((given ? "The umpire says OUT!" : "The umpire says NOT OUT.") + (inn.drs[who] > 0 ? " " + T[who].name + " can take DRS." : ""));
    if (inn.drs[who] > 0) offerDRS(who); else setTimeout(function () { finishDecision(given, false); }, 1400 / SPEED);
  }
  function offerDRS(who) {
    st = "drs"; prompt = { who: who, until: now + 4 }; drawButtons();
    if (!T[who].human) { var want = decided.given !== decided.truth ? 0.75 : 0.2; if (Math.random() < want) setTimeout(function () { takeDRS(who); }, rnd(700, 1800) / SPEED); }
  }
  function takeDRS(who) {
    if (st !== "drs" || !prompt || prompt.who !== who) return; prompt = null; st = "review"; stT = now; umpire("tv"); sfx("drum");
    review = { at: now, d: decided, who: who }; say(T[who].name + " take a review! The third umpire is checking…"); drawButtons();
  }
  function endReview() {
    var d = decided, overturned = d.given !== d.truth; sbFlash = { t: d.truth ? "OUT" : "NOT OUT", at: now, col: d.truth ? "#d0213a" : "#1e9a4b" };
    sfx("horn"); if (d.truth) sfx("groan"); else sfx("cheer");
    for (var i = 0; i < 60; i++) particles.push({ x: rnd(120, 600), y: rnd(20, 90), vx: rnd(-80, 80), vy: rnd(-120, 40), c: pick(["#ffd23f", "#ff6b6b", "#4ecdc4", "#fff", "#a66cff"]), life: rnd(1.5, 2.5) });
    if (!overturned) inn.drs[review.who]--;
    say("Third umpire: " + (d.truth ? "OUT!" : "NOT OUT!") + (overturned ? " The decision is changed, and the review is kept." : " The umpire was right, so the review is lost."));
    review = null; setTimeout(function () { finishDecision(d.truth, true); }, 2000 / SPEED);
  }
  function finishDecision(out, reviewed, why) {
    prompt = null; var d = decided; drawButtons();
    if (why === "free") { say(ball.noBall ? "It was a no ball, so not out." : "Free hit: not out."); }
    if (out && d) { var who = d.kind === "run out" ? d.batsman : inn.end[0]; outNow(d.kind, who, d.runs || 0); }
    else ballDone(true, d && d.runs || 0);
  }
  function umpire(sig) { umpSig = { s: sig, at: now }; }

  /* ---------- fielding and running ---------- */
  function shotPos(t) {                                  // where the hit ball is t seconds after the shot
    var s = shot;
    if (s.lofted && !s.landed) { var u = Math.min(1, t / s.T), d = s.D * u; return { x: s.x + s.dx * d, z: s.z + s.dz * d, h: 0.7 + Math.sin(Math.PI * u) * (s.D * 0.35 + 3) * (s.edge ? 1.3 : 1), air: u < 1 }; }
    var t2 = s.lofted ? t - s.T : t, base = s.lofted ? s.D : 0, roll = s.v0 / s.k * (1 - Math.exp(-s.k * Math.max(0, t2)));
    return { x: s.x + s.dx * (base + roll), z: s.z + s.dz * (base + roll), h: 0, air: false };
  }
  function distToRope(p) { return BR - Math.hypot(p.x - BC.x, p.z - BC.z); }
  function planFielding() {
    // who gets to the ball first, and when? Fielders run at 6 m/s (8.5 m/s when the fielding side presses THROW to rush)
    var best = null;
    fielders.forEach(function (f) {
      for (var t = 0.25; t < 7; t += 0.05) { var p = shotPos(t), reach = (t - 0.3) * (f.rush ? 8.5 : 6) + (p.air ? 1.2 : 0.8);
        if (distToRope(p) < 0) break;
        if (p.air && p.h > 3.2) continue;
        if (dist(f, p) <= reach) { if (!best || t < best.t) best = { f: f, t: t, p: p, catchIt: p.air }; break; } }
    });
    shot.plan = best;
  }
  function rush() { if (st === "inplay" && shot && !hold) { fielders.forEach(function (f) { f.rush = true; }); var old = shot.plan; planFielding(); if (!old || (shot.plan && shot.plan.t < old.t)) say("The fielders rush to the ball!"); } }
  function startRun() {
    if (["inplay", "throw"].indexOf(st) < 0 || inn.noMoreRuns) return;
    if (!run) { if (ran >= 3) return; run = { p: 0, more: 0, back: false }; say(ran ? "Another one! Run!" : "YES! Run!"); sfx("click"); return; }
    if (!run.back && ran + run.more < 2) { run.more++; say("Come back for " + (ran + run.more + 1) + "!"); }
  }
  function stopRun() {
    if (!run) { say("NO! Wait!"); wait = now; return; }
    run.more = 0; if (run.p < 0.5 && !run.back) { run.back = true; say("NO! Go back!"); } wait = now;
  }
  var wait = -9;
  function runTime() { return 2.0; }
  function batsmanZ(endStart) {                          // where the batsman who started this ball at end endStart is now
    var z0 = CREASE[endStart] - (endStart === 0 ? 0.4 : -0.4), z1 = CREASE[1 - endStart] + (endStart === 0 ? 0.4 : -0.4);
    if (!run) return endStart === 0 ? 0.9 : 19.3;
    return z0 + (z1 - z0) * run.p;
  }
  function throwTo(endIx) {
    if (!hold) return; sfx("throw"); var f = hold.f;
    var target = { x: 0, z: endIx === 0 ? -0.4 : 20.4 }, d = dist(f, target);
    throwB = { from: { x: f.x, z: f.z }, to: target, end: endIx, t0: now, T: Math.max(0.35, d / 24) }; hold = null; st = "throw";
    say("The throw comes in to the " + (endIx === 0 ? "keeper" : "bowler") + "!");
  }
  function smartEnd() {                                  // throw at the end a running batsman is furthest from
    if (!run) return 0; var rem = (run.back ? run.p : 1 - run.p) * runTime();
    var f = hold.f, t0 = dist(f, { x: 0, z: -0.4 }) / 24, t1 = dist(f, { x: 0, z: 20.4 }) / 24;
    return t1 < t0 ? 1 : 0;                                // both batters are the same distance from home: throw to the nearer end
  }
  function throwBtn() { if (hold) throwTo(smartEnd()); else rush(); }

  function checkRunOut(endIx) {                          // the ball has reached the stumps at end endIx
    if (!run) return false;
    // which batsman is heading for endIx? The batsman who started this ball at end 0 heads to end 1 (unless going back)
    var fromEnd = run.back ? endIx : 1 - endIx, rem = (run.back ? run.p : 1 - run.p) * runTime(), m = rem - 0.05;
    if (m < -0.25) return false;
    var pid = inn.end[fromEnd], runsSoFar = ran;
    stumpsDown[endIx] = 1; flyBails(endIx); sfx("stumps");
    if (m > 0.32) { run = null; inn.noMoreRuns = true; decided = { kind: "run out", truth: true, batsman: pid, runs: runsSoFar }; say("RUN OUT! " + batT().players[pid].name + " is short of the crease!"); setTimeout(function () { finishDecision(true, false); }, 900 / SPEED); return true; }
    run.more = 0; run.freeze = true;
    decided = { kind: "run out", truth: m > 0, batsman: pid, runs: runsSoFar, review: { type: "crease", margin: m * 4.2, what: "run out" } };
    say("Very close! Run out?"); setTimeout(function () { askUmpire(); }, 600 / SPEED);
    return true;
  }

  /* ---------- the end of a ball ---------- */
  function ballDone(legal, runs) {
    if (st === "done") return; st = "done"; stT = now; inn.noMoreRuns = false;
    var b = ball || {}, bt = batT(), bwl = bowlT().players[inn.bowler];
    if (b.noBall && legal !== null) { inn.runs++; inn.extras++; bwl.given++; umpire("noball"); banner = { t: "NO BALL", sub: "1 extra run and a FREE HIT next ball", at: now, dur: 1.6, col: "#f26b1d" }; legal = false; }
    if (runs) { inn.runs += runs; bt.players[inn.hitter != null ? inn.hitter : inn.end[0]].runs += runs; bwl.given += runs; }
    var wasFree = inn.freeHit; inn.freeHit = !!b.noBall;
    if (legal) { inn.balls++; inn.ob++; if (wasFree && !b.noBall) inn.freeHit = false; }
    stars(); setTimeout(nextBall, 1500 / SPEED);
  }
  function swapEnds() { var e = inn.end; inn.end = [e[1], e[0]]; }
  function outNow(how, pid, runs) {
    var bt = batT(), p = bt.players[pid], bwl = bowlT().players[inn.bowler];
    if (runs) { inn.runs += runs; bt.players[inn.hitter != null ? inn.hitter : inn.end[0]].runs += runs; bwl.given += runs; }
    p.out = true; p.how = how; inn.wk++; if (how !== "run out") bwl.wk++;
    umpire("out"); banner = { t: "OUT!", sub: p.name + ": " + how, at: now, dur: 1.8, col: "#d0213a" }; crowdX = 1; sfx("cheer");
    say(p.name + " is out, " + how + "!" + (inn.wk >= 5 ? "" : " Next batter: " + bt.players[Math.min(5, inn.next)].name + "."));
    // the new batter comes in where the out batter was
    var slot = inn.end[0] === pid ? 0 : 1;
    if (inn.wk < 5) { inn.end[slot] = inn.next; inn.next++; }
    st = "done"; stT = now; inn.noMoreRuns = false; var wasFree = inn.freeHit; inn.freeHit = false;
    inn.balls++; inn.ob++; stars(); ball = ball || {};
    setTimeout(nextBall, 1900 / SPEED);
  }
  function stars() {
    var r = inn.runs; K.stars(r >= 45 ? 3 : r >= 30 ? 2 : r >= 15 ? 1 : 0);
  }
  function nextBall() {
    if (inn.wk >= 5) return endInnings("ALL OUT!");
    if (inn.target && inn.runs >= inn.target) return endInnings("TARGET REACHED!");
    if (inn.balls >= 36) return endInnings("INNINGS OVER");
    if (inn.ob >= 6) { bowlT().players[inn.bowler].overs++; inn.prevBowler = inn.bowler; inn.ob = 0; swapEnds(); say("End of the over. " + T[inn.bat].name + " " + inn.runs + "/" + inn.wk + "."); return chooseBowler(); }
    readyBall();
  }
  function endInnings(why) {
    if (inn.ob >= 6 || (inn.ob > 0 && inn.balls % 6 === 0)) bowlT().players[inn.bowler].overs++;
    st = "break"; match.scores[inn.bat] = inn.runs; var bestB = K.best("cricket-match", inn.runs);
    banner = { t: why, sub: T[inn.bat].name + " " + inn.runs + "/" + inn.wk + " in " + oversTxt(inn.balls) + " overs", at: now, dur: 2.6, col: "#8a6814" };
    say("Innings over: " + inn.runs + " runs for " + inn.wk + " wickets in " + oversTxt(inn.balls) + " overs. Best ever: " + bestB + ".");
    if (innNo === 1) { setTimeout(function () { overlay('<div class="cm-card"><h2>Innings break</h2><p>' + esc(T[inn.bat].name) + " scored <b>" + inn.runs + "/" + inn.wk + "</b> in " + oversTxt(inn.balls) + " overs.</p><p>" + esc(T[1 - inn.bat].name) + " need <b>" + (inn.runs + 1) + "</b> runs to win.</p>" + card(inn.bat) + '<p><button type="button" class="kids-btn" id="cm-2nd">Start the 2nd innings ➜</button></p></div>'); $("cm-2nd").onclick = function () { startInnings(1 - inn.bat); }; if (!T[0].human && !T[1].human) setTimeout(function () { var b2 = $("cm-2nd"); if (b2) b2.click(); }, 1500 / SPEED); }, 2600 / SPEED); return; }
    setTimeout(result, 2600 / SPEED);
  }
  function card(ti) {
    return '<table class="cm-sc"><tr><th>Batter</th><th>Runs</th><th>Balls</th></tr>' + T[ti].players.filter(function (p) { return p.balls || p.out || p.runs; }).map(function (p) {
      return "<tr><td>" + esc(p.name) + (p.out ? " <small>(" + p.how + ")</small>" : " <small>(not out)</small>") + "</td><td>" + p.runs + "</td><td>" + p.balls + "</td></tr>"; }).join("") + "</table>";
  }
  function result() {
    st = "result"; var a = match.scores[first], b = match.scores[1 - first], win = a === b ? -1 : a > b ? first : 1 - first;
    var how = win < 0 ? "It's a tie!" : win === first ? T[win].name + " win by " + (a - b) + " run" + (a - b === 1 ? "" : "s") + "!" : T[win].name + " win by " + (5 - inn.wk) + " wicket" + (5 - inn.wk === 1 ? "" : "s") + "!";
    if (win >= 0) { K.cheer(); K.stars(3); sfx("horn"); }
    overlay('<div class="cm-card cm-win"><div class="cm-trophy" aria-hidden="true">🏆</div><h2>' + esc(how) + '</h2><p>' + esc(T[first].name) + " " + a + " · " + esc(T[1 - first].name) + " " + b + "</p>" + card(first) + card(1 - first) +
      '<p class="kg-row"><button type="button" class="kids-btn" id="cm-again">Play again</button> <button type="button" class="kids-btn alt" id="cm-new">New teams</button></p></div>');
    say(how); $("cm-again").onclick = function () { T.forEach(function (t) { t.players.forEach(function (p) { p.runs = 0; p.balls = 0; p.out = false; }); }); tossScreen(); }; $("cm-new").onclick = setupScreen;
  }

  /* ---------- the main loop ---------- */
  var last = 0;
  function frame(ts) {
    if (!D3 && use3D && window.Cricket3D && !frame.tried) { frame.tried = true; D3 = window.Cricket3D.init(cv); if (!D3) use3D = false; qSig = ""; }
    var total = Math.min(0.05, (ts - (last || ts)) / 1000) * SPEED, n = Math.max(1, Math.ceil(total / 0.016)); last = ts;
    requestAnimationFrame(frame);
    for (var i = 0; i < n; i++) { now += total / n; update(total / n); }
    draw(); quick();
  }
  var qSig = "";
  function quick() {                                     // big buttons on the field for whatever can be done right now
    var L = [];
    if (inn && st !== "setup") {
      var bw = bowlT().human, bt = batT().human;
      if (st === "ready" && bw) L.push(["bowl", "▶ Bowl", "green"]);
      if (["ready", "runup", "delivery"].indexOf(st) >= 0 && bt) L.push(["hit", "🏏 Hit!", "red"]);
      if (["inplay", "throw"].indexOf(st) >= 0 && bt && !inn.noMoreRuns) { L.push(["yes", "YES! Run", "green"]); L.push(["no", "NO! Wait", ""]); }
      if (st === "inplay" && bw) L.push(["throw", hold ? "🎯 Throw!" : "🏃 Rush!", ""]);
      if (st === "appeal" && bw) L.push(["appeal", "🙌 Howzat!", "red"]);
      if (prompt && T[prompt.who].human) L.push([prompt.who === inn.bat ? "drsBat" : "drsBowl", "📺 DRS", "teal"]);
      L.push(["map", showMap ? "🗺️ Map: on" : "🗺️ Map: off", "cam"]);
      if (window.Cricket3D && D3 !== false) L.push(["view", use3D && D3 ? "🎮 3D: on" : "🎮 3D: off", "cam"]);
    }
    var sig = L.map(function (x) { return x[0] + x[1]; }).join("|"); if (sig === qSig) return; qSig = sig;
    var q = $("cm-quick"); q.innerHTML = "";
    L.forEach(function (x) { var b = document.createElement("button"); b.type = "button"; b.className = "cm-b big " + x[2]; b.textContent = x[1];
      b.addEventListener("pointerdown", function (e) { e.preventDefault(); act(x[0]); });
      b.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(x[0]); } }); q.appendChild(b); });
  }
  function update(dt) {
    crowdX = Math.max(0, crowdX - dt * 0.35);
    particles = particles.filter(function (p) { p.life -= dt; p.vy += 160 * dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.life > 0; });
    bails.forEach(function (b) { b.vh -= 9.8 * dt; b.x += b.vx * dt; b.z += b.vz * dt; b.h = Math.max(0, b.h + b.vh * dt); if (b.h === 0) { b.vx *= 0.6; b.vz *= 0.6; b.vh = Math.abs(b.vh) * 0.3; } });
    if (!inn) return;
    if (st === "ready") {
      clock = Math.max(0, 10 - (now - stT));
      if (!bowlT().human && now >= cpuBowlAt) bowl();
      else if (clock <= 0) { say("Time's up! The ball is bowled."); bowl(); }
    }
    if (st === "runup") { bowlerAnim = (now - stT) / (RUN[dtype] || RUN.fast).t; if (bowlerAnim >= 1) { st = "delivery"; stT = now; ball.t0 = now; ball.released = true; } }
    if (st === "delivery") {
      var u = (now - ball.t0) / ball.T; var p = ballPos(ball, Math.min(u, 1)); ball.x = p.x; ball.z = p.z; ball.h = p.h;
      if (!ball.bounced && u >= ball.fp) { ball.bounced = true; sfx("bounce"); }
      if (!batT().human && batSwing < 0) { if (ball.cpuE == null) ball.cpuE = rnd(-0.16, 0.16) * (Math.random() < 0.15 ? 2 : 1); if (now >= ball.t0 + ball.T + ball.cpuE && !(ball.wide && Math.random() < 0.02)) batSwing = now; }
      if (u >= 1) judgeAtBat();
    }
    if (st === "keeper" || st === "appeal" || st === "umpire" || st === "drs" || st === "review") {
      var kf = fielders.filter(function (f) { return f.keeper; })[0] || { x: 0.9, z: -2.2 };
      if (ball && ball.toKeeper && ball.z > kf.z + 0.4) { ball.z -= dt * 16; ball.h = Math.max(0.5, ball.h - dt * (ball.h > 0.8 ? 0.5 : 0)); ball.x += (kf.x - 0.15 - ball.x) * dt * 3; }
    }
    if (st === "appeal" && appealWin && now > appealWin.until) { appealWin = null; say("No appeal. Play on."); ballDone(true, 0); }
    if (st === "drs" && prompt && now > prompt.until) { var gv = decided.given; prompt = null; say("No review."); finishDecision(gv, false); }
    if (st === "review" && review && now - review.at > 5.2) endReview();

    // fielders and the hit ball
    if (shot && (st === "inplay" || st === "throw")) {
      var t = now - shot.t0, bp = shotPos(t);
      if (!hold && !throwB && st === "inplay") {
        ball = ball || {}; ball.x = bp.x; ball.z = bp.z; ball.h = bp.h;
        var pl = shot.plan;
        if (shot.lofted && !shot.landed && !bp.air) { shot.landed = true; sfx("bounce"); }
        if (distToRope(bp) <= 0) {
          var six = shot.lofted && !shot.landedBefore && bp.air;
          if (six || (shot.lofted && t < shot.T)) boundary(6); else boundary(4);
        } else if (pl && t >= pl.t) {
          if (pl.catchIt && Math.random() < 0.6) { caught(pl.f); }
          else if (pl.catchIt) { shot.landed = true; shot.landedBefore = true; shot.lofted = false; shot.x = bp.x; shot.z = bp.z; shot.dx = rnd(-1, 1); shot.dz = rnd(-1, 1); var dn = Math.hypot(shot.dx, shot.dz) || 1; shot.dx /= dn; shot.dz /= dn; shot.v0 = 2.5; shot.t0 = now; shot.plan = { f: pl.f, t: 0.9, p: shotPos(0.9), catchIt: false }; say("DROPPED! " + bowlT().players[pl.f.id].name + " can't hold it!"); crowdX = 0.8; }
          else { hold = { f: pl.f, at: now }; pl.f.x = bp.x; pl.f.z = bp.z; say(bowlT().players[pl.f.id].name + " stops it!" + (bowlT().human ? " Fielder: press THROW!" : "")); }
        } else if (!pl && t > 1.5) { var nf = fielders.slice().sort(function (a, b) { return dist(a, bp) - dist(b, bp); })[0]; shot.plan = { f: nf, t: t + dist(nf, bp) / 6, p: { x: bp.x, z: bp.z }, catchIt: false }; }
      }
      if (shot.lofted && !shot.landed && t >= shot.T) shot.landedBefore = true;
      fielders.forEach(function (f) {
        if (hold && hold.f === f) return;
        if ((f.keeper || f.bowler) && !(shot.plan && shot.plan.f === f && !hold && !throwB)) { var h = f.keeper ? { x: 0, z: -0.8 } : { x: 0.3, z: 20.6 }; moveTo(f, h, 6, dt); return; }
        var target = shot.plan && shot.plan.f === f && !hold && !throwB ? shot.plan.p : f.home; moveTo(f, target, f.rush ? 8.5 : 6, dt);
      });
      if (hold && !throwB) {
        if (!bowlT().human && now - hold.at > rnd(0.35, 0.8)) throwTo(smartEnd());
        else if (now - hold.at > 2.6) throwTo(smartEnd());
      }
      if (throwB) {
        var k = (now - throwB.t0) / throwB.T; ball.x = throwB.from.x + (throwB.to.x - throwB.from.x) * k; ball.z = throwB.from.z + (throwB.to.z - throwB.from.z) * k; ball.h = 1 + Math.sin(Math.PI * Math.min(1, k)) * 2.5;
        if (k >= 1 && !throwB.arrived) { throwB.arrived = true; if (!checkRunOut(throwB.end)) { if (run) { inn.noMoreRuns = true; run.more = 0; } else finishRuns(ran); } }
      }
    }
    // running between the wickets
    if (run && !run.freeze && ["inplay", "throw"].indexOf(st) >= 0) {
      run.p += (run.back ? -dt : dt) / runTime();
      if (run.back && run.p <= 0) { run = null; if ((throwB && throwB.arrived) || inn.noMoreRuns) finishRuns(ran); }
      else if (!run.back && run.p >= 1) {
        ran++; swapEnds(); run.p = 0;
        if (run.more > 0 && !inn.noMoreRuns) run.more--;
        else { run = null; if ((throwB && throwB.arrived) || inn.noMoreRuns) finishRuns(ran); }
      }
    }
    // the computer decides when to run
    if (!batT().human && shot && st === "inplay" && !run && !inn.noMoreRuns && ran === 0) {
      var pl2 = shot.plan, tl = pl2 ? pl2.t - (now - shot.t0) : 9;
      if (pl2 && !pl2.catchIt && (tl > 1.0 || dist(pl2.p, { x: 0, z: 10 }) > 18) && now - shot.t0 > 0.3) startRun();
    }
    if (!batT().human && run && !run.back && run.more === 0 && !inn.noMoreRuns && run.p > 0.6 && shot && shot.plan && !hold && !throwB) {
      var far = dist(shot.plan.p, { x: 0, z: 10 }); if (far > 24 && ran < 1) startRun();
    }
    // fielders walk back between balls
    if (["ready", "done", "bowler"].indexOf(st) >= 0) fielders.forEach(function (f) { if (f.home) moveTo(f, f.home, f.bowler ? 7 : 4, dt); });
    if (["runup", "delivery"].indexOf(st) >= 0) fielders.forEach(function (f) { if (f.home && !f.bowler) moveTo(f, f.home, 4, dt); });
    var bf = fielders.filter(function (f) { return f.bowler; })[0], ru = RUN[dtype] || RUN.fast;
    if (bf && st === "runup") { var e2 = Math.min(1, bowlerAnim); bf.z = ru.z + (19.4 - ru.z) * e2; bf.x = ru.x + (0.5 - ru.x) * e2; bf.mv = 1; }
    if (bf && st === "delivery") { var k3 = Math.min(1, (now - ball.t0) / 0.8); bf.z = 19.4 - k3 * 2.2; bf.x = 0.5 + k3 * 0.9; bf.mv = k3 < 1 ? 1 : 0; }   // the follow-through, off the pitch
  }
  function finishRuns(n) { if (st === "done") return; say(n ? n + (n === 1 ? " run." : " runs.") : "No run."); ballDone(true, n); }
  function moveTo(f, p, v, dt) { var dx = p.x - f.x, dz = p.z - f.z, d = Math.hypot(dx, dz); if (d < 0.05) { f.mv = 0; return; } var s = Math.min(d, v * dt); f.x += dx / d * s; f.z += dz / d * s; f.mv = 1; f.face = dx; }
  function boundary(n) {
    if (st === "done") return; run = null; umpire(n === 6 ? "six" : "four"); crowdX = 1; sfx("cheer");
    banner = { t: n === 6 ? "SIX!" : "FOUR!", sub: "", at: now, dur: 1.6, col: n === 6 ? "#7a3fc4" : "#1f5fd1" };
    for (var i = 0; i < 50; i++) particles.push({ x: rnd(100, 620), y: rnd(150, 300), vx: rnd(-60, 60), vy: rnd(-200, -40), c: pick(["#ffd23f", "#ff6b6b", "#4ecdc4", "#fff", T[inn.bat].color]), life: rnd(1.2, 2.2) });
    say(n === 6 ? "SIX! Right over the rope!" : "FOUR! It races to the boundary!"); ballDone(true, n);
  }
  function caught(f) {
    if (st === "done") return; var b = ball || {};
    if (b.noBall || inn.freeHit) { say(bowlT().players[f.id].name + " catches it, but it's " + (b.noBall ? "a no ball" : "a free hit") + ": not out!"); hold = { f: f, at: now }; return; }
    run = null; say("CAUGHT by " + bowlT().players[f.id].name + "!"); outNow("caught", inn.hitter, 0);
  }

  /* ---------- drawing ---------- */
  var fans = [];
  (function () { for (var row = 0; row < 11; row++) { var y = 150 + row * 22; for (var x = 8; x < W; x += 13 + Math.random() * 6) fans.push({ x: x + rnd(-3, 3), y: y + rnd(-3, 3), c: pick(["#e74c3c", "#3498db", "#f1c40f", "#2ecc71", "#9b59b6", "#e67e22", "#ecf0f1", "#1abc9c", "#fd79a8"]), s: pick(SKIN), ph: Math.random() * 6, r: 4.5 + row * 0.25 }); } })();
  function draw() {
    if (D3 && use3D) { draw3D(); return; }
    moveCam();
    g.clearRect(0, 0, W, H);
    if (ready.stadium) {
      g.drawImage(IMG.stadium, 0, ROPE_TOP + 14 - 405, W, 405);
      var ex2 = crowdX;                                   // after a four or a six, flags wave in the crowd
      if (ex2 > 0.3) for (var fi = 0; fi < 18; fi++) { var fx = (fi * 97 + 23) % W, fy = 190 + (fi * 53) % 190, wv = Math.sin(now * 9 + fi) * 4;
        g.strokeStyle = "#555"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx, fy - 18 - wv); g.stroke();
        g.fillStyle = ["#e74c3c", "#f1c40f", "#3498db", "#2ecc71", "#e67e22", "#9b59b6"][fi % 6]; g.beginPath(); g.moveTo(fx, fy - 18 - wv); g.lineTo(fx + 14, fy - 14 - wv * 0.5); g.lineTo(fx, fy - 9 - wv); g.closePath(); g.fill(); }
    } else {
    var sky = g.createLinearGradient(0, 0, 0, 260); sky.addColorStop(0, "#7cc7f2"); sky.addColorStop(1, "#cfeefe"); g.fillStyle = sky; g.fillRect(0, 0, W, 260);
      // clouds
      g.fillStyle = "rgba(255,255,255,.85)"; [[120, 120], [520, 100], [330, 135]].forEach(function (c, i) { var x = (c[0] + now * (6 + i * 2)) % (W + 160) - 80; g.beginPath(); g.arc(x, c[1], 18, 0, 7); g.arc(x + 20, c[1] - 8, 22, 0, 7); g.arc(x + 44, c[1], 16, 0, 7); g.fill(); });
      // floodlight towers
      [34, 686].forEach(function (x) { g.fillStyle = "#7f8c8d"; g.fillRect(x - 3, 66, 6, 70); g.fillStyle = "#3d4a52"; rr(x - 34, 40, 68, 30, 5); g.fill();
        for (var a = 0; a < 3; a++) for (var b = 0; b < 2; b++) { g.fillStyle = "#fffbe6"; g.beginPath(); g.arc(x - 22 + a * 22, 49 + b * 12, 4.5, 0, 7); g.fill(); }
        g.fillStyle = "rgba(255,250,215,.18)"; g.beginPath(); g.arc(x, 55, 34, 0, 7); g.fill(); });
      // stands
      g.fillStyle = "#5d6d7e"; g.fillRect(0, 140, W, 270); g.fillStyle = "#34495e"; g.fillRect(250, 210, 220, 90); g.fillStyle = "#2c3e50"; g.fillRect(280, 230, 160, 60);
      for (var r = 0; r < 12; r++) { g.fillStyle = r % 2 ? "#85929e" : "#aab7b8"; g.fillRect(0, 146 + r * 22, W, 4); }
      var ex = 0.3 + crowdX;
      fans.forEach(function (f) { if (f.x > 255 && f.x < 465 && f.y > 205 && f.y < 300) return; var j = Math.abs(Math.sin(now * (4 + ex * 5) + f.ph)) * 4 * ex;
        g.fillStyle = f.c; g.fillRect(f.x - f.r * 0.8, f.y - j, f.r * 1.6, f.r * 1.4); g.fillStyle = f.s; g.beginPath(); g.arc(f.x, f.y - j - f.r * 0.5, f.r * 0.62, 0, 7); g.fill();
        if (ex > 0.9 && f.ph > 3) { g.strokeStyle = f.s; g.lineWidth = 1.5; g.beginPath(); g.moveTo(f.x - 3, f.y - j); g.lineTo(f.x - 5, f.y - j - 9); g.moveTo(f.x + 3, f.y - j); g.lineTo(f.x + 5, f.y - j - 9); g.stroke(); } });
      // roof edge and bunting
      g.fillStyle = "#2d3436"; g.fillRect(0, 128, W, 14);
      for (var i = 0; i < 24; i++) { var bx = i * 31 + 4, wob = Math.sin(now * 3 + i) * 2; g.fillStyle = ["#e74c3c", "#f1c40f", "#3498db", "#2ecc71", "#e67e22", "#9b59b6"][i % 6];
        g.beginPath(); g.moveTo(bx, 142); g.lineTo(bx + 26, 142); g.lineTo(bx + 13 + wob, 160); g.closePath(); g.fill(); }
      g.strokeStyle = "#555"; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 142); g.lineTo(W, 142); g.stroke();
      [96, 624].forEach(function (x, i) { g.strokeStyle = "#ddd"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 128); g.lineTo(x, 100); g.stroke(); g.fillStyle = i ? T[1] && T[1].color || "#d0213a" : T[0] && T[0].color || "#1f5fd1";
        g.beginPath(); g.moveTo(x, 100); g.quadraticCurveTo(x + 14, 104 + Math.sin(now * 4 + i) * 3, x + 26, 100 + Math.sin(now * 4 + i) * 2); g.lineTo(x + 26, 114); g.quadraticCurveTo(x + 14, 118, x, 114); g.fill(); });
    }
    // advertising-free boards along the bottom of the stands
    for (var q = 0; q < 12; q++) { g.fillStyle = q % 2 ? "#c0392b" : "#2471a3"; g.fillRect(q * 60, ROPE_TOP, 60, 14); }
    g.fillStyle = "#3f9a45"; g.fillRect(0, ROPE_TOP + 12, W, H - ROPE_TOP);   // the outfield beyond the rope
    drawField(); drawObjects(); drawMap(); drawTop(); drawOverlays();
  }
  function draw3D() {
    g.clearRect(0, 0, W, H); collect = []; drawObjects(); var items = collect; collect = null;
    D3.render({ items: items, now: now, wide: wideView(), crowd: crowdX, stumpsDown: stumpsDown, bails: bails,
      ball: ball && (ball.released || shot || ball.toKeeper) ? { x: ball.x, z: ball.z, h: ball.h } : null });
    drawMarkers(); drawMap(); drawTop(); drawOverlays();
    items.forEach(function (it) { if (it.k === "p" && it.o.bubble) { var b = P(it.x, it.z, 2.35); g.fillStyle = "#fff"; g.strokeStyle = "#333"; g.lineWidth = 2; rr(b.x - 34, b.y - 18, 68, 26, 10); g.fill(); g.stroke(); g.fillStyle = "#d0213a"; g.font = "800 15px system-ui,sans-serif"; g.textAlign = "center"; g.fillText(it.o.bubble, b.x, b.y); g.textAlign = "left"; } });
  }
  function drawField() {
    // grass inside the rope, with mown stripes
    g.save(); g.beginPath(); var first = true;
    for (var a = 0; a <= 360; a += 3) { var x = BC.x + BR * Math.sin(a * Math.PI / 180), z = BC.z + BR * Math.cos(a * Math.PI / 180);  var p = P(x, z, 0); if (first) { g.moveTo(p.x, p.y); first = false; } else g.lineTo(p.x, p.y); }
    g.lineTo(W + 400, H + 400); g.lineTo(-400, H + 400); g.closePath();
    g.fillStyle = "#4caf50"; g.fill(); g.clip();
    for (var z = -26; z < 46; z += 4) { var q1 = P(-40, z, 0), q2 = P(40, z, 0), q3 = P(40, z + 2, 0), q4 = P(-40, z + 2, 0); g.fillStyle = "#58b85c";
      g.beginPath(); g.moveTo(q1.x, q1.y); g.lineTo(q2.x, q2.y); g.lineTo(q3.x, q3.y); g.lineTo(q4.x, q4.y); g.closePath(); g.fill(); }
    // the inner circle
    g.setLineDash([6, 8]); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 2; g.beginPath(); first = true;
    for (a = 0; a <= 360; a += 4) { x = 18 * Math.sin(a * Math.PI / 180); z = 10 + 18 * Math.cos(a * Math.PI / 180); p = P(x, z, 0); if (first) { g.moveTo(p.x, p.y); first = false; } else g.lineTo(p.x, p.y); } g.stroke(); g.setLineDash([]);
    g.restore();
    // the rope
    g.lineWidth = 4; for (a = 0; a < 360; a += 6) { var b1 = (a) * Math.PI / 180, b2 = (a + 6) * Math.PI / 180, p1 = P(BR * Math.sin(b1), BC.z + BR * Math.cos(b1), 0), p2 = P(BR * Math.sin(b2), BC.z + BR * Math.cos(b2), 0);
      g.strokeStyle = (Math.floor(a / 18) % 2) ? "#2471a3" : "#c0392b"; g.beginPath(); g.moveTo(p1.x, p1.y); g.lineTo(p2.x, p2.y); g.stroke(); }
    // pitch
    var c1 = P(-1.5, -1.2, 0), c2 = P(1.5, -1.2, 0), c3 = P(1.5, 21.2, 0), c4 = P(-1.5, 21.2, 0);
    var pg = g.createLinearGradient(0, c3.y, 0, c1.y); pg.addColorStop(0, "#d7b98a"); pg.addColorStop(1, "#e3c896"); g.fillStyle = pg;
    g.beginPath(); g.moveTo(c1.x, c1.y); g.lineTo(c2.x, c2.y); g.lineTo(c3.x, c3.y); g.lineTo(c4.x, c4.y); g.closePath(); g.fill();
    g.strokeStyle = "#fff"; g.lineWidth = 2;
    [CREASE[0], CREASE[1]].forEach(function (zc) { var l = P(-1.6, zc, 0), r2 = P(1.6, zc, 0); g.beginPath(); g.moveTo(l.x, l.y); g.lineTo(r2.x, r2.y); g.stroke(); });
    [END[0], END[1]].forEach(function (zc) { var l = P(-1.3, zc, 0), r2 = P(1.3, zc, 0); g.lineWidth = 1.5; g.beginPath(); g.moveTo(l.x, l.y); g.lineTo(r2.x, r2.y); g.stroke();
      [-1.3, 1.3].forEach(function (xr) { var a3 = P(xr, zc - (zc ? -1.2 : 1.2) * 0 - 0.6, 0), a4 = P(xr, zc + (zc ? -1.4 : 1.4), 0); g.beginPath(); g.moveTo(a3.x, a3.y); g.lineTo(a4.x, a4.y); g.stroke(); }); });
    drawMarkers();
  }
  function drawMarkers() {
    // where the bowler is aiming
    if ((st === "ready" || st === "runup") && bowlT() ) {
      var zp = lengthFor(dtype), tx = line - (dtype === "spin" ? 0 : 0), m = P(tx, zp, 0);
      g.strokeStyle = "#ffeb3b"; g.lineWidth = 3; g.beginPath(); g.ellipse(m.x, m.y, 0.35 * m.s, 0.15 * m.s, 0, 0, 7); g.stroke();
      g.fillStyle = "rgba(255,235,59,.35)"; g.fill();
      var wideL = P(1.25, 1, 0), wideR = P(-0.8, 1, 0); g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 1; [wideL, wideR].forEach(function (w) { g.beginPath(); g.moveTo(w.x, w.y - 6); g.lineTo(w.x, w.y + 6); g.stroke(); });
    }
    // the batter's aim
    if (["ready", "runup", "delivery"].indexOf(st) >= 0) {
      var ang = aim * 40 * Math.PI / 180, s0 = P(0, 0.8, 0), s1 = P(Math.sin(ang) * 5, 0.8 + Math.cos(ang) * 5, 0);
      g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 4; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(s0.x, s0.y); g.lineTo(s1.x, s1.y); g.stroke(); g.setLineDash([]);
      var hd = Math.atan2(s1.y - s0.y, s1.x - s0.x); g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.moveTo(s1.x + Math.cos(hd) * 10, s1.y + Math.sin(hd) * 10); g.lineTo(s1.x + Math.cos(hd + 2.4) * 10, s1.y + Math.sin(hd + 2.4) * 10); g.lineTo(s1.x + Math.cos(hd - 2.4) * 10, s1.y + Math.sin(hd - 2.4) * 10); g.fill();
    }
  }
  function drawObjects() {
    var L = [];
    if (!inn) { L.push({ x: 0, z: 0, f: function () { stumps(0); } }, { x: 0, z: 20, f: function () { stumps(1); } }); }
    else {
      L.push({ x: 0, z: END[0], f: function () { stumps(0); } }, { x: 0, z: END[1], f: function () { stumps(1); } });
      var bt = batT(), bw = bowlT();
      // batsmen
      [0, 1].forEach(function (e) {
        var pid = inn.end[e], pl = bt.players[pid], z = batsmanZ(e), x = e === 0 ? 0.34 : -0.95;
        if (run) x = 0.6 * (e ? -1 : 1);
        var swing = e === 0 && batSwing >= 0 ? clamp((now - batSwing) / 0.35, 0, 1) : -1, runningNow = run && !run.freeze;
        var look = run ? [0, e ? -1 : 1] : e === 0 ? [1, 0] : [0, -1];   // the striker stands side-on, facing the off side
        L.push({ x: x, z: z, f: function () { person(x, z, { key: "b" + e, look: look, headTurn: e === 0, col: bt.color, skin: pl.skin, no: pl.no, helmet: true, pads: true, bat: true, back: !facing(x, z, look[0], look[1]), swing: swing, run: runningNow, cheer: banner && /SIX|FOUR/.test(banner.t) && now - banner.at < 1.5 && e === 0, bubble: e === 0 && now - wait < 1.2 ? "WAIT!" : e === 0 && run && now - run.at < 0 ? "" : null }); } });
      });
      fielders.forEach(function (f) { var pl = bw.players[f.id];
        var lk = f.keeper ? [0, 1] : f.bowler && (st === "runup" || st === "delivery") ? [0, -1] : f.mv && ball && shot ? [ball.x - f.x, ball.z - f.z] : [-f.x, 0.9 - f.z];   // fielders watch the striker, or chase the ball
        L.push({ x: f.x, z: f.z, f: function () { person(f.x, f.z, { key: "f" + f.id, look: lk, col: bw.color, skin: pl.skin, cap: !f.bowler, no: pl.no, gloves: f.keeper, pads: f.keeper, back: !facing(f.x, f.z, lk[0], lk[1]), run: f.mv, crouch: f.keeper && st !== "inplay", bowl: f.bowler && st === "runup" ? bowlerAnim : -1, appeal: (st === "appeal" || st === "umpire") && (f.keeper || f.bowler) }); } });
      });
    }
    // umpires: behind the stumps at the bowler's end, and at square leg
    L.push({ x: -0.38, z: 22.4, f: function () { person(-0.38, 22.4, { key: "u0", look: [0, -1], umpire: true, sig: umpSig, back: !facing(-0.38, 22.4, 0, -1) }); } });
    L.push({ x: -15.5, z: 1.5, f: function () { person(-15.5, 1.5, { key: "u1", look: [1, 0], umpire: true, sig: umpSig && umpSig.s === "tv" ? umpSig : null, back: !facing(-15.5, 1.5, 1, 0) }); } });
    if (ball && (ball.released || shot || ball.toKeeper)) L.push({ x: ball.x, z: ball.z, f: function () { drawBall(); } });
    bails.forEach(function (b) { L.push({ x: b.x, z: b.z, f: function () { if (collect) return; var p = P(b.x, b.z, b.h); g.fillStyle = "#d4a15a"; g.fillRect(p.x - 0.06 * p.s, p.y - 0.02 * p.s, 0.12 * p.s, 0.04 * p.s); } }); });
    L.sort(function (a, b) { return depth(b.x || 0, b.z) - depth(a.x || 0, a.z); }); L.forEach(function (o) { o.f(); });
  }
  /* A small map of the ground from above, turned the same way as the picture (bowler at the bottom, striker at the top,
     off side on the left), with every fielder and the batter's aim. It helps the batter find the gaps. */
  function drawMap() {
    if (!showMap || !inn || ["ready", "runup", "delivery", "bowler"].indexOf(st) < 0) return;
    var mx = 128, my = 588, k = 84 / BR, MX = function (x) { return mx - x * k; }, MY = function (z) { return my + (z - BC.z) * k; };
    g.save(); g.globalAlpha = 0.93;
    g.fillStyle = "rgba(14,52,22,.88)"; rr(mx - 98, my - 112, 196, 218, 14); g.fill();
    g.fillStyle = "#fff"; g.font = "800 12px system-ui,sans-serif"; g.textAlign = "center"; g.fillText("FIELD MAP", mx, my - 95);
    g.fillStyle = "#3f9a45"; g.beginPath(); g.arc(mx, my, 84, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 2; g.stroke();
    g.setLineDash([3, 4]); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 1; g.beginPath(); g.arc(mx, my - (0 - 0) * k, 18 * k, 0, 7); g.stroke(); g.setLineDash([]);
    g.fillStyle = "#d9bf8f"; g.fillRect(MX(1.5), MY(-1), 3 * k, 22 * k);
    // the batter's aim
    var ang = aim * 40 * Math.PI / 180, ax = Math.sin(ang) * 20, az = Math.cos(ang) * 20;
    g.strokeStyle = "#ffeb3b"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(MX(0), MY(0.9)); g.lineTo(MX(ax), MY(0.9 + az)); g.stroke();
    function dot(x, z, col, label, up) {
      g.fillStyle = col; g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.beginPath(); g.arc(MX(x), MY(z), 4.5, 0, 7); g.fill(); g.stroke();
      if (label) { g.fillStyle = "#fff"; g.font = "700 9.5px system-ui,sans-serif"; g.fillText(label, MX(x), MY(z) + (up ? -7 : 14)); }
    }
    var bt = batT(), bw = bowlT();
    fielders.forEach(function (f) { var h = f.home || f; dot(h.x, h.z, bw.color, f.n || "", h.z < 0); });
    dot(0.34, 0.9, bt.color, "", false); dot(-0.95, 19.3, bt.color, "", false);
    g.fillStyle = "rgba(255,255,255,.85)"; g.font = "600 9px system-ui,sans-serif"; g.fillText("off side", mx - 56, my + 99); g.fillText("leg side", mx + 56, my + 99);
    g.restore(); g.textAlign = "left";
  }
  function stumps(e) {                                   // three round wooden stumps with two bails on top
    if (collect) return;
    var down = stumpsDown[e];
    [-0.11, 0, 0.11].forEach(function (x, i) {
      var b = P(x * PS, END[e], 0), t = P((x + (down ? (i - 1) * 0.18 : 0)) * PS, END[e] + (down ? -0.15 : 0), 0.71 * PS * (down ? 0.85 : 1)), w = Math.max(2.5, 0.042 * b.s * PS);
      var dx = t.x - b.x, dy = t.y - b.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2;
      var sg = g.createLinearGradient(b.x - nx * 2, b.y - ny * 2, b.x + nx * 2, b.y + ny * 2); sg.addColorStop(0, "#9c6a33"); sg.addColorStop(0.4, "#f0c98a"); sg.addColorStop(1, "#a8743b");
      g.beginPath(); g.moveTo(b.x - nx, b.y - ny); g.lineTo(t.x - nx, t.y - ny); g.lineTo(t.x + nx, t.y + ny); g.lineTo(b.x + nx, b.y + ny); g.closePath();
      g.fillStyle = sg; g.fill(); if (b.s > 30) { g.strokeStyle = OL; g.lineWidth = Math.max(1, 0.008 * b.s); g.stroke(); }
      g.fillStyle = "#c48a4a"; g.beginPath(); g.ellipse(t.x, t.y, w / 2, w / 5, 0, 0, 7); g.fill();
    });
    if (!down) {
      [[-0.115, -0.005], [0.005, 0.115]].forEach(function (bb) { var l = P(bb[0] * PS, END[e], 0.735 * PS), r = P(bb[1] * PS, END[e], 0.735 * PS), hgt = Math.max(2, 0.022 * l.s * PS);
        rr(l.x, l.y - hgt / 2, r.x - l.x, hgt, hgt / 2); g.fillStyle = "#f2cf8f"; g.fill(); if (l.s > 30) { g.strokeStyle = OL; g.lineWidth = Math.max(1, 0.007 * l.s); g.stroke(); } });
    }
    g.lineCap = "butt";
  }
  function drawBall() {
    if (collect) return;
    var p = P(ball.x, ball.z, ball.h * PS), s0 = P(ball.x, ball.z, 0), r = Math.max(3.5, 0.075 * p.s * PS);
    if (depth(ball.x, ball.z, ball.h) < 2.5) { g.fillStyle = "#c0392b"; g.beginPath(); g.arc(clamp(p.x, 14, W - 14), H - 16, 9, 0, 7); g.fill(); return; }   // behind the camera
    g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(s0.x, s0.y, r * 1.1, r * 0.45, 0, 0, 7); g.fill();
    g.fillStyle = "#c0392b"; g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 1; g.beginPath(); g.arc(p.x, p.y, r * 0.7, -0.6, 0.9); g.stroke();
    g.fillStyle = "rgba(255,255,255,.6)"; g.beginPath(); g.arc(p.x - r * 0.35, p.y - r * 0.35, r * 0.3, 0, 7); g.fill();
    if (p.y > H || p.y < 0 || p.x < 0 || p.x > W) { g.fillStyle = "#c0392b"; var ax = clamp(p.x, 14, W - 14), ay = clamp(p.y, 120, H - 14); g.beginPath(); g.arc(ax, ay, 8, 0, 7); g.fill(); }
  }
  function shade(hex, k) {                               // lighten (k > 0) or darken (k < 0) a colour
    var n = parseInt(hex.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255, t = k > 0 ? 255 : 0, a = Math.abs(k);
    return "rgb(" + Math.round(r + (t - r) * a) + "," + Math.round(gg + (t - gg) * a) + "," + Math.round(b + (t - b) * a) + ")";
  }
  var OL = "rgba(48,30,18,.78)";                       // the ink outline round every shape, as in a picture book
  function limb(x1, y1, x2, y2, w, col, ow) {            // a rounded limb with an outline
    g.lineCap = "round"; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
    if (ow) { g.strokeStyle = OL; g.lineWidth = w + 2 * ow; g.stroke(); }
    g.strokeStyle = col; g.lineWidth = w; g.stroke();
  }
  function blob(col, ow) { g.fillStyle = col; g.fill(); if (ow) { g.strokeStyle = OL; g.lineWidth = ow; g.stroke(); } }
  function person(x, z, o) {
    if (collect) { collect.push({ k: "p", x: x, z: z, o: o }); return; }
    if (depth(x, z) < 1.8) return;
    var f = P(x, z, 0), s = f.s * PS, X = function (dx) { return f.x + dx * s; }, Y = function (dh) { return f.y - dh * s; };
    var ph = now * 11, legA = o.run ? Math.sin(ph) * 0.16 : 0, crouch = o.crouch ? 0.22 : 0, hip = 0.92 - crouch, sh = 1.38 - crouch * 1.25, hd = 1.57 - crouch * 1.25;
    o.fk = !o.back && ready.faces && s > 12 ? (o.umpire ? "ump" : o.helmet ? "bat" : (o.cap || o.gloves) ? "kp" : null) : null;
    var skin = o.fk ? FACE[o.fk].skin : o.skin || "#e8b48c", body = o.umpire ? "#f7f7f4" : o.col, detail = s > 40, ow = s > 25 ? Math.max(1, 0.013 * s) : 0;
    var trou = o.umpire ? "#262b30" : "#f4f1e6", trouD = o.umpire ? "#15181b" : "#d9d3c2";
    g.fillStyle = "rgba(0,0,0,.22)"; g.beginPath(); g.ellipse(f.x, f.y, 0.36 * s, 0.1 * s, 0, 0, 7); g.fill();
    g.lineJoin = "round";
    // legs, with pads for the batters and the keeper, knee pads for the umpire, and shoes
    [[-0.1, legA], [0.1, -legA]].forEach(function (l) {
      var kx = l[0] * 1.05 + l[1] * 0.5, fx2 = l[0] * 1.1 + l[1];
      limb(X(l[0] * 0.8), Y(hip - 0.05), X(kx), Y(0.47), 0.15 * s, trou, ow);
      limb(X(kx), Y(0.47), X(fx2), Y(0.1), 0.12 * s, trou, ow);
      if (detail) limb(X(kx + 0.035), Y(0.45), X(fx2 + 0.03), Y(0.14), 0.03 * s, trouD, 0);
      if (o.pads) {
        var pg = g.createLinearGradient(X(fx2 - 0.09), 0, X(fx2 + 0.09), 0); pg.addColorStop(0, "#d5d5d5"); pg.addColorStop(0.45, "#ffffff"); pg.addColorStop(1, "#c8c8c8");
        rr(X(fx2 - 0.09), Y(0.66), 0.18 * s, 0.56 * s, 0.06 * s); blob(pg, ow);
        if (detail) { g.strokeStyle = "rgba(0,0,0,.14)"; g.lineWidth = Math.max(1, 0.01 * s); [-0.045, 0, 0.045].forEach(function (d) { g.beginPath(); g.moveTo(X(fx2 + d), Y(0.6)); g.lineTo(X(fx2 + d), Y(0.16)); g.stroke(); });
          rr(X(fx2 - 0.08), Y(0.5), 0.16 * s, 0.08 * s, 0.03 * s); blob("#f2f2f2", Math.max(1, 0.008 * s)); }
      }
      if (o.umpire && detail) { g.beginPath(); g.ellipse(X(kx), Y(0.48), 0.07 * s, 0.075 * s, 0, 0, 7); blob("#1c1c1c", 0); g.fillStyle = "rgba(255,255,255,.18)"; g.beginPath(); g.ellipse(X(kx - 0.02), Y(0.5), 0.025 * s, 0.03 * s, 0, 0, 7); g.fill(); }
      // shoe
      g.beginPath(); g.moveTo(X(fx2 - 0.075), Y(0.02)); g.quadraticCurveTo(X(fx2 - 0.08), Y(0.12), X(fx2 - 0.01), Y(0.12)); g.quadraticCurveTo(X(fx2 + 0.12), Y(0.09), X(fx2 + 0.12), Y(0.02)); g.closePath();
      blob(o.umpire ? "#1a1a1a" : "#fbfbfb", ow);
      g.fillStyle = o.umpire ? "#444" : "#9a9a9a"; g.fillRect(X(fx2 - 0.075), Y(0.022), 0.195 * s, 0.022 * s);
      if (detail && !o.umpire) { g.strokeStyle = o.col; g.lineWidth = Math.max(1, 0.012 * s); g.beginPath(); g.moveTo(X(fx2 - 0.03), Y(0.07)); g.lineTo(X(fx2 + 0.06), Y(0.05)); g.stroke(); }
    });
    // hips and belt
    rr(X(-0.19), Y(hip + 0.07), 0.38 * s, 0.25 * s, 0.07 * s); blob(trou, ow);
    // the shirt: a polo with a collar and short sleeves (the umpire's is a white shirt with a black tie)
    var tw = 0.235, wb = o.umpire ? hip - 0.12 : hip + 0.02, base = body.length === 7 ? body : "#888888";
    var bg = g.createLinearGradient(X(-tw), 0, X(tw), 0); bg.addColorStop(0, shade(base, -0.2)); bg.addColorStop(0.42, shade(base, 0.16)); bg.addColorStop(1, shade(base, -0.3));
    g.beginPath(); g.moveTo(X(-tw * 0.5), Y(sh + 0.05)); g.quadraticCurveTo(X(-tw * 1.08), Y(sh + 0.04), X(-tw * 1.02), Y(sh - 0.12));
    g.quadraticCurveTo(X(-tw * 0.78), Y((sh + wb) / 2), X(-tw * 0.84), Y(wb)); g.lineTo(X(tw * 0.84), Y(wb)); g.quadraticCurveTo(X(tw * 0.78), Y((sh + wb) / 2), X(tw * 1.02), Y(sh - 0.12));
    g.quadraticCurveTo(X(tw * 1.08), Y(sh + 0.04), X(tw * 0.5), Y(sh + 0.05)); g.closePath(); blob(bg, ow);
    if (detail && !o.back) {
      if (o.umpire) {
        g.beginPath(); g.moveTo(X(-0.025), Y(sh + 0.02)); g.lineTo(X(0.025), Y(sh + 0.02)); g.lineTo(X(0.032), Y(wb + 0.2)); g.lineTo(X(0), Y(wb + 0.14)); g.lineTo(X(-0.032), Y(wb + 0.2)); g.closePath(); blob("#1b1b1b", 0);
        g.fillStyle = "#cfcfcf"; g.fillRect(X(0.1), Y(sh - 0.1), 0.07 * s, 0.012 * s);
      } else {
        g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = Math.max(1, 0.02 * s); g.beginPath(); g.moveTo(X(-tw * 0.92), Y(sh - 0.16)); g.lineTo(X(-tw * 0.7), Y(wb + 0.05)); g.moveTo(X(tw * 0.92), Y(sh - 0.16)); g.lineTo(X(tw * 0.7), Y(wb + 0.05)); g.stroke();
        g.strokeStyle = shade(base, -0.35); g.lineWidth = Math.max(1, 0.012 * s); g.beginPath(); g.moveTo(X(0), Y(sh + 0.02)); g.lineTo(X(0), Y(sh - 0.17)); g.stroke();
        g.fillStyle = "#fff"; [0.07, 0.13].forEach(function (d) { g.beginPath(); g.arc(X(0.012), Y(sh - d), 0.01 * s, 0, 7); g.fill(); });
      }
      // collar flaps
      var cc = o.umpire ? "#ffffff" : shade(base, 0.08);
      g.beginPath(); g.moveTo(X(-0.075), Y(sh + 0.06)); g.lineTo(X(-0.005), Y(sh - 0.03)); g.lineTo(X(-0.1), Y(sh - 0.01)); g.closePath(); blob(cc, Math.max(1, ow * 0.8));
      g.beginPath(); g.moveTo(X(0.075), Y(sh + 0.06)); g.lineTo(X(0.005), Y(sh - 0.03)); g.lineTo(X(0.1), Y(sh - 0.01)); g.closePath(); blob(cc, Math.max(1, ow * 0.8));
    }
    if (o.umpire) { g.fillStyle = "#151515"; g.fillRect(X(-tw * 0.84), Y(wb + 0.03), 1.68 * tw * s, 0.045 * s); g.fillStyle = "#b9a46a"; g.fillRect(X(-0.03), Y(wb + 0.035), 0.06 * s, 0.035 * s); }
    else if (o.back && detail) { g.fillStyle = "rgba(255,255,255,.85)"; g.font = "800 " + Math.round(0.2 * s) + "px system-ui,sans-serif"; g.textAlign = "center"; g.fillText(String(o.no || ""), X(0), Y(sh - 0.32)); }
    // arms: a short sleeve, then the bare arm, then the hand (both hands on the handle for a batter)
    var arms = [[-1, 18], [1, 18]];
    if (o.umpire && o.sig && now - o.sig.at < 2.2) {
      var sg = o.sig.s, w = Math.sin(now * 8);
      arms = sg === "out" ? [[-1, 15], [1, 175]] : sg === "six" ? [[-1, 170], [1, 170]] : sg === "wide" ? [[-1, 90], [1, 90]] : sg === "noball" ? [[-1, 15], [1, 90]] : sg === "four" ? [[-1, 15], [1, 90 + w * 35]] : sg === "tv" ? [[-1, 120], [1, 120]] : arms;
    } else if (o.umpire) arms = [[-1, 30], [1, 30]];
    if (o.appeal) arms = [[-1, 160], [1, 165]];
    if (o.cheer) arms = [[-1, 150], [1, 160]];
    if (o.bowl >= 0) { var ba = o.bowl < 0.75 ? 30 : 30 + (o.bowl - 0.75) / 0.25 * 300; arms = [[-1, 60], [1, ba]]; }
    if (o.gloves && o.crouch) arms = [[-1, 35], [1, 35]];
    var bang = 0, hx = 0, hy = 0, L2 = 0.86 * s, holding = o.bat && !o.cheer;
    if (o.bat) { bang = o.run ? 0.6 : o.cheer ? 2.6 : o.swing >= 0 ? (-0.6 + o.swing * 2.6) : -0.35; hx = X(0.1); hy = Y(0.97 - crouch); }
    var hands = [];
    arms.forEach(function (a) {
      var sx = X(a[0] * tw * 0.88), sy = Y(sh - 0.06), ex, ey;
      if (holding) { ex = hx + a[0] * 0.035 * s; ey = hy - (a[0] > 0 ? 0.07 : 0) * s; }
      else { var ang = a[1] * Math.PI / 180, len = 0.58; ex = X(a[0] * (tw + Math.sin(ang) * len)); ey = Y(sh - 0.06 - Math.cos(ang) * len); }
      var mx = (sx + ex) / 2 + a[0] * 0.06 * s, my = (sy + ey) / 2, kx2 = sx + (mx - sx) * 0.62, ky2 = sy + (my - sy) * 0.62;
      limb(sx, sy, mx, my, 0.095 * s, skin, ow); limb(mx, my, ex, ey, 0.085 * s, skin, ow);
      if (detail) limb(mx + 0.01 * s, my, ex + 0.01 * s, ey, 0.025 * s, shade(skin, -0.1), 0);
      limb(sx, sy, kx2, ky2, o.umpire ? 0.13 * s : 0.13 * s, shade(base, -0.05), ow);                // the sleeve
      hands.push([ex, ey, a]);
    });
    // the bat: a willow blade with a light edge and an outline, and a red grip
    if (o.bat) {
      var sd = o.back ? 1 : -1, ux = Math.sin(bang) * sd, uy = Math.cos(bang), nx = -uy, ny = ux, hw = 0.058 * s, b0 = 0.27 * s;
      var p0x = hx + ux * b0, p0y = hy + uy * b0, p1x = hx + ux * L2, p1y = hy + uy * L2;
      var blade = g.createLinearGradient(p0x + nx * hw, p0y + ny * hw, p0x - nx * hw, p0y - ny * hw); blade.addColorStop(0, "#fde8b8"); blade.addColorStop(0.55, "#ecc985"); blade.addColorStop(1, "#c4934a");
      g.beginPath(); g.moveTo(p0x + nx * hw * 0.75, p0y + ny * hw * 0.75); g.lineTo(p1x + nx * hw, p1y + ny * hw); g.quadraticCurveTo(p1x + ux * 0.035 * s, p1y + uy * 0.035 * s, p1x - nx * hw, p1y - ny * hw); g.lineTo(p0x - nx * hw * 0.75, p0y - ny * hw * 0.75); g.closePath();
      blob(blade, Math.max(1.2, ow));
      limb(hx - ux * 0.05 * s, hy - uy * 0.05 * s, p0x, p0y, 0.05 * s, "#b5242d", ow);
    }
    hands.forEach(function (h) {
      var glove = o.gloves || o.bat, r = (o.gloves ? 0.09 : glove ? 0.075 : 0.052) * s;
      g.beginPath(); g.arc(h[0], h[1], r, 0, 7); blob(glove ? "#fafafa" : skin, ow);
      if (glove && detail) { g.strokeStyle = o.bat ? o.col : "#b8b8b8"; g.lineWidth = Math.max(1, 0.013 * s); g.beginPath(); [-0.35, 0, 0.35].forEach(function (k) { g.moveTo(h[0] + r * k, h[1] - r * 0.55); g.lineTo(h[0] + r * k, h[1] + r * 0.1); }); g.stroke();
        g.fillStyle = o.bat ? o.col : "#d0d0d0"; g.fillRect(h[0] - r * 0.8, h[1] + r * 0.35, r * 1.6, r * 0.28); }
      if (o.umpire && o.sig && o.sig.s === "out" && h[2][0] === 1 && now - o.sig.at < 2.2) limb(h[0], h[1], h[0], h[1] - 0.13 * s, 0.035 * s, skin, ow);
    });
    if (o.umpire && o.sig && o.sig.s === "tv" && now - o.sig.at < 2.6) { g.strokeStyle = "#ffeb3b"; g.lineWidth = 0.04 * s; g.strokeRect(X(-0.45), Y(sh + 0.5), 0.9 * s, 0.4 * s); }
    head(X, Y, hd, s, o, skin, ow);
    if (o.bubble) { var bx = X(0), by = Y(hd + 0.5); g.fillStyle = "#fff"; g.strokeStyle = "#333"; g.lineWidth = 2; rr(bx - 34, by - 18, 68, 26, 10); g.fill(); g.stroke(); g.fillStyle = "#d0213a"; g.font = "800 15px system-ui,sans-serif"; g.textAlign = "center"; g.fillText(o.bubble, bx, by); }
    g.lineCap = "butt"; g.lineJoin = "miter";
  }
  function head(X, Y, hd, s, o, skin, ow) {
    var cx = X(0), cy = Y(hd), rx = 0.125 * s, ry = 0.148 * s, detail = s > 40, hair = o.hair || "#2b1a10";
    if (o.fk) {                                          // a face from the picture
      var F = FACE[o.fk], k = rx * (o.fk === "ump" ? 1.08 : 1.05) / F.rx;
      rr(cx - rx * 0.42, cy + ry * 0.55, rx * 0.84, ry * 0.75, rx * 0.2); blob(shade(skin, -0.12), ow);
      if (o.fk === "kp") [-1, 1].forEach(function (q) { g.beginPath(); g.ellipse(cx + q * rx * 0.95, cy, rx * 0.2, ry * 0.26, 0, 0, 7); blob(shade(skin, -0.06), ow); });
      g.save(); g.translate(cx, cy); if ((o.no || 0) % 2) g.scale(-1, 1);
      g.drawImage(IMG.faces, F.r[0], F.r[1], F.r[2], F.r[3], -F.c[0] * k, -F.c[1] * k, F.r[2] * k, F.r[3] * k); g.restore();
      if (o.helmet) {
        var hg2 = g.createLinearGradient(cx - rx, cy - ry * 1.4, cx + rx, cy); hg2.addColorStop(0, shade(o.col, 0.3)); hg2.addColorStop(1, shade(o.col, -0.25));
        g.beginPath(); g.moveTo(cx - rx * 1.2, cy + ry * 0.5); g.quadraticCurveTo(cx - rx * 1.38, cy - ry * 1.4, cx, cy - ry * 1.36); g.quadraticCurveTo(cx + rx * 1.38, cy - ry * 1.4, cx + rx * 1.2, cy + ry * 0.5);
        g.lineTo(cx + rx * 1.0, cy + ry * 0.5); g.quadraticCurveTo(cx + rx * 1.05, cy - ry * 0.4, cx + rx * 0.62, cy - ry * 0.5); g.lineTo(cx - rx * 0.62, cy - ry * 0.5); g.quadraticCurveTo(cx - rx * 1.05, cy - ry * 0.4, cx - rx * 1.0, cy + ry * 0.5); g.closePath(); blob(hg2, ow);
        g.beginPath(); g.ellipse(cx, cy - ry * 0.47, rx * 1.18, ry * 0.13, 0, 0, 7); blob(shade(o.col, -0.3), ow);
        g.fillStyle = "rgba(255,255,255,.4)"; g.beginPath(); g.ellipse(cx - rx * 0.45, cy - ry * 1.0, rx * 0.4, ry * 0.15, -0.35, 0, 7); g.fill();
      } else if (o.cap) {
        var cg2 = g.createLinearGradient(cx - rx, cy - ry, cx + rx, cy - ry * 0.3); cg2.addColorStop(0, shade(o.col, 0.28)); cg2.addColorStop(1, shade(o.col, -0.2));
        g.beginPath(); g.moveTo(cx - rx * 1.06, cy - ry * 0.5); g.quadraticCurveTo(cx - rx * 1.1, cy - ry * 1.4, cx, cy - ry * 1.38); g.quadraticCurveTo(cx + rx * 1.1, cy - ry * 1.4, cx + rx * 1.06, cy - ry * 0.5); g.closePath(); blob(cg2, ow);
        g.beginPath(); g.ellipse(cx + rx * 0.12, cy - ry * 0.5, rx * 1.3, ry * 0.12, 0, 0, 7); blob(shade(o.col, -0.3), ow);
      }
      return;
    }
    // neck and ears
    rr(cx - rx * 0.42, cy + ry * 0.55, rx * 0.84, ry * 0.75, rx * 0.2); blob(shade(skin, -0.12), ow);
    [-1, 1].forEach(function (k) { g.beginPath(); g.ellipse(cx + k * rx * 0.98, cy + ry * 0.05, rx * 0.2, ry * 0.26, 0, 0, 7); blob(shade(skin, -0.06), ow); });
    // the face, softly shaded
    var fg = g.createRadialGradient(cx - rx * 0.3, cy - ry * 0.3, rx * 0.1, cx, cy, ry * 1.15); fg.addColorStop(0, shade(skin, 0.2)); fg.addColorStop(1, shade(skin, -0.1));
    g.beginPath(); g.moveTo(cx, cy - ry); g.bezierCurveTo(cx + rx * 1.12, cy - ry, cx + rx * 1.05, cy + ry * 0.55, cx, cy + ry); g.bezierCurveTo(cx - rx * 1.05, cy + ry * 0.55, cx - rx * 1.12, cy - ry, cx, cy - ry); blob(fg, ow);
    if (o.back) {                                        // the back of the head: hair
      g.beginPath(); g.ellipse(cx, cy - ry * 0.1, rx * 1.04, ry * 0.92, 0, 0, 7); blob(hair, ow);
      if (detail) { g.strokeStyle = shade(hair, 0.18); g.lineWidth = Math.max(1, 0.012 * s); for (var t = -2; t <= 2; t++) { g.beginPath(); g.moveTo(cx + t * rx * 0.3, cy - ry * 0.8); g.quadraticCurveTo(cx + t * rx * 0.38, cy - ry * 0.2, cx + t * rx * 0.3, cy + ry * 0.4); g.stroke(); } }
    } else if (s > 18) {
      if (!o.helmet) {                                   // hair on top (under a cap or hat only at the sides)
        g.beginPath(); g.moveTo(cx - rx * 1.02, cy - ry * 0.05); g.quadraticCurveTo(cx - rx * 1.1, cy - ry * 1.15, cx, cy - ry * 1.08); g.quadraticCurveTo(cx + rx * 1.1, cy - ry * 1.15, cx + rx * 1.02, cy - ry * 0.05);
        g.quadraticCurveTo(cx + rx * 0.8, cy - ry * 0.55, cx + rx * 0.2, cy - ry * 0.6); g.quadraticCurveTo(cx - rx * 0.4, cy - ry * 0.4, cx - rx * 0.7, cy - ry * 0.62); g.quadraticCurveTo(cx - rx * 0.9, cy - ry * 0.4, cx - rx * 1.02, cy - ry * 0.05); g.closePath();
        blob(o.umpire ? "#d8d8d8" : hair, ow);
      } else { g.fillStyle = hair; g.fillRect(cx - rx * 0.98, cy - ry * 0.2, rx * 0.16, ry * 0.4); g.fillRect(cx + rx * 0.82, cy - ry * 0.2, rx * 0.16, ry * 0.4); }
      var ey2 = cy - ry * 0.02, ex2 = rx * 0.4;
      if (detail) {
        g.strokeStyle = o.umpire ? "#9a9a9a" : shade(hair, 0.05); g.lineWidth = Math.max(1.2, 0.02 * s); g.lineCap = "round";
        [-1, 1].forEach(function (k) { g.beginPath(); g.moveTo(cx + k * (ex2 + rx * 0.22), ey2 - ry * 0.24); g.quadraticCurveTo(cx + k * ex2, ey2 - ry * 0.36, cx + k * (ex2 - rx * 0.22), ey2 - ry * 0.27); g.stroke(); });
        [-1, 1].forEach(function (k) {
          g.beginPath(); g.ellipse(cx + k * ex2, ey2, rx * 0.21, ry * 0.13, 0, 0, 7); blob("#ffffff", Math.max(1, ow * 0.7));
          g.fillStyle = "#6b3f1f"; g.beginPath(); g.arc(cx + k * ex2 + rx * 0.02, ey2 + ry * 0.01, rx * 0.12, 0, 7); g.fill();
          g.fillStyle = "#1a0f08"; g.beginPath(); g.arc(cx + k * ex2 + rx * 0.02, ey2 + ry * 0.01, rx * 0.065, 0, 7); g.fill();
          g.fillStyle = "#fff"; g.beginPath(); g.arc(cx + k * ex2 + rx * 0.06, ey2 - ry * 0.04, rx * 0.035, 0, 7); g.fill();
        });
        g.strokeStyle = shade(skin, -0.32); g.lineWidth = Math.max(1, 0.014 * s); g.beginPath(); g.moveTo(cx + rx * 0.02, ey2 + ry * 0.12); g.quadraticCurveTo(cx + rx * 0.16, ey2 + ry * 0.33, cx - rx * 0.04, ey2 + ry * 0.38); g.stroke();
        // a smile showing teeth
        g.beginPath(); g.moveTo(cx - rx * 0.38, cy + ry * 0.47); g.quadraticCurveTo(cx, cy + ry * 0.58, cx + rx * 0.38, cy + ry * 0.47); g.quadraticCurveTo(cx, cy + ry * 0.86, cx - rx * 0.38, cy + ry * 0.47); g.closePath(); blob("#8f2f2a", Math.max(1, ow * 0.6));
        g.fillStyle = "#fff"; g.beginPath(); g.moveTo(cx - rx * 0.3, cy + ry * 0.5); g.quadraticCurveTo(cx, cy + ry * 0.6, cx + rx * 0.3, cy + ry * 0.5); g.lineTo(cx + rx * 0.25, cy + ry * 0.58); g.quadraticCurveTo(cx, cy + ry * 0.64, cx - rx * 0.25, cy + ry * 0.58); g.closePath(); g.fill();
        g.fillStyle = "rgba(235,105,95,.22)"; g.beginPath(); g.arc(cx - rx * 0.6, cy + ry * 0.3, rx * 0.18, 0, 7); g.arc(cx + rx * 0.6, cy + ry * 0.3, rx * 0.18, 0, 7); g.fill();
      } else {
        g.fillStyle = "#2b1a10"; g.beginPath(); g.arc(cx - ex2, ey2, rx * 0.13, 0, 7); g.arc(cx + ex2, ey2, rx * 0.13, 0, 7); g.fill();
        g.strokeStyle = "#8a3b2e"; g.lineWidth = Math.max(1, 0.02 * s); g.beginPath(); g.arc(cx, cy + ry * 0.35, rx * 0.35, 0.3, Math.PI - 0.3); g.stroke();
      }
    }
    if (o.umpire) {                                      // a white hat with a black band
      g.beginPath(); g.ellipse(cx, cy - ry * 0.68, rx * 2.15, ry * 0.36, 0, 0, 7); blob("#fbfbfb", ow);
      g.beginPath(); g.moveTo(cx - rx * 1.05, cy - ry * 0.7); g.quadraticCurveTo(cx - rx * 1.0, cy - ry * 1.55, cx, cy - ry * 1.55); g.quadraticCurveTo(cx + rx * 1.0, cy - ry * 1.55, cx + rx * 1.05, cy - ry * 0.7); g.closePath(); blob("#fdfdfd", ow);
      g.fillStyle = "#1b1b1b"; g.fillRect(cx - rx * 1.04, cy - ry * 0.98, rx * 2.08, ry * 0.2);
    } else if (o.helmet) {                               // the helmet: a shiny shell, a peak, and a metal grille over the chin
      var hg = g.createLinearGradient(cx - rx, cy - ry * 1.4, cx + rx, cy); hg.addColorStop(0, shade(o.col, 0.3)); hg.addColorStop(1, shade(o.col, -0.25));
      g.beginPath(); g.moveTo(cx - rx * 1.22, cy + ry * 0.35); g.quadraticCurveTo(cx - rx * 1.35, cy - ry * 1.35, cx, cy - ry * 1.32); g.quadraticCurveTo(cx + rx * 1.35, cy - ry * 1.35, cx + rx * 1.22, cy + ry * 0.35);
      g.lineTo(cx + rx * 0.95, cy + ry * 0.35); g.quadraticCurveTo(cx + rx * 1.0, cy - ry * 0.35, cx + rx * 0.6, cy - ry * 0.4); g.lineTo(cx - rx * 0.6, cy - ry * 0.4); g.quadraticCurveTo(cx - rx * 1.0, cy - ry * 0.35, cx - rx * 0.95, cy + ry * 0.35); g.closePath(); blob(hg, ow);
      g.beginPath(); g.ellipse(cx, cy - ry * 0.36, rx * 1.18, ry * 0.13, 0, 0, 7); blob(shade(o.col, -0.3), ow);
      g.fillStyle = "rgba(255,255,255,.4)"; g.beginPath(); g.ellipse(cx - rx * 0.45, cy - ry * 0.95, rx * 0.4, ry * 0.15, -0.35, 0, 7); g.fill();
      if (!o.back) { var gr = "rgba(120,125,130,.95)"; g.lineWidth = Math.max(1.2, 0.017 * s); g.strokeStyle = gr; g.lineCap = "round";
        [0.3, 0.62].forEach(function (k) { g.beginPath(); g.moveTo(cx - rx * 1.0, cy + ry * k - ry * 0.1); g.quadraticCurveTo(cx, cy + ry * (k + 0.22), cx + rx * 1.0, cy + ry * k - ry * 0.1); g.stroke(); });
        [-0.42, 0, 0.42].forEach(function (k) { g.beginPath(); g.moveTo(cx + rx * k, cy + ry * 0.24); g.lineTo(cx + rx * k * 0.9, cy + ry * 0.86); g.stroke(); }); }
    } else if (o.cap) {
      var cg = g.createLinearGradient(cx - rx, cy - ry, cx + rx, cy - ry * 0.3); cg.addColorStop(0, shade(o.col, 0.28)); cg.addColorStop(1, shade(o.col, -0.2));
      g.beginPath(); g.moveTo(cx - rx * 1.08, cy - ry * 0.4); g.quadraticCurveTo(cx - rx * 1.1, cy - ry * 1.32, cx, cy - ry * 1.3); g.quadraticCurveTo(cx + rx * 1.1, cy - ry * 1.32, cx + rx * 1.08, cy - ry * 0.4); g.closePath(); blob(cg, ow);
      g.beginPath(); g.ellipse(cx + (o.back ? 0 : rx * 0.12), cy - ry * 0.4, rx * (o.back ? 1.1 : 1.32), ry * 0.12, 0, 0, 7); blob(shade(o.col, -0.3), ow);
    }
  }
  function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function drawTop() {
    // the wooden and gold scoreboard
    var x = 70, y = 10, w = 580, h = 82;
    var wood = g.createLinearGradient(0, y, 0, y + h); wood.addColorStop(0, "#8b5a2b"); wood.addColorStop(1, "#5e3a17");
    g.fillStyle = "#d4a017"; rr(x - 6, y - 6, w + 12, h + 12, 18); g.fill(); g.fillStyle = wood; rr(x, y, w, h, 14); g.fill();
    g.strokeStyle = "rgba(255,255,255,.12)"; for (var i = 0; i < 6; i++) { g.beginPath(); g.moveTo(x + 10, y + 12 + i * 12); g.lineTo(x + w - 10, y + 14 + i * 12); g.stroke(); }
    g.fillStyle = "#d4a017"; g.beginPath(); g.moveTo(330, y - 6); g.lineTo(360, y - 20); g.lineTo(390, y - 6); g.fill(); g.fillStyle = "#e84393"; g.beginPath(); g.arc(360, y - 9, 6, 0, 7); g.fill();
    g.textAlign = "center"; g.textBaseline = "middle";
    if (sbFlash && now - sbFlash.at < 2.4) {
      var k = (now - sbFlash.at) % 0.5 < 0.32; g.fillStyle = k ? sbFlash.col : "#2d1a08"; rr(x + 8, y + 8, w - 16, h - 16, 10); g.fill();
      g.fillStyle = "#fff"; g.font = "900 46px system-ui,sans-serif"; g.fillText(sbFlash.t, 360, y + h / 2 + 2);
      g.textBaseline = "alphabetic"; return;
    }
    if (!inn) { g.fillStyle = "#ffe8a3"; g.font = "800 30px system-ui,sans-serif"; g.fillText("CRICKET MATCH", 360, y + h / 2); g.textBaseline = "alphabetic"; return; }
    var bt = batT();
    g.fillStyle = bt.color; g.beginPath(); g.arc(x + 38, y + h / 2, 24, 0, 7); g.fill(); g.strokeStyle = "#ffe8a3"; g.lineWidth = 3; g.stroke();
    g.fillStyle = "#fff"; g.font = "800 16px system-ui,sans-serif"; g.fillText(bt.short, x + 38, y + h / 2 + 1);
    g.fillStyle = "#ffe8a3"; g.font = "900 40px system-ui,sans-serif"; g.fillText(inn.runs + "/" + inn.wk, x + 128, y + 44);
    g.font = "600 12px system-ui,sans-serif"; g.fillText(bt.name.toUpperCase(), x + 128, y + 70);
    sep(x + 196); g.font = "800 22px system-ui,sans-serif"; g.fillText("OVERS " + oversTxt(inn.balls) + " / 6.0", x + 300, y + 34);
    g.font = "700 15px system-ui,sans-serif"; g.fillText(inn.target ? "TARGET " + inn.target + " · NEED " + Math.max(0, inn.target - inn.runs) : "1ST INNINGS", x + 300, y + 60);
    sep(x + 404); var best = K.best("cricket-match") || 0;
    g.font = "800 18px system-ui,sans-serif"; g.fillText("BEST " + Math.max(best, 0), x + 492, y + 30);
    g.font = "700 11px system-ui,sans-serif"; g.fillText("DRS", x + 438, y + 60);
    for (i = 0; i < 3; i++) { var on = i < inn.drs[inn.bat], tx = x + 462 + i * 34; g.fillStyle = on ? "#4ecdc4" : "#4a3420"; g.shadowColor = on ? "#4ecdc4" : "transparent"; g.shadowBlur = on ? 8 : 0;
      rr(tx, y + 50, 26, 18, 4); g.fill(); g.shadowBlur = 0; g.fillStyle = on ? "#0b4f4a" : "#2d1a08"; g.fillRect(tx + 4, y + 54, 18, 10); g.fillStyle = on ? "#4ecdc4" : "#4a3420"; g.fillRect(tx + 10, y + 68, 6, 3); }
    g.textBaseline = "alphabetic";
    function sep(sx) { g.strokeStyle = "#d4a017"; g.lineWidth = 2; g.beginPath(); g.moveTo(sx, y + 12); g.lineTo(sx, y + h - 12); g.stroke(); }
  }
  function drawOverlays() {
    // shot clock
    if (st === "ready") { var cx = 60, cy = 736; g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, 28, 0, 7); g.stroke();
      g.strokeStyle = clock < 3 ? "#ff5252" : "#ffeb3b"; g.beginPath(); g.arc(cx, cy, 28, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clock / 10); g.stroke();
      g.fillStyle = "#fff"; g.font = "800 22px system-ui,sans-serif"; g.textAlign = "center"; g.fillText(Math.ceil(clock), cx, cy + 8); g.font = "700 11px system-ui,sans-serif"; g.fillText("BOWL!", cx, cy - 36);
      var bw = bowlT().players[inn.bowler]; g.textAlign = "left"; g.font = "700 15px system-ui,sans-serif"; g.fillStyle = "rgba(0,0,0,.45)"; rr(100, 716, 330, 40, 10); g.fill(); g.fillStyle = "#fff";
      g.fillText(bw.name + " · " + { fast: "Fast", swing: "Swing", spin: "Spin" }[dtype] + " · over " + (Math.floor(inn.balls / 6) + 1) + ", ball " + (inn.ob + 1), 112, 742); }
    if (inn && st !== "setup") { var bt = batT(), sp = bt.players[inn.end[0]], np = bt.players[inn.end[1]]; g.textAlign = "right"; g.font = "700 14px system-ui,sans-serif"; g.fillStyle = "rgba(0,0,0,.45)"; rr(W - 250, 762, 238, 40, 10); g.fill();
      g.fillStyle = "#fff"; g.fillText("🏏 " + sp.name + " " + sp.runs + " (" + sp.balls + ")   " + np.name + " " + np.runs, W - 22, 788); }
    if (banner && now - banner.at < banner.dur) {
      var k = (now - banner.at) / banner.dur, sc = k < 0.15 ? 0.4 + k / 0.15 * 0.6 : 1, al = k > 0.8 ? (1 - k) / 0.2 : 1;
      g.save(); g.globalAlpha = al; g.translate(360, 470); g.scale(sc, sc);
      g.fillStyle = "#fff3b0"; g.beginPath(); for (var i = 0; i < 24; i++) { var a = i * Math.PI / 12, r = i % 2 ? 80 : 120; g.lineTo(Math.cos(a) * r * 1.8, Math.sin(a) * r * 0.75); } g.closePath(); g.fill(); g.strokeStyle = banner.col; g.lineWidth = 5; g.stroke();
      g.fillStyle = banner.col; g.font = "900 60px system-ui,sans-serif"; g.textAlign = "center"; g.lineWidth = 6; g.strokeStyle = "#fff"; g.strokeText(banner.t, 0, 14); g.fillText(banner.t, 0, 14);
      if (banner.sub) { g.font = "800 18px system-ui,sans-serif"; g.fillStyle = "#3a2a08"; g.fillText(banner.sub, 0, 50); }
      g.restore();
    }
    if (prompt) { var left = Math.max(0, prompt.until - now); g.fillStyle = "rgba(0,0,0,.6)"; rr(190, 520, 340, 86, 16); g.fill(); g.fillStyle = "#4ecdc4"; g.font = "900 30px system-ui,sans-serif"; g.textAlign = "center";
      g.fillText("TAKE DRS?", 360, 556); g.fillStyle = "#fff"; g.font = "700 15px system-ui,sans-serif"; g.fillText(T[prompt.who].name + ": press DRS (" + Math.ceil(left) + ")", 360, 588); }
    if (st === "appeal" && appealWin && bowlT().human) { g.fillStyle = "rgba(0,0,0,.55)"; rr(210, 520, 300, 60, 16); g.fill(); g.fillStyle = "#ffeb3b"; g.font = "900 26px system-ui,sans-serif"; g.textAlign = "center"; g.fillText("HOWZAT?", 360, 560); }
    if (review) drawReview();
    particles.forEach(function (p) { g.fillStyle = p.c; g.fillRect(p.x, p.y, 6, 4); });
    g.textAlign = "left";
  }
  function drawReview() {
    var k = (now - review.at) / 5.2, x = 110, y = 210, w = 500, h = 330, d = review.d, r = d.review || { type: "edge", edge: d.truth };
    g.fillStyle = "#111"; rr(x - 10, y - 10, w + 20, h + 20, 18); g.fill(); g.fillStyle = "#1b2838"; rr(x, y, w, h, 10); g.fill();
    g.fillStyle = "#d0213a"; g.fillRect(x, y, w, 34); g.fillStyle = "#fff"; g.font = "800 16px system-ui,sans-serif"; g.textAlign = "left"; g.fillText("📺 THIRD UMPIRE · REVIEW: " + d.kind.toUpperCase(), x + 14, y + 23);
    g.textAlign = "right"; g.fillText((k * 5.2 < 4.2 ? "SLOW MOTION" : "DECISION…"), x + w - 14, y + 23); g.textAlign = "left";
    var ix = x + 20, iy = y + 50, iw = w - 40, ih = h - 70;
    if (r.type === "lbw") {
      // ball tracking, seen from above: pitching, impact, wickets
      g.fillStyle = "#c9a86d"; g.fillRect(ix + iw * 0.3, iy, iw * 0.4, ih); g.fillStyle = "rgba(60,140,255,.35)"; g.fillRect(ix + iw * 0.5 - 18, iy, 36, ih);
      var mx = function (xx) { return ix + iw * 0.5 + xx * 110; }, my = function (zz) { return iy + 20 + (20 - zz) / 20 * (ih - 40); };
      var u = clamp(k / 0.8, 0, 1), pts = [[0.35, 19], [r.xp, r.zp], [r.xi, 0.6], [r.xw, 0]];
      g.strokeStyle = "#ff3b30"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(mx(pts[0][0]), my(pts[0][1]));
      var segs = [[0, 1, 0.45], [1, 2, 0.8], [2, 3, 1]]; segs.forEach(function (sgm) { var a = pts[sgm[0]], b = pts[sgm[1]], lim = sgm[2], start = sgm === segs[0] ? 0 : segs[segs.indexOf(sgm) - 1][2];
        if (u <= start) return; var f2 = clamp((u - start) / (lim - start), 0, 1); g.lineTo(mx(a[0] + (b[0] - a[0]) * f2), my(a[1] + (b[1] - a[1]) * f2)); }); g.stroke(); g.lineCap = "butt";
      g.fillStyle = "#fff"; [-0.11, 0, 0.11].forEach(function (sx) { g.fillRect(mx(sx) - 2, my(0) - 2, 4, 10); });
      var marks = [["PITCHING", r.pitchedIn ? "IN LINE" : "OUTSIDE LEG", r.pitchedIn, 0.45], ["IMPACT", r.impactIn ? "IN LINE" : "OUTSIDE", r.impactIn, 0.8], ["WICKETS", r.hitting ? "HITTING" : "MISSING", r.hitting, 1]];
      marks.forEach(function (m, i) { if (u < m[3]) return; var bx = ix + iw - 150, by = iy + 10 + i * 58; g.fillStyle = m[2] ? "#1e9a4b" : "#d0213a"; rr(bx, by, 140, 48, 8); g.fill(); g.fillStyle = "#fff"; g.font = "700 12px system-ui,sans-serif"; g.fillText(m[0], bx + 10, by + 18); g.font = "900 16px system-ui,sans-serif"; g.fillText(m[1], bx + 10, by + 38); });
    } else if (r.type === "edge") {
      // the sound graph from the stump microphone, as the ball passes the bat
      g.strokeStyle = "#3a4a5e"; g.lineWidth = 1; for (var gx = 0; gx <= 10; gx++) { g.beginPath(); g.moveTo(ix + gx * iw / 10, iy); g.lineTo(ix + gx * iw / 10, iy + ih); g.stroke(); }
      g.strokeStyle = "#4ecdc4"; g.lineWidth = 2.5; g.beginPath(); var n = Math.floor(clamp(k / 0.8, 0, 1) * 200);
      for (var i = 0; i <= n; i++) { var xx = ix + i * iw / 200, amp = 6 + Math.random() * 6; if (r.edge && Math.abs(i - 110) < 4) amp = 95 - Math.abs(i - 110) * 18; g.lineTo(xx, iy + ih / 2 + Math.sin(i * 1.7) * amp * (Math.random() < 0.5 ? 1 : -1)); } g.stroke();
      g.strokeStyle = "rgba(255,255,255,.7)"; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(ix + 110 * iw / 200, iy); g.lineTo(ix + 110 * iw / 200, iy + ih); g.stroke(); g.setLineDash([]);
      g.fillStyle = "#fff"; g.font = "700 13px system-ui,sans-serif"; g.fillText("BALL PASSES THE BAT", ix + 110 * iw / 200 + 6, iy + 16);
      if (k > 0.8) { g.fillStyle = r.edge ? "#1e9a4b" : "#d0213a"; rr(ix + iw - 210, iy + ih - 54, 200, 44, 8); g.fill(); g.fillStyle = "#fff"; g.font = "900 18px system-ui,sans-serif"; g.fillText(r.edge ? "SPIKE: BAT TOUCHED IT" : "FLAT: NO EDGE", ix + iw - 200, iy + ih - 26); }
    } else {
      // the crease, zoomed in, frame by frame
      var frameN = Math.min(8, Math.floor(clamp(k / 0.8, 0, 1) * 8)), lx = ix + iw * 0.55, short = r.margin;
      g.fillStyle = "#c9a86d"; g.fillRect(ix, iy, iw, ih); g.fillStyle = "#fff"; g.fillRect(lx - 3, iy, 6, ih);
      var batTip = lx - short * 160 - (8 - frameN) * 30 * (short > 0 ? 0.6 : 1); g.strokeStyle = "#e7c27d"; g.lineWidth = 16; g.lineCap = "round"; g.beginPath(); g.moveTo(batTip - 150, iy + ih * 0.35); g.lineTo(batTip, iy + ih * 0.62); g.stroke(); g.lineCap = "butt";
      g.fillStyle = "#fff"; g.font = "700 13px system-ui,sans-serif"; g.fillText("FRAME " + frameN + " / 8", ix + 10, iy + 20); g.fillText("CREASE", lx + 8, iy + ih - 12);
      if (frameN >= 8) { g.fillStyle = "#c0392b"; g.beginPath(); g.arc(lx + 40, iy + ih * 0.3, 10, 0, 7); g.fill(); g.fillStyle = "#fff"; g.fillText("BAILS OFF", lx + 56, iy + ih * 0.3 + 5);
        g.fillStyle = short > 0 ? "#d0213a" : "#1e9a4b"; rr(ix + 10, iy + ih - 54, 230, 44, 8); g.fill(); g.fillStyle = "#fff"; g.font = "900 17px system-ui,sans-serif"; g.fillText(short > 0 ? "BAT IS SHORT OF THE LINE" : "BAT IS SAFELY IN", ix + 20, iy + ih - 26); }
    }
  }

  /* ---------- controls ---------- */
  function drawButtons() {
    var bowling = !!inn && bowlT().human, batting = !!inn && batT().human;
    $("cm-bowl-who").textContent = inn ? bowlT().name + (bowlT().human ? "" : " (computer)") : "";
    $("cm-bat-who").textContent = inn ? batT().name + (batT().human ? "" : " (computer)") : "";
    [].forEach.call(document.querySelectorAll("[data-dt]"), function (b) { b.setAttribute("aria-pressed", String(b.dataset.dt === dtype)); });
    $("cm-drs").hidden = !(prompt && T[prompt.who].human);
    $("cm-drs").textContent = prompt ? "📺 DRS: " + T[prompt.who].name : "📺 DRS";
    $("cm-howzat").classList.toggle("glow", st === "appeal" && bowling);
    document.querySelector(".cm-g.bowl").classList.toggle("off", !bowling); document.querySelector(".cm-g.bat").classList.toggle("off", !batting);
    $("cm-aim").textContent = ["Leg side ➡➡", "Leg side ➡", "Straight ⬆", "Off side ⬅", "Off side ⬅⬅"][aim + 2];
  }
  function act(name) {
    if (!inn || ["setup", "toss", "bowler", "break", "result"].indexOf(st) >= 0) return;
    var bowling = bowlT().human, batting = batT().human;
    switch (name) {
      case "left": if (bowling && st === "ready") line = clamp(line + 0.15, -1.0, 1.6); break;
      case "right": if (bowling && st === "ready") line = clamp(line - 0.15, -1.0, 1.6); break;
      case "type+": case "type-": if (bowling && st === "ready") { var ts = ["fast", "swing", "spin"], i = ts.indexOf(dtype); dtype = ts[(i + (name === "type+" ? 1 : 2)) % 3]; len = null; arrangeField(); fieldNote(); drawButtons(); } break;
      case "bowl": if (bowling) bowl(); break;
      case "throw": if (bowling) throwBtn(); break;
      case "appeal": if (bowling) appeal(); break;
      case "aimL": if (batting && ["ready", "runup", "delivery"].indexOf(st) >= 0) { aim = Math.min(2, aim + 1); drawButtons(); } break;
      case "aimR": if (batting && ["ready", "runup", "delivery"].indexOf(st) >= 0) { aim = Math.max(-2, aim - 1); drawButtons(); } break;
      case "hit": if (batting) hit(); break;
      case "map": showMap = !showMap; break;
      case "view": use3D = !use3D; try { localStorage.setItem("oow-cricket-3d", use3D ? "1" : "0"); } catch (e) {}
        if (use3D && !D3 && window.Cricket3D) { D3 = window.Cricket3D.init(cv); if (!D3) use3D = false; } else if (D3) { if (use3D) D3.show(); else D3.hide(); } qSig = ""; break;
      case "yes": if (batting) startRun(); break;
      case "no": if (batting) stopRun(); break;
      case "drsBat": if (prompt && prompt.who === inn.bat && batting) takeDRS(inn.bat); break;
      case "drsBowl": if (prompt && prompt.who === 1 - inn.bat && bowling) takeDRS(1 - inn.bat); break;
    }
  }
  [].forEach.call(document.querySelectorAll("[data-act]"), function (b) { b.addEventListener("pointerdown", function (e) { e.preventDefault(); act(b.dataset.act); }); b.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); act(b.dataset.act); } }); });
  [].forEach.call(document.querySelectorAll("[data-dt]"), function (b) { b.addEventListener("click", function () { if (inn && bowlT().human && st === "ready") { dtype = b.dataset.dt; len = null; arrangeField(); fieldNote(); drawButtons(); } }); });
  $("cm-drs").addEventListener("click", function () { if (prompt) takeDRS(prompt.who); });
  var KEYS = { m: "map", a: "left", d: "right", w: "type+", s: "type-", " ": "bowl", e: "throw", q: "appeal", r: "drsBowl", ArrowLeft: "aimL", ArrowRight: "aimR", Enter: "hit", ArrowUp: "yes", ArrowDown: "no", Shift: "drsBat" };
  document.addEventListener("keydown", function (e) {
    if (/INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || "")) return;
    if ((e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest("button")) return;
    var a = KEYS[e.key] || KEYS[(e.key || "").toLowerCase()]; if (!a || !inn || st === "setup" || st === "result" || st === "toss" || st === "bowler" || st === "break") return;
    var r = cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    e.preventDefault(); if (!e.repeat) act(a);
  });
  cv.addEventListener("pointerdown", function (e) {
    if (!inn) return; var r = cv.getBoundingClientRect(), sx = (e.clientX - r.left) / r.width * W, sy = (e.clientY - r.top) / r.height * H, p = ground(sx, sy);
    if (bowlT().human && st === "ready" && p && p.z > 1.5 && p.z < 12 && Math.abs(p.x) < 3) { line = clamp(p.x, -1.0, 1.6); len = clamp(p.z, 2.5, 9.5); sfx("click"); return; }
    if (batT().human && st === "delivery") hit();
  });
  K.muteButton($("cm-tools"));
  setupScreen(); drawButtons(); say("Pick your teams and jersey colours, then go to the coin toss.");
  requestAnimationFrame(frame);
})();
