export type TimelineEraId =
  | 'creation'
  | 'satya'
  | 'treta'
  | 'dvapara'
  | 'compilation'
  | 'bhakti'
  | 'modern';

export interface TimelineEraMeta {
  id: TimelineEraId;
  label: string;
  sanskrit: string;
  spanLabel: string;
  color: string;
  summary: string;
}

export interface TimelineEvent {
  id: string;
  era: TimelineEraId;
  order: number;
  title: string;
  sanskrit: string;
  timeTag: string;
  shortDesc: string;
  fullStory: string;
  keyLesson: string;
  deities: string[];
  scriptureId?: string;
  scriptureLabel?: string;
}

export const TIMELINE_ERAS: TimelineEraMeta[] = [
  {
    id: 'creation',
    label: 'Cosmic Creation',
    sanskrit: 'सृष्टि आरम्भ',
    spanLabel: 'Before Time',
    color: '#FFB703',
    summary: 'Origin of the universe (Brahmanda), primordial sound OM, Trimurti, Vedic rishis, and cosmic order (Rta).',
  },
  {
    id: 'satya',
    label: 'Satya Yuga',
    sanskrit: 'सत्य युग',
    spanLabel: 'Golden Age of Truth',
    color: '#22D3EE',
    summary: 'Matsya, Kurma, Varaha, Narasimha & Vamana avatars, Samudra Manthan, Dhruva, Sati-Shiva, Ganesha & Kartikeya.',
  },
  {
    id: 'treta',
    label: 'Treta Yuga',
    sanskrit: 'त्रेता युग',
    spanLabel: 'Age of Dharma',
    color: '#FB7185',
    summary: 'Parashurama, Valmiki Ramayana, Hanuman, Lanka victory, Rama Rajya, and Yoga Vasistha.',
  },
  {
    id: 'dvapara',
    label: 'Dvapara Yuga',
    sanskrit: 'द्वापर युग',
    spanLabel: 'Age of Wisdom & Conflict',
    color: '#C084FC',
    summary: 'Life of Sri Krishna, Pandavas & Kauravas, Kurukshetra War, Bhagavad Gita, and Bhishma’s final counsel.',
  },
  {
    id: 'compilation',
    label: 'Vedic Compilation & Classical Era',
    sanskrit: 'ग्रन्थ संकलन काल',
    spanLabel: 'Kali Yuga Dawn – 600 CE',
    color: '#34D399',
    summary: 'Compilation of 4 Vedas, Upanishads, 18 Puranas, Yoga Sutras, Ayurveda, Natyashastra, Arthashastra & Tirukkural.',
  },
  {
    id: 'bhakti',
    label: 'Acharyas & Bhakti Era',
    sanskrit: 'आचार्य व भक्ति काल',
    spanLabel: '8th – 18th Century',
    color: '#F59E0B',
    summary: 'Adi Shankara, Ramanuja, Madhva, Tulsidas, Kabir, Mirabai, Surdas, Chaitanya & timeless devotional hymns.',
  },
  {
    id: 'modern',
    label: 'Modern Revival to Today',
    sanskrit: 'आधुनिक युग',
    spanLabel: '19th Century – Present',
    color: '#67C7F0',
    summary: 'Vivekananda, Ramana Maharshi, Aurobindo, global spread of Yoga/Ayurveda, and digital Vedic heritage preservation.',
  },
];

