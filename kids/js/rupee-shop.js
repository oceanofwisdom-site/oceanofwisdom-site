/* Rupee shop: pay the exact price with coins and notes. The money is drawn simply by this page; it is not a copy of real Indian money. */
(function () {
  var K = Kids, ITEMS = [["🥭", "a mango"], ["🍌", "a banana"], ["🥥", "a coconut"], ["🍞", "bread"], ["🥛", "milk"], ["✏️", "a pencil"], ["📒", "a notebook"], ["🎈", "a balloon"], ["🍦", "an ice cream"], ["🧃", "juice"]];
  var MONEY = [1, 2, 5, 10, 20, 50], max = 20, price, paid, it;
  function coin(v, parent, small) { var b = K.el("button", { type: "button", class: "kids-chip", "aria-label": "₹" + v }, parent, "₹" + v); b.style.minWidth = small ? "52px" : "70px"; b.style.fontWeight = "700";
    if (v >= 10) { b.style.borderRadius = "8px"; b.style.background = v === 10 ? "#e8d0a8" : v === 20 ? "#cfe8b8" : "#c8d8f0"; } else { b.style.borderRadius = "50%"; b.style.background = "#e8e2d0"; b.style.minHeight = "60px"; } return b; }
  function round() { it = ITEMS[K.rint(0, ITEMS.length - 1)]; price = K.rint(2, max); paid = []; draw(); K.msg("Pay exactly ₹" + price + " for " + it[1] + ". Tap the coins and notes."); }
  function draw() { var sum = paid.reduce(function (a, b) { return a + b; }, 0); K.$("rs-item").textContent = it[0] + "  ₹" + price; K.$("rs-sum").textContent = "You have given ₹" + sum;
    var tray = K.$("rs-paid"); tray.innerHTML = ""; paid.forEach(function (v, k) { var b = coin(v, tray, true); b.setAttribute("aria-label", "Take back ₹" + v); b.addEventListener("click", function () { paid.splice(k, 1); draw(); }); }); }
  var wallet = K.$("rs-wallet"); function fillWallet() { wallet.innerHTML = ""; MONEY.forEach(function (v) { if (v > max && v > 20) return; coin(v, wallet).addEventListener("click", function () { paid.push(v); K.click(); draw(); }); }); } fillWallet();
  K.$("rs-pay").addEventListener("click", function () { var sum = paid.reduce(function (a, b) { return a + b; }, 0);
    if (sum === price) { K.good(); var s = (K.best("rupee-shop") || 0) + 1; K.best("rupee-shop", s); K.$("rs-score").textContent = s; K.msg("Thank you! Exactly ₹" + price + ". Here is " + it[1] + " " + it[0] + "!"); if (s % 5 === 0) { K.cheer(); K.stars(3); } setTimeout(round, 1600); }
    else if (sum < price) { K.bad(); K.msg("That is ₹" + sum + ". You need ₹" + (price - sum) + " more."); } else { K.bad(); K.msg("That is ₹" + sum + ", too much by ₹" + (sum - price) + ". Tap a coin in the tray to take it back."); } });
  K.$("rs-score").textContent = K.best("rupee-shop") || 0;
  [].forEach.call(document.querySelectorAll("[data-max]"), function (x) { x.addEventListener("click", function () { max = +x.getAttribute("data-max"); [].forEach.call(document.querySelectorAll("[data-max]"), function (y) { y.setAttribute("aria-pressed", String(y === x)); }); fillWallet(); round(); }); });
  K.muteButton(K.$("rs-tools")); round();
})();
