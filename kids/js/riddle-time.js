/* Riddle Time: read the riddle and pick the picture that answers it. The riddles were written for this page. */
(function () {
  var K = Kids;
  // [riddle, answer, three wrong answers]
  var R = [
    ["I have a long trunk and big flappy ears. Who am I?", "🐘", ["🦒", "🐅", "🐒"]],
    ["I have a shell on my back and I walk very slowly. Who am I?", "🐢", ["🐇", "🐎", "🐕"]],
    ["I have eight arms and I live in the sea. Who am I?", "🐙", ["🐟", "🦀", "🐬"]],
    ["I croak, I jump, and I live near a pond. Who am I?", "🐸", ["🐍", "🐦", "🐌"]],
    ["I look like a horse, but I have black and white stripes. Who am I?", "🦓", ["🐄", "🐐", "🐆"]],
    ["I buzz from flower to flower and make honey. Who am I?", "🐝", ["🦋", "🐜", "🐞"]],
    ["I say moo and give milk. Who am I?", "🐄", ["🐐", "🐖", "🐑"]],
    ["I have a very long neck and eat leaves from tall trees. Who am I?", "🦒", ["🐘", "🐪", "🦘"]],
    ["I carry my baby in a pouch and I hop. Who am I?", "🦘", ["🐇", "🐨", "🐒"]],
    ["I spread my long, beautiful tail feathers out wide like a fan. Who am I?", "🦚", ["🦆", "🐓", "🦉"]],
    ["I shine in the sky in the day and keep you warm. What am I?", "☀️", ["🌙", "⭐", "☁️"]],
    ["I fall from the clouds and make puddles. What am I?", "🌧️", ["❄️", "🌈", "🌪️"]],
    ["I come out after the rain, with seven colours in a bow. What am I?", "🌈", ["☀️", "⛅", "🌙"]],
    ["You light me on Diwali and I glow with a little flame. What am I?", "🪔", ["💡", "🔦", "🕯️"]],
    ["I have hands but no fingers, and I tell you the time. What am I?", "🕰️", ["📱", "📺", "📻"]],
    ["I have pages but I am not a tree. You read me. What am I?", "📖", ["🍃", "🖼️", "📦"]],
    ["I have four legs and a back, but I cannot walk. You sit on me. What am I?", "🪑", ["🐕", "🛏️", "🚪"]],
    ["I have black and white keys, but I open no doors. You play music on me. What am I?", "🎹", ["🔑", "🥁", "🎺"]],
    ["I have two wheels and pedals. You ride me to school. What am I?", "🚲", ["🚗", "🛺", "🚂"]],
    ["I have three wheels and I carry people around the town. What am I?", "🛺", ["🚲", "🚌", "✈️"]],
    ["I fly high with wings, but I am not a bird. People sit inside me. What am I?", "✈️", ["🚁", "🚀", "🦅"]],
    ["I am full of holes, but I can still soak up water. What am I?", "🧽", ["🧺", "🪣", "🥄"]],
    ["When you look at me, you see your own face. What am I?", "🪞", ["🖼️", "🪟", "📷"]],
    ["I am yellow and curved, and you peel me before you eat me. What am I?", "🍌", ["🍎", "🍇", "🥕"]],
    ["I am green outside, red inside, and full of black seeds. What am I?", "🍉", ["🍎", "🥝", "🍒"]],
    ["I am orange, long and crunchy, and I grow under the ground. What am I?", "🥕", ["🌽", "🍌", "🍆"]],
    ["I am cold and white. Children roll me into a big ball to make a snowman. What am I?", "❄️", ["☁️", "🧊", "🍚"]],
    ["I have a tail and you fly me high in the sky on a string. What am I?", "🪁", ["🎈", "✈️", "🐦"]],
    ["The more of me you make, the more you leave behind. What am I?", "👣", ["🏠", "🎒", "🍪"]],
    ["I am the colour of grass and leaves. Which colour am I?", "🟢", ["🔴", "🔵", "🟡"]],
    ["I am the colour of a ripe tomato. Which colour am I?", "🔴", ["🟢", "🟣", "🔵"]],
    ["Add me to myself and you get 10. Which number am I?", "5", ["4", "6", "10"]],
    ["I am the number of days in a week. Which number am I?", "7", ["5", "6", "10"]],
    ["I am the number of sides of a triangle. Which number am I?", "3", ["4", "2", "5"]]
  ];
  var order = K.shuffle(R);
  K.quiz({ box: "rt-quiz", rounds: 10, make: function (r) {
    var q = order[r % order.length];
    return { prompt: "🤔 " + q[0], answer: q[1], choices: K.shuffle([q[1]].concat(q[2])).map(function (e) { return { label: e, value: e }; }),
      praise: "Yes! The answer is " + q[1] + ".", explain: "The answer is " + q[1] + "." };
  } });
  K.muteButton(K.$("rt-tools"));
})();
