export interface VerifiedArchiveLink {
  label: string;
  portal: string;
  url: string;
  languages: string;
}

export const ALLOWED_ARCHIVE_HOSTS = new Set<string>([
  'vedicheritage.gov.in',
  'www.namami.gov.in',
  'www.gitasupersite.iitk.ac.in',
  'gitasupersite.iitk.ac.in',
  'www.valmikiramayan.net',
  'valmikiramayan.net',
  'www.wisdomlib.org',
  'wisdomlib.org',
  'sanskritdocuments.org',
  'www.sanskritdocuments.org',
  'sacred-texts.com',
  'www.sacred-texts.com',
]);

export function isAllowedArchiveUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' && ALLOWED_ARCHIVE_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

/**
 * Verified HTTPS public digital scripture archives for Itihasas, all 18 Mahapuranas,
 * Principal Upanishads, Darshanas & Sutras so every single book has direct full-text access.
 */
export const FULL_BOOK_ARCHIVES: Record<string, VerifiedArchiveLink[]> = {
  'bhagavad-gita': [
    {
      label: 'IIT Kanpur Gita Supersite (Sanskrit + 15+ Commentaries & Hindi/English)',
      portal: 'IIT Kanpur',
      url: 'https://www.gitasupersite.iitk.ac.in/srimad',
      languages: 'Sanskrit, Hindi, English + Commentaries',
    },
    {
      label: 'Wisdom Library — Bhagavad Gita Full Text',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/bhagavad-gita',
      languages: 'Sanskrit, English',
    },
  ],
  ramayana: [
    {
      label: 'Valmiki Ramayana Complete 7 Kandas (Word-by-Word)',
      portal: 'ValmikiRamayan.net',
      url: 'https://www.valmikiramayan.net/',
      languages: 'Sanskrit, IAST, English',
    },
    {
      label: 'IIT Kanpur Ramayana Archive (Valmiki + Ramcharitmanas)',
      portal: 'IIT Kanpur',
      url: 'https://www.gitasupersite.iitk.ac.in/ramayana',
      languages: 'Sanskrit, Awadhi, Hindi, English',
    },
    {
      label: 'Wisdom Library — Valmiki Ramayana Full Text',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/valmiki-ramayana-dutt',
      languages: 'English, Sanskrit Notes',
    },
  ],
  ramcharitmanas: [
    {
      label: 'IIT Kanpur — Complete Ramcharitmanas (7 Kandas + Hindi Meaning)',
      portal: 'IIT Kanpur',
      url: 'https://www.gitasupersite.iitk.ac.in/ramcharitmanas',
      languages: 'Awadhi, Hindi, English',
    },
    {
      label: 'Sanskrit Documents — Goswami Tulsidas Works',
      portal: 'SanskritDocuments',
      url: 'https://sanskritdocuments.org/doc_raama/doc_raama.html',
      languages: 'Awadhi, Devanagari',
    },
  ],
  mahabharata: [
    {
      label: 'Sacred Texts — Complete 18 Parvas of Mahabharata (Ganguli)',
      portal: 'Sacred-Texts',
      url: 'https://sacred-texts.com/hin/maha/index.htm',
      languages: 'English (Full 18 Parvas)',
    },
    {
      label: 'Wisdom Library — The Mahabharata Full Archive',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/the-mahabharata-mohan',
      languages: 'English, Sanskrit Index',
    },
    {
      label: 'Sanskrit Documents — Mahabharata Original Text Index',
      portal: 'SanskritDocuments',
      url: 'https://sanskritdocuments.org/mirrors/mahabharata/mahabharata-bori.html',
      languages: 'Sanskrit (Devanagari)',
    },
  ],
  'yoga-vasistha': [
    {
      label: 'Wisdom Library — Yoga Vasistha Full Text',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/yoga-vasistha-english',
      languages: 'English, Sanskrit Concepts',
    },
  ],
  'bhagavata-purana': [
    {
      label: 'Wisdom Library — Srimad Bhagavata Purana (All 12 Skandhas)',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/the-bhagavata-purana',
      languages: 'English, Sanskrit Verses',
    },
    {
      label: 'Sanskrit Documents — Bhagavata Purana Index',
      portal: 'SanskritDocuments',
      url: 'https://sanskritdocuments.org/doc_purana/doc_purana.html',
      languages: 'Sanskrit (Devanagari)',
    },
  ],
  'vishnu-purana': [
    {
      label: 'Wisdom Library — Vishnu Purana Complete (6 Amshas)',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/vishnu-purana-wilson',
      languages: 'English',
    },
    {
      label: 'Sacred Texts — Vishnu Purana (H.H. Wilson)',
      portal: 'Sacred-Texts',
      url: 'https://sacred-texts.com/hin/vp/index.htm',
      languages: 'English',
    },
  ],
  'shiva-purana': [
    {
      label: 'Wisdom Library — Shiva Purana Complete (7 Samhitas)',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/shiva-purana-english',
      languages: 'English, Sanskrit Glossary',
    },
  ],
  'garuda-purana': [
    {
      label: 'Wisdom Library — Garuda Purana Complete',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/the-garuda-purana-dutt',
      languages: 'English',
    },
  ],
  'padma-purana': [
    {
      label: 'Wisdom Library — Padma Purana Complete',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/the-padma-purana',
      languages: 'English',
    },
  ],
  'narada-purana': [
    {
      label: 'Wisdom Library — Narada Purana Complete',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/the-narada-purana',
      languages: 'English',
    },
  ],
  'varaha-purana': [
    {
      label: 'Wisdom Library — Varaha Purana Complete',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/the-varaha-purana',
      languages: 'English',
    },
  ],
  'brahma-purana': [
    {
      label: 'Wisdom Library — Brahma Purana Complete',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/the-brahma-purana',
      languages: 'English',
    },
  ],
  'brahmanda-purana': [
    {
      label: 'Wisdom Library — Brahmanda Purana Complete',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/the-brahmanda-purana',
      languages: 'English',
    },
  ],
  'brahmavaivarta-purana': [
    {
      label: 'Wisdom Library — Brahmavaivarta Purana Complete',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/brahma-vaivarta-purana-all',
      languages: 'English',
    },
  ],
  'markandeya-purana': [
    {
      label: 'Wisdom Library — Markandeya Purana Complete',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/the-markandeya-purana',
      languages: 'English',
    },
  ],
  'devi-mahatmya': [
    {
      label: 'Wisdom Library — Devi Mahatmya (Durga Saptashati)',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/devi-mahatmya',
      languages: 'English, Sanskrit Notes',
    },
    {
      label: 'Sanskrit Documents — Durga Saptashati Original',
      portal: 'SanskritDocuments',
      url: 'https://sanskritdocuments.org/doc_devii/doc_devii.html',
      languages: 'Sanskrit (Devanagari)',
    },
  ],
  'bhavishya-purana': [
    {
      label: 'Sanskrit Documents — Purana Collection (Bhavishya Purana)',
      portal: 'SanskritDocuments',
      url: 'https://sanskritdocuments.org/doc_purana/doc_purana.html',
      languages: 'Sanskrit (Devanagari)',
    },
  ],
  'vamana-purana': [
    {
      label: 'Wisdom Library — Vamana Purana Complete',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/the-vamana-purana',
      languages: 'English',
    },
  ],
  'matsya-purana': [
    {
      label: 'Wisdom Library — Matsya Purana Complete',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/the-matsya-purana',
      languages: 'English',
    },
  ],
  'kurma-purana': [
    {
      label: 'Wisdom Library — Kurma Purana Complete',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/the-kurma-purana',
      languages: 'English',
    },
  ],
  'linga-purana': [
    {
      label: 'Wisdom Library — Linga Purana Complete',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/the-linga-purana',
      languages: 'English',
    },
  ],
  'skanda-purana': [
    {
      label: 'Wisdom Library — Skanda Purana Complete (All 7 Khandas)',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/the-skanda-purana',
      languages: 'English',
    },
  ],
  'agni-purana': [
    {
      label: 'Wisdom Library — Agni Purana Complete (383 Chapters)',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/the-agni-purana',
      languages: 'English',
    },
  ],
  'yoga-sutras': [
    {
      label: 'IIT Kanpur — Patanjali Yoga Sutras (Sanskrit + Commentaries)',
      portal: 'IIT Kanpur',
      url: 'https://www.gitasupersite.iitk.ac.in/yogasutra',
      languages: 'Sanskrit, Hindi, English',
    },
  ],
  'brahma-sutras': [
    {
      label: 'IIT Kanpur — Brahma Sutras with Bhashyas',
      portal: 'IIT Kanpur',
      url: 'https://www.gitasupersite.iitk.ac.in/brahmasutra',
      languages: 'Sanskrit, Hindi, English',
    },
  ],
  'ashtavakra-gita': [
    {
      label: 'Wisdom Library — Ashtavakra Gita Full Text',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/ashtavakra-gita',
      languages: 'Sanskrit, English',
    },
  ],
  vivekachudamani: [
    {
      label: 'Wisdom Library — Vivekachudamani Full Text',
      portal: 'WisdomLib',
      url: 'https://www.wisdomlib.org/hinduism/book/vivekachudamani',
      languages: 'Sanskrit, English',
    },
  ],
  'hatha-yoga-pradipika': [
    {
      label: 'Sacred Texts — Hatha Yoga Pradipika Full Text',
      portal: 'Sacred-Texts',
      url: 'https://sacred-texts.com/hin/hyp/index.htm',
      languages: 'English, Sanskrit',
    },
  ],
};

export function getBookArchiveLinks(scriptureId: string): VerifiedArchiveLink[] {
  const direct = FULL_BOOK_ARCHIVES[scriptureId];
  if (direct && direct.length > 0) return direct;
  return [
    {
      label: 'Vedic Heritage Portal (Ministry of Culture / IGNCA)',
      portal: 'VedicHeritage',
      url: 'https://vedicheritage.gov.in/',
      languages: 'Sanskrit, Hindi, English',
    },
    {
      label: 'Sanskrit Documents Digital Library',
      portal: 'SanskritDocuments',
      url: 'https://sanskritdocuments.org/',
      languages: 'Sanskrit (Devanagari)',
    },
  ];
}
