#!/usr/bin/env python3
"""Search titles, descriptions, breadcrumbs and plain links to related questions, in one place.

Edit the tables below, then run from the repository root:  python3 -I scripts/seo_meta.py
It can be run again and again without doubling anything. Page headings and body text are never changed.
calendar/ is a protected page and is left alone; image-credits.html and ask/ have their own builders
(run scripts/build_ask_pages.py for ask/).

Titles stay near 60 characters, because search results cut longer ones; " | oceanofwisdom.site" is added
only where it fits (search engines show the site's name separately). Descriptions stay under 160.
Every description must say only what the page really holds.
"""
import html, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://www.oceanofwisdom.site"
SUFFIX = " | oceanofwisdom.site"

META = {
"index.html": ("oceanofwisdom.site: Philosophy, Astrology, Languages, Culture", "Free knowledge with its sources named: world philosophies, Vedic astrology, ancient languages, music, metals, healing traditions, culture and 18 working tools."),
"about.html": ("About oceanofwisdom.site and How It Is Made", "oceanofwisdom.site is a free, independent project by Prashob Rajamohan on the knowledge traditions of India and the world, with sources and working tools."),
"contact.html": ("Contact and Share a Reflection", "Share a reflection, ask a question or suggest a correction to oceanofwisdom.site. Every correction is welcome."),
"how.html": ("Our Values, HOW: Honesty, Originality, Wisdom", None),
# questions
"who-am-i.html": ("Who Am I? The Self in 12 Spiritual Traditions", "How twelve traditions answer “Who am I?”: Vedanta, Buddhism, Islam, Christianity, Judaism, Sikhism, Taoism and more, with sources and where they differ."),
"i-am-that.html": ("Tat Tvam Asi: Meaning of “I Am That” Across Traditions", "What Tat Tvam Asi (Thou Art That, Chandogya Upanishad 6.8.7) means in Advaita Vedanta, and how thirteen traditions see the self and the divine."),
"am-i-connected.html": ("Am I Connected? Interdependence in 12 Traditions", None),
"what-is-all-this.html": ("What Is All This? Ultimate Reality Across Traditions", "How Vedic, Taoist, Islamic, Buddhist, Jewish and other traditions describe ultimate reality: Brahman, the Tao, Allah, Ein Sof, Sunyata, and where they disagree."),
"what-is-bliss.html": ("What Is Bliss? Ananda and Joy Across Traditions", "How Vedic, Buddhist, Christian, Islamic, Sufi and Taoist traditions describe the highest joy: Ananda, Sukha, Beatitude, Simcha, and where they differ."),
"what-is-truth.html": ("What Is Truth? Answers from the World's Traditions", "How Vedic, Islamic, Christian, Jewish, Buddhist, Sufi and Taoist traditions understand truth: Sat, Al-Haqq, Aletheia, Emet, Asha, and where they differ."),
# philosophies
"hinduism.html": ("Hinduism (Sanatana Dharma): Texts, Thinkers, Traditions", "Hinduism with sources: the Vedas and Upanishads, Shankara and Vedanta, the Bhakti saints, the epics and Puranas; what tradition says and what historians say."),
"buddhism.html": ("Buddhism: The Buddha, Four Noble Truths and Eightfold Path", "Buddhism with sources: the life of Gautama Buddha, the Four Noble Truths, the Eightfold Path, karma, nirvana, the main traditions and the sacred sites."),
"jainism.html": ("Jainism: Mahavira, the Tirthankaras and Ahimsa", "Jainism with sources: Mahavira and the 24 Tirthankaras, ahimsa, anekantavada, the soul and karma, the five vows, and the Digambara and Shvetambara traditions."),
"sikhism.html": ("Sikhism: Guru Nanak, the Ten Gurus and Guru Granth Sahib", "Sikhism with sources: Guru Nanak and the ten Gurus, Ik Onkar, the Guru Granth Sahib, seva and langar, the Khalsa and the Five Ks, and Sikh life today."),
"islam.html": ("Islam: Prophet Muhammad, the Qur'an and the Five Pillars", "Islam with sources: the Prophet Muhammad, the Qur'an, Sunnah and hadith, tawhid and the Five Pillars, the Sunni and Shia traditions, and Muslim life today."),
"christianity.html": ("Christianity: Jesus, the Gospels and the Churches", "Christianity with sources: Jesus of Nazareth in his Jewish setting, the New Testament and its canon, the core teachings, and the main churches."),
"judaism.html": ("Judaism: Torah, Talmud, Shabbat and the Jews of India", "Judaism with sources: the covenant, the Tanakh, Mishnah and Talmud, Shabbat and the festivals, Kabbalah, and the Bene Israel, Cochin and Baghdadi Jews of India."),
"zoroastrianism.html": ("Zoroastrianism: Zarathustra, Ahura Mazda and the Avesta", "Zoroastrianism with sources: Zarathustra and Ahura Mazda, the Avesta and the Gathas, good thoughts, words and deeds, the role of fire, and the Parsis today."),
"taoism.html": ("Taoism: The Dao, Laozi, the Daodejing and Zhuangzi", "Taoism (Daoism) with sources: the Dao and wu wei, Laozi and the Daodejing, the Zhuangzi, the Celestial Masters and Quanzhen schools, and the canon."),
"confucianism.html": ("Confucianism: Confucius, the Analects and Mencius", "Confucianism with sources: Confucius and the Analects, humaneness and ritual, Mencius and Xunzi, Neo-Confucianism, and its influence across East Asia."),
"sufism.html": ("Sufism: Rumi, the Sufi Orders and Dhikr", "Sufism with sources: its early masters, remembrance (dhikr) and music (sama), the Qadiri, Naqshbandi, Chishti and Mevlevi orders, Rumi and Amir Khusrau."),
"bahai-faith.html": ("The Baha'i Faith: Bahá'u'lláh, the Báb and Oneness", "The Bahá'í Faith with sources: the Báb and Bahá'u'lláh, progressive revelation, the oneness of humanity, and the Lotus Temple in New Delhi."),
"ajivika.html": ("Ajivika: Makkhali Gosala, Fate and the Barabar Caves", "The Ajivikas, India's lost school of fate: Makkhali Gosala, the doctrine of niyati, the Barabar caves, and how we know a religion whose books are lost."),
"charvaka.html": ("Charvaka (Lokayata): Ancient India's Materialists", "Charvaka or Lokayata, India's lost school of doubt: perception as the only sure knowledge, no soul, rebirth or karma, and how we know what they taught."),
# culture, history, engines
"cultures-of-the-world.html": ("Cultures of the World: Countries, Food and Traditions", "Browse the nations of the world: capital, population, major cities, languages, national animal, food and drink, and a note on culture and tradition."),
"sacred-india-pilgrimage-map.html": ("Pilgrimage Sites in India: Interactive Map of All Faiths", "Interactive map of India's pilgrimage sites: Hindu, Muslim, Sikh, Christian, Jain, Buddhist, Parsi, Jewish and Bahá'í, with how to reach them and what to do."),
"sacred-calendar.html": ("Festivals of India, Full Moon and Eclipse Calendar", "The next new and full moon, solstice, equinox, eclipses and Makar Sankranti worked out live, with a guide to India's great festivals and pilgrimage seasons."),
"architectural-marvels.html": ("Architectural Marvels: How Great Monuments Were Engineered", "How great monuments work: Thanjavur, Hampi's musical pillars, Hawa Mahal, Angkor Wat, Petra, the Pantheon, Ellora, Giza, Machu Picchu and Konark."),
"ancient-cosmology.html": ("Ancient Cosmology: Creation Myths and Early Astronomy", "How India, Mesopotamia, Egypt, Greece and China pictured the universe, keeping creation myth, philosophy and observed astronomy apart, with sources."),
"ancient-water-engineering.html": ("Ancient Water Engineering in India: Dholavira to Stepwells", "How ancient South Asia managed water: Dholavira's reservoirs, Harappan drains, tanks and sluices, Kallanai (the Grand Anicut) and stepwells, with the evidence."),
"lapis-lazuli.html": ("Lapis Lazuli: History, Trade and Ultramarine", "Lapis lazuli with evidence: its geology, the Badakhshan mines, ancient trade, Mesopotamian and Egyptian objects, and natural ultramarine pigment."),
"palmistry.html": ("Palmistry: What Cheiro and Samudrika Texts Say", "What Cheiro's Language of the Hand (1894) and the Brihat Samhita say about hands, lines, mounts and marks, for men and women, each passage with its source."),
"physiognomy.html": ("Physiognomy: Samudrika Lakshanam of Men and Women", "What the Brihat Samhita, Garuda Purana and Skanda Purana say about the marks of the body, for men and for women, each with its book and chapter or verse."),
"world-economic-power.html": ("World Economic History: GDP and Power, 1100 to 2100", "How economic power moved from 1100 to 2100: compare India, China, Britain, the United States and others, look at colonial extraction, and model India to 2047."),
"world-ancient-languages.html": ("Ancient Languages of the World and Their Scripts", "Eleven classical languages of India and the major world languages: their scripts, writing systems, literature, history and numbers of speakers."),
"millennial-building-simulator.html": ("Sustainable Building Simulator: Climate and Materials", "Try how climate, materials, water and maintenance decide how long a building lasts, with a free building life-cycle simulator you can use in your browser."),
"environmental-industrial-microbiology.html": ("Environmental Studies & Industrial Microbiology Through Time", "A visual guide to the water, carbon and nitrogen cycles, the ozone layer, cells, biodiversity and genetics, with an interactive bioprocess lab."),
"metallurgy-minerals.html": ("Metals Explained: Gold, Silver, Copper, Iron and Steel", "How metals are mined, smelted, refined and alloyed: gold, silver, copper, iron, steel, lithium and rare earths, India's metal heritage, and purity labs."),
"healing-traditions.html": ("Healing Traditions of the World: Ancient to Modern Medicine", "Ayurveda, Siddha, Unani, Sowa Rigpa, yoga, homeopathy, Chinese, Egyptian and Greek medicine, with honest notes on evidence and safety."),
"world-music-scales.html": ("World Music Lab: Sa Re Ga Ma Across Civilisations", "Play a live harmonium tuned to ten traditions: Hindustani, Carnatic, Tamil Pann, Chinese, Japanese, Greek, Arab maqam, Persian, gamelan and solfège."),
"tools.html": ("Free Online Tools: Land Units, Solar, Bricks, Abacus", "18 free tools that work in your browser: land units, bricks and cement, electricity bill, solar sizing, amount in words, fuel cost, a soroban abacus and more."),
# astrology
"prophecy/index.html": ("Free Kundli: Vedic Birth Chart and Reading in Plain Words", "Free Vedic birth chart (kundli) and reading, with your planets and dasha periods, each line traced to the classical texts. Worked out on your own device."),
"prophecy/match.html": ("Free Kundli Matching: Kutas, Porutham and Kuja Dosha", "Compare two birth charts for marriage or a business partnership by the classical kutas, poruthams and Kuja dosha rules. Free, private and with sources."),
"jyotish/index.html": ("Vedic Astrology (Jyotish) Guide: Methods and Sources", "A referenced guide to classical Jyotish: dashas, yogas, houses, Jaimini, KP and Nadi methods in our own words from about sixty books, with our own back-tests."),
"jyotish/books.html": ("62 Jyotish Books at a Glance: Key Points by Topic", "Key points from 62 books of Jyotish and related arts, including BPHS, Phaladeepika, Saravali and Brihat Jataka, by topic and searchable, with references."),
"jyotish/dashas.html": ("Dashas in Vedic Astrology: Vimshottari, Yogini and More", "Dashas (planetary periods) with references: Vimshottari, Yogini, Kalachakra, Jaimini chara dasha, how periods are judged, and what our back-tests show."),
"jyotish/health.html": ("Health in Vedic Astrology: What the Texts Say", "Health in Jyotish as tendencies only: the Kalapurusha body map, each graha's body areas and humours, and constitution by dosha. Never a medical diagnosis."),
"jyotish/houses.html": ("The 12 Houses in Vedic Astrology and Their Lords", "What each of the twelve houses (bhavas) governs in BPHS, functional benefics and malefics for each ascendant, house lords in other houses, and how to judge one."),
"jyotish/jaimini.html": ("Jaimini Astrology: Atmakaraka, Arudha and Chara Dasha", "Jaimini astrology with references: chara karakas from Atmakaraka to Darakaraka, sign aspects, arudha padas, karakamsa, argala and chara dasha."),
"jyotish/kp.html": ("KP Astrology (Krishnamurti Paddhati) Explained", "KP astrology with references: Placidus cusps, the KP ayanamsa, star lord and sub lord, significators, the cuspal sub-lord, ruling planets and timing."),
"jyotish/longevity-maraka.html": ("Longevity, Maraka and Balarishta in Classical Jyotish", "What the classical texts teach about longevity (ayurdaya), maraka planets and balarishta, with the texts' own cautions and the state of the evidence."),
"jyotish/matching.html": ("Kundli Matching: 36 Gunas, Porutham and Mangal Dosha", "Marriage matching in Jyotish: the eight kutas and 36 points, the South Indian poruthams, Kuja (Mangal) dosha and its cancellations, with sources."),
"jyotish/muhurta.html": ("Muhurta: How an Auspicious Time Is Chosen", "How Jyotish picks an auspicious time: the five limbs of the panchanga, tara bala, Rahu kalam, Yamaganda and Gulika, and the main faults, with sources."),
"jyotish/nadi.html": ("Nadi Astrology: Palm Leaves, Methods and Evidence", "Nadi astrology described honestly: the palm-leaf tradition and what can be known about it, Bhrigu Nandi Nadi, Satya Jatakam and Bhrigu Saral Paddhati."),
"jyotish/planets.html": ("The Nine Planets (Navagraha) in Vedic Astrology", "What each of the nine grahas signifies in Jyotish, with exaltation, own sign, debilitation, friendships, aspects, combustion, retrogression and shadbala."),
"jyotish/remedies.html": ("Vedic Astrology Remedies (Upayas): What Texts Say", "What Phaladeepika and BPHS prescribe for troubling grahas: conduct, prayer, worship, gifts, metals and gems, and the limits of remedies, described honestly."),
"jyotish/sources.html": ("Jyotish Bibliography: Classical Texts and Translations", "The classical texts, translations and modern books on Parashari, Jaimini, KP and Nadi astrology behind this guide, with editions and what each contributed."),
"jyotish/transits.html": ("Transits (Gochara) in Vedic Astrology and Sade Sati", "Transits in Jyotish: the favourable houses from the Moon for each graha, vedha, Ashtakavarga, Sade Sati in context, and what our back-tests found."),
"jyotish/yogas.html": ("Yogas in Vedic Astrology: Raja, Dhana, Mahapurusha", "Yogas in Jyotish with references: raja and dhana yogas, Pancha Mahapurusha, Nabhasa yogas, neecha bhanga, what cancels a yoga, and how its strength is judged."),
# languages
"classical-languages.html": ("Classical Languages of India: All 11 Explained", "Tamil, Sanskrit, Telugu, Kannada, Malayalam, Odia, Marathi, Assamese, Bengali, Pali and Prakrit: scripts, literature and free research libraries."),
"classical-languages/connections.html": ("How Indian Languages Are Related: Scripts and Families", "How Tamil, Malayalam, Kannada and Telugu relate, what Sanskrit, Pali and Prakrit share with them, why script is not language, and how to check an etymology."),
"classical-languages/translator.html": ("11-Language Translator for India's Classical Languages", None),
# tools
"tools/amount-in-words-indian.html": ("Amount in Words: Lakh and Crore Converter for Cheques", "Free converter that writes any amount in words in the Indian system, with lakhs, crores and paise, for cheques, invoices and legal papers."),
"tools/archimedes-lever.html": ("Lever Calculator: Load and Mechanical Advantage", "Free lever calculator: enter your effort and the two arm lengths to see the load it balances and the mechanical advantage, with Archimedes' law explained."),
"tools/aryabhatas-kuttaka.html": ("Kuttaka: Aryabhata's Method for Linear Congruences", "Solve linear congruences with Aryabhata's kuttaka, the “pulveriser” of about 499 CE. A free solver with the method explained and a worked example."),
"tools/babylonian-base-60.html": ("Babylonian Numbers: Base 60 to Decimal Converter", "Convert decimal numbers to Babylonian base 60 and back, and see why we still count 60 seconds, 60 minutes and 360 degrees. Free, with a worked example."),
"tools/carbon-footprint-estimator.html": ("Household Carbon Footprint Calculator", "Free calculator for your household's yearly carbon footprint from electricity, driving, flights and diet, with every assumption shown and explained."),
"tools/construction-material-estimator.html": ("Brick, Cement and Tile Calculator for Construction", "Work out how many bricks, bags of cement or tiles a job needs: walls, concrete slabs, columns, footings, plaster, paint and floor tiles. Free, with the method."),
"tools/electricity-bill-calculator.html": ("Electricity Bill Calculator: Cost of Each Appliance", "See what each appliance adds to your monthly electricity bill. Free calculator for running cost and units, with the method and a worked example."),
"tools/evaporative-cooling-potential.html": ("Evaporative Cooling Calculator for Hot, Dry Air", "How far can today's air be cooled by evaporating water, as in desert coolers, khus screens and earthen pots? Free calculator with the method explained."),
"tools/julian-gregorian-calendar.html": ("Julian to Gregorian Calendar Converter", "Convert dates between the Julian and Gregorian calendars, and see why ten days were dropped in 1582 and why Britain changed only in 1752. Free."),
"tools/land-unit-converter.html": ("Land Unit Converter: Gaj, Bigha, Cent, Kanal, Acre", "Convert Indian land units: gaj, bigha, katha, cent, ground, kanal and marla to square feet, acres and hectares. Free, with notes on how units vary by state."),
"tools/maya-long-count.html": ("Maya Long Count Calendar Converter", "Convert any date between our calendar and the Maya Long Count of baktun, katun, tun, winal and kin. Free, with the method and a worked example."),
"tools/rainwater-harvesting.html": ("Rainwater Harvesting Calculator for Your Roof", "How much rainwater can your roof collect? Free calculator that compares the harvest with your tank and your household's needs, with the formula explained."),
"tools/rooftop-solar-sizing.html": ("Rooftop Solar Calculator: What Size System You Need", "Size a rooftop solar system from your monthly units and local sunshine, and check that it fits your roof. Free, with the method and a worked example."),
"tools/soroban-abacus.html": ("Online Soroban: Japanese Abacus You Can Use", "A working Japanese abacus (soroban) on your screen, with how to read the beads and how to add on it. Free, and nothing to install."),
"tools/sulbasutra-geometry.html": ("Sulbasutra Geometry: Pythagoras' Rule in Ancient India", "Explore the diagonal rule of the Śulbasūtras, the oldest Indian texts on geometry and an early form of Pythagoras' theorem, with a free interactive tool."),
"tools/trees-co2.html": ("Tree CO2 Calculator: How Much Carbon Trees Absorb", "Estimate how much CO₂ a planting absorbs over the years, or how many trees it takes to balance a given amount. Free, with every assumption shown."),
"tools/trip-distance-fuel-cost.html": ("Trip Fuel Cost Calculator: Distance and Cost per Person", "Estimate the distance between two places, the fuel a drive needs and what it costs each person travelling. Free, with the method explained."),
"tools/water-footprint.html": ("Water Footprint Calculator: Hidden Water in Food", "Add up the hidden or “virtual” water behind a week of eating and drinking. Free calculator with the method and sources explained."),
}
LANGS = {
"assamese": ("Bihu, Sattriya, Muga Silk, Literature", "Assamese culture: the three Bihus, Sattriya dance, mekhela chador and gamosa, muga silk, and literature from Madhav Kandali to Sankardev."),
"bengali": ("Durga Puja, Jamdani, Literature", "Bengali culture: Durga Puja and Poila Boishakh, Tant, Jamdani and Baluchari weaving, and literature from the Charyapada to Rabindranath Tagore."),
"kannada": ("Mysuru Dasara, Silk, Literature", "Kannada culture: Mysuru Dasara, Ugadi and Kambala, Mysore silk and Ilkal sarees, and literature from the Kavirajamarga to the vachanas of Basavanna."),
"malayalam": ("Onam, Theyyam, Kasavu, Literature", "Malayalam culture: Onam, Vishu, Thrissur Pooram and Theyyam, kasavu sarees and mundu, and literature from the Ramacharitam to Ezhuthachan and beyond."),
"marathi": ("Ganeshotsav, Paithani, Literature", "Marathi culture: Ganeshotsav, Gudi Padwa and the Wari pilgrimage, Paithani sarees and Warli painting, and literature from Dnyaneshwar to Tukaram."),
"odia": ("Ratha Yatra, Pattachitra, Literature", "Odia culture: Ratha Jatra in Puri, Raja Parba and Nuakhai, Sambalpuri ikat, Pattachitra and silver filigree, and literature from Sarala Das onwards."),
"pali": ("Vesak, Chanting and the Tipitaka", "Pali in living culture: Vesak and Kathina, Theravada chanting and monastic robes, the Tipitaka, Buddhaghosa and the Dhammapada."),
"prakrit": ("Jain Festivals, Ashoka's Edicts, Drama", "Prakrit in living culture: Paryushana and Mahavir Jayanti, the edicts of Ashoka, the Jain scriptures, and Prakrit in drama and devotion."),
"sanskrit": ("Recitation, Literature, Sanskrit Today", "Sanskrit in living culture: recitation and Sanskrit Day, the Rigveda and Panini's grammar, what sculpture shows of dress, and Sanskrit today."),
"tamil": ("Pongal, Kanchipuram Silk, Literature", "Tamil culture: the four days of Pongal, Karthigai Deepam, Kanchipuram silk and Chettinad cotton, and literature from the Tolkappiyam to the Tirukkural."),
"telugu": ("Ugadi, Bathukamma, Ikat, Literature", "Telugu culture: Ugadi, Sankranti, Bathukamma and Bonalu, Pochampally ikat and Kalamkari, and literature from Nannaya to Krishnadevaraya."),
}
for l, (t, d) in LANGS.items():
    n = l.capitalize()
    META[f"classical-languages/culture/{l}.html"] = (f"{n} Culture: {t}", d)
    META[f"classical-languages/{l}.html"] = (f"{n} Alphabet, Script and Literature",
        f"The {n} alphabet, with its vowels and consonants, script, literature, festivals and crafts, and free resources for learning and research.")

