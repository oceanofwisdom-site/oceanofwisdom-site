/*
 * oceanofwisdom.site owl guide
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
  if (window.self !== window.top) return;   // only in the top page, never again inside a frame (a tool inside its own page)
  window.__owlGuideLoaded = true;

  var SITE = "https://www.oceanofwisdom.site";
  // The owl's picture sits beside this script, so it loads from the same place the script came from
  var OWL_IMG = (function () { try { var c = document.currentScript; if (c && c.src) return new URL("/assets/owl/owl-guide.webp", c.src).href; } catch (e) { } return SITE + "/assets/owl/owl-guide.webp"; })();

  /* ---------- What the owl knows: the site's pages ---------- */
  var PAGES = [
    { t: "Ask the Owl", u: "/ask/", d: "Short answers to questions people search for, on gold, UPI, ragas, yoga, karma, nakshatras, Varanasi and more, each with its sources and a link to the engine.", k: "ask owl question questions answer answers faq gold silver karat upi npci lakh crore raga sa re ga ma namaste om karma vastu stepwell solar tree rainwater yoga dosha pranayama turmeric haldi varanasi kashi nakshatra rahu ketu lagna ramayana hanuman kumbh" },
    { t: "Surya Siddhanta Calendar", u: "/calendar/", d: "Panchanga, nakshatras, planetary positions and astronomical cycles.", k: "calendar panchanga panchang nakshatra tithi astronomy planets sun moon festival date पंचांग नक्षत्र तिथि ज्योतिष पञ्चाङ्ग പഞ്ചാംഗം നക്ഷത്രം பஞ்சாங்கம் நட்சத்திரம் పంచాంగం ಪಂಚಾಂಗ পঞ্জিকা" },
    { t: "Surya Siddhanta Engine", u: "/surya-siddhanta.html", d: "Sun, Moon and tithi by the classical method, beside modern astronomy.", k: "surya siddhanta sun moon tithi classical astronomy सूर्य सिद्धांत सिद्धान्त सूर्य സൂര്യസിദ്ധാന്തം சூரிய சித்தாந்தம்" },
    { t: "Astrology Engine", u: "/prophecy/", d: "Your birth chart and what the classical texts say about it: life questions, the next two years, the SLOW reading and four traditions, free and private.", k: "astrology engine prophecy engine horoscope kundli kundali janam patri jathakam birth chart prediction future reading marriage when wealth rich career education children predict my future भविष्य कुंडली जन्मपत्री ജാതകം ഭാവി ജ്യോതിഷം ஜாதகம் எதிர்காலம் జాతకం ಜಾತಕ" },
    { t: "Match report", u: "/prophecy/match.html", d: "Two birth charts compared for marriage or business: the eight kutas, South Indian poruthams, Kuja dosha and the harmony between the charts.", k: "match matching compatibility porutham kuta guna milan ashtakoota 36 points marriage match kundli milan kuja dosha manglik mangal dosha partner business partnership जन्मपत्री मिलान गुण मिलान मांगलिक പൊരുത്തം ജാതക പൊരുത്തം பொருத்தம் திருமண பொருத்தம்" },
    { t: "Jyotish Reference Guide", u: "/jyotish/", d: "Classical Indian astrology explained topic by topic, in our own words, with references and our back-test findings.", k: "jyotish jyotisha astrology vedic horoscope kundli kundali chart birth chart dasha yoga reference guide books ज्योतिष कुंडली जन्मकुंडली ज्योतिष्य ജ്യോതിഷം ജാതകം ஜோதிடம் ஜாதகம் జ్యోతిష్యం జాతకం ಜ್ಯೋತಿಷ್ಯ ಜಾತಕ জ্যোতিষ কোষ্ঠী જ્યોતિષ ਜੋਤਿਸ਼" },
    { t: "The twelve houses and their lords", u: "/jyotish/houses.html", d: "What each house governs, house groups, functional benefics and malefics for every ascendant, and how a house is judged.", k: "house houses bhava bhavas lord lords lagna ascendant kendra trikona dusthana upachaya yogakaraka functional benefic malefic भाव लग्न केंद्र त्रिकोण ഭാവം ലഗ്നം பாவம் லக்னம் భావం ಭಾವ ভাব" },
    { t: "The nine grahas and their states", u: "/jyotish/planets.html", d: "What each planet signifies, dignities, friendships, aspects, combustion, retrogression, planetary war, avasthas and shadbala.", k: "planet planets graha grahas navagraha sun moon mars mercury jupiter venus saturn rahu ketu exaltation debilitation dignity combust combustion retrograde aspect drishti shadbala avastha ग्रह नवग्रह सूर्य चंद्र मंगल बुध गुरु शुक्र शनि राहु केतु ഗ്രഹം സൂര്യൻ ചന്ദ്രൻ கிரகம் சூரியன் சந்திரன் గ్రహం ಗ್ರಹ গ্রহ" },
    { t: "Dashas: timing systems", u: "/jyotish/dashas.html", d: "Vimshottari and the other dasha systems: how periods are built and judged.", k: "dasha dashas mahadasha antardasha vimshottari timing period chara kalachakra yogini दशा महादशा अंतर्दशा विंशोत्तरी ദശ മഹാദശ தசை திசை புக்தி దశ ಮಹಾದಶೆ দশা" },
    { t: "Transits (gochara)", u: "/jyotish/transits.html", d: "Favourable transit houses from the Moon, vedha, timing within a sign, Ashtakavarga and the Saturn periods.", k: "transit transits gochara gochar sade sati sadesati saturn ashtakavarga vedha chandrashtama jupiter transit गोचर साढ़ेसाती शनि अष्टकवर्ग ഗോചരം ഏഴരശ്ശനി கோசாரம் ஏழரைச் சனி గోచారం ఏలినాటి శని ಗೋಚಾರ ಸಾಡೇಸಾತಿ গোচর" },
    { t: "Yogas: planetary combinations", u: "/jyotish/yogas.html", d: "Raja, dhana, Mahapurusha, lunar and Nabhasa yogas, cancellations, and when yogas give results.", k: "yoga yogas raja dhana mahapurusha gajakesari neecha bhanga viparita combination योग राजयोग धनयोग യോഗം ராஜயோகம் யோகம் యోగం ಯೋಗ যোগ" },
    { t: "Jaimini astrology", u: "/jyotish/jaimini.html", d: "Chara karakas, sign aspects, arudha and upapada, karakamsa, argala and chara dasha.", k: "jaimini atmakaraka darakaraka amatyakaraka karaka chara karaka arudha upapada karakamsa argala chara dasha rashi drishti जैमिनी आत्मकारक उपपद ജൈമിനി ஜைமினி జైమిని ಜೈಮಿನಿ" },
    { t: "Krishnamurti Paddhati (KP)", u: "/jyotish/kp.html", d: "Subs, star and sub lords, significators, the cuspal sub-lord, event house groups, ruling planets and timing.", k: "kp krishnamurti paddhati sub lord sublord star lord cusp cuspal placidus significator ruling planets khullar kcil horary केपी कृष्णमूर्ति उप स्वामी കെപി കൃഷ്ണമൂർത്തി கேபி கிருஷ்ணமூர்த்தி కేపీ ಕೆಪಿ" },
    { t: "Nadi astrology", u: "/jyotish/nadi.html", d: "The palm-leaf tradition and the published Nadi methods: Meena, Satya Jatakam, Bhrigu Nandi Nadi and Bhrigu Saral Paddhati.", k: "nadi naadi palm leaf leaves thumb bhrigu nandi dhruva satya jatakam meena stellar jupiter rounds karaka नाड़ी नाडी भृगु ताड़पत्र നാഡി ஓலைச்சுவடி நாடி జాతకం నాడీ ನಾಡಿ নাড়ি" },
    { t: "Marriage matching", u: "/jyotish/matching.html", d: "The eight kutas and 36 points, the South Indian poruthams, Kuja dosha and its cancellations.", k: "matching match kundli milan gun milan guna 36 ashtakoota kuta koota porutham nadi bhakoot gana yoni mangal manglik kuja dosha marriage compatibility कुंडली मिलान गुण मिलान मांगलिक मंगल दोष विवाह പൊരുത്തം ചൊവ്വാദോഷം பொருத்தம் செவ்வாய் தோஷம் పొంతన కుజదోషం ಹೊಂದಾಣಿಕೆ ಕುಜದೋಷ যোটক বিচার মঙ্গলিক" },
    { t: "Health tendencies in Jyotish", u: "/jyotish/health.html", d: "The Kalapurusha body map, the houses and grahas the texts link to health, and constitution by element and dosha. Never a diagnosis.", k: "health illness disease medical astrology body kalapurusha sixth house 6th house dosha vata pitta kapha constitution स्वास्थ्य रोग कालपुरुष आरोग्य ആരോഗ്യം രോഗം உடல்நலம் நோய் ఆరోగ్యం ರೋಗ ಆರೋಗ್ಯ স্বাস্থ্য" },
    { t: "Muhurta: choosing the moment", u: "/jyotish/muhurta.html", d: "Panchanga, tara and chandra bala, Rahu kalam and the day's periods, nakshatra classes, faults and elections.", k: "muhurta muhurat muhurtham auspicious time shubh good time rahu kalam rahukalam yamaganda gulika tithi tara bala chandra bala pushya panchaka election मुहूर्त शुभ मुहूर्त राहुकाल यमगंड गुलिक മുഹൂർത്തം രാഹുകാലം முகூர்த்தம் ராகு காலம் ముహూర్తం రాహుకాలం ಮುಹೂರ್ತ ರಾಹುಕಾಲ মুহূর্ত রাহুকাল" },
    { t: "Remedies (upayas)", u: "/jyotish/remedies.html", d: "What the texts prescribe for troubling grahas, the nine grahas' correspondences and gems, and the texts' cautions.", k: "remedy remedies upaya upayas gem gems gemstone ruby pearl coral emerald sapphire diamond navagraha puja mantra homa shanti उपाय रत्न नवग्रह पूजा മന്ത്രം പരിഹാരം രത്നം பரிகாரம் ரத்தினம் పరిహారం రత్నం ಪರಿಹಾರ ರತ್ನ প্রতিকার রত্ন" },
    { t: "Longevity & maraka (education only)", u: "/jyotish/longevity-maraka.html", d: "What the classical texts teach about longevity and maraka, for study only: nothing here is applied to anyone's chart.", k: "longevity ayurdaya maraka balarishta lifespan आयु मारक बालारिष्ट ആയുസ്സ് மாரகம் ஆயுள் ఆయుర్దాయం ಆಯುಷ್ಯ" },
    { t: "Jyotish books at a glance", u: "/jyotish/books.html", d: "Key points from 62 books of Jyotish and related arts, classified by topic and searchable.", k: "books book summary summaries key points bphs phaladeepika saravali brihat jataka jaimini sutras kp reader nadi prasna marga raman rao ग्रंथ पुस्तक सार ഗ്രന്ഥങ്ങൾ പുസ്തകം நூல்கள் புத்தகம் గ్రంథాలు పుస్తకం ಗ್ರಂಥ ಪುಸ್ತಕ বই গ্রন্থ" },
    { t: "Jyotish sources", u: "/jyotish/sources.html", d: "The books and articles behind the guide, grouped by tradition.", k: "sources bibliography books references bphs saravali phaladeepika jataka parijata jaimini kp nadi ग्रंथ स्रोत ഗ്രന്ഥങ്ങൾ நூல்கள் గ్రంథాలు" },
    { t: "All tools", u: "/tools.html", d: "Land, construction, electricity, solar, water, carbon and ancient maths tools in one place.", k: "tools tool calculator converter land gaj cent bigha acre construction bricks cement electricity bill solar carbon water trees fuel trip amount words lakh crore abacus soroban टूल कैलकुलेटर गज बीघा बिजली सोलर ഉപകരണങ്ങൾ கருவிகள் ఉపకరణాలు" },
    { t: "Aryabhata's Kuttaka Solver", u: "/tools/aryabhatas-kuttaka.html", d: "Solve a·x ≡ b (mod m), with every solution verified.", k: "kuttaka aryabhata number theory congruence modulo maths math आर्यभट कुट्टक गणित ആര്യഭട ஆரியபட்டா గణితం" },
    { t: "Śulbasūtra Geometry", u: "/tools/sulbasutra-geometry.html", d: "Right-triangle altar geometry: diagonal, area, perimeter.", k: "sulbasutra shulba sulba geometry triangle altar pythagoras शुल्बसूत्र ज्यामिति ज्यामितीय ജ്യാമിതി வடிவியல் రేఖాగణితం" },
    { t: "Rainwater Harvesting", u: "/tools/rainwater-harvesting.html", d: "Model runoff, storage and days of demand covered.", k: "rainwater rain harvesting water tank roof storage वर्षा जल पानी संचयन മഴവെള്ളം വെള്ളം மழைநீர் நீர் వర్షపు నీరు ಮಳೆ ನೀರು বৃষ্টির জল" },
    { t: "Babylonian Base-60", u: "/tools/babylonian-base-60.html", d: "Convert to and from the sexagesimal system.", k: "babylon babylonian base 60 sexagesimal mesopotamia बेबीलोन" },
    { t: "Maya Long Count", u: "/tools/maya-long-count.html", d: "Gregorian dates and the Maya Long Count.", k: "maya mayan long count mesoamerica माया" },
    { t: "Julian ↔ Gregorian Calendar", u: "/tools/julian-gregorian-calendar.html", d: "Watch the calendar gap grow across centuries.", k: "julian gregorian calendar dates history जूलियन ग्रेगोरियन" },
    { t: "Archimedes' Lever", u: "/tools/archimedes-lever.html", d: "Balance a load by the law of the lever.", k: "archimedes lever physics mechanics greek आर्किमिडीज़ लीवर" },
    { t: "World Economic Power & Development Explorer", u: "/world-economic-power.html", d: "Economic change across regions and centuries since 1100, with a model of India to 2047.", k: "economy economic gdp development history countries wealth अर्थव्यवस्था आर्थिक സമ്പദ്‌വ്യവസ്ഥ பொருளாதாரம் ఆర్థిక" },
    { t: "World Ancient Languages & Living Scripts", u: "/world-ancient-languages.html", d: "Language families, writing systems and living scripts of the world.", k: "language languages script scripts sanskrit tamil writing alphabet brahmi भाषा लिपि संस्कृत ഭാഷ ലിപി மொழி எழுத்து భాష లిపి ಭಾಷೆ ভাষা" },
    { t: "Millennial Sustainable Building Simulator", u: "/millennial-building-simulator.html", d: "Building materials, climate, roofs and embodied carbon.", k: "building house architecture sustainable materials green construction mud bamboo भवन घर निर्माण വീട് கட்டிடம் ఇల్లు" },
    { t: "Environmental Studies & Industrial Microbiology", u: "/environmental-industrial-microbiology.html", d: "From ancient fermentation to synthetic biology, with a mini bioprocess lab.", k: "microbiology microbes bacteria fermentation environment biology yeast सूक्ष्मजीव पर्यावरण किण्वन സൂക്ഷ്മജീവി நுண்ணுயிர் సూక్ష్మజీవులు" },
    { t: "Metallurgy & Minerals Through Time", u: "/metallurgy-minerals.html", d: "How metals are won from rock, refined and alloyed, with gold-purity labs.", k: "metal metals metallurgy gold silver copper iron steel minerals alloy धातु सोना लोहा ലോഹം സ്വർണം உலோகம் தங்கம் లోహం బంగారం" },
    { t: "Healing Traditions of the World", u: "/healing-traditions.html", d: "Ayurveda, Siddha, Unani, Chinese and modern medicine, with notes on evidence.", k: "healing medicine ayurveda siddha unani homeopathy health herbal yoga आयुर्वेद चिकित्सा औषधि ആയുർവേദം சித்த மருத்துவம் ఆయుర్వేదం ಆಯುರ್ವೇದ আয়ুর্বেদ" },
    { t: "World Music Lab", u: "/world-music-scales.html", d: "A live harmonium tuned to ten traditions, with an ear-training game.", k: "music música musica musique musik музыка 音乐 音楽 scales raga harmonium sa re ga ma pann melody संगीत राग സംഗീതം രാഗം இசை ராகம் సంగీతం ಸಂಗೀತ সংগীত" },
    { t: "The Pilgrimage Atlas", u: "/sacred-india-pilgrimage-map.html", d: "A map of sacred sites of nine faiths across India.", k: "pilgrimage atlas map sacred sites temple temples mosque church gurdwara shrine dargah varanasi kashi tirth yatra तीर्थ यात्रा मंदिर मन्दिर मस्जिद गुरुद्वारा नक्शा वाराणसी काशी തീർത്ഥ ക്ഷേത്രം ഭൂപടം யாத்திரை கோயில் கோவில் வரைபடம் தீர்த்த తీర్థ ఆలయం గుడి ದೇವಾಲಯ ತೀರ್ಥ মন্দির তীর্থ" },
    { t: "Hinduism", u: "/hinduism.html", d: "Sanatana Dharma: rishis, Vedas, darśanas and sacred geography.", k: "hindu hinduism sanatana dharma veda vedas upanishad rishi हिन्दू हिंदू सनातन धर्म वेद ഹിന്ദു വേദം இந்து வேதம் హిందూ వేదం ಹಿಂದೂ হিন্দু" },
    { t: "Buddhism", u: "/buddhism.html", d: "The Buddha, the path, and the places of awakening.", k: "buddha buddhism buddhist dhamma bodh gaya बुद्ध बौद्ध ബുദ്ധ புத்தர் பௌத்தம் బుద్ధ ಬುದ್ಧ বুদ্ধ" },
    { t: "Jainism", u: "/jainism.html", d: "The Jinas, ahimsa, and the hill-temple pilgrimages.", k: "jain jainism mahavira tirthankara ahimsa जैन महावीर अहिंसा ജൈന சமணம் జైన ಜೈನ জৈন" },
    { t: "Sikhism", u: "/sikhism.html", d: "The Gurus, the Granth, and the great gurdwaras.", k: "sikh sikhism guru nanak granth gurdwara golden temple सिख गुरु नानक ਸਿੱਖ ਗੁਰੂ ਗੁਰਦੁਆਰਾ സിഖ് சீக்கியம் సిక్కు" },
    { t: "Islam", u: "/islam.html", d: "The Prophet, the Qur'an, and India's dargahs and mosques.", k: "islam muslim quran prophet mosque masjid dargah sufi इस्लाम मुस्लिम कुरान इस्लाम اسلام قرآن مسجد ഇസ്ലാം இஸ்லாம் ఇస్లాం" },
    { t: "Christianity", u: "/christianity.html", d: "Jesus, the Gospels, and India's ancient churches.", k: "christian christianity jesus christ church bible gospel ईसाई यीशु चर्च ക്രിസ്ത്യൻ ക്രിസ്തു പള്ളി கிறிஸ்தவம் இயேசு క్రైస్తవ" },
    { t: "Zoroastrianism", u: "/zoroastrianism.html", d: "Zarathustra, Ahura Mazda, and the Parsi fire temples.", k: "zoroastrian zoroastrianism parsi zarathustra ahura mazda fire temple पारसी जरथुस्त्र പാഴ്സി பார்சி" },
    { t: "Judaism", u: "/judaism.html", d: "The covenant, the Torah, Shabbat, and India's Jewish communities.", k: "judaism jewish jew torah talmud shabbat synagogue kabbalah cochin bene israel यहूदी യഹൂദ யூதம்" },
    { t: "Taoism", u: "/taoism.html", d: "The Tao, the Tao Te Ching, wu wei and yin and yang.", k: "taoism daoism tao dao laozi lao tzu zhuangzi wu wei yin yang ताओ" },
    { t: "Confucianism", u: "/confucianism.html", d: "Confucius, the Analects, ren, li and filial respect.", k: "confucianism confucius kongzi analects ren li mencius कन्फ्यूशियस" },
    { t: "Sufism", u: "/sufism.html", d: "Islam's inner path: Rumi, the dargahs and the orders.", k: "sufism sufi rumi dargah qawwali chishti nizamuddin ajmer सूफी സൂഫി சூஃபி" },
    { t: "Baha'i Faith", u: "/bahai-faith.html", d: "Baha'u'llah, the oneness of humanity, and the Lotus Temple.", k: "bahai baha'i bahaullah lotus temple oneness बहाई" },
    { t: "Ajivika", u: "/ajivika.html", d: "India's lost school of fate: Makkhali Gosala and the Barabar caves.", k: "ajivika ajivikas gosala makkhali niyati fate barabar caves आजीविक" },
    { t: "Charvaka", u: "/charvaka.html", d: "India's lost school of doubt: perception, the four elements, no afterlife.", k: "charvaka lokayata materialism atheism brihaspati perception चार्वाक लोकायत" },
    { t: "Who Am I?", u: "/who-am-i.html", d: "Aham Brahmasmi, the Ruh, Imago Dei: the self behind every thought.", k: "self who am i soul atman atma identity mind आत्मा मैं कौन हूँ ആത്മാവ് ഞാൻ ആര് ஆன்மா நான் யார் ఆత్మ నేను ఎవరు আত্মা" },
    { t: "What is Truth?", u: "/what-is-truth.html", d: "Sat, Al-Haqq, Aletheia, Emet, Asha: the real and the apparent.", k: "truth sat real reality haqq सत्य सच സത്യം உண்மை సత్యం ಸತ್ಯ সত্য" },
    { t: "What is Bliss?", u: "/what-is-bliss.html", d: "Ananda, Sukha, beatitude: what traditions say about lasting joy.", k: "bliss joy happiness ananda sukha आनंद आनन्द सुख ആനന്ദം சந்தோஷம் ஆனந்தம் ఆనందం আনন্দ" },
    { t: "What is All This?", u: "/what-is-all-this.html", d: "Brahman, the Tao, Ein Sof, Sunyata: how traditions describe ultimate reality.", k: "reality universe brahman tao god creation cosmos ब्रह्म ब्रह्मांड ईश्वर ബ്രഹ്മം பிரம்மம் బ్రహ్మం" },
    { t: "Am I Connected?", u: "/am-i-connected.html", d: "Tat Tvam Asi, dependent origination: the self, others and the whole.", k: "connected connection unity oneness interdependence एकता संबंध ഐക്യം ஒற்றுமை ఐక్యత" },
    { t: "I Am That", u: "/i-am-that.html", d: "Tat Tvam Asi: the identity of the self and the absolute.", k: "non duality nonduality advaita tat tvam asi i am that अद्वैत तत्त्वमसि അദ്വൈതം அத்வைதம் అద్వైతం" },
    { t: "Ancient Water Engineering", u: "/ancient-water-engineering.html", d: "Dholavira, stepwells and reservoirs.", k: "water engineering stepwell baoli dholavira reservoir dam tank sluice ஏரி குளம் மதகு बावड़ी जल धोलावीरा जलाशय കുളം நீர் கிணறு బావి" },
    { t: "Architectural Marvels", u: "/architectural-marvels.html", d: "Temples and monuments: the geometry and mechanics behind them.", k: "architecture monument monuments temple design vastu स्थापत्य वास्तु वास्तुकला वास्तुशिल्प വാസ്തു கட்டிடக்கலை వాస్తు" },
    { t: "Ancient Cosmology", u: "/ancient-cosmology.html", d: "How civilisations mapped the cosmos.", k: "cosmology cosmos stars universe sky ancient astronomy खगोल ब्रह्मांड आकाश प्रपंच പ്രപഞ്ചം பிரபஞ்சம் విశ్వం" },
    { t: "Lapis Lazuli & Ancient Trade", u: "/lapis-lazuli.html", d: "The blue stone that linked Badakhshan to Egypt and Sumer.", k: "lapis lazuli trade gem stone silk route badakhshan व्यापार रत्न വ്യാപാരം வணிகம்" },
    { t: "Cultures of the World", u: "/cultures-of-the-world.html", d: "Countries, languages, foods and living traditions.", k: "culture cultures countries food foods festival traditions world country संस्कृति देश भोजन त्योहार സംസ്കാരം ഭക്ഷണം பண்பாடு கலாச்சாரம் உணவு సంస్కృతి ಸಂಸ್ಕೃತಿ সংস্কৃতি" },
    { t: "What's coming: sacred calendar", u: "/sacred-calendar.html", d: "Upcoming sacred days and festivals, and the sky ahead: when Jupiter, Saturn and Rahu–Ketu change sign, and the coming eclipses.", k: "festival festivals upcoming holy days ekadashi diwali eid christmas eclipse grahan transit peyarchi gochar jupiter saturn shani guru rahu ketu sade sati त्योहार पर्व उत्सव ഉത്സവം திருவிழா పండుగ ಹಬ್ಬ উৎসব" },
    { t: "About oceanofwisdom.site", u: "/about.html", d: "Who makes this site and how.", k: "about who made creator author site website परिचय" },
    { t: "Privacy", u: "/privacy.html", d: "What the site keeps and sends. Your birth details never leave your device.", k: "privacy private data stored store saved cookie cookies tracking ads advertising safe गोपनीयता डेटा സ്വകാര്യത தனியுரிமை" },
    { t: "Contact", u: "/contact.html", d: "Write to the site's maker.", k: "contact email message feedback संपर्क ബന്ധപ്പെടുക தொடர்பு సంప్రదించండి" }
  ];

  /* ---------- Languages and the owl's own words ---------- */
  var L = {
    en: { n: "English", b: "en-US", greet: "Hello! I'm the oceanofwisdom.site guide. Ask me anything about this site, by typing or speaking.", found: "Here's what I found for you:", none: "I couldn't find that here yet. Try the tools, the Pilgrimage Atlas or the Great Questions.", about: "oceanofwisdom.site is a free site about ancient science, sacred traditions and the cultures of the world, with tools, an atlas and essays.", thanks: "You're welcome! Happy exploring." },
    hi: { n: "हिन्दी", b: "hi-IN", greet: "नमस्ते! मैं oceanofwisdom.site का मार्गदर्शक हूँ। इस साइट के बारे में कुछ भी पूछिए, लिखकर या बोलकर।", found: "यह रहा जो मुझे मिला:", none: "यह अभी यहाँ नहीं मिला। टूल्स, तीर्थ एटलस या महान प्रश्न देखिए।", about: "oceanofwisdom.site प्राचीन विज्ञान, पवित्र परंपराओं और विश्व की संस्कृतियों पर एक मुफ़्त साइट है।", thanks: "आपका स्वागत है! खोजते रहिए।" },
    ml: { n: "മലയാളം", b: "ml-IN", greet: "നമസ്കാരം! ഞാൻ oceanofwisdom.site-ന്റെ വഴികാട്ടിയാണ്. ഈ സൈറ്റിനെക്കുറിച്ച് എന്തും ചോദിക്കാം, ടൈപ്പ് ചെയ്തോ സംസാരിച്ചോ.", found: "ഞാൻ കണ്ടെത്തിയത് ഇതാ:", none: "അത് ഇവിടെ ഇതുവരെ കണ്ടെത്താനായില്ല. ടൂളുകൾ, തീർത്ഥാടന അറ്റ്ലസ്, മഹത്തായ ചോദ്യങ്ങൾ എന്നിവ നോക്കൂ.", about: "പ്രാചീന ശാസ്ത്രം, പവിത്ര പാരമ്പര്യങ്ങൾ, ലോകസംസ്കാരങ്ങൾ എന്നിവയെക്കുറിച്ചുള്ള ഒരു സൗജന്യ സൈറ്റാണ് oceanofwisdom.site.", thanks: "സന്തോഷം! തുടർന്നും പര്യവേക്ഷണം ചെയ്യൂ." },
    ta: { n: "தமிழ்", b: "ta-IN", greet: "வணக்கம்! நான் oceanofwisdom.site வழிகாட்டி. இந்தத் தளத்தைப் பற்றி எதையும் தட்டச்சு செய்தோ பேசியோ கேளுங்கள்.", found: "நான் கண்டது இதோ:", none: "அது இங்கு இன்னும் இல்லை. கருவிகள், யாத்திரை வரைபடம் அல்லது பெரும் கேள்விகளைப் பாருங்கள்.", about: "oceanofwisdom.site பண்டைய அறிவியல், புனித மரபுகள், உலகப் பண்பாடுகள் பற்றிய இலவசத் தளம்.", thanks: "மகிழ்ச்சி! தொடர்ந்து ஆராயுங்கள்." },
    te: { n: "తెలుగు", b: "te-IN", greet: "నమస్కారం! నేను oceanofwisdom.site మార్గదర్శిని. ఈ సైట్ గురించి ఏదైనా టైప్ చేసి లేదా మాట్లాడి అడగండి.", found: "నాకు దొరికింది ఇదిగో:", none: "అది ఇక్కడ ఇంకా లేదు. టూల్స్, తీర్థయాత్ర అట్లాస్ లేదా గొప్ప ప్రశ్నలు చూడండి.", about: "oceanofwisdom.site ప్రాచీన విజ్ఞానం, పవిత్ర సంప్రదాయాలు, ప్రపంచ సంస్కృతుల గురించిన ఉచిత సైట్.", thanks: "సంతోషం! అన్వేషిస్తూ ఉండండి." },
    kn: { n: "ಕನ್ನಡ", b: "kn-IN", greet: "ನಮಸ್ಕಾರ! ನಾನು oceanofwisdom.site ಮಾರ್ಗದರ್ಶಿ. ಈ ಸೈಟ್ ಬಗ್ಗೆ ಏನನ್ನಾದರೂ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮಾತನಾಡಿ ಕೇಳಿ.", found: "ನನಗೆ ಸಿಕ್ಕಿದ್ದು ಇಲ್ಲಿದೆ:", none: "ಅದು ಇಲ್ಲಿ ಇನ್ನೂ ಇಲ್ಲ. ಉಪಕರಣಗಳು, ತೀರ್ಥಯಾತ್ರೆ ಅಟ್ಲಾಸ್ ಅಥವಾ ಮಹಾ ಪ್ರಶ್ನೆಗಳನ್ನು ನೋಡಿ.", about: "oceanofwisdom.site ಪ್ರಾಚೀನ ವಿಜ್ಞಾನ, ಪವಿತ್ರ ಸಂಪ್ರದಾಯಗಳು ಮತ್ತು ವಿಶ್ವ ಸಂಸ್ಕೃತಿಗಳ ಕುರಿತ ಉಚಿತ ಸೈಟ್.", thanks: "ಸಂತೋಷ! ಅನ್ವೇಷಿಸುತ್ತಿರಿ." },
    bn: { n: "বাংলা", b: "bn-IN", greet: "নমস্কার! আমি oceanofwisdom.site-এর পথপ্রদর্শক। এই সাইট সম্পর্কে লিখে বা বলে যা খুশি জিজ্ঞেস করুন।", found: "আমি যা পেলাম:", none: "এটা এখানে এখনও পাইনি। টুলস, তীর্থ অ্যাটলাস বা মহান প্রশ্নগুলো দেখুন।", about: "oceanofwisdom.site প্রাচীন বিজ্ঞান, পবিত্র ঐতিহ্য ও বিশ্বের সংস্কৃতি নিয়ে একটি বিনামূল্যের সাইট।", thanks: "স্বাগতম! খুঁজে দেখতে থাকুন।" },
    mr: { n: "मराठी", b: "mr-IN", greet: "नमस्कार! मी oceanofwisdom.siteचा मार्गदर्शक आहे. या साइटबद्दल काहीही लिहून किंवा बोलून विचारा.", found: "मला हे सापडले:", none: "हे इथे अजून सापडले नाही. टूल्स, तीर्थ अॅटलस किंवा महान प्रश्न पाहा.", about: "oceanofwisdom.site ही प्राचीन विज्ञान, पवित्र परंपरा आणि जगातील संस्कृतींबद्दलची मोफत साइट आहे.", thanks: "आपले स्वागत आहे! शोधत राहा." },
    gu: { n: "ગુજરાતી", b: "gu-IN", greet: "નમસ્તે! હું oceanofwisdom.siteનો માર્ગદર્શક છું. આ સાઇટ વિશે લખીને કે બોલીને કંઈ પણ પૂછો.", found: "મને આ મળ્યું:", none: "તે અહીં હજી મળ્યું નથી. ટૂલ્સ, તીર્થ એટલાસ અથવા મહાન પ્રશ્નો જુઓ.", about: "oceanofwisdom.site પ્રાચીન વિજ્ઞાન, પવિત્ર પરંપરાઓ અને વિશ્વની સંસ્કૃતિઓ વિશેની મફત સાઇટ છે.", thanks: "આપનું સ્વાગત છે! શોધતા રહો." },
    pa: { n: "ਪੰਜਾਬੀ", b: "pa-IN", greet: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ oceanofwisdom.site ਦਾ ਮਾਰਗਦਰਸ਼ਕ ਹਾਂ। ਇਸ ਸਾਈਟ ਬਾਰੇ ਲਿਖ ਕੇ ਜਾਂ ਬੋਲ ਕੇ ਕੁਝ ਵੀ ਪੁੱਛੋ।", found: "ਮੈਨੂੰ ਇਹ ਮਿਲਿਆ:", none: "ਇਹ ਇੱਥੇ ਅਜੇ ਨਹੀਂ ਮਿਲਿਆ। ਟੂਲ, ਤੀਰਥ ਐਟਲਸ ਜਾਂ ਮਹਾਨ ਸਵਾਲ ਵੇਖੋ।", about: "oceanofwisdom.site ਪ੍ਰਾਚੀਨ ਵਿਗਿਆਨ, ਪਵਿੱਤਰ ਪਰੰਪਰਾਵਾਂ ਅਤੇ ਸੰਸਾਰ ਦੀਆਂ ਸੰਸਕ੍ਰਿਤੀਆਂ ਬਾਰੇ ਮੁਫ਼ਤ ਸਾਈਟ ਹੈ।", thanks: "ਕੋਈ ਗੱਲ ਨਹੀਂ! ਖੋਜਦੇ ਰਹੋ।" },
    ur: { n: "اردو", b: "ur-IN", rtl: 1, greet: "آداب! میں oceanofwisdom.site کا رہنما ہوں۔ اس سائٹ کے بارے میں لکھ کر یا بول کر کچھ بھی پوچھیں۔", found: "مجھے یہ ملا:", none: "یہ ابھی یہاں نہیں ملا۔ ٹولز، زیارت اٹلس یا عظیم سوالات دیکھیں۔", about: "oceanofwisdom.site قدیم سائنس، مقدس روایات اور دنیا کی ثقافتوں کے بارے میں ایک مفت سائٹ ہے۔", thanks: "کوئی بات نہیں! تلاش جاری رکھیں۔" },
    ar: { n: "العربية", b: "ar-SA", rtl: 1, greet: "مرحبًا! أنا مرشد موقع oceanofwisdom.site. اسألني أي شيء عن هذا الموقع، كتابةً أو صوتًا.", found: "إليك ما وجدته:", none: "لم أجد ذلك هنا بعد. جرّب الأدوات أو أطلس الحج أو الأسئلة الكبرى.", about: "oceanofwisdom.site موقع مجاني عن العلوم القديمة والتقاليد المقدسة وثقافات العالم.", thanks: "على الرحب والسعة! استمتع بالاستكشاف." },
    es: { n: "Español", b: "es-ES", greet: "¡Hola! Soy la guía de oceanofwisdom.site. Pregúntame lo que quieras sobre este sitio, escribiendo o hablando.", found: "Esto es lo que encontré:", none: "Aún no encontré eso aquí. Prueba las herramientas, el Atlas de peregrinación o las Grandes preguntas.", about: "oceanofwisdom.site es un sitio gratuito sobre ciencia antigua, tradiciones sagradas y culturas del mundo.", thanks: "¡De nada! Disfruta explorando." },
    fr: { n: "Français", b: "fr-FR", greet: "Bonjour ! Je suis le guide d’oceanofwisdom.site. Posez-moi vos questions sur ce site, à l'écrit ou à l'oral.", found: "Voici ce que j'ai trouvé :", none: "Je n'ai pas encore trouvé cela ici. Essayez les outils, l'Atlas des pèlerinages ou les Grandes questions.", about: "oceanofwisdom.site est un site gratuit consacré aux sciences anciennes, aux traditions sacrées et aux cultures du monde.", thanks: "Avec plaisir ! Bonne exploration." },
    de: { n: "Deutsch", b: "de-DE", greet: "Hallo! Ich bin der Begleiter von oceanofwisdom.site. Frag mich alles über diese Seite, schriftlich oder per Sprache.", found: "Das habe ich gefunden:", none: "Das habe ich hier noch nicht gefunden. Probier die Werkzeuge, den Pilgeratlas oder die Großen Fragen.", about: "oceanofwisdom.site ist eine kostenlose Seite über alte Wissenschaft, heilige Traditionen und Kulturen der Welt.", thanks: "Gern geschehen! Viel Spaß beim Entdecken." },
    pt: { n: "Português", b: "pt-BR", greet: "Olá! Sou o guia do oceanofwisdom.site. Pergunte qualquer coisa sobre este site, escrevendo ou falando.", found: "Veja o que encontrei:", none: "Ainda não encontrei isso aqui. Experimente as ferramentas, o Atlas de peregrinação ou as Grandes perguntas.", about: "O oceanofwisdom.site é um site gratuito sobre ciência antiga, tradições sagradas e culturas do mundo.", thanks: "De nada! Boa exploração." },
    ru: { n: "Русский", b: "ru-RU", greet: "Здравствуйте! Я гид сайта oceanofwisdom.site. Спрашивайте о сайте что угодно, текстом или голосом.", found: "Вот что я нашёл:", none: "Пока не нашёл этого здесь. Загляните в инструменты, атлас паломничества или Великие вопросы.", about: "oceanofwisdom.site — бесплатный сайт о древней науке, священных традициях и культурах мира.", thanks: "Пожалуйста! Приятного изучения." },
    zh: { n: "中文", b: "zh-CN", greet: "你好！我是 oceanofwisdom.site 的向导。关于本站的任何问题，都可以打字或说话问我。", found: "我找到了这些：", none: "这里暂时没有找到。可以看看工具、朝圣地图或伟大的问题。", about: "oceanofwisdom.site 是一个免费网站，介绍古代科学、神圣传统和世界文化。", thanks: "不客气！祝你探索愉快。" },
    ja: { n: "日本語", b: "ja-JP", greet: "こんにちは！oceanofwisdom.site の案内役です。このサイトについて、文字でも声でも何でも聞いてください。", found: "見つかったものはこちらです：", none: "ここではまだ見つかりませんでした。ツール、巡礼アトラス、大いなる問いをご覧ください。", about: "oceanofwisdom.site は古代の科学、聖なる伝統、世界の文化を紹介する無料のサイトです。", thanks: "どういたしまして！探索をお楽しみください。" },
    it: { n: "Italiano", b: "it-IT", greet: "Ciao! Sono la guida di oceanofwisdom.site. Chiedimi qualsiasi cosa su questo sito, scrivendo o parlando.", found: "Ecco cosa ho trovato:", none: "Non l'ho ancora trovato qui. Prova gli strumenti, l'Atlante dei pellegrinaggi o le Grandi domande.", about: "oceanofwisdom.site è un sito gratuito su scienza antica, tradizioni sacre e culture del mondo, con strumenti, un atlante e saggi.", thanks: "Prego! Buona esplorazione." },
    fa: { n: "فارسی", b: "fa-IR", rtl: 1, greet: "سلام! من راهنمای oceanofwisdom.site هستم. هر پرسشی درباره این سایت دارید، بنویسید یا بگویید.", found: "این را برایتان پیدا کردم:", none: "هنوز این را اینجا پیدا نکردم. ابزارها، اطلس زیارت یا پرسش‌های بزرگ را ببینید.", about: "oceanofwisdom.site سایتی رایگان درباره دانش باستان، سنت‌های مقدس و فرهنگ‌های جهان است، با ابزارها، یک اطلس و مقاله‌ها.", thanks: "خواهش می‌کنم! کاوش خوش بگذرد." },
    ko: { n: "한국어", b: "ko-KR", greet: "안녕하세요! 저는 oceanofwisdom.site 안내자입니다. 이 사이트에 대해 무엇이든 글이나 말로 물어보세요.", found: "찾은 내용입니다:", none: "아직 여기서 찾지 못했어요. 도구, 순례 지도 또는 위대한 질문을 둘러보세요.", about: "oceanofwisdom.site는 고대 과학, 성스러운 전통, 세계 문화를 다루는 무료 사이트로, 도구와 지도와 글이 있습니다.", thanks: "천만에요! 즐겁게 둘러보세요." },
    th: { n: "ไทย", b: "th-TH", greet: "สวัสดี! ฉันเป็นผู้นำทางของ oceanofwisdom.site ถามอะไรเกี่ยวกับเว็บไซต์นี้ก็ได้ ด้วยการพิมพ์หรือพูด", found: "นี่คือสิ่งที่ฉันพบ:", none: "ยังไม่พบเรื่องนี้ที่นี่ ลองดูเครื่องมือ แผนที่แสวงบุญ หรือคำถามยิ่งใหญ่", about: "oceanofwisdom.site เป็นเว็บไซต์ฟรีเกี่ยวกับวิทยาศาสตร์โบราณ ประเพณีศักดิ์สิทธิ์ และวัฒนธรรมทั่วโลก มีทั้งเครื่องมือ แผนที่ และบทความ", thanks: "ยินดี! ขอให้สนุกกับการสำรวจ" },
    id: { n: "Bahasa Indonesia", b: "id-ID", greet: "Halo! Saya pemandu oceanofwisdom.site. Tanyakan apa saja tentang situs ini, dengan mengetik atau berbicara.", found: "Ini yang saya temukan:", none: "Saya belum menemukannya di sini. Coba alat-alat, Atlas Ziarah, atau Pertanyaan Besar.", about: "oceanofwisdom.site adalah situs gratis tentang ilmu kuno, tradisi suci, dan budaya dunia, dengan alat, atlas, dan esai.", thanks: "Sama-sama! Selamat menjelajah." },
    nl: { n: "Nederlands", b: "nl-NL", greet: "Hallo! Ik ben de gids van oceanofwisdom.site. Vraag me alles over deze site, typend of pratend.", found: "Dit heb ik gevonden:", none: "Dat heb ik hier nog niet gevonden. Probeer de hulpmiddelen, de Pelgrimsatlas of de Grote vragen.", about: "oceanofwisdom.site is een gratis site over oude wetenschap, heilige tradities en culturen van de wereld, met hulpmiddelen, een atlas en essays.", thanks: "Graag gedaan! Veel plezier met ontdekken." }
  };

  var THANKS = /\b(thanks|thank you|thx|gracias|merci|danke|obrigad[oa]|spasibo|grazie|bedankt|dank je( wel)?|dankjewel|terima kasih|makasih)\b|감사|고마워|ขอบคุณ|ممنون|مرسی|سپاس|धन्यवाद|शुक्रिया|നന്ദി|நன்றி|ధన్యవాదాలు|ಧನ್ಯವಾದ|ধন্যবাদ|ਧੰਨਵਾਦ|شکریہ|شكرا|спасибо|谢谢|ありがとう/i;
  var ABOUT = /\b(who are you|what is this (site|website)|about (this|the) (site|website)|what can you do|chi sei|wie ben je|siapa kamu|siapa anda)\b|تو کی هستی|شما کی هستید|누구세요|누구야|คุณคือใคร|คุณเป็นใคร|तुम कौन|आप कौन|ये साइट|यह साइट|നീ ആരാണ്|നിങ്ങൾ ആരാണ്|நீ யார்|நீங்கள் யார்|మీరు ఎవరు|ನೀವು ಯಾರು|আপনি কে|آپ کون|من أنت|кто ты|你是谁|あなたは誰/i;
  var HELLO = /^\s*(hi|hello|hey|namaste|namaskar|vanakkam|hola|bonjour|hallo|olá|ola|привет|здравствуйте|你好|こんにちは|ciao|salve|hoi|halo|selamat (pagi|siang|sore|malam))\b|^\s*(안녕|สวัสดี|درود|नमस्ते|नमस्कार|നമസ്കാരം|ഹലോ|வணக்கம்|నమస్కారం|ನಮಸ್ಕಾರ|নমস্কার|ਸਤ ਸ੍ਰੀ ਅਕਾਲ|سلام|آداب|مرحبا)/i;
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
    ja: ["サイトにはこう書かれています：", "この部分は英語です：", "サイトをご案内します。", "次へ", "案内はここまでです。何でも聞いてください！", "このページの内容：", "サイトを案内", "このページ"],
    it: ["Ecco cosa dice il sito:", "Questa parte del sito è in inglese:", "Ti mostro il sito.", "Avanti", "Il giro è finito. Chiedimi quello che vuoi!", "In questa pagina:", "Visita il sito", "In questa pagina"],
    fa: ["سایت این را می‌گوید:", "این بخش از سایت به انگلیسی است:", "بیایید سایت را با هم بگردیم.", "بعدی", "گردش تمام شد. هر چه می‌خواهید بپرسید!", "در این صفحه:", "گردش در سایت", "در این صفحه"],
    ko: ["사이트에는 이렇게 나와 있어요:", "이 부분은 영어로 되어 있어요:", "사이트를 안내해 드릴게요.", "다음", "안내가 끝났어요. 무엇이든 물어보세요!", "이 페이지에는:", "사이트 둘러보기", "이 페이지"],
    th: ["เว็บไซต์เขียนไว้ว่า:", "ส่วนนี้ของเว็บไซต์เป็นภาษาอังกฤษ:", "มาเที่ยวชมเว็บไซต์กัน", "ถัดไป", "ชมครบแล้ว ถามอะไรก็ได้เลย!", "ในหน้านี้:", "ชมเว็บไซต์", "ในหน้านี้"],
    id: ["Ini kata situsnya:", "Bagian situs ini berbahasa Inggris:", "Mari saya tunjukkan isi situs ini.", "Berikutnya", "Tur selesai. Tanyakan apa saja!", "Di halaman ini:", "Jelajahi situs", "Di halaman ini"],
    nl: ["Dit staat er op de site:", "Dit deel van de site is in het Engels:", "Ik laat je de site zien.", "Volgende", "Dat was de rondleiding. Vraag me alles!", "Op deze pagina:", "Rondleiding", "Op deze pagina"]
  };
  Object.keys(L2).forEach(function (c) {
    var s = L2[c], o = L[c];
    o.read = s[0]; o.enOnly = s[1]; o.tour = s[2]; o.next = s[3]; o.end = s[4]; o.here = s[5]; o.tourBtn = s[6]; o.pageBtn = s[7];
  });

  /* The owl's screen text and notes, in every language:
     subtitle, input placeholder, tip, reading progress ({n} = pages), no voice for the language ({v} = language name),
     browser cannot speak, tap to allow sound, sound did not play, microphone blocked, no voice input, "Auto" */
  var L3 = {
    en: ["Ask in any language", "Type or speak…", "Ask me anything 🦉", "Reading the site… {n} pages so far", "This device has no {v} voice, so I'll type my answers. You can add one in your device's speech settings.", "This browser can't speak aloud, so I'll type. Chrome, Edge or Safari can speak.", "Tap the owl once so it can speak.", "I couldn't play sound here. Check the volume, or open the site in Chrome or Safari.", "Microphone is blocked. You can still type.", "Voice input isn't available here. You can still type.", "Auto"],
    hi: ["किसी भी भाषा में पूछिए", "लिखिए या बोलिए…", "कुछ भी पूछिए 🦉", "साइट पढ़ रहा हूँ… अब तक {n} पृष्ठ", "इस डिवाइस में {v} आवाज़ नहीं है, इसलिए मैं लिखकर जवाब दूँगा। आप डिवाइस की स्पीच सेटिंग में इसे जोड़ सकते हैं।", "यह ब्राउज़र बोल नहीं सकता, इसलिए मैं लिखूँगा। Chrome, Edge या Safari बोल सकते हैं।", "उल्लू को एक बार छुएँ ताकि वह बोल सके।", "यहाँ आवाज़ नहीं चल पाई। वॉल्यूम जाँचें या साइट Chrome या Safari में खोलें।", "माइक्रोफ़ोन बंद है। आप लिख सकते हैं।", "यहाँ बोलकर पूछना उपलब्ध नहीं है। आप लिख सकते हैं।", "स्वतः"],
    ml: ["ഏത് ഭാഷയിലും ചോദിക്കാം", "ടൈപ്പ് ചെയ്യൂ അല്ലെങ്കിൽ സംസാരിക്കൂ…", "എന്തും ചോദിക്കൂ 🦉", "സൈറ്റ് വായിക്കുന്നു… ഇതുവരെ {n} പേജുകൾ", "ഈ ഉപകരണത്തിൽ {v} ശബ്ദമില്ല, അതിനാൽ ഞാൻ എഴുതി മറുപടി നൽകാം. ഉപകരണത്തിന്റെ സ്പീച്ച് സെറ്റിംഗ്സിൽ ഇത് ചേർക്കാം.", "ഈ ബ്രൗസറിന് സംസാരിക്കാനാവില്ല, അതിനാൽ ഞാൻ എഴുതാം. Chrome, Edge, Safari എന്നിവയ്ക്ക് സംസാരിക്കാനാകും.", "സംസാരിക്കാൻ മൂങ്ങയെ ഒരിക്കൽ തൊടൂ.", "ഇവിടെ ശബ്ദം പ്ലേ ചെയ്യാനായില്ല. ശബ്ദനില പരിശോധിക്കൂ, അല്ലെങ്കിൽ സൈറ്റ് Chrome-ലോ Safari-യിലോ തുറക്കൂ.", "മൈക്രോഫോൺ തടഞ്ഞിരിക്കുന്നു. ടൈപ്പ് ചെയ്യാം.", "ഇവിടെ ശബ്ദത്തിലൂടെ ചോദിക്കാനാവില്ല. ടൈപ്പ് ചെയ്യാം.", "സ്വയം"],
    ta: ["எந்த மொழியிலும் கேளுங்கள்", "தட்டச்சு செய்யுங்கள் அல்லது பேசுங்கள்…", "எதையும் கேளுங்கள் 🦉", "தளத்தைப் படிக்கிறேன்… இதுவரை {n} பக்கங்கள்", "இந்தச் சாதனத்தில் {v} குரல் இல்லை, அதனால் எழுத்தில் பதில் தருகிறேன். சாதனத்தின் பேச்சு அமைப்புகளில் அதைச் சேர்க்கலாம்.", "இந்த உலாவியால் பேச முடியாது, அதனால் எழுதுகிறேன். Chrome, Edge அல்லது Safari பேசும்.", "பேசுவதற்கு ஆந்தையை ஒருமுறை தொடுங்கள்.", "இங்கே ஒலியை இயக்க முடியவில்லை. ஒலியளவைச் சரிபாருங்கள், அல்லது தளத்தை Chrome அல்லது Safari-யில் திறங்கள்.", "மைக்ரோஃபோன் தடுக்கப்பட்டுள்ளது. தட்டச்சு செய்யலாம்.", "இங்கே குரல் உள்ளீடு இல்லை. தட்டச்சு செய்யலாம்.", "தானியங்கி"],
    te: ["ఏ భాషలోనైనా అడగండి", "టైప్ చేయండి లేదా మాట్లాడండి…", "ఏదైనా అడగండి 🦉", "సైట్ చదువుతున్నాను… ఇప్పటివరకు {n} పేజీలు", "ఈ పరికరంలో {v} స్వరం లేదు, కాబట్టి నేను రాసి సమాధానం ఇస్తాను. పరికరం స్పీచ్ సెట్టింగ్‌లలో దాన్ని జోడించవచ్చు.", "ఈ బ్రౌజర్ మాట్లాడలేదు, కాబట్టి నేను రాస్తాను. Chrome, Edge లేదా Safari మాట్లాడగలవు.", "మాట్లాడటానికి గుడ్లగూబను ఒకసారి తాకండి.", "ఇక్కడ శబ్దం వినిపించలేకపోయాను. వాల్యూమ్ చూడండి, లేదా సైట్‌ను Chrome లేదా Safariలో తెరవండి.", "మైక్రోఫోన్ నిరోధించబడింది. మీరు టైప్ చేయవచ్చు.", "ఇక్కడ వాయిస్ ఇన్‌పుట్ లేదు. మీరు టైప్ చేయవచ్చు.", "ఆటో"],
    kn: ["ಯಾವುದೇ ಭಾಷೆಯಲ್ಲಿ ಕೇಳಿ", "ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮಾತನಾಡಿ…", "ಏನನ್ನಾದರೂ ಕೇಳಿ 🦉", "ಸೈಟ್ ಓದುತ್ತಿದ್ದೇನೆ… ಇಲ್ಲಿಯವರೆಗೆ {n} ಪುಟಗಳು", "ಈ ಸಾಧನದಲ್ಲಿ {v} ಧ್ವನಿ ಇಲ್ಲ, ಆದ್ದರಿಂದ ನಾನು ಬರೆದು ಉತ್ತರಿಸುತ್ತೇನೆ. ಸಾಧನದ ಸ್ಪೀಚ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಅದನ್ನು ಸೇರಿಸಬಹುದು.", "ಈ ಬ್ರೌಸರ್ ಮಾತನಾಡಲಾರದು, ಆದ್ದರಿಂದ ನಾನು ಬರೆಯುತ್ತೇನೆ. Chrome, Edge ಅಥವಾ Safari ಮಾತನಾಡಬಲ್ಲವು.", "ಮಾತನಾಡಲು ಗೂಬೆಯನ್ನು ಒಮ್ಮೆ ಸ್ಪರ್ಶಿಸಿ.", "ಇಲ್ಲಿ ಧ್ವನಿ ಪ್ಲೇ ಆಗಲಿಲ್ಲ. ವಾಲ್ಯೂಮ್ ಪರಿಶೀಲಿಸಿ, ಅಥವಾ ಸೈಟ್ ಅನ್ನು Chrome ಅಥವಾ Safari ನಲ್ಲಿ ತೆರೆಯಿರಿ.", "ಮೈಕ್ರೊಫೋನ್ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ. ನೀವು ಟೈಪ್ ಮಾಡಬಹುದು.", "ಇಲ್ಲಿ ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಲಭ್ಯವಿಲ್ಲ. ನೀವು ಟೈಪ್ ಮಾಡಬಹುದು.", "ಸ್ವಯಂ"],
    bn: ["যেকোনো ভাষায় জিজ্ঞেস করুন", "লিখুন বা বলুন…", "যা খুশি জিজ্ঞেস করুন 🦉", "সাইট পড়ছি… এ পর্যন্ত {n}টি পাতা", "এই ডিভাইসে {v} কণ্ঠ নেই, তাই আমি লিখে উত্তর দেব। ডিভাইসের স্পিচ সেটিংসে এটি যোগ করতে পারেন।", "এই ব্রাউজার কথা বলতে পারে না, তাই আমি লিখব। Chrome, Edge বা Safari কথা বলতে পারে।", "কথা বলার জন্য পেঁচাটিকে একবার ছুঁয়ে দিন।", "এখানে শব্দ চালাতে পারিনি। ভলিউম দেখুন, অথবা সাইটটি Chrome বা Safari-তে খুলুন।", "মাইক্রোফোন বন্ধ আছে। আপনি লিখতে পারেন।", "এখানে বলে জিজ্ঞেস করা যায় না। আপনি লিখতে পারেন।", "স্বয়ংক্রিয়"],
    mr: ["कोणत्याही भाषेत विचारा", "लिहा किंवा बोला…", "काहीही विचारा 🦉", "साइट वाचत आहे… आतापर्यंत {n} पाने", "या उपकरणात {v} आवाज नाही, म्हणून मी लिहून उत्तर देईन. उपकरणाच्या स्पीच सेटिंग्जमध्ये तो जोडता येईल.", "हा ब्राउझर बोलू शकत नाही, म्हणून मी लिहीन. Chrome, Edge किंवा Safari बोलू शकतात.", "बोलण्यासाठी घुबडाला एकदा स्पर्श करा.", "इथे आवाज वाजवता आला नाही. आवाज तपासा, किंवा साइट Chrome किंवा Safari मध्ये उघडा.", "मायक्रोफोन बंद आहे. तुम्ही लिहू शकता.", "इथे बोलून विचारता येत नाही. तुम्ही लिहू शकता.", "स्वयं"],
    gu: ["કોઈ પણ ભાષામાં પૂછો", "લખો અથવા બોલો…", "કંઈ પણ પૂછો 🦉", "સાઇટ વાંચી રહ્યો છું… અત્યાર સુધી {n} પાનાં", "આ ઉપકરણમાં {v} અવાજ નથી, તેથી હું લખીને જવાબ આપીશ. ઉપકરણની સ્પીચ સેટિંગ્સમાં તે ઉમેરી શકાય.", "આ બ્રાઉઝર બોલી શકતું નથી, તેથી હું લખીશ. Chrome, Edge અથવા Safari બોલી શકે છે.", "બોલવા માટે ઘુવડને એક વાર સ્પર્શ કરો.", "અહીં અવાજ વાગી શક્યો નહીં. વોલ્યુમ તપાસો, અથવા સાઇટ Chrome કે Safari માં ખોલો.", "માઇક્રોફોન બંધ છે. તમે લખી શકો છો.", "અહીં બોલીને પૂછવાની સુવિધા નથી. તમે લખી શકો છો.", "આપોઆપ"],
    pa: ["ਕਿਸੇ ਵੀ ਭਾਸ਼ਾ ਵਿੱਚ ਪੁੱਛੋ", "ਲਿਖੋ ਜਾਂ ਬੋਲੋ…", "ਕੁਝ ਵੀ ਪੁੱਛੋ 🦉", "ਸਾਈਟ ਪੜ੍ਹ ਰਿਹਾ ਹਾਂ… ਹੁਣ ਤੱਕ {n} ਪੰਨੇ", "ਇਸ ਡਿਵਾਈਸ ਵਿੱਚ {v} ਆਵਾਜ਼ ਨਹੀਂ ਹੈ, ਇਸ ਲਈ ਮੈਂ ਲਿਖ ਕੇ ਜਵਾਬ ਦਿਆਂਗਾ। ਡਿਵਾਈਸ ਦੀਆਂ ਸਪੀਚ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਇਹ ਜੋੜੀ ਜਾ ਸਕਦੀ ਹੈ।", "ਇਹ ਬ੍ਰਾਊਜ਼ਰ ਬੋਲ ਨਹੀਂ ਸਕਦਾ, ਇਸ ਲਈ ਮੈਂ ਲਿਖਾਂਗਾ। Chrome, Edge ਜਾਂ Safari ਬੋਲ ਸਕਦੇ ਹਨ।", "ਬੋਲਣ ਲਈ ਉੱਲੂ ਨੂੰ ਇੱਕ ਵਾਰ ਛੂਹੋ।", "ਇੱਥੇ ਆਵਾਜ਼ ਨਹੀਂ ਚੱਲ ਸਕੀ। ਆਵਾਜ਼ ਦੀ ਜਾਂਚ ਕਰੋ, ਜਾਂ ਸਾਈਟ Chrome ਜਾਂ Safari ਵਿੱਚ ਖੋਲ੍ਹੋ।", "ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਬੰਦ ਹੈ। ਤੁਸੀਂ ਲਿਖ ਸਕਦੇ ਹੋ।", "ਇੱਥੇ ਬੋਲ ਕੇ ਪੁੱਛਣ ਦੀ ਸਹੂਲਤ ਨਹੀਂ ਹੈ। ਤੁਸੀਂ ਲਿਖ ਸਕਦੇ ਹੋ।", "ਆਪਣੇ-ਆਪ"],
    ur: ["کسی بھی زبان میں پوچھیں", "لکھیں یا بولیں…", "کچھ بھی پوچھیں 🦉", "سائٹ پڑھ رہا ہوں… اب تک {n} صفحات", "اس آلے میں {v} آواز نہیں ہے، اس لیے میں لکھ کر جواب دوں گا۔ آپ آلے کی اسپیچ سیٹنگز میں اسے شامل کر سکتے ہیں۔", "یہ براؤزر بول نہیں سکتا، اس لیے میں لکھوں گا۔ Chrome، Edge یا Safari بول سکتے ہیں۔", "بولنے کے لیے اُلّو کو ایک بار چھوئیں۔", "یہاں آواز نہیں چل سکی۔ والیوم چیک کریں، یا سائٹ Chrome یا Safari میں کھولیں۔", "مائیکروفون بند ہے۔ آپ لکھ سکتے ہیں۔", "یہاں بول کر پوچھنے کی سہولت نہیں ہے۔ آپ لکھ سکتے ہیں۔", "خودکار"],
    ar: ["اسأل بأي لغة", "اكتب أو تحدّث…", "اسألني أي شيء 🦉", "أقرأ الموقع… {n} صفحة حتى الآن", "لا يوجد صوت {v} على هذا الجهاز، لذا سأكتب إجاباتي. يمكنك إضافته من إعدادات النطق في جهازك.", "هذا المتصفح لا يستطيع النطق، لذا سأكتب. يستطيع Chrome أو Edge أو Safari النطق.", "المس البومة مرة واحدة لتتمكن من الكلام.", "تعذّر تشغيل الصوت هنا. تحقّق من مستوى الصوت، أو افتح الموقع في Chrome أو Safari.", "الميكروفون محظور. يمكنك الكتابة.", "الإدخال الصوتي غير متاح هنا. يمكنك الكتابة.", "تلقائي"],
    es: ["Pregunta en cualquier idioma", "Escribe o habla…", "Pregúntame lo que quieras 🦉", "Leyendo el sitio… {n} páginas hasta ahora", "Este dispositivo no tiene una voz en {v}, así que escribiré mis respuestas. Puedes añadir una en los ajustes de voz del dispositivo.", "Este navegador no puede hablar, así que escribiré. Chrome, Edge o Safari sí pueden.", "Toca el búho una vez para que pueda hablar.", "No pude reproducir sonido aquí. Revisa el volumen o abre el sitio en Chrome o Safari.", "El micrófono está bloqueado. Puedes escribir.", "La entrada de voz no está disponible aquí. Puedes escribir.", "Auto"],
    fr: ["Posez vos questions dans n'importe quelle langue", "Écrivez ou parlez…", "Posez-moi une question 🦉", "Lecture du site… {n} pages pour l'instant", "Cet appareil n'a pas de voix {v}, je vais donc écrire mes réponses. Vous pouvez en ajouter une dans les réglages vocaux de l'appareil.", "Ce navigateur ne peut pas parler, je vais donc écrire. Chrome, Edge ou Safari le peuvent.", "Touchez la chouette une fois pour qu'elle puisse parler.", "Impossible de jouer le son ici. Vérifiez le volume, ou ouvrez le site dans Chrome ou Safari.", "Le micro est bloqué. Vous pouvez écrire.", "La saisie vocale n'est pas disponible ici. Vous pouvez écrire.", "Auto"],
    de: ["Frag in jeder Sprache", "Schreib oder sprich…", "Frag mich alles 🦉", "Lese die Seite… bisher {n} Seiten", "Dieses Gerät hat keine Stimme für {v}, darum schreibe ich meine Antworten. Du kannst eine in den Spracheinstellungen des Geräts hinzufügen.", "Dieser Browser kann nicht sprechen, darum schreibe ich. Chrome, Edge oder Safari können sprechen.", "Tippe einmal auf die Eule, damit sie sprechen kann.", "Ich konnte hier keinen Ton abspielen. Prüfe die Lautstärke oder öffne die Seite in Chrome oder Safari.", "Das Mikrofon ist blockiert. Du kannst trotzdem schreiben.", "Spracheingabe ist hier nicht verfügbar. Du kannst schreiben.", "Auto"],
    pt: ["Pergunte em qualquer idioma", "Escreva ou fale…", "Pergunte o que quiser 🦉", "Lendo o site… {n} páginas até agora", "Este aparelho não tem voz em {v}, então vou escrever as respostas. Você pode adicionar uma nas configurações de fala do aparelho.", "Este navegador não consegue falar, então vou escrever. Chrome, Edge ou Safari conseguem.", "Toque na coruja uma vez para ela poder falar.", "Não consegui tocar som aqui. Verifique o volume ou abra o site no Chrome ou Safari.", "O microfone está bloqueado. Você ainda pode escrever.", "A entrada de voz não está disponível aqui. Você pode escrever.", "Auto"],
    ru: ["Спрашивайте на любом языке", "Напишите или скажите…", "Спросите меня о чём угодно 🦉", "Читаю сайт… уже {n} стр.", "На этом устройстве нет голоса для языка «{v}», поэтому я буду отвечать текстом. Голос можно добавить в настройках речи устройства.", "Этот браузер не умеет говорить вслух, поэтому я буду писать. Chrome, Edge или Safari умеют.", "Коснитесь совы один раз, чтобы она могла говорить.", "Не удалось воспроизвести звук. Проверьте громкость или откройте сайт в Chrome или Safari.", "Микрофон заблокирован. Можно писать.", "Голосовой ввод здесь недоступен. Можно писать.", "Авто"],
    zh: ["用任何语言提问", "输入或说话…", "有问题尽管问 🦉", "正在阅读网站… 已读 {n} 页", "此设备没有{v}语音，所以我会用文字回答。你可以在设备的语音设置中添加。", "此浏览器无法朗读，所以我会用文字回答。Chrome、Edge 或 Safari 可以朗读。", "请点一下猫头鹰，让它能够说话。", "这里无法播放声音。请检查音量，或在 Chrome 或 Safari 中打开本站。", "麦克风已被阻止。你仍然可以输入文字。", "这里无法使用语音输入。你可以输入文字。", "自动"],
    ja: ["どの言語でも質問できます", "入力するか話しかけてください…", "何でも聞いてください 🦉", "サイトを読んでいます… これまでに {n} ページ", "この端末には{v}の音声がないため、文字でお答えします。端末の読み上げ設定で追加できます。", "このブラウザは読み上げができないため、文字でお答えします。Chrome、Edge、Safari なら話せます。", "話せるように、フクロウを一度タップしてください。", "ここでは音を再生できませんでした。音量を確認するか、Chrome または Safari で開いてください。", "マイクがブロックされています。文字入力はできます。", "ここでは音声入力が使えません。文字で入力してください。", "自動"],
    it: ["Chiedi in qualsiasi lingua", "Scrivi o parla…", "Chiedimi qualsiasi cosa 🦉", "Sto leggendo il sito… finora {n} pagine", "Questo dispositivo non ha una voce in {v}, quindi scriverò le risposte. Puoi aggiungerne una nelle impostazioni vocali del dispositivo.", "Questo browser non può parlare, quindi scriverò. Chrome, Edge o Safari possono parlare.", "Tocca il gufo una volta per farlo parlare.", "Non sono riuscito a riprodurre l'audio qui. Controlla il volume o apri il sito in Chrome o Safari.", "Il microfono è bloccato. Puoi comunque scrivere.", "L'input vocale non è disponibile qui. Puoi scrivere.", "Auto"],
    fa: ["به هر زبانی بپرسید", "بنویسید یا بگویید…", "هر چه می‌خواهید بپرسید 🦉", "در حال خواندن سایت… تاکنون {n} صفحه", "این دستگاه صدای {v} ندارد، پس پاسخ‌ها را می‌نویسم. می‌توانید آن را در تنظیمات گفتار دستگاه اضافه کنید.", "این مرورگر نمی‌تواند سخن بگوید، پس می‌نویسم. Chrome، Edge یا Safari می‌توانند.", "یک بار روی جغد بزنید تا بتواند حرف بزند.", "نتوانستم اینجا صدا پخش کنم. بلندی صدا را بررسی کنید یا سایت را در Chrome یا Safari باز کنید.", "میکروفون مسدود است. می‌توانید بنویسید.", "ورودی صوتی اینجا در دسترس نیست. می‌توانید بنویسید.", "خودکار"],
    ko: ["어떤 언어로든 물어보세요", "입력하거나 말하세요…", "무엇이든 물어보세요 🦉", "사이트를 읽는 중… 지금까지 {n}페이지", "이 기기에는 {v} 음성이 없어서 글로 답할게요. 기기의 음성 설정에서 추가할 수 있어요.", "이 브라우저는 소리 내어 읽을 수 없어서 글로 답할게요. Chrome, Edge, Safari는 읽을 수 있어요.", "말할 수 있도록 부엉이를 한 번 눌러 주세요.", "여기서는 소리를 재생하지 못했어요. 볼륨을 확인하거나 Chrome 또는 Safari에서 열어 보세요.", "마이크가 차단되어 있어요. 글로 입력할 수 있어요.", "여기서는 음성 입력을 쓸 수 없어요. 글로 입력해 주세요.", "자동"],
    th: ["ถามได้ทุกภาษา", "พิมพ์หรือพูด…", "ถามอะไรก็ได้ 🦉", "กำลังอ่านเว็บไซต์… อ่านแล้ว {n} หน้า", "อุปกรณ์นี้ไม่มีเสียงภาษา{v} จึงจะตอบเป็นข้อความ คุณเพิ่มเสียงได้ในการตั้งค่าเสียงพูดของอุปกรณ์", "เบราว์เซอร์นี้พูดออกเสียงไม่ได้ จึงจะตอบเป็นข้อความ Chrome, Edge หรือ Safari พูดได้", "แตะนกฮูกหนึ่งครั้งเพื่อให้พูดได้", "เล่นเสียงที่นี่ไม่ได้ ตรวจสอบระดับเสียง หรือเปิดเว็บไซต์ใน Chrome หรือ Safari", "ไมโครโฟนถูกบล็อก คุณยังพิมพ์ได้", "ที่นี่ใช้การพูดสั่งไม่ได้ คุณพิมพ์ได้", "อัตโนมัติ"],
    id: ["Tanyakan dalam bahasa apa pun", "Ketik atau bicara…", "Tanyakan apa saja 🦉", "Membaca situs… sejauh ini {n} halaman", "Perangkat ini tidak punya suara {v}, jadi saya akan menjawab dengan tulisan. Anda bisa menambahkannya di pengaturan suara perangkat.", "Peramban ini tidak bisa berbicara, jadi saya akan menulis. Chrome, Edge, atau Safari bisa berbicara.", "Ketuk burung hantu sekali agar bisa berbicara.", "Suara tidak bisa diputar di sini. Periksa volume, atau buka situs di Chrome atau Safari.", "Mikrofon diblokir. Anda tetap bisa mengetik.", "Input suara tidak tersedia di sini. Anda bisa mengetik.", "Otomatis"],
    nl: ["Vraag in elke taal", "Typ of spreek…", "Vraag me alles 🦉", "De site lezen… tot nu toe {n} pagina's", "Dit apparaat heeft geen {v} stem, dus ik typ mijn antwoorden. Je kunt er een toevoegen in de spraakinstellingen van je apparaat.", "Deze browser kan niet hardop spreken, dus ik typ. Chrome, Edge of Safari kunnen dat wel.", "Tik één keer op de uil zodat hij kan praten.", "Ik kon hier geen geluid afspelen. Controleer het volume of open de site in Chrome of Safari.", "De microfoon is geblokkeerd. Je kunt nog steeds typen.", "Spraakinvoer is hier niet beschikbaar. Je kunt typen.", "Auto"]
  };
  var UKEYS = ["sub", "ph", "tip", "reading", "noVoice", "noSpeech", "tap", "noSound", "micBlocked", "noMic", "auto"];
  Object.keys(L3).forEach(function (c) { UKEYS.forEach(function (k, i) { L[c][k] = L3[c][i]; }); });

  /* The guided tour: the site's main sections, in order */
  var TOUR = [
    { t: "Interactive Tools", h: "Interactive Tools", u: "/tools.html",
      d: { en: "Working models that compute live in your browser, from ancient India and the wider world.", hi: "प्राचीन भारत और दुनिया के कार्यशील मॉडल, जो आपके ब्राउज़र में ही गणना करते हैं।", ml: "പ്രാചീന ഇന്ത്യയിൽ നിന്നും ലോകത്തുനിന്നുമുള്ള, നിങ്ങളുടെ ബ്രൗസറിൽ തന്നെ കണക്കുകൂട്ടുന്ന പ്രവർത്തന മാതൃകകൾ.", ta: "பண்டைய இந்தியா மற்றும் உலகின் செயல்படும் மாதிரிகள், உங்கள் உலாவியிலேயே கணக்கிடுகின்றன." } },
    { t: "The Pilgrimage Atlas", h: "The Pilgrimage Atlas", u: "/sacred-india-pilgrimage-map.html",
      d: { en: "Sacred sites of nine faiths mapped from Kashmir to Kanyakumari, with how to reach them.", hi: "कश्मीर से कन्याकुमारी तक नौ धर्मों के पवित्र स्थल, वहाँ पहुँचने की जानकारी के साथ।", ml: "കശ്മീർ മുതൽ കന്യാകുമാരി വരെ ഒൻപത് മതങ്ങളുടെ പുണ്യസ്ഥലങ്ങൾ, അവിടെ എത്താനുള്ള വഴികളോടെ.", ta: "காஷ்மீர் முதல் கன்னியாகுமரி வரை ஒன்பது சமயங்களின் புனிதத் தலங்கள், அங்கு செல்லும் வழிகளுடன்." } },
    { t: "Traditions", h: "Traditions", u: "/#owl=Traditions",
      d: { en: "Twelve living traditions, from Hinduism, Buddhism, Jainism and Sikhism to Islam, Christianity, Judaism, Zoroastrianism, Taoism, Confucianism, Sufism and the Baha'i Faith, and two lost schools of India, the Ajivikas and the Charvakas.", hi: "बारह जीवित परंपराएँ: हिन्दू, बौद्ध, जैन और सिख से लेकर इस्लाम, ईसाई, यहूदी, पारसी, ताओ, कन्फ़्यूशियस, सूफ़ी और बहाई धर्म तक, और भारत के दो लुप्त मत, आजीविक और चार्वाक।", ml: "പന്ത്രണ്ട് ജീവിക്കുന്ന പാരമ്പര്യങ്ങൾ: ഹിന്ദു, ബുദ്ധ, ജൈന, സിഖ് മുതൽ ഇസ്ലാം, ക്രിസ്തുമതം, യഹൂദമതം, പാഴ്സി, താവോ, കൺഫ്യൂഷ്യസ്, സൂഫി, ബഹായി വരെ; ഒപ്പം ഇന്ത്യയിലെ മറഞ്ഞുപോയ രണ്ട് ദർശനങ്ങൾ, ആജീവികരും ചാർവാകരും.", ta: "பன்னிரண்டு வாழும் மரபுகள்: இந்து, பௌத்தம், சமணம், சீக்கியம் முதல் இஸ்லாம், கிறிஸ்தவம், யூதம், பார்சி, தாவோ, கன்பூசியம், சூஃபி, பஹாய் வரை; மேலும் இந்தியாவின் மறைந்த இரண்டு மரபுகள், ஆசீவகமும் சார்வாகமும்." } },
    { t: "Great Questions", h: "Great Questions", u: "/#owl=Great%20Questions",
      d: { en: "Who am I, what is truth, what is bliss: the big questions, explored side by side across traditions.", hi: "मैं कौन हूँ, सत्य क्या है, आनंद क्या है: बड़े प्रश्न, अलग-अलग परंपराओं में साथ-साथ।", ml: "ഞാൻ ആര്, സത്യം എന്ത്, ആനന്ദം എന്ത്: വലിയ ചോദ്യങ്ങൾ, പാരമ്പര്യങ്ങളിലൂടെ ഒരുമിച്ച്.", ta: "நான் யார், உண்மை என்ன, ஆனந்தம் என்ன: பெரும் கேள்விகள், பல மரபுகளில் அருகருகே." } },
    { t: "Deep Dives", h: "Deep Dives", u: "/#owl=Deep%20Dives",
      d: { en: "Evidence-led research on water engineering, architecture, cosmology and ancient trade.", hi: "जल अभियांत्रिकी, स्थापत्य, ब्रह्मांड विज्ञान और प्राचीन व्यापार पर प्रमाण-आधारित शोध।", ml: "ജലസാങ്കേതികവിദ്യ, വാസ്തുവിദ്യ, പ്രപഞ്ചവിജ്ഞാനം, പ്രാചീന വ്യാപാരം എന്നിവയെക്കുറിച്ചുള്ള തെളിവധിഷ്ഠിത പഠനങ്ങൾ.", ta: "நீர்ப் பொறியியல், கட்டிடக்கலை, அண்டவியல், பண்டைய வணிகம் பற்றிய சான்றுகளை அடிப்படையாகக் கொண்ட ஆய்வுகள்." } },
    { t: "Cultures of the World", h: "Cultures of the World", u: "/cultures-of-the-world.html",
      d: { en: "Countries of the world: capitals, languages, foods and living traditions.", hi: "दुनिया के देश: राजधानियाँ, भाषाएँ, भोजन और जीवित परंपराएँ।", ml: "ലോകരാജ്യങ്ങൾ: തലസ്ഥാനങ്ങൾ, ഭാഷകൾ, ഭക്ഷണം, ജീവിക്കുന്ന പാരമ്പര്യങ്ങൾ.", ta: "உலக நாடுகள்: தலைநகரங்கள், மொழிகள், உணவுகள், வாழும் மரபுகள்." } },
    { t: "Sacred Calendar", h: "", u: "/sacred-calendar.html",
      d: { en: "Today's sky and the sacred days and festivals coming up.", hi: "आज का आकाश और आने वाले पवित्र दिन व त्योहार।", ml: "ഇന്നത്തെ ആകാശവും വരാനിരിക്കുന്ന പുണ്യദിനങ്ങളും ഉത്സവങ്ങളും.", ta: "இன்றைய வானமும் வரவிருக்கும் புனித நாட்களும் திருவிழாக்களும்." } }
  ];

  /* The tour in every language: [title, description] for each stop, in TOUR order.
     Hindi, Malayalam and Tamil descriptions are written in TOUR itself; their titles are here. */
  var TOUR_I18N = {
    hi: [["इंटरैक्टिव टूल"], ["तीर्थ एटलस"], ["परंपराएँ"], ["महान प्रश्न"], ["गहन अध्ययन"], ["विश्व की संस्कृतियाँ"], ["पवित्र पंचांग"]],
    ml: [["ഇന്ററാക്ടീവ് ടൂളുകൾ"], ["തീർത്ഥാടന അറ്റ്ലസ്"], ["പാരമ്പര്യങ്ങൾ"], ["മഹാചോദ്യങ്ങൾ"], ["ആഴത്തിലുള്ള പഠനങ്ങൾ"], ["ലോകസംസ്കാരങ്ങൾ"], ["പുണ്യ കലണ്ടർ"]],
    ta: [["ஊடாடும் கருவிகள்"], ["புனிதப் பயண அட்லஸ்"], ["மரபுகள்"], ["பெரும் கேள்விகள்"], ["ஆழ்ந்த ஆய்வுகள்"], ["உலகப் பண்பாடுகள்"], ["புனித நாட்காட்டி"]],
    te: [["ఇంటరాక్టివ్ ఉపకరణాలు", "ప్రాచీన భారతం మరియు ప్రపంచం నుండి, మీ బ్రౌజర్‌లోనే లెక్కించే పనిచేసే నమూనాలు."],
         ["తీర్థయాత్ర అట్లాస్", "కాశ్మీర్ నుండి కన్యాకుమారి వరకు తొమ్మిది మతాల పవిత్ర స్థలాల పటం, అక్కడికి ఎలా చేరాలో కూడా."],
         ["సంప్రదాయాలు", "పన్నెండు సజీవ సంప్రదాయాలు: హిందూ, బౌద్ధ, జైన, సిక్కు నుండి ఇస్లాం, క్రైస్తవ, యూదు, జొరాస్ట్రియన్, తావో, కన్ఫ్యూషియస్, సూఫీ, బహాయి వరకు; భారతదేశంలో అంతరించిన రెండు మతాలు, ఆజీవికులు మరియు చార్వాకులు కూడా."],
         ["మహా ప్రశ్నలు", "నేను ఎవరు, సత్యం ఏమిటి, ఆనందం ఏమిటి: పెద్ద ప్రశ్నలు, సంప్రదాయాల వారీగా పక్కపక్కనే."],
         ["లోతైన అధ్యయనాలు", "జల ఇంజనీరింగ్, వాస్తుశిల్పం, విశ్వశాస్త్రం, ప్రాచీన వాణిజ్యంపై ఆధారాలతో కూడిన పరిశోధన."],
         ["ప్రపంచ సంస్కృతులు", "ప్రపంచ దేశాలు: రాజధానులు, భాషలు, ఆహారాలు, జీవించే సంప్రదాయాలు."],
         ["పవిత్ర క్యాలెండర్", "నేటి ఆకాశం మరియు రాబోయే పవిత్ర దినాలు, పండుగలు."]],
    kn: [["ಸಂವಾದಾತ್ಮಕ ಉಪಕರಣಗಳು", "ಪ್ರಾಚೀನ ಭಾರತ ಮತ್ತು ಜಗತ್ತಿನ, ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲೇ ಲೆಕ್ಕ ಹಾಕುವ ಕಾರ್ಯನಿರತ ಮಾದರಿಗಳು."],
         ["ತೀರ್ಥಯಾತ್ರೆ ಅಟ್ಲಾಸ್", "ಕಾಶ್ಮೀರದಿಂದ ಕನ್ಯಾಕುಮಾರಿಯವರೆಗೆ ಒಂಬತ್ತು ಧರ್ಮಗಳ ಪವಿತ್ರ ಸ್ಥಳಗಳ ನಕ್ಷೆ, ಅಲ್ಲಿಗೆ ತಲುಪುವ ಮಾಹಿತಿಯೊಂದಿಗೆ."],
         ["ಸಂಪ್ರದಾಯಗಳು", "ಹನ್ನೆರಡು ಜೀವಂತ ಪರಂಪರೆಗಳು: ಹಿಂದೂ, ಬೌದ್ಧ, ಜೈನ, ಸಿಖ್‌ನಿಂದ ಇಸ್ಲಾಂ, ಕ್ರೈಸ್ತ, ಯಹೂದಿ, ಜೊರಾಸ್ಟ್ರಿಯನ್, ತಾವೋ, ಕನ್‌ಫ್ಯೂಷಿಯಸ್, ಸೂಫಿ, ಬಹಾಯಿ ವರೆಗೆ; ಜೊತೆಗೆ ಭಾರತದ ಕಳೆದುಹೋದ ಎರಡು ಪಂಥಗಳು, ಆಜೀವಿಕರು ಮತ್ತು ಚಾರ್ವಾಕರು."],
         ["ಮಹಾ ಪ್ರಶ್ನೆಗಳು", "ನಾನು ಯಾರು, ಸತ್ಯ ಎಂದರೇನು, ಆನಂದ ಎಂದರೇನು: ದೊಡ್ಡ ಪ್ರಶ್ನೆಗಳು, ಸಂಪ್ರದಾಯಗಳಾದ್ಯಂತ ಪಕ್ಕಪಕ್ಕದಲ್ಲಿ."],
         ["ಆಳವಾದ ಅಧ್ಯಯನಗಳು", "ಜಲ ತಂತ್ರಜ್ಞಾನ, ವಾಸ್ತುಶಿಲ್ಪ, ವಿಶ್ವವಿಜ್ಞಾನ ಮತ್ತು ಪ್ರಾಚೀನ ವ್ಯಾಪಾರದ ಕುರಿತು ಪುರಾವೆ ಆಧಾರಿತ ಸಂಶೋಧನೆ."],
         ["ವಿಶ್ವದ ಸಂಸ್ಕೃತಿಗಳು", "ಪ್ರಪಂಚದ ದೇಶಗಳು: ರಾಜಧಾನಿಗಳು, ಭಾಷೆಗಳು, ಆಹಾರಗಳು ಮತ್ತು ಜೀವಂತ ಸಂಪ್ರದಾಯಗಳು."],
         ["ಪವಿತ್ರ ಪಂಚಾಂಗ", "ಇಂದಿನ ಆಕಾಶ ಮತ್ತು ಮುಂಬರುವ ಪವಿತ್ರ ದಿನಗಳು, ಹಬ್ಬಗಳು."]],
    bn: [["ইন্টারঅ্যাক্টিভ টুলস", "প্রাচীন ভারত ও বিশ্বের কার্যকর মডেল, যা আপনার ব্রাউজারেই গণনা করে।"],
         ["তীর্থ অ্যাটলাস", "কাশ্মীর থেকে কন্যাকুমারী পর্যন্ত নয়টি ধর্মের পবিত্র স্থানের মানচিত্র, সেখানে পৌঁছানোর উপায়সহ।"],
         ["ঐতিহ্য", "বারোটি জীবন্ত ঐতিহ্য: হিন্দু, বৌদ্ধ, জৈন ও শিখ থেকে ইসলাম, খ্রিস্টান, ইহুদি, পারসি, তাও, কনফুসীয়, সুফি ও বাহাই পর্যন্ত; আর ভারতের দুটি হারিয়ে যাওয়া মত, আজীবিক ও চার্বাক।"],
         ["মহান প্রশ্ন", "আমি কে, সত্য কী, আনন্দ কী: বড় প্রশ্নগুলি, বিভিন্ন ঐতিহ্যে পাশাপাশি।"],
         ["গভীর অনুসন্ধান", "জল প্রকৌশল, স্থাপত্য, সৃষ্টিতত্ত্ব ও প্রাচীন বাণিজ্য নিয়ে প্রমাণভিত্তিক গবেষণা।"],
         ["বিশ্বের সংস্কৃতি", "বিশ্বের দেশ: রাজধানী, ভাষা, খাবার ও জীবন্ত ঐতিহ্য।"],
         ["পবিত্র পঞ্জিকা", "আজকের আকাশ এবং আসন্ন পবিত্র দিন ও উৎসব।"]],
    mr: [["परस्परसंवादी साधने", "प्राचीन भारत आणि जगातील कार्यरत प्रतिकृती, ज्या तुमच्या ब्राउझरमध्येच गणना करतात."],
         ["तीर्थक्षेत्र नकाशा", "काश्मीरपासून कन्याकुमारीपर्यंत नऊ धर्मांची पवित्र स्थळे, तिथे कसे पोहोचायचे यासह."],
         ["परंपरा", "बारा जिवंत परंपरा: हिंदू, बौद्ध, जैन आणि शीख ते इस्लाम, ख्रिस्ती, ज्यू, पारशी, ताओ, कन्फ्यूशियस, सूफी आणि बहाई; आणि भारतातील दोन लुप्त मते, आजीविक आणि चार्वाक."],
         ["महान प्रश्न", "मी कोण आहे, सत्य काय आहे, आनंद काय आहे: मोठे प्रश्न, विविध परंपरांमध्ये शेजारी-शेजारी."],
         ["सखोल अभ्यास", "जल अभियांत्रिकी, स्थापत्य, विश्वरचनाशास्त्र आणि प्राचीन व्यापार यांवर पुराव्यांवर आधारित संशोधन."],
         ["जगातील संस्कृती", "जगातील देश: राजधान्या, भाषा, खाद्यपदार्थ आणि जिवंत परंपरा."],
         ["पवित्र पंचांग", "आजचे आकाश आणि येणारे पवित्र दिवस व सण."]],
    gu: [["ઇન્ટરેક્ટિવ સાધનો", "પ્રાચીન ભારત અને વિશ્વના કાર્યરત મોડેલ, જે તમારા બ્રાઉઝરમાં જ ગણતરી કરે છે."],
         ["તીર્થ એટલાસ", "કાશ્મીરથી કન્યાકુમારી સુધી નવ ધર્મોનાં પવિત્ર સ્થળો, ત્યાં કેવી રીતે પહોંચવું તે સાથે."],
         ["પરંપરાઓ", "બાર જીવંત પરંપરાઓ: હિંદુ, બૌદ્ધ, જૈન અને શીખથી લઈને ઇસ્લામ, ખ્રિસ્તી, યહૂદી, પારસી, તાઓ, કન્ફ્યુશિયસ, સૂફી અને બહાઈ સુધી; અને ભારતના બે લુપ્ત મત, આજીવિક અને ચાર્વાક."],
         ["મહાન પ્રશ્નો", "હું કોણ છું, સત્ય શું છે, આનંદ શું છે: મોટા પ્રશ્નો, વિવિધ પરંપરાઓમાં સાથે-સાથે."],
         ["ઊંડા અભ્યાસ", "જળ ઇજનેરી, સ્થાપત્ય, બ્રહ્માંડવિજ્ઞાન અને પ્રાચીન વેપાર પર પુરાવા આધારિત સંશોધન."],
         ["વિશ્વની સંસ્કૃતિઓ", "વિશ્વના દેશો: રાજધાનીઓ, ભાષાઓ, ખોરાક અને જીવંત પરંપરાઓ."],
         ["પવિત્ર પંચાંગ", "આજનું આકાશ અને આવનારા પવિત્ર દિવસો તથા તહેવારો."]],
    pa: [["ਇੰਟਰਐਕਟਿਵ ਸੰਦ", "ਪ੍ਰਾਚੀਨ ਭਾਰਤ ਅਤੇ ਦੁਨੀਆ ਦੇ ਕੰਮ ਕਰਦੇ ਮਾਡਲ, ਜੋ ਤੁਹਾਡੇ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਹੀ ਗਿਣਤੀ ਕਰਦੇ ਹਨ।"],
         ["ਤੀਰਥ ਐਟਲਸ", "ਕਸ਼ਮੀਰ ਤੋਂ ਕੰਨਿਆਕੁਮਾਰੀ ਤੱਕ ਨੌਂ ਧਰਮਾਂ ਦੇ ਪਵਿੱਤਰ ਸਥਾਨ, ਉੱਥੇ ਪਹੁੰਚਣ ਦੀ ਜਾਣਕਾਰੀ ਸਮੇਤ।"],
         ["ਪਰੰਪਰਾਵਾਂ", "ਬਾਰਾਂ ਜੀਵੰਤ ਪਰੰਪਰਾਵਾਂ: ਹਿੰਦੂ, ਬੁੱਧ, ਜੈਨ ਅਤੇ ਸਿੱਖ ਤੋਂ ਇਸਲਾਮ, ਈਸਾਈ, ਯਹੂਦੀ, ਪਾਰਸੀ, ਤਾਓ, ਕਨਫ਼ਿਊਸ਼ੀਅਸ, ਸੂਫ਼ੀ ਅਤੇ ਬਹਾਈ ਤੱਕ; ਅਤੇ ਭਾਰਤ ਦੇ ਦੋ ਲੁਪਤ ਮਤ, ਆਜੀਵਕ ਅਤੇ ਚਾਰਵਾਕ।"],
         ["ਮਹਾਨ ਸਵਾਲ", "ਮੈਂ ਕੌਣ ਹਾਂ, ਸੱਚ ਕੀ ਹੈ, ਅਨੰਦ ਕੀ ਹੈ: ਵੱਡੇ ਸਵਾਲ, ਵੱਖ-ਵੱਖ ਪਰੰਪਰਾਵਾਂ ਵਿੱਚ ਨਾਲ-ਨਾਲ।"],
         ["ਡੂੰਘੇ ਅਧਿਐਨ", "ਜਲ ਇੰਜੀਨੀਅਰਿੰਗ, ਭਵਨ ਨਿਰਮਾਣ, ਬ੍ਰਹਿਮੰਡ ਵਿਗਿਆਨ ਅਤੇ ਪ੍ਰਾਚੀਨ ਵਪਾਰ ਬਾਰੇ ਸਬੂਤਾਂ ਉੱਤੇ ਅਧਾਰਿਤ ਖੋਜ।"],
         ["ਦੁਨੀਆ ਦੀਆਂ ਸੰਸਕ੍ਰਿਤੀਆਂ", "ਦੁਨੀਆ ਦੇ ਦੇਸ਼: ਰਾਜਧਾਨੀਆਂ, ਭਾਸ਼ਾਵਾਂ, ਖਾਣੇ ਅਤੇ ਜਿਉਂਦੀਆਂ ਪਰੰਪਰਾਵਾਂ।"],
         ["ਪਵਿੱਤਰ ਕੈਲੰਡਰ", "ਅੱਜ ਦਾ ਅਸਮਾਨ ਅਤੇ ਆਉਣ ਵਾਲੇ ਪਵਿੱਤਰ ਦਿਨ ਤੇ ਤਿਉਹਾਰ।"]],
    ur: [["انٹرایکٹو ٹولز", "قدیم ہندوستان اور دنیا کے کام کرنے والے ماڈل، جو آپ کے براؤزر میں ہی حساب لگاتے ہیں۔"],
         ["زیارت اٹلس", "کشمیر سے کنیاکماری تک نو مذاہب کے مقدس مقامات، وہاں پہنچنے کی معلومات کے ساتھ۔"],
         ["روایات", "بارہ زندہ روایات: ہندو، بدھ، جین اور سکھ سے لے کر اسلام، مسیحیت، یہودیت، پارسی، تاؤ، کنفیوشس، صوفی اور بہائی تک؛ اور ہندوستان کے دو معدوم مکاتب، آجیوک اور چارواک۔"],
         ["عظیم سوالات", "میں کون ہوں، سچ کیا ہے، سرور کیا ہے: بڑے سوالات، مختلف روایات میں ساتھ ساتھ۔"],
         ["گہرے مطالعے", "آبی انجینئرنگ، فنِ تعمیر، کائنات کے تصورات اور قدیم تجارت پر شواہد پر مبنی تحقیق۔"],
         ["دنیا کی ثقافتیں", "دنیا کے ممالک: دارالحکومت، زبانیں، کھانے اور زندہ روایات۔"],
         ["مقدس کیلنڈر", "آج کا آسمان اور آنے والے مقدس دن اور تہوار۔"]],
    ar: [["أدوات تفاعلية", "نماذج عاملة تحسب مباشرة في متصفحك، من الهند القديمة والعالم الأوسع."],
         ["أطلس الحج", "مواقع مقدسة لتسعة أديان على خريطة من كشمير إلى كانياكوماري، مع طرق الوصول إليها."],
         ["التقاليد", "اثنا عشر تقليدًا حيًّا، من الهندوسية والبوذية والجاينية والسيخية إلى الإسلام والمسيحية واليهودية والزرادشتية والطاوية والكونفوشيوسية والصوفية والبهائية، ومدرستان هنديتان مندثرتان: الآجيفيكا والتشارفاكا."],
         ["الأسئلة الكبرى", "من أنا، وما الحقيقة، وما النعيم: الأسئلة الكبرى، جنبًا إلى جنب عبر التقاليد."],
         ["دراسات معمّقة", "أبحاث قائمة على الأدلة في هندسة المياه والعمارة وعلم الكون والتجارة القديمة."],
         ["ثقافات العالم", "بلدان العالم: العواصم واللغات والأطعمة والتقاليد الحية."],
         ["التقويم المقدس", "سماء اليوم والأيام المقدسة والأعياد القادمة."]],
    es: [["Herramientas interactivas", "Modelos que calculan en vivo en tu navegador, de la India antigua y del resto del mundo."],
         ["Atlas de peregrinación", "Lugares sagrados de nueve religiones en un mapa de Cachemira a Kanyakumari, con cómo llegar."],
         ["Tradiciones", "Doce tradiciones vivas, del hinduismo, el budismo, el jainismo y el sijismo al islam, el cristianismo, el judaísmo, el zoroastrismo, el taoísmo, el confucianismo, el sufismo y la fe bahá'í, y dos escuelas desaparecidas de la India, los ajivikas y los charvakas."],
         ["Grandes preguntas", "Quién soy, qué es la verdad, qué es la dicha: las grandes preguntas, lado a lado en las tradiciones."],
         ["A fondo", "Investigación basada en evidencias sobre ingeniería hidráulica, arquitectura, cosmología y comercio antiguo."],
         ["Culturas del mundo", "Países del mundo: capitales, idiomas, comidas y tradiciones vivas."],
         ["Calendario sagrado", "El cielo de hoy y los próximos días sagrados y fiestas."]],
    fr: [["Outils interactifs", "Des modèles qui calculent en direct dans votre navigateur, de l'Inde ancienne et du reste du monde."],
         ["Atlas des pèlerinages", "Les lieux saints de neuf religions sur une carte du Cachemire à Kanyakumari, avec comment s'y rendre."],
         ["Traditions", "Douze traditions vivantes, de l'hindouisme, du bouddhisme, du jaïnisme et du sikhisme à l'islam, au christianisme, au judaïsme, au zoroastrisme, au taoïsme, au confucianisme, au soufisme et à la foi bahá'íe, et deux écoles disparues de l'Inde, les Ajivikas et les Charvakas."],
         ["Grandes questions", "Qui suis-je, qu'est-ce que la vérité, qu'est-ce que la béatitude : les grandes questions, côte à côte dans les traditions."],
         ["Dossiers", "Des recherches fondées sur les preuves : ingénierie de l'eau, architecture, cosmologie et commerce ancien."],
         ["Cultures du monde", "Les pays du monde : capitales, langues, cuisines et traditions vivantes."],
         ["Calendrier sacré", "Le ciel du jour et les prochains jours sacrés et fêtes."]],
    de: [["Interaktive Werkzeuge", "Funktionierende Modelle aus dem alten Indien und der ganzen Welt, die live in deinem Browser rechnen."],
         ["Pilgeratlas", "Heilige Stätten von neun Religionen auf einer Karte von Kaschmir bis Kanyakumari, mit Anreise."],
         ["Traditionen", "Zwölf lebendige Traditionen, von Hinduismus, Buddhismus, Jainismus und Sikhismus bis zu Islam, Christentum, Judentum, Zoroastrismus, Taoismus, Konfuzianismus, Sufismus und Bahai-Religion, dazu zwei verschwundene Schulen Indiens, die Ajivikas und die Charvakas."],
         ["Große Fragen", "Wer bin ich, was ist Wahrheit, was ist Glückseligkeit: die großen Fragen, nebeneinander in den Traditionen."],
         ["Vertiefungen", "Belegte Forschung zu Wasserbau, Architektur, Kosmologie und antikem Handel."],
         ["Kulturen der Welt", "Die Länder der Welt: Hauptstädte, Sprachen, Speisen und lebendige Traditionen."],
         ["Heiliger Kalender", "Der Himmel von heute und die kommenden heiligen Tage und Feste."]],
    pt: [["Ferramentas interativas", "Modelos que calculam ao vivo no seu navegador, da Índia antiga e do resto do mundo."],
         ["Atlas de peregrinação", "Locais sagrados de nove religiões num mapa de Caxemira a Kanyakumari, com como chegar."],
         ["Tradições", "Doze tradições vivas, do hinduísmo, budismo, jainismo e siquismo ao islão, cristianismo, judaísmo, zoroastrismo, taoísmo, confucionismo, sufismo e fé bahá'í, e duas escolas desaparecidas da Índia, os ajivikas e os charvakas."],
         ["Grandes perguntas", "Quem sou eu, o que é a verdade, o que é a bem-aventurança: as grandes perguntas, lado a lado nas tradições."],
         ["Aprofundamentos", "Pesquisa baseada em evidências sobre engenharia hidráulica, arquitetura, cosmologia e comércio antigo."],
         ["Culturas do mundo", "Países do mundo: capitais, idiomas, comidas e tradições vivas."],
         ["Calendário sagrado", "O céu de hoje e os próximos dias sagrados e festas."]],
    ru: [["Интерактивные инструменты", "Работающие модели из Древней Индии и всего мира, которые считают прямо в вашем браузере."],
         ["Атлас паломничества", "Святые места девяти религий на карте от Кашмира до Каньякумари, с тем, как до них добраться."],
         ["Традиции", "Двенадцать живых традиций, от индуизма, буддизма, джайнизма и сикхизма до ислама, христианства, иудаизма, зороастризма, даосизма, конфуцианства, суфизма и веры бахаи, и две исчезнувшие школы Индии, адживики и чарваки."],
         ["Великие вопросы", "Кто я, что есть истина, что есть блаженство: великие вопросы, бок о бок в разных традициях."],
         ["Подробно", "Исследования, основанные на фактах: гидротехника, архитектура, космология и древняя торговля."],
         ["Культуры мира", "Страны мира: столицы, языки, кухня и живые традиции."],
         ["Священный календарь", "Сегодняшнее небо и ближайшие священные дни и праздники."]],
    zh: [["互动工具", "来自古印度和世界各地的可运行模型，直接在你的浏览器中计算。"],
         ["朝圣地图", "从克什米尔到坎尼亚库马里，九种宗教的圣地地图，并附交通方式。"],
         ["宗教传统", "十二个仍在延续的传统：从印度教、佛教、耆那教、锡克教，到伊斯兰教、基督教、犹太教、琐罗亚斯德教、道教、儒家、苏菲派和巴哈伊信仰；还有印度两个已消失的学派：阿耆毗伽派和顺世论（遮婆迦派）。"],
         ["伟大的问题", "我是谁，什么是真理，什么是至乐：这些大问题，在各传统中并列探讨。"],
         ["深度专题", "关于水利工程、建筑、宇宙观和古代贸易的循证研究。"],
         ["世界文化", "世界各国：首都、语言、饮食和活的传统。"],
         ["神圣历法", "今天的天空，以及即将到来的圣日和节日。"]],
    ja: [["インタラクティブツール", "古代インドと世界のしくみを、ブラウザの中でそのまま計算する動くモデルです。"],
         ["巡礼アトラス", "カシミールからカニャークマリまで、九つの宗教の聖地を地図で。行き方も紹介。"],
         ["宗教と伝統", "十二の生きた伝統：ヒンドゥー教、仏教、ジャイナ教、シク教から、イスラム教、キリスト教、ユダヤ教、ゾロアスター教、道教、儒教、スーフィズム、バハイ教まで。さらにインドの消えた二つの学派、アージーヴィカ教とチャールヴァーカ派。"],
         ["大いなる問い", "私は誰か、真理とは何か、至福とは何か。大きな問いを、伝統ごとに並べて考えます。"],
         ["深掘り", "水利技術、建築、宇宙観、古代交易についての、根拠に基づく調査。"],
         ["世界の文化", "世界の国々：首都、言語、食べ物、生きた伝統。"],
         ["聖なる暦", "今日の空と、これからの聖なる日や祭り。"]],
    it: [["Strumenti interattivi", "Modelli funzionanti che calcolano dal vivo nel tuo browser, dall'India antica e dal resto del mondo."],
         ["Atlante dei pellegrinaggi", "Luoghi sacri di nove religioni su una mappa dal Kashmir a Kanyakumari, con come arrivarci."],
         ["Tradizioni", "Dodici tradizioni vive, dall'induismo, buddhismo, giainismo e sikhismo all'islam, cristianesimo, ebraismo, zoroastrismo, taoismo, confucianesimo, sufismo e fede bahá'í, e due scuole scomparse dell'India, gli Ajivika e i Charvaka."],
         ["Grandi domande", "Chi sono, che cos'è la verità, che cos'è la beatitudine: le grandi domande, fianco a fianco tra le tradizioni."],
         ["Approfondimenti", "Ricerche basate sulle prove su ingegneria idraulica, architettura, cosmologia e commercio antico."],
         ["Culture del mondo", "I paesi del mondo: capitali, lingue, cibi e tradizioni vive."],
         ["Calendario sacro", "Il cielo di oggi e i prossimi giorni sacri e feste."]],
    fa: [["ابزارهای تعاملی", "مدل‌های کارآمد از هند باستان و سراسر جهان که مستقیماً در مرورگر شما محاسبه می‌کنند."],
         ["اطلس زیارت", "اماکن مقدس نُه دین بر نقشه‌ای از کشمیر تا کانیاکوماری، همراه با راه رسیدن به آن‌ها."],
         ["سنت‌ها", "دوازده سنت زنده، از هندوئیسم، بودیسم، جینیسم و سیک تا اسلام، مسیحیت، یهودیت، زرتشتی، تائوئیسم، کنفوسیوسیسم، تصوف و آیین بهائی، و دو مکتب ازمیان‌رفتهٔ هند، آجیویکه و چارواکه."],
         ["پرسش‌های بزرگ", "من کیستم، حقیقت چیست، سعادت چیست: پرسش‌های بزرگ، در کنار هم در سنت‌های گوناگون."],
         ["پژوهش‌های عمیق", "پژوهش‌های مبتنی بر شواهد درباره مهندسی آب، معماری، کیهان‌شناسی و تجارت باستان."],
         ["فرهنگ‌های جهان", "کشورهای جهان: پایتخت‌ها، زبان‌ها، خوراک‌ها و سنت‌های زنده."],
         ["تقویم مقدس", "آسمان امروز و روزهای مقدس و جشن‌های پیش رو."]],
    ko: [["인터랙티브 도구", "고대 인도와 세계 곳곳의 원리를 브라우저에서 바로 계산하는 작동 모델입니다."],
         ["순례 지도", "카슈미르에서 칸야쿠마리까지 아홉 종교의 성지를 지도에 담고, 가는 방법도 안내합니다."],
         ["전통", "열두 개의 살아 있는 전통: 힌두교, 불교, 자이나교, 시크교에서 이슬람교, 그리스도교, 유대교, 조로아스터교, 도교, 유교, 수피즘, 바하이 신앙까지, 그리고 인도의 사라진 두 학파, 아지비카와 차르바카."],
         ["위대한 질문", "나는 누구인가, 진리란 무엇인가, 지복이란 무엇인가: 큰 질문들을 여러 전통에서 나란히 살펴봅니다."],
         ["심층 탐구", "수리 공학, 건축, 우주론, 고대 무역에 관한 근거 중심의 연구."],
         ["세계의 문화", "세계의 나라들: 수도, 언어, 음식, 살아 있는 전통."],
         ["성스러운 달력", "오늘의 하늘과 다가오는 성스러운 날과 축제."]],
    th: [["เครื่องมือแบบโต้ตอบ", "แบบจำลองที่คำนวณได้จริงในเบราว์เซอร์ของคุณ จากอินเดียโบราณและทั่วโลก"],
         ["แผนที่แสวงบุญ", "แผนที่สถานที่ศักดิ์สิทธิ์ของเก้าศาสนา จากแคชเมียร์ถึงกันยากุมารี พร้อมวิธีเดินทาง"],
         ["ศาสนาและประเพณี", "สิบสองประเพณีที่ยังมีชีวิต ตั้งแต่ศาสนาฮินดู พุทธ เชน และซิกข์ ไปจนถึงอิสลาม คริสต์ ยิว โซโรอัสเตอร์ เต๋า ขงจื๊อ ซูฟี และบาไฮ รวมทั้งสองสำนักที่สูญหายไปของอินเดีย คืออาชีวกและจารวาก"],
         ["คำถามยิ่งใหญ่", "ฉันคือใคร ความจริงคืออะไร บรมสุขคืออะไร: คำถามใหญ่ที่สำรวจเคียงกันในแต่ละประเพณี"],
         ["เจาะลึก", "งานค้นคว้าที่อิงหลักฐาน เรื่องวิศวกรรมน้ำ สถาปัตยกรรม จักรวาลวิทยา และการค้าโบราณ"],
         ["วัฒนธรรมทั่วโลก", "ประเทศทั่วโลก: เมืองหลวง ภาษา อาหาร และประเพณีที่ยังมีชีวิต"],
         ["ปฏิทินศักดิ์สิทธิ์", "ท้องฟ้าวันนี้ และวันศักดิ์สิทธิ์กับเทศกาลที่กำลังจะมาถึง"]],
    id: [["Alat interaktif", "Model yang bekerja dan menghitung langsung di peramban Anda, dari India kuno dan seluruh dunia."],
         ["Atlas Ziarah", "Tempat suci sembilan agama dipetakan dari Kashmir hingga Kanyakumari, beserta cara ke sana."],
         ["Tradisi", "Dua belas tradisi yang masih hidup, dari Hindu, Buddha, Jain, dan Sikh hingga Islam, Kristen, Yahudi, Zoroaster, Tao, Konfusianisme, Sufi, dan Baha'i, serta dua aliran India yang telah hilang, Ajivika dan Charvaka."],
         ["Pertanyaan Besar", "Siapa aku, apa itu kebenaran, apa itu kebahagiaan sejati: pertanyaan besar, berdampingan lintas tradisi."],
         ["Kajian Mendalam", "Riset berbasis bukti tentang teknik pengairan, arsitektur, kosmologi, dan perdagangan kuno."],
         ["Budaya Dunia", "Negara-negara di dunia: ibu kota, bahasa, makanan, dan tradisi yang hidup."],
         ["Kalender Suci", "Langit hari ini serta hari suci dan perayaan yang akan datang."]],
    nl: [["Interactieve hulpmiddelen", "Werkende modellen uit het oude India en de rest van de wereld, die live in je browser rekenen."],
         ["Pelgrimsatlas", "Heilige plaatsen van negen religies op een kaart van Kasjmir tot Kanyakumari, met hoe je er komt."],
         ["Tradities", "Twaalf levende tradities, van hindoeïsme, boeddhisme, jaïnisme en sikhisme tot islam, christendom, jodendom, zoroastrisme, taoïsme, confucianisme, soefisme en het bahá'í-geloof, en twee verdwenen scholen van India, de Ajivika's en de Charvaka's."],
         ["Grote vragen", "Wie ben ik, wat is waarheid, wat is gelukzaligheid: de grote vragen, naast elkaar in de tradities."],
         ["Verdieping", "Onderzoek op basis van bewijs over waterbouw, architectuur, kosmologie en oude handel."],
         ["Culturen van de wereld", "Landen van de wereld: hoofdsteden, talen, gerechten en levende tradities."],
         ["Heilige kalender", "De hemel van vandaag en de komende heilige dagen en feesten."]]
  };
  TOUR.forEach(function (s, i) {
    s.tt = { en: s.t };
    Object.keys(TOUR_I18N).forEach(function (c) {
      var r = TOUR_I18N[c][i];
      s.tt[c] = r[0];
      if (r[1] && !s.d[c]) s.d[c] = r[1];
    });
  });

  /* ---------- State ---------- */
  var CFG = window.OwlGuideConfig || {};
  var store = { get: function (k) { try { return localStorage.getItem("owlGuide." + k); } catch (e) { return null; } },
                set: function (k, v) { try { localStorage.setItem("owlGuide." + k, v); } catch (e) {} } };
  function baseLang(code) { return String(code || "en").toLowerCase().split(/[-_]/)[0]; }
  /* The language chosen in the site's own 文A menu (Google's "googtrans" cookie, e.g. "/en/hi"), or null for English */
  function siteLangCode() {
    var m = document.cookie.match(/(?:^|;\s*)googtrans=([^;]*)/);
    if (!m) return null;
    var c = baseLang(decodeURIComponent(m[1]).split("/").pop());
    return c && c !== "en" && c !== "auto" ? c : null;
  }
  /* True while the page itself has been translated into the owl's language by the site's 文A menu */
  function siteTranslating() {
    var h = document.documentElement.classList;
    return (h.contains("translated-ltr") || h.contains("translated-rtl")) && siteLangCode() === lang;
  }
  var lang = store.get("lang") || (L[baseLang(navigator.language)] ? baseLang(navigator.language) : "en");
  var langLocked = !!store.get("lang");
  var muted = store.get("muted") === "1";
  var synth = window.speechSynthesis;
  var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  var greeted = false;
  var host = String(location.hostname || "").replace(/^www\./, "");
  var ON_SITE = host === "oceanofwisdom.site" || !!CFG.sameSite;
  function href(u) { return (ON_SITE ? "" : SITE) + u; }

  /* ---------- Look: the site's own colours (white, gold and parrot green) ---------- */
  var css = "" +
    ".owlg{--owl-sea:#f6f1e1;--owl-card:#ffffff;--owl-deep:#fbf7ec;--owl-gold:#8a6814;--owl-teal:#3c831b;--owl-text:#2b261d;--owl-soft:#5a5141;--owl-line:rgba(184,140,40,.4);" +
      "position:fixed;right:16px;bottom:16px;z-index:2147483000;font:15px/1.5 'Noto Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:var(--owl-text)}" +
    ".owlg *{box-sizing:border-box}" +
    ".owlg{transition:transform .7s cubic-bezier(.22,.8,.3,1)}" +
    ".owlg.open{transform:none!important}" +
    ".owlg.fly .owlg-bird{animation:owlgFly .45s ease-in-out infinite}" +
    ".owlg.fly .owlg-tip{opacity:0}" +
    ".owlg-tip{transition:opacity .3s}" +
    "@keyframes owlgFly{0%,100%{transform:rotate(-6deg) translateY(0)}50%{transform:rotate(5deg) translateY(-5px)}}" +
    "@media (prefers-reduced-motion:reduce){.owlg{transition:none;transform:none!important}.owlg.fly .owlg-bird{animation:none}}" +
    ".owlg-btn{position:relative;width:92px;height:92px;border:0;padding:0;background:none;cursor:pointer;display:block;margin-left:auto;border-radius:50%;-webkit-tap-highlight-color:transparent}" +
    ".owlg-bird{display:block;width:92px;height:92px;border-radius:50%;background:#ffffff;box-shadow:0 0 0 3px #ffffff,0 0 0 5px rgba(31,104,112,.45),0 8px 22px rgba(23,70,78,.35),0 2px 6px rgba(83,67,45,.25)}" +
    ".owlg-bird img{display:block;width:100%;height:100%;border-radius:50%;pointer-events:none;user-select:none;-webkit-user-drag:none}" +
    ".owlg-btn:hover .owlg-bird{box-shadow:0 0 0 3px #ffffff,0 0 0 6px #3aa7e0,0 10px 26px rgba(23,70,78,.4),0 2px 6px rgba(83,67,45,.25)}" +
    ".owlg-btn:focus-visible{outline:3px solid #3aa7e0;outline-offset:6px}" +
    ".owlg-bird{animation:owlgBob 3.2s ease-in-out infinite;transform-origin:50% 90%}" +
    ".owlg.talk .owlg-bird{animation:owlgNod 0.9s ease-in-out infinite}" +
    ".owlg.listen .owlg-ring{opacity:1;animation:owlgPulse 1.2s ease-out infinite}" +
    ".owlg-ring{position:absolute;inset:-6px;border-radius:50%;border:3px solid #3aa7e0;opacity:0;pointer-events:none}" +
    "@keyframes owlgBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}" +
    "@keyframes owlgNod{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}" +
    "@keyframes owlgPulse{from{transform:scale(.96);opacity:.9}to{transform:scale(1.14);opacity:0}}" +
    ".owlg-tip{position:absolute;right:102px;bottom:52px;background:var(--owl-deep);color:var(--owl-gold);border:1px solid var(--owl-line);border-radius:14px 14px 4px 14px;padding:6px 11px;font-size:13px;white-space:nowrap;box-shadow:0 4px 14px rgba(83,67,45,0.14);cursor:pointer}" +
    ".owlg-panel{position:absolute;right:0;bottom:108px;width:min(370px,calc(100vw - 24px));max-height:min(580px,calc(100vh - 130px));display:none;flex-direction:column;background:var(--owl-card);border:1px solid var(--owl-line);border-radius:18px;box-shadow:0 14px 40px rgba(83,67,45,0.175);overflow:hidden}" +
    ".owlg.open .owlg-panel{display:flex}" +
    ".owlg-head{display:flex;align-items:center;gap:8px;padding:10px 12px;background:var(--owl-deep);border-bottom:1px solid var(--owl-line)}" +
    ".owlg-title{font-weight:700;font-size:14px;flex:1;line-height:1.2;color:var(--owl-gold)}.owlg-title small{display:block;font-weight:400;color:var(--owl-teal);font-size:11px;letter-spacing:.03em}" +
    ".owlg-head select,.owlg-head button{background:transparent;color:var(--owl-gold);border:1px solid var(--owl-line);border-radius:9px;font-size:13px;padding:4px 6px;cursor:pointer}" +
    ".owlg-head select option{color:#353027;background:#fcf9f0}" +
    ".owlg-log{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;scrollbar-color:var(--owl-line) transparent}" +
    ".owlg-m{max-width:90%;padding:8px 11px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}" +
    ".owlg-m.o{background:var(--owl-sea);border:1px solid rgba(78,155,39,0.18);border-bottom-left-radius:4px}" +
    ".owlg-m.u{background:rgba(228,180,52,0.168);border:1px solid var(--owl-line);color:var(--owl-gold);align-self:flex-end;border-bottom-right-radius:4px}" +
    ".owlg-m blockquote{margin:6px 0 2px;padding:2px 0 2px 10px;border-left:3px solid var(--owl-gold);color:var(--owl-soft);font-size:14px}" +
    ".owlg-m a{color:var(--owl-teal);font-weight:600;text-decoration:none}.owlg-m a:hover{text-decoration:underline}" +
    ".owlg-m ul{margin:6px 0 0;padding-left:18px}.owlg-m li{margin:3px 0}.owlg-m li span{display:block;font-size:13px;color:var(--owl-soft)}" +
    ".owlg-m .owlg-next{margin-top:8px;background:#368318;color:#ffffff;border:0;border-radius:9px;padding:4px 12px;font:600 13px inherit;cursor:pointer}" +
    ".owlg-chips{display:flex;gap:6px;padding:0 12px 8px;flex-wrap:wrap}" +
    ".owlg-chips button{background:transparent;color:var(--owl-teal);border:1px solid rgba(78,155,39,0.4);border-radius:999px;padding:3px 10px;font-size:12px;cursor:pointer}" +
    ".owlg-form{display:flex;gap:6px;padding:10px;border-top:1px solid var(--owl-line);background:var(--owl-deep)}" +
    ".owlg-form input{flex:1;min-width:0;border:1px solid var(--owl-line);border-radius:10px;padding:9px 10px;font:inherit;background:var(--owl-card);color:var(--owl-text)}" +
    ".owlg-form input::placeholder{color:#645a48}" +
    ".owlg-form button{border:0;border-radius:10px;padding:0 12px;background:#368318;color:#ffffff;font-size:16px;cursor:pointer;min-width:42px}" +
    ".owlg-form button.mic{background:transparent;border:1px solid var(--owl-line)}.owlg.listen .owlg-form button.mic{background:#f6d8d5;border-color:#eaaaa3}" +
    ".owlg-note{font-size:11px;color:var(--owl-teal);padding:0 12px 6px}.owlg-note:empty{display:none}" +
    ".owlg-ai{font-size:10.5px;color:#645a48;padding:4px 12px 8px;background:var(--owl-deep)}" +
    ".owlg-hl{outline:2px solid #d8a51c!important;outline-offset:8px;border-radius:14px;transition:outline-color 1.2s}" +
    "@media (prefers-reduced-motion:reduce){.owlg-bird,.owlg.talk .owlg-bird,.owlg.listen .owlg-ring{animation:none}}" +
    "@media (max-width:520px){.owlg-btn,.owlg-bird{width:74px;height:74px}.owlg-tip{right:84px;bottom:42px}.owlg-panel{bottom:90px}}";

  // The owl: the owner's own picture (cream owl in a teal and gold ring), 2026-12-13
  var OWL_SVG = '' +
    '<span class="owlg-ring" aria-hidden="true"></span>' +
    '<span class="owlg-bird"><img src="' + OWL_IMG + '" width="92" height="92" alt="" decoding="async"></span>';

  /* ---------- Build the widget ---------- */
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var root = document.createElement("div");
  root.className = "owlg";
  root.innerHTML =
    '<div class="owlg-panel" role="dialog" aria-label="oceanofwisdom.site guide">' +
      '<div class="owlg-head notranslate" translate="no"><div class="owlg-title">oceanofwisdom.site<small>Ask in any language</small></div>' +
      '<select class="owlg-lang" aria-label="Language"></select>' +
      '<button class="owlg-mute" type="button" aria-label="Voice on or off"></button>' +
      '<button class="owlg-x" type="button" aria-label="Close">✕</button></div>' +
      // On the Astrology Engine pages the conversation can hold a visitor's own questions: keep it out of Google's page translator.
      '<div class="owlg-log' + (/^\/prophecy\//.test(location.pathname) ? ' notranslate" translate="no' : '') + '" aria-live="polite"></div>' +
      '<div class="owlg-chips notranslate" translate="no"><button type="button" class="owlg-tour"></button><button type="button" class="owlg-page"></button></div>' +
      '<div class="owlg-note notranslate" translate="no"></div>' +
      '<form class="owlg-form notranslate" translate="no"><input type="text" autocomplete="off" aria-label="Your question" placeholder="Type or speak…">' +
      '<button class="mic" type="button" aria-label="Speak">🎤</button><button type="submit" aria-label="Send">➤</button></form>' +
      // HOW: the owl picture is AI-made, so the panel says so wherever the owl appears (2026-12-22)
      '<div class="owlg-ai">Owl picture made with an AI image tool.</div>' +
    '</div>' +
    '<div class="owlg-tip notranslate" translate="no">Ask me anything 🦉</div>' +
    '<button class="owlg-btn notranslate" translate="no" type="button" aria-label="Open the oceanofwisdom.site guide" title="Ask the owl (owl picture made with an AI image tool)">' + OWL_SVG + '</button>';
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
  function paintChips() {
    var T = L[lang];
    tourBtn.textContent = "🧭 " + T.tourBtn; pageBtn.textContent = "📄 " + T.pageBtn;
    $(".owlg-title small").textContent = T.sub;
    input.placeholder = T.ph;
    input.dir = T.rtl ? "rtl" : "auto";
    tip.textContent = T.tip;
    autoOpt.textContent = T.auto;
    root.lang = T.b;
  }
  paintMute(); paintChips();

  /* ---------- Messages ---------- */
  /* Keep the page translator (the site's 文A menu) off the owl's own words; they are already in the visitor's language. */
  function nt(el) { el.classList.add("notranslate"); el.setAttribute("translate", "no"); return el; }
  function addMsg(who, text, links, quote) {
    var m = document.createElement("div");
    m.className = "owlg-m " + who;
    if (L[lang] && L[lang].rtl && who === "o") m.dir = "rtl";
    var gt = who === "o" && siteTranslating();
    var own = nt(document.createElement("span"));
    own.textContent = text;
    m.appendChild(own);
    if (who === "u") nt(m);
    if (quote) {
      var bq = document.createElement("blockquote");
      bq.textContent = quote.text;
      if (quote.lang && !quote.gt) bq.lang = quote.lang;
      if (quote.lang === "en") bq.dir = "ltr";
      if (!quote.gt) nt(bq);
      m.appendChild(bq);
    }
    if (links && links.length) {
      var ul = document.createElement("ul");
      links.forEach(function (p) {
        var li = document.createElement("li"), a = document.createElement("a");
        a.href = href(p.u); a.textContent = p.t;
        if (!gt) nt(li);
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
  var keep = []; /* Chrome can drop an utterance that nothing refers to, so keep the live ones */
  (function () {
    if (!synth || !window.SpeechSynthesisUtterance) return;
    var evs = ["pointerup", "touchend", "click", "keydown"], done = false;
    function unlock() {
      if (done) return; done = true;
      evs.forEach(function (ev) { document.removeEventListener(ev, unlock, true); });
      try { var u = new SpeechSynthesisUtterance(" "); u.volume = 0; synth.speak(u); } catch (e) {}
    }
    evs.forEach(function (ev) { document.addEventListener(ev, unlock, true); });
  })();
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
      note.textContent = L[lang].noSpeech;
      beak(true, Math.min(est, 1800)); return;
    }
    if (st.why === "nolang") {
      note.textContent = L[lang].noVoice.replace("{v}", L[lang].n);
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
          if (why === "not-allowed") note.textContent = L[lang].tap;
          else if (why === "language-unavailable" || why === "voice-unavailable") note.textContent = L[lang].noVoice.replace("{v}", L[lang].n);
        };
        if (i === parts.length - 1) u.onend = function () { beak(false); keep = []; };
        keep.push(u);
        synth.speak(u);
      });
      beak(true, est + 1500);
      /* Android sometimes stays silent with a chosen voice: try once more with the phone's own default voice */
      setTimeout(function () {
        if (id !== speakId || started || synth.speaking || !v) return;
        v = null; try { synth.cancel(); } catch (e) {} setTimeout(go, 250);
      }, 1500);
      setTimeout(function () {
        if (id === speakId && !started && !synth.speaking) note.textContent = L[lang].noSound;
      }, 4500);
    }
    if (synth.speaking || synth.pending) { synth.cancel(); setTimeout(go, 250); } else go();
  }
  /* Speak a passage once the site's page translator has put it into the visitor's language; if it hasn't within 3 s, say the fallback */
  function speakTranslated(el, orig, prefix, fallback) {
    var t0 = Date.now(), last = orig, since = 0;
    (function check() {
      var now = (el.textContent || "").trim();
      if (now && now !== orig.trim()) {
        if (now !== last) { last = now; since = Date.now(); }
        if (Date.now() - since > 500) return speak(prefix + " " + firstSentences(now, 2));
      } else if (Date.now() - t0 > 3000) return speak(fallback);
      setTimeout(check, 150);
    })();
  }
  function firstSentences(t, n) {
    var s = t.match(/[^.!?।۔。！？]+[.!?।۔。！？]?/g) || [t];
    return s.slice(0, n).join(" ").trim();
  }

  /* ---------- Built-in browser AI (used only where the browser already has it) ---------- */
  var detector = null, detectorTried = false, translators = {}, llm = null, llmTried = false;
  /* Chrome's built-in AI can stall (for example while a language pack is missing or downloading), so every call
     to it has a time limit; past it the owl carries on without it. */
  function within(p, ms) {
    return Promise.race([Promise.resolve(p), new Promise(function (_, no) { setTimeout(function () { no(new Error("timeout")); }, ms); })]);
  }
  async function detectLang(text) {
    try {
      if (!detectorTried && window.LanguageDetector) {
        detectorTried = true;
        var a = await within(LanguageDetector.availability(), 1500);
        if (a === "available") detector = await within(LanguageDetector.create(), 3000);
      }
      if (detector) {
        var r = await within(detector.detect(text), 1500);
        if (r && r[0] && r[0].confidence > 0.6 && L[baseLang(r[0].detectedLanguage)]) return baseLang(r[0].detectedLanguage);
      }
    } catch (e) {}
    return scriptLang(text);
  }
  function scriptLang(t) {
    var tests = [[/[ഀ-ൿ]/, "ml"], [/[஀-௿]/, "ta"], [/[ఀ-౿]/, "te"], [/[ಀ-೿]/, "kn"],
      [/[ঀ-৿]/, "bn"], [/[઀-૿]/, "gu"], [/[਀-੿]/, "pa"], [/[぀-ヿ]/, "ja"],
      [/[一-鿿]/, "zh"], [/[Ѐ-ӿ]/, "ru"], [/[가-힯ᄀ-ᇿ]/, "ko"], [/[฀-๿]/, "th"]];
    for (var i = 0; i < tests.length; i++) if (tests[i][0].test(t)) return tests[i][1];
    if (/[؀-ۿ]/.test(t)) {
      if (/[ٹڈڑںےۓ]/.test(t) || lang === "ur") return "ur";
      return /[پچژگکی]/.test(t) || lang === "fa" ? "fa" : "ar";
    }
    if (/[ऀ-ॿ]/.test(t)) return lang === "mr" ? "mr" : "hi";
    var latin = ["en", "es", "fr", "de", "pt", "it", "nl", "id"];
    var words = " " + t.toLowerCase().replace(/[^a-zà-ÿ]+/g, " ") + " ", best = null, top = 0;
    var hints = { en: " the is are what who how where you me tell show about please hi hello hey thanks ", es: " el los las qué que dónde donde cómo como es por quiero hay hola gracias ", fr: " le les est quoi qui comment où je vous des une bonjour salut merci ", de: " der die das ist was wer wie wo ich und nicht hallo danke ", pt: " o os as que onde como você é sobre quero olá ola obrigado obrigada ", it: " il lo gli che cosa chi come dove sono di per voglio questo ciao salve grazie ", nl: " de het een wat wie hoe waar ik je jij is van niet over hoi bedankt dank ", id: " apa siapa bagaimana mana dimana saya anda yang ini itu tentang dan ingin halo terima kasih selamat " };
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
    if (translators[key] === false) return null;
    try {
      if (!translators[key]) {
        var a = await within(Translator.availability({ sourceLanguage: from, targetLanguage: to }), 2000);
        if (a !== "available") { translators[key] = false; return null; }
        translators[key] = await within(Translator.create({ sourceLanguage: from, targetLanguage: to }), 5000);
      }
      return await within(translators[key].translate(text), 6000);
    } catch (e) { translators[key] = false; return null; }
  }
  async function getLLM() {
    if (llmTried) return llm;
    llmTried = true;
    try {
      if (window.LanguageModel && (await within(LanguageModel.availability(), 2000)) === "available") {
        llm = await within(LanguageModel.create({ initialPrompts: [{ role: "system", content:
          "You are the friendly owl guide of oceanofwisdom.site, a free website about ancient science, sacred traditions and world cultures. " +
          "Answer in the visitor's language in at most 3 short sentences, using only the passages from the site that you are given. " +
          "If the passages don't answer the question, say so briefly. Never invent facts or pages." }] }), 8000);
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
    note.textContent = left ? L[lang].reading.replace("{n}", n) : "";
    if (left) note.dataset.reading = "1"; else delete note.dataset.reading;
    clearTimeout(progTimer);
    if (!left) progTimer = setTimeout(function () { if (note.dataset.reading) { note.textContent = ""; delete note.dataset.reading; } }, 1500);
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
    // A part of a report folded under "The full workings" is opened first, so the owl can show it
    var wk = el.closest && el.closest(".pe-workings.pe-closed");
    if (wk) { var ob = document.getElementById("pe-workings-open"); if (ob) ob.click(); }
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
    var t = s.tt[lang] || s.t;
    var d = s.d[lang] || (await translate(s.d.en, "en", lang)) || s.d.en;
    var spoken = s.d[lang] || lang === "en" || d !== s.d.en;
    var m = addMsg("o", (i + 1) + "/" + TOUR.length + " · " + t + "\n" + d, [{ t: t + " →", u: s.u, d: "" }]);
    var nb = document.createElement("button");
    nb.type = "button"; nb.className = "owlg-next notranslate"; nb.setAttribute("translate", "no"); nb.textContent = i + 1 < TOUR.length ? T.next + " ›" : "✓";
    nb.addEventListener("click", function () { nb.disabled = true; tourStep(i + 1); });
    m.appendChild(document.createElement("br")); m.appendChild(nb);
    log.scrollTop = log.scrollHeight;
    if ((ON_SITE && normPath(location.href) === "/") || CFG.demoHome) flash(findHeading(s.h));
    speak(spoken ? t + ". " + d : t);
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

      var qEn = lang === "en" ? q : (await translate(q, lang, "en")) || q;
      // A page can answer first from what only it knows (the Astrology Engine answers from the visitor's own
      // reading, which never leaves the device); otherwise the owl searches the site as usual.
      if (typeof window.OwlGuideLocal === "function") {
        var loc = null;
        try { loc = window.OwlGuideLocal(qEn, q); } catch (e) { loc = null; }
        if (loc && loc.text) {
          var lt = lang === "en" ? loc.text : (await translate(loc.text, "en", lang)) || loc.text;
          addMsg("o", lt, loc.links || []); speak(firstSentences(lt, 3));
          return;
        }
      }
      startCrawl();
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

      // Labelled (HOW audit, 2026-12-19): the browser's own AI wrote this summary, so it says so and shows the source passage.
      if (said) { var note = "\n\n(Summarised by your browser's built-in AI from the passage linked below; it may contain mistakes.)"; addMsg("o", said.trim() + note, links); speak(said.trim()); }
      else if (top) {
        var ex = excerpt(top.x, qEn);
        var tx = lang === "en" ? ex : await translate(ex, "en", lang);
        if (tx) { addMsg("o", T.read, links, { text: tx }); speak(T.read + " " + firstSentences(tx, 2)); }
        else if (siteTranslating()) {
          var mq = addMsg("o", T.read, links, { text: ex, lang: "en", gt: true });
          speakTranslated(mq.querySelector("blockquote"), ex, T.read, T.found + " " + top.p);
        }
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
        if (e && (e.error === "not-allowed" || e.error === "service-not-allowed")) note.textContent = L[lang].micBlocked;
      };
      rec.onresult = function (e) {
        var said = e.results[0][0].transcript;
        if (said) { addMsg("u", said); answer(said); }
      };
      rec.start();
    } catch (e) { note.textContent = L[lang].noMic; }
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
    if (sel.value === "auto") { langLocked = false; store.set("lang", ""); store.set("langFrom", ""); }
    else { lang = sel.value; langLocked = true; store.set("lang", lang); store.set("langFrom", "owl"); paintChips(); addMsg("o", L[lang].greet); speak(L[lang].greet); }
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
  /* ---------- Following the site's language menu (文A) ----------
     The site translates pages with Google's website translator, which keeps the visitor's chosen language in the
     "googtrans" cookie. When the visitor picks a language there, the owl switches to it as well and keeps it on
     every page. A language picked in the owl's own menu wins when a page loads; "English (original)" sets the owl
     back to automatic. */
  function syncSiteLang() {
    var c = siteLangCode();
    if (c === lastSite) return;
    var live = lastSite !== undefined;
    lastSite = c;
    if (!c) {
      if (store.get("langFrom") === "site") {
        store.set("lang", ""); store.set("langFrom", ""); langLocked = false; sel.value = "auto";
        lang = L[baseLang(navigator.language)] ? baseLang(navigator.language) : "en";
        paintChips();
      }
      return;
    }
    if (!L[c] || (!live && store.get("langFrom") === "owl")) return;
    var changed = c !== lang;
    lang = c; langLocked = true; store.set("lang", c); store.set("langFrom", "site"); sel.value = c; paintChips();
    if (live && changed && root.classList.contains("open")) { addMsg("o", L[lang].greet); speak(L[lang].greet); }
  }
  var lastSite;
  syncSiteLang();
  setInterval(syncSiteLang, 1500);

  /* The owl travels with the reader: as the page scrolls it glides up the right-hand edge and back down near the end,
     tilting while it flies and settling when the scrolling stops. It stays put while its panel is open, and does not move
     at all for readers who ask their device for less motion. */
  (function () {
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return;
    var timer = 0, ticking = false;
    function place() {
      ticking = false;
      if (root.classList.contains("open")) return;
      var max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      var p = Math.min(1, Math.max(0, (window.scrollY || 0) / max));
      var lift = Math.min(innerHeight * (innerWidth < 700 ? 0.28 : 0.42), 380);
      var y = -Math.sin(p * Math.PI) * lift;
      var x = -Math.sin(p * Math.PI * 4) * (innerWidth < 700 ? 6 : 14);
      root.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
    }
    window.addEventListener("scroll", function () {
      root.classList.add("fly");
      clearTimeout(timer); timer = setTimeout(function () { root.classList.remove("fly"); }, 450);
      if (!ticking) { ticking = true; requestAnimationFrame(place); }
    }, { passive: true });
    window.addEventListener("resize", place);
    place();
  })();

  /* ---------- A reflection before leaving ----------
     When a reader seems about to leave, the owl invites them, once, to share a reflection on the contact page.
     On a computer that is when the pointer leaves the page through the top (towards the tabs or the address bar).
     Phones give no such sign, so there the owl asks when the reader reaches the end of the page.
     Only after 20 seconds on the page, never while the owl's panel is open, never on the contact page or private pages,
     and at most once a week in each browser. The text is left open to the site's page translator. */
  (function () {
    if (/^\/contact(\.html)?$/.test(location.pathname) || document.documentElement.hasAttribute("data-oow-private")) return;
    var WEEK = 7 * 24 * 3600 * 1000, last = +(store.get("byeAt") || 0);
    if (last && Date.now() - last < WEEK) return;
    var ready = false, shown = false, card = null;
    setTimeout(function () { ready = true; }, 20000);
    var bs = document.createElement("style");
    bs.textContent = ".owlg-bye{position:absolute;right:0;bottom:108px;width:min(300px,calc(100vw - 24px));background:var(--owl-card);border:1px solid var(--owl-line);border-radius:16px;box-shadow:0 10px 30px rgba(83,67,45,.22);padding:14px 14px 12px;font-size:14px;line-height:1.45}" +
      ".owlg-bye p{margin:0 0 10px}.owlg-bye .row{display:flex;gap:8px;flex-wrap:wrap}" +
      ".owlg-bye a.go{background:var(--owl-teal);color:#fff;text-decoration:none;border-radius:999px;padding:7px 14px;font-weight:600}" +
      ".owlg-bye button{background:none;border:1px solid var(--owl-line);color:var(--owl-soft);border-radius:999px;padding:6px 12px;cursor:pointer;font:inherit}" +
      ".owlg.open .owlg-bye{display:none}";
    document.head.appendChild(bs);
    function show() {
      if (shown || !ready || root.classList.contains("open")) return;
      shown = true; store.set("byeAt", String(Date.now()));
      card = document.createElement("div");
      card.className = "owlg-bye"; card.setAttribute("role", "dialog"); card.setAttribute("aria-label", "Share a reflection");
      card.innerHTML = "<p>Before you go, would you share a reflection on what you read here? A line or two is enough, and it goes privately to Prashob.</p>" +
        '<div class="row"><a class="go" href="/contact.html#reflection">Share a reflection</a><button type="button">No, thank you</button></div>';
      card.querySelector("button").addEventListener("click", function () { card.remove(); });
      root.appendChild(card);
      tip.style.display = "none";
    }
    var desk = window.matchMedia && window.matchMedia("(hover:hover) and (pointer:fine)").matches;
    if (desk) {
      document.addEventListener("mouseout", function (e) { if (!e.relatedTarget && e.clientY <= 0) show(); });
    } else {
      window.addEventListener("scroll", function () {
        var max = document.documentElement.scrollHeight - innerHeight;
        if (max > 200 && (window.scrollY || 0) >= max - 40) show();
      }, { passive: true });
    }
  })();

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
