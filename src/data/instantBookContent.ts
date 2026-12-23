import { SCRIPTURE_MAP } from './canon';
import { getBookChapters } from './bookChapters';
import type { InspectMode, ScriptureDossier, ScriptureNode, ShlokaEntry } from '../types/scripture';

/**
 * Guaranteed offline fallback shlokas for flagship scriptures so NO book ever looks empty
 * — even when the user is completely offline or API limits are hit.
 */
const SIGNATURE_SHLOKAS: Record<string, ShlokaEntry> = {
  rigveda: {
    reference: 'Rigveda 1.1.1',
    devanagari: 'अग्निमीळे पुरोहितं यज्ञस्य देवमृत्विजम् । होतारं रत्नधातमम् ॥',
    transliteration: 'Agnim īḷe purohitaṁ yajñasya devam ṛtvijam, hotāraṁ ratnadhātamam.',
    wordByWord: 'अग्निम् (Agni) · ईळे (I praise) · पुरोहितम् (the foremost guide) · यज्ञस्य (of sacred offering) · रत्नधातमम् (bestower of treasures).',
    englishMeaning: 'I honor Agni, the radiant priest placed at the front of sacred effort, the luminous guide who brings treasures of light and clarity.',
    hindiMeaning: 'मैं उस प्रकाशमय अग्नि की स्तुति करता हूँ जो प्रत्येक शुभ कर्म में आगे रहता है और ज्ञान व सुख के रत्न प्रदान करता है।',
  },
  yajurveda: {
    reference: 'Shukla Yajurveda 36.17 (Shanti Patha)',
    devanagari: 'ॐ द्यौः शान्तिरन्तरिक्षं शान्तिः पृथिवी शान्तिरापः शान्तिरोषधयः शान्तिः ।',
    transliteration: 'Oṁ dyauḥ śāntir antarikṣaṁ śāntiḥ pṛthivī śāntir āpaḥ śāntir oṣadhayaḥ śāntiḥ.',
    wordByWord: 'द्यौः (sky) · अन्तरिक्षम् (space) · पृथिवी (earth) · आपः (waters) · ओषधयः (plants) · शान्तिः (peace).',
    englishMeaning: 'May there be peace in the sky, peace in space, peace on earth, peace in the waters, and peace in all plants and living beings.',
    hindiMeaning: 'आकाश में शांति हो, अंतरिक्ष में शांति हो, पृथ्वी पर शांति हो, जल और समस्त वनस्पतियों में शांति हो।',
  },
  samaveda: {
    reference: 'Samaveda Purvarchika 1.1',
    devanagari: 'अग्न आ याहि वीतये गृणानो हव्यदातये । नि होता सत्सि बर्हिषि ॥',
    transliteration: 'Agna ā yāhi vītaye gṛṇāno havyadātaye, ni hotā satsi barhiṣi.',
    wordByWord: 'अग्ने (O Agni) · आ याहि (come near) · वीतये (to inspire) · सत्सि (be seated) · बर्हिषि (in this sacred space).',
    englishMeaning: 'Come near, O luminous Agni, sung with pure melody; take your seat at the heart of our sacred gathering.',
    hindiMeaning: 'हे प्रकाशमय अग्निदेव! मधुर गान के साथ हम आपका आह्वान करते हैं, कृपया इस पवित्र अनुष्ठान में विराजिए।',
  },
  atharvaveda: {
    reference: 'Atharvaveda 12.1.12 (Prithvi Sukta)',
    devanagari: 'माता भूमिः पुत्रो अहं पृथिव्याः ।',
    transliteration: 'Mātā bhūmiḥ putro ahaṁ pṛthivyāḥ.',
    wordByWord: 'माता (mother) · भूमिः (earth) · पुत्रः (child) · अहम् (I) · पृथिव्याः (of the Earth).',
    englishMeaning: 'The Earth is my mother, and I am her child.',
    hindiMeaning: 'यह धरती मेरी माता है और मैं इस पृथ्वी का पुत्र हूँ।',
  },
  isha: {
    reference: 'Isha Upanishad 1',
    devanagari: 'ॐ ईशा वास्यमिदं सर्वं यत्किञ्च जगत्यां जगत् । तेन त्यक्तेन भुञ्जीथा मा गृधः कस्यस्विद्धनम् ॥',
    transliteration: 'Īśāvāsyam idaṁ sarvaṁ yat kiñca jagatyāṁ jagat, tena tyaktena bhuñjīthā mā gṛdhaḥ kasya svid dhanam.',
    wordByWord: 'ईशा (by the Divine) · वास्यम् (pervaded) · इदम् सर्वम् (all this) · त्यक्तेन (with non-clinging) · भुञ्जीथाः (enjoy) · मा गृधः (do not covet).',
    englishMeaning: 'Everything in this changing universe is enveloped by the Divine. Enjoy life gratefully without clinging or coveting anyone’s share.',
    hindiMeaning: 'इस संसार में जो कुछ भी है, वह सब ईश्वर से व्याप्त है। इसलिए त्यागपूर्वक उसका आनंद लो और किसी के धन का लोभ मत करो।',
  },
  katha: {
    reference: 'Katha Upanishad 1.3.14',
    devanagari: 'उत्तिष्ठत जाग्रत प्राप्य वरान्निबोधत ।',
    transliteration: 'Uttiṣṭhata jāgrata prāpya varān nibodhata.',
    wordByWord: 'उत्तिष्ठत (arise) · जाग्रत (awake) · प्राप्य (having reached) · वरान् (wise teachers) · निबोधत (realize truth).',
    englishMeaning: 'Arise, awake, and learn clearly by approaching the wise.',
    hindiMeaning: 'उठो, जागो और श्रेष्ठ ज्ञानियों के पास जाकर परम सत्य को जानो।',
  },
  mundaka: {
    reference: 'Mundaka Upanishad 3.1.6',
    devanagari: 'सत्यमेव जयते नानृतं सत्येन पन्था विततो देवयानः ।',
    transliteration: 'Satyameva jayate nānṛtaṁ satyena panthā vitato devayānaḥ.',
    wordByWord: 'सत्यमेव (truth alone) · जयते (triumphs) · न अनृतम् (not falsehood) · पन्था (path).',
    englishMeaning: 'Truth alone triumphs, never falsehood. Through truth stretches the luminous path forward.',
    hindiMeaning: 'सत्य की ही सदैव विजय होती है, असत्य की नहीं। सत्य से ही दिव्य कल्याण का मार्ग खुलता है।',
  },
  mandukya: {
    reference: 'Mandukya Upanishad 2',
    devanagari: 'सर्वं ह्येतद् ब्रह्मायमात्मा ब्रह्म सोऽयमात्मा चतुष्पात् ।',
    transliteration: 'Sarvaṁ hyetad brahmāyam ātmā brahma so’yam ātmā catuṣpāt.',
    wordByWord: 'सर्वम् (all) · एतत् (this) · ब्रह्म (infinite reality) · अयम् आत्मा (this Self) · चतुष्पात् (four states).',
    englishMeaning: 'All this is Brahman; this innermost Self itself is Brahman, experienced through four states of awareness.',
    hindiMeaning: 'यह समस्त जगत ब्रह्म है, यह आत्मा ही ब्रह्म है और यह चार अवस्थाओं वाला है।',
  },
  'bhagavad-gita': {
    reference: 'Bhagavad Gita 2.47',
    devanagari: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन । मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥',
    transliteration: 'Karmaṇy evādhikāras te mā phaleṣu kadācana, mā karma-phala-hetur bhūr mā te saṅgo ’stv akarmaṇi.',
    wordByWord: 'कर्मणि (in action) · एव (alone) · अधिकारः (right) · ते (your) · मा फलेषु (not in fruits) · मा अकर्मणि (not in inaction).',
    englishMeaning: 'Your right is solely to perform your duty sincerely, never to obsess over the fruits — nor should you ever slip into laziness or inaction.',
    hindiMeaning: 'तुम्हारा अधिकार केवल अपने कर्म को ईमानदारी से करने पर है, उसके फल की चिंता पर नहीं; और न ही कर्म छोड़ने में तुम्हारी आसक्ति हो।',
  },
  'yoga-sutras': {
    reference: 'Yoga Sutras 1.2',
    devanagari: 'योगश्चित्तवृत्तिनिरोधः ॥',
    transliteration: 'Yogaś citta-vṛtti-nirodhaḥ.',
    wordByWord: 'योगः (yoga) · चित्त (mind-field) · वृत्ति (waves/thoughts) · निरोधः (calming/quieting).',
    englishMeaning: 'Yoga is the calm settling of the restless waves of the mind.',
    hindiMeaning: 'चित्त (मन) की चंचल वृत्तियों को शांत और स्थिर करना ही योग है।',
  },
  'devi-mahatmya': {
    reference: 'Devi Mahatmya 11.8',
    devanagari: 'या देवी सर्वभूतेषु शक्तिरूपेण संस्थिता । नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः ॥',
    transliteration: 'Yā devī sarva-bhūteṣu śakti-rūpeṇa saṁsthitā, namas tasyai namas tasyai namas tasyai namo namaḥ.',
    wordByWord: 'या देवी (that Goddess) · सर्वभूतेषु (in all beings) · शक्तिरूपेण (as strength) · नमः तस्यै (bow to Her).',
    englishMeaning: 'To the Divine Feminine abiding in all beings as courage, intelligence, and strength — again and again we bow in reverence.',
    hindiMeaning: 'जो देवी समस्त प्राणियों में शक्ति रूप में विराजमान हैं, उन्हें बारंबार नमस्कार है।',
  },
  'shiva-purana': {
    reference: 'Shiva Panchakshara Mantra',
    devanagari: 'ॐ नमः शिवाय ॥',
    transliteration: 'Oṁ Namaḥ Śivāya.',
    wordByWord: 'ॐ (cosmic sound) · नमः (I bow) · शिवाय (to auspicious stillness / Shiva).',
    englishMeaning: 'I bow to Shiva, the auspicious, peaceful awareness abiding within and everywhere.',
    hindiMeaning: 'मैं उस परम कल्याणकारी और शांत शिव तत्व को नमस्कार करता हूँ।',
  },
  ramayana: {
    reference: 'Valmiki Ramayana · Core Teaching',
    devanagari: 'रामो विग्रहवान् धर्मः साधुः सत्यपराक्रमः ।',
    transliteration: 'Rāmo vigrahavān dharmaḥ sādhuḥ satya-parākramaḥ.',
    wordByWord: 'रामः (Rama) · विग्रहवान् (embodied) · धर्मः (righteousness) · सत्यपराक्रमः (true courage).',
    englishMeaning: 'Sri Rama is dharma embodied in living character — gentle, steady, and grounded in truth.',
    hindiMeaning: 'श्रीराम साक्षात् धर्म के मूर्त रूप हैं — सौम्य, सत्यनिष्ठ और पराक्रमी।',
  },
  mahabharata: {
    reference: 'Mahabharata · Final Motto',
    devanagari: 'यतो धर्मस्ततो जयः ॥',
    transliteration: 'Yato dharmas tato jayaḥ.',
    wordByWord: 'यतः (where) · धर्मः (righteousness) · ततः (there) · जयः (ultimate victory).',
    englishMeaning: 'Wherever dharma (truth, justice, and compassion) stands, there true victory follows.',
    hindiMeaning: 'जहाँ धर्म (सत्य और न्याय) है, वहीं अंततः विजय होती है।',
  },
};