Q = {  # question pages: slug -> link text
"gold-24k-22k-18k": "What do 24K, 22K and 18K gold mean?", "why-is-gold-valuable": "Why is gold so valuable?",
"why-does-silver-tarnish": "Why does silver tarnish but gold doesn't?", "iron-pillar-of-delhi-rust": "Why hasn't the Iron Pillar of Delhi rusted?",
"karma-meaning": "What does karma really mean?", "namaste-meaning": "What does namaste mean?", "om-meaning": "What does Om mean?",
"why-varanasi-is-sacred": "Why is Varanasi sacred?", "next-kumbh-mela": "When is the next Kumbh Mela?",
"ramayana-valmiki-seven-books": "What happens in Valmiki's Ramayana?", "hanuman-in-valmiki-ramayana": "Who is Hanuman in the Ramayana?",
"yoga-for-beginners-yoga-sutras": "What do the Yoga Sutras teach?", "what-is-pranayama": "What is pranayama?",
"three-doshas-ayurveda": "What are the three doshas?", "turmeric-haldi-tradition-and-research": "Turmeric: tradition and research",
"what-is-a-raga": "What is a raga?", "sa-re-ga-ma-and-do-re-mi": "How does Sa Re Ga Ma match Do Re Mi?", "why-twelve-notes-octave": "Why does an octave have 12 notes?",
"how-many-solar-panels-home": "How many solar panels does a home need?", "how-much-co2-tree-absorbs": "How much CO₂ does a tree absorb?",
"rainwater-harvesting-how-it-works": "How does rainwater harvesting work?", "how-stepwells-work": "How did India's stepwells work?",
"what-is-vastu-shastra": "What is Vastu Shastra?", "how-brihadeeswarar-temple-built": "How was the Brihadeeswarar Temple built?",
"what-is-upi": "What is UPI and who runs it?", "lakh-and-crore": "How do lakh and crore convert to million?",
"india-share-of-world-economy-history": "Was India once the world's largest economy?",
"what-is-a-nakshatra": "What is a nakshatra?", "why-makar-sankranti-january": "Why is Makar Sankranti in January?", "rahu-and-ketu": "What are Rahu and Ketu?", "what-is-lagna-rising-sign": "What is the lagna (rising sign)?",
}
ASK = {
"ancient-cosmology.html": "why-makar-sankranti-january",
"hinduism.html": "karma-meaning om-meaning ramayana-valmiki-seven-books hanuman-in-valmiki-ramayana why-varanasi-is-sacred next-kumbh-mela yoga-for-beginners-yoga-sutras",
"buddhism.html": "karma-meaning om-meaning why-varanasi-is-sacred", "jainism.html": "karma-meaning om-meaning",
"metallurgy-minerals.html": "gold-24k-22k-18k why-is-gold-valuable why-does-silver-tarnish iron-pillar-of-delhi-rust",
"healing-traditions.html": "three-doshas-ayurveda turmeric-haldi-tradition-and-research what-is-pranayama yoga-for-beginners-yoga-sutras",
"world-music-scales.html": "what-is-a-raga sa-re-ga-ma-and-do-re-mi why-twelve-notes-octave",
"environmental-industrial-microbiology.html": "how-much-co2-tree-absorbs rainwater-harvesting-how-it-works how-many-solar-panels-home",
"millennial-building-simulator.html": "how-stepwells-work what-is-vastu-shastra how-brihadeeswarar-temple-built",
"architectural-marvels.html": "how-brihadeeswarar-temple-built how-stepwells-work what-is-vastu-shastra iron-pillar-of-delhi-rust",
"ancient-water-engineering.html": "how-stepwells-work rainwater-harvesting-how-it-works",
"world-economic-power.html": "india-share-of-world-economy-history lakh-and-crore what-is-upi why-is-gold-valuable",
"world-ancient-languages.html": "karma-meaning namaste-meaning om-meaning", "classical-languages/sanskrit.html": "karma-meaning namaste-meaning om-meaning",
"jyotish/index.html": "what-is-a-nakshatra what-is-lagna-rising-sign rahu-and-ketu", "jyotish/planets.html": "rahu-and-ketu what-is-a-nakshatra",
"jyotish/houses.html": "what-is-lagna-rising-sign", "jyotish/dashas.html": "what-is-a-nakshatra",
"sacred-calendar.html": "why-makar-sankranti-january next-kumbh-mela what-is-a-nakshatra rahu-and-ketu",
"sacred-india-pilgrimage-map.html": "why-varanasi-is-sacred next-kumbh-mela how-brihadeeswarar-temple-built",
"tools/rooftop-solar-sizing.html": "how-many-solar-panels-home", "tools/electricity-bill-calculator.html": "how-many-solar-panels-home",
"tools/rainwater-harvesting.html": "rainwater-harvesting-how-it-works how-stepwells-work", "tools/trees-co2.html": "how-much-co2-tree-absorbs",
"tools/carbon-footprint-estimator.html": "how-much-co2-tree-absorbs how-many-solar-panels-home", "tools/amount-in-words-indian.html": "lakh-and-crore what-is-upi",
}
TOOLS = [("Land Unit Converter","land-unit-converter"),("Construction Material Estimator","construction-material-estimator"),("Electricity Bill Calculator","electricity-bill-calculator"),("Amount in Words","amount-in-words-indian"),("Trip Distance and Fuel Cost","trip-distance-fuel-cost"),("Carbon Footprint","carbon-footprint-estimator"),("Trees and CO₂","trees-co2"),("Rooftop Solar Sizing","rooftop-solar-sizing"),("Water Footprint","water-footprint"),("Evaporative Cooling","evaporative-cooling-potential"),("Rainwater Harvesting","rainwater-harvesting"),("Aryabhata's Kuttaka","aryabhatas-kuttaka"),("Śulbasūtra Geometry","sulbasutra-geometry"),("Soroban Abacus","soroban-abacus"),("Babylonian Base-60","babylonian-base-60"),("Maya Long Count","maya-long-count"),("Julian and Gregorian","julian-gregorian-calendar"),("Archimedes' Lever","archimedes-lever")]
BLOCKS = {f: ("Questions people ask", [(Q[s], f"/ask/{s}.html") for s in v.split()] + [("All questions", "/ask/")]) for f, v in ASK.items()}
BLOCKS["tools.html"] = ("Each tool on its own page, with the method and an example", [(n, f"/tools/{s}.html") for n, s in TOOLS])
BLOCKS["classical-languages.html"] = ("Culture, festivals and dress", [(l.capitalize() + " culture", f"/classical-languages/culture/{l}.html") for l in LANGS])

