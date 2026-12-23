import type { LanguageMode } from '../types/scripture';

export interface StoryQuizQuestion {
  question: string;
  options: string[];
  answerIndex: number;
  tip: string;
}

export interface StoryQuizSet {
  badgeTitle: string;
  badgeMoral: string;
  accentHex: string;
  questions: StoryQuizQuestion[];
}

type LangText = { en: string; hi: string; hl: string };

interface RawQuizQuestion {
  question: LangText;
  options: LangText[];
  answerIndex: number;
  tip: LangText;
}

interface RawQuizSet {
  badgeTitle: LangText;
  badgeMoral: LangText;
  accentHex: string;
  questions: RawQuizQuestion[];
}

const pick = (lt: LangText, lang: LanguageMode) =>
  lang === 'hindi' ? lt.hi : lang === 'hinglish' ? lt.hl : lt.en;

const RAW_QUIZZES: Record<string, RawQuizSet> = {
  rigveda: {
    badgeTitle: { en: 'Dawn Seeker', hi: 'उषा साधक', hl: 'Roshni Khoji' },
    badgeMoral: { en: 'Truth is one, called by many names.', hi: 'सत्य एक है, नाम अनेक।', hl: 'Sacchai ek hai, naam anek.' },
    accentHex: '#E8B04B',
    questions: [
      {
        question: {
          en: 'Who is honored in the very first hymn of the Rigveda?',
          hi: 'ऋग्वेद के सबसे पहले मंत्र में किन्हें प्रणाम किया गया है?',
          hl: 'Rigveda ke sabse pehle mantra mein kise pranam kiya gaya hai?',
        },
        options: [
          { en: 'Agni (Sacred Fire)', hi: 'अग्नि देव', hl: 'Agni Dev' },
          { en: 'Ravana', hi: 'रावण', hl: 'Ravan' },
          { en: 'Duryodhana', hi: 'दुर्योधन', hl: 'Duryodhan' },
        ],
        answerIndex: 0,
        tip: { en: 'Agni represents warmth, light, and sincere prayer.', hi: 'अग्नि ऊष्मा, प्रकाश और श्रद्धा के प्रतीक हैं।', hl: 'Agni roshni aur sacchi prarthana ke symbol hain.' },
      },
      {
        question: {
          en: 'What does the famous Gayatri Mantra ask for?',
          hi: 'प्रसिद्ध गायत्री मंत्र क्या प्रार्थना करता है?',
          hl: 'Famous Gayatri Mantra kya dua maangta hai?',
        },
        options: [
          { en: 'Gold and palaces', hi: 'सोना और महल', hl: 'Sona aur mehel' },
          { en: 'Clear, bright wisdom', hi: 'साफ और सद्बुद्धि', hl: 'Saaf aur sahi samajh' },
          { en: 'Winning battles', hi: 'युद्ध में जीत', hl: 'Yuddh mein jeet' },
        ],
        answerIndex: 1,
        tip: { en: 'It asks the golden sun light to brighten our understanding.', hi: 'यह सूर्य के प्रकाश से हमारी बुद्धि को उज्ज्वल करने की प्रार्थना है।', hl: 'Yeh dimag mein sahi roshni maangta hai.' },
      },
      {
        question: {
          en: 'What does "Ekam Sat Vipra Bahudha Vadanti" mean?',
          hi: '"एकं सद्विप्रा बहुधा वदन्ति" का क्या अर्थ है?',
          hl: '"Ekam Sat Vipra Bahudha Vadanti" ka kya matlab hai?',
        },
        options: [
          { en: 'Truth is one, spoken of in many ways', hi: 'सत्य एक है, विद्वान अनेक नाम देते हैं', hl: 'Sacchai ek hai, log alag naam lete hain' },
          { en: 'Only one book matters', hi: 'सिर्फ एक ही ग्रंथ है', hl: 'Sirf ek hi kitab hai' },
          { en: 'Never ask questions', hi: 'कभी सवाल मत पूछो', hl: 'Sawaal mat poocho' },
        ],
        answerIndex: 0,
        tip: { en: 'Respecting every sincere path builds harmony.', hi: 'हर सच्चे मार्ग का सम्मान एकता बढ़ाता है।', hl: 'Har sacche raaste ki izzat karo.' },
      },
    ],
  },
  yajurveda: {
    badgeTitle: { en: 'Peace Builder', hi: 'शांति दूत', hl: 'Shanti Mitra' },
    badgeMoral: { en: 'Mindful action makes every day sacred.', hi: 'सही भावना से किया कर्म पवित्र है।', hl: 'Imaandar kaam hi sacchi pooja hai.' },
    accentHex: '#FFB703',
    questions: [
      {
        question: {
          en: 'What are the two great traditions of Yajurveda?',
          hi: 'यजुर्वेद की दो मुख्य परंपराएं कौन सी हैं?',
          hl: 'Yajurveda ki do streams kaun si hain?',
        },
        options: [
          { en: 'Shukla and Krishna', hi: 'शुक्ल और कृष्ण', hl: 'Shukla aur Krishna' },
          { en: 'Sun and Moon', hi: 'सूर्य और चंद्र', hl: 'Sooraj aur Chaand' },
          { en: 'East and West', hi: 'पूर्व और पश्चिम', hl: 'East aur West' },
        ],
        answerIndex: 0,
        tip: { en: 'Shukla has clear verses; Krishna weaves prose with verse.', hi: 'शुक्ल सरल मंत्रों में है और कृष्ण में गद्य व्याख्या जुड़ी है।', hl: 'Shukla saaf mantra aur Krishna explanation ke saath hai.' },
      },
      {
        question: {
          en: 'Which timeless peace prayer comes from Yajurveda?',
          hi: 'यजुर्वेद से कौन सा प्रसिद्ध शांति मंत्र मिलता है?',
          hl: 'Yajurveda se kaun sa famous peace mantra milta hai?',
        },
        options: [
          { en: 'Shanti Patha', hi: 'शांति पाठ', hl: 'Shanti Path' },
          { en: 'War Cry', hi: 'युद्ध उद्घोष', hl: 'Yuddh naara' },
          { en: 'None', hi: 'कोई नहीं', hl: 'Koi nahi' },
        ],
        answerIndex: 0,
        tip: { en: 'It prays for peace across sky, water, earth, and hearts.', hi: 'यह आकाश, जल, धरती और मन की शांति मांगता है।', hl: 'Yeh poori duniya mein shanti maangta hai.' },
      },
      {
        question: {
          en: 'What does "Tanme Manah Shivsankalpamastu" pray for?',
          hi: '"तन्मे मनः शिवसंकल्पमस्तु" की प्रार्थना क्या है?',
          hl: '"Tanme Manah Shivsankalpamastu" kya kehta hai?',
        },
        options: [
          { en: 'May my mind think noble thoughts', hi: 'मेरा मन शुभ संकल्प करे', hl: 'Mera dimag acche vichaar soche' },
          { en: 'May I sleep all day', hi: 'मैं दिन भर सोऊं', hl: 'Main din bhar sooon' },
          { en: 'May I defeat everyone', hi: 'मैं सबको हराऊं', hl: 'Main sabko hara doon' },
        ],
        answerIndex: 0,
        tip: { en: 'Kind thoughts are the seeds of kind actions.', hi: 'अच्छे विचार अच्छे कर्म की जड़ हैं।', hl: 'Acchi soch acche kaam ki neev hai.' },
      },
    ],
  },
  samaveda: {
    badgeTitle: { en: 'Melody Keeper', hi: 'स्वर साधक', hl: 'Sur Mitra' },
    badgeMoral: { en: 'Gentle harmony soothes every heart.', hi: 'मधुर संगीत हर मन को शांत करता है।', hl: 'Meetha sangeet dil ko sukoon deta hai.' },
    accentHex: '#FFB703',
    questions: [
      {
        question: {
          en: 'Samaveda is the ancient root of which art?',
          hi: 'सामवेद किस कला की प्राचीन जड़ माना जाता है?',
          hl: 'Samaveda kis art ki shuruat maana jaata hai?',
        },
        options: [
          { en: 'Indian classical music', hi: 'भारतीय शास्त्रीय संगीत', hl: 'Indian classical music' },
          { en: 'Archery', hi: 'धनुर्विद्या', hl: 'Archery' },
          { en: 'Sailing', hi: 'नौकायन', hl: 'Sailing' },
        ],
        answerIndex: 0,
        tip: { en: 'The seven swaras (Sa-Re-Ga-Ma-Pa-Dha-Ni) blossomed from it.', hi: 'सा-रे-गा-मा-पा-ध-नि इसी परंपरा से विकसित हुए।', hl: 'Sa Re Ga Ma Pa yahi se nikla.' },
      },
      {
        question: {
          en: 'What did Uddalaka dissolve in water to explain the unseen Divine?',
          hi: 'छान्दोग्य उपनिषद् में पिता ने जल में क्या घोला?',
          hl: 'Chandogya Upanishad mein papa ne paani mein kya ghola?',
        },
        options: [
          { en: 'Salt', hi: 'नमक', hl: 'Namak' },
          { en: 'Sand', hi: 'रेत', hl: 'Ret' },
          { en: 'Stones', hi: 'पत्थर', hl: 'Patthar' },
        ],
        answerIndex: 0,
        tip: { en: 'Just like salt in every drop, truth fills all life.', hi: 'जैसे नमक हर बूंद में है, वैसे ही सत्य सबमें है।', hl: 'Jaise namak har boond mein, waise hi sach sabmein hai.' },
      },
      {
        question: {
          en: 'Which Veda does Krishna praise by saying "Among Vedas, I am..."?',
          hi: 'गीता में श्रीकृष्ण ने वेदों में किसे अपना रूप बताया?',
          hl: 'Gita mein Krishna ji ne kis Ved ko apna roop bataya?',
        },
        options: [
          { en: 'Samaveda', hi: 'सामवेद', hl: 'Samaveda' },
          { en: 'None', hi: 'कोई नहीं', hl: 'Koi nahi' },
          { en: 'Only stories', hi: 'सिर्फ कथाएं', hl: 'Sirf kahani' },
        ],
        answerIndex: 0,
        tip: { en: 'Heartfelt melody connects mind and peace quickly.', hi: 'मधुर गीत मन को शांति से जोड़ता है।', hl: 'Sur seedha dil se judte hain.' },
      },
    ],
  },
  atharvaveda: {
    badgeTitle: { en: 'Earth Guardian', hi: 'पृथ्वी रक्षक', hl: 'Dharti Mitra' },
    badgeMoral: { en: 'Care for Earth like your own mother.', hi: 'धरती की रक्षा माता की तरह करो।', hl: 'Dharti Maa ko hamesha bachao.' },
    accentHex: '#34D399',
    questions: [
      {
        question: {
          en: 'What does "Mata Bhumih Putroham Prithivyah" mean?',
          hi: '"माता भूमिः पुत्रोऽहं पृथिव्याः" का क्या अर्थ है?',
          hl: '"Mata Bhumih Putroham Prithivyah" ka matlab kya hai?',
        },
        options: [
          { en: 'Earth is my mother, I am her child', hi: 'धरती मेरी माता है, मैं उसका पुत्र हूं', hl: 'Dharti meri Maa hai, main uska bachha hoon' },
          { en: 'The sky is made of gold', hi: 'आकाश सोने का है', hl: 'Aasmaan sone ka hai' },
          { en: 'Trees do not need water', hi: 'पेड़ों को जल नहीं चाहिए', hl: 'Pedon ko paani nahi chahiye' },
        ],
        answerIndex: 0,
        tip: { en: 'It reminds us to keep air, soil, and rivers clean.', hi: 'यह प्रकृति की रक्षा की सीख देता है।', hl: 'Nature ki care hamara farz hai.' },
      },
      {
        question: {
          en: 'Which healing science has early seeds in Atharvaveda?',
          hi: 'अथर्ववेद से किस चिकित्सा परंपरा की नींव पड़ी?',
          hl: 'Atharvaveda se kis health science ki shuruat hui?',
        },
        options: [
          { en: 'Ayurveda', hi: 'आयुर्वेद', hl: 'Ayurveda' },
          { en: 'Magic tricks', hi: 'जादू के खेल', hl: 'Magic tricks' },
          { en: 'None', hi: 'कोई नहीं', hl: 'Koi nahi' },
        ],
        answerIndex: 0,
        tip: { en: 'Herbs, clean water, sunlight, and calm rest keep us well.', hi: 'औषधि, जल, धूप और आराम से स्वास्थ्य बना रहता है।', hl: 'Balanced lifestyle sabse badi sehat hai.' },
      },
      {
        question: {
          en: 'Which famous national motto comes from Atharvaveda’s Mundaka Upanishad?',
          hi: 'मुण्डक उपनिषद् से कौन सा आदर्श वाक्य मिला?',
          hl: 'Mundaka Upanishad se kaun sa famous motto mila?',
        },
        options: [
          { en: 'Satyameva Jayate', hi: 'सत्यमेव जयते', hl: 'Satyameva Jayate' },
          { en: 'Faster wins', hi: 'तेज ही जीतता है', hl: 'Tez hi jeet-ta hai' },
          { en: 'Gold is power', hi: 'सोना ही शक्ति है', hl: 'Paisa hi sab hai' },
        ],
        answerIndex: 0,
        tip: { en: 'Truth alone triumphs in the end.', hi: 'अंत में सदा सत्य की ही जीत होती है।', hl: 'Aakhir mein sacchai hi jeet-ti hai.' },
      },
    ],
  },
  katha: {
    badgeTitle: { en: 'Fearless Learner', hi: 'निडर जिज्ञासु', hl: 'Fearless Seeker' },
    badgeMoral: { en: 'Arise, awake, and choose lasting wisdom.', hi: 'उठो, जागो और सच्चे ज्ञान को चुनो।', hl: 'Utho, jaago aur asli gyaan chuno.' },
    accentHex: '#22D3EE',
    questions: [
      {
        question: {
          en: 'Who did brave young Nachiketa speak with?',
          hi: 'बालक नचिकेता ने किनसे संवाद किया?',
          hl: 'Nachiketa ne kis se sawaal pooche?',
        },
        options: [
          { en: 'Yama (Lord of Death & Dharma)', hi: 'यमराज', hl: 'Yamraj' },
          { en: 'Ravana', hi: 'रावण', hl: 'Ravan' },
          { en: 'Kamsa', hi: 'कंस', hl: 'Kans' },
        ],
        answerIndex: 0,
        tip: { en: 'Nachiketa waited patiently three days at Yama’s gate.', hi: 'नचिकेता ने तीन दिन शांत प्रतीक्षा की थी।', hl: 'Usne 3 din bina gusse wait kiya.' },
      },
      {
        question: {
          en: 'What did Nachiketa choose over palaces and gold?',
          hi: 'नचिकेता ने महल और सोने की जगह क्या चुना?',
          hl: 'Nachiketa ne gold ki jagah kya maanga?',
        },
        options: [
          { en: 'Knowledge of the eternal Self', hi: 'अमर आत्मा का ज्ञान', hl: 'Aatma ka asli gyaan' },
          { en: 'A faster horse', hi: 'तेज घोड़ा', hl: 'Tez ghoda' },
          { en: 'Royal clothes', hi: 'राजसी वस्त्र', hl: 'Naye kapde' },
        ],
        answerIndex: 0,
        tip: { en: 'Wisdom outlasts temporary treasures.', hi: 'सच्चा ज्ञान खजाने से बड़ा है।', hl: 'Gyaan hamesha saath rehta hai.' },
      },
      {
        question: {
          en: 'In Yama’s chariot metaphor, what are the horses?',
          hi: 'यमराज के रथ रूपक में घोड़े किसका प्रतीक हैं?',
          hl: 'Rath wale example mein ghode kya hain?',
        },
        options: [
          { en: 'Our five senses', hi: 'हमारी पांच इंद्रियां', hl: 'Hamare five senses' },
          { en: 'Clouds', hi: 'बादल', hl: 'Baadal' },
          { en: 'Mountains', hi: 'पहाड़', hl: 'Pahad' },
        ],
        answerIndex: 0,
        tip: { en: 'Calm intelligence steers the senses well.', hi: 'बुद्धि से इंद्रियां सही रास्ते चलती हैं।', hl: 'Smart mind senses ko sahi chalata hai.' },
      },
    ],
  },
  'bhagavad-gita': {
    badgeTitle: { en: 'Karma Yogi', hi: 'कर्म योगी', hl: 'Karma Hero' },
    badgeMoral: { en: 'Give 100% effort with a calm heart.', hi: 'फल की चिंता बिना ईमानदारी से कर्म करो।', hl: 'Imaandari se mehnat karo, tension chhodo.' },
    accentHex: '#E8B04B',
    questions: [
      {
        question: {
          en: 'Where did Krishna share the Bhagavad Gita with Arjuna?',
          hi: 'श्रीकृष्ण ने अर्जुन को गीता का उपदेश कहां दिया?',
          hl: 'Krishna ji ne Arjuna ko Gita kahan sunayi?',
        },
        options: [
          { en: 'Kurukshetra battlefield', hi: 'कुरुक्षेत्र', hl: 'Kurukshetra' },
          { en: 'Lanka', hi: 'लंका', hl: 'Lanka' },
          { en: 'Kailash', hi: 'कैलाश', hl: 'Kailash' },
        ],
        answerIndex: 0,
        tip: { en: 'Right between both armies on Arjuna’s golden chariot.', hi: 'दोनों सेनाओं के बीच सुनहरे रथ पर।', hl: 'Dono senao ke beech sunahre rath par.' },
      },
      {
        question: {
          en: 'What is the core teaching of "Karmanye Vadhikaraste"?',
          hi: '"कर्मण्येवाधिकारस्ते" का मुख्य संदेश क्या है?',
          hl: '"Karmanye Vadhikaraste" ka matlab kya hai?',
        },
        options: [
          { en: 'Focus on honest action, not anxious results', hi: 'फल की चिंता छोड़ कर्म पर ध्यान दो', hl: 'Kaam par focus karo, result ki tension mat lo' },
          { en: 'Stop doing any work', hi: 'काम करना छोड़ दो', hl: 'Kaam band kar do' },
          { en: 'Worry all day', hi: 'हर समय चिंता करो', hl: 'Chinta karte raho' },
        ],
        answerIndex: 0,
        tip: { en: 'Calm effort beats anxious worry every time.', hi: 'शांत प्रयास चिंता से हमेशा बेहतर है।', hl: 'Tension kam aur mehnat poori!' },
      },
      {
        question: {
          en: 'What cosmic vision cleared Arjuna’s doubts?',
          hi: 'अर्जुन का संदेह किस दिव्य दर्शन से दूर हुआ?',
          hl: 'Arjuna ka doubt kis vision se khatam hua?',
        },
        options: [
          { en: 'Vishwaroop (Universal Form)', hi: 'विश्वरूप दर्शन', hl: 'Vishwaroop Darshan' },
          { en: 'A golden crown', hi: 'सुनहरा मुकुट', hl: 'Gold crown' },
          { en: 'A dark storm', hi: 'काला तूफान', hl: 'Toofan' },
        ],
        answerIndex: 0,
        tip: { en: 'A bigger perspective shrinks everyday fears.', hi: 'बड़े दृष्टिकोण से डर छोटा हो जाता है।', hl: 'Bade nazariye se darr kam hota hai.' },
      },
    ],
  },
  ramayana: {
    badgeTitle: { en: 'Dharma Friend', hi: 'धर्म मित्र', hl: 'Saccha Mitra' },
    badgeMoral: { en: 'Truth and kindness always outshine ego.', hi: 'सत्य और दया हमेशा अहंकार से जीतते हैं।', hl: 'Sacchai hamesha ghamand ko harati hai.' },
    accentHex: '#F59E0B',
    questions: [
      {
        question: {
          en: 'Why did Prince Rama leave Ayodhya for the forest?',
          hi: 'श्रीराम अयोध्या छोड़कर वन क्यों गए?',
          hl: 'Ram ji Ayodhya chhod kar jungle kyun gaye?',
        },
        options: [
          { en: 'To honor his father’s promise', hi: 'पिता का वचन निभाने', hl: 'Papa ka wada nibhane' },
          { en: 'To hunt treasure', hi: 'खजाना खोजने', hl: 'Khazana dhoondhne' },
          { en: 'To escape studying', hi: 'पढ़ाई से बचने', hl: 'Padhai chhodne' },
        ],
        answerIndex: 0,
        tip: { en: 'Keeping our word matters more than luxury.', hi: 'वचन निभाना सुख से बड़ा होता है।', hl: 'Promise nibhana sabse bada hai.' },
      },
      {
        question: {
          en: 'Who leaped across the vast ocean to find Mata Sita?',
          hi: 'समुद्र पार करके माता सीता को किसने खोजा?',
          hl: 'Samudra paar karke Sita ji ko kisne dhoondha?',
        },
        options: [
          { en: 'Hanuman', hi: 'हनुमान जी', hl: 'Hanuman ji' },
          { en: 'Kumbhakarna', hi: 'कुंभकर्ण', hl: 'Kumbhakarna' },
          { en: 'Maricha', hi: 'मारीच', hl: 'Marich' },
        ],
        answerIndex: 0,
        tip: { en: 'Faith and friendship turn oceans into leaps.', hi: 'सच्ची भक्ति और दोस्ती हर बाधा पार करती है।', hl: 'Saccha dost har mushkil paar karta hai.' },
      },
      {
        question: {
          en: 'Which festival celebrates Rama’s return to Ayodhya?',
          hi: 'श्रीराम की अयोध्या वापसी पर कौन सा त्योहार मनाते हैं?',
          hl: 'Ram ji ke Ayodhya lautne par kya manate hain?',
        },
        options: [
          { en: 'Diwali', hi: 'दीपावली', hl: 'Diwali' },
          { en: 'None', hi: 'कोई नहीं', hl: 'Koi nahi' },
          { en: 'Winter solstice only', hi: 'केवल शीतकाल', hl: 'Sirf sardi' },
        ],
        answerIndex: 0,
        tip: { en: 'Glowing diyas welcome light over darkness.', hi: 'दीपों की रोशनी अंधकार को मिटाती है।', hl: 'Diyon ki roshni andhera door karti hai.' },
      },
    ],
  },
  mahabharata: {
    badgeTitle: { en: 'Focus Champion', hi: 'लक्ष्य साधक', hl: 'Focus Hero' },
    badgeMoral: { en: 'Where dharma stands, victory follows.', hi: 'जहां धर्म है, वहीं विजय है।', hl: 'Jahan sacchai hai, jeet wahin hai.' },
    accentHex: '#FB7185',
    questions: [
      {
        question: {
          en: 'What did Arjuna say he saw during Guru Drona’s archery test?',
          hi: 'गुरु द्रोण की परीक्षा में अर्जुन ने क्या कहा?',
          hl: 'Drona ji ke test mein Arjuna ne kya dekha?',
        },
        options: [
          { en: 'Only the bird’s eye', hi: 'केवल चिड़िया की आंख', hl: 'Sirf chidiya ki aankh' },
          { en: 'All the trees', hi: 'सारे पेड़', hl: 'Saare ped' },
          { en: 'Clouds above', hi: 'आसमान के बादल', hl: 'Baadal' },
        ],
        answerIndex: 0,
        tip: { en: 'Clear focus hits the goal.', hi: 'एकाग्र ध्यान से लक्ष्य मिलता है।', hl: 'Focus se har goal milta hai.' },
      },
      {
        question: {
          en: 'Who stood beside the Pandavas with wise counsel and friendship?',
          hi: 'पांडवों के सच्चे मित्र और मार्गदर्शक कौन थे?',
          hl: 'Pandavon ke sabse sacche dost kaun the?',
        },
        options: [
          { en: 'Sri Krishna', hi: 'श्रीकृष्ण', hl: 'Shri Krishna' },
          { en: 'Shakuni', hi: 'शकुनि', hl: 'Shakuni' },
          { en: 'Dushasana', hi: 'दुःशासन', hl: 'Dushasan' },
        ],
        answerIndex: 0,
        tip: { en: 'True friends stand firm when times turn tough.', hi: 'सच्चा मित्र संकट में साथ नहीं छोड़ता।', hl: 'Saccha dost kabhi saath nahi chhodta.' },
      },
      {
        question: {
          en: 'What does "Yato Dharmastato Jayah" mean?',
          hi: '"यतो धर्मस्ततो जयः" का अर्थ क्या है?',
          hl: '"Yato Dharmastato Jayah" ka matlab kya hai?',
        },
        options: [
          { en: 'Where there is dharma, there is victory', hi: 'जहां धर्म है, वहीं विजय है', hl: 'Jahan sacchai hai, jeet wahin hai' },
          { en: 'Anger always wins', hi: 'गुस्सा जीतता है', hl: 'Gussa jeet-ta hai' },
          { en: 'Ignore everyone', hi: 'सबको अनदेखा करो', hl: 'Sabko ignore karo' },
        ],
        answerIndex: 0,
        tip: { en: 'Fairness and compassion win in the long run.', hi: 'न्याय और दया से सच्ची जीत मिलती है।', hl: 'Insaaf hamesha jeet-ta hai.' },
      },
    ],
  },
  'shiva-purana': {
    badgeTitle: { en: 'Calm Heart', hi: 'नीलकंठ शांति', hl: 'Shaant Dil' },
    badgeMoral: { en: 'Gentle strength protects everyone.', hi: 'सच्ची शक्ति शांत और दयालु होती है।', hl: 'Asli taqat shanti aur daya mein hai.' },
    accentHex: '#C084FC',
    questions: [
      {
        question: {
          en: 'Why is Shiva called Neelkanth?',
          hi: 'शिव जी को नीलकंठ क्यों कहते हैं?',
          hl: 'Shiv ji ko Neelkanth kyun kehte hain?',
        },
        options: [
          { en: 'He held ocean poison in his throat to protect the world', hi: 'उन्होंने संसार बचाने को विष कंठ में रोका', hl: 'Unhone sabko bachane ko zeher gale mein roka' },
          { en: 'He wore a blue hat', hi: 'उन्होंने नीली टोपी पहनी', hl: 'Unka blue hat tha' },
          { en: 'He painted clouds', hi: 'उन्होंने बादल रंगे', hl: 'Unhone baadal range' },
        ],
        answerIndex: 0,
        tip: { en: 'Greatness absorbs bitterness so others stay safe.', hi: 'महान लोग दूसरों को सुरक्षित रखते हैं।', hl: 'Bada dil sabki raksha karta hai.' },
      },
      {
        question: {
          en: 'How many Jyotirlingas unite sacred India in Shiva Purana?',
          hi: 'शिव पुराण में कितने ज्योतिर्लिंग बताए गए हैं?',
          hl: 'Shiva Purana mein kitne Jyotirlinga hain?',
        },
        options: [
          { en: '12', hi: '12', hl: '12' },
          { en: '3', hi: '3', hl: '3' },
          { en: '50', hi: '50', hl: '50' },
        ],
        answerIndex: 0,
        tip: { en: 'From Somnath to Kedarnath and Rameshwaram.', hi: 'सोमनाथ, केदारनाथ से रामेश्वरम तक।', hl: 'Poore Bharat mein 12 roshni ke stambh.' },
      },
      {
        question: {
          en: 'How did Shiva slow down the mighty river Ganga?',
          hi: 'शिव जी ने गंगा जी के तेज वेग को कैसे संभाला?',
          hl: 'Shiv ji ne Ganga ji ko kaise roka?',
        },
        options: [
          { en: 'Softly in his matted hair', hi: 'अपनी जटाओं में कोमलता से', hl: 'Apni jataon mein pyaar se' },
          { en: 'By freezing her forever', hi: 'हमेशा के लिए जमाकर', hl: 'Barf bana kar' },
          { en: 'By hiding her', hi: 'छिपाकर', hl: 'Chhupa kar' },
        ],
        answerIndex: 0,
        tip: { en: 'Calm patience guides big energy safely.', hi: 'धैर्य से बड़ी ऊर्जा जीवनदायी बनती है।', hl: 'Shanti se badi taqat achhi banti hai.' },
      },
    ],
  },
  'bhagavata-purana': {
    badgeTitle: { en: 'Joyful Heart', hi: 'भक्ति रत्न', hl: 'Pyaara Bhakt' },
    badgeMoral: { en: 'Pure love shines brighter than wealth.', hi: 'सच्चा प्रेम दौलत से कहीं बड़ा है।', hl: 'Saccha pyaar paise se bada hai.' },
    accentHex: '#C084FC',
    questions: [
      {
        question: {
          en: 'Who became the shining Pole Star through steady faith?',
          hi: 'अटूट विश्वास से कौन ध्रुव तारा बन गया?',
          hl: 'Pakke vishwas se kaun Pole Star bana?',
        },
        options: [
          { en: 'Little Dhruva', hi: 'बालक ध्रुव', hl: 'Chhota Dhruva' },
          { en: 'Ravana', hi: 'रावण', hl: 'Ravan' },
          { en: 'Kamsa', hi: 'कंस', hl: 'Kans' },
        ],
        answerIndex: 0,
        tip: { en: 'Focused faith shines at any age.', hi: 'सच्चा संकल्प हर उम्र में चमकता है।', hl: 'Umar nahi, irada bada hota hai.' },
      },
      {
        question: {
          en: 'Which humble friend visited Krishna with a tiny bundle of rice?',
          hi: 'कृष्ण से मिलने कौन थोड़े से चावल की पोटली लाए?',
          hl: 'Krishna se milne kaun chawal ki potli laaya?',
        },
        options: [
          { en: 'Sudama', hi: 'सुदामा', hl: 'Sudama' },
          { en: 'Duryodhana', hi: 'दुर्योधन', hl: 'Duryodhan' },
          { en: 'Indra', hi: 'इंद्र', hl: 'Indra' },
        ],
        answerIndex: 0,
        tip: { en: 'True friendship values love over money.', hi: 'सच्ची दोस्ती धन नहीं, प्रेम देखती है।', hl: 'Sacchi dosti dil se hoti hai.' },
      },
      {
        question: {
          en: 'What mountain did young Krishna lift to shelter Vrindavan from storm?',
          hi: 'तूफान से सबको बचाने हेतु बालकृष्ण ने कौन सा पर्वत उठाया?',
          hl: 'Toofan se bachane Krishna ne kaun sa parvat uthaya?',
        },
        options: [
          { en: 'Mount Govardhan', hi: 'गोवर्धन पर्वत', hl: 'Govardhan Parvat' },
          { en: 'Mount Everest', hi: 'एवरेस्ट', hl: 'Everest' },
          { en: 'Mount Vindhya', hi: 'विंध्याचल', hl: 'Vindhya' },
        ],
        answerIndex: 0,
        tip: { en: 'Protecting everyone is the truest strength.', hi: 'सबकी रक्षा करना ही सबसे बड़ी शक्ति है।', hl: 'Sabko bachana hi asli taqat hai.' },
      },
    ],
  },
};

