export interface DailyShloka {
  id: string;
  scriptureId: string;
  sourceTitle: string;
  reference: string;
  theme: string;
  devanagari: string;
  transliteration: string;
  wordByWord: string;
  english: string;
  hinglish: string;
  hindi: string;
}

export const DAILY_SHLOKAS: DailyShloka[] = [
  {
    id: 'gita-2-47',
    scriptureId: 'bhagavad-gita',
    sourceTitle: 'Bhagavad Gita',
    reference: 'Chapter 2 · Shloka 47',
    theme: 'Karma Yoga',
    devanagari:
      'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥',
    transliteration:
      'Karmaṇy-evādhikāras-te mā phaleṣu kadācana |\nMā karma-phala-hetur-bhūr-mā te saṅgo’stv-akarmaṇi ||',
    wordByWord: 'karmaṇi = in action; adhikāraḥ = right; phaleṣu = in fruits/results; akarmaṇi = in inaction',
    english:
      'You have the right to perform your honest duty, not to control its results. Never let rewards drive your action, and never fall into laziness.',
    hinglish:
      'Tumhara adhikar sirf apna kaam imaandari se karne par hai, uske result par nahi. Na result ke laalach mein kaam karo, aur na hi kaam se bhaago.',
    hindi:
      'तुम्हारा अधिकार केवल कर्म करने में है, फल में कभी नहीं। तुम कर्म के फल की इच्छा से कार्य न करो और न ही कर्म करने से पीछे हटो।',
  },
  {
    id: 'brihad-1-3-28',
    scriptureId: 'brihadaranyaka',
    sourceTitle: 'Brihadaranyaka Upanishad',
    reference: '1.3.28 · Pavamana Mantra',
    theme: 'Inner Light',
    devanagari:
      'असतो मा सद्गमय ।\nतमसो मा ज्योतिर्गमय ।\nमृत्योर्मा अमृतं गमय ॥',
    transliteration:
      'Asato mā sad-gamaya |\nTamaso mā jyotir-gamaya |\nMṛtyor-mā amṛtaṁ gamaya ||',
    wordByWord: 'asataḥ = from unreal; sat = truth; tamasaḥ = from darkness; jyotiḥ = light; amṛtam = immortality',
    english:
      'Lead me from the unreal to the truth. Lead me from darkness into light. Lead me from fear of death to lasting awareness.',
    hinglish:
      'Mujhe asatya se satya ki taraf le chalo. Andhere se roshni ki taraf le chalo. Aur mrityu ke darr se amrit gyan ki taraf le chalo.',
    hindi:
      'मुझे असत्य से सत्य की ओर ले चलो। अंधकार से प्रकाश की ओर ले चलो। मृत्यु से अमरत्व की ओर ले चलो।',
  },
  {
    id: 'rigveda-1-164-46',
    scriptureId: 'rigveda',
    sourceTitle: 'Rigveda',
    reference: 'Mandala 1 · Sukta 164 · Mantra 46',
    theme: 'Unity of Truth',
    devanagari: 'एकं सद्विप्रा बहुधा वदन्ति ।',
    transliteration: 'Ekaṁ sad viprā bahudhā vadanti |',
    wordByWord: 'ekam = one; sat = truth/reality; viprāḥ = wise ones; bahudhā = in many ways; vadanti = speak',
    english:
      'Truth is one, though the wise speak of it by many names and paths.',
    hinglish:
      'Sach aur Ishwar ek hi hain; gyani log unhe alag-alag naamon aur tareekon se pukarte hain.',
    hindi: 'सत्य एक ही है, ज्ञानी लोग उसे अनेक नामों से पुकारते हैं।',
  },
  {
    id: 'isha-1',
    scriptureId: 'isha',
    sourceTitle: 'Isha Upanishad',
    reference: 'Verse 1',
    theme: 'Contentment',
    devanagari:
      'ईशा वास्यमिदं सर्वं यत्किञ्च जगत्यां जगत् ।\nतेन त्यक्तेन भुञ्जीथा मा गृधः कस्यस्विद्धनम् ॥',
    transliteration:
      'Īśā vāsyam-idaṁ sarvaṁ yat-kiñca jagatyāṁ jagat |\nTena tyaktena bhuñjīthā mā gṛdhaḥ kasyasvid dhanam ||',
    wordByWord: 'īśā vāsyam = pervaded by the Divine; tyaktena = with detachment; mā gṛdhaḥ = do not covet',
    english:
      'Everything in this changing world is filled with the Divine. Enjoy life gratefully without greed, and never covet what belongs to others.',
    hinglish:
      'Is poori duniya mein har cheez mein Ishwar ka vaas hai. Sab kuch khushi aur shukr ke saath jiyo, lalach mat karo aur doosron ke dhan par nazar mat rakho.',
    hindi:
      'इस संपूर्ण जगत में जो कुछ भी है, वह ईश्वर से व्याप्त है। त्यागपूर्वक उसका उपभोग करो और किसी के धन का लोभ मत करो।',
  },
  {
    id: 'mundaka-3-1-6',
    scriptureId: 'mundaka',
    sourceTitle: 'Mundaka Upanishad',
    reference: '3.1.6',
    theme: 'Truth Prevails',
    devanagari:
      'सत्यमेव जयते नानृतं सत्येन पन्था विततो देवयानः ।',
    transliteration: 'Satyam-eva jayate nānṛtaṁ satyena panthā vitato devayānaḥ |',
    wordByWord: 'satyam-eva = truth alone; jayate = triumphs; nānṛtam = not falsehood; panthā = path',
    english:
      'Truth alone wins in the end, never falsehood. Through truth the bright path forward opens.',
    hinglish:
      'Hamesha sach ki hi jeet hoti hai, jhooth ki kabhi nahi. Sach ke raste par chalne se hi sahi manzil milti hai.',
    hindi:
      'सत्य की ही विजय होती है, असत्य की नहीं। सत्य से ही आगे का श्रेष्ठ मार्ग प्रशस्त होता है।',
  },
  {
    id: 'yoga-sutra-1-2',
    scriptureId: 'yoga-sutras',
    sourceTitle: 'Yoga Sutras of Patanjali',
    reference: 'Samadhi Pada · 1.2',
    theme: 'Calm Mind',
    devanagari: 'योगश्चित्तवृत्तिनिरोधः ॥',
    transliteration: 'Yogaś-citta-vṛtti-nirodhaḥ ||',
    wordByWord: 'yogaḥ = union/yoga; citta = mind-stuff; vṛtti = waves/fluctuations; nirodhaḥ = quieting',
    english:
      'Yoga is the gentle settling of the restless waves of the mind so you can see clearly.',
    hinglish:
      'Jab mann ki bhagdaud aur faltu soch shant ho jaati hai, wahi asli Yog hai.',
    hindi: 'मन की चंचल वृत्तियों को शांत और स्थिर करना ही योग है।',
  },
  {
    id: 'taittiriya-1-11',
    scriptureId: 'taittiriya',
    sourceTitle: 'Taittiriya Upanishad',
    reference: 'Shikshavalli · 1.11',
    theme: 'Daily Ethics',
    devanagari:
      'सत्यं वद । धर्मं चर । स्वाध्यायान्मा प्रमदः ।',
    transliteration: 'Satyaṁ vada | Dharmaṁ cara | Svādhyāyān-mā pramadaḥ |',
    wordByWord: 'satyam = truth; vada = speak; dharmam = duty/righteousness; cara = practice; svādhyāyāt = self-study',
    english:
      'Speak what is true. Walk the path of goodness and duty. Never neglect daily learning and self-reflection.',
    hinglish:
      'Hamesha sach bolo. Achhai aur dharm ke raste par chalo. Aur roz kuch naya seekhna kabhi mat chhodo.',
    hindi: 'सत्य बोलो। धर्म का पालन करो। और स्वाध्याय (निरंतर सीखने) में आलस मत करो।',
  },
  {
    id: 'katha-1-3-14',
    scriptureId: 'katha',
    sourceTitle: 'Katha Upanishad',
    reference: '1.3.14',
    theme: 'Awakening',
    devanagari: 'उत्तिष्ठत जाग्रत प्राप्य वरान्निबोधत ।',
    transliteration: 'Uttiṣṭhata jāgrata prāpya varān nibodhata |',
    wordByWord: 'uttiṣṭhata = arise; jāgrata = awake; varān = great teachers/gifts; nibodhata = understand/realize',
    english:
      'Arise, wake up, and do not stop until you truly understand your highest potential through wise guidance.',
    hinglish:
      'Utho, jaago aur sahi guru ya gyan ki madad se apni asli shakti ko samjho — rukna mat.',
    hindi: 'उठो, जागो और श्रेष्ठ गुरुजनों के पास जाकर सत्य ज्ञान को प्राप्त करो।',
  },
  {
    id: 'gita-6-5',
    scriptureId: 'bhagavad-gita',
    sourceTitle: 'Bhagavad Gita',
    reference: 'Chapter 6 · Shloka 5',
    theme: 'Self-Mastery',
    devanagari:
      'उद्धरेदात्मनात्मानं नात्मानमवसादयेत् ।\nआत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः ॥',
    transliteration:
      'Uddhared-ātmanātmānaṁ nātmānam-avasādayet |\nĀtmaiva hy-ātmano bandhur-ātmaiva ripur-ātmanaḥ ||',
    wordByWord: 'uddharet = lift up; bandhuḥ = friend; ripuḥ = enemy; ātmanaḥ = of oneself',
    english:
      'Lift yourself up by your own steady mind; never pull yourself down. Your mind alone is your best friend, and also your own enemy.',
    hinglish:
      'Apne aap ko khud hi upar uthao, kabhi haar mat mano. Tumhara mann hi tumhara sabse bada dost bhi hai aur dushman bhi.',
    hindi:
      'अपने मन से अपना उद्धार करो, अपने को निराश मत होने दो। क्योंकि स्वयं ही अपना मित्र है और स्वयं ही अपना शत्रु भी है।',
  },
  {
    id: 'rigveda-10-191-2',
    scriptureId: 'rigveda',
    sourceTitle: 'Rigveda',
    reference: 'Mandala 10 · Sukta 191 · Mantra 2',
    theme: 'Harmony',
    devanagari:
      'संगच्छध्वं संवदध्वं सं वो मनांसि जानताम् ।',
    transliteration: 'Saṁgacchadhvaṁ saṁvadadhvaṁ saṁ vo manāṁsi jānatām |',
    wordByWord: 'saṁgacchadhvam = walk together; saṁvadadhvam = speak in harmony; manāṁsi = minds/hearts',
    english:
      'Walk together in step, speak with harmony, and let your hearts and minds understand one another.',
    hinglish:
      'Sab saath milkar chalo, pyar aur samajh se baat karo, aur sabke dil ek-doosre ko achhe se samjhein.',
    hindi: 'तुम सब मिलकर चलो, मिलकर प्रेमपूर्वक संवाद करो और तुम्हारे मन एक-दूसरे को समझें।',
  },
  {
    id: 'gita-18-78',
    scriptureId: 'bhagavad-gita',
    sourceTitle: 'Bhagavad Gita',
    reference: 'Chapter 18 · Shloka 78',
    theme: 'Wisdom & Grace',
    devanagari:
      'यत्र योगेश्वरः कृष्णो यत्र पार्थो धनुर्धरः ।\nतत्र श्रीर्विजयो भूतिर्ध्रुवा नीतिर्मतिर्मम ॥',
    transliteration:
      'Yatra yogeśvaraḥ kṛṣṇo yatra pārtho dhanurdharaḥ |\nTatra śrīr-vijayo bhūtir-dhruvā nītir-matir-mama ||',
    wordByWord: 'yatra = wherever; śrīḥ = grace/prosperity; vijayaḥ = victory; bhūtiḥ = growth; nītiḥ = fairness',
    english:
      'Wherever wisdom (Krishna) and sincere effort (Arjuna) walk together, there will always be prosperity, victory, growth, and fairness.',
    hinglish:
      'Jahan sahi gyan (Krishna) aur poori mehnat (Arjuna) saath hote hain, wahan hamesha sukh, jeet, tarakki aur nyay rehta hai.',
    hindi:
      'जहाँ योगेश्वर श्रीकृष्ण (ज्ञान) और धनुर्धारी अर्जुन (परिश्रम) साथ हैं, वहीं श्री, विजय, ऐश्वर्य और अटल नीति रहती है।',
  },
  {
    id: 'devi-11-11',
    scriptureId: 'devi-mahatmya',
    sourceTitle: 'Devi Mahatmya',
    reference: 'Chapter 11 · Shloka 11',
    theme: 'Grace & Strength',
    devanagari:
      'सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके ।\nशरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते ॥',
    transliteration:
      'Sarva-maṅgala-māṅgalye śive sarvārtha-sādhike |\nŚaraṇye tryambake gauri nārāyaṇi namo’stu te ||',
    wordByWord: 'maṅgalye = auspicious; sarvārtha-sādhike = fulfiller of all goals; śaraṇye = refuge',
    english:
      'Salutations to the auspicious Mother who brings goodness, fulfills noble goals, and gives shelter to everyone.',
    hinglish:
      'Har shubh kaam ki shubhta dene wali, sabhi ichchayein poori karne wali aur sabko sahara dene wali Maa Narayani ko pranam.',
    hindi:
      'सब मंगलों में मंगलमय, कल्याणकारी, सभी उद्देश्यों को सिद्ध करने वाली और शरण देने वाली माँ नारायणी को नमस्कार है।',
  },
];

export function getTodayShlokaIndex(): number {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const diffDays = Math.floor((now.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));
  return Math.abs(diffDays) % DAILY_SHLOKAS.length;
}