def e(s): return html.escape(s, quote=True)
def text(s): return s.replace("<", "&lt;").replace(">", "&gt;")   # inside <title>: a bare & before a space is valid
def full(t): return t if "oceanofwisdom.site" in t or len(t + SUFFIX) > 62 else t + SUFFIX

def set_meta(s, attr, name, value):
    pat = re.compile(r'(<meta\s+%s="%s"\s+content=)"[^"]*"' % (attr, re.escape(name)))
    return pat.sub(lambda m: m[1] + '"' + e(value) + '"', s, count=1)

def crumbs(f, name):
    items = [("Home", "/")]
    if f.startswith("tools/"): items.append(("Tools", "/tools.html"))
    elif f.startswith("jyotish/") and f != "jyotish/index.html": items.append(("Jyotish Reference Guide", "/jyotish/"))
    elif f.startswith("classical-languages/"):
        items.append(("Classical Languages of India", "/classical-languages.html"))
        if "/culture/" in f:
            l = f.split("/")[-1]; items.append((l[:-5].capitalize(), "/classical-languages/" + l))
    elif f == "prophecy/match.html": items.append(("Astrology Engine", "/prophecy/"))
    items.append((name, "/" + re.sub(r"index\.html$", "", f)))
    return {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + u} for i, (n, u) in enumerate(items)]}

