/*
 * Ocean of Wisdom owl guide
 * A small talking owl that guides visitors through the whole site, typing and speaking in their own language.
 * Costs nothing to run: no server, no API key, no account.
 *  - Reads every page of the site itself (same site only), the first time a visitor opens it,
 *    and keeps what it read in that visitor's browser for 3 days. Nothing is sent anywhere.
 *  - Answers with the passage from the site that fits the question, and a link to that section.
 *  - Offers a guided tour of the site and an "On this page" list of sections.
 *  - Speaks with the voices built into the visitor's phone or computer (Web Speech API).
 *  - Listens with the browser's speech recognition where the browser has it (Chrome, Safari, Samsung Internet).
 *  - Where the browser has built-in AI (desktop Chrome), it also translates and can write short answers
 *    from the site's own passages, still free and on the visitor's own device.
 * Add to any page with a script tag whose src is /owl-guide.js and the defer attribute (see README).
 */
(function () {
  "use strict";
  if (window.__owlGuideLoaded) return;
  window.__owlGuideLoaded = true;

  var SITE = "https://www.oceanofwisdom.site";

  /* ---------- What the owl knows: the site's pages ---------- */
  var PAGES = [
    { t: "Surya Siddhanta Calendar", u: "/calendar/", d: "Panchanga, nakshatras, planetary positions and astronomical cycles.", k: "calendar panchanga panchang nakshatra tithi astronomy planets sun moon festival date पंचांग नक्षत्र तिथि ज्योतिष पञ्चाङ्ग പഞ്ചാംഗം നക്ഷത്രം பஞ்சாங்கம் நட்சத்திரம் పంచాంగం ಪಂಚಾಂಗ পঞ্জিকা" },
    { t: "Surya Siddhanta Engine", u: "/surya-siddhanta.html", d: "Sun, Moon and tithi by the classical method, beside modern astronomy.", k: "surya siddhanta sun moon tithi classical astronomy सूर्य सिद्धांत सिद्धान्त सूर्य സൂര്യസിദ്ധാന്തം சூரிய சித்தாந்தம்" },
    { t: "All tools", u: "/tools.html", d: "Land, construction, electricity, solar, water, carbon and ancient maths tools in one place.", k: "tools tool calculator converter land gaj cent bigha acre construction bricks cement electricity bill solar carbon water trees fuel trip amount words lakh crore abacus soroban टूल कैलकुलेटर गज बीघा बिजली सोलर ഉപകരണങ്ങൾ கருவிகள் ఉపకరణాలు" },
    { t: "Aryabhata's Kuttaka Solver", u: "/tools/aryabhatas-kuttaka.html", d: "Solve a·x ≡ b (mod m), with every solution verified.", k: "kuttaka aryabhata number theory congruence modulo maths math आर्यभट कुट्टक गणित ആര്യഭട ஆரியபட்டா గణితం" },
    { t: "Śulbasūtra Geometry", u: "/tools/sulbasutra-geometry.html", d: "Right-triangle altar geometry: diagonal, area, perimeter.", k: "sulbasutra shulba sulba geometry triangle altar pythagoras शुल्बसूत्र ज्यामिति ज्यामितीय ജ്യാമിതി வடிவியல் రేఖాగణితం" },
    { t: "Rainwater Harvesting", u: "/tools/rainwater-harvesting.html", d: "Model runoff, storage and days of demand covered.", k: "rainwater rain harvesting water tank roof storage वर्षा जल पानी संचयन മഴവെള്ളം വെള്ളം மழைநீர் நீர் వర్షపు నీరు ಮಳೆ ನೀರು বৃষ্টির জল" },
    { t: "Babylonian Base-60", u: "/tools/babylonian-base-60.html", d: "Convert to and from the sexagesimal system.", k: "babylon babylonian base 60 sexagesimal mesopotamia बेबीलोन" },
    { t: "Maya Long Count", u: "/tools/maya-long-count.html", d: "Gregorian dates and the Maya Long Count.", k: "maya mayan long count mesoamerica माया" },
    { t: "Julian ↔ Gregorian Calendar", u: "/tools/julian-gregorian-calendar.html", d: "Watch the calendar gap grow across centuries.", k: "julian gregorian calendar dates history जूलियन ग्रेगोरियन" },
    { t: "Archimedes' Lever", u: "/tools/archimedes-lever.html", d: "Balance a load by the law of the lever.", k: "archimedes lever physics mechanics greek आर्किमिडीज़ लीवर" },
    { t: "World Economic Power & Development Explorer", u: "/world-economic-power.html", d: "Economic change across regions and centuries, 1100 to 2100.", k: "economy economic gdp development history countries wealth अर्थव्यवस्था आर्थिक സമ്പദ്‌വ്യവസ്ഥ பொருளாதாரம் ఆర్థిక" },
    { t: "World Ancient Languages & Living Scripts", u: "/world-ancient-languages.html", d: "Language families, writing systems and living scripts of the world.", k: "language languages script scripts sanskrit tamil writing alphabet brahmi भाषा लिपि संस्कृत ഭാഷ ലിപി மொழி எழுத்து భాష లిపి ಭಾಷೆ ভাষা" },
    { t: "Millennial Sustainable Building Simulator", u: "/millennial-building-simulator.html", d: "Building materials, climate, roofs and embodied carbon.", k: "building house architecture sustainable materials green construction mud bamboo भवन घर निर्माण വീട് கட்டிடம் ఇల్లు" },
    { t: "Environmental Studies & Industrial Microbiology", u: "/environmental-industrial-microbiology.html", d: "From ancient fermentation to synthetic biology, with a mini bioprocess lab.", k: "microbiology microbes bacteria fermentation environment biology yeast सूक्ष्मजीव पर्यावरण किण्वन സൂക്ഷ്മജീവി நுண்ணுயிர் సూక్ష్మజీవులు" },
    { t: "Metallurgy & Minerals Through Time", u: "/metallurgy-minerals.html", d: "How metals are won from rock, refined and alloyed, with gold-purity labs.", k: "metal metals metallurgy gold silver copper iron steel minerals alloy धातु सोना लोहा ലോഹം സ്വർണം உலோகம் தங்கம் లోహం బంగారం" },
    { t: "Healing Traditions of the World", u: "/healing-traditions.html", d: "Ayurveda, Siddha, Unani, Chinese and modern medicine, with notes on evidence.", k: "healing medicine ayurveda siddha unani homeopathy health herbal yoga आयुर्वेद चिकित्सा औषधि ആയുർവേദം சித்த மருத்துவம் ఆయుర్వేదం ಆಯುರ್ವೇದ আয়ুর্বেদ" },
    { t: "World Music Lab", u: "/world-music-scales.html", d: "A live harmonium tuned to ten traditions, with an ear-training game.", k: "music música musica musique musik музыка 音乐 音楽 scales raga harmonium sa re ga ma pann melody संगीत राग സംഗീതം രാഗം இசை ராகம் సంగీతం ಸಂಗೀತ সংগীত" },
    { t: "The Pilgrimage Atlas", u: "/sacred-india-pilgrimage-map.html", d: "A map of sacred sites of seven traditions across India.", k: "pilgrimage atlas map sacred sites temple temples mosque church gurdwara shrine dargah varanasi kashi tirth yatra तीर्थ यात्रा मंदिर मन्दिर मस्जिद गुरुद्वारा नक्शा वाराणसी काशी തീർത്ഥ ക്ഷേത്രം ഭൂപടം யாத்திரை கோயில் கோவில் வரைபடம் தீர்த்த తీర్థ ఆలయం గుడి ದೇವಾಲಯ ತೀರ್ಥ মন্দির তীর্থ" },
    { t: "Hinduism", u: "/hinduism.html", d: "Sanatana Dharma: rishis, Vedas, darśanas and sacred geography.", k: "hindu hinduism sanatana dharma veda vedas upanishad rishi हिन्दू हिंदू सनातन धर्म वेद ഹിന്ദു വേദം இந்து வேதம் హిందూ వేదం ಹಿಂದೂ হিন্দু" },
    { t: "Buddhism", u: "/buddhism.html", d: "The Buddha, the path, and the places of awakening.", k: "buddha buddhism buddhist dhamma bodh gaya बुद्ध बौद्ध ബുദ്ധ புத்தர் பௌத்தம் బుద్ధ ಬುದ್ಧ বুদ্ধ" },
    { t: "Jainism", u: "/jainism.html", d: "The Jinas, ahimsa, and the hill-temple pilgrimages.", k: "jain jainism mahavira tirthankara ahimsa जैन महावीर अहिंसा ജൈന சமணம் జైన ಜೈನ জৈন" },
    { t: "Sikhism", u: "/sikhism.html", d: "The Gurus, the Granth, and the great gurdwaras.", k: "sikh sikhism guru nanak granth gurdwara golden temple सिख गुरु नानक ਸਿੱਖ ਗੁਰੂ ਗੁਰਦੁਆਰਾ സിഖ് சீக்கியம் సిక్కు" },
    { t: "Islam", u: "/islam.html", d: "The Prophet, the Qur'an, and India's dargahs and mosques.", k: "islam muslim quran prophet mosque masjid dargah sufi इस्लाम मुस्लिम कुरान इस्लाम اسلام قرآن مسجد ഇസ്ലാം இஸ்லாம் ఇస్లాం" },
    { t: "Christianity", u: "/christianity.html", d: "Jesus, the Gospels, and India's ancient churches.", k: "christian christianity jesus christ church bible gospel ईसाई यीशु चर्च ക്രിസ്ത്യൻ ക്രിസ്തു പള്ളി கிறிஸ்தவம் இயேசு క్రైస్తవ" },
    { t: "Zoroastrianism", u: "/zoroastrianism.html", d: "Zarathustra, Ahura Mazda, and the Parsi fire temples.", k: "zoroastrian zoroastrianism parsi zarathustra ahura mazda fire temple पारसी जरथुस्त्र പാഴ്സി பார்சி" },
    { t: "Who Am I?", u: "/who-am-i.html", d: "Aham Brahmasmi, the Ruh, Imago Dei: the self behind every thought.", k: "self who am i soul atman atma identity mind आत्मा मैं कौन हूँ ആത്മാവ് ഞാൻ ആര് ஆன்மா நான் யார் ఆత్మ నేను ఎవరు আত্মা" },
    { t: "What is Truth?", u: "/what-is-truth.html", d: "Sat, Al-Haqq, Aletheia, Emet, Asha: the real and the apparent.", k: "truth sat real reality haqq सत्य सच സത്യം உண்மை సత్యం ಸತ್ಯ সত্য" },
    { t: "What is Bliss?", u: "/what-is-bliss.html", d: "Ananda, Sukha, beatitude: the joy that is the soul's own nature.", k: "bliss joy happiness ananda sukha आनंद आनन्द सुख ആനന്ദം சந்தோஷம் ஆனந்தம் ఆనందం আনন্দ" },
    { t: "What is All This?", u: "/what-is-all-this.html", d: "Brahman, the Tao, Ein Sof, Sunyata: the one reality behind all.", k: "reality universe brahman tao god creation cosmos ब्रह्म ब्रह्मांड ईश्वर ബ്രഹ്മം பிரம்மம் బ్రహ్మం" },
    { t: "Am I Connected?", u: "/am-i-connected.html", d: "Tat Tvam Asi, dependent origination: the self, others and the whole.", k: "connected connection unity oneness interdependence एकता संबंध ഐക്യം ஒற்றுமை ఐక్యత" },
    { t: "I Am That", u: "/i-am-that.html", d: "Tat Tvam Asi: the identity of the self and the absolute.", k: "non duality nonduality advaita tat tvam asi i am that अद्वैत तत्त्वमसि അദ്വൈതം அத்வைதம் అద్వైతం" },
    { t: "Ancient Water Engineering", u: "/ancient-water-engineering.html", d: "Dholavira, stepwells and reservoirs.", k: "water engineering stepwell baoli dholavira reservoir dam tank sluice ஏரி குளம் மதகு बावड़ी जल धोलावीरा जलाशय കുളം நீர் கிணறு బావి" },
    { t: "Architectural Marvels", u: "/architectural-marvels.html", d: "Temples and monuments: the geometry and mechanics behind them.", k: "architecture monument monuments temple design vastu स्थापत्य वास्तु वास्तुकला वास्तुशिल्प വാസ്തു கட்டிடக்கலை వాస్తు" },
    { t: "Ancient Cosmology", u: "/ancient-cosmology.html", d: "How civilisations mapped the cosmos.", k: "cosmology cosmos stars universe sky ancient astronomy खगोल ब्रह्मांड आकाश प्रपंच പ്രപഞ്ചം பிரபஞ்சம் విశ్వం" },
    { t: "Lapis Lazuli & Ancient Trade", u: "/lapis-lazuli.html", d: "The blue stone that linked Badakhshan to Egypt and Sumer.", k: "lapis lazuli trade gem stone silk route badakhshan व्यापार रत्न വ്യാപാരം வணிகம்" },
    { t: "Cultures of the World", u: "/cultures-of-the-world.html", d: "Countries, languages, foods and living traditions.", k: "culture cultures countries food foods festival traditions world country संस्कृति देश भोजन त्योहार സംസ്കാരം ഭക്ഷണം பண்பாடு கலாச்சாரம் உணவு సంస్కృతి ಸಂಸ್ಕೃತಿ সংস্কৃতি" },
    { t: "What's coming: sacred calendar", u: "/sacred-calendar.html", d: "Upcoming sacred days and festivals.", k: "festival festivals upcoming holy days ekadashi diwali eid christmas त्योहार पर्व उत्सव ഉത്സവം திருவிழா పండుగ ಹಬ್ಬ উৎসব" },
    { t: "About Ocean of Wisdom", u: "/about.html", d: "Who makes this site and how.", k: "about who made creator author site website परिचय" },
    { t: "Contact", u: "/contact.html", d: "Write to the site's maker.", k: "contact email message feedback संपर्क ബന്ധപ്പെടുക தொடர்பு సంప్రదించండి" }
  ];

  /* ---------- Languages and the owl's own words ---------- */
  var L = {
    en: { n: "English", b: "en-US", greet: "Hello! I'm the Ocean of Wisdom guide. Ask me anything about this site, by typing or speaking.", found: "Here's what I found for you:", none: "I couldn't find that here yet. Try the tools, the Pilgrimage Atlas or the Great Questions.", about: "Ocean of Wisdom is a free site about ancient science, sacred traditions and the cultures of the world, with tools, an atlas and essays.", thanks: "You're welcome! Happy exploring." },
    hi: { n: "हिन्दी", b: "hi-IN", greet: "नमस्ते! मैं ओशन ऑफ़ विज़डम का मार्गदर्शक हूँ। इस साइट के बारे में कुछ भी पूछिए, लिखकर या बोलकर।", found: "यह रहा जो मुझे मिला:", none: "यह अभी यहाँ नहीं मिला। टूल्स, तीर्थ एटलस या महान प्रश्न देखिए।", about: "ओशन ऑफ़ विज़डम प्राचीन विज्ञान, पवित्र परंपराओं और विश्व की संस्कृतियों पर एक मुफ़्त साइट है।", thanks: "आपका स्वागत है! खोजते रहिए।" },
    ml: { n: "മലയാളം", b: "ml-IN", greet: "നമസ്കാരം! ഞാൻ ഓഷ്യൻ ഓഫ് വിസ്ഡത്തിന്റെ വഴികാട്ടിയാണ്. ഈ സൈറ്റിനെക്കുറിച്ച് എന്തും ചോദിക്കാം, ടൈപ്പ് ചെയ്തോ സംസാരിച്ചോ.", found: "ഞാൻ കണ്ടെത്തിയത് ഇതാ:", none: "അത് ഇവിടെ ഇതുവരെ കണ്ടെത്താനായില്ല. ടൂളുകൾ, തീർത്ഥാടന അറ്റ്ലസ്, മഹത്തായ ചോദ്യങ്ങൾ എന്നിവ നോക്കൂ.", about: "പ്രാചീന ശാസ്ത്രം, പവിത്ര പാരമ്പര്യങ്ങൾ, ലോകസംസ്കാരങ്ങൾ എന്നിവയെക്കുറിച്ചുള്ള ഒരു സൗജന്യ സൈറ്റാണ് ഓഷ്യൻ ഓഫ് വിസ്ഡം.", thanks: "സന്തോഷം! തുടർന്നും പര്യവേക്ഷണം ചെയ്യൂ." },
    ta: { n: "தமிழ்", b: "ta-IN", greet: "வணக்கம்! நான் ஓஷன் ஆஃப் விஸ்டம் வழிகாட்டி. இந்தத் தளத்தைப் பற்றி எதையும் தட்டச்சு செய்தோ பேசியோ கேளுங்கள்.", found: "நான் கண்டது இதோ:", none: "அது இங்கு இன்னும் இல்லை. கருவிகள், யாத்திரை வரைபடம் அல்லது பெரும் கேள்விகளைப் பாருங்கள்.", about: "ஓஷன் ஆஃப் விஸ்டம் பண்டைய அறிவியல், புனித மரபுகள், உலகப் பண்பாடுகள் பற்றிய இலவசத் தளம்.", thanks: "மகிழ்ச்சி! தொடர்ந்து ஆராயுங்கள்." },
    te: { n: "తెలుగు", b: "te-IN", greet: "నమస్కారం! నేను ఓషన్ ఆఫ్ విజ్డమ్ మార్గదర్శిని. ఈ సైట్ గురించి ఏదైనా టైప్ చేసి లేదా మాట్లాడి అడగండి.", found: "నాకు దొరికింది ఇదిగో:", none: "అది ఇక్కడ ఇంకా లేదు. టూల్స్, తీర్థయాత్ర అట్లాస్ లేదా గొప్ప ప్రశ్నలు చూడండి.", about: "ఓషన్ ఆఫ్ విజ్డమ్ ప్రాచీన విజ్ఞానం, పవిత్ర సంప్రదాయాలు, ప్రపంచ సంస్కృతుల గురించిన ఉచిత సైట్.", thanks: "సంతోషం! అన్వేషిస్తూ ఉండండి." },
    kn: { n: "ಕನ್ನಡ", b: "kn-IN", greet: "ನಮಸ್ಕಾರ! ನಾನು ಓಷನ್ ಆಫ್ ವಿಸ್ಡಮ್ ಮಾರ್ಗದರ್ಶಿ. ಈ ಸೈಟ್ ಬಗ್ಗೆ ಏನನ್ನಾದರೂ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮಾತನಾಡಿ ಕೇಳಿ.", found: "ನನಗೆ ಸಿಕ್ಕಿದ್ದು ಇಲ್ಲಿದೆ:", none: "ಅದು ಇಲ್ಲಿ ಇನ್ನೂ ಇಲ್ಲ. ಉಪಕರಣಗಳು, ತೀರ್ಥಯಾತ್ರೆ ಅಟ್ಲಾಸ್ ಅಥವಾ ಮಹಾ ಪ್ರಶ್ನೆಗಳನ್ನು ನೋಡಿ.", about: "ಓಷನ್ ಆಫ್ ವಿಸ್ಡಮ್ ಪ್ರಾಚೀನ ವಿಜ್ಞಾನ, ಪವಿತ್ರ ಸಂಪ್ರದಾಯಗಳು ಮತ್ತು ವಿಶ್ವ ಸಂಸ್ಕೃತಿಗಳ ಕುರಿತ ಉಚಿತ ಸೈಟ್.", thanks: "ಸಂತೋಷ! ಅನ್ವೇಷಿಸುತ್ತಿರಿ." },
    bn: { n: "বাংলা", b: "bn-IN", greet: "নমস্কার! আমি ওশান অফ উইজডমের পথপ্রদর্শক। এই সাইট সম্পর্কে লিখে বা বলে যা খুশি জিজ্ঞেস করুন।", found: "আমি যা পেলাম:", none: "এটা এখানে এখনও পাইনি। টুলস, তীর্থ অ্যাটলাস বা মহান প্রশ্নগুলো দেখুন।", about: "ওশান অফ উইজডম প্রাচীন বিজ্ঞান, পবিত্র ঐতিহ্য ও বিশ্বের সংস্কৃতি নিয়ে একটি বিনামূল্যের সাইট।", thanks: "স্বাগতম! খুঁজে দেখতে থাকুন।" },
    mr: { n: "मराठी", b: "mr-IN", greet: "नमस्कार! मी ओशन ऑफ विज़डमचा मार्गदर्शक आहे. या साइटबद्दल काहीही लिहून किंवा बोलून विचारा.", found: "मला हे सापडले:", none: "हे इथे अजून सापडले नाही. टूल्स, तीर्थ अॅटलस किंवा महान प्रश्न पाहा.", about: "ओशन ऑफ विज़डम ही प्राचीन विज्ञान, पवित्र परंपरा आणि जगातील संस्कृतींबद्दलची मोफत साइट आहे.", thanks: "आपले स्वागत आहे! शोधत राहा." },
    gu: { n: "ગુજરાતી", b: "gu-IN", greet: "નમસ્તે! હું ઓશન ઓફ વિઝડમનો માર્ગદર્શક છું. આ સાઇટ વિશે લખીને કે બોલીને કંઈ પણ પૂછો.", found: "મને આ મળ્યું:", none: "તે અહીં હજી મળ્યું નથી. ટૂલ્સ, તીર્થ એટલાસ અથવા મહાન પ્રશ્નો જુઓ.", about: "ઓશન ઓફ વિઝડમ પ્રાચીન વિજ્ઞાન, પવિત્ર પરંપરાઓ અને વિશ્વની સંસ્કૃતિઓ વિશેની મફત સાઇટ છે.", thanks: "આપનું સ્વાગત છે! શોધતા રહો." },
    pa: { n: "ਪੰਜਾਬੀ", b: "pa-IN", greet: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਓਸ਼ਨ ਆਫ਼ ਵਿਜ਼ਡਮ ਦਾ ਮਾਰਗਦਰਸ਼ਕ ਹਾਂ। ਇਸ ਸਾਈਟ ਬਾਰੇ ਲਿਖ ਕੇ ਜਾਂ ਬੋਲ ਕੇ ਕੁਝ ਵੀ ਪੁੱਛੋ।", found: "ਮੈਨੂੰ ਇਹ ਮਿਲਿਆ:", none: "ਇਹ ਇੱਥੇ ਅਜੇ ਨਹੀਂ ਮਿਲਿਆ। ਟੂਲ, ਤੀਰਥ ਐਟਲਸ ਜਾਂ ਮਹਾਨ ਸਵਾਲ ਵੇਖੋ।", about: "ਓਸ਼ਨ ਆਫ਼ ਵਿਜ਼ਡਮ ਪ੍ਰਾਚੀਨ ਵਿਗਿਆਨ, ਪਵਿੱਤਰ ਪਰੰਪਰਾਵਾਂ ਅਤੇ ਸੰਸਾਰ ਦੀਆਂ ਸੰਸਕ੍ਰਿਤੀਆਂ ਬਾਰੇ ਮੁਫ਼ਤ ਸਾਈਟ ਹੈ।", thanks: "ਕੋਈ ਗੱਲ ਨਹੀਂ! ਖੋਜਦੇ ਰਹੋ।" },
    ur: { n: "اردو", b: "ur-IN", rtl: 1, greet: "آداب! میں اوشن آف وزڈم کا رہنما ہوں۔ اس سائٹ کے بارے میں لکھ کر یا بول کر کچھ بھی پوچھیں۔", found: "مجھے یہ ملا:", none: "یہ ابھی یہاں نہیں ملا۔ ٹولز، زیارت اٹلس یا عظیم سوالات دیکھیں۔", about: "اوشن آف وزڈم قدیم سائنس، مقدس روایات اور دنیا کی ثقافتوں کے بارے میں ایک مفت سائٹ ہے۔", thanks: "کوئی بات نہیں! تلاش جاری رکھیں۔" },
    ar: { n: "العربية", b: "ar-SA", rtl: 1, greet: "مرحبًا! أنا مرشد موقع أوشن أوف ويزدم. اسألني أي شيء عن هذا الموقع، كتابةً أو صوتًا.", found: "إليك ما وجدته:", none: "لم أجد ذلك هنا بعد. جرّب الأدوات أو أطلس الحج أو الأسئلة الكبرى.", about: "أوشن أوف ويزدم موقع مجاني عن العلوم القديمة والتقاليد المقدسة وثقافات العالم.", thanks: "على الرحب والسعة! استمتع بالاستكشاف." },
    es: { n: "Español", b: "es-ES", greet: "¡Hola! Soy la guía de Ocean of Wisdom. Pregúntame lo que quieras sobre este sitio, escribiendo o hablando.", found: "Esto es lo que encontré:", none: "Aún no encontré eso aquí. Prueba las herramientas, el Atlas de peregrinación o las Grandes preguntas.", about: "Ocean of Wisdom es un sitio gratuito sobre ciencia antigua, tradiciones sagradas y culturas del mundo.", thanks: "¡De nada! Disfruta explorando." },
    fr: { n: "Français", b: "fr-FR", greet: "Bonjour ! Je suis le guide d'Ocean of Wisdom. Posez-moi vos questions sur ce site, à l'écrit ou à l'oral.", found: "Voici ce que j'ai trouvé :", none: "Je n'ai pas encore trouvé cela ici. Essayez les outils, l'Atlas des pèlerinages ou les Grandes questions.", about: "Ocean of Wisdom est un site gratuit consacré aux sciences anciennes, aux traditions sacrées et aux cultures du monde.", thanks: "Avec plaisir ! Bonne exploration." },
    de: { n: "Deutsch", b: "de-DE", greet: "Hallo! Ich bin der Begleiter von Ocean of Wisdom. Frag mich alles über diese Seite, schriftlich oder per Sprache.", found: "Das habe ich gefunden:", none: "Das habe ich hier noch nicht gefunden. Probier die Werkzeuge, den Pilgeratlas oder die Großen Fragen.", about: "Ocean of Wisdom ist eine kostenlose Seite über alte Wissenschaft, heilige Traditionen und Kulturen der Welt.", thanks: "Gern geschehen! Viel Spaß beim Entdecken." },
    pt: { n: "Português", b: "pt-BR", greet: "Olá! Sou o guia do Ocean of Wisdom. Pergunte qualquer coisa sobre este site, escrevendo ou falando.", found: "Veja o que encontrei:", none: "Ainda não encontrei isso aqui. Experimente as ferramentas, o Atlas de peregrinação ou as Grandes perguntas.", about: "O Ocean of Wisdom é um site gratuito sobre ciência antiga, tradições sagradas e culturas do mundo.", thanks: "De nada! Boa exploração." },
    ru: { n: "Русский", b: "ru-RU", greet: "Здравствуйте! Я гид сайта Ocean of Wisdom. Спрашивайте о сайте что угодно, текстом или голосом.", found: "Вот что я нашёл:", none: "Пока не нашёл этого здесь. Загляните в инструменты, атлас паломничества или Великие вопросы.", about: "Ocean of Wisdom — бесплатный сайт о древней науке, священных традициях и культурах мира.", thanks: "Пожалуйста! Приятного изучения." },
    zh: { n: "中文", b: "zh-CN", greet: "你好！我是 Ocean of Wisdom 的向导。关于本站的任何问题，都可以打字或说话问我。", found: "我找到了这些：", none: "这里暂时没有找到。可以看看工具、朝圣地图或伟大的问题。", about: "Ocean of Wisdom 是一个免费网站，介绍古代科学、神圣传统和世界文化。", thanks: "不客气！祝你探索愉快。" },
    ja: { n: "日本語", b: "ja-JP", greet: "こんにちは！Ocean of Wisdom の案内役です。このサイトについて、文字でも声でも何でも聞いてください。", found: "見つかったものはこちらです：", none: "ここではまだ見つかりませんでした。ツール、巡礼アトラス、大いなる問いをご覧ください。", about: "Ocean of Wisdom は古代の科学、聖なる伝統、世界の文化を紹介する無料のサイトです。", thanks: "どういたしまして！探索をお楽しみください。" }
  };

  var THANKS = /\b(thanks|thank you|thx|gracias|merci|danke|obrigad[oa]|spasibo)\b|धन्यवाद|शुक्रिया|നന്ദി|நன்றி|ధన్యవాదాలు|ಧನ್ಯವಾದ|ধন্যবাদ|ਧੰਨਵਾਦ|شکریہ|شكرا|спасибо|谢谢|ありがとう/i;
  var ABOUT = /\b(who are you|what is this (site|website)|about (this|the) (site|website)|what can you do)\b|तुम कौन|आप कौन|ये साइट|यह साइट|നീ ആരാണ്|നിങ്ങൾ ആരാണ്|நீ யார்|நீங்கள் யார்|మీరు ఎవరు|ನೀವು ಯಾರು|আপনি কে|آپ کون|من أنت|кто ты|你是谁|あなたは誰/i;
  var HELLO = /^\s*(hi|hello|hey|namaste|namaskar|vanakkam|hola|bonjour|hallo|olá|ola|привет|здравствуйте|你好|こんにちは)\b|^\s*(नमस्ते|नमस्कार|നമസ്കാരം|ഹലോ|வணக்கம்|నమస్కారం|ನಮಸ್ಕಾರ|নমস্কার|ਸਤ ਸ੍ਰੀ ਅਕਾਲ|سلام|آداب|مرحبا)/i;
  var STOP = { the:1, a:1, an:1, is:1, are:1, what:1, how:1, me:1, about:1, tell:1, show:1, of:1, and:1, in:1, to:1, i:1, you:1, where:1, can:1, do:1, my:1, for:1, on:1, please:1, find:1, want:1, know:1, some:1, any:1, there:1, this:1, that:1, site:1, page:1, website:1 };


  /* More of the owl's words: reading the site, the tour and the page overview */
  var L2 = {
    en: ["Here's what the site says:", "This part of the site is in English:", "Let me show you around the site.", "Next", "That's the whole tour. Ask me anything!", "On this page:", "Tour the site", "On this page"],
    hi: ["साइट में यह लिखा है:", "साइट का यह भाग अंग्रेज़ी में है:", "चलिए, साइट की सैर करते हैं।", "आगे", "सैर पूरी हुई। अब कुछ भी पूछिए!", "इस पृष्ठ पर:", "साइट की सैर", "इस पृष्ठ पर"],
    ml: ["സൈറ്റിൽ പറയുന്നത് ഇതാണ്:", "സൈറ്റിന്റെ ഈ ഭാഗം ഇംഗ്ലീഷിലാണ്:", "വരൂ, സൈറ്റ് മുഴുവൻ ചുറ്റിക്കാണാം.", "അടുത്തത്", "പര്യടനം പൂർത്തിയായി. ഇനി എന്തും ചോദിക്കൂ!", "ഈ പേജിൽ:", "സൈറ്റ് ചുറ്റിക്കാണാം", "ഈ പേജിൽ"],
    ta: ["தளத்தில் சொல்லப்படுவது இதோ:", "தளத்தின் இந்தப் பகுதி ஆங்கிலத்தில் உள்ளது:", "வாருங்கள், தளத்தைச் சுற்றிப் பார்க்கலாம்.", "அடுத்து", "சுற்றுலா முடிந்தது. இனி எதையும் கேளுங்கள்!", "இந்தப் பக்கத்தில்:", "தளச் சுற்றுலா", "இந்தப் பக்கத்தில்"],
    te: ["సైట్‌లో ఇలా ఉంది:", "సైట్‌లోని ఈ భాగం ఇంగ్లీషులో ఉంది:", "రండి, సైట్ అంతా చుట్టి చూద్దాం.", "తర్వాత", "పర్యటన పూర్తయింది. ఇప్పుడు ఏదైనా అడగండి!", "ఈ పేజీలో:", "సైట్ పర్యటన", "ఈ పేజీలో"],
    kn: ["ಸೈಟ್‌ನಲ್ಲಿ ಹೀಗಿದೆ:", "ಸೈಟ್‌ನ ಈ ಭಾಗ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿದೆ:", "ಬನ್ನಿ, ಸೈಟ್ ಸುತ್ತಿ ನೋಡೋಣ.", "ಮುಂದೆ", "ಪ್ರವಾಸ ಮುಗಿಯಿತು. ಈಗ ಏನನ್ನಾದರೂ ಕೇಳಿ!", "ಈ ಪುಟದಲ್ಲಿ:", "ಸೈಟ್ ಪ್ರವಾಸ", "ಈ ಪುಟದಲ್ಲಿ"],
    bn: ["সাইটে যা লেখা আছে:", "সাইটের এই অংশ ইংরেজিতে:", "চলুন, সাইটটা ঘুরে দেখি।", "পরেরটি", "ঘোরা শেষ। এবার যা খুশি জিজ্ঞেস করুন!", "এই পাতায়:", "সাইট ঘুরে দেখুন", "এই পাতায়"],
    mr: ["साइटवर असे लिहिले आहे:", "साइटचा हा भाग इंग्रजीत आहे:", "चला, साइटची सफर करूया.", "पुढे", "सफर पूर्ण झाली. आता काहीही विचारा!", "या पानावर:", "साइटची सफर", "या पानावर"],
    gu: ["સાઇટમાં આ લખ્યું છે:", "સાઇટનો આ ભાગ અંગ્રેજીમાં છે:", "ચાલો, સાઇટની સફર કરીએ.", "આગળ", "સફર પૂરી થઈ. હવે કંઈ પણ પૂછો!", "આ પાના પર:", "સાઇટની સફર", "આ પાના પર"],
    pa: ["ਸਾਈਟ ਵਿੱਚ ਇਹ ਲਿਖਿਆ ਹੈ:", "ਸਾਈਟ ਦਾ ਇਹ ਹਿੱਸਾ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਹੈ:", "ਆਓ, ਸਾਈਟ ਦੀ ਸੈਰ ਕਰੀਏ।", "ਅੱਗੇ", "ਸੈਰ ਪੂਰੀ ਹੋਈ। ਹੁਣ ਕੁਝ ਵੀ ਪੁੱਛੋ!", "ਇਸ ਪੰਨੇ ਉੱਤੇ:", "ਸਾਈਟ ਦੀ ਸੈਰ", "ਇਸ ਪੰਨੇ ਉੱਤੇ"],
    ur: ["سائٹ میں یہ لکھا ہے:", "سائٹ کا یہ حصہ انگریزی میں ہے:", "آئیے، سائٹ کی سیر کرتے ہیں۔", "آگے", "سیر مکمل ہوئی۔ اب کچھ بھی پوچھیں!", "اس صفحے پر:", "سائٹ کی سیر", "اس صفحے پر"],
    ar: ["إليك ما يقوله الموقع:", "هذا الجزء من الموقع باللغة الإنجليزية:", "تعال نتجول في الموقع.", "التالي", "انتهت الجولة. اسألني أي شيء!", "في هذه الصفحة:", "جولة في الموقع", "في هذه الصفحة"],
    es: ["Esto es lo que dice el sitio:", "Esta parte del sitio está en inglés:", "Te muestro el sitio.", "Siguiente", "Ese es todo el recorrido. ¡Pregúntame lo que quieras!", "En esta página:", "Recorrer el sitio", "En esta página"],
    fr: ["Voici ce que dit le site :", "Cette partie du site est en anglais :", "Je vous fais visiter le site.", "Suivant", "La visite est terminée. Posez-moi vos questions !", "Sur cette page :", "Visiter le site", "Sur cette page"],
    de: ["Das steht auf der Seite:", "Dieser Teil der Seite ist auf Englisch:", "Ich zeige dir die Seite.", "Weiter", "Das war die Tour. Frag mich alles!", "Auf dieser Seite:", "Rundgang", "Auf dieser Seite"],
    pt: ["Veja o que o site diz:", "Esta parte do site está em inglês:", "Vou te mostrar o site.", "Próximo", "Fim do passeio. Pergunte o que quiser!", "Nesta página:", "Conhecer o site", "Nesta página"],
    ru: ["Вот что говорится на сайте:", "Эта часть сайта на английском:", "Давайте я покажу вам сайт.", "Далее", "Экскурсия окончена. Спрашивайте что угодно!", "На этой странице:", "Экскурсия по сайту", "На этой странице"],
    zh: ["网站上是这样写的：", "这部分内容是英文的：", "我带你逛逛这个网站。", "下一步", "导览结束了。有问题尽管问我！", "本页内容：", "网站导览", "本页内容"],
    ja: ["サイトにはこう書かれています：", "この部分は英語です：", "サイトをご案内します。", "次へ", "案内はここまでです。何でも聞いてください！", "このページの内容：", "サイトを案内", "このページ"]
  };
  Object.keys(L2).forEach(function (c) {
    var s = L2[c], o = L[c];
    o.read = s[0]; o.enOnly = s[1]; o.tour = s[2]; o.next = s[3]; o.end = s[4]; o.here = s[5]; o.tourBtn = s[6]; o.pageBtn = s[7];
  });

  /* The guided tour: the site's main sections, in order */
  var TOUR = [
    { t: "Interactive Tools", h: "Interactive Tools", u: "/tools.html",
      d: { en: "Working models that compute live in your browser, from ancient India and the wider world.", hi: "प्राचीन भारत और दुनिया के कार्यशील मॉडल, जो आपके ब्राउज़र में ही गणना करते हैं।", ml: "പ്രാചീന ഇന്ത്യയിൽ നിന്നും ലോകത്തുനിന്നുമുള്ള, നിങ്ങളുടെ ബ്രൗസറിൽ തന്നെ കണക്കുകൂട്ടുന്ന പ്രവർത്തന മാതൃകകൾ.", ta: "பண்டைய இந்தியா மற்றும் உலகின் செயல்படும் மாதிரிகள், உங்கள் உலாவியிலேயே கணக்கிடுகின்றன." } },
    { t: "The Pilgrimage Atlas", h: "The Pilgrimage Atlas", u: "/sacred-india-pilgrimage-map.html",
      d: { en: "Sacred sites of seven traditions mapped from Kashmir to Kanyakumari, with how to reach them.", hi: "कश्मीर से कन्याकुमारी तक सात परंपराओं के पवित्र स्थल, वहाँ पहुँचने की जानकारी के साथ।", ml: "കശ്മീർ മുതൽ കന്യാകുമാരി വരെ ഏഴ് പാരമ്പര്യങ്ങളുടെ പുണ്യസ്ഥലങ്ങൾ, അവിടെ എത്താനുള്ള വഴികളോടെ.", ta: "காஷ்மீர் முதல் கன்னியாகுமரி வரை ஏழு மரபுகளின் புனிதத் தலங்கள், அங்கு செல்லும் வழிகளுடன்." } },
    { t: "Traditions", h: "Traditions", u: "/#owl=Traditions",
      d: { en: "Hinduism, Buddhism, Jainism, Sikhism, Islam, Christianity and Zoroastrianism, each with its sacred places.", hi: "हिन्दू, बौद्ध, जैन, सिख, इस्लाम, ईसाई और पारसी परंपराएँ, अपने पवित्र स्थलों के साथ।", ml: "ഹിന്ദു, ബുദ്ധ, ജൈന, സിഖ്, ഇസ്ലാം, ക്രിസ്ത്യൻ, പാഴ്സി പാരമ്പര്യങ്ങൾ, അവയുടെ പുണ്യസ്ഥലങ്ങളോടൊപ്പം.", ta: "இந்து, பௌத்தம், சமணம், சீக்கியம், இஸ்லாம், கிறிஸ்தவம், பார்சி மரபுகள், அவற்றின் புனிதத் தலங்களுடன்." } },
    { t: "Great Questions", h: "Great Questions", u: "/#owl=Great%20Questions",
      d: { en: "Who am I, what is truth, what is bliss: the big questions, explored side by side across traditions.", hi: "मैं कौन हूँ, सत्य क्या है, आनंद क्या है: बड़े प्रश्न, अलग-अलग परंपराओं में साथ-साथ।", ml: "ഞാൻ ആര്, സത്യം എന്ത്, ആനന്ദം എന്ത്: വലിയ ചോദ്യങ്ങൾ, പാരമ്പര്യങ്ങളിലൂടെ ഒരുമിച്ച്.", ta: "நான் யார், உண்மை என்ன, ஆனந்தம் என்ன: பெரும் கேள்விகள், பல மரபுகளில் அருகருகே." } },
    { t: "Deep Dives", h: "Deep Dives", u: "/#owl=Deep%20Dives",
      d: { en: "Evidence-led research on water engineering, architecture, cosmology and ancient trade.", hi: "जल अभियांत्रिकी, स्थापत्य, ब्रह्मांड विज्ञान और प्राचीन व्यापार पर प्रमाण-आधारित शोध।", ml: "ജലസാങ്കേതികവിദ്യ, വാസ്തുവിദ്യ, പ്രപഞ്ചവിജ്ഞാനം, പ്രാചീന വ്യാപാരം എന്നിവയെക്കുറിച്ചുള്ള തെളിവധിഷ്ഠിത പഠനങ്ങൾ.", ta: "நீர்ப் பொறியியல், கட்டிடக்கலை, அண்டவியல், பண்டைய வணிகம் பற்றிய சான்றுகளை அடிப்படையாகக் கொண்ட ஆய்வுகள்." } },
    { t: "Cultures of the World", h: "Cultures of the World", u: "/cultures-of-the-world.html",
      d: { en: "Countries of the world: capitals, languages, foods and living traditions.", hi: "दुनिया के देश: राजधानियाँ, भाषाएँ, भोजन और जीवित परंपराएँ।", ml: "ലോകരാജ്യങ്ങൾ: തലസ്ഥാനങ്ങൾ, ഭാഷകൾ, ഭക്ഷണം, ജീവിക്കുന്ന പാരമ്പര്യങ്ങൾ.", ta: "உலக நாடுகள்: தலைநகரங்கள், மொழிகள், உணவுகள், வாழும் மரபுகள்." } },
    { t: "Sacred Calendar", h: "", u: "/sacred-calendar.html",
      d: { en: "Today's sky and the sacred days and festivals coming up.", hi: "आज का आकाश और आने वाले पवित्र दिन व त्योहार।", ml: "ഇന്നത്തെ ആകാശവും വരാനിരിക്കുന്ന പുണ്യദിനങ്ങളും ഉത്സവങ്ങളും.", ta: "இன்றைய வானமும் வரவிருக்கும் புனித நாட்களும் திருவிழாக்களும்." } }
  ];

  /* ---------- State ---------- */
  var CFG = window.OwlGuideConfig || {};
  var store = { get: function (k) { try { return localStorage.getItem("owlGuide." + k); } catch (e) { return null; } },
                set: function (k, v) { try { localStorage.setItem("owlGuide." + k, v); } catch (e) {} } };
  function baseLang(code) { return String(code || "en").toLowerCase().split(/[-_]/)[0]; }
  var lang = store.get("lang") || (L[baseLang(navigator.language)] ? baseLang(navigator.language) : "en");
  var langLocked = !!store.get("lang");
  var muted = store.get("muted") === "1";
  var synth = window.speechSynthesis;
  var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  var greeted = false;
  var host = String(location.hostname || "").replace(/^www\./, "");
  var ON_SITE = host === "oceanofwisdom.site" || !!CFG.sameSite;
  function href(u) { return (ON_SITE ? "" : SITE) + u; }

  /* ---------- Look: the site's own colours (dark sea teal and gold) ---------- */
  var css = "" +
    ".owlg{--owl-sea:#0e4d55;--owl-card:#0e3d45;--owl-deep:#072529;--owl-gold:#f0d58d;--owl-teal:#6fe0d4;--owl-text:#e6edf3;--owl-soft:#c6d3e4;--owl-line:rgba(240,213,141,.3);" +
      "position:fixed;right:16px;bottom:16px;z-index:2147483000;font:15px/1.5 'Noto Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:var(--owl-text)}" +
    ".owlg *{box-sizing:border-box}" +
    ".owlg-btn{width:78px;height:86px;border:0;padding:0;background:none;cursor:pointer;display:block;margin-left:auto;filter:drop-shadow(0 0 10px rgba(240,213,141,.35)) drop-shadow(0 4px 10px rgba(0,0,0,.45));-webkit-tap-highlight-color:transparent}" +
    ".owlg-btn:focus-visible{outline:3px solid var(--owl-gold);outline-offset:4px;border-radius:12px}" +
    ".owlg-bird{animation:owlgBob 3.2s ease-in-out infinite;transform-origin:50% 90%}" +
    ".owlg-lid{transform-origin:center;transform:scaleY(0);animation:owlgBlink 5s infinite}" +
    ".owlg-mouth{transform-origin:50px 54px;transform:scaleY(0);transition:transform .08s}" +
    ".owlg.talk .owlg-mouth{animation:owlgTalk .26s ease-in-out infinite alternate}" +
    ".owlg.talk .owlg-bird{animation:owlgNod 0.9s ease-in-out infinite}" +
    ".owlg.listen .owlg-ring{opacity:1;animation:owlgPulse 1.2s ease-out infinite}" +
    ".owlg-ring{opacity:0}" +
    "@keyframes owlgBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}" +
    "@keyframes owlgNod{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}" +
    "@keyframes owlgBlink{0%,94%,100%{transform:scaleY(0)}96%{transform:scaleY(1)}}" +
    "@keyframes owlgTalk{from{transform:scaleY(.15)}to{transform:scaleY(1)}}" +
    "@keyframes owlgPulse{from{r:44;opacity:.8}to{r:50;opacity:0}}" +
    ".owlg-tip{position:absolute;right:84px;bottom:46px;background:var(--owl-deep);color:var(--owl-gold);border:1px solid var(--owl-line);border-radius:14px 14px 4px 14px;padding:6px 11px;font-size:13px;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.4);cursor:pointer}" +
    ".owlg-panel{position:absolute;right:0;bottom:96px;width:min(370px,calc(100vw - 24px));max-height:min(580px,calc(100vh - 130px));display:none;flex-direction:column;background:var(--owl-card);border:1px solid var(--owl-line);border-radius:18px;box-shadow:0 14px 40px rgba(0,0,0,.5);overflow:hidden}" +
    ".owlg.open .owlg-panel{display:flex}" +
    ".owlg-head{display:flex;align-items:center;gap:8px;padding:10px 12px;background:var(--owl-deep);border-bottom:1px solid var(--owl-line)}" +
    ".owlg-title{font-weight:700;font-size:14px;flex:1;line-height:1.2;color:var(--owl-gold)}.owlg-title small{display:block;font-weight:400;color:var(--owl-teal);font-size:11px;letter-spacing:.03em}" +
    ".owlg-head select,.owlg-head button{background:transparent;color:var(--owl-gold);border:1px solid var(--owl-line);border-radius:9px;font-size:13px;padding:4px 6px;cursor:pointer}" +
    ".owlg-head select option{color:#e6edf3;background:#072529}" +
    ".owlg-log{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;scrollbar-color:var(--owl-line) transparent}" +
    ".owlg-m{max-width:90%;padding:8px 11px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}" +
    ".owlg-m.o{background:var(--owl-sea);border:1px solid rgba(111,224,212,.18);border-bottom-left-radius:4px}" +
    ".owlg-m.u{background:rgba(240,213,141,.14);border:1px solid var(--owl-line);color:var(--owl-gold);align-self:flex-end;border-bottom-right-radius:4px}" +
    ".owlg-m blockquote{margin:6px 0 2px;padding:2px 0 2px 10px;border-left:3px solid var(--owl-gold);color:var(--owl-soft);font-size:14px}" +
    ".owlg-m a{color:var(--owl-teal);font-weight:600;text-decoration:none}.owlg-m a:hover{text-decoration:underline}" +
    ".owlg-m ul{margin:6px 0 0;padding-left:18px}.owlg-m li{margin:3px 0}.owlg-m li span{display:block;font-size:13px;color:var(--owl-soft)}" +
    ".owlg-m .owlg-next{margin-top:8px;background:var(--owl-gold);color:var(--owl-deep);border:0;border-radius:9px;padding:4px 12px;font:600 13px inherit;cursor:pointer}" +
    ".owlg-chips{display:flex;gap:6px;padding:0 12px 8px;flex-wrap:wrap}" +
    ".owlg-chips button{background:transparent;color:var(--owl-teal);border:1px solid rgba(111,224,212,.4);border-radius:999px;padding:3px 10px;font-size:12px;cursor:pointer}" +
    ".owlg-form{display:flex;gap:6px;padding:10px;border-top:1px solid var(--owl-line);background:var(--owl-deep)}" +
    ".owlg-form input{flex:1;min-width:0;border:1px solid var(--owl-line);border-radius:10px;padding:9px 10px;font:inherit;background:var(--owl-card);color:var(--owl-text)}" +
    ".owlg-form input::placeholder{color:#8fb3b8}" +
    ".owlg-form button{border:0;border-radius:10px;padding:0 12px;background:var(--owl-gold);color:var(--owl-deep);font-size:16px;cursor:pointer;min-width:42px}" +
    ".owlg-form button.mic{background:transparent;border:1px solid var(--owl-line)}.owlg.listen .owlg-form button.mic{background:#c0392b;border-color:#c0392b}" +
    ".owlg-note{font-size:11px;color:var(--owl-teal);padding:0 12px 6px}.owlg-note:empty{display:none}" +
    ".owlg-hl{outline:2px solid #f0d58d!important;outline-offset:8px;border-radius:14px;transition:outline-color 1.2s}" +
    "@media (prefers-reduced-motion:reduce){.owlg-bird,.owlg-lid,.owlg.talk .owlg-bird{animation:none}}";

  var OWL_SVG = '' +
    '<svg viewBox="0 0 100 110" width="78" height="86" aria-hidden="true" focusable="false">' +
    '<circle class="owlg-ring" cx="50" cy="52" r="46" fill="none" stroke="#f0d58d" stroke-width="3"/>' +
    '<g class="owlg-bird">' +
    '<ellipse cx="50" cy="74" rx="27" ry="25" fill="#f7f1e8"/>' +
    '<ellipse cx="27" cy="74" rx="10" ry="20" fill="#e6dccb" transform="rotate(12 27 74)"/>' +
    '<ellipse cx="73" cy="74" rx="10" ry="20" fill="#e6dccb" transform="rotate(-12 73 74)"/>' +
    '<path d="M40 70q10 6 20 0M42 80q8 5 16 0" stroke="#dccfb8" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="50" cy="40" rx="33" ry="29" fill="#f3ece1"/>' +
    '<path d="M50 22C40 13 21 17 22 38C23 55 38 63 50 67C62 63 77 55 78 38C79 17 60 13 50 22Z" fill="#fffdf9" stroke="#e6d8c2" stroke-width="1.5"/>' +
    '<circle cx="38" cy="40" r="8" fill="#c8803a"/><circle cx="62" cy="40" r="8" fill="#c8803a"/>' +
    '<circle cx="38" cy="40" r="6" fill="#2b1a10"/><circle cx="62" cy="40" r="6" fill="#2b1a10"/>' +
    '<circle cx="40.5" cy="37.5" r="2" fill="#fff"/><circle cx="64.5" cy="37.5" r="2" fill="#fff"/>' +
    '<ellipse class="owlg-lid" cx="38" cy="40" rx="8.6" ry="8.6" fill="#f3ece1"/><ellipse class="owlg-lid" cx="62" cy="40" rx="8.6" ry="8.6" fill="#f3ece1"/>' +
    '<ellipse class="owlg-mouth" cx="50" cy="55" rx="3.4" ry="3" fill="#8a3b2a"/>' +
    '<path d="M46 48Q50 46 54 48L50 56Z" fill="#e8a58a"/>' +
    '<path d="M42 96q4-4 8 0M50 96q4-4 8 0" stroke="#e8a58a" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '</g>' +
    '<path d="M16 99Q30 94 50 98T84 98" stroke="#f0d58d" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<path d="M14 99q-6-6 1-10q6-2 6 4" stroke="#6fe0d4" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
    '<path d="M86 98q6-6-1-10q-6-2-6 4" stroke="#6fe0d4" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
    '</svg>';

  /* ---------- Build the widget ---------- */
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var root = document.createElement("div");
  root.className = "owlg notranslate";
  root.setAttribute("translate", "no");
  root.innerHTML =
    '<div class="owlg-panel" role="dialog" aria-label="Ocean of Wisdom guide">' +
      '<div class="owlg-head"><div class="owlg-title">Ocean of Wisdom<small>Ask in any language</small></div>' +
      '<select class="owlg-lang" aria-label="Language"></select>' +
      '<button class="owlg-mute" type="button" aria-label="Voice on or off"></button>' +
      '<button class="owlg-x" type="button" aria-label="Close">✕</button></div>' +
      '<div class="owlg-log" aria-live="polite"></div>' +
      '<div class="owlg-chips"><button type="button" class="owlg-tour"></button><button type="button" class="owlg-page"></button></div>' +
      '<div class="owlg-note"></div>' +
      '<form class="owlg-form"><input type="text" autocomplete="off" aria-label="Your question" placeholder="Type or speak…">' +
      '<button class="mic" type="button" aria-label="Speak">🎤</button><button type="submit" aria-label="Send">➤</button></form>' +
    '</div>' +
    '<div class="owlg-tip">Ask me anything 🦉</div>' +
    '<button class="owlg-btn" type="button" aria-label="Open the Ocean of Wisdom guide">' + OWL_SVG + '</button>';
  (document.body || document.documentElement).appendChild(root);

  var $ = function (s) { return root.querySelector(s); };
  var log = $(".owlg-log"), input = $(".owlg-form input"), sel = $(".owlg-lang"), note = $(".owlg-note");
  var muteBtn = $(".owlg-mute"), micBtn = $(".owlg-form .mic"), tip = $(".owlg-tip");
  var tourBtn = $(".owlg-tour"), pageBtn = $(".owlg-page");

  var autoOpt = document.createElement("option");
  autoOpt.value = "auto"; autoOpt.textContent = "Auto";
  sel.appendChild(autoOpt);
  Object.keys(L).forEach(function (c) {
    var o = document.createElement("option"); o.value = c; o.textContent = L[c].n; sel.appendChild(o);
  });
  sel.value = langLocked ? lang : "auto";
  if (!Rec) micBtn.style.display = "none";
  if (store.get("seen")) tip.style.display = "none";

  function paintMute() { muteBtn.textContent = muted ? "🔇" : "🔊"; muteBtn.setAttribute("aria-pressed", muted ? "false" : "true"); }
  function paintChips() { tourBtn.textContent = "🧭 " + L[lang].tourBtn; pageBtn.textContent = "📄 " + L[lang].pageBtn; }
  paintMute(); paintChips();

  /* ---------- Messages ---------- */
  function addMsg(who, text, links, quote) {
    var m = document.createElement("div");
    m.className = "owlg-m " + who;
    if (L[lang] && L[lang].rtl && who === "o") m.dir = "rtl";
    m.appendChild(document.createTextNode(text));
    if (quote) {
      var bq = document.createElement("blockquote");
      bq.textContent = quote.text;
      if (quote.lang) bq.lang = quote.lang;
      if (quote.lang === "en") bq.dir = "ltr";
      m.appendChild(bq);
    }
    if (links && links.length) {
      var ul = document.createElement("ul");
      links.forEach(function (p) {
        var li = document.createElement("li"), a = document.createElement("a");
        a.href = href(p.u); a.textContent = p.t;
        a.addEventListener("click", function (e) { if (jumpLocal(p.u)) e.preventDefault(); });
        li.appendChild(a);
        if (p.d) { var s = document.createElement("span"); s.textContent = p.d; li.appendChild(s); }
        ul.appendChild(li);
      });
      m.appendChild(ul);
    }
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }

  /* ---------- Speaking ---------- */
  var voices = [];
  function loadVoices() { if (synth) voices = synth.getVoices() || []; }
  loadVoices();
  if (synth && synth.addEventListener) synth.addEventListener("voiceschanged", loadVoices);
  else if (synth && "onvoiceschanged" in synth) synth.onvoiceschanged = loadVoices;

  function pickVoice(code) {
    var want = L[code] ? L[code].b.toLowerCase() : code;
    var base = baseLang(want), best = null;
    for (var i = 0; i < voices.length; i++) {
      var v = (voices[i].lang || "").replace("_", "-").toLowerCase();
      if (v === want) return voices[i];
      if (!best && baseLang(v) === base) best = voices[i];
    }
    return best;
  }
  /* What the visitor's browser can do with voice right now */
  function voiceStatus(code) {
    code = code || lang;
    if (!synth || !window.SpeechSynthesisUtterance) return { ok: false, why: "nospeech", voices: 0 };
    loadVoices();
    if (!voices.length) return { ok: true, why: "unknown", voices: 0 };
    return pickVoice(code) ? { ok: true, why: "ok", voices: voices.length } : { ok: false, why: "nolang", voices: voices.length };
  }

  var talkTimer = null;
  function beak(on, ms) {
    clearTimeout(talkTimer);
    root.classList.toggle("talk", on);
    if (on && ms) talkTimer = setTimeout(function () { root.classList.remove("talk"); }, ms);
  }

  var speakId = 0;
  function speak(text) {
    var est = Math.min(6000, 600 + text.length * 45);
    if (muted) { beak(true, Math.min(est, 1800)); return; }
    var st = voiceStatus();
    if (st.why === "nospeech") {
      note.textContent = "This browser can't speak aloud, so I'll type. Chrome, Edge or Safari can speak.";
      beak(true, Math.min(est, 1800)); return;
    }
    if (st.why === "nolang") {
      note.textContent = "This device has no " + L[lang].n + " voice, so I'll type my answers.";
      beak(true, Math.min(est, 1800)); return;
    }
    note.textContent = "";
    var v = pickVoice(lang), id = ++speakId, started = false;
    var parts = (text.match(/[^.!?।۔。！？]+[.!?।۔。！？]?/g) || [text]).map(function (s) { return s.trim(); }).filter(Boolean);
    function go() {
      if (id !== speakId) return;
      try { synth.resume(); } catch (e) {}
      parts.forEach(function (part, i) {
        var u = new SpeechSynthesisUtterance(part);
        u.lang = v ? v.lang : L[lang].b;
        if (v) u.voice = v;
        u.rate = 1; u.pitch = 1.15;
        if (i === 0) u.onstart = function () { started = true; beak(true); };
        u.onerror = function (e) {
          beak(false);
          var why = e && e.error;
          if (why === "not-allowed") note.textContent = "Tap the owl once so it can speak.";
          else if (why === "language-unavailable" || why === "voice-unavailable") note.textContent = "This device has no " + L[lang].n + " voice, so I'll type my answers.";
        };
        if (i === parts.length - 1) u.onend = function () { beak(false); };
        synth.speak(u);
      });
      beak(true, est + 1500);
      setTimeout(function () {
        if (id === speakId && !started && !synth.speaking) note.textContent = "I couldn't play sound here. Check the volume, or open the site in Chrome or Safari.";
      }, 3000);
    }
    if (synth.speaking || synth.pending) { synth.cancel(); setTimeout(go, 80); } else go();
  }
  function firstSentences(t, n) {
    var s = t.match(/[^.!?।۔。！？]+[.!?।۔。！？]?/g) || [t];
    return s.slice(0, n).join(" ").trim();
  }

  /* ---------- Built-in browser AI (used only where the browser already has it) ---------- */
  var detector = null, translators = {}, llm = null, llmTried = false;
  async function detectLang(text) {
    try {
      if (!detector && window.LanguageDetector) {
        var a = await LanguageDetector.availability();
        if (a === "available") detector = await LanguageDetector.create();
      }
      if (detector) {
        var r = await detector.detect(text);
        if (r && r[0] && r[0].confidence > 0.6 && L[baseLang(r[0].detectedLanguage)]) return baseLang(r[0].detectedLanguage);
      }
    } catch (e) {}
    return scriptLang(text);
  }
  function scriptLang(t) {
    var tests = [[/[ഀ-ൿ]/, "ml"], [/[஀-௿]/, "ta"], [/[ఀ-౿]/, "te"], [/[ಀ-೿]/, "kn"],
      [/[ঀ-৿]/, "bn"], [/[઀-૿]/, "gu"], [/[਀-੿]/, "pa"], [/[぀-ヿ]/, "ja"],
      [/[一-鿿]/, "zh"], [/[Ѐ-ӿ]/, "ru"]];
    for (var i = 0; i < tests.length; i++) if (tests[i][0].test(t)) return tests[i][1];
    if (/[؀-ۿ]/.test(t)) return /[ٹڈڑںےۓ]/.test(t) || lang === "ur" ? "ur" : "ar";
    if (/[ऀ-ॿ]/.test(t)) return lang === "mr" ? "mr" : "hi";
    var latin = ["en", "es", "fr", "de", "pt"];
    var words = " " + t.toLowerCase().replace(/[^a-zà-ÿ]+/g, " ") + " ", best = null, top = 0;
    var hints = { en: " the is are what who how where you me tell show about please ", es: " el los las qué que dónde donde cómo como es por quiero hay ", fr: " le les est quoi qui comment où je vous des une ", de: " der die das ist was wer wie wo ich und nicht ", pt: " o os as que onde como você é sobre quero " };
    Object.keys(hints).forEach(function (c) {
      var n = 0; hints[c].trim().split(" ").forEach(function (h) { if (words.indexOf(" " + h + " ") >= 0) n++; });
      if (n > top) { top = n; best = c; }
    });
    if (/[ñ¿¡]/i.test(t)) return "es";
    if (/[ãõ]/i.test(t)) return "pt";
    if (/[äöüß]/i.test(t)) return "de";
    if (/[àâèêëîïôûùœç]/i.test(t) && !best) return "fr";
    if (best) return best;
    return latin.indexOf(lang) >= 0 ? lang : "en";
  }
  async function translate(text, from, to) {
    if (!text || from === to || !window.Translator) return null;
    var key = from + ">" + to;
    try {
      if (!translators[key]) {
        var a = await Translator.availability({ sourceLanguage: from, targetLanguage: to });
        if (a !== "available") return null;
        translators[key] = await Translator.create({ sourceLanguage: from, targetLanguage: to });
      }
      return await translators[key].translate(text);
    } catch (e) { return null; }
  }
  async function getLLM() {
    if (llmTried) return llm;
    llmTried = true;
    try {
      if (window.LanguageModel && (await LanguageModel.availability()) === "available") {
        llm = await LanguageModel.create({ initialPrompts: [{ role: "system", content:
          "You are the friendly owl guide of Ocean of Wisdom, a free website about ancient science, sacred traditions and world cultures. " +
          "Answer in the visitor's language in at most 3 short sentences, using only the passages from the site that you are given. " +
          "If the passages don't answer the question, say so briefly. Never invent facts or pages." }] });
      }
    } catch (e) { llm = null; }
    return llm;
  }

  /* ---------- Reading the whole site ----------
     On the live site the owl reads every page itself (same site only), splits it into passages
     under their headings, and keeps them in the visitor's browser for 3 days. Nothing is sent anywhere. */
  var KB = { pages: {}, chunks: [], dirty: true, df: {}, avg: 1, preset: false };
  var crawl = { queue: [], seen: {}, running: 0, started: false, max: CFG.maxPages || 200 };
  var CACHE_KEY = "owlGuide.site.v2", CACHE_DAYS = 3;

  function normPath(raw, base) {
    try {
      var url = new URL(raw, base || location.href);
      var siteHost = new URL(SITE).hostname.replace(/^www\./, "");
      if (url.hostname.replace(/^www\./, "") !== (ON_SITE ? host : siteHost)) return null;
      var p = url.pathname;
      if (!/(\/|\.html?)$/i.test(p)) return null;
      if (/\/index\.html?$/i.test(p)) p = p.replace(/index\.html?$/i, "");
      return p;
    } catch (e) { return null; }
  }
  function cleanTitle(t, u) { t = String(t || "").replace(/\s+/g, " ").trim(); return (t.split(/\s[—|–-]\s/)[0] || t || u).trim(); }

  function extract(html, u) {
    var doc = new DOMParser().parseFromString(html, "text/html");
    var links = [];
    doc.querySelectorAll("a[href]").forEach(function (a) { var p = normPath(a.getAttribute("href"), SITE + u); if (p) links.push(p); });
    var h1 = doc.querySelector("h1");
    var title = cleanTitle(doc.title || (h1 && h1.textContent), u);
    doc.querySelectorAll("script,style,noscript,svg,nav,footer,form,button,select,template,iframe,.owlg").forEach(function (n) { n.remove(); });
    doc.querySelectorAll("header").forEach(function (n) { if (!n.querySelector("h1,h2,p") || n.querySelector("img[alt*=logo i]")) n.remove(); });
    var main = doc.body;
    var SEL = "h1,h2,h3,h4,p,li,dt,dd,td,th,blockquote,figcaption,summary";
    var BLOCK = "div,p,li,h1,h2,h3,h4,table,ul,ol,section,article,dl,blockquote";
    var chunks = [], head = "", anchor = "", buf = "";
    function flush() {
      buf = buf.replace(/\s+/g, " ").replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "").trim();
      if (buf.length >= 80) chunks.push({ u: u, p: title, h: head, a: anchor, x: buf.slice(0, 1400) });
      buf = "";
    }
    if (!main) return { t: title, chunks: chunks, links: links };
    main.querySelectorAll(SEL + ",div").forEach(function (el) {
      if (el.tagName === "DIV" && el.querySelector(BLOCK)) return;
      if (el.parentElement && el.parentElement.closest(SEL)) return;
      var txt = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (!txt) return;
      if (/^H[1-4]$/.test(el.tagName)) {
        flush();
        head = txt.slice(0, 120);
        var idEl = el.id ? el : el.closest("[id]");
        anchor = idEl && idEl !== main ? idEl.id : "";
        return;
      }
      buf += (buf ? " " : "") + txt;
      if (buf.length > 700) flush();
    });
    flush();
    return { t: title, chunks: chunks, links: links };
  }

  function addPage(u, page) {
    KB.pages[u] = page;
    KB.dirty = true;
    page.links.forEach(function (l) { enqueue(l); });
  }
  var SKIP = /^\/(image-credits|contact|offline|editorial-policy|search|googl[^/]*)\.html$/i;
  function enqueue(u, front) {
    if (!u || KB.preset || SKIP.test(u)) return;
    if (crawl.seen[u]) { if (front) prioritize([u]); return; }
    crawl.seen[u] = 1;
    if (KB.pages[u]) return;
    if (front) crawl.queue.unshift(u); else crawl.queue.push(u);
    pump();
  }
  function prioritize(us) {
    us.forEach(function (u) {
      var i = crawl.queue.indexOf(u);
      if (i > 0) { crawl.queue.splice(i, 1); crawl.queue.unshift(u); }
      else if (i < 0 && !crawl.seen[u]) enqueue(u, true);
    });
  }
  function pump() {
    if (!crawl.started) return;
    while (crawl.running < 3 && crawl.queue.length && Object.keys(KB.pages).length + crawl.running < crawl.max) {
      var u = crawl.queue.shift();
      if (KB.pages[u]) continue;
      crawl.running++;
      fetchPage(u).then(function () {
        crawl.running--;
        showProgress();
        if (!crawl.running && !crawl.queue.length) saveCache();
        pump();
      });
    }
  }
  function fetchPage(u) {
    return fetch(href(u), { credentials: "same-origin" }).then(function (r) {
      if (!r.ok || !/html/i.test(r.headers.get("content-type") || "html")) throw 0;
      return r.text();
    }).then(function (html) { addPage(u, extract(html, u)); }).catch(function () {});
  }
  var progTimer = null;
  function showProgress() {
    if (!root.classList.contains("open") || note.dataset.voice) return;
    var n = Object.keys(KB.pages).length, left = crawl.queue.length + crawl.running;
    note.textContent = left ? "Reading the site… " + n + " pages so far" : "";
    clearTimeout(progTimer);
    if (!left) progTimer = setTimeout(function () { if (/^Reading/.test(note.textContent)) note.textContent = ""; }, 1500);
  }
  function waitFor(us, ms) {
    return new Promise(function (res) {
      var t0 = Date.now();
      (function check() {
        var left = us.filter(function (u) { return !KB.pages[u] && crawl.seen[u]; });
        var busy = crawl.running || crawl.queue.length;
        if (!left.length || !busy || Date.now() - t0 > ms) return res();
        setTimeout(check, 150);
      })();
    });
  }

  function waitAll(ms) {
    return new Promise(function (res) {
      var t0 = Date.now();
      (function check() {
        if (!crawl.started || (!crawl.running && !crawl.queue.length) || Date.now() - t0 > ms) return res();
        setTimeout(check, 200);
      })();
    });
  }

  /* Cache in the visitor's own browser (IndexedDB) */
  function idb() {
    return new Promise(function (res) {
      try {
        var r = indexedDB.open("owlGuide", 1);
        r.onupgradeneeded = function () { r.result.createObjectStore("kv"); };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { res(null); };
      } catch (e) { res(null); }
    });
  }
  function idbDo(mode, fn) {
    return idb().then(function (db) {
      if (!db) return null;
      return new Promise(function (res) {
        try {
          var tx = db.transaction("kv", mode), req = fn(tx.objectStore("kv"));
          tx.oncomplete = function () { res(req && req.result); };
          tx.onerror = tx.onabort = function () { res(null); };
        } catch (e) { res(null); }
      });
    });
  }
  function saveCache() {
    if (KB.preset) return;
    idbDo("readwrite", function (s) { return s.put({ time: Date.now(), pages: KB.pages }, CACHE_KEY); });
  }
  function loadCache() {
    return idbDo("readonly", function (s) { return s.get(CACHE_KEY); }).then(function (c) {
      if (c && c.pages && Date.now() - c.time < CACHE_DAYS * 864e5) {
        Object.keys(c.pages).forEach(function (u) { if (!KB.pages[u]) { KB.pages[u] = c.pages[u]; crawl.seen[u] = 1; } });
        KB.dirty = true;
        return true;
      }
      return false;
    });
  }

  var crawlReady = null;
  function startCrawl() {
    if (crawlReady) return crawlReady;
    if (Array.isArray(CFG.index)) {
      KB.preset = true;
      CFG.index.forEach(function (c) {
        if (!KB.pages[c.u]) KB.pages[c.u] = { t: c.p, chunks: [], links: [] };
        KB.pages[c.u].chunks.push(c);
      });
      KB.dirty = true;
      return (crawlReady = Promise.resolve());
    }
    var here = normPath(location.href);
    if (ON_SITE && here) {
      try {
        var page = extract(document.documentElement.outerHTML, here);
        KB.pages[here] = page; crawl.seen[here] = 1; KB.dirty = true;
      } catch (e) {}
    }
    if (!ON_SITE || CFG.crawl === false || !window.fetch || !window.DOMParser) return (crawlReady = Promise.resolve());
    crawlReady = loadCache().then(function () {
      crawl.started = true;
      PAGES.forEach(function (p) { enqueue(p.u); });
      Object.keys(KB.pages).forEach(function (u) { (KB.pages[u].links || []).forEach(function (l) { enqueue(l); }); });
      enqueue("/");
      pump(); showProgress();
    });
    return crawlReady;
  }

  /* ---------- Search over passages (BM25) ---------- */
  var STOP2 = { is:1, was:1, were:1, be:1, it:1, its:1, as:1, at:1, by:1, from:1, with:1, or:1, which:1, who:1, why:1, when:1, does:1, did:1, has:1, have:1, had:1, they:1, their:1, them:1, we:1, our:1, your:1, he:1, she:1, his:1, her:1, not:1, no:1, yes:1, all:1, more:1, most:1, also:1, into:1, than:1, then:1, these:1, those:1, been:1, being:1, would:1, could:1, should:1, will:1, about:1 };
  function tokens(s) {
    return String(s).toLowerCase().normalize("NFKC").split(/[^\p{L}\p{M}\p{N}]+/u).filter(function (w) {
      return w && w.length > 1 && !STOP[w] && !STOP2[w];
    }).map(function (w) { return /^[a-z]{4,}s$/.test(w) && !/ss$/.test(w) ? w.slice(0, -1) : w; });
  }
  function buildIndex() {
    if (!KB.dirty) return;
    var all = [], df = {}, total = 0;
    Object.keys(KB.pages).forEach(function (u) {
      KB.pages[u].chunks.forEach(function (c) {
        var tk = tokens(c.x).concat(tokens(c.h), tokens(c.h), tokens(c.p));
        var tf = {};
        tk.forEach(function (w) { tf[w] = (tf[w] || 0) + 1; });
        Object.keys(tf).forEach(function (w) { df[w] = (df[w] || 0) + 1; });
        all.push({ c: c, tf: tf, len: tk.length });
        total += tk.length;
      });
    });
    KB.chunks = all; KB.df = df; KB.avg = all.length ? total / all.length : 1; KB.dirty = false;
  }
  function findPassages(q, boostPages) {
    buildIndex();
    var qt = tokens(q).filter(function (w, i, a) { return a.indexOf(w) === i; });
    if (!qt.length || !KB.chunks.length) return [];
    var N = KB.chunks.length, k1 = 1.4, b = 0.75;
    var known = qt.filter(function (w) { return KB.df[w]; });
    if (!known.length) return [];
    var rare = known.reduce(function (a, w) { return KB.df[w] < KB.df[a] ? w : a; }, known[0]);
    var res = [];
    KB.chunks.forEach(function (e) {
      if (known.length > 1 && !e.tf[rare]) return;
      var s = 0, hit = 0;
      known.forEach(function (w) {
        var f = e.tf[w]; if (!f) return;
        hit++;
        var idf = Math.log(1 + (N - KB.df[w] + 0.5) / (KB.df[w] + 0.5));
        s += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * e.len / KB.avg));
      });
      if (!s) return;
      var need = qt.length <= 2 ? qt.length : Math.ceil(qt.length / 2);
      if (hit < need) return;
      var cover = hit / qt.length;
      s *= 0.6 + 0.4 * cover;
      if (e.len < 25) s *= 0.6;
      if (boostPages && boostPages.indexOf(e.c.u) >= 0) s *= 1.25;
      res.push({ c: e.c, s: s });
    });
    res.sort(function (a, z) { return z.s - a.s; });
    var out = [], seenU = {};
    for (var i = 0; i < res.length && out.length < 3; i++) {
      var key = res[i].c.u + "#" + res[i].c.h;
      if (seenU[key]) continue; seenU[key] = 1; out.push(res[i]);
    }
    return out.filter(function (r) { return r.s >= 1.5; });
  }
  function excerpt(text, q) {
    var qt = tokens(q), sents = text.match(/[^.!?]+[.!?]*/g) || [text], best = 0, bi = 0;
    sents.forEach(function (s, i) {
      var st = tokens(s), n = 0;
      qt.forEach(function (w) { if (st.indexOf(w) >= 0) n++; });
      if (st.length < 6) n -= 0.5;
      if (n > best) { best = n; bi = i; }
    });
    if (best <= 0) for (var k = 0; k < sents.length; k++) if (tokens(sents[k]).length >= 6) { bi = k; break; }
    var out = sents[bi].trim(), j = bi + 1;
    while (j < sents.length && out.length < 220) out += " " + sents[j++].trim();
    if (out.length > 360) out = out.slice(0, 357).replace(/\s+\S*$/, "") + "…";
    return out;
  }

  /* ---------- Finding the right pages by keyword (works in every language listed above) ---------- */
  function search(q) {
    var text = " " + q.toLowerCase() + " ";
    var words = q.toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter(function (w) { return w.length > 1 && !STOP[w] && !STOP2[w] && w !== "come" && w !== "came"; });
    var scored = PAGES.map(function (p) {
      var hay = (p.t + " " + p.k).toLowerCase(), s = 0;
      words.forEach(function (w) {
        if (w.length > 2 && p.t.toLowerCase().indexOf(w) >= 0) s += 4;
        else if (w.length > 2 && hay.indexOf(w) >= 0) s += 3;
        else if (w.length > 3 && (" " + p.d.toLowerCase()).indexOf(" " + w) >= 0) s += 1;
      });
      p.k.toLowerCase().split(/\s+/).forEach(function (k) { if (k.length > 2 && /[^\x00-\x7f]/.test(k) && text.indexOf(k) >= 0) s += 3; });
      return { p: p, s: s };
    }).filter(function (x) { return x.s > 0; });
    scored.sort(function (a, b) { return b.s - a.s; });
    return scored.slice(0, 3).map(function (x) { return x.p; });
  }

  /* ---------- Moving around the current page ---------- */
  function findHeading(h) {
    if (!h) return null;
    var want = h.toLowerCase(), list = document.querySelectorAll("h1,h2,h3");
    for (var i = 0; i < list.length; i++) {
      if (root.contains(list[i])) continue;
      if ((list[i].textContent || "").replace(/\s+/g, " ").trim().toLowerCase().indexOf(want) === 0) return list[i];
    }
    return null;
  }
  function flash(el) {
    if (!el) return false;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    var box = el.closest("section") || el.parentElement || el;
    box.classList.add("owlg-hl");
    setTimeout(function () { box.classList.remove("owlg-hl"); }, 2600);
    return true;
  }
  /* A link to a heading on the page the visitor is already on scrolls there instead of reloading */
  function jumpLocal(u) {
    var m = String(u).match(/^([^#]*)#(.+)$/);
    if (!m) return false;
    var path = m[1] || "/";
    if (!ON_SITE || normPath(location.href) !== path) return false;
    var hash = decodeURIComponent(m[2]);
    if (hash.indexOf("owl=") === 0) return flash(findHeading(hash.slice(4)));
    return flash(document.getElementById(hash));
  }
  function readHash() {
    var h = decodeURIComponent(location.hash || "");
    if (h.indexOf("#owl=") === 0) setTimeout(function () { flash(findHeading(h.slice(5))); }, 400);
  }
  window.addEventListener("hashchange", readHash);
  readHash();

  /* "On this page": the headings of the page the visitor is on, as jump links */
  function pageOverview() {
    var T = L[lang], items = [], list = document.querySelectorAll("main h2, article h2, h2, h3");
    var seen = [];
    for (var i = 0; i < list.length && items.length < 12; i++) {
      var el = list[i];
      if (root.contains(el) || seen.indexOf(el) >= 0 || el.closest("nav,header,footer")) continue;
      if (el.tagName === "H3" && document.querySelectorAll("h2").length > 3) continue;
      seen.push(el);
      var t = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (!t) continue;
      if (!el.id) el.id = "owlg-sec-" + i;
      items.push({ t: t.slice(0, 80), u: (normPath(location.href) || "/") + "#" + el.id, d: "" });
    }
    var titleText = cleanTitle(document.title, "");
    if (!items.length) { addMsg("o", T.none); speak(T.none); return; }
    addMsg("o", T.here + (titleText ? " " + titleText : ""), items);
    speak(T.here + " " + items.slice(0, 4).map(function (x) { return x.t; }).join(", "));
  }
  function jumpLocalAny(u) {
    var m = String(u).match(/#(.+)$/);
    return m ? flash(document.getElementById(decodeURIComponent(m[1]))) : false;
  }

  /* The tour */
  async function tourStep(i) {
    var T = L[lang], s = TOUR[i];
    if (!s) { addMsg("o", T.end); speak(T.end); return; }
    var d = s.d[lang] || (await translate(s.d.en, "en", lang)) || s.d.en;
    var spoken = s.d[lang] || lang === "en" || d !== s.d.en;
    var m = addMsg("o", (i + 1) + "/" + TOUR.length + " · " + s.t + "\n" + d, [{ t: s.t + " →", u: s.u, d: "" }]);
    var nb = document.createElement("button");
    nb.type = "button"; nb.className = "owlg-next"; nb.textContent = i + 1 < TOUR.length ? T.next + " ›" : "✓";
    nb.addEventListener("click", function () { nb.disabled = true; tourStep(i + 1); });
    m.appendChild(document.createElement("br")); m.appendChild(nb);
    log.scrollTop = log.scrollHeight;
    if ((ON_SITE && normPath(location.href) === "/") || CFG.demoHome) flash(findHeading(s.h));
    speak(spoken ? s.t + ". " + d : s.t);
  }
  function startTour() { addMsg("o", L[lang].tour); speak(L[lang].tour); setTimeout(function () { tourStep(0); }, 300); }

  /* ---------- Answering ---------- */
  var busy = false;
  async function answer(q) {
    if (busy) return; busy = true;
    try {
      if (!langLocked) {
        var d = await detectLang(q);
        if (d && L[d]) { lang = d; paintChips(); }
      }
      var T = L[lang];
      if (THANKS.test(q)) { addMsg("o", T.thanks); speak(T.thanks); return; }
      if (ABOUT.test(q)) { addMsg("o", T.about); speak(T.about); return; }
      if (HELLO.test(q) && q.length < 25) { addMsg("o", T.greet); speak(T.greet); return; }

      startCrawl();
      var qEn = lang === "en" ? q : (await translate(q, lang, "en")) || q;
      var hits = search(q);
      if (!hits.length && qEn !== q) hits = search(qEn);
      var hitUrls = hits.map(function (p) { return p.u; });
      prioritize(hitUrls);
      await crawlReady;
      await waitFor(hitUrls, 6000);
      buildIndex();
      if (tokens(qEn).some(function (w) { return !KB.df[w]; })) await waitAll(8000);

      var passages = findPassages(qEn === q ? q : qEn + " " + q, hitUrls);
      var top = passages[0] && passages[0].c;

      var ai = passages.length ? await getLLM() : null, said = null;
      if (ai) {
        var ctx = passages.map(function (r, i) { return "[" + (i + 1) + "] " + r.c.p + (r.c.h ? " / " + r.c.h : "") + ": " + r.c.x; }).join("\n");
        try {
          said = await Promise.race([ai.prompt("Passages from the site:\n" + ctx + "\n\nVisitor's question (" + T.n + "): " + q),
            new Promise(function (r) { setTimeout(function () { r(null); }, 12000); })]);
        } catch (e) { said = null; }
      }

      var links = [];
      if (top) links.push({ t: top.p + (top.h && top.h !== top.p ? " · " + top.h : ""), u: top.u + (top.a ? "#" + top.a : ""), d: "" });
      for (var i = 0; i < hits.length && links.length < (top ? 2 : 3); i++) {
        if (top && hits[i].u === top.u) continue;
        links.push({ t: hits[i].t, u: hits[i].u, d: (await translate(hits[i].d, "en", lang)) || hits[i].d });
      }
      if (top && links.length < 3) passages.slice(1).forEach(function (r) {
        if (links.length < 3 && !links.some(function (l) { return l.u.split("#")[0] === r.c.u; })) links.push({ t: r.c.p + (r.c.h ? " · " + r.c.h : ""), u: r.c.u + (r.c.a ? "#" + r.c.a : ""), d: "" });
      });

      if (said) { addMsg("o", said.trim(), links); speak(said.trim()); }
      else if (top) {
        var ex = excerpt(top.x, qEn);
        var tx = lang === "en" ? ex : await translate(ex, "en", lang);
        if (tx) { addMsg("o", T.read, links, { text: tx }); speak(T.read + " " + firstSentences(tx, 2)); }
        else { addMsg("o", T.enOnly, links, { text: ex, lang: "en" }); speak(T.found + " " + top.p); }
      }
      else if (links.length) { addMsg("o", T.found, links); speak(T.found + " " + links.map(function (l) { return l.t; }).join(", ")); }
      else { addMsg("o", T.none); speak(T.none); }
    } finally { busy = false; }
  }

  /* ---------- Listening ---------- */
  var rec = null, listening = false;
  function listen() {
    if (!Rec) return;
    if (listening && rec) { rec.stop(); return; }
    try {
      if (synth) synth.cancel();
      rec = new Rec();
      rec.lang = L[lang].b;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onstart = function () { listening = true; root.classList.add("listen"); };
      rec.onend = function () { listening = false; root.classList.remove("listen"); };
      rec.onerror = function (e) {
        listening = false; root.classList.remove("listen");
        if (e && (e.error === "not-allowed" || e.error === "service-not-allowed")) note.textContent = "Microphone is blocked. You can still type.";
      };
      rec.onresult = function (e) {
        var said = e.results[0][0].transcript;
        if (said) { addMsg("u", said); answer(said); }
      };
      rec.start();
    } catch (e) { note.textContent = "Voice input isn't available here. You can still type."; }
  }

  /* ---------- Wiring ---------- */
  function openPanel() {
    root.classList.add("open"); tip.style.display = "none"; store.set("seen", "1");
    if (!greeted) { greeted = true; addMsg("o", L[lang].greet); speak(L[lang].greet); }
    setTimeout(function () { input.focus(); }, 50);
  }
  function closePanel() { root.classList.remove("open"); if (synth) synth.cancel(); beak(false); }

  $(".owlg-btn").addEventListener("click", function () { root.classList.contains("open") ? closePanel() : openPanel(); });
  tip.addEventListener("click", openPanel);
  $(".owlg-x").addEventListener("click", closePanel);
  muteBtn.addEventListener("click", function () { muted = !muted; store.set("muted", muted ? "1" : "0"); if (muted && synth) synth.cancel(); beak(false); paintMute(); });
  micBtn.addEventListener("click", listen);
  tourBtn.addEventListener("click", startTour);
  pageBtn.addEventListener("click", pageOverview);
  log.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a");
    if (a && /#owlg-sec-/.test(a.getAttribute("href") || "") && jumpLocalAny(a.getAttribute("href"))) e.preventDefault();
  });
  sel.addEventListener("change", function () {
    if (sel.value === "auto") { langLocked = false; store.set("lang", ""); }
    else { lang = sel.value; langLocked = true; store.set("lang", lang); paintChips(); addMsg("o", L[lang].greet); speak(L[lang].greet); }
  });
  $(".owlg-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var q = input.value.trim();
    if (!q) return;
    input.value = "";
    addMsg("u", q);
    answer(q);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && root.classList.contains("open")) closePanel(); });
  if (!store.get("seen")) setTimeout(function () { tip.style.display = ""; }, 2500);
  window.OwlGuide = {
    open: openPanel,
    ask: function (q) { openPanel(); addMsg("u", q); answer(q); },
    say: function (code) { if (!L[code]) return; lang = code; greeted = true; paintChips(); openPanel(); addMsg("o", L[code].greet); speak(L[code].greet); },
    tour: function () { openPanel(); startTour(); },
    onThisPage: function () { openPanel(); pageOverview(); },
    voiceStatus: voiceStatus,
    pagesRead: function () { return Object.keys(KB.pages).length; }
  };
})();