export const TIMELINE_EVENTS: TimelineEvent[] = [
  // ── 1. COSMIC CREATION ──────────────────────────────────────────────
  {
    id: 'hiranyagarbha-om',
    era: 'creation',
    order: 1,
    title: 'Primordial Stillness & OM (Pranava)',
    sanskrit: 'हिरण्यगर्भ व प्रणव ॐ',
    timeTag: 'Origin',
    shortDesc: 'Before sun, sky, or time existed, the universe emerged from infinite stillness through the sacred vibration OM.',
    fullStory:
      'In the Rigveda’s Nasadiya Sukta (10.129) and Mandukya Upanishad, existence begins beyond darkness and light—neither existence nor non-existence. From the Golden Womb (Hiranyagarbha) arises the primordial vibration OM (A-U-M), radiating light, space, air, fire, water, and earth under cosmic harmony called Rta.',
    keyLesson: 'Every noise in life emerges from and returns to calm inner silence.',
    deities: ['Brahman', 'Surya'],
    scriptureId: 'rigveda',
    scriptureLabel: 'Rigveda (10.129)',
  },
  {
    id: 'trimurti-creation',
    era: 'creation',
    order: 2,
    title: 'Emergence of the Trimurti & Tridevi',
    sanskrit: 'त्रिमूर्ति व त्रिदेवी प्रादुर्भाव',
    timeTag: 'Creation Cycle',
    shortDesc: 'Brahma creates, Vishnu preserves, and Shiva transforms—powered by Saraswati, Lakshmi, and Parvati/Shakti.',
    fullStory:
      'The Puranas explain that the single Supreme Reality manifests in three cosmic functions: Brahma (creator emerging from the cosmic lotus of Vishnu’s navel), Vishnu (preserver maintaining balance and dharma), and Shiva (transformer dissolving cycles for renewal). Beside them stand Saraswati (wisdom), Lakshmi (prosperity), and Shakti/Durga (creative energy).',
    keyLesson: 'Creation, stability, and letting go are three equal parts of every healthy life.',
    deities: ['Brahma', 'Vishnu', 'Shiva'],
    scriptureId: 'vishnu-purana',
    scriptureLabel: 'Vishnu Purana',
  },
  {
    id: 'vedas-revealed',
    era: 'creation',
    order: 3,
    title: 'Shruti: Rishis Hear the Four Vedas',
    sanskrit: 'श्रुति व सप्तर्षि',
    timeTag: 'Vedic Dawn',
    shortDesc: 'Ancient sages—including women seers like Gargi, Maitreyi, and Lopamudra—received the eternal Vedic mantras in deep meditation.',
    fullStory:
      'Unlike ordinary books attributed to a single human author, the Vedas are called Shruti ("that which is heard"). In deep stillness, the Saptarishis and Rishikas (women seers like Lopamudra, Apala, Ghosha, and Vak) attuned to cosmic truths, preserving hymns of fire (Agni), dawn (Ushas), harmony, healing, and unity ("Ekam Sat Vipra Bahudha Vadanti" — Truth is One, the wise call it by many names).',
    keyLesson: 'True knowledge belongs to everyone and welcomes sincere questioning.',
    deities: ['Agni', 'Indra', 'Varuna'],
    scriptureId: 'rigveda',
    scriptureLabel: 'Rigveda',
  },
  {
    id: 'svayambhuva-manu',
    era: 'creation',
    order: 4,
    title: 'Svayambhuva Manu & Early Human Civilizations',
    sanskrit: 'स्वायंभुव मनु व शतरूपा',
    timeTag: 'First Manvantara',
    shortDesc: 'The first human ancestors establish dharma, family ethics, agriculture, and the early lineages of sages and kings.',
    fullStory:
      'From Brahma’s creation arise Svayambhuva Manu and Shatarupa, whose descendants populate the earth across fourteen Manvantaras (grand cosmic epochs). Great sages like Kardama, Kapila (founder of Sankhya philosophy), and Atri lay down early principles of knowledge, hospitality, and social harmony.',
    keyLesson: 'Society flourishes when duty, learning, and kindness grow together.',
    deities: ['Brahma'],
    scriptureId: 'bhagavata-purana',
    scriptureLabel: 'Srimad Bhagavatam (Skandha 3)',
  },

  // ── 2. SATYA YUGA ───────────────────────────────────────────────────
  {
    id: 'matsya-flood',
    era: 'satya',
    order: 5,
    title: 'Matsya Avatar & the Great Flood',
    sanskrit: 'मत्स्यावतार व महाप्रलय',
    timeTag: 'Avatar 1',
    shortDesc: 'Vishnu takes the form of a golden fish to guide King Manu and the seven sages safely through the cosmic deluge.',
    fullStory:
      'King Satyavrata (later Vaivasvata Manu) shelters a tiny golden fish that grows impossibly large—from a jar to a lake to the ocean. Recognizing Lord Vishnu, Manu builds an ark carrying seeds of all life, herbs, and the Saptarishis. During the great flood, Matsya ties the boat to His horn, saves the Vedas from Hayagriva, and guides humanity into a fresh cycle.',
    keyLesson: 'Small acts of compassion protect the future in ways we cannot imagine.',
    deities: ['Vishnu'],
    scriptureId: 'matsya-purana',
    scriptureLabel: 'Matsya Purana',
  },
  {
    id: 'samudra-manthan',
    era: 'satya',
    order: 6,
    title: 'Kurma Avatar & Samudra Manthan (Ocean Churning)',
    sanskrit: 'कूर्मावतार व समुद्र मंथन',
    timeTag: 'Avatar 2',
    shortDesc: 'Devas and Asuras churn the cosmic ocean; Shiva drinks the poison Halahala, and Lakshmi, Dhanvantari & Amrita emerge.',
    fullStory:
      'To recover lost strength and the nectar of immortality (Amrita), Devas and Asuras use Mount Mandara as a churning rod and serpent Vasuki as the rope. Vishnu becomes the giant tortoise Kurma to hold the mountain steady. First erupts deadly poison Halahala—which Shiva swallows to save creation, earning the name Neelakantha. Then emerge Kamadhenu, Uchchaihshravas, Airavata, Kaustubha gem, Goddess Lakshmi, Chandra, Dhanvantari (father of Ayurveda), and finally Amrita.',
    keyLesson: 'When churning your mind for wisdom, face negativity calmly first; blessings follow.',
    deities: ['Vishnu', 'Shiva', 'Lakshmi'],
    scriptureId: 'kurma-purana',
    scriptureLabel: 'Kurma Purana',
  },
  {
    id: 'varaha-earth',
    era: 'satya',
    order: 7,
    title: 'Varaha Avatar Rescues Mother Earth',
    sanskrit: 'वराहावतार व भूदेवी उद्धार',
    timeTag: 'Avatar 3',
    shortDesc: 'Vishnu as the mighty Boar lifts Prithvi (Earth) from the cosmic abyss after defeating Hiranyaksha.',
    fullStory:
      'When the arrogant demon Hiranyaksha plunges the Earth into the primordial ocean, Vishnu manifests as Varaha, dives deep beneath the cosmic waters, defeats Hiranyaksha, and gently raises Bhudevi (Mother Earth) back into orbit on His tusks—then teaches Her ecology, charity, and balanced living.',
    keyLesson: 'Protecting our Earth and standing against greed is a sacred duty.',
    deities: ['Vishnu'],
    scriptureId: 'varaha-purana',
    scriptureLabel: 'Varaha Purana',
  },
  {
    id: 'narasimha-prahlada',
    era: 'satya',
    order: 8,
    title: 'Narasimha Avatar & Young Prahlada',
    sanskrit: 'नृसिंहावतार व भक्त प्रह्लाद',
    timeTag: 'Avatar 4',
    shortDesc: 'Fearless child devotee Prahlada stands by truth; Lord Narasimha bursts from a pillar to uphold dharma.',
    fullStory:
      'Tyrant king Hiranyakashipu demands the whole universe worship only him, even torturing his own young son Prahlada for remaining devoted to Vishnu. Asked "Where is your Lord?", Prahlada replies calmly, "Everywhere—even inside this pillar." At twilight, on the threshold, Vishnu appears as Narasimha (half-lion, half-human), protecting the innocent while honoring every loophole of Brahma’s boon.',
    keyLesson: 'Unshakable courage and faith cannot be silenced by fear or ego.',
    deities: ['Vishnu'],
    scriptureId: 'bhagavata-purana',
    scriptureLabel: 'Srimad Bhagavatam (Skandha 7)',
  },
  {
    id: 'dhruva-devotion',
    era: 'satya',
    order: 9,
    title: 'Dhruva Becomes the Unmoving Pole Star',
    sanskrit: 'भक्त ध्रुव व ध्रुव तारा',
    timeTag: 'Satya Yuga',
    shortDesc: 'Five-year-old Prince Dhruva’s steadfast meditation earns him an eternal place as the guiding North Star.',
    fullStory:
      'Hurt by harsh words in the palace, little Dhruva asks his mother Suniti for the highest seat nobody can take away. Guided by Sage Narada with "Om Namo Bhagavate Vasudevaya", Dhruva meditates in the forest with extraordinary focus. Moved by his pure heart, Vishnu blesses him with inner peace and an immortal station in the sky—the Pole Star (Dhruva Tara).',
    keyLesson: 'Quiet determination and inner clarity turn hurt into timeless strength.',
    deities: ['Vishnu'],
    scriptureId: 'vishnu-purana',
    scriptureLabel: 'Vishnu Purana',
  },
  {
    id: 'shiva-sati-parvati',
    era: 'satya',
    order: 10,
    title: 'Daksha Yajna, Sati, Parvati & Birth of Ganesha & Kartikeya',
    sanskrit: 'सती, पार्वती, गणेश व कार्तिकेय',
    timeTag: 'Shaiva Epoch',
    shortDesc: 'Shiva and Shakti unite in Kailash; Ganesha becomes Lord of New Beginnings and Kartikeya defeats Tarakasura.',
    fullStory:
      'After Goddess Sati departs at King Daksha’s prideful sacrifice, Shiva enters deep meditation until Sati is reborn as Parvati, daughter of the Himalayas. Her sincere penance wins Shiva’s heart in a joyous cosmic wedding. Their sons fulfill vital roles: Kartikeya (Skanda) commands the Devas against Tarakasura, while Ganesha—famed for wisdom after circling his parents as his whole universe—becomes Vighnaharta, honored first before every auspicious beginning.',
    keyLesson: 'True love is patience and equality; wisdom always outshines speed.',
    deities: ['Shiva', 'Parvati', 'Ganesha', 'Kartikeya'],
    scriptureId: 'shiva-purana',
    scriptureLabel: 'Shiva Purana',
  },
  {
    id: 'devi-mahishasura',
    era: 'satya',
    order: 11,
    title: 'Goddess Durga Defeats Mahishasura',
    sanskrit: 'देवी दुर्गा व महिषासुर मर्दन',
    timeTag: 'Shakta Epoch',
    shortDesc: 'All Devas pool their luminous energy to awaken Goddess Durga, restoring cosmic balance over Mahishasura.',
    fullStory:
      'When the shape-shifting demon Mahishasura overruns the heavens, the combined radiance (Tejas) of Brahma, Vishnu, Shiva, and all Devas converges into the radiant form of Goddess Durga (Chandika). Riding her lion, she fights through ego, anger, and delusion over nine nights (celebrated today as Navaratri), establishing victory on Vijayadashami.',
    keyLesson: 'Inner strength (Shakti) awakens when all our positive qualities unite.',
    deities: ['Durga'],
    scriptureId: 'devi-mahatmya',
    scriptureLabel: 'Devi Mahatmya (Durga Saptashati)',
  },
  {
    id: 'vamana-bali',
    era: 'satya',
    order: 12,
    title: 'Vamana Avatar & King Mahabali’s Three Steps',
    sanskrit: 'वामनावतार व राजा बलि',
    timeTag: 'Avatar 5',
    shortDesc: 'A humble dwarf monk asks generous King Bali for three paces of land—and measures earth, sky, and ego.',
    fullStory:
      'Though Asura King Mahabali was remarkably generous and loved by his people (still honored in Kerala during Onam), his growing pride threatened cosmic balance. Vishnu appears as the young dwarf sage Vamana and asks only for land covered by three steps. Expanding as Trivikrama, His first step covers earth, the second covers the heavens. With nothing left, Bali humbly offers his own head—earning Vishnu’s blessing to remain lord of Sutala and return yearly to visit his people.',
    keyLesson: 'Generosity becomes greatness only when humility stands beside it.',
    deities: ['Vishnu'],
    scriptureId: 'vamana-purana',
    scriptureLabel: 'Vamana Purana',
  },

  // ── 3. TRETA YUGA ───────────────────────────────────────────────────
  {
    id: 'parashurama-era',
    era: 'treta',
    order: 13,
    title: 'Parashurama Restores Balance of Power',
    sanskrit: 'परशुराम अवतार',
    timeTag: 'Avatar 6',
    shortDesc: 'Sage-warrior Parashurama checks tyrannical kings who abused royal power, then gifts the earth to sages.',
    fullStory:
      'Born as the son of Sage Jamadagni and Renuka, Parashurama (Rama with the axe) receives unmatched martial training from Lord Shiva. When arrogant rulers exploit ordinary citizens and destroy hermitages, Parashurama confronts the misuse of power—later retiring peacefully to Mahendragiri and establishing the western coast (Konkan/Kerala).',
    keyLesson: 'Power without ethics destroys trust; strength exists to protect the weak.',
    deities: ['Vishnu', 'Shiva'],
    scriptureId: 'mahabharata',
    scriptureLabel: 'Mahabharata',
  },
  {
    id: 'ramayana-ayodhya',
    era: 'treta',
    order: 14,
    title: 'Birth of Sri Rama, Sita Swayamvara & Forest Exile',
    sanskrit: 'श्रीराम जन्म व वनवास',
    timeTag: 'Avatar 7 · Kandas 1–2',
    shortDesc: 'Prince Rama breaks Shiva’s bow to wed Sita, then accepts 14 years of exile with a calm smile to honor his father’s vow.',
    fullStory:
      'Born in Ayodhya to King Dasharatha and Kaushalya, Sri Rama studies under Sage Vasistha (receiving the deep non-dual wisdom of Yoga Vasistha) and protects Vishvamitra’s yajna. In Mithila, he effortlessly strings Shiva’s mighty bow and marries Sita. On the eve of his coronation, Queen Kaikeyi claims two old boons—demanding exile for Rama and the throne for Bharata. Rama accepts without anger, followed faithfully by Sita and Lakshmana, while Bharata places Rama’s wooden sandals on the throne and rules merely as a humble caretaker.',
    keyLesson: 'True royalty is keeping your word with serenity even when life changes overnight.',
    deities: ['Rama', 'Sita'],
    scriptureId: 'ramayana',
    scriptureLabel: 'Valmiki Ramayana',
  },
  {
    id: 'ramayana-hanuman-lanka',
    era: 'treta',
    order: 15,
    title: 'Hanuman’s Leap, Lanka Victory & Rama Rajya',
    sanskrit: 'सुन्दरकाण्ड, लंका विजय व राम राज्य',
    timeTag: 'Avatar 7 · Kandas 3–7',
    shortDesc: 'Hanuman crosses the ocean, discovers Sita in Lanka, and Rama defeats Ravana—heralding Diwali and Rama Rajya.',
    fullStory:
      'After ten-headed Ravana abducts Sita from Panchavati, Rama and Lakshmana meet Shabari’s pure devotion and form an alliance with Sugriva and Hanuman. Reminded of his forgotten strength, Hanuman leaps across the ocean to Ashoka Vatika, reassures Sita with Rama’s ring, and returns with hope. The Vanara army builds Rama Setu across the sea; Ravana’s arrogance falls despite immense scholarship, and Vibhishana is crowned on dharma. Rama’s return to Ayodhya illuminated by millions of lamps is celebrated worldwide as Diwali.',
    keyLesson: 'Even ten-headed genius falls to pride; humble teamwork moves oceans.',
    deities: ['Rama', 'Sita', 'Hanuman'],
    scriptureId: 'ramayana',
    scriptureLabel: 'Valmiki Ramayana · Sundara & Yuddha Kanda',
  },

  // ── 4. DVAPARA YUGA ─────────────────────────────────────────────────
  {
    id: 'krishna-lila',
    era: 'dvapara',
    order: 16,
    title: 'Sri Krishna’s Birth, Vrindavan Lila & Govardhan',
    sanskrit: 'श्रीकृष्ण जन्म व वृन्दावन लीला',
    timeTag: 'Avatar 8',
    shortDesc: 'Born in Mathura’s prison, Krishna brings joy to Vrindavan, lifts Mount Govardhan, and ends tyrant Kansa’s rule.',
    fullStory:
      'Born at midnight to Devaki and Vasudeva in Mathura (Janmashtami), baby Krishna is carried across the flooded Yamuna to Gokula. Growing up with Yashoda, Nanda, Radha, and the cowherds, his flute teaches effortless love and joy. He tames the toxic serpent Kaliya (symbolizing cleansing the mind and rivers), lifts Govardhan Hill to shelter villagers from egoistic Indra’s storm, and liberates Mathura from Kansa.',
    keyLesson: 'Honor nature, stay joyful in hardship, and let devotion overcome fear.',
    deities: ['Krishna', 'Radha'],
    scriptureId: 'bhagavata-purana',
    scriptureLabel: 'Srimad Bhagavatam (Skandha 10)',
  },
  {
    id: 'mahabharata-exile',
    era: 'dvapara',
    order: 17,
    title: 'Mahabharata: Dice Game, Exile & Yaksha Prashna',
    sanskrit: 'महाभारत द्यूत व वनवास',
    timeTag: 'Dvapara Yuga',
    shortDesc: 'After losing their kingdom in a rigged game of dice, the Pandavas spend 13 years learning humility, dharma, and alliances.',
    fullStory:
      'In Hastinapura and Indraprastha, growing jealousy from Duryodhana leads to the fateful dice game in Sabha Parva, where Draupadi is humiliated and protected by Krishna’s endless grace. During 12 years in the forest, Arjuna earns divine weapons, Bhima meets Hanuman, and Yudhishthira answers the Yaksha’s 100+ timeless questions on life ("What is the greatest wonder?" — "Everyday people see others die, yet act as if they will live forever.").',
    keyLesson: 'Patience in setbacks builds wiser leaders than easy victories.',
    deities: ['Krishna', 'Arjuna', 'Yudhishthira', 'Draupadi'],
    scriptureId: 'mahabharata',
    scriptureLabel: 'Mahabharata (Sabha & Vana Parva)',
  },
  {
    id: 'bhagavad-gita-war',
    era: 'dvapara',
    order: 18,
    title: 'Kurukshetra War & the Bhagavad Gita',
    sanskrit: 'कुरुक्षेत्र व श्रीमद्भगवद्गीता',
    timeTag: 'Eternal Dialogue',
    shortDesc: 'Standing between two armies, Arjuna freezes in doubt—and Sri Krishna speaks the 700-verse Bhagavad Gita.',
    fullStory:
      'When every peace mission fails, the armies gather at Kurukshetra. Overwhelmed by grief at fighting his own teachers and cousins, Arjuna drops his bow. Sri Krishna guides him gently through 18 chapters—explaining the immortal soul (Atman), selfless action without anxiety over results (Karma Yoga), steady meditation (Dhyana), universal vision (Vishvarupa), and wholehearted devotion (Bhakti). After the 18-day war, Bhishma delivers deep statecraft and ethics in Shanti Parva before the Pandavas’ final Himalayan journey.',
    keyLesson: 'Do your honest duty with a calm heart; let go of obsessive worry over outcomes.',
    deities: ['Krishna', 'Arjuna'],
    scriptureId: 'bhagavad-gita',
    scriptureLabel: 'Bhagavad Gita (18 Chapters)',
  },

  // ── 5. COMPILATION & CLASSICAL ERA ──────────────────────────────────
  {
    id: 'vyasa-compiles',
    era: 'compilation',
    order: 19,
    title: 'Sage Vyasa Organizes Vedas, Puranas & Mahabharata',
    sanskrit: 'वेदव्यास द्वारा वेदों व पुराणों का विभाजन',
    timeTag: 'Kali Yuga Dawn',
    shortDesc: 'Anticipating shorter attention spans in Kali Yuga, Krishna Dvaipayana Vyasa arranges one Veda into four and composes the 18 Mahapuranas.',
    fullStory:
      'As the new age begins after Krishna’s departure, Maharshi Vyasa divides the vast oral Vedic corpus into four clear streams—Rigveda (taught to Paila), Yajurveda (Vaishampayana), Samaveda (Jaimini), and Atharvaveda (Sumantu). To make deep Vedic wisdom accessible to every household, he weaves the Mahabharata, 18 Mahapuranas, and the Brahma Sutras, while his son Shuka narrates the Srimad Bhagavatam to King Parikshit.',
    keyLesson: 'Great teachers make profound wisdom simple enough for everyone to read.',
    deities: ['Vyasa', 'Krishna'],
    scriptureId: 'bhagavata-purana',
    scriptureLabel: 'Srimad Bhagavatam',
  },
  {
    id: 'upanishads-darshanas',
    era: 'compilation',
    order: 20,
    title: 'Principal Upanishads & Six Darshanas (Philosophy Schools)',
    sanskrit: 'उपनिषद् व षड्दर्शन',
    timeTag: 'c. 800 BCE – 300 CE',
    shortDesc: 'India develops six classic schools of inquiry: Nyaya, Vaisheshika, Sankhya, Yoga, Mimamsa & Vedanta.',
    fullStory:
      'The Upanishads—Isha, Kena, Katha, Prashna, Mundaka, Mandukya, Taittiriya, Aitareya, Chandogya, Brihadaranyaka & Shvetashvatara—shift focus from outer rituals to inner awareness. Alongside them bloom six systematic Darshanas: logic (Nyaya), atomism (Vaisheshika), mind-matter analysis (Sankhya), Patanjali’s 8-limb Yoga Sutras, ritual linguistics (Mimamsa), and Vedanta (Brahma Sutras).',
    keyLesson: 'Questioning, logic, meditation, and devotion all walk toward the same truth.',
    deities: ['Patanjali', 'Yajnavalkya', 'Gargi'],
    scriptureId: 'yoga-sutras',
    scriptureLabel: 'Yoga Sutras & Upanishads',
  },
  {
    id: 'sciences-arts-ethics',
    era: 'compilation',
    order: 21,
    title: 'Golden Age of Ayurveda, Surgery, Statecraft, Arts & Ethics',
    sanskrit: 'आयुर्वेद, अर्थशास्त्र, नाट्यशास्त्र व तिरुक्कुरळ्',
    timeTag: 'c. 400 BCE – 500 CE',
    shortDesc: 'Charaka, Sushruta, Kautilya, Bharata Muni, and Thiruvalluvar build timeless guides for health, governance, theatre, and life.',
    fullStory:
      'Indian heritage thrives far beyond temples: Charaka and Sushruta pioneer internal medicine and plastic/reconstructive surgery; Kautilya’s Arthashastra defines public welfare governance; Bharata Muni’s Natyashastra establishes music, dance, mudras, and Navarasa; Aryabhata and Varahamihira advance astronomy & zero/decimal math; and Thiruvalluvar composes the universal Tamil classic Tirukkural.',
    keyLesson: 'Spirituality thrives alongside science, art, medicine, and good governance.',
    deities: ['Dhanvantari', 'Saraswati'],
    scriptureId: 'charaka-samhita',
    scriptureLabel: 'Charaka, Sushruta & Arthashastra',
  },

  // ── 6. ACHARYAS & BHAKTI ERA ────────────────────────────────────────
  {
    id: 'trinity-of-acharyas',
    era: 'bhakti',
    order: 22,
    title: 'Adi Shankara, Ramanuja & Madhvacharya',
    sanskrit: 'आदि शंकराचार्य, रामानुजाचार्य व मध्वाचार्य',
    timeTag: '8th – 13th Century',
    shortDesc: 'Three brilliant philosophers unite India around Vedanta—Advaita (non-duality), Vishishtadvaita, and Dvaita.',
    fullStory:
      'At a young age, Adi Shankara walks across India composing luminous commentaries and Vivekachudamani, establishing four mathas (Badrinath, Dwarka, Puri, Sringeri) to unite spiritual heritage. Later, Ramanujacharya champions inclusive devotion and Vishishtadvaita (qualified non-duality), and Madhvacharya teaches clear Dvaita (devotion grounded in distinction between soul and God).',
    keyLesson: 'One sacred ocean of wisdom can be experienced from multiple loving viewpoints.',
    deities: ['Adi Shankara', 'Vishnu', 'Shiva'],
    scriptureId: 'vivekachudamani',
    scriptureLabel: 'Vivekachudamani & Brahma Sutras',
  },
  {
    id: 'bhakti-movement',
    era: 'bhakti',
    order: 23,
    title: 'The Bhakti Movement: Tulsidas, Mirabai, Kabir, Surdas & Chaitanya',
    sanskrit: 'भक्ति आन्दोलन व रामचरितमानस',
    timeTag: '12th – 17th Century',
    shortDesc: 'Poet-saints bring Vedic and Puranic love into everyday languages—Awadhi, Braj, Hindi, Tamil, Marathi, Bengali & Kannada.',
    fullStory:
      'From the Alvars and Nayanars of South India to Sant Dnyaneshwar, Tukaram, Mirabai, Kabir, Surdas, Chaitanya Mahaprabhu, Ravidas, and Goswami Tulsidas (who wrote the beloved Ramcharitmanas and Hanuman Chalisa), the Bhakti movement breaks barriers of caste, language, and status—teaching that heartfelt love and sincere remembrance reach the Divine directly.',
    keyLesson: 'God listens to the language of a sincere heart, not just scholarly grammar.',
    deities: ['Rama', 'Krishna', 'Hanuman', 'Shiva'],
    scriptureId: 'ramcharitmanas',
    scriptureLabel: 'Ramcharitmanas',
  },

  // ── 7. MODERN REVIVAL TO PRESENT DAY ────────────────────────────────
  {
    id: 'vivekananda-renaissance',
    era: 'modern',
    order: 24,
    title: 'Ramakrishna, Swami Vivekananda & Global Vedanta',
    sanskrit: 'रामकृष्ण व स्वामी विवेकानन्द',
    timeTag: '1886 – 1902',
    shortDesc: 'Swami Vivekananda shares universal Hindu harmony, tolerance, and practical Vedanta with the whole world at Chicago (1893).',
    fullStory:
      'Guided by Sri Ramakrishna’s lived realization that all sincere spiritual paths lead to the same ocean, Swami Vivekananda addresses the 1893 World’s Parliament of Religions in Chicago ("Sisters and brothers of America"), introducing Karma, Bhakti, Jnana, and Raja Yoga globally as practical tools for fearless service ("Arise, awake, and stop not till the goal is reached").',
    keyLesson: 'Serving humanity with strength and respect is the highest worship.',
    deities: ['Atman', 'Brahman'],
    scriptureId: 'bhagavad-gita',
    scriptureLabel: 'Bhagavad Gita & Raja Yoga',
  },
  {
    id: 'modern-sages-yoga',
    era: 'modern',
    order: 25,
    title: 'Ramana Maharshi, Sri Aurobindo & Global Yoga / Ayurveda',
    sanskrit: 'आधुनिक ऋषि व विश्व योग',
    timeTag: '20th Century – Today',
    shortDesc: 'Timeless Vedic inquiry inspires modern minds worldwide, culminating in International Yoga Day and Ayurveda revival.',
    fullStory:
      'In modern India, sages like Ramana Maharshi (self-inquiry "Who am I?"), Sri Aurobindo (integral yoga), Swami Sivananda, Paramahansa Yogananda, and scholars preserving manuscripts make ancient wisdom practical for modern life. Today millions across every continent practice Yoga, Pranayama, meditation, and Ayurveda every morning.',
    keyLesson: 'Ancient wisdom is not stuck in the past—it helps us live calmer, kinder lives today.',
    deities: ['Patanjali', 'Dhanvantari'],
    scriptureId: 'yoga-sutras',
    scriptureLabel: 'Yoga Sutras',
  },
  {
    id: 'digital-vedic-preservation',
    era: 'modern',
    order: 26,
    title: 'Digital Preservation: Vedic Heritage Portal & Open Archives',
    sanskrit: 'डिजिटल वैदिक विरासत संरक्षण',
    timeTag: 'Present Day',
    shortDesc: 'IGNCA’s Vedic Heritage Portal and modern apps preserve oral Vedic chants, manuscripts, and full texts for future generations.',
    fullStory:
      'UNESCO recognized the tradition of Vedic chanting as a Masterpiece of Intangible Cultural Heritage of Humanity. Through initiatives like the Government of India’s Vedic Heritage Portal (vedicheritage.gov.in), original Rigveda, Yajurveda, Samaveda, Atharvaveda, Upanishads, Brahmanas, Aranyakas, and Vedangas are digitally safeguarded—so anyone anywhere with a phone can read, listen, and learn directly.',
    keyLesson: 'Thousands of years of unbroken wisdom now live right in your pocket.',
    deities: ['Agni', 'Saraswati'],
    scriptureId: 'rigveda',
    scriptureLabel: 'Rigveda · Vedic Heritage',
  },
];
