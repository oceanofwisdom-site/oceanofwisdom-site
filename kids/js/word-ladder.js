/* Word Ladder: change just one letter at a time to climb from one word to another. Find the missing step. */
(function () {
  var K = Kids;
  var LADDERS = [["cat", "cot", "dot", "dog"], ["hen", "pen", "pin", "pig"], ["map", "cap", "cup", "pup"], ["bed", "red", "rod", "rot", "rat"], ["fan", "man", "mat", "hat"],
    ["box", "fox", "fog", "dog"], ["pin", "pan", "can", "cap"], ["top", "tap", "cap", "cup"], ["bee", "see", "sea", "tea"], ["log", "dog", "dig", "pig"], ["sun", "bun", "but", "bat"],
    ["cow", "how", "hot", "hat"], ["big", "bag", "bat", "cat"], ["fish", "dish", "wish", "wash"], ["cake", "lake", "like", "bike"], ["ring", "sing", "song", "long"], ["milk", "mild", "mind", "kind"], ["cold", "hold", "hole", "pole"]];
  var WORDS = ("cat cot dot dog hen pen pin pig map cap cup pup bed red rod rot rat fan man mat hat box fox fog pan can top tap bee see sea tea log dig sun bun but bat cow how hot big bag "
    + "bit sit sat hit hop mop pop pot pet net nut cut hut hug bug mug rug run ran van ten tin win bin bus bud mud mad bad dad sad had ham jam yam wet jet get got lot not nod hid lid kid "
    + "fish dish wish wash cake lake like bike bake make rake ring sing song long king wing milk mild mind kind cold hold hole pole mole gold told bold sold fold wind find bind line lime mine fine").split(" ");
  function one(a, b) { if (a.length !== b.length || a === b) return false; var d = 0; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d === 1; }
  var order = K.shuffle(LADDERS);
  K.quiz({ box: "wl-quiz", rounds: 10, make: function (r) {
    var L = order[r % order.length], m = K.rint(1, L.length - 2), ans = L[m], prev = L[m - 1], next = L[m + 1];
    var bad = K.shuffle(WORDS.filter(function (w) { return w.length === ans.length && w !== ans && (one(w, prev) || one(w, next)) && !(one(w, prev) && one(w, next)) && L.indexOf(w) < 0; })).slice(0, 3);
    while (bad.length < 3) { var w = K.pick(WORDS.filter(function (x) { return x.length === ans.length && x !== ans && L.indexOf(x) < 0 && bad.indexOf(x) < 0 && !(one(x, prev) && one(x, next)); }), 1)[0]; if (!w) break; bad.push(w); }
    return { prompt: "Change one letter at a time to go from " + L[0].toUpperCase() + " to " + L[L.length - 1].toUpperCase() + ". Which word is the missing step?", answer: ans,
      choices: K.shuffle([ans].concat(bad)).map(function (w) { return { label: w.toUpperCase(), value: w }; }),
      extra: function (box) { var lad = K.el("div", { class: "wl-ladder" }, box); L.slice().reverse().forEach(function (w, i) { var real = L.length - 1 - i; K.el("div", { class: "wl-rung" + (real === m ? " gap" : "") }, lad, real === m ? "? ? ?".slice(0, ans.length * 2 - 1) : w.toUpperCase()); }); },
      praise: "Yes! " + prev.toUpperCase() + " → " + ans.toUpperCase() + " → " + next.toUpperCase() + ": one letter changes each time.",
      explain: "The missing step is " + ans.toUpperCase() + ": it is one letter different from " + prev.toUpperCase() + " and from " + next.toUpperCase() + "." };
  } });
  K.muteButton(K.$("wl-tools"));
})();