export function buildInstantOfflineDossier(
  node: ScriptureNode,
  mode: InspectMode
): ScriptureDossier {
  const chapters = getBookChapters(node);
  const shloka = SIGNATURE_SHLOKAS[node.id];
  const connected = node.linkedIds
    .map((id) => SCRIPTURE_MAP[id])
    .filter((n): n is ScriptureNode => Boolean(n))
    .slice(0, 4)
    .map((n) => ({
      id: n.id,
      title: n.title,
      reason: n.primaryFocus,
    }));

  return {
    scriptureId: node.id,
    title: node.title,
    sanskritTitle: node.sanskrit,
    eraOrLineage: `${node.categoryLabel} · ${node.tradition} · ${node.structure}`,
    mode,
    summary: node.summary,
    structuralBreakdown: chapters.map((ch) => ({
      label: `${ch.label}: ${ch.title}`,
      detail: ch.description,
    })),
    coreTeachings: [
      {
        title: 'Main Focus',
        explanation: node.primaryFocus,
      },
      {
        title: 'Famous Reference',
        explanation: `${node.featuredSampleRef} — one of the most cherished passages inside ${node.title}.`,
      },
      {
        title: 'Key Scope & Size',
        explanation: `Organized across ${node.structure} (${node.estimatedVerses}) in the ${node.tradition} tradition.`,
      },
    ],
    shlokas: shloka ? [shloka] : [],
    keyFiguresAndDeities: node.deitiesOrFigures.map((name) => ({
      name,
      role: `Central deity, sage, or key figure appearing in ${node.title}.`,
    })),
    relatedConcepts: [
      'Dharma (right living)',
      'Jnana (clear wisdom)',
      'Bhakti (sincere devotion)',
      'Shanti (inner peace)',
    ],
    crossReferences: connected,
    practicalInsight: `Start with ${chapters[0]?.label || 'Chapter 1'} (${chapters[0]?.title || node.title}): ${chapters[0]?.description || node.primaryFocus}`,
  };
}
