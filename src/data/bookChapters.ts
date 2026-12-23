import type { ScriptureNode } from '../types/scripture';

export interface BookChapter {
  number: number;
  label: string;
  title: string;
  focusQuery: string;
  description: string;
  keyHighlight?: string;
  accentHex?: string;
}

/**
 * Rich, offline-instant chapter/kanda/mandala/parva/skandha descriptions for Ved Yantra.
 * Every chapter carries a clear, complete plain-language description so NO book or
 * chapter ever appears blank or bare — even without internet or API calls.
 */
const BOOK_CHAPTER_MAP: Record<string, BookChapter[]> = {
  'bhagavad-gita': [
    {
      number: 1,
      label: 'Ch 1',
      title: 'Arjuna Vishada Yoga',
      focusQuery: 'Chapter 1: Arjuna Vishada Yoga (Arjuna’s Grief)',
      description: 'On the battlefield of Kurukshetra, Arjuna sees his teachers, grandfathers, and cousins standing opposite him. Overcome with compassion and sorrow, his bow slips from his hands and he asks Sri Krishna for guidance — opening the spiritual inquiry of the Gita.',
      keyHighlight: 'Honest confusion is the beginning of real wisdom.',
    },
    {
      number: 2,
      label: 'Ch 2',
      title: 'Sankhya Yoga',
      focusQuery: 'Chapter 2: Sankhya Yoga (Eternal Soul & Duty)',
      description: 'Sri Krishna teaches the core foundation of the entire Gita: the soul (Atman) is eternal and can never be destroyed. He introduces Karma Yoga ("You have a right to action, never to anxiety over results") and describes the calm, steady-minded person (Sthitaprajna).',
      keyHighlight: 'Famous verse 2.47: Karmanye Vadhikaraste Ma Phaleshu Kadachana.',
    },
    {
      number: 3,
      label: 'Ch 3',
      title: 'Karma Yoga',
      focusQuery: 'Chapter 3: Karma Yoga (Selfless Action)',
      description: 'Nobody can stay truly inactive even for a second. Krishna explains how working honestly for the welfare of all (Lokasamgraha) without selfish clinging turns everyday work into meditation and freedom.',
      keyHighlight: 'Act selflessly as an example for society.',
    },
    {
      number: 4,
      label: 'Ch 4',
      title: 'Jnana Karma Sanyasa',
      focusQuery: 'Chapter 4: Jnana Karma Sanyasa Yoga (Wisdom in Action)',
      description: 'Krishna reveals how this timeless yoga passed through ancient sages and famously declares His promise of appearing whenever dharma declines ("Yada Yada Hi Dharmasya"). He teaches seeing stillness inside action and knowledge burning away past mistakes.',
      keyHighlight: 'Famous verses 4.7–4.8 on restoring dharma across ages.',
    },
    {
      number: 5,
      label: 'Ch 5',
      title: 'Karma Sanyasa Yoga',
      focusQuery: 'Chapter 5: Karma Sanyasa Yoga (Renunciation of Results)',
      description: 'Comparing outer renunciation with dedicated action, Krishna shows both reach the same peace — yet acting with an unattached heart is easier and steadier for most people. The wise see the same Divine spark equally in everyone.',
      keyHighlight: 'Equal vision (Samadarshana) toward all beings.',
    },
    {
      number: 6,
      label: 'Ch 6',
      title: 'Dhyana Yoga',
      focusQuery: 'Chapter 6: Dhyana Yoga (Meditation & Mind Control)',
      description: 'A practical manual for calming a restless mind through steady posture, moderation, practice (Abhyasa), and letting go (Vairagya). Krishna reassures Arjuna that no sincere spiritual effort is ever lost, even if incomplete.',
      keyHighlight: 'Your own mind can be your best friend or your worst enemy.',
    },
    {
      number: 7,
      label: 'Ch 7',
      title: 'Jnana Vijnana Yoga',
      focusQuery: 'Chapter 7: Jnana Vijnana Yoga (Knowledge & Realization)',
      description: 'Krishna explains His lower material nature (earth, water, fire, air, space, mind, intellect, ego) and higher conscious nature sustaining all worlds like a thread holding pearls. Four kinds of people turn sincerely toward the Divine.',
      keyHighlight: 'All worlds rest on the Divine like gems strung on a thread.',
    },
    {
      number: 8,
      label: 'Ch 8',
      title: 'Aksara Brahma Yoga',
      focusQuery: 'Chapter 8: Aksara Brahma Yoga (Imperishable Brahman)',
      description: 'Explaining what endures beyond death, Krishna teaches that the mind’s deepest lifelong habit shapes our final moment. He describes cosmic cycles of day and night (Kalpa) and remembering the imperishable truth through OM.',
      keyHighlight: 'Remember what matters most every single day, not just at the end.',
    },
    {
      number: 9,
      label: 'Ch 9',
      title: 'Raja Vidya Yoga',
      focusQuery: 'Chapter 9: Raja Vidya Yoga (Royal Secret of Devotion)',
      description: 'Known as the sovereign secret, this chapter celebrates effortless devotion: even a leaf, flower, fruit, or sip of water offered with genuine love is gladly accepted. No one — regardless of background — is ever turned away.',
      keyHighlight: 'Pure devotion transforms even the humblest offering into grace.',
    },
    {
      number: 10,
      label: 'Ch 10',
      title: 'Vibhuti Yoga',
      focusQuery: 'Chapter 10: Vibhuti Yoga (Divine Glories)',
      description: 'To help Arjuna sense the infinite inside everyday beauty, Krishna points to His shining expressions everywhere — the Himalayas among mountains, the Ganga among rivers, the Samaveda among Vedas, and the spark inside every excellent thing.',
      keyHighlight: 'Notice the sacred wherever excellence, courage, or beauty shines.',
    },
    {
      number: 11,
      label: 'Ch 11',
      title: 'Vishvarupa Darshana',
      focusQuery: 'Chapter 11: Vishvarupa Darshana Yoga (Cosmic Form)',
      description: 'Granting Arjuna divine sight, Krishna reveals His breathtaking Universal Form (Vishvarupa) holding galaxies, suns, oceans, and time itself. Awe-struck, Arjuna bows in humility before Krishna gently returns to His warm two-armed friend form.',
      keyHighlight: 'Humility before the vast cosmos turns fear into steady trust.',
    },
    {
      number: 12,
      label: 'Ch 12',
      title: 'Bhakti Yoga',
      focusQuery: 'Chapter 12: Bhakti Yoga (Path of Devotion)',
      description: 'In twenty radiant verses, Krishna paints the portrait of a true devotee: friendly and compassionate to all, free of envy and arrogance, calm in praise or criticism, joyful and steady in every season.',
      keyHighlight: 'A loving, non-judgmental heart is the dearest shrine to the Divine.',
    },
    {
      number: 13,
      label: 'Ch 13',
      title: 'Kshetra Kshetrajna',
      focusQuery: 'Chapter 13: Field & Knower of the Field',
      description: 'Krishna distinguishes the body-mind ("the Field" / Kshetra) from the silent witnessing consciousness ("the Knower" / Kshetrajna). He lists twenty timeless inner virtues including humility, non-violence, patience, and self-control.',
      keyHighlight: 'You are the peaceful observer, not just the passing storm.',
    },
    {
      number: 14,
      label: 'Ch 14',
      title: 'Gunatraya Vibhaga',
      focusQuery: 'Chapter 14: Three Gunas of Nature',
      description: 'All moods and habits weave from three energies: Sattva (clarity & calm), Rajas (ambition & restlessness), and Tamas (inertia & confusion). Recognizing which guna moves your mind lets you rise gracefully beyond all three.',
      keyHighlight: 'Shift gently from Tamas → Rajas → Sattva → calm freedom.',
    },
    {
      number: 15,
      label: 'Ch 15',
      title: 'Purushottama Yoga',
      focusQuery: 'Chapter 15: Supreme Divine Person',
      description: 'Using the striking image of an upside-down cosmic Ashvattha (banyan) tree, Krishna teaches detaching from shallow habits to reach the Supreme Person (Purushottama) who shines as the light of the sun, moon, and life itself.',
      keyHighlight: 'Look past the branches to nourish the eternal root.',
    },
    {
      number: 16,
      label: 'Ch 16',
      title: 'Daivasura Sampad',
      focusQuery: 'Chapter 16: Divine & Demonic Qualities',
      description: 'Contrasts uplifting qualities (fearlessness, honesty, charity, gentleness, forgiveness) with draining traps (arrogance, anger, harshness, greed) and names the three gates that disturb peace: uncontrolled desire, anger, and greed.',
      keyHighlight: 'Let go of lust, anger, and greed to protect inner clarity.',
    },
    {
      number: 17,
      label: 'Ch 17',
      title: 'Shraddhatraya Vibhaga',
      focusQuery: 'Chapter 17: Three Divisions of Faith',
      description: 'Shows how Sattva, Rajas, and Tamas quietly shape our daily food, speech, generosity, and discipline. Introduces the sacred mantra "OM Tat Sat" to keep every sincere action aligned with truth and goodwill.',
      keyHighlight: 'Speak truthfully, kindly, and helpfully (Tapas of speech).',
    },
    {
      number: 18,
      label: 'Ch 18',
      title: 'Moksha Sanyasa Yoga',
      focusQuery: 'Chapter 18: Liberation & Surrender',
      description: 'The grand finale summarizing the whole Gita: true renunciation means dropping selfish attachment, not responsibility. Krishna teaches trusting surrender (18.66), and Arjuna rises clear-minded, free from doubt: "My delusion is gone; I will act."',
      keyHighlight: 'Famous verse 18.66 & Arjuna’s renewed clarity.',
    },
  ],

  ramayana: [
    {
      number: 1,
      label: 'Kanda 1',
      title: 'Bala Kanda',
      focusQuery: 'Bala Kanda (Birth & Youth of Rama)',
      description: 'Tells of Sage Valmiki receiving the inspiration to write the Adi Kavya (first epic poem), the birth of Rama, Bharata, Lakshmana & Shatrughna in Ayodhya, Vishvamitra’s forest mission, Ahilya’s grace, and Rama stringing Shiva’s bow to marry Sita in Mithila.',
      keyHighlight: 'Youth guided by noble teachers builds unshakable character.',
    },
    {
      number: 2,
      label: 'Kanda 2',
      title: 'Ayodhya Kanda',
      focusQuery: 'Ayodhya Kanda (Exile & Bharata’s Devotion)',
      description: 'On the eve of Rama’s coronation, Kaikeyi invokes two boons exiling Rama for 14 years. Rama leaves calmly with Sita and Lakshmana without bitterness. Bharata refuses the crown, placing Rama’s sandals (padukas) on the throne as a selfless caretaker.',
      keyHighlight: 'Family honor, quiet sacrifice, and brotherly love at their peak.',
    },
    {
      number: 3,
      label: 'Kanda 3',
      title: 'Aranya Kanda',
      focusQuery: 'Aranya Kanda (Forest Life & Sita’s Abduction)',
      description: 'Chronicles serene forest life with sages in Dandaka and Panchavati, the episode of Shurpanakha, Maricha’s golden deer trick, Ravana’s abduction of Sita, and the brave sacrifice of elderly bird Jatayu trying to protect dharma.',
      keyHighlight: 'Courage matters even when the odds seem impossible (Jatayu).',
    },
    {
      number: 4,
      label: 'Kanda 4',
      title: 'Kishkindha Kanda',
      focusQuery: 'Kishkindha Kanda (Alliance with Hanuman & Sugriva)',
      description: 'Rama meets Hanuman and forms a sacred bond of friendship with Sugriva. After restoring justice in Kishkindha, the Vanara search parties fan out across all four directions. Jambavan reminds a humble Hanuman of his limitless hidden strength.',
      keyHighlight: 'True friends remind you of the strength you forgot you had.',
    },
    {
      number: 5,
      label: 'Kanda 5',
      title: 'Sundara Kanda',
      focusQuery: 'Sundara Kanda (Hanuman’s Leap to Lanka)',
      description: 'The luminous heart of the Ramayana dedicated to Hanuman’s courage: leaping across the ocean, overcoming obstacles with wit and grace, comforting Sita in Ashoka Vatika with Rama’s ring, warning Ravana respectfully, and bringing back hope.',
      keyHighlight: 'Revered for restoring courage, positivity, and unshakable faith.',
    },
    {
      number: 6,
      label: 'Kanda 6',
      title: 'Yuddha Kanda',
      focusQuery: 'Yuddha Kanda (Battle of Lanka & Victory of Dharma)',
      description: 'Vibhishana joins dharma, the Vanara army constructs Rama Setu across the sea, intense battles unfold (including Hanuman carrying the Sanjeevani mountain), Ravana falls despite vast learning due to ego, and Ayodhya glows with lamps on Rama’s return (Diwali).',
      keyHighlight: 'Humility and dharma triumph over even ten-headed arrogance.',
    },
    {
      number: 7,
      label: 'Kanda 7',
      title: 'Uttara Kanda',
      focusQuery: 'Uttara Kanda (Rama Rajya & Legacy)',
      description: 'Reflects on the ideals of Rama Rajya (just, compassionate governance), the origins of Ravana and Hanuman, the childhood of brave twins Lava and Kusha in Valmiki’s hermitage, and how the epic spreads across future generations.',
      keyHighlight: 'Good governance places citizen peace above personal comfort.',
    },
  ],

  ramcharitmanas: [
    { number: 1, label: 'Kanda 1', title: 'Bala Kanda', focusQuery: 'Bala Kanda in Ramcharitmanas', description: 'Opens with heartfelt invocations to Ganesha, Saraswati, Shiva & Guru, followed by Shiva-Parvati dialogue, the birth of Sri Rama, childhood leelas, and the joyous wedding of Sita and Rama in Janakpur.', keyHighlight: 'Tulsidas’s poetic Awadhi opening full of devotion and warmth.' },
    { number: 2, label: 'Kanda 2', title: 'Ayodhya Kanda', focusQuery: 'Ayodhya Kanda in Ramcharitmanas', description: 'Celebrated for its emotional depth: Rama’s calm departure for exile, Kevat the boatman’s touching devotion, Dasharatha’s grief, and Bharata’s unforgettable meeting with Rama at Chitrakoot.', keyHighlight: 'Kevat’s humble love washes Rama’s feet.' },
    { number: 3, label: 'Kanda 3', title: 'Aranya Kanda', focusQuery: 'Aranya Kanda in Ramcharitmanas', description: 'Forest teachings of sages Atri and Agastya, Navadha Bhakti (ninefold devotion) spoken lovingly to Shabari, the abduction of Sita, and Jatayu’s liberation.', keyHighlight: 'Sabari’s nine simple steps of heartfelt Bhakti.' },
    { number: 4, label: 'Kanda 4', title: 'Kishkindha Kanda', focusQuery: 'Kishkindha Kanda in Ramcharitmanas', description: 'Compact and inspiring: Rama befriends Hanuman and Sugriva, describes the qualities of a true friend, and sends the Vanaras to search for Sita.', keyHighlight: 'A true friend shares both joy and sorrow honestly.' },
    { number: 5, label: 'Kanda 5', title: 'Sundara Kanda', focusQuery: 'Sundara Kanda in Ramcharitmanas', description: 'Most widely recited chapter in Indian homes: Hanuman’s fearless ocean leap, finding Sita, lighting hope in Lanka, and Vibhishana taking refuge with Rama.', keyHighlight: 'Chanted every Tuesday and Saturday for inner strength.' },
    { number: 6, label: 'Kanda 6', title: 'Lanka Kanda', focusQuery: 'Lanka Kanda in Ramcharitmanas', description: 'Building the ocean bridge, Ravana’s final hubris, the famous metaphor of Dharma’s victory chariot (Dharma Ratha: courage, truth, compassion, patience), and Rama’s victory.', keyHighlight: 'The timeless Dharma Ratha sermon spoken to Vibhishana.' },
    { number: 7, label: 'Kanda 7', title: 'Uttara Kanda', focusQuery: 'Uttara Kanda in Ramcharitmanas', description: 'Describes Rama Rajya where all live without fear or scarcity, the conversation between Kakabhushundi and Garuda on devotion versus pride, and Tulsidas’s closing prayers.', keyHighlight: 'Love for all beings is the essence of Ramcharitmanas.' },
  ],

  rigveda: [
    { number: 1, label: 'M 1', title: 'Agni, Indra & Ushas', focusQuery: 'Mandala 1 (Agni, Indra, Ashvins hymns)', description: '191 hymns opening with the iconic first verse "Agnim Ile Purohitam". Features poetic songs to Dawn (Ushas), Storm gods (Maruts), healing Ashvins, and Sage Dirghatamas’s celebrated line: "Truth is One; the wise speak of it in many ways."', keyHighlight: '1.164.46: Ekam Sat Vipra Bahudha Vadanti.' },
    { number: 2, label: 'M 2', title: 'Gritsamada Family', focusQuery: 'Mandala 2 (Gritsamada hymns)', description: '43 concise hymns by Sage Gritsamada celebrating Agni as the household hearth and Indra as the courageous remover of darkness and obstacles.', keyHighlight: 'Warm family prayers for light, peace, and honest work.' },
    { number: 3, label: 'M 3', title: 'Gayatri Mandala', focusQuery: 'Mandala 3 (Vishvamitra & Gayatri Mantra)', description: '62 hymns composed in Vishvamitra’s lineage — home to the universally revered Gayatri Mantra (3.62.10), praying for bright, clear intellect that illuminates everyone equally.', keyHighlight: '3.62.10: Om Bhur Bhuvah Svah — Gayatri Mantra.' },
    { number: 4, label: 'M 4', title: 'Vamadeva Hymns', focusQuery: 'Mandala 4 (Vamadeva hymns)', description: '58 radiant hymns by Sage Vamadeva celebrating agriculture, cosmic dawn, creative skill (Ribhus), and inner awakening of consciousness.', keyHighlight: 'Blends everyday farming gratitude with high philosophy.' },
    { number: 5, label: 'M 5', title: 'Atri Family Hymns', focusQuery: 'Mandala 5 (Atri hymns)', description: '87 hymns from the Atri lineage — notable for poems honoring cosmic order (Rta), harmony across families, and hymns attributed to women seers.', keyHighlight: 'Rich hymns to the Maruts, Dawn, and moral integrity.' },
    { number: 6, label: 'M 6', title: 'Bharadvaja Hymns', focusQuery: 'Mandala 6 (Bharadvaja hymns)', description: '75 hymns by the Bharadvaja family highlighting inner courage, hospitality, protection of travelers (Pushan), and Saraswati as river of inspiring speech.', keyHighlight: 'Celebrates Saraswati as muse of wisdom and melody.' },
    { number: 7, label: 'M 7', title: 'Vasishtha & Mahamrityunjaya', focusQuery: 'Mandala 7 (Vasishtha & Mahamrityunjaya Mantra)', description: '104 moving hymns by Sage Vasishtha known for deep prayers of forgiveness to Varuna and the sacred Mahamrityunjaya Mantra (7.59.12) praying for healing and liberation.', keyHighlight: '7.59.12: Tryambakam Yajamahe (Mahamrityunjaya Mantra).' },
    { number: 8, label: 'M 8', title: 'Kanva & Soma Songs', focusQuery: 'Mandala 8 (Kanva family hymns)', description: '103 lyrical hymns famed for musical rhythms, praises to the Ashvins (physicians of the gods), and early philosophical questions from sages and women seers like Apala.', keyHighlight: 'Musical cadence that strongly fed the Samaveda.' },
    { number: 9, label: 'M 9', title: 'Soma Pavamana', focusQuery: 'Mandala 9 (Soma Pavamana hymns)', description: '114 hymns dedicated purely to Soma Pavamana — poetic imagery of purifying inspiration, clarity of mind, and joyful renewal flowing like clear mountain streams.', keyHighlight: 'Purifying the mind into calm, luminous clarity.' },
    { number: 10, label: 'M 10', title: 'Nasadiya & Purusha Sukta', focusQuery: 'Mandala 10 (Nasadiya Sukta & Purusha Sukta)', description: '191 expansive hymns containing deep cosmic inquiry: Nasadiya Sukta (10.129 on creation), Purusha Sukta (10.90 on interconnected cosmos), Hiranyagarbha Sukta, and the final unity hymn (Samjnana Sukta: "Walk together, speak together").', keyHighlight: '10.191: Sangachhadhvam Samvadadhvam (Unity Hymn).' },
  ],

  yajurveda: [
    { number: 1, label: 'Adh 1–10', title: 'Sacred Beginnings & Renewal', focusQuery: 'Shukla Yajurveda Adhyayas 1–10', description: 'Opening mantras of the Madhyandina Samhita dedicated to purity of intention, new-moon/full-moon gratitude, honoring earth and water, and preparing the sacred fire (Agni) with steady focus.', keyHighlight: 'Full 40 Adhyayas readable inside Full Book tab!' },
    { number: 2, label: 'Adh 11–20', title: 'Fire, Nature & Harmony', focusQuery: 'Shukla Yajurveda Adhyayas 11–20', description: 'Contains the radiant Shri Rudram (Adhyaya 16 — Shatarudriya), honoring Shiva in every mountain, river, craftsman, traveler, and blade of grass, uniting the entire world as sacred.', keyHighlight: 'Adhyaya 16: Namah Shivaya & universal presence.' },
    { number: 3, label: 'Adh 21–30', title: 'Equanimity & Social Duty', focusQuery: 'Shukla Yajurveda Adhyayas 21–30', description: 'Celebrates noble speech, community balance, honoring every profession equally, and keeping mind and body energized toward constructive service.', keyHighlight: 'Every honest craft contributes to cosmic order.' },
    { number: 4, label: 'Adh 31–35', title: 'Purusha Sukta & Shiv Sankalpa', focusQuery: 'Shukla Yajurveda Adhyayas 31–35', description: 'Features the Yajurvedic Purusha Sukta (31) and the deeply psychological Shiv Sankalpa Sukta (34): "May my mind always be filled with calm, noble, constructive thoughts."', keyHighlight: 'Adhyaya 34: Tan Me Manah Shiva Sankalpam Astu.' },
    { number: 5, label: 'Adh 36–39', title: 'Universal Peace (Shanti Patha)', focusQuery: 'Peace Chants (Shanti Path) in Yajurveda', description: 'Home to India’s beloved universal peace prayer (36.17): peace in sky, space, earth, waters, herbs, trees, intellect, and heart — closing with "Peace, Peace, Peace."', keyHighlight: 'Adhyaya 36.17: Om Dyauh Shantih Antariksham Shantih.' },
    { number: 6, label: 'Adh 40', title: 'Isha Upanishad', focusQuery: 'Isha Upanishad (Chapter 40 of Shukla Yajurveda)', description: 'The crowning jewel closing Shukla Yajurveda: 18 concise mantras teaching that the whole universe is pervaded by the Divine — enjoy life gratefully without greed.', keyHighlight: 'Ishavasyam Idam Sarvam (Full text bundled offline!).' },
  ],

  samaveda: [
    { number: 1, label: 'Pt 1', title: 'Purvarchika', focusQuery: 'Purvarchika (Core melodies)', description: 'The primary collection of verses set to sacred melodic patterns (Samans), introducing the vocal scales (Swaras) that later blossomed into India’s seven notes (Sa-Re-Ga-Ma-Pa-Da-Ni).', keyHighlight: 'Birthplace of Indian classical music & ragas.' },
    { number: 2, label: 'Pt 2', title: 'Uttararchika', focusQuery: 'Uttararchika (Liturgical song cycles)', description: 'Arranges triads of hymns into sweeping group melodies chanted during major ceremonial gatherings to harmonize voice, breath, and emotion.', keyHighlight: 'Group chanting creates deep shared calm.' },
    { number: 3, label: 'Pt 3', title: 'Agneya Parva', focusQuery: 'Agneya Parva (Chants to Agni)', description: 'Opening melodic hymns dedicated to Agni — symbol of inner warmth, clarity of speech, and sacred hospitality.', keyHighlight: 'Invoking light at the dawn of every effort.' },
    { number: 4, label: 'Pt 4', title: 'Aindra Parva', focusQuery: 'Aindra Parva (Chants to Indra)', description: 'Energetic, uplifting chants celebrating Indra as courage, rainfall, life force, and clearing mental clouds.', keyHighlight: 'Dynamic rhythms that awaken focus and joy.' },
    { number: 5, label: 'Pt 5', title: 'Pavamana Parva', focusQuery: 'Pavamana Parva (Soma melodies)', description: 'Soothing, flowing songs to Soma Pavamana celebrating purification, creative inspiration, and gentle joy.', keyHighlight: 'Lyrical flow resembling mountain rivers.' },
    { number: 6, label: 'Pt 6', title: 'Aranyaka Gana', focusQuery: 'Aranyaka Gana (Forest melodies & origin of ragas)', description: 'Contemplative forest melodies intended for quiet reflection in nature — accompanied in its tradition by the Chandogya and Kena Upanishads.', keyHighlight: 'Music as direct meditation.' },
  ],

  atharvaveda: [
    { number: 1, label: 'K 1–5', title: 'Healing & Ayurveda Roots', focusQuery: 'Healing hymns & Ayurveda roots (Books 1-5)', description: 'Early hymns addressing herbal healing, vitality, overcoming fever, protective prayers for home and family, and holistic mind-body balance — foundational roots of Ayurveda.', keyHighlight: 'Earliest holistic healthcare prayers in India.' },
    { number: 2, label: 'K 6–7', title: 'Harmony, Friendship & Peace', focusQuery: 'Peace, friendship & unity hymns (Books 6-7)', description: 'Beautiful household and community prayers for reconciliation, gentle speech, mutual respect between family members, and peaceful leadership.', keyHighlight: 'Samanasyam — resolving conflict with kindness.' },
    { number: 3, label: 'K 8–11', title: 'Skambha & Prana Hymns', focusQuery: 'Skambha & Prana philosophical hymns', description: 'Profound metaphysical poems praising Prana (vital breath) and Skambha (the invisible cosmic pillar supporting heaven, earth, and consciousness).', keyHighlight: 'Deep Upanishad-like inquiry inside the Vedas.' },
    { number: 4, label: 'K 12', title: 'Prithvi Sukta (Mother Earth)', focusQuery: 'Prithvi Sukta (Hymn to Mother Earth, Book 12)', description: '63 extraordinary verses celebrating environmental respect centuries ahead of time: "Earth is my mother; I am her child" (Mata Bhumih Putro Aham Prithivyah). Prays to protect forests, rivers, soil, and biodiversity.', keyHighlight: 'World’s oldest ecological anthem.' },
    { number: 5, label: 'K 13–15', title: 'Kala (Time) & Cosmic Law', focusQuery: 'Kala Sukta (Hymns to Time & Cosmic Law)', description: 'Meditative hymns exploring Time (Kala) as the creative force weaving seasons, stars, and human journeys together, plus the luminous solar Rohit hymns.', keyHighlight: 'Mindful awareness of the preciousness of Time.' },
    { number: 6, label: 'K 19–20', title: 'Shanti & Benedictions', focusQuery: 'Shanti prayers & final benedictions', description: 'Closing invocations praying for fearless mornings, restful nights, abundant learning, and peace across every living being.', keyHighlight: 'Full 735 Suktas accessible in the Full Book tab!' },
  ],

  mahabharata: [
    { number: 1, label: 'P 1', title: 'Adi Parva', focusQuery: 'Adi Parva (Origins & Princes)', description: 'Introduces Sage Vyasa, Ganesha writing the epic, ancestors Bhishma & Satyavati, birth and training of the Pandavas and Kauravas under Dronacharya, the House of Lac escape, and Arjuna winning Draupadi.', keyHighlight: 'Sets the stage for the world’s grandest epic.' },
    { number: 2, label: 'P 2', title: 'Sabha Parva', focusQuery: 'Sabha Parva (Hall of Illusions & Dice Game)', description: 'Maya builds the glittering palace of Indraprastha; Yudhishthira hosts Rajasuya Yajna. Jealousy sparks the rigged dice game where Draupadi asks a piercing moral question and is protected by Krishna’s grace.', keyHighlight: 'Shows how unchecked envy unravels even wise elders.' },
    { number: 3, label: 'P 3', title: 'Vana Parva', focusQuery: 'Vana Parva (Forest Exile & Yaksha Prashna)', description: 'Twelve years in the forest filled with timeless stories (Nala-Damayanti, Savitri-Satyavan, Markandeya), Arjuna’s penance for divine arms, and Yudhishthira’s brilliant answers in Yaksha Prashna.', keyHighlight: 'Contains Savitri’s courage & Yaksha Prashna wisdom.' },
    { number: 4, label: 'P 4', title: 'Virata Parva', focusQuery: 'Virata Parva (Year in Disguise)', description: 'The 13th incognito year spent humbly serving King Virata’s court. Ends dramatically with Arjuna (as Brihannala) defending the kingdom’s cattle single-handedly against the Kaurava host.', keyHighlight: 'Humility in tough times protects future strength.' },
    { number: 5, label: 'P 5', title: 'Udyoga Parva', focusQuery: 'Udyoga Parva (Krishna’s Peace Mission)', description: 'Every diplomacy effort is made to avoid war. Includes Vidura Niti (timeless ethics & leadership) and Sri Krishna’s final peace mission asking for just five villages — refused by Duryodhana.', keyHighlight: 'Home to Vidura Niti and the Sanatsujatiya.' },
    { number: 6, label: 'P 6', title: 'Bhishma Parva', focusQuery: 'Bhishma Parva (Bhagavad Gita & War Begins)', description: 'Opens the 18-day Kurukshetra War under grandsire Bhishma’s command — crowned by the 700-verse Bhagavad Gita spoken by Sri Krishna to Arjuna between both armies.', keyHighlight: 'Home of the eternal Bhagavad Gita.' },
    { number: 7, label: 'P 7', title: 'Drona Parva', focusQuery: 'Drona Parva (Chakravyuha & Abhimanyu)', description: 'Dronacharya leads the Kauravas. Young Abhimanyu fearlessly enters the spinning Chakravyuha formation, becoming an enduring symbol of youthful valor and loyalty.', keyHighlight: 'Unforgettable courage of young Abhimanyu.' },
    { number: 8, label: 'P 8', title: 'Karna Parva', focusQuery: 'Karna Parva (Duel of Arjuna & Karna)', description: 'Focuses on the tragic nobility, generosity, and fierce loyalty of Karna, culminating in his climactic duel with Arjuna.', keyHighlight: 'Explores friendship, fate, and tragic pride.' },
    { number: 9, label: 'P 9', title: 'Shalya Parva', focusQuery: 'Shalya Parva (Final Battle Day)', description: 'Shalya takes command on day 18, ending with the intense mace duel between Bhima and Duryodhana beside the waters of Samanta Panchaka.', keyHighlight: 'The closing day of the great battlefield clash.' },
    { number: 10, label: 'P 10', title: 'Sauptika Parva', focusQuery: 'Sauptika Parva (Night Raid)', description: 'A sobering warning about revenge: Ashwatthama’s midnight attack destroys both camps’ peace and shows why bitterness leaves no real winners in war.', keyHighlight: 'Revenge always costs more than forgiveness.' },
    { number: 11, label: 'P 11', title: 'Stri Parva', focusQuery: 'Stri Parva (Lament of the Mothers)', description: 'One of world literature’s most compassionate anti-war chapters: Gandhari and the grieving mothers walk Kurukshetra, reminding humanity of the immense human price of conflict.', keyHighlight: 'Deep empathy and realism about the cost of war.' },
    { number: 12, label: 'P 12', title: 'Shanti Parva', focusQuery: 'Shanti Parva (Bhishma’s Wisdom on Dharma)', description: 'Resting on a bed of arrows, grandsire Bhishma shares encyclopedic wisdom on just kingship (Raja Dharma), ethics during crisis (Apad Dharma), and liberation (Moksha Dharma) — including the Vishnu Sahasranama tradition.', keyHighlight: 'India’s classic manual of compassionate leadership.' },
    { number: 13, label: 'P 13', title: 'Anushasana Parva', focusQuery: 'Anushasana Parva (Final Instructions)', description: 'Bhishma’s concluding guidance on charity, kindness to animals, honesty, honoring parents, and Vishnu Sahasranama (thousand names of Vishnu) before departing peacefully at Uttarayana.', keyHighlight: 'Contains the sacred Vishnu Sahasranama.' },
    { number: 14, label: 'P 14', title: 'Ashvamedhika Parva', focusQuery: 'Ashvamedhika Parva (Horse Sacrifice & Renewal)', description: 'Reconstruction and healing across the land, accompanied by Krishna’s Anugita — a crisp refresher of Gita philosophy for Arjuna in peacetime.', keyHighlight: 'Includes the reflective Anugita.' },
    { number: 15, label: 'P 15', title: 'Ashramavasika Parva', focusQuery: 'Ashramavasika Parva (Elders Retire to Forest)', description: 'Dhritarashtra, Gandhari, and Kunti forgive past wounds, reconcile gently with Yudhishthira, and retire gracefully into peaceful forest meditation.', keyHighlight: 'Healing family grief through mutual forgiveness.' },
    { number: 16, label: 'P 16', title: 'Mausala Parva', focusQuery: 'Mausala Parva (Closing of the Yadava Era)', description: 'Marks the end of Dvapara Yuga as the Yadava era concludes and Sri Krishna departs from the physical world, reminding Arjuna that even eras naturally turn.', keyHighlight: 'Transition from Dvapara Yuga to Kali Yuga.' },
    { number: 17, label: 'P 17', title: 'Mahaprasthanika Parva', focusQuery: 'Mahaprasthanika Parva (Great Himalayan Journey)', description: 'The Pandavas and Draupadi renounce royal pride and walk northward toward the Himalayas, accompanied faithfully by a humble dog who reveals himself as Dharma.', keyHighlight: 'Compassion for even a stray dog defines true Dharma.' },
    { number: 18, label: 'P 18', title: 'Svargarohana Parva', focusQuery: 'Svargarohana Parva (Ascent to Heaven)', description: 'Yudhishthira faces his final ethical test of loyalty to family and truth before realizing ultimate peace — closing with the immortal motto: "From Dharma come prosperity, joy, and peace."', keyHighlight: 'Dharma endures long after every kingdom fades.' },
  ],

  'shiva-purana': [
    { number: 1, label: 'S 1', title: 'Vidyeshvara Samhita', focusQuery: 'Vidyeshvara Samhita (Lingam & Worship)', description: 'Explains the infinite luminous pillar symbolism of the Shiva Linga, the power of Om Namah Shivaya, Rudraksha beads, sacred vibhuti (ash), and simple heartfelt devotion.', keyHighlight: 'Linga as boundless light of consciousness.' },
    { number: 2, label: 'S 2', title: 'Rudra Samhita', focusQuery: 'Rudra Samhita (Sati, Parvati & Shiva’s Marriage)', description: 'The heartwarming centerpiece of Shiva Purana: creation, Daksha Yajna, Sati’s rebirth as Parvati, Shiva-Parvati’s cosmic wedding, and the stories of Ganesha and Kartikeya.', keyHighlight: 'Complete story of Shiva-Parvati, Ganesha & Skanda.' },
    { number: 3, label: 'S 3', title: 'Shatarudra Samhita', focusQuery: 'Shatarudra Samhita (Avatars & Forms of Shiva)', description: 'Celebrates Shiva’s diverse compassionate manifestations — Ardhanarishvara (half Shiva, half Shakti), Dakshinamurti (silent teacher), Bhairava, Nataraja, and Hanuman as Rudra-avatar.', keyHighlight: 'Equality of masculine & feminine energy (Ardhanarishvara).' },
    { number: 4, label: 'S 4', title: 'Kotirudra Samhita', focusQuery: 'Kotirudra Samhita (12 Jyotirlingas)', description: 'Guides devotees across all twelve sacred Jyotirlingas — Somnath, Mallikarjuna, Mahakaleshwar, Omkareshwar, Kedarnath, Bhimashankar, Kashi Vishwanath, Trimbakeshwar, Vaidyanath, Nageshwar, Rameshwaram & Grishneshwar.', keyHighlight: 'Complete map & origin of the 12 Jyotirlingas.' },
    { number: 5, label: 'S 5', title: 'Uma Samhita', focusQuery: 'Uma Samhita (Karma, Dharma & Devotion)', description: 'Thoughtful conversations between Shiva and Parvati (Uma) exploring karma, charity, self-restraint, ethical conduct, and overcoming inner restlessness.', keyHighlight: 'Practical wisdom on daily character and karma.' },
    { number: 6, label: 'S 6', title: 'Kailasa Samhita', focusQuery: 'Kailasa Samhita (Pranava Om & Meditation)', description: 'Unfolds the deeper meditation meaning of Pranava OM, quiet inner stillness, Vedantic non-duality, and living peacefully with detachment.', keyHighlight: 'OM as the bridge to quiet Kailash awareness.' },
    { number: 7, label: 'S 7', title: 'Vayaviya Samhita', focusQuery: 'Vayaviya Samhita (Pashupata Wisdom)', description: 'Closing philosophical treatise narrated by Vayu uniting Shiva bhakti with clear Pashupata Yoga knowledge, universal equality, and serene liberation.', keyHighlight: 'Grace and wisdom walk hand in hand.' },
  ],

  'bhagavata-purana': [
    { number: 1, label: 'Sk 1', title: 'Creation & Parikshit', focusQuery: 'Skandha 1 (Narada, Vyasa & Parikshit)', description: 'Sage Vyasa still feels incomplete after composing the Mahabharata until Narada inspires him to write pure bhakti stories. King Parikshit prepares to spend his final seven days listening to Sage Shuka.', keyHighlight: 'How Srimad Bhagavatam came to be.' },
    { number: 2, label: 'Sk 2', title: 'Cosmic Form', focusQuery: 'Skandha 2 (Virat Purusha & Cosmic Evolution)', description: 'Meditating on the vast universe as the Divine’s living body (Virat Purusha) and explaining the ten classical hallmarks of a Mahapurana.', keyHighlight: 'Sees mountains, rivers, sky & hearts as one living cosmos.' },
    { number: 3, label: 'Sk 3', title: 'Varaha & Kapila', focusQuery: 'Skandha 3 (Varaha Avatar & Devahuti)', description: 'Recounts Varaha rescuing Mother Earth and Sage Kapila’s warm, clear Sankhya teachings on devotion and peaceful mind given to his mother Devahuti.', keyHighlight: 'First great philosophical dialogue between son & mother.' },
    { number: 4, label: 'Sk 4', title: 'Dhruva & Daksha', focusQuery: 'Skandha 4 (Child Dhruva’s Steadfast Devotion)', description: 'Chronicles Daksha’s sacrifice, little Prince Dhruva’s unshakable focus becoming the guiding Pole Star, King Prithu’s stewardship of Earth, and Prachetas.', keyHighlight: 'Iconic story of 5-year-old Dhruva.' },
    { number: 5, label: 'Sk 5', title: 'Rishabha & Cosmos', focusQuery: 'Skandha 5 (Bharata & Sacred Geography)', description: 'Inspiring lives of King Rishabha and Jada Bharata teaching humility beyond titles, plus poetic ancient maps of cosmic orbits, rivers, and oceans.', keyHighlight: 'Inner steadiness matters more than outer applause.' },
    { number: 6, label: 'Sk 6', title: 'Ajamila & Grace', focusQuery: 'Skandha 6 (Power of Divine Name)', description: 'The moving story of Ajamila showing that sincere change of heart and remembrance of the Divine opens a path to redemption for anyone.', keyHighlight: 'It is never too late to begin again.' },
    { number: 7, label: 'Sk 7', title: 'Prahlada & Narasimha', focusQuery: 'Skandha 7 (Prahlada & Narasimha Avatar)', description: 'Fearless young Prahlada teaches the nine limbs of Navadha Bhakti and stands calmly by truth before Lord Narasimha bursts from the pillar to protect him.', keyHighlight: 'Contains the timeless 9 limbs of Bhakti.' },
    { number: 8, label: 'Sk 8', title: 'Samudra Manthan & Vamana', focusQuery: 'Skandha 8 (Ocean Churning, Gajendra & Vamana)', description: 'Three beloved stories: Gajendra Moksha (humble surrender saves the elephant), Samudra Manthan (Kurma & Shiva drinking poison), Vamana & Bali, and Matsya Avatar.', keyHighlight: 'Gajendra’s prayer for grace in sudden crisis.' },
    { number: 9, label: 'Sk 9', title: 'Solar & Lunar Dynasties', focusQuery: 'Skandha 9 (Rama, Ambarisha & Ancestors)', description: 'Traces noble lineages including Ambarisha, Harishchandra, Bhagiratha bringing the Ganga down to Earth, Sri Rama’s brief epic, and Parashurama.', keyHighlight: 'Bhagiratha’s relentless effort teaches perseverance.' },
    { number: 10, label: 'Sk 10', title: 'Krishna Lila', focusQuery: 'Skandha 10 (Birth, Vrindavan & Life of Krishna)', description: 'The joyous 90-chapter heart of Bhagavatam: Krishna’s midnight birth in Mathura, childhood joy in Vrindavan, Govardhan Hill, friendship with Sudama, and Dvarka.', keyHighlight: 'Unforgettable love, joy, and friendship stories.' },
    { number: 11, label: 'Sk 11', title: 'Uddhava Gita', focusQuery: 'Skandha 11 (Krishna’s Final Wisdom to Uddhava)', description: 'Krishna’s tender closing teachings to His dear friend Uddhava (Uddhava Gita), including the Avadhuta’s 24 gurus learned from nature — earth, air, sky, ocean, bee, and child.', keyHighlight: 'Every corner of nature can be our teacher.' },
    { number: 12, label: 'Sk 12', title: 'Yugas & Eternal Truth', focusQuery: 'Skandha 12 (Four Yugas & Final Benediction)', description: 'Reflects on the four Yugas (Satya, Treta, Dvapara, Kali), Markandeya’s cosmic vision, compilation of the Vedas, and a gentle closing blessing of peace.', keyHighlight: 'Inner devotion makes even Kali Yuga bright.' },
  ],

  'yoga-sutras': [
    { number: 1, label: 'Pada 1', title: 'Samadhi Pada', focusQuery: 'Samadhi Pada (Stillness of Mind)', description: '51 sutras defining Yoga as quieting mental waves ("Yogash Chitta Vritti Nirodhah") through steady practice (Abhyasa) and calm detachment (Vairagya), leading to peaceful clarity.', keyHighlight: 'Sutra 1.2: Classic definition of Yoga.' },
    { number: 2, label: 'Pada 2', title: 'Sadhana Pada', focusQuery: 'Sadhana Pada (Eight Limbs of Yoga)', description: '55 practical sutras identifying the 5 roots of stress (ignorance, ego, craving, aversion, fear) and laying out Ashtanga Yoga — Yama, Niyama, Asana, Pranayama & Pratyahara.', keyHighlight: 'Complete blueprint for daily ethical & calm living.' },
    { number: 3, label: 'Pada 3', title: 'Vibhuti Pada', focusQuery: 'Vibhuti Pada (Dharana, Dhyana & Insight)', description: '56 sutras detailing the three inner limbs — focus (Dharana), effortless meditation (Dhyana), and deep absorption (Samadhi) — plus the natural clarity that grows from steady attention.', keyHighlight: 'Explains how focus unlocks intuition.' },
    { number: 4, label: 'Pada 4', title: 'Kaivalya Pada', focusQuery: 'Kaivalya Pada (Liberation & Pure Awareness)', description: '34 closing sutras clarifying how pure witnessing awareness steps free from repetitive habits, leading to steady inner freedom (Kaivalya).', keyHighlight: 'Freedom is resting peacefully as your true Self.' },
  ],

  isha: [
    { number: 1, label: 'V 1', title: 'Divine Pervades All', focusQuery: 'Isha Upanishad Verse 1 (Tena Tyaktena Bhunjitha)', description: 'Opens with "Purnamadah" peace chant and declares everything moving in this universe is enveloped by the Divine — enjoy life gratefully without greed.', keyHighlight: 'Full Devanagari text bundled offline!' },
    { number: 2, label: 'V 2–5', title: 'Action & Stillness', focusQuery: 'Verses 2–5 (Moving yet unmoving Atman)', description: 'Encourages wishing to live a full 100 years doing honest work without clinging, and describes the wondrous Atman as unmoving yet swifter than thought.', keyHighlight: 'Active life and inner stillness belong together.' },
    { number: 3, label: 'V 6–7', title: 'Oneness Vision', focusQuery: 'Verses 6–7 (Seeing the Self in all beings)', description: 'One who sees all beings inside the Self and the Self inside all beings feels neither hatred nor sorrow — fear dissolves into unity.', keyHighlight: 'Universal empathy dissolves hatred and grief.' },
    { number: 4, label: 'V 9–14', title: 'Vidya & Avidya', focusQuery: 'Verses 9–14 (Balancing world & wisdom)', description: 'Reminds us to balance practical worldly skills (Avidya/work) with higher spiritual awareness (Vidya/wisdom) — walking smoothly through life toward lasting truth.', keyHighlight: 'Don’t neglect either outer duty or inner growth.' },
    { number: 5, label: 'V 15–18', title: 'Golden Lid Prayer', focusQuery: 'Verses 15–18 (Hiranmayena Patrena prayer to Surya)', description: 'A luminous prayer to Surya asking to lift the dazzling golden lid hiding truth, closing with a humble request to Agni: "Lead us by the good path."', keyHighlight: 'Timeless prayer for clarity and integrity.' },
  ],

  katha: [
    { number: 1, label: 'Ch 1.1', title: 'Nachiketa & Yama', focusQuery: 'Nachiketa meets Lord Yama and asks three boons', description: 'Honest young Nachiketa questions empty charity, waits patiently three nights at Lord Yama’s door, and receives three boons — saving the third to ask the mystery beyond death.', keyHighlight: 'Full Devanagari text bundled offline!' },
    { number: 2, label: 'Ch 1.2', title: 'Preya vs Shreya', focusQuery: 'Choice between fleeting pleasure and lasting good', description: 'Yama tests Nachiketa with wealth and kingdoms, but the boy chooses wisdom. Yama praises him for picking Shreya (lasting good) over Preya (fleeting pleasure).', keyHighlight: 'Strength comes from choosing lasting good over instant temptation.' },
    { number: 3, label: 'Ch 1.3', title: 'Chariot of the Self', focusQuery: 'Ratha Kalpana (Chariot allegory)', description: 'The famous chariot analogy: body is the chariot, senses are horses, mind is the reins, intellect is the driver, and the Atman is the calm passenger. Ends with "Arise, awake!"', keyHighlight: 'Inspiration for Swami Vivekananda’s famous motto.' },
    { number: 4, label: 'Ch 2.1', title: 'Turning Inward', focusQuery: 'Awakening inner perception beyond the senses', description: 'Explains why our senses naturally look outward, while rare seekers turn gaze inward to discover the peaceful, fearless consciousness shining right inside.', keyHighlight: 'Peace is found inside, not only by chasing outer things.' },
    { number: 5, label: 'Ch 2.2', title: 'One Fire, Many Forms', focusQuery: 'Single Atman illuminating every being', description: 'Like one fire taking the shape of every log it burns, the single luminous Self dwells inside every living being while remaining untouched like the sun above clouds.', keyHighlight: 'Unity shines beneath every outward difference.' },
    { number: 6, label: 'Ch 2.3', title: 'Inverted Banyan Tree', focusQuery: 'Ashvattha tree & razor-sharp path', description: 'Describes the cosmic tree rooted above in pure consciousness and offers the peaceful practice of Yoga as calming all five senses and resting steady in awareness.', keyHighlight: 'Still senses reveal quiet immortality.' },
  ],

  mandukya: [
    { number: 1, label: 'M 1–2', title: 'OM is Everything', focusQuery: 'All that is past, present, future is OM', description: 'Declares the entire universe — past, present, future, and what lies beyond time — is the sacred syllable OM, and affirms the Mahavakya "Ayam Atma Brahma" (This Self is Brahman).', keyHighlight: 'Full Devanagari text bundled offline!' },
    { number: 2, label: 'M 3', title: 'Vaishvanara (Waking)', focusQuery: 'Waking state consciousness (A)', description: 'Maps the letter "A" in A-U-M to the waking state where attention explores the outer physical world through senses and mind.', keyHighlight: 'First quarter of awareness: waking life.' },
    { number: 3, label: 'M 4', title: 'Taijasa (Dreaming)', focusQuery: 'Dream state consciousness (U)', description: 'Maps "U" to the dreaming state where consciousness shines inward, creating entire inner landscapes from memory and imagination.', keyHighlight: 'Second quarter: inward dream consciousness.' },
    { number: 4, label: 'M 5–6', title: 'Prajna (Deep Sleep)', focusQuery: 'Deep sleep unified bliss (M)', description: 'Maps "M" to dreamless deep sleep where mental noise pauses completely and every being rests in silent, undivided peace.', keyHighlight: 'Third quarter: effortless rest & unity.' },
    { number: 5, label: 'M 7–12', title: 'Turiya (Pure Awareness)', focusQuery: 'The silent fourth state beyond the three', description: 'Unfolds the silence following A-U-M: Turiya, the ever-present, serene, peaceful background witness silently aware behind waking, dreaming, and sleeping alike.', keyHighlight: '12 concise mantras capturing all of Advaita Vedanta.' },
  ],

  'devi-mahatmya': [
    { number: 1, label: 'Ch 1', title: 'Madhu-Kaitabha', focusQuery: 'First Charitra (Mahakali awakens Vishnu)', description: 'Sage Medhas begins teaching King Suratha and merchant Samadhi. Mahakali gently lifts cosmic sleep (Yoga Nidra) from Vishnu, helping overcome attachment and delusion symbolized by Madhu & Kaitabha.', keyHighlight: 'First Charitra: overcoming lethargy & blind attachment.' },
    { number: 2, label: 'Ch 2–4', title: 'Mahishasura Mardini', focusQuery: 'Middle Charitra (Durga defeats Mahishasura)', description: 'All Devas combine their light to manifest radiant Goddess Durga, who rides her lion to overcome shape-shifting Mahishasura, followed by the joyful Shakraadi Stuti hymn of gratitude.', keyHighlight: 'Middle Charitra: courage conquering stubborn ego.' },
    { number: 3, label: 'Ch 5–7', title: 'Chanda & Munda', focusQuery: 'Chandi defeats Dhumralochana, Chanda & Munda', description: 'Goddess Kaushiki emerges radiant as Mahasaraswati, politely turning down arrogant proposals, and Chamunda fiercely defeats Chanda and Munda (representing runaway anger and craving).', keyHighlight: 'Uttama Charitra opens with wisdom over pride.' },
    { number: 4, label: 'Ch 8', title: 'Raktabija', focusQuery: 'Kali overcomes Raktabija', description: 'Every drop of Raktabija’s blood spawns another demon — just like anxious thoughts multiplying when fed! Kali calmly drinks every drop before it hits the earth, breaking the cycle.', keyHighlight: 'Brilliant psychological metaphor for overthinking.' },
    { number: 5, label: 'Ch 9–10', title: 'Shumbha & Nishumbha', focusQuery: 'Ultimate triumph of unified Shakti', description: 'When Shumbha mocks Durga for using helpers, she absorbs all goddess forms back into Herself declaring: "I alone exist here!" — revealing all strengths belong to one undivided Shakti.', keyHighlight: 'One supreme feminine power expresses in countless forms.' },
    { number: 6, label: 'Ch 11–13', title: 'Narayani Stuti & Boons', focusQuery: 'Narayani Stuti & blessings to devotees', description: 'Closes with the beloved hymn honoring Devi in all beings as intelligence, peace, compassion, strength, and motherhood, granting Suratha kingdom and Samadhi supreme liberation.', keyHighlight: 'Famous line: Ya Devi Sarvabhuteshu.' },
  ],
};

