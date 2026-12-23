import type { ScriptureNode } from '../types/scripture';

export interface BookChapter {
  number: number;
  label: string;
  title: string;
  focusQuery: string;
  accentHex?: string;
}

/**
 * Instant offline chapter/kanda/mandala/parva catalogs for major scriptures.
 * When a user opens any book in Explore, Ved Yantra spawns a dedicated 3D
 * Chapter Orbit around that book so each chapter can be hovered, rotated,
 * pinched via Hand Cam, and clicked to open right inside the guide drawer.
 */
const BOOK_CHAPTER_MAP: Record<string, BookChapter[]> = {
  'bhagavad-gita': [
    { number: 1, label: 'Ch 1', title: 'Arjuna Vishada Yoga', focusQuery: 'Chapter 1: Arjuna Vishada Yoga (Arjuna’s Grief)' },
    { number: 2, label: 'Ch 2', title: 'Sankhya Yoga', focusQuery: 'Chapter 2: Sankhya Yoga (Eternal Soul & Duty)' },
    { number: 3, label: 'Ch 3', title: 'Karma Yoga', focusQuery: 'Chapter 3: Karma Yoga (Selfless Action)' },
    { number: 4, label: 'Ch 4', title: 'Jnana Karma Sanyasa', focusQuery: 'Chapter 4: Jnana Karma Sanyasa Yoga (Wisdom in Action)' },
    { number: 5, label: 'Ch 5', title: 'Karma Sanyasa Yoga', focusQuery: 'Chapter 5: Karma Sanyasa Yoga (Renunciation of Results)' },
    { number: 6, label: 'Ch 6', title: 'Dhyana Yoga', focusQuery: 'Chapter 6: Dhyana Yoga (Meditation & Mind Control)' },
    { number: 7, label: 'Ch 7', title: 'Jnana Vijnana Yoga', focusQuery: 'Chapter 7: Jnana Vijnana Yoga (Knowledge & Realization)' },
    { number: 8, label: 'Ch 8', title: 'Aksara Brahma Yoga', focusQuery: 'Chapter 8: Aksara Brahma Yoga (Imperishable Brahman)' },
    { number: 9, label: 'Ch 9', title: 'Raja Vidya Yoga', focusQuery: 'Chapter 9: Raja Vidya Yoga (Royal Secret of Devotion)' },
    { number: 10, label: 'Ch 10', title: 'Vibhuti Yoga', focusQuery: 'Chapter 10: Vibhuti Yoga (Divine Glories)' },
    { number: 11, label: 'Ch 11', title: 'Vishvarupa Darshana', focusQuery: 'Chapter 11: Vishvarupa Darshana Yoga (Cosmic Form)' },
    { number: 12, label: 'Ch 12', title: 'Bhakti Yoga', focusQuery: 'Chapter 12: Bhakti Yoga (Path of Devotion)' },
    { number: 13, label: 'Ch 13', title: 'Kshetra Kshetrajna', focusQuery: 'Chapter 13: Field & Knower of the Field' },
    { number: 14, label: 'Ch 14', title: 'Gunatraya Vibhaga', focusQuery: 'Chapter 14: Three Gunas of Nature' },
    { number: 15, label: 'Ch 15', title: 'Purushottama Yoga', focusQuery: 'Chapter 15: Supreme Divine Person' },
    { number: 16, label: 'Ch 16', title: 'Daivasura Sampad', focusQuery: 'Chapter 16: Divine & Demonic Qualities' },
    { number: 17, label: 'Ch 17', title: 'Shraddhatraya Vibhaga', focusQuery: 'Chapter 17: Three Divisions of Faith' },
    { number: 18, label: 'Ch 18', title: 'Moksha Sanyasa Yoga', focusQuery: 'Chapter 18: Liberation & Surrender' },
  ],
  ramayana: [
    { number: 1, label: 'Kanda 1', title: 'Bala Kanda', focusQuery: 'Bala Kanda (Birth & Youth of Rama)' },
    { number: 2, label: 'Kanda 2', title: 'Ayodhya Kanda', focusQuery: 'Ayodhya Kanda (Exile & Bharata’s Devotion)' },
    { number: 3, label: 'Kanda 3', title: 'Aranya Kanda', focusQuery: 'Aranya Kanda (Forest Life & Sita’s Abduction)' },
    { number: 4, label: 'Kanda 4', title: 'Kishkindha Kanda', focusQuery: 'Kishkindha Kanda (Alliance with Hanuman & Sugriva)' },
    { number: 5, label: 'Kanda 5', title: 'Sundara Kanda', focusQuery: 'Sundara Kanda (Hanuman’s Leap to Lanka)' },
    { number: 6, label: 'Kanda 6', title: 'Yuddha Kanda', focusQuery: 'Yuddha Kanda (Battle of Lanka & Victory of Dharma)' },
    { number: 7, label: 'Kanda 7', title: 'Uttara Kanda', focusQuery: 'Uttara Kanda (Rama Rajya & Legacy)' },
  ],
  ramcharitmanas: [
    { number: 1, label: 'Kanda 1', title: 'Bala Kanda', focusQuery: 'Bala Kanda in Ramcharitmanas' },
    { number: 2, label: 'Kanda 2', title: 'Ayodhya Kanda', focusQuery: 'Ayodhya Kanda in Ramcharitmanas' },
    { number: 3, label: 'Kanda 3', title: 'Aranya Kanda', focusQuery: 'Aranya Kanda in Ramcharitmanas' },
    { number: 4, label: 'Kanda 4', title: 'Kishkindha Kanda', focusQuery: 'Kishkindha Kanda in Ramcharitmanas' },
    { number: 5, label: 'Kanda 5', title: 'Sundara Kanda', focusQuery: 'Sundara Kanda in Ramcharitmanas' },
    { number: 6, label: 'Kanda 6', title: 'Lanka Kanda', focusQuery: 'Lanka Kanda in Ramcharitmanas' },
    { number: 7, label: 'Kanda 7', title: 'Uttara Kanda', focusQuery: 'Uttara Kanda in Ramcharitmanas' },
  ],
  rigveda: [
    { number: 1, label: 'M 1', title: 'Agni & Indra Hymns', focusQuery: 'Mandala 1 (Agni, Indra, Ashvins hymns)' },
    { number: 2, label: 'M 2', title: 'Gritsamada Family', focusQuery: 'Mandala 2 (Gritsamada hymns)' },
    { number: 3, label: 'M 3', title: 'Gayatri Mandala', focusQuery: 'Mandala 3 (Vishvamitra & Gayatri Mantra)' },
    { number: 4, label: 'M 4', title: 'Vamadeva Hymns', focusQuery: 'Mandala 4 (Vamadeva hymns)' },
    { number: 5, label: 'M 5', title: 'Atri Family Hymns', focusQuery: 'Mandala 5 (Atri hymns)' },
    { number: 6, label: 'M 6', title: 'Bharadvaja Hymns', focusQuery: 'Mandala 6 (Bharadvaja hymns)' },
    { number: 7, label: 'M 7', title: 'Vasishtha & Mahamrityunjaya', focusQuery: 'Mandala 7 (Vasishtha & Mahamrityunjaya Mantra)' },
    { number: 8, label: 'M 8', title: 'Kanva & Soma Songs', focusQuery: 'Mandala 8 (Kanva family hymns)' },
    { number: 9, label: 'M 9', title: 'Soma Pavamana', focusQuery: 'Mandala 9 (Soma Pavamana hymns)' },
    { number: 10, label: 'M 10', title: 'Nasadiya & Purusha Sukta', focusQuery: 'Mandala 10 (Nasadiya Sukta & Purusha Sukta)' },
  ],
  yajurveda: [
    { number: 1, label: 'Part 1', title: 'Shukla Yajurveda', focusQuery: 'Shukla Yajurveda (Vajasaneyi Samhita)' },
    { number: 2, label: 'Part 2', title: 'Krishna Yajurveda', focusQuery: 'Krishna Yajurveda (Taittiriya Samhita)' },
    { number: 3, label: 'Part 3', title: 'Shri Rudram', focusQuery: 'Shri Rudram (Namakam & Chamakam)' },
    { number: 4, label: 'Part 4', title: 'Purusha Sukta Yajna', focusQuery: 'Yajna Rituals & Cosmic Order' },
    { number: 5, label: 'Part 5', title: 'Shanti Mantras', focusQuery: 'Peace Chants (Shanti Path) in Yajurveda' },
    { number: 6, label: 'Part 6', title: 'Isha Upanishad (Ch 40)', focusQuery: 'Isha Upanishad (Chapter 40 of Shukla Yajurveda)' },
  ],
  samaveda: [
    { number: 1, label: 'Part 1', title: 'Purvarchika', focusQuery: 'Purvarchika (Core melodies)' },
    { number: 2, label: 'Part 2', title: 'Uttararchika', focusQuery: 'Uttararchika (Liturgical song cycles)' },
    { number: 3, label: 'Part 3', title: 'Agneya Parva', focusQuery: 'Agneya Parva (Chants to Agni)' },
    { number: 4, label: 'Part 4', title: 'Aindra Parva', focusQuery: 'Aindra Parva (Chants to Indra)' },
    { number: 5, label: 'Part 5', title: 'Pavamana Parva', focusQuery: 'Pavamana Parva (Soma melodies)' },
    { number: 6, label: 'Part 6', title: 'Aranyaka Gana', focusQuery: 'Aranyaka Gana (Forest melodies & origin of ragas)' },
  ],
  atharvaveda: [
    { number: 1, label: 'Book 1–5', title: 'Healing & Protection', focusQuery: 'Healing hymns & Ayurveda roots (Books 1-5)' },
    { number: 2, label: 'Book 6–7', title: 'Harmony & Peace', focusQuery: 'Peace, friendship & unity hymns (Books 6-7)' },
    { number: 3, label: 'Book 8–11', title: 'Prana & Cosmic Power', focusQuery: 'Skambha & Prana philosophical hymns' },
    { number: 4, label: 'Book 12', title: 'Prithvi Sukta (Earth)', focusQuery: 'Prithvi Sukta (Hymn to Mother Earth, Book 12)' },
    { number: 5, label: 'Book 13–15', title: 'Kala & Vratya Hymns', focusQuery: 'Kala Sukta (Hymns to Time & Cosmic Law)' },
    { number: 6, label: 'Book 19–20', title: 'Shanti & Indra Chants', focusQuery: 'Shanti prayers & final benedictions' },
  ],
  mahabharata: [
    { number: 1, label: 'P 1', title: 'Adi Parva', focusQuery: 'Adi Parva (Origins & Princes)' },
    { number: 2, label: 'P 2', title: 'Sabha Parva', focusQuery: 'Sabha Parva (Hall of Illusions & Dice Game)' },
    { number: 3, label: 'P 3', title: 'Vana Parva', focusQuery: 'Vana Parva (Forest Exile & Yaksha Prashna)' },
    { number: 4, label: 'P 4', title: 'Virata Parva', focusQuery: 'Virata Parva (Year in Disguise)' },
    { number: 5, label: 'P 5', title: 'Udyoga Parva', focusQuery: 'Udyoga Parva (Krishna’s Peace Mission)' },
    { number: 6, label: 'P 6', title: 'Bhishma Parva', focusQuery: 'Bhishma Parva (Bhagavad Gita & War Begins)' },
    { number: 7, label: 'P 7', title: 'Drona Parva', focusQuery: 'Drona Parva (Chakravyuha & Abhimanyu)' },
    { number: 8, label: 'P 8', title: 'Karna Parva', focusQuery: 'Karna Parva (Duel of Arjuna & Karna)' },
    { number: 9, label: 'P 9', title: 'Shalya Parva', focusQuery: 'Shalya Parva (Final Battle Day)' },
    { number: 10, label: 'P 10', title: 'Sauptika Parva', focusQuery: 'Sauptika Parva (Night Raid)' },
    { number: 11, label: 'P 11', title: 'Stri Parva', focusQuery: 'Stri Parva (Lament of the Mothers)' },
    { number: 12, label: 'P 12', title: 'Shanti Parva', focusQuery: 'Shanti Parva (Bhishma’s Wisdom on Dharma)' },
    { number: 13, label: 'P 13', title: 'Anushasana Parva', focusQuery: 'Anushasana Parva (Final Instructions)' },
    { number: 14, label: 'P 14', title: 'Ashvamedhika Parva', focusQuery: 'Ashvamedhika Parva (Horse Sacrifice & Renewal)' },
    { number: 15, label: 'P 15', title: 'Ashramavasika Parva', focusQuery: 'Ashramavasika Parva (Elders Retire to Forest)' },
    { number: 16, label: 'P 16', title: 'Mausala Parva', focusQuery: 'Mausala Parva (Closing of the Yadava Era)' },
    { number: 17, label: 'P 17', title: 'Mahaprasthanika Parva', focusQuery: 'Mahaprasthanika Parva (Great Himalayan Journey)' },
    { number: 18, label: 'P 18', title: 'Svargarohana Parva', focusQuery: 'Svargarohana Parva (Ascent to Heaven)' },
  ],
  'shiva-purana': [
    { number: 1, label: 'S 1', title: 'Vidyeshvara Samhita', focusQuery: 'Vidyeshvara Samhita (Lingam & Worship)' },
    { number: 2, label: 'S 2', title: 'Rudra Samhita', focusQuery: 'Rudra Samhita (Sati, Parvati & Shiva’s Marriage)' },
    { number: 3, label: 'S 3', title: 'Shatarudra Samhita', focusQuery: 'Shatarudra Samhita (Avatars & Forms of Shiva)' },
    { number: 4, label: 'S 4', title: 'Kotirudra Samhita', focusQuery: 'Kotirudra Samhita (12 Jyotirlingas)' },
    { number: 5, label: 'S 5', title: 'Uma Samhita', focusQuery: 'Uma Samhita (Karma, Dharma & Devotion)' },
    { number: 6, label: 'S 6', title: 'Kailasa Samhita', focusQuery: 'Kailasa Samhita (Pranava Om & Meditation)' },
    { number: 7, label: 'S 7', title: 'Vayaviya Samhita', focusQuery: 'Vayaviya Samhita (Pashupata Wisdom)' },
  ],
  'bhagavata-purana': [
    { number: 1, label: 'Sk 1', title: 'Creation & Parikshit', focusQuery: 'Skandha 1 (Narada, Vyasa & Parikshit)' },
    { number: 2, label: 'Sk 2', title: 'Cosmic Form', focusQuery: 'Skandha 2 (Virat Purusha & Cosmic Evolution)' },
    { number: 3, label: 'Sk 3', title: 'Varaha & Kapila', focusQuery: 'Skandha 3 (Varaha Avatar & Devahuti)' },
    { number: 4, label: 'Sk 4', title: 'Dhruva & Daksha', focusQuery: 'Skandha 4 (Child Dhruva’s Steadfast Devotion)' },
    { number: 5, label: 'Sk 5', title: 'Rishabha & Cosmos', focusQuery: 'Skandha 5 (Bharata & Sacred Geography)' },
    { number: 6, label: 'Sk 6', title: 'Ajamila & Grace', focusQuery: 'Skandha 6 (Power of Divine Name)' },
    { number: 7, label: 'Sk 7', title: 'Prahlada & Narasimha', focusQuery: 'Skandha 7 (Prahlada & Narasimha Avatar)' },
    { number: 8, label: 'Sk 8', title: 'Samudra Manthan & Vamana', focusQuery: 'Skandha 8 (Ocean Churning, Gajendra & Vamana)' },
    { number: 9, label: 'Sk 9', title: 'Solar & Lunar Dynasties', focusQuery: 'Skandha 9 (Rama, Ambarisha & Ancestors)' },
    { number: 10, label: 'Sk 10', title: 'Krishna Lila', focusQuery: 'Skandha 10 (Birth, Vrindavan & Life of Krishna)' },
    { number: 11, label: 'Sk 11', title: 'Uddhava Gita', focusQuery: 'Skandha 11 (Krishna’s Final Wisdom to Uddhava)' },
    { number: 12, label: 'Sk 12', title: 'Yugas & Eternal Truth', focusQuery: 'Skandha 12 (Four Yugas & Final Benediction)' },
  ],
  'yoga-sutras': [
    { number: 1, label: 'Pada 1', title: 'Samadhi Pada', focusQuery: 'Samadhi Pada (Stillness of Mind)' },
    { number: 2, label: 'Pada 2', title: 'Sadhana Pada', focusQuery: 'Sadhana Pada (Eight Limbs of Yoga)' },
    { number: 3, label: 'Pada 3', title: 'Vibhuti Pada', focusQuery: 'Vibhuti Pada (Dharana, Dhyana & Insight)' },
    { number: 4, label: 'Pada 4', title: 'Kaivalya Pada', focusQuery: 'Kaivalya Pada (Liberation & Pure Awareness)' },
  ],
  isha: [
    { number: 1, label: 'V 1', title: 'Divine Pervades All', focusQuery: 'Isha Upanishad Verse 1 (Tena Tyaktena Bhunjitha)' },
    { number: 2, label: 'V 2–5', title: 'Action & Stillness', focusQuery: 'Verses 2–5 (Moving yet unmoving Atman)' },
    { number: 3, label: 'V 6–7', title: 'Oneness Vision', focusQuery: 'Verses 6–7 (Seeing the Self in all beings)' },
    { number: 4, label: 'V 9–14', title: 'Vidya & Avidya', focusQuery: 'Verses 9–14 (Balancing world & wisdom)' },
    { number: 5, label: 'V 15–18', title: 'Golden Lid Prayer', focusQuery: 'Verses 15–18 (Hiranmayena Patrena prayer to Surya)' },
  ],
  katha: [
    { number: 1, label: 'Ch 1.1', title: 'Nachiketa & Yama', focusQuery: 'Nachiketa meets Lord Yama and asks three boons' },
    { number: 2, label: 'Ch 1.2', title: 'Preya vs Shreya', focusQuery: 'Choice between fleeting pleasure and lasting good' },
    { number: 3, label: 'Ch 1.3', title: 'Chariot of the Self', focusQuery: 'Ratha Kalpana (Chariot allegory of body, mind, intellect)' },
    { number: 4, label: 'Ch 2.1', title: 'Turning Inward', focusQuery: 'Awakening inner perception beyond the senses' },
    { number: 5, label: 'Ch 2.2', title: 'One Fire, Many Forms', focusQuery: 'Single Atman illuminating every being' },
    { number: 6, label: 'Ch 2.3', title: 'Inverted Banyan Tree', focusQuery: 'Ashvattha tree & razor-sharp path to immortality' },
  ],
  mandukya: [
    { number: 1, label: 'Part 1', title: 'OM is Everything', focusQuery: 'All that is past, present, future is OM' },
    { number: 2, label: 'Part 2', title: 'Vaishvanara (Waking)', focusQuery: 'Waking state consciousness (A)' },
    { number: 3, label: 'Part 3', title: 'Taijasa (Dreaming)', focusQuery: 'Dream state consciousness (U)' },
    { number: 4, label: 'Part 4', title: 'Prajna (Deep Sleep)', focusQuery: 'Deep sleep unified bliss (M)' },
    { number: 5, label: 'Part 5', title: 'Turiya (Pure Awareness)', focusQuery: 'The silent fourth state beyond the three' },
  ],
  'devi-mahatmya': [
    { number: 1, label: 'Ch 1', title: 'Madhu-Kaitabha', focusQuery: 'First Charitra (Mahakali awakens Vishnu)' },
    { number: 2, label: 'Ch 2–4', title: 'Mahishasura Mardini', focusQuery: 'Middle Charitra (Durga defeats Mahishasura)' },
    { number: 3, label: 'Ch 5–7', title: 'Chanda & Munda', focusQuery: 'Chandi defeats Dhumralochana, Chanda & Munda' },
    { number: 4, label: 'Ch 8', title: 'Raktabija', focusQuery: 'Kali overcomes Raktabija' },
    { number: 5, label: 'Ch 9–10', title: 'Shumbha & Nishumbha', focusQuery: 'Ultimate triumph of unified Shakti' },
    { number: 6, label: 'Ch 11–13', title: 'Hymn & Boons', focusQuery: 'Narayani Stuti & blessings to devotees' },
  ],
};

