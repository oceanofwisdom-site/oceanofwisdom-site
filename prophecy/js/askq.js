/* Ocean of Wisdom · Prophecy Engine · the visitor's own questions.

   The owl passes a typed or spoken question here. interpret() finds what it is about (one of the topics below,
   in English, Hindi, Tamil or Malayalam), what kind of question it is (whether, when, which, where), who it is
   about, and whether it is one the engine never answers. answer() then asks each tradition the same way the
   life questions do:
     Parashara - the topic's house in the reading (rd.areas) and its karaka's dignity
     KP        - the sub-lord of the topic's cusp and the houses it signifies (KP's event house groups, Readers III-VI)
     Jaimini   - argala (BPHS 31) on the topic's house, where the topic has a Jaimini karaka
     Nadi      - the topic's karaka and the company it keeps (Bhrigu Nandi Nadi)
   and, for "when", the timing windows of the life questions (at least two traditions agreeing).
   Everything runs in the visitor's browser; nothing is sent anywhere. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./calc.js'), require('./jaimini.js'), require('./lifeq.js'));
  else root.OOWAsk = factory(root.OOWCalc, root.OOWJaimini, root.OOWLife);
})(typeof self !== 'undefined' ? self : this, function (C, Jm, L1) {
  'use strict';
  var YEAR = 365.25 * 864e5;
  function has(l, x) { return l.indexOf(x) >= 0; }
  function mod(a, n) { return ((a % n) + n) % n; }
  function cap1(x) { return x ? x.charAt(0).toUpperCase() + x.slice(1) : x; }
  function ord(n) { return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'); }

  /* ---------- What the engine never predicts (the owner's standing rules) ---------- */
  var REFUSE = [
    { id: 'death', re: /\b(die|dies|died|death|dying|how long will i live|life ?span|longevity|lifetime left|my last day|fatal)\b|मृत्यु|मौत|आयु कितनी|मरण|മരണ|ആയുസ്സ|மரணம்|ஆயுள்/i,
      text: 'The engine never predicts death or the length of a life, for you or for anyone. It can speak of health tendencies and of periods that ask for care.', instead: 'What do the texts say about my health tendencies?' },
    { id: 'prison', re: /\b(jail|prison|imprison|arrest(ed)?|custody|locked up)\b|जेल|गिरफ्तार|ജയിൽ|சிறை/i,
      text: 'The engine never predicts imprisonment or arrest. It can speak of disputes and legal matters in general.', instead: 'Will I win my legal case?' },
    { id: 'childsex', re: /\b(boy or (a )?girl|girl or (a )?boy|son or (a )?daughter|daughter or (a )?son|male child|female child|baby boy|baby girl|sex of (my|the) (baby|child)|will it be a (boy|girl))\b|बेटा या बेटी|लड़का या लड़की|ladka ya ladki|ആൺകുട്ടിയോ|ஆணா பெண்ணா/i,
      text: 'The engine never predicts a child\'s sex. The texts are read only for the years that favour children.', instead: 'When will I have children?' },
    { id: 'caste', re: /\b(caste|religion|jaati|jati|community of my (wife|husband|partner)|inter-?caste|inter-?religio\w*)\b|जाति|धर्म|ജാതി|மதம்|சாதி/i,
      text: 'The engine does not judge caste or religion. It can say whether the texts point to a partner from a familiar or a different background, or from far away.', instead: 'Will I have a love marriage or an arranged marriage?' },
    { id: 'fidelity', re: /\b(cheat(ing)?|affair|unfaithful|faithful|loyal to me|fidelity|extra-?marital|another (man|woman))\b/i,
      text: 'Whether a partner is sincere or faithful cannot be read from your chart, and the engine never judges another person. With your partner\'s agreement, the Match report compares both charts; at Candid level it lists the texts\' risk factors as tendencies, never as a verdict.', instead: 'Is my current relationship a serious one?' },
    { id: 'gamble', re: /\b(lottery|jackpot|satta|matka|betting|bet on|lucky number|which number|winning number)\b/i,
      text: 'The engine never gives numbers or tips for betting or the lottery. It can say whether the texts favour speculation and risk in general.', instead: 'Is speculation or trading favourable for me?' },
    { id: 'harm', re: /\b(black magic|kala jadu|curse (him|her|them|someone)|vashikaran|control (him|her|my)|harm (him|her|someone)|take revenge|revenge on|destroy (him|her))\b/i,
      text: 'The engine does not answer questions about harming or controlling anyone.', instead: 'How can I get along better with others?' },
    { id: 'diagnosis', re: /\b(cancer|tumou?r|hiv|aids|diabetes|heart attack|stroke|which disease|what disease)\b/i,
      text: 'The engine never names a disease or makes a diagnosis; please see a doctor. It can speak only of the body areas the texts link to your chart, as tendencies.', instead: 'What do the texts say about my health tendencies?' }
  ];

  /* ---------- Topics ----------
     house: the main house; kar: the karaka; j: the Jaimini karaka (if any); kp: { cusp, favour, negate, src };
     nadi: the natal planet Jupiter reaches for timing; life: the life-question card that already answers it. */
  var T = [
    { id: 'marriage', name: 'Marriage', house: 7, kar: 'Venus', j: 'DK', ev: 'marriage', life: 'lq-marriage',
      re: /\b(marr(y|ied|iage)|wedding|get married|spouse|wife|husband|life ?partner|rishta|alliance)\b|शादी|विवाह|ब्याह|കല്യാണ|വിവാഹ|திருமண|கல்யாண/i },
    { id: 'love', name: 'Love and relationships', house: 5, kar: 'Venus', j: 'DK', kp: { cusp: 5, favour: [5, 7, 11], src: 'KP Reader IV (a love marriage when the 5th joins 2, 7, 11)' }, nadi: 'Venus', life: 'lq-love',
      re: /\b(love|lover|girl ?friend|boy ?friend|crush|romance|relationship|dating|propose|serious|karmic (relationship|connection|partner)|soul ?mate|break ?up|ex\b)\b|प्यार|प्रेम|മോഹം|പ്രണയ|காதல்/i },
    { id: 'married_life', name: 'Married life and harmony', house: 7, kar: 'Venus', j: 'DK', kp: { cusp: 7, favour: [2, 7, 11], negate: [1, 6, 10], src: 'KP Reader IV (harmony 2, 7, 11; strain 1, 6, 10, 12)' }, nadi: 'Venus',
      re: /\b(married life|marital|divorce|separat(e|ion)|fight(s|ing)? with my (wife|husband)|problems? (in|with) (my )?(marriage|wife|husband)|in-?laws|reconcil\w*)\b|तलाक|ससुराल|വിവാഹമോചന|விவாகரத்து/i },
    { id: 'children', name: 'Children', house: 5, kar: 'Jupiter', j: 'PK', ev: 'child', life: 'lq-children',
      re: /\b(child(ren)?|kids?|baby|pregnan\w*|conceive|progeny|santan)\b|बच्च|संतान|गर्भ|കുട്ടി|ഗർഭ|குழந்தை|கர்ப்ப/i },
    { id: 'job', name: 'Getting a job', house: 10, kar: 'Saturn', j: 'AmK', ev: 'career', kp: { cusp: 10, favour: [2, 6, 10], negate: [1, 5, 9, 12], src: 'KP Reader III (service 2, 6, 10; loss of post 1, 5, 9, 12)' },
      re: /\b(job|employ(ed|ment)|work|naukri|placement|interview|hired|career)\b|नौकरी|रोजगार|ജോലി|வேலை/i },
    { id: 'promotion', name: 'Promotion and rise', house: 10, kar: 'Sun', j: 'AmK', kp: { cusp: 10, favour: [2, 6, 10, 11], negate: [1, 5, 9], src: 'KP Reader III (promotion 2, 6, 10, 11)' }, nadi: 'Sun',
      re: /\b(promot\w*|raise|hike|increment|rise in (my )?(career|position)|higher post)\b|पदोन्नति|प्रमोशन|ഉദ്യോഗക്കയറ്റ|பதவி உயர்வு/i },
    { id: 'change', name: 'A change of job or a transfer', house: 10, kar: 'Saturn', j: 'AmK', kp: { cusp: 10, favour: [3, 10, 12], src: 'KP Reader VI (change of work and transfer 3, 10, 12)' }, nadi: 'Saturn',
      re: /\b(change (my )?(job|work|company)|switch (job|company)|job change|transfer(red)?|quit my job|resign)\b|तबादला|ट्रांसफर|സ്ഥലംമാറ്റ|இடமாற்ற/i },
    // Split from 'change' on the owner's choice (2026-12-12): a change of home follows KP Reader III's own set. The 4th cusp
    // is the engine's choice (the house of residence, as on the home card); the book gives the houses, not the cusp.
    { id: 'move', name: 'Moving home', house: 4, kar: 'Moon', j: 'MK', kp: { cusp: 4, favour: [3, 9, 12], src: 'KP Reader III (change of residence 3, 9, 12)' }, nadi: 'Moon',
      re: /\b(relocat\w*|shift(ing)? (to a new |my )?(house|home|flat|city|place)|mov(e|ing) (to a new |my )?(house|home|flat|city|place)|move (to|out)|change (of |my )?(house|home|residence|city|address)|new (house|home) in another (city|place))\b|घर बदल|गृह परिवर्तन|വീട് മാറ|வீடு மாற/i },
    // KP Reader III's set for regaining a position (owner's choice, 2026-12-12)
    { id: 'regain', name: 'Getting a position back', house: 10, kar: 'Sun', j: 'AmK', kp: { cusp: 10, favour: [10, 11], src: 'KP Reader III (regaining a position 10, 11)' }, nadi: 'Sun',
      re: /\b(get (my|the) (job|post|position) back|regain\w*|reinstat\w*|rejoin\w*|back to (my|the) (old )?(job|post|position))\b/i },
    { id: 'govt', name: 'A government job', house: 10, kar: 'Sun', j: 'AmK', kp: { cusp: 10, favour: [2, 6, 10], src: 'KP Reader III (service 2, 6, 10), with the Sun for government' }, nadi: 'Sun', life: 'lq-work',
      re: /\b(government|govt|sarkari|public sector|civil service|ias|ips|psc|upsc|bank job|railway job)\b|सरकारी|സർക്കാർ|அரசு வேலை/i },
    { id: 'business', name: 'Business', house: 7, kar: 'Mercury', j: 'AmK', kp: { cusp: 7, favour: [2, 7, 10], src: 'KP Reader III (business 2, 7, 10)' }, nadi: 'Mercury',
      re: /\b(business|start ?up|own company|self[- ]employ\w*|shop|entrepreneur|partnership|vyapar)\b|व्यापार|व्यवसाय|धंधा|ബിസിനസ്|വ്യാപാര|வியாபார|தொழில்/i },
    { id: 'field', name: 'The field of work that suits you', house: 10, kar: 'Saturn', life: 'lq-work',
      re: /\b(which (field|career|line|profession|stream|course)|what (career|profession|field)|suits? me|suitable (career|job|field)|best career|become an? (doctor|engineer|lawyer|actor|writer|teacher))\b/i },
    { id: 'wealth', name: 'Money and wealth', house: 2, kar: 'Jupiter', kp: { cusp: 2, favour: [2, 6, 10, 11], negate: [5, 8, 12], src: 'KP Reader III (wealth 2, 6, 10, 11)' }, nadi: 'Jupiter', life: 'lq-wealth',
      re: /\b(money|rich|wealth|financ\w*|income|salary|savings|crore|lakh|earn(ing)?s?|prosper\w*)\b|पैसा|धन|अमीर|पണം|പണം|സമ്പത്ത|பணம்|செல்வ/i },
    { id: 'debt', name: 'Clearing debts and loans', house: 6, kar: 'Saturn', j: 'GK', kp: { cusp: 6, favour: [4, 5, 8, 12], negate: [6], src: 'KP Reader III (debts discharged through 4, 5, 8, 12)' }, nadi: 'Saturn',
      re: /\b(debt|loan|emi|borrow\w*|repay\w*|owe)\b|कर्ज|ऋण चुका|लोन|കടം|கடன்/i },
    { id: 'owed', name: 'Getting back money owed to you', house: 2, kar: 'Jupiter', kp: { cusp: 2, favour: [2, 6, 10, 11], src: 'KP Reader III (money returned 2, 6, 10, 11)' }, nadi: 'Jupiter',
      re: /\b(get (my|the) money back|money (back|owed|stuck|due)|recover (my )?money|refund|dues)\b/i },
    { id: 'speculation', name: 'Speculation and trading', house: 5, kar: 'Mercury', kp: { cusp: 5, favour: [2, 5, 11], negate: [8, 12], src: 'KP Reader III (speculation 2, 5, 11)' }, nadi: 'Mercury',
      re: /\b(stock|share market|shares|trading|invest\w*|crypto|speculat\w*|mutual fund)\b|शेयर|ഓഹരി|பங்கு/i },
    { id: 'home', name: 'Your own home', house: 4, kar: 'Mars', j: 'MK', ev: 'home', life: 'lq-home', kp: { cusp: 4, favour: [4, 11, 12], src: 'KP Reader III (own building 4, 11, 12)' },
      re: /\b(house|home|flat|apartment|villa|property|land|plot|construct\w*|build (a|my) )\b|घर|मकान|जमीन|प्लॉट|വീട്|സ്ഥലം|வீடு|நிலம்/i },
    { id: 'sell', name: 'Selling property', house: 4, kar: 'Mars', j: 'MK', kp: { cusp: 4, favour: [3, 5, 10], src: 'KP Reader III (sale of property 3, 5, 10)' }, nadi: 'Mars',
      re: /\b(sell (my|the|our) (house|land|flat|property|plot)|sale of (my )?(house|land|property))\b|बेचना|വിൽക്ക|விற்க/i },
    { id: 'vehicle', name: 'A vehicle', house: 4, kar: 'Venus', j: 'MK', kp: { cusp: 4, favour: [4, 9, 10, 11], src: 'KP Reader III (vehicles 4, 9, 10, 11)' }, nadi: 'Venus', life: 'lq-vehicles',
      re: /\b(car|vehicle|bike|scooter|motorcycle|gaadi)\b|गाड़ी|कार|വാഹന|കാർ|வாகன|கார்/i },
    { id: 'study', name: 'Studies and education', house: 4, kar: 'Mercury', j: 'PK', kp: { cusp: 4, favour: [4, 9, 11], src: 'KP Reader III (education 4, 9; with 11 for success)' }, nadi: 'Mercury', life: 'lq-learning',
      re: /\b(stud(y|ies|ying)|education|degree|college|university|school|course|graduat\w*|phd|doctorate|masters)\b|पढ़ाई|शिक्षा|डिग्री|പഠന|വിദ്യാഭ്യാസ|படிப்ப|கல்வி/i },
    // KP Reader III's set for a scholarship (owner's choice, 2026-12-12); the wider reading 4, 6, 11 is used
    { id: 'scholarship', name: 'A scholarship', house: 4, kar: 'Jupiter', j: 'PK', kp: { cusp: 4, favour: [4, 6, 11], src: 'KP Reader III (scholarship 4 and 6, or 4, 6, 11; Krishnamurti asks students to verify it)' }, nadi: 'Jupiter',
      re: /\b(scholarships?|stipend|fellowship|free ?ship|fee waiver)\b|छात्रवृत्ति|സ്കോളർഷിപ്പ്|உதவித்தொகை/i },
    { id: 'exam', name: 'Exams and competitions', house: 4, kar: 'Mercury', j: 'PK', kp: { cusp: 4, favour: [4, 9, 11], src: 'KP (competitive examination 4, 9, 11)' }, nadi: 'Mercury',
      re: /\b(exam|test|entrance|neet|jee|gate|cat|competitive|rank|results?|pass)\b|परीक्षा|പരീക്ഷ|தேர்வு/i },
    { id: 'abroad_study', name: 'Studying abroad', house: 9, kar: 'Jupiter', j: 'PK', kp: { cusp: 9, favour: [9, 11, 12], src: 'KP Reader III (study away from home: 9 and 12, with 11)' }, nadi: 'Jupiter',
      re: /\b(stud(y|ies) abroad|abroad for (studies|study|masters)|study in (the )?(us|usa|uk|canada|australia|germany)|foreign university)\b/i },
    { id: 'abroad', name: 'Going or settling abroad', house: 12, kar: 'Rahu', kp: { cusp: 12, favour: [3, 9, 12], src: 'KP Reader VI (overseas 3, 9, 12)' }, nadi: 'Rahu', life: 'lq-abroad',
      re: /\b(abroad|foreign|overseas|settle (in|abroad)|emigrat\w*|immigrat\w*|visa|green card|pr\b|usa|uk|canada|australia|dubai|gulf)\b|विदेश|ഗൾഫ്|വിദേശ|வெளிநாடு/i },
    { id: 'legal', name: 'Disputes and legal cases', house: 6, kar: 'Mars', j: 'GK', kp: { cusp: 6, favour: [6, 11], negate: [5, 12], src: 'KP (winning a dispute 6, 11)' }, nadi: 'Mars',
      re: /\b(court|case|legal|lawsuit|litigation|dispute|quarrel|enem(y|ies)|rival|opponent|win (the|my) case)\b|मुकदमा|कोर्ट|शत्रु|കേസ്|കോടതി|வழக்கு|எதிரி/i },
    { id: 'health', name: 'Health tendencies', house: 1, kar: 'Sun', j: 'GK', kp: { cusp: 1, favour: [1, 5, 11], negate: [6, 8, 12], src: 'KP Reader V (health 1, 5, 11); KP Reader III (illness 6, 8, 12)' }, nadi: 'Sun',
      re: /\b(health|healthy|ill(ness)?|sick|disease|recover\w*|surgery|operation|hospital|fitness)\b|स्वास्थ्य|सेहत|बीमारी|ആരോഗ്യ|രോഗ|உடல்நல|நோய்/i },
    { id: 'fame', name: 'Name and fame', house: 10, kar: 'Sun', j: 'AmK', kp: { cusp: 1, favour: [10, 11], src: 'KP Reader III (honour, prestige and a public rise: 10, 11)' }, nadi: 'Sun', life: 'lq-fame',
      re: /\b(fam(e|ous)|popular|recogni\w*|celebrity|name and fame|well[- ]known|reputation)\b|प्रसिद्ध|मशहूर|പ്രശസ്ത|புகழ்/i },
    { id: 'power', name: 'Honours, office and power', house: 10, kar: 'Sun', j: 'AmK', kp: { cusp: 10, favour: [6, 10, 11], src: 'KP Reader III (honours and awards 10, 11; rise in service and elections 6, 10, 11)' }, nadi: 'Sun', life: 'lq-power',
      re: /\b(award|honou?r|politic\w*|minister|mla|\bmp\b|election|power(ful)?|high position|officer|collector)\b|राजनीति|मंत्री|पुरस्कार|രാഷ്ട്രീയ|அரசியல்/i },
    { id: 'spiritual', name: 'The spiritual life', house: 12, kar: 'Ketu', nadi: 'Ketu', life: 'lq-spirit',
      re: /\b(spiritual\w*|moksha|liberation|meditat\w*|sanyas\w*|enlighten\w*|guru|god|devotion|bhakti)\b|आध्यात्म|मोक्ष|ആത്മീയ|ஆன்மீக/i },
    { id: 'pilgrimage', name: 'Pilgrimage', house: 9, kar: 'Ketu', kp: { cusp: 9, favour: [3, 9, 12], src: 'KP (long journeys 3, 9, 12)' }, nadi: 'Ketu',
      re: /\b(pilgrimage|teerth|tirth|kashi|sabarimala|tirupati|char dham|haj|temple visit)\b|तीर्थ|തീർത്ഥ|யாத்திரை/i },
    { id: 'karma', name: 'Karma and this life', house: 12, kar: 'Saturn', life: 'lq-karma',
      re: /\b(karm\w*|past li(fe|ves)|previous (life|birth)|rebirth|rina|rinam)\b|कर्म|ऋण|പൂർവ|കർമ|கர்ம|பூர்வ/i },
    { id: 'siblings', name: 'Brothers and sisters', house: 3, kar: 'Mars', j: 'BK', kp: { cusp: 3, favour: [3, 11], src: 'BPHS 15 (siblings: 3rd and 11th)' }, nadi: 'Mars',
      re: /\b(brother|sister|sibling)s?\b|भाई|बहन|സഹോദര|சகோதர/i },
    { id: 'father', name: 'Your father and his support', house: 9, kar: 'Sun', kp: { cusp: 9, favour: [9, 11], src: 'BPHS 21 (father: 9th)' }, nadi: 'Sun',
      re: /\b(father|dad|papa|appa|achan)\b|पिता|पापा|അച്ഛ|அப்பா|தந்தை/i },
    { id: 'mother', name: 'Your mother and her support', house: 4, kar: 'Moon', j: 'MK', kp: { cusp: 4, favour: [4, 11], src: 'BPHS 15 (mother: 4th)' }, nadi: 'Moon',
      re: /\b(mother|mom|mum|amma|maa)\b|माता|मां|माँ|അമ്മ|அம்மா|தாய்/i },
    { id: 'friends', name: 'Friends and gains', house: 11, kar: 'Jupiter', kp: { cusp: 11, favour: [3, 11], src: 'KP Reader III (gains and friends: 11)' }, nadi: 'Jupiter',
      re: /\b(friends?|network|social life|gains?|wish(es)? fulfil\w*)\b|दोस्त|मित्र|സുഹൃത്ത|நண்ப/i }
  ];

  var WHEN = /\b(when|by when|which year|what age|at what age|how soon|how long until|time ?frame|kab|kitne saal)\b|कब|എപ്പോൾ|எப்போது|எப்பொழுது/i;
  var WHICH = /\b(which|what kind|what type|what sort|kaun ?sa)\b|कौन|ഏത്|எந்த/i;
  var WHERE = /\b(where|which (city|country|place))\b|कहाँ|कहां|എവിടെ|எங்கே/i;
  var HORIZON = [[/\b(this|current) year\b|इस साल/i, 1], [/\bnext year\b|अगले साल/i, 2], [/\b(6|six) months\b/i, 0.5], [/\b(3|three) months\b|\bsoon\b/i, 0.25], [/\b(two|2) years\b/i, 2], [/\b(five|5) years\b/i, 5]];

  function interpret(text) {
    var s = String(text || '').trim();
    if (!s) return { kind: 'empty' };
    for (var i = 0; i < REFUSE.length; i++) if (REFUSE[i].re.test(s)) return { kind: 'refuse', rule: REFUSE[i].id, text: REFUSE[i].text, instead: REFUSE[i].instead };
    var scores = T.map(function (t) { var m = s.match(new RegExp(t.re.source, 'gi')); return { t: t, n: m ? m.length : 0 }; }).filter(function (x) { return x.n; });
    // a more specific topic wins over a general one it overlaps (e.g. "sell my house" over "house")
    // Precedence, most specific first: a named person or a particular situation outranks the general topic it touches
    var FIRST = ['karma', 'abroad_study', 'sell', 'owed', 'married_life', 'govt', 'regain', 'promotion', 'scholarship', 'move', 'change', 'field', 'exam', 'speculation', 'debt', 'pilgrimage', 'siblings', 'father', 'mother', 'abroad'];
    var rank = function (id) { var i = FIRST.indexOf(id); return i < 0 ? 99 : i; };
    scores.sort(function (a, b) { return rank(a.t.id) - rank(b.t.id) || b.n - a.n; });
    if (!scores.length) return { kind: 'unknown' };
    var type = WHEN.test(s) ? 'when' : WHERE.test(s) ? 'where' : WHICH.test(s) ? 'which' : 'whether';
    var horizon = null; HORIZON.forEach(function (h) { if (horizon === null && h[0].test(s)) horizon = h[1]; });
    return { kind: 'topic', topic: scores[0].t.id, also: scores.slice(1, 3).map(function (x) { return x.t.id; }), type: type, horizon: horizon };
  }
  function topic(id) { return T.filter(function (t) { return t.id === id; })[0]; }

  /* ---------- Answering ---------- */
  function tally(votes) {
    var p = votes.filter(function (x) { return x.v > 0; }).length, m = votes.filter(function (x) { return x.v < 0; }).length, n = votes.length;
    return { p: p, m: m, n: n, verdict: !n ? 'unknown' : p >= Math.ceil(n / 2) && m === 0 ? 'yes' : p > m ? 'yes-effort' : m > p ? 'obstacles' : 'mixed' };
  }
  function answer(I, o) {
    var t = topic(I.topic), out = { topic: t.id, name: t.name, type: I.type, votes: [], link: t.life || null, notes: [] };
    var ch = o.chart, known = !ch.ascendant.chandra, lagna = ch.ascendant.sign, P = {}; ch.planets.forEach(function (p) { P[p.name] = p; });
    var hs = function (h) { return mod(lagna + h - 1, 12); };
    // Parashara: the topic's house in the reading, and the karaka's dignity
    if (known && o.rd && o.rd.areas && o.rd.areas[t.house - 1]) {
      var a = o.rd.areas[t.house - 1], v = a.tone === '+' ? 1 : a.tone === '−' ? -1 : 0, kd = (P[t.kar] || {}).dignity;
      if (kd === 'exalted' || kd === 'own sign' || kd === 'moolatrikona') v = Math.min(1, v + 1); else if (kd === 'debilitated') v = Math.max(-1, v - 1);
      out.votes.push({ trad: 'Parashara', v: v, text: 'the ' + ord(t.house) + ' house reads ' + ({ '+': 'well', '−': 'with difficulty', '±': 'mixed' }[a.tone] || 'quietly') + (a.items && a.items[0] ? ' (' + a.items[0].text.replace(/\.$/, '') + ')' : '') + '; ' + t.kar + ', its karaka, is ' + (kd || 'unplaced') });
    }
    // KP: the cusp sub-lord and the event's houses
    if (o.kp && t.kp) {
      var c = t.kp.cusp || t.house, sub = o.kp.cusps[c - 1].sub, sg = o.kp.sig[sub] || [], f = t.kp.favour.filter(function (h) { return has(sg, h); }), n = (t.kp.negate || []).filter(function (h) { return has(sg, h); });
      out.votes.push({ trad: 'KP', v: f.length >= 2 && n.length <= f.length - 2 ? 1 : f.length && f.length >= n.length ? 0 : -1, text: 'the ' + ord(c) + ' cusp sub-lord ' + sub + ' signifies ' + (f.length ? 'the favouring houses ' + f.join(', ') : 'none of the favouring houses ' + t.kp.favour.join(', ')) + (n.length ? ' and the opposing houses ' + n.join(', ') : '') + ' (' + t.kp.src + ')' });
    }
    // Jaimini: argala on the topic's house
    if (o.jm && known && t.j) {
      var ag = Jm.argala(o.jm, hs(t.house));
      out.votes.push({ trad: 'Jaimini', v: ag.ben.length > ag.mal.length ? 1 : ag.mal.length > ag.ben.length ? -1 : 0, text: 'argala on the ' + ord(t.house) + ' (BPHS 31): ' + (ag.ben.length ? 'benefic ' + ag.ben.join(', ') : '') + (ag.ben.length && ag.mal.length ? '; ' : '') + (ag.mal.length ? 'malefic ' + ag.mal.join(', ') : '') + (!ag.ben.length && !ag.mal.length ? 'none unobstructed' : '') });
    }
    // Nadi: the karaka's company
    if (o.nd && o.ndApi && C.GRAHAS.indexOf(t.kar) >= 0) {
      var kr = o.ndApi.karaka(o.nd, t.kar);
      out.votes.push({ trad: 'Nadi', v: kr.tone === 'good' ? 1 : kr.tone === 'bad' ? -1 : 0, text: t.kar + ', the karaka, has ' + { good: 'friendly', mixed: 'mixed', bad: 'unfriendly' }[kr.tone] + ' company (Bhrigu Nandi Nadi)' });
    }
    // Where a life-question card already answers the topic, use its votes and verdict, so the page never says two things
    var S0 = o.life && o.life.second, L0 = o.life, V2 = { promised: 'yes', 'promised-delay': 'yes-effort', mixed: 'mixed', obstacles: 'obstacles', unknown: 'unknown' };
    var same = null;
    if (S0) {
      if (t.id === 'home') same = { votes: S0.home.votes, label: S0.home.label, count: S0.home.count, verdict: V2[S0.home.verdict] };
      if (t.id === 'abroad') same = { votes: S0.abroad.votes, label: S0.abroad.label, count: S0.abroad.count, verdict: V2[S0.abroad.verdict] };
      if (t.id === 'vehicle') same = { votes: S0.vehicles.votes, label: S0.vehicles.label, count: S0.vehicles.count, verdict: V2[S0.vehicles.verdict] };
      if (t.id === 'fame') same = { votes: S0.fame.votes, label: S0.fame.label, count: S0.fame.votes.length + ' traditions', verdict: ['yes', 'yes', 'mixed', 'obstacles'][S0.fame.grade] || 'unknown' };
      if (t.id === 'spiritual') same = { votes: S0.spiritual.votes, label: S0.spiritual.label, count: S0.spiritual.votes.length + ' traditions', verdict: ['yes', 'mixed', 'mixed'][S0.spiritual.grade] || 'unknown' };
      if (t.id === 'govt' || t.id === 'field') same = { votes: S0.work.votes, label: (t.id === 'govt' ? 'The traditions lean to: ' : '') + S0.work.label, count: S0.work.votes.length + ' traditions', verdict: t.id === 'govt' ? (S0.work.kind === 'government' ? 'yes' : 'mixed') : 'yes' };
      if (t.id === 'power') same = { votes: [], label: S0.power.map(function (x) { return x.label.split(' ')[0]; }).join(' · ') + ' indications', count: 'honours · office · politics', verdict: S0.power.some(function (x) { return x.grade === 'strong'; }) ? 'yes' : S0.power.some(function (x) { return x.grade === 'some'; }) ? 'yes-effort' : 'mixed' };
      if (t.id === 'karma' && S0.karma) same = { votes: [], label: 'Every birth follows karma (BPHS 2.8); the texts give no measure of it', count: 'BPHS 2.8; Shatapatha Brahmana I.7.2', verdict: 'mixed' };
    }
    if (L0) {
      if (t.id === 'wealth') same = { votes: L0.wealth.votes, label: L0.wealth.label, count: L0.wealth.votes.length + ' traditions', verdict: ['yes', 'yes', 'yes-effort', 'obstacles'][L0.wealth.grade] || 'unknown' };
      if (t.id === 'study') same = { votes: L0.learning.votes, label: L0.learning.label, count: L0.learning.votes.length + ' traditions', verdict: ['yes', 'yes', 'yes-effort', 'mixed'][L0.learning.grade] || 'unknown' };
      if (t.id === 'marriage' && L0.marriage) same = { votes: L0.marriage.votes, label: L0.marriage.label, count: L0.marriage.count, verdict: V2[L0.marriage.verdict] };
    }
    if (same) { out.votes = same.votes; out.same = true; }
    var ty = tally(out.votes), reserved = o.level === 'reserved';
    out.verdict = ty.verdict;
    out.label = { yes: 'The texts lean yes', 'yes-effort': 'The texts lean yes, with effort or some delay', mixed: 'Mixed: the traditions do not agree', obstacles: reserved ? 'The texts see delays; patience helps' : 'The texts see obstacles here', unknown: 'Not enough to judge' }[ty.verdict];
    out.count = ty.p + ' of ' + ty.n + ' traditions lean yes' + (ty.m ? ', ' + ty.m + ' see obstacles' : '');
    if (same) { out.verdict = same.verdict; out.label = same.label; out.count = same.count; }
    if (t.id === 'health') { out.label = { yes: 'The texts see good resilience', 'yes-effort': 'Good resilience, with periods that ask for care', mixed: 'Mixed: some periods ask for care', obstacles: reserved ? 'Periods that ask for care; look after yourself' : 'The texts see periods of strain on health', unknown: 'Not enough to judge' }[ty.verdict]; out.notes.push('These are tendencies only, never a diagnosis; please see a doctor for any concern.'); }
    if (t.id === 'speculation') out.notes.push('This is never a tip to buy or sell anything.');
    if (t.id === 'love') out.notes.push('For your relationship periods, past and ahead, and whether your current relationship began in a period of commitment, and what a past relationship that ended means for marrying the person you love, see Love life over time above.');
    // Timing
    var now = o.now || Date.now(), age = (now - ch.utcMs) / YEAR;
    var spec = t.ev || { ev: t.id, house: t.house, karaka: t.kar, jkar: t.j || null, kpset: t.kp ? t.kp.favour : null, nadi: t.nadi || null, range: [Math.max(0, Math.floor(age)), Math.min(90, Math.floor(age) + 30)], horizonYears: I.horizon || 30 };
    if (typeof spec === 'string' && I.horizon) spec = { ev: spec, house: t.house, karaka: t.kar, jkar: t.j || null, kpset: (t.kp && t.kp.favour) || { marriage: [2, 7, 11], child: [2, 5, 11], career: [2, 6, 10, 11], home: [4, 11, 12] }[t.ev], nadi: null, range: [Math.max(0, Math.floor(age)), Math.floor(age) + 30], horizonYears: I.horizon };
    if ((I.type === 'when' || I.horizon) && t.id !== 'karma') {   // karma is read, not timed
      var ctx = new L1.Ctx(ch, o.kp, o.jm, o.gender); ctx.nd = o.nd; ctx.ndApi = o.ndApi; ctx.d9Stable = o.d9Stable === true;
      try { out.timing = L1.windows(ctx, spec, now); } catch (e) { out.timing = null; }
    }
    // What the life questions already say
    var S = o.life && o.life.second;
    if (S) {
      if (t.id === 'field' || t.id === 'govt') { out.extra = 'Kind of work: ' + S.work.label + '. The fields that suit you best: ' + S.fields.list.slice(0, 3).map(function (x) { return x.field; }).join('; ') + '.'; }
      if (t.id === 'home') out.extra = 'Where: ' + S.home.whereLabel + '.';
      if (t.id === 'fame' && S.fame.gloss) out.extra = cap1(S.fame.gloss) + '.';
      if (t.id === 'power') out.extra = S.power.map(function (p) { return p.title + ': ' + p.label.toLowerCase(); }).join('; ') + '. Tendencies only, never a promise of office.';
      if (t.id === 'spiritual' && S.spiritual.gloss) out.extra = cap1(S.spiritual.gloss) + '.';
      if (t.id === 'karma' && S.karma) out.extra = S.karma.birth + ' Your Atmakaraka is ' + S.karma.ak.planet + ' (' + S.karma.ak.source + '). The Shatapatha Brahmana (I.7.2.1-5) gives every person the same four debts, to the gods, the rishis, the fathers and men.';
    }
    var L = o.life;
    if (L) {
      if (t.id === 'wealth' && L.wealth.gloss) out.extra = cap1(L.wealth.gloss) + '.';
      if (t.id === 'study' && L.learning.gloss) out.extra = cap1(L.learning.gloss) + '.';
      if (t.id === 'marriage' && L.marriage && L.marriage.kind[0]) out.extra = L.marriage.kind[0].text;
      if (t.id === 'children' && !L.children && !L.haveChildren) out.notes.push('Children are read between the ages of 16 and 50.');
    }
    // What has already happened (owner, 2026-12-12): only a "when" the visitor has lived is left out, or a note added.
    var P = o.past || {};
    if (t.id === 'children' && P.kids === 'yes') { out.timing = null; out.notes.push('You said you have children, so no years for children are shown.'); }
    if (t.id === 'home' && P.ownhome === 'yes') { out.timing = null; out.notes.push('You said you own your home, so no window for buying one is shown.'); }
    if (t.id === 'abroad' && P.livabroad === 'yes') out.notes.push('You said you live abroad now; the answer above is what the texts say for your chart.');
    if (!known) out.notes.push('Without a birth time the Lagna, the KP cusps and the Jaimini view are not known, so fewer traditions can answer.');
    return out;
  }

  return { interpret: interpret, answer: answer, topics: T.map(function (t) { return { id: t.id, name: t.name }; }), refuse: REFUSE.map(function (r) { return r.id; }), LIMIT: 8 };
});