function buildRichGenericChapters(node: ScriptureNode): BookChapter[] {
  const layer = node.layer;
  if (layer === 'upanishads') {
    return [
      {
        number: 1,
        label: 'Part 1',
        title: 'Opening Invocation & Question',
        focusQuery: `Opening question and setting of ${node.title}`,
        description: `Opens with the traditional Shanti (peace) mantra from the ${node.tradition} lineage and sets the central seeker’s question guiding ${node.title}: ${node.primaryFocus}`,
        keyHighlight: node.featuredSampleRef,
      },
      {
        number: 2,
        label: 'Part 2',
        title: 'Teacher–Student Dialogue',
        focusQuery: `Central teacher-student dialogue in ${node.title}`,
        description: `Unfolds the heart of ${node.title} featuring key voices (${node.deitiesOrFigures.slice(0, 3).join(', ')}). Difficult questions are answered with warm, fearless honesty rather than blind dogma.`,
      },
      {
        number: 3,
        label: 'Part 3',
        title: 'Brahman & Atman Teaching',
        focusQuery: `Teaching on Self and Brahman in ${node.title}`,
        description: `Directly reveals the unity of inner consciousness (Atman) and the infinite reality sustaining the universe (Brahman) across ${node.structure}.`,
      },
      {
        number: 4,
        label: 'Part 4',
        title: 'Vivid Analogies & Stories',
        focusQuery: `Key metaphors and imagery in ${node.title}`,
        description: `Uses unforgettable everyday images and parables so anyone — beginner or scholar — can grasp deep spiritual truths directly in their own experience.`,
      },
      {
        number: 5,
        label: 'Part 5',
        title: 'Inner Practice & Stillness',
        focusQuery: `Meditation and daily practice in ${node.title}`,
        description: `Translates high philosophy into steady daily living: truthfulness, self-control, gratitude, gentle speech, and calm meditative awareness.`,
      },
      {
        number: 6,
        label: 'Part 6',
        title: 'Concluding Realization & Peace',
        focusQuery: `Concluding shanti and liberation insight of ${node.title}`,
        description: `Brings the inquiry full circle with a clear vision of freedom (Moksha), dissolving fear and ending in the sacred Shanti closing chant.`,
      },
    ];
  }
  if (layer === 'puranas') {
    return [
      {
        number: 1,
        label: 'Part 1',
        title: 'Sarga — Cosmic Creation',
        focusQuery: `Sarga — creation story in ${node.title}`,
        description: `Describes how the cosmos manifests out of stillness at the dawn of each cycle in the ${node.tradition} tradition — setting up the core focus of ${node.title}: ${node.primaryFocus}`,
        keyHighlight: node.featuredSampleRef,
      },
      {
        number: 2,
        label: 'Part 2',
        title: 'Vamsha — Sages & Lineages',
        focusQuery: `Vamsha — royal and sage lineages in ${node.title}`,
        description: `Traces the noble solar and lunar lineages alongside revered rishis and figures (${node.deitiesOrFigures.slice(0, 4).join(', ')}), showing how dharma evolves across generations.`,
      },
      {
        number: 3,
        label: 'Part 3',
        title: 'Avatars & Sacred Legends',
        focusQuery: `Iconic avatar legends in ${node.title}`,
        description: `Gathers the beloved stories of divine intervention, humility conquering arrogance, and courage standing beside innocence throughout ${node.title}.`,
      },
      {
        number: 4,
        label: 'Part 4',
        title: 'Sacred Geography & Rivers',
        focusQuery: `Tirthas and sacred rivers in ${node.title}`,
        description: `Maps timeless pilgrimage towns, rivers, mountains, and temple traditions across India, encouraging respect for nature, rivers, trees, and shared heritage.`,
      },
      {
        number: 5,
        label: 'Part 5',
        title: 'Dharma, Ethics & Vratas',
        focusQuery: `Moral stories and teachings in ${node.title}`,
        description: `Offers clear household ethics, festivals, charitable observances, and practical reminders about honesty, forgiveness, kindness, and balanced living.`,
      },
      {
        number: 6,
        label: 'Part 6',
        title: 'Stotras & Devotional Hymns',
        focusQuery: `Key stotras and bhakti paths in ${node.title}`,
        description: `Collects moving prayers, sacred names, and meditation teachings designed to soothe the heart and deepen connection with the Divine.`,
      },
      {
        number: 7,
        label: 'Part 7',
        title: 'Yugas & Cosmic Renewal',
        focusQuery: `Manvantara and Yuga cycles in ${node.title}`,
        description: `Explores Satya, Treta, Dvapara, and Kali Yuga cycles — reminding readers that every hard season eventually makes room for renewal and hope.`,
      },
    ];
  }
  return [
    {
      number: 1,
      label: 'Ch 1',
      title: 'Origins & Purpose',
      focusQuery: `Origin, author, and opening context of ${node.title}`,
      description: `Introduces the origin, lineage (${node.tradition}), and core goal of ${node.title}: ${node.primaryFocus}`,
      keyHighlight: node.featuredSampleRef,
    },
    {
      number: 2,
      label: 'Ch 2',
      title: 'Structure & Key Divisions',
      focusQuery: `Chapter structure and divisions of ${node.title}`,
      description: `Breaks down the traditional architecture (${node.structure}, ${node.estimatedVerses}) so readers can navigate each section effortlessly without feeling overwhelmed.`,
    },
    {
      number: 3,
      label: 'Ch 3',
      title: 'Signature Verses & Principles',
      focusQuery: `Most famous verses and mantras from ${node.title}`,
      description: `Highlights the most celebrated passages and foundational rules attributed to ${node.deitiesOrFigures.slice(0, 3).join(', ')}, explained in plain language.`,
    },
    {
      number: 4,
      label: 'Ch 4',
      title: 'Core Philosophy & Method',
      focusQuery: `Main philosophy and principles of ${node.title}`,
      description: node.summary,
    },
    {
      number: 5,
      label: 'Ch 5',
      title: 'Dialogues & Case Examples',
      focusQuery: `Important episodes and dialogues in ${node.title}`,
      description: `Explores key real-life questions, dialogues, and practical examples inside ${node.title} showing how ancient thinkers solved human dilemmas.`,
    },
    {
      number: 6,
      label: 'Ch 6',
      title: 'Modern Life Takeaways',
      focusQuery: `How to apply ${node.title} in everyday life`,
      description: `Distills the timeless lessons of ${node.title} into simple habits you can apply today in work, health, leadership, relationships, and calm decision-making.`,
    },
  ];
}

export function getBookChapters(
  node: ScriptureNode,
  liveBreakdown?: Array<{ label: string; detail: string }>
): BookChapter[] {
  if (liveBreakdown && liveBreakdown.length >= 3) {
    return liveBreakdown.slice(0, 18).map((item, idx) => {
      const cleanLabel = item.label.length > 16 ? `Ch ${idx + 1}` : item.label;
      return {
        number: idx + 1,
        label: cleanLabel,
        title: item.label,
        focusQuery: `${item.label}: ${item.detail.slice(0, 80)}`,
        description: item.detail,
      };
    });
  }
  return BOOK_CHAPTER_MAP[node.id] || buildRichGenericChapters(node);
}