function buildGenericChapters(node: ScriptureNode): BookChapter[] {
  const layerHint = node.layer;
  if (layerHint === 'upanishads') {
    return [
      { number: 1, label: 'Pt 1', title: 'Opening Inquiry', focusQuery: `Opening question and setting of ${node.title}` },
      { number: 2, label: 'Pt 2', title: 'Core Dialogue', focusQuery: `Central teacher-student dialogue in ${node.title}` },
      { number: 3, label: 'Pt 3', title: 'Nature of Atman', focusQuery: `Teaching on Self and Brahman in ${node.title}` },
      { number: 4, label: 'Pt 4', title: 'Analogy & Metaphor', focusQuery: `Key metaphors and imagery in ${node.title}` },
      { number: 5, label: 'Pt 5', title: 'Practice & Stillness', focusQuery: `Meditation and daily practice in ${node.title}` },
      { number: 6, label: 'Pt 6', title: 'Final Realization', focusQuery: `Concluding shanti and liberation insight of ${node.title}` },
    ];
  }
  if (layerHint === 'puranas') {
    return [
      { number: 1, label: 'Pt 1', title: 'Cosmic Creation', focusQuery: `Sarga — creation story in ${node.title}` },
      { number: 2, label: 'Pt 2', title: 'Lineages & Sages', focusQuery: `Vamsha — royal and sage lineages in ${node.title}` },
      { number: 3, label: 'Pt 3', title: 'Major Avatars', focusQuery: `Iconic avatar legends in ${node.title}` },
      { number: 4, label: 'Pt 4', title: 'Sacred Places', focusQuery: `Tirthas and sacred rivers in ${node.title}` },
      { number: 5, label: 'Pt 5', title: 'Dharma & Stories', focusQuery: `Moral stories and teachings in ${node.title}` },
      { number: 6, label: 'Pt 6', title: 'Devotion & Prayers', focusQuery: `Key stotras and bhakti paths in ${node.title}` },
      { number: 7, label: 'Pt 7', title: 'Time Cycles & Renewal', focusQuery: `Manvantara and Yuga cycles in ${node.title}` },
    ];
  }
  return [
    { number: 1, label: 'Ch 1', title: 'Origins & Context', focusQuery: `Origin, author, and opening context of ${node.title}` },
    { number: 2, label: 'Ch 2', title: 'Structure & Parts', focusQuery: `Chapter structure and divisions of ${node.title}` },
    { number: 3, label: 'Ch 3', title: 'Key Verses', focusQuery: `Most famous verses and mantras from ${node.title}` },
    { number: 4, label: 'Ch 4', title: 'Core Teachings', focusQuery: `Main philosophy and principles of ${node.title}` },
    { number: 5, label: 'Ch 5', title: 'Key Stories', focusQuery: `Important episodes and dialogues in ${node.title}` },
    { number: 6, label: 'Ch 6', title: 'Life Lessons', focusQuery: `How to apply ${node.title} in everyday life` },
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
      };
    });
  }
  return BOOK_CHAPTER_MAP[node.id] || buildGenericChapters(node);
}