def main():
    bad = 0
    for f, (t, d) in META.items():
        p = ROOT / f; s = old = p.read_text(encoding="utf-8")
        ft = full(t)
        if len(ft) > 62: print("long title", len(ft), f); bad = 1
        if d and not 90 <= len(d) <= 160: print("description", len(d), f); bad = 1
        s = re.sub(r"<title[^>]*>.*?</title>", lambda m: "<title>" + text(ft) + "</title>", s, count=1, flags=re.S)
        for a, n in (("property", "og:title"), ("name", "twitter:title")): s = set_meta(s, a, n, ft)
        if d:
            for a, n in (("name", "description"), ("property", "og:description"), ("name", "twitter:description")): s = set_meta(s, a, n, d)
            assert e(d) in s, f
        # breadcrumbs (and, for tools and culture pages, what kind of page it is)
        s = re.sub(r'<script type="application/ld\+json" data-oow-seo>.*?</script>\n?', "", s, flags=re.S)
        g = []
        if f != "index.html" and '"BreadcrumbList"' not in s: g.append(crumbs(f, t.split(":")[0] if len(t) > 45 else t))
        url = SITE + "/" + re.sub(r"index\.html$", "", f)
        who = {"@type": "Organization", "name": "oceanofwisdom.site", "url": SITE + "/"}
        if f.startswith("tools/"):
            g.append({"@type": "WebApplication", "name": t, "description": d, "url": url, "applicationCategory": "UtilitiesApplication", "operatingSystem": "Any", "inLanguage": "en", "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "INR"}, "publisher": who})
        elif "/culture/" in f:
            g.append({"@type": "Article", "headline": t, "description": d, "inLanguage": "en", "mainEntityOfPage": url, "author": {"@type": "Person", "name": "Prashob Rajamohan"}, "publisher": who})
        if g:
            s = s.replace("</head>", '<script type="application/ld+json" data-oow-seo>' + json.dumps({"@context": "https://schema.org", "@graph": g}, ensure_ascii=False, separators=(",", ":")) + "</script>\n</head>", 1)
        # links to related questions
        s = re.sub(r'<section class="oow-topic-tags" data-oow-seo.*?</section>\n?', "", s, flags=re.S)
        if f in BLOCKS:
            h, links = BLOCKS[f]
            b = '<section class="oow-topic-tags" data-oow-seo aria-labelledby="oow-ask-links"><h2 id="oow-ask-links">' + e(h) + '</h2><nav aria-label="' + e(h) + '">' + "".join(f'<a class="oow-topic-tag" href="{u}">{e(n)}</a>' for n, u in links) + "</nav></section>\n"
            i = s.find('<section class="oow-topic-tags"')
            if i < 0: i = s.rfind("</main>")
            assert i > 0, f
            s = s[:i] + b + s[i:]
        if s != old: p.write_text(s, encoding="utf-8")
    titles = [full(t) for t, _ in META.values()]
    assert len(set(titles)) == len(titles), "duplicate title"
    sys.exit(bad)

if __name__ == "__main__": main()
