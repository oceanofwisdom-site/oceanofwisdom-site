/* Kids' Corner: road safety. */
(function () {
  var K = Kids;
  var Q = [["The traffic light is red. What should cars do?", "Stop", ["Stop", "Go", "Go faster"]], ["The traffic light is green. What can cars do?", "Go", ["Go", "Stop", "Turn round"]],
    ["Where is the safest place to cross the road?", "At a zebra crossing", ["At a zebra crossing", "Between parked cars", "On a bend"]], ["What should you do before you cross?", "Look both ways", ["Look both ways", "Run fast", "Close your eyes"]],
    ["What should you wear on a bicycle or scooter?", "A helmet", ["A helmet", "A party hat", "Nothing"]], ["What should you wear in a car?", "A seat belt", ["A seat belt", "Sunglasses", "A scarf"]],
    ["Where should you walk if there is no footpath?", "Facing the traffic, at the edge", ["Facing the traffic, at the edge", "In the middle of the road", "With your back to the traffic"]],
    ["You want to cross with a grown-up. What do you do?", "Hold their hand", ["Hold their hand", "Run ahead", "Wait behind a car"]]];
  K.quiz({ box: "rs-quiz", rounds: 8, make: function (r) { var q = Q[r % Q.length];
    return { prompt: "🚦 " + q[0], answer: q[1], choices: K.shuffle(q[2].slice()).map(function (x) { return { label: x, value: x }; }), explain: "The safe answer is: " + q[1] + "." }; } });
  K.muteButton(K.$("rs-tools"));
})();