export function getQuizForStory(
  subjectId: string,
  title: string,
  accentHex: string,
  language: LanguageMode
): StoryQuizSet {
  const key = subjectId.toLowerCase();
  const raw = RAW_QUIZZES[key];
  if (raw) {
    return {
      badgeTitle: pick(raw.badgeTitle, language),
      badgeMoral: pick(raw.badgeMoral, language),
      accentHex: raw.accentHex,
      questions: raw.questions.map((q) => ({
        question: pick(q.question, language),
        options: q.options.map((o) => pick(o, language)),
        answerIndex: q.answerIndex,
        tip: pick(q.tip, language),
      })),
    };
  }

  // Graceful fallback quiz for any other scripture in the canon
  const hi = language === 'hindi';
  const hl = language === 'hinglish';
  const t = (en: string, hin: string, hgl: string) => (hi ? hin : hl ? hgl : en);
  return {
    badgeTitle: t(`${title.split(' ')[0]} Explorer`, `${title.split(' ')[0]} साधक`, `${title.split(' ')[0]} Khoji`),
    badgeMoral: t(
      'Stay curious, kind, and balanced every day.',
      'सदा जिज्ञासु, दयालु और शांत रहो।',
      'Hamesha seekhte raho aur dil saaf rakho.'
    ),
    accentHex,
    questions: [
      {
        question: t(
          `What is the main spirit of ${title}?`,
          `${title} का मुख्य संदेश क्या है?`,
          `${title} ka main message kya hai?`
        ),
        options: [
          t('Wisdom, kindness, and inner peace', 'ज्ञान, दया और शांति', 'Gyaan, daya aur shanti'),
          t('Anger and selfishness', 'क्रोध और स्वार्थ', 'Gussa aur laalach'),
          t('Giving up early', 'जल्दी हार मान लेना', 'Jaldi haar maanna'),
        ],
        answerIndex: 0,
        tip: t('Every sacred text guides us toward peace and clarity.', 'हर ग्रंथ हमें शांति और समझ सिखाता है।', 'Har granth shanti aur acchai sikhata hai.'),
      },
      {
        question: t(
          'How should we carry ancient stories into daily life?',
          'प्राचीन कहानियों को जीवन में कैसे अपनाएं?',
          'Purani kahaniyon ko apni life mein kaise laayein?'
        ),
        options: [
          t('By practicing honesty and helping others', 'ईमानदारी और दूसरों की मदद से', 'Imaandari aur madad karke'),
          t('By forgetting them immediately', 'उन्हें तुरंत भूलकर', 'Unhe bhool kar'),
          t('By arguing loudly', 'जोर-जोर से बहस करके', 'Bahas karke'),
        ],
        answerIndex: 0,
        tip: t('Small daily actions matter most.', 'रोज़ के छोटे अच्छे कर्म सबसे जरूरी हैं।', 'Chhoti acchi aadatein sabse badi hain.'),
      },
      {
        question: t(
          'What brings lasting peace according to Indian scriptures?',
          'भारतीय ग्रंथों के अनुसार सच्ची शांति किससे मिलती है?',
          'Granth ke hisaab se asli shanti kisse milti hai?'
        ),
        options: [
          t('A calm mind and truthful heart', 'शांत मन और सच्चा हृदय', 'Shaant dimag aur saccha dil'),
          t('Endless worry', 'लगातार चिंता', 'Sirf tension'),
          t('Jealousy', 'ईर्ष्या', 'Jalan'),
        ],
        answerIndex: 0,
        tip: t('Peace begins inside you.', 'शांति अपने भीतर से शुरू होती है।', 'Shanti apne andar se shuru hoti hai.'),
      },
    ],
  };
}
