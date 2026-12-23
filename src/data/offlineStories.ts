import { SCRIPTURE_MAP } from './canon';
import { DEITY_CATALOG } from './deities';
import { EXTRA_HANDCRAFTED_STORIES } from './extraOfflineStories';
import type {
  LanguageMode,
  StoryAction,
  StoryCharacterArchetype,
  StoryScene,
  StorySetting,
  StoryStoryboard,
} from '../types/scripture';

function pickCharForDeity(idOrName: string): StoryCharacterArchetype {
  const s = idOrName.toLowerCase();
  if (s.includes('krishna') || s.includes('govinda') || s.includes('gita')) return 'krishna';
  if (s.includes('arjuna')) return 'arjuna';
  if (s.includes('ram')) return 'rama';
  if (s.includes('sita') || s.includes('radha') || s.includes('lakshmi') || s.includes('parvati')) return 'sita';
  if (s.includes('hanuman') || s.includes('maruti') || s.includes('anjaneya')) return 'hanuman';
  if (s.includes('shiv') || s.includes('rudra') || s.includes('mahadev') || s.includes('shankar') || s.includes('bhairav')) return 'shiva';
  if (s.includes('vishnu') || s.includes('narayan') || s.includes('hari') || s.includes('varaha') || s.includes('matsya') || s.includes('kurma') || s.includes('vamana')) return 'vishnu';
  if (s.includes('ganesh') || s.includes('ganpati') || s.includes('vinayak')) return 'ganesha';
  if (s.includes('durga') || s.includes('kali') || s.includes('devi') || s.includes('saraswati') || s.includes('shakti') || s.includes('usha')) return 'devi';
  if (s.includes('brahma') || s.includes('dhatr') || s.includes('prajapati')) return 'brahma';
  if (s.includes('surya') || s.includes('aditya') || s.includes('savitr') || s.includes('vivasvan') || s.includes('mitra') || s.includes('pushan')) return 'surya';
  if (s.includes('indra') || s.includes('vayu') || s.includes('varuna') || s.includes('marut') || s.includes('dyaus')) return 'indra';
  if (s.includes('agni') || s.includes('anala') || s.includes('pavaka')) return 'agni';
  if (s.includes('mahishasura') || s.includes('ravana') || s.includes('asura') || s.includes('rakshasa')) return 'demon';
  if (s.includes('rishi') || s.includes('vyasa') || s.includes('valmiki') || s.includes('patanjali') || s.includes('upanishad') || s.includes('veda') || s.includes('sutra')) return 'rishi';
  return 'devotee';
}

function pickSetting(id: string, group?: string): StorySetting {
  const s = id.toLowerCase();
  if (s.includes('gita') || s.includes('mahabharata')) return 'kurukshetra';
  if (s.includes('ram')) return 'ayodhya';
  if (s.includes('shiv') || s.includes('rudra') || s.includes('parvati')) return 'kailash';
  if (s.includes('vishnu') || s.includes('bhagavata') || s.includes('lakshmi')) return 'vaikuntha';
  if (s.includes('hanuman') || s.includes('aranyaka')) return 'forest';
  if (s.includes('varuna') || s.includes('matsya') || s.includes('samudra')) return 'ocean';
  if (s.includes('surya') || s.includes('indra') || s.includes('aditya') || group === 'vedic') return 'sky';
  if (s.includes('ganesh') || s.includes('durga') || s.includes('devi')) return 'temple';
  return 'hermitage';
}

const HANDCRAFTED: Record<string, (lang: LanguageMode) => StoryStoryboard> = {
  ...EXTRA_HANDCRAFTED_STORIES,
  rigveda: (lang) => {
    const hi = lang === 'hindi';
    const hl = lang === 'hinglish';
    const t = (en: string, hin: string, hgl: string) => (hi ? hin : hl ? hgl : en);
    return {
      subjectKind: 'scripture',
      subjectId: 'rigveda',
      title: 'Rigveda',
      sanskritTitle: 'ऋग्वेदः',
      tagline: t('The oldest songs of nature, light, and truth', 'प्रकृति, प्रकाश और सत्य के सबसे प्राचीन मंत्र', 'Prakriti, roshni aur sacchai ka sabse purana Ved'),
      accentHex: '#E8B04B',
      openingQuote: 'आ नो भद्राः क्रतवो यन्तु विश्वतः।',
      closingMoral: t(
        'One truth shines through every name — welcome noble thoughts from everywhere.',
        'सत्य एक है, विद्वान उसे अनेक नामों से जानते हैं।',
        'Sacchai ek hi hai, log use alag-alag naamo se bulate hain.'
      ),
      isOfflineBuiltIn: true,
      scenes: [
        {
          sceneNumber: 1,
          chapterLabel: t('Scene 1 · Dawn', 'दृश्य 1 · उषा काल', 'Scene 1 · Subah Ki Roshni'),
          title: t('First Light Over the Rivers', 'नदियों पर पहली किरण', 'Nadiyon Par Pehli Kiran'),
          narration: t(
            'Thousands of years ago beside flowing rivers, ancient rishis watched the golden dawn rise and thanked the living world with songs of wonder.',
            'हजारों साल पहले बहती नदियों के किनारे ऋषियों ने उषा की सुनहरी किरणें देखीं और प्रकृति को धन्यवाद देते हुए मंत्र रचे।',
            'Hazaaron saal pehle nadi ke kinare rishiyon ne ugte sooraj ko dekh kar pyaar aur shukriya ke mantra gaaye.'
          ),
          subtitle: t('Rishis greet the rising sun with sacred songs.', 'ऋषि उगते सूरज का स्वागत मंत्रों से करते हैं।', 'Rishi ugte sooraj ko mantron se pranam karte hain.'),
          mood: 'cosmic',
          visualMotif: 'sun',
          setting: 'hermitage',
          action: 'creation',
          leftChar: 'rishi',
          leftLabel: 'Rishi',
          rightChar: 'surya',
          rightLabel: 'Surya',
          speechLine: t('Welcome, noble dawn!', 'स्वागत है, हे उषा!', 'Swagat hai, nayi subah!'),
          palette: { primary: '#fde047', secondary: '#7dd3fc', bg: '#182b47' },
          keyTakeaway: t('Gratitude is the oldest prayer in human history.', 'कृतज्ञता सबसे पहली प्रार्थना है।', 'Shukriya bolna sabse pehli prarthana hai.'),
          durationSec: 9,
          shlokaSnippet: 'अग्निमीळे पुरोहितं यज्ञस्य देवमृत्विजम्।',
        },
        {
          sceneNumber: 2,
          chapterLabel: t('Scene 2 · Agni', 'दृश्य 2 · अग्नि देव', 'Scene 2 · Sacred Fire'),
          title: t('The Warm Spark of Agni', 'अग्नि की पावन लौ', 'Agni Dev — Roshni Aur Energy'),
          narration: t(
            'The very first hymn of the Rigveda calls on Agni — the friendly fire in every home that cooks food, gives warmth, and carries prayers skyward.',
            'ऋग्वेद का सबसे पहला मंत्र अग्नि देव को समर्पित है — जो हर घर में ऊष्मा, प्रकाश और श्रद्धा की लौ जलाते हैं।',
            'Rigveda ka sabse pehla mantra Agni Dev ke naam hai — jo ghar mein roshni, garmi aur energy laate hain.'
          ),
          subtitle: t('Agni carries human prayers toward the sky.', 'अग्नि हमारी प्रार्थना को आकाश तक ले जाते हैं।', 'Agni hamari prarthana upar tak pahunchate hain.'),
          mood: 'devotion',
          visualMotif: 'flame',
          setting: 'temple',
          action: 'blessing',
          leftChar: 'agni',
          leftLabel: 'Agni',
          rightChar: 'rishi',
          rightLabel: 'Rishi',
          speechLine: t('Keep the inner spark bright!', 'भीतर की लौ जलाए रखो!', 'Apne andar ki roshni jalaye rakho!'),
          palette: { primary: '#fb923c', secondary: '#fde047', bg: '#2c1718' },
          keyTakeaway: t('Warmth and sincerity light up any gathering.', 'सच्ची श्रद्धा और स्नेह हर जगह उजाला करते हैं।', 'Saccha dil har jagah roshni failata hai.'),
          durationSec: 9,
        },
        {
          sceneNumber: 3,
          chapterLabel: t('Scene 3 · Sky & Rain', 'दृश्य 3 · इंद्र और वर्षा', 'Scene 3 · Barish Aur Himmat'),
          title: t('Freeing the Rivers for Earth', 'नदियों और वर्षा का उपहार', 'Nadiyon Aur Baarish Ka Gift'),
          narration: t(
            'In lively Vedic stories, Indra breaks open dark drought clouds with his lightning vajra so fresh rivers flow happily across the green fields.',
            'वैदिक कथाओं में इंद्र देव अपने वज्र से सूखे के बादलों को खोलकर धरती पर ताजी नदियां और वर्षा लाते हैं।',
            'Vedic kahani mein Indra Dev vajra se baadal kholte hain taaki hari-bhari dharti par nadiyan aur barish aaye.'
          ),
          subtitle: t('Courage breaks clouds to bring fresh rain.', 'साहस बादलों को चीरकर नई वर्षा लाता है।', 'Himmat se mushkil baadal hat-te hain.'),
          mood: 'storm',
          visualMotif: 'lightning',
          setting: 'sky',
          action: 'miracle',
          leftChar: 'indra',
          leftLabel: 'Indra',
          rightChar: 'devotee',
          rightLabel: 'Farmers',
          speechLine: t('Let the rivers flow!', 'नदियों को बहने दो!', 'Nadiyon ko behne do!'),
          palette: { primary: '#38bdf8', secondary: '#fde047', bg: '#0f223d' },
          keyTakeaway: t('Nature’s balance gives life to everyone.', 'प्रकृति का संतुलन सबको जीवन देता है।', 'Prakriti ka balance sabko jeevan deta hai.'),
          durationSec: 9,
        },
        {
          sceneNumber: 4,
          chapterLabel: t('Scene 4 · Gayatri', 'दृश्य 4 · गायत्री मंत्र', 'Scene 4 · Gayatri Mantra'),
          title: t('A Prayer for Bright Minds', 'सद्बुद्धि की प्रार्थना', 'Tez Aur Saaf Dimag Ki Dua'),
          narration: t(
            'From the Rigveda shines the beloved Gayatri Mantra, asking the golden light of the sun to awaken calm, clear understanding in every mind.',
            'ऋग्वेद से ही प्रसिद्ध गायत्री मंत्र मिला है, जो सूर्य के प्रकाश से हर मन में शांत और साफ बुद्धि की प्रार्थना करता है।',
            'Rigveda se hi hume Gayatri Mantra mila hai, jo sooraj ki roshni se har dimag mein sahi samajh maangta hai.'
          ),
          subtitle: t('May golden light brighten our understanding.', 'दिव्य प्रकाश हमारी बुद्धि को उज्ज्वल करे।', 'Roshni hamari samajh ko aur saaf kare.'),
          mood: 'wisdom',
          visualMotif: 'sun',
          setting: 'hermitage',
          action: 'teaching',
          leftChar: 'surya',
          leftLabel: 'Savitr',
          rightChar: 'rishi',
          rightLabel: 'Vishwamitra',
          speechLine: t('Awaken clear wisdom!', 'बुद्धि में प्रकाश जागे!', 'Hamari budhi mein roshni aaye!'),
          palette: { primary: '#fde047', secondary: '#fb923c', bg: '#1d2445' },
          keyTakeaway: t('Clear thinking is the greatest wealth.', 'साफ और सही सोच सबसे बड़ा धन है।', 'Acchi soch sabse badi daulat hai.'),
          durationSec: 10,
          shlokaSnippet: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यम्।',
        },
        {
          sceneNumber: 5,
          chapterLabel: t('Scene 5 · Unity', 'दृश्य 5 · एकं सत्', 'Scene 5 · Ekam Sat'),
          title: t('One Truth, Many Names', 'सत्य एक, रूप अनेक', 'Sacchai Ek, Naam Anek'),
          narration: t(
            'The rishis discovered a timeless harmony: Truth is one, even though wise people describe it using many loving names and paths.',
            'ऋषियों ने यह अमर संदेश दिया — सत्य एक ही है, जिसे ज्ञानी लोग अलग-अलग प्यारे नामों से पुकारते हैं।',
            'Rishiyon ne sabse bada sach bataya — sacchai ek hai, log use alag-alag naamo aur raaston se samajhte hain.'
          ),
          subtitle: t('Respect every sincere path to truth.', 'सत्य के हर सच्चे मार्ग का सम्मान करो।', 'Har sacche raaste ki izzat karo.'),
          mood: 'cosmic',
          visualMotif: 'yantra',
          setting: 'temple',
          action: 'dialogue',
          leftChar: 'rishi',
          leftLabel: 'Rishi',
          rightChar: 'devotee',
          rightLabel: 'Seekers',
          speechLine: t('Truth is one!', 'सत्य एक ही है!', 'Sacchai ek hi hai!'),
          palette: { primary: '#7dd3fc', secondary: '#fde68a', bg: '#131d38' },
          keyTakeaway: t('Unity celebrates diversity instead of fighting it.', 'एकता सभी विचारों का सम्मान करती है।', 'Ekta sabka pyaar se samman karti hai.'),
          durationSec: 9,
          shlokaSnippet: 'एकं सद्विप्रा बहुधा वदन्ति।',
        },
        {
          sceneNumber: 6,
          chapterLabel: t('Scene 6 · Harmony', 'दृश्य 6 · मंगल कामना', 'Scene 6 · Sabke Liye Shanti'),
          title: t('Welcome Good Thoughts Everywhere', 'हर दिशा से शुभ विचार आएं', 'Har Taraf Se Acche Vichaar Aayein'),
          narration: t(
            'The Rigveda closes with a joyful blessing: walk together, speak kindly, and welcome good ideas from every corner of the universe.',
            'ऋग्वेद सबके साथ चलने, मीठा बोलने और चारों दिशाओं से अच्छे विचार अपनाने का आशीर्वाद देता है।',
            'Rigveda sikhata hai: milkar chalo, pyaar se bolo aur har taraf se acche vichaar seekho.'
          ),
          subtitle: t('Walk together with open, peaceful hearts.', 'खुले और शांत मन से सबके साथ आगे बढ़ो।', 'Khule aur shaant dil se sabke saath badho.'),
          mood: 'devotion',
          visualMotif: 'lotus',
          setting: 'ayodhya',
          action: 'celebration',
          leftChar: 'rishi',
          leftLabel: 'Rishis',
          rightChar: 'devotee',
          rightLabel: 'Everyone',
          speechLine: t('Walk in harmony!', 'मिलकर आगे बढ़ें!', 'Milkar khushi se aage badho!'),
          palette: { primary: '#fde68a', secondary: '#86efac', bg: '#16284d' },
          keyTakeaway: t('Stay open-minded, grateful, and kind.', 'सदा खुले विचार, कृतज्ञता और प्रेम रखो।', 'Khuli soch aur pyaar hi jeevan ki shaan hai.'),
          durationSec: 9,
        },
      ],
    };
  },
  'bhagavad-gita': (lang) => {
    const hi = lang === 'hindi';
    const hl = lang === 'hinglish';
    const t = (en: string, hin: string, hgl: string) => (hi ? hin : hl ? hgl : en);
    return {
      subjectKind: 'scripture',
      subjectId: 'bhagavad-gita',
      title: 'Bhagavad Gita',
      sanskritTitle: 'भगवद्गीता',
      tagline: t('The song of courage on the battlefield', 'युद्धभूमि पर साहस और ज्ञान का गीत', 'Kurukshetra ke maidan par himmat aur gyaan ki kahani'),
      accentHex: '#E8B04B',
      openingQuote: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।',
      closingMoral: t(
        'Give your honest best without worrying about the outcome — that brings real peace.',
        'फल की चिंता किए बिना अपना कर्म ईमानदारी से करो — यही सच्ची शांति है।',
        'Result ki chinta chhod kar imaandari se apna karma karo — yahi sacchi shanti hai.'
      ),
      isOfflineBuiltIn: true,
      scenes: [
        {
          sceneNumber: 1,
          chapterLabel: t('Scene 1 · Battlefield', 'दृश्य 1 · कुरुक्षेत्र', 'Scene 1 · Kurukshetra'),
          title: t('Two Armies Face Off', 'दोनों सेनाएं आमने-सामने', 'Dono Senayein Aamne-Saamne'),
          narration: t(
            'At sunrise on Kurukshetra, the Pandava and Kaurava armies stand ready. Krishna drives Arjuna’s golden chariot right between both sides.',
            'कुरुक्षेत्र में सूर्योदय के समय पांडव और कौरव सेनाएं आमने-सामने खड़ी हैं। श्रीकृष्ण अर्जुन का सुनहरा रथ दोनों सेनाओं के बीच ले जाते हैं।',
            'Kurukshetra mein subah dono senayein tayyar khadi hain. Shri Krishna Arjuna ka sunahra rath dono ke beech le aate hain.'
          ),
          subtitle: t('Krishna brings the chariot between both armies.', 'श्रीकृष्ण रथ को दोनों सेनाओं के बीच लाते हैं।', 'Krishna rath ko dono senao ke beech laate hain.'),
          mood: 'battle',
          visualMotif: 'arrows',
          setting: 'kurukshetra',
          action: 'journey',
          leftChar: 'krishna',
          leftLabel: 'Krishna',
          rightChar: 'arjuna',
          rightLabel: 'Arjuna',
          speechLine: t('Look clearly, Arjuna!', 'अर्जुन, सामने देखो!', 'Arjuna, saamne dekho!'),
          palette: { primary: '#f59e0b', secondary: '#fde68a', bg: '#241438' },
          keyTakeaway: t('Every big life decision begins with seeing reality clearly.', 'बड़े फैसले सच को साफ देखने से शुरू होते हैं।', 'Bade faisle sach ko saaf dekhne se shuru hote hain.'),
          durationSec: 9,
          shlokaSnippet: 'धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः।',
        },
        {
          sceneNumber: 2,
          chapterLabel: t('Scene 2 · Doubt', 'दृश्य 2 · मोह और दुख', 'Scene 2 · Arjuna ka Darr'),
          title: t('Arjuna Lowers His Bow', 'अर्जुन का धनुष गिर जाना', 'Arjuna Dhanush Neeche Rakh Dete Hain'),
          narration: t(
            'Seeing his own family, teachers, and friends on the other side, Arjuna feels heavy-hearted. His bow slips from his hands and he asks Krishna for help.',
            'सामने अपने परिवार और गुरुओं को देखकर अर्जुन का मन दुखी हो जाता है। उसका धनुष हाथ से छूट जाता है और वह श्रीकृष्ण से मार्गदर्शन मांगता है।',
            'Apne parivaar aur gurus ko saamne dekh kar Arjuna ka dil bhaari ho jaata hai. Woh dhanush neeche rakh kar Krishna se madad maangte hain.'
          ),
          subtitle: t('Overwhelmed, Arjuna turns to Krishna.', 'दुखी होकर अर्जुन श्रीकृष्ण से रास्ता पूछते हैं।', 'Arjuna pareshan hokar Krishna se raasta poochhte hain.'),
          mood: 'wisdom',
          visualMotif: 'stars',
          setting: 'kurukshetra',
          action: 'dialogue',
          leftChar: 'arjuna',
          leftLabel: 'Arjuna',
          rightChar: 'krishna',
          rightLabel: 'Krishna',
          speechLine: t('What is right, Krishna?', 'मैं क्या करूं, कृष्ण?', 'Main kya karoon, Krishna?'),
          palette: { primary: '#67c7f0', secondary: '#fde68a', bg: '#161b33' },
          keyTakeaway: t('Asking for honest guidance is strength, not weakness.', 'सच्चा मार्गदर्शन मांगना कमजोरी नहीं, ताकत है।', 'Sacchi salah maangna kamzori nahi, himmat hai.'),
          durationSec: 9,
        },
        {
          sceneNumber: 3,
          chapterLabel: t('Scene 3 · Wisdom', 'दृश्य 3 · गीता उपदेश', 'Scene 3 · Karma Yoga'),
          title: t('Focus on Duty, Not Stress', 'कर्म करो, चिंता छोड़ो', 'Apna Karma Karo, Tension Chhodo'),
          narration: t(
            'Krishna smiles calmly and teaches that the true self can never be destroyed. He tells Arjuna to give his full effort to honest duty without clinging to fear of the result.',
            'श्रीकृष्ण मुस्कुराते हैं और बताते हैं कि आत्मा अमर है। वे कहते हैं कि परिणाम के डर के बिना पूरी लगन से अपना सही कर्म करना चाहिए।',
            'Krishna muskurakar samjhate hain ki aatma amar hai. Result ke darr ke bina imaandari se apna farz nibhana hi Karma Yoga hai.'
          ),
          subtitle: t('Do your duty honestly, let go of anxiety.', 'ईमानदारी से कर्म करो, फल की चिंता छोड़ो।', 'Imaandari se kaam karo, result ki chinta chhodo.'),
          mood: 'wisdom',
          visualMotif: 'yantra',
          setting: 'kurukshetra',
          action: 'teaching',
          leftChar: 'krishna',
          leftLabel: 'Krishna',
          rightChar: 'arjuna',
          rightLabel: 'Arjuna',
          speechLine: t('Do your karma with peace!', 'निष्काम कर्म करो!', 'Apna karma imaandari se karo!'),
          palette: { primary: '#E8B04B', secondary: '#7dd3fc', bg: '#181e3b' },
          keyTakeaway: t('Peace grows when effort is 100% and worry is 0%.', 'जब मेहनत पूरी हो और चिंता कम हो, तब शांति मिलती है।', 'Mehnat poori ho aur chinta kam, tab man shaant rehta hai.'),
          durationSec: 10,
          shlokaSnippet: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।',
        },
        {
          sceneNumber: 4,
          chapterLabel: t('Scene 4 · Miracle', 'दृश्य 4 · विश्वरूप', 'Scene 4 · Vishwaroop Darshan'),
          title: t('The Cosmic Form Shines', 'दिव्य विश्वरूप दर्शन', 'Krishna Dikhate Hain Cosmic Roop'),
          narration: t(
            'To clear every last doubt, Krishna reveals his radiant universal form filled with suns, stars, and boundless light. Arjuna bows with awe and deep respect.',
            'अर्जुन का हर संदेह दूर करने के लिए श्रीकृष्ण अपना दिव्य विश्वरूप दिखाते हैं। आकाश में करोड़ों सूर्यों जैसी रोशनी फैल जाती है।',
            'Arjuna ka poora doubt hatane ke liye Krishna apna divine Vishwaroop dikhate hain. Har taraf sooraj jaisi roshni chha jaati hai.'
          ),
          subtitle: t('A giant beam of divine light fills the sky.', 'दिव्य प्रकाश की किरण आकाश में भर जाती है।', 'Aasmaan mein roshni ka vishaal roop chamakta hai.'),
          mood: 'cosmic',
          visualMotif: 'sun',
          setting: 'sky',
          action: 'miracle',
          leftChar: 'vishnu',
          leftLabel: 'Vishwaroop',
          rightChar: 'arjuna',
          rightLabel: 'Arjuna',
          speechLine: t('Behold the universe in Me!', 'मुझमें पूरा ब्रह्मांड देखो!', 'Mujhme poora brahmand dekho!'),
          palette: { primary: '#fde047', secondary: '#c084fc', bg: '#1b1d54' },
          keyTakeaway: t('Our problems shrink when we remember how vast life is.', 'जब हम जीवन की विशालता समझते हैं, तो डर छोटा हो जाता है।', 'Bade nazariye se zindagi ki tension chhoti lagti hai.'),
          durationSec: 9,
        },
        {
          sceneNumber: 5,
          chapterLabel: t('Scene 5 · Courage', 'दृश्य 5 · संकल्प', 'Scene 5 · Arjuna Uth Khade Hue'),
          title: t('Arjuna Rises Again', 'अर्जुन का नया विश्वास', 'Arjuna Fir Se Tayyar Ho Jaate Hain'),
          narration: t(
            'Filled with clarity, devotion, and courage, Arjuna lifts his bow again. Now he stands not out of anger, but to protect fairness and dharma.',
            'मन साफ होते ही अर्जुन का आत्मविश्वास लौट आता है। वह फिर से धनुष उठाते हैं — गुस्से से नहीं, बल्कि धर्म की रक्षा के लिए।',
            'Sab samajhne ke baad Arjuna ka confidence wapas aa jaata hai. Woh gusse se nahi, balki dharma bachane ke liye dhanush uthate hain.'
          ),
          subtitle: t('With a clear heart, Arjuna takes his stand.', 'साफ मन और साहस के साथ अर्जुन फिर तैयार होते हैं।', 'Saaf dil aur himmat se Arjuna fir tayyar hain.'),
          mood: 'battle',
          visualMotif: 'arrows',
          setting: 'kurukshetra',
          action: 'blessing',
          leftChar: 'krishna',
          leftLabel: 'Krishna',
          rightChar: 'arjuna',
          rightLabel: 'Arjuna',
          speechLine: t('My doubt is gone!', 'मेरा मोह दूर हो गया!', 'Mera saara doubt khatam hua!'),
          palette: { primary: '#fb923c', secondary: '#fde047', bg: '#381924' },
          keyTakeaway: t('Clarity turns fear into calm action.', 'सही समझ डर को शांत साहस में बदल देती है।', 'Clarity darr ko shaant himmat mein badal deti hai.'),
          durationSec: 9,
        },
        {
          sceneNumber: 6,
          chapterLabel: t('Scene 6 · Lesson', 'दृश्य 6 · जीवन का सार', 'Scene 6 · Aaj Ki Seekh'),
          title: t('A Guide for Every Day', 'हर दिन के लिए सीख', 'Har Din Ke Liye Gita Ka Message'),
          narration: t(
            'Centuries later, Krishna and Arjuna’s conversation still helps students, workers, and families stay steady, kind, and fearless through life’s ups and downs.',
            'हजारों साल बाद भी श्रीकृष्ण और अर्जुन का संवाद हमें हर मुश्किल में शांत, दयालु और निडर रहना सिखाता है।',
            'Aaj bhi Krishna aur Arjuna ki yeh baat hume har tension mein shaant, dayalu aur fearless rehna sikhati hai.'
          ),
          subtitle: t('Steady mind, kind heart, honest action.', 'शांत मन, दयालु हृदय, ईमानदार कर्म।', 'Shaant dimag, accha dil aur imaandar kaam.'),
          mood: 'devotion',
          visualMotif: 'lotus',
          setting: 'temple',
          action: 'celebration',
          leftChar: 'krishna',
          leftLabel: 'Krishna',
          rightChar: 'devotee',
          rightLabel: 'You',
          speechLine: t('Stay balanced, keep going!', 'संतुलन रखो, आगे बढ़ो!', 'Balance rakho, aage badho!'),
          palette: { primary: '#fde68a', secondary: '#7dd3fc', bg: '#1a1c3d' },
          keyTakeaway: t('True victory is winning control over your own mind.', 'असली जीत अपने मन को शांत रखने में है।', 'Asli jeet apne man ko shaant rakhna hai.'),
          durationSec: 9,
        },
      ],
    };
  },
  ramayana: (lang) => {
    const hi = lang === 'hindi';
    const hl = lang === 'hinglish';
    const t = (en: string, hin: string, hgl: string) => (hi ? hin : hl ? hgl : en);
    return {
      subjectKind: 'scripture',
      subjectId: 'ramayana',
      title: 'Valmiki Ramayana',
      sanskritTitle: 'रामायणम्',
      tagline: t('The timeless journey of dharma and love', 'धर्म, प्रेम और साहस की अमर गाथा', 'Dharma, pyaar aur sacchai ki poori kahani'),
      accentHex: '#F59E0B',
      openingQuote: 'रामो विग्रहवान् धर्मः।',
      closingMoral: t('Truth, respect, and kindness always shine brighter than ego.', 'सत्य, मर्यादा और दया अहंकार से हमेशा बड़े होते हैं।', 'Sacchai aur acche sanskaar hamesha ahankar ko hara dete hain.'),
      isOfflineBuiltIn: true,
      scenes: [
        {
          sceneNumber: 1,
          chapterLabel: t('Scene 1 · Ayodhya', 'दृश्य 1 · अयोध्या', 'Scene 1 · Ayodhya'),
          title: t('Prince Rama’s Promise', 'श्रीराम का वचन', 'Shri Ram ka Vachan'),
          narration: t(
            'In glowing Ayodhya, Prince Rama chooses honesty over a throne. Keeping his father’s promise, he leaves the palace smiling with Sita and Lakshmana.',
            'सुंदर अयोध्या में श्रीराम राजगद्दी की जगह पिता का वचन चुनते हैं। वे माता सीता और लक्ष्मण के साथ खुशी-खुशी वन की ओर चल पड़ते हैं।',
            'Ayodhya mein Ram ji rajgaddi chhod kar pita ka wada nibhate hain. Woh Sita ji aur Lakshman ji ke saath van ki taraf chal padte hain.'
          ),
          subtitle: t('Rama keeps his word with a calm smile.', 'श्रीराम शांति और मुस्कान के साथ वचन निभाते हैं।', 'Ram ji muskurate hue apna wada nibhate hain.'),
          mood: 'palace',
          visualMotif: 'pillars',
          setting: 'ayodhya',
          action: 'dialogue',
          leftChar: 'rama',
          leftLabel: 'Rama',
          rightChar: 'sita',
          rightLabel: 'Sita',
          speechLine: t('Our promise comes first.', 'धर्म और वचन सबसे ऊपर हैं।', 'Apna wada sabse upar hai.'),
          palette: { primary: '#fcd34d', secondary: '#fb7185', bg: '#16284d' },
          keyTakeaway: t('Integrity matters more than comfort.', 'सुख से बढ़कर सत्य और वचन होता है।', 'Comfort se bada apna character hota hai.'),
          durationSec: 9,
        },
        {
          sceneNumber: 2,
          chapterLabel: t('Scene 2 · Forest', 'दृश्य 2 · वनवास', 'Scene 2 · Panchavati Forest'),
          title: t('Simple Life in the Woods', 'वन में सरल जीवन', 'Jungle Mein Pyaara Jeevan'),
          narration: t(
            'Walking through green forests, Rama, Sita, and Lakshmana meet wise sages and protect peaceful hermitages with courage and care.',
            'हरे-भरे वनों में चलते हुए वे ऋषि-मुनियों से मिलते हैं और सबकी रक्षा करते हैं।',
            'Hare-bhare jungle mein teeno rishiyon se milte hain aur shanti se sabki raksha karte hain.'
          ),
          subtitle: t('Courage and simplicity light up the forest.', 'साहस और सरलता वन में उजाला भर देते हैं।', 'Himmat aur saadgi jungle mein khushi laati hai.'),
          mood: 'forest',
          visualMotif: 'stars',
          setting: 'forest',
          action: 'journey',
          leftChar: 'rama',
          leftLabel: 'Rama',
          rightChar: 'rishi',
          rightLabel: 'Sage',
          speechLine: t('Peace to every living being!', 'सभी सुखी और सुरक्षित रहें!', 'Sab log surakshit rahein!'),
          palette: { primary: '#86efac', secondary: '#fde68a', bg: '#0f2936' },
          keyTakeaway: t('Happiness does not require luxury.', 'सच्ची खुशी महल नहीं, अच्छे साथ से मिलती है।', 'Khushi mehelon mein nahi, acche rishton mein hai.'),
          durationSec: 9,
        },
        {
          sceneNumber: 3,
          chapterLabel: t('Scene 3 · Friendship', 'दृश्य 3 · हनुमान मिलन', 'Scene 3 · Hanuman Ji Se Milan'),
          title: t('Hanuman Joins the Mission', 'हनुमान जी की भक्ति', 'Hanuman Ji Bane Sabse Bade Dost'),
          narration: t(
            'When Sita is taken away to Lanka, devoted Hanuman leaps to help. With joy and fearless faith, he crosses the vast ocean carrying Rama’s ring.',
            'जब माता सीता को लंका ले जाया जाता है, तब भक्त हनुमान जी आगे आते हैं। अटूट विश्वास के साथ वे विशाल समुद्र पार करते हैं।',
            'Jab Sita ji ko Lanka le jaaya jaata hai, tab Hanuman ji madad karte hain aur samudra paar karke Lanka pahunch jaate hain.'
          ),
          subtitle: t('Faith turns the impossible ocean into a leap.', 'भक्ति और साहस से असंभव भी संभव हो जाता है।', 'Vishwas se mushkil kaam bhi aasaan ho jaata hai.'),
          mood: 'ocean',
          visualMotif: 'waves',
          setting: 'ocean',
          action: 'blessing',
          leftChar: 'rama',
          leftLabel: 'Rama',
          rightChar: 'hanuman',
          rightLabel: 'Hanuman',
          speechLine: t('I will find Mata Sita!', 'मैं माता सीता का पता लगाऊंगा!', 'Main Sita ji ko dhoond launga!'),
          palette: { primary: '#fb923c', secondary: '#7dd3fc', bg: '#0b1e40' },
          keyTakeaway: t('True friends stand strongest in hard times.', 'सच्चा मित्र कठिन समय में सबसे बड़ी ताकत है।', 'Saccha dost mushkil waqt mein sabse bada sahara hai.'),
          durationSec: 9,
        },
        {
          sceneNumber: 4,
          chapterLabel: t('Scene 4 · Bridge', 'दृश्य 4 · रामसेतु', 'Scene 4 · Samudra Paar'),
          title: t('Teamwork Across the Sea', 'समुद्र पर प्रेम का सेतु', 'Sabne Milkar Banaya Raasta'),
          narration: t(
            'Together with the vanara army, Rama builds a stone bridge over the roaring waves. Every stone carries love, unity, and shared hope.',
            'वानर सेना के साथ मिलकर श्रीराम समुद्र पर सेतु बनाते हैं। हर पत्थर में प्रेम और एकता की शक्ति है।',
            'Vanar sena ke saath milkar Ram ji samudra par pul banate hain. Har patthar par ekta aur pyaar hai.'
          ),
          subtitle: t('Small hands working together cross oceans.', 'एकता से बड़े से बड़ा समुद्र पार हो जाता है।', 'Milkar kaam karein toh kuch bhi namumkin nahi.'),
          mood: 'ocean',
          visualMotif: 'waves',
          setting: 'ocean',
          action: 'journey',
          leftChar: 'rama',
          leftLabel: 'Rama',
          rightChar: 'hanuman',
          rightLabel: 'Hanuman',
          speechLine: t('Forward together!', 'सब मिलकर आगे बढ़ो!', 'Sab milkar aage badho!'),
          palette: { primary: '#38bdf8', secondary: '#fde68a', bg: '#0b1e40' },
          keyTakeaway: t('Unity achieves what pride cannot.', 'एकता से हर असंभव कार्य पूरा होता है।', 'Teamwork se bade se bada kaam ho jaata hai.'),
          durationSec: 9,
        },
        {
          sceneNumber: 5,
          chapterLabel: t('Scene 5 · Victory', 'दृश्य 5 · धर्म की जीत', 'Scene 5 · Lanka Yuddh'),
          title: t('Light Triumphs Over Ego', 'अहंकार पर सत्य की विजय', 'Sacchai Ne Ahankar Ko Haraya'),
          narration: t(
            'In the great battle of Lanka, Ravana’s arrogance falls before Rama’s steady courage and arrows of truth. Dharma shines bright once more.',
            'लंका के युद्ध में रावण का अहंकार श्रीराम के सत्य और साहस के आगे हार जाता है। धर्म का प्रकाश फिर से चमक उठता है।',
            'Lanka ke yuddh mein Ravan ka ghamand Ram ji ke satya ke saamne haar jaata hai.'
          ),
          subtitle: t('Truth and calm courage defeat pride.', 'सत्य और साहस से अहंकार हार जाता है।', 'Sacchai ke aage ghamand hamesha haar jaata hai.'),
          mood: 'battle',
          visualMotif: 'arrows',
          setting: 'kurukshetra',
          action: 'battle',
          leftChar: 'rama',
          leftLabel: 'Rama',
          rightChar: 'demon',
          rightLabel: 'Ravana',
          speechLine: t('Dharma always wins!', 'जीत हमेशा धर्म की होती है!', 'Jeet hamesha sacchai ki hoti hai!'),
          palette: { primary: '#f59e0b', secondary: '#f87171', bg: '#2c1224' },
          keyTakeaway: t('No ego lasts forever against kindness and truth.', 'सत्य और विनम्रता के आगे कोई अहंकार नहीं टिकता।', 'Ghamand kabhi nahi jeet-ta, acchai jeet-ti hai.'),
          durationSec: 9,
        },
        {
          sceneNumber: 6,
          chapterLabel: t('Scene 6 · Diwali', 'दृश्य 6 · दीपावली', 'Scene 6 · Diwali Celebration'),
          title: t('Ayodhya Lights Up', 'दीपों से सजी अयोध्या', 'Ayodhya Mein Diwali Ki Roshni'),
          narration: t(
            'Returning home with Sita and Lakshmana, Ayodhya greets them with thousands of glowing lamps — the joyful birth of Diwali, light over darkness.',
            'श्रीराम, सीता और लक्ष्मण के लौटने पर पूरी अयोध्या हजारों दीपों से जगमगा उठती है — यही दीपावली का उजाला है।',
            'Ram, Sita aur Lakshman ji ke wapas aane par poori Ayodhya diyon se chamak uthti hai — yahi Diwali ki khushi hai.'
          ),
          subtitle: t('Thousands of diyas welcome light back home.', 'हजारों दीपों से अंधकार दूर हो जाता है।', 'Hazaaron diyon se andhera door ho jaata hai.'),
          mood: 'devotion',
          visualMotif: 'flame',
          setting: 'ayodhya',
          action: 'celebration',
          leftChar: 'rama',
          leftLabel: 'Rama',
          rightChar: 'sita',
          rightLabel: 'Sita',
          speechLine: t('Happy return home!', 'अंधकार पर प्रकाश की जीत!', 'Andhere par roshni ki jeet!'),
          palette: { primary: '#fde047', secondary: '#fb923c', bg: '#16284d' },
          keyTakeaway: t('Bring kindness and light wherever you go.', 'जहां जाओ, वहां प्रेम और प्रकाश फैलाओ।', 'Jahan jao, wahan pyaar aur roshni failao.'),
          durationSec: 9,
        },
      ],
    };
  },
  shiva: (lang) => {
    const hi = lang === 'hindi';
    const hl = lang === 'hinglish';
    const t = (en: string, hin: string, hgl: string) => (hi ? hin : hl ? hgl : en);
    return {
      subjectKind: 'deity',
      subjectId: 'shiva',
      title: 'Shiva',
      sanskritTitle: 'शिव',
      tagline: t('The serene yogi of Kailash who protects creation', 'कैलाश के शांत योगी जो सृष्टि की रक्षा करते हैं', 'Kailash ke shaant yogi aur sabke rakshak'),
      accentHex: '#7AC7E8',
      openingQuote: 'ॐ नमः शिवाय।',
      closingMoral: t('Stay calm even when the world is stormy — true strength is gentle.', 'तूफान में भी शांत रहो — सच्ची शक्ति विनम्र होती है।', 'Mushkil mein bhi shaant raho — asli taqat shanti mein hai.'),
      isOfflineBuiltIn: true,
      scenes: [
        {
          sceneNumber: 1,
          chapterLabel: t('Scene 1 · Kailash', 'दृश्य 1 · कैलाश पर्वत', 'Scene 1 · Mount Kailash'),
          title: t('Silent Meditation on Snow', 'हिमशिखर पर ध्यान', 'Kailash Par Dhyan Mein Mahadev'),
          narration: t(
            'High above the clouds on snow-white Mount Kailash, Lord Shiva sits peacefully in deep meditation beneath the glowing crescent moon.',
            'बर्फ से ढके कैलाश पर्वत पर भगवान शिव चंद्रमा की शीतल रोशनी में गहरे ध्यान में बैठे हैं।',
            'Barf wale Kailash parvat par Mahadev chandrama ki roshni mein gahre dhyan mein baithe hain.'
          ),
          subtitle: t('Peace begins within the quietest peak.', 'सच्ची शांति हमारे भीतर से शुरू होती है।', 'Asli shanti apne andar se shuru hoti hai.'),
          mood: 'cosmic',
          visualMotif: 'moon',
          setting: 'kailash',
          action: 'meditation',
          leftChar: 'shiva',
          leftLabel: 'Shiva',
          rightChar: 'none',
          speechLine: t('Om Namah Shivaya...', 'ॐ नमः शिवाय...', 'Om Namah Shivaya...'),
          palette: { primary: '#7dd3fc', secondary: '#e0f2fe', bg: '#0d1b38' },
          keyTakeaway: t('A calm mind handles any storm.', 'शांत मन हर तूफान का सामना कर सकता है।', 'Shaant dimag har mushkil jeet leta hai.'),
          durationSec: 9,
        },
        {
          sceneNumber: 2,
          chapterLabel: t('Scene 2 · Ocean Churn', 'दृश्य 2 · समुद्र मंथन', 'Scene 2 · Samudra Manthan'),
          title: t('Drinking the Poison for Others', 'सबकी रक्षा हेतु विषपान', 'Sabko Bachane Ke Liye Vish Piya'),
          narration: t(
            'When deadly poison rises during the churning of the ocean, everyone trembles. Out of pure compassion, Shiva holds it in his throat so the world stays safe.',
            'समुद्र मंथन में जब भयंकर विष निकलता है, तो सभी घबरा जाते हैं। करुणा से भरे शिव जी उसे अपने कंठ में रोककर सृष्टि बचाते हैं।',
            'Samudra Manthan mein jab zeher nikalta hai, sab darr jaate hain. Duniya ko bachane ke liye Shiv ji use apne gale mein rok lete hain.'
          ),
          subtitle: t('Neelkanth absorbs pain so others live safely.', 'नीलकंठ बनकर शिव जी सबकी रक्षा करते हैं।', 'Neelkanth bankar Mahadev sabko bacha lete hain.'),
          mood: 'ocean',
          visualMotif: 'trishul',
          setting: 'ocean',
          action: 'miracle',
          leftChar: 'shiva',
          leftLabel: 'Neelkanth',
          rightChar: 'devotee',
          rightLabel: 'Devas',
          speechLine: t('I will protect everyone.', 'मैं सबकी रक्षा करूंगा।', 'Main sabki raksha karunga.'),
          palette: { primary: '#38bdf8', secondary: '#818cf8', bg: '#0b1e40' },
          keyTakeaway: t('Greatness means turning bitterness into kindness.', 'महानता दूसरों के दुख को अपने भीतर शांत करने में है।', 'Bada dil wahi hai jo doosron ka dard samjhe.'),
          durationSec: 9,
        },
        {
          sceneNumber: 3,
          chapterLabel: t('Scene 3 · Ganga', 'दृश्य 3 · गंगा अवतरण', 'Scene 3 · Ganga Ji Ka Aana'),
          title: t('Catching the Mighty River', 'जटाओं में गंगा जी', 'Jataon Mein Ganga Ko Sambhala'),
          narration: t(
            'When sacred river Ganga rushes down from heaven with wild force, Shiva gently catches her in his matted locks and lets her flow softly to nourish the earth.',
            'जब गंगा जी स्वर्ग से तेज वेग में उतरती हैं, तब शिव जी उन्हें अपनी जटाओं में थामकर धीरे-धीरे धरती पर बहाते हैं।',
            'Jab Ganga ji tezi se dharti par aati hain, Shiv ji pyaar se unhein apni jataon mein thaam kar duniya tak pahunchate hain.'
          ),
          subtitle: t('Gentle strength guides rushing waters.', 'सच्ची शक्ति तेज प्रवाह को कोमल बनाती है।', 'Taqat ke saath komalta sabko jeevan deti hai.'),
          mood: 'ocean',
          visualMotif: 'waves',
          setting: 'kailash',
          action: 'blessing',
          leftChar: 'shiva',
          leftLabel: 'Shiva',
          rightChar: 'sita',
          rightLabel: 'Ganga',
          speechLine: t('Flow softly to the earth.', 'धीरे-धीरे धरती को सींचो।', 'Pyaar se dharti par baho.'),
          palette: { primary: '#7dd3fc', secondary: '#fde68a', bg: '#0d1b38' },
          keyTakeaway: t('Channel big energy with calm wisdom.', 'बड़ी ऊर्जा को धैर्य और समझ से संभालो।', 'Badi energy ko shanti aur samajh se sambhalo.'),
          durationSec: 9,
        },
        {
          sceneNumber: 4,
          chapterLabel: t('Scene 4 · Symbols', 'दृश्य 4 · पवित्र चिह्न', 'Scene 4 · Trishul & Moon'),
          title: t('Meaning of Every Emblem', 'हर चिह्न की सीख', 'Har Symbol Ka Simple Matlab'),
          narration: t(
            'Shiva’s crescent moon reminds us to keep a cool mind, the trishul balances body, mind, and soul, and the serpent teaches fearless calmness.',
            'शिव का चंद्रमा शीतल मन, त्रिशूल संतुलन और नाग निडरता की सीख देता है।',
            'Moon cool mind sikhata hai, Trishul balance, aur naag bina dar ke shaant rehna.'
          ),
          subtitle: t('Cool mind, balanced life, fearless heart.', 'शीतल मन, संतुलित जीवन, निडर हृदय।', 'Cool mind, balanced life aur fearless heart.'),
          mood: 'wisdom',
          visualMotif: 'trishul',
          setting: 'temple',
          action: 'teaching',
          leftChar: 'shiva',
          leftLabel: 'Shiva',
          rightChar: 'rishi',
          rightLabel: 'Sage',
          speechLine: t('Balance mind and heart.', 'मन और हृदय का संतुलन रखो।', 'Dimag aur dil mein balance rakho.'),
          palette: { primary: '#93c5fd', secondary: '#fde68a', bg: '#161b33' },
          keyTakeaway: t('Symbols remind us how to live well every day.', 'हर पवित्र चिह्न हमें बेहतर जीना सिखाता है।', 'Har symbol hume acchi zindagi jeena sikhata hai.'),
          durationSec: 9,
        },
        {
          sceneNumber: 5,
          chapterLabel: t('Scene 5 · Family', 'दृश्य 5 · शिव परिवार', 'Scene 5 · Parvati & Family'),
          title: t('Harmony of Love & Calm', 'प्रेम और शांति का मिलन', 'Parvati Ji Ke Saath Kailash Parivaar'),
          narration: t(
            'With Goddess Parvati, Ganesha, and Kartikeya, Shiva shows that supreme spirituality also celebrates love, warmth, and family harmony.',
            'माता पार्वती, गणेश और कार्तिकेय के साथ शिव जी दिखाते हैं कि सच्चा अध्यात्म परिवार और प्रेम को भी संजोता है।',
            'Parvati ji aur Ganesh ji ke saath Mahadev dikhate hain ki bhakti aur parivaar ka pyaar saath chalte hain.'
          ),
          subtitle: t('Devotion and family love shine together.', 'भक्ति और परिवार का प्रेम साथ चमकते हैं।', 'Bhakti aur parivaar ka pyaar ek saath.'),
          mood: 'devotion',
          visualMotif: 'lotus',
          setting: 'kailash',
          action: 'celebration',
          leftChar: 'shiva',
          leftLabel: 'Shiva',
          rightChar: 'ganesha',
          rightLabel: 'Ganesha',
          speechLine: t('Love brings everyone together!', 'प्रेम सबको जोड़ता है!', 'Pyaar sabko jodta hai!'),
          palette: { primary: '#fda4af', secondary: '#7dd3fc', bg: '#161d36' },
          keyTakeaway: t('Spiritual peace welcomes everyone with love.', 'सच्ची शांति सबको प्रेम से गले लगाती है।', 'Sacchi shanti sabko pyaar se apnaati hai.'),
          durationSec: 9,
        },
        {
          sceneNumber: 6,
          chapterLabel: t('Scene 6 · Blessing', 'दृश्य 6 · आशीर्वाद', 'Scene 6 · Mahadev Ka Ashirwad'),
          title: t('Bholenath Answers Simple Hearts', 'भोलेनाथ का आशीर्वाद', 'Bholenath Simple Dil Ki Sunte Hain'),
          narration: t(
            'Called Bholenath because he listens to simple, honest hearts, Shiva blesses everyone with inner peace, courage, and fresh beginnings.',
            'सच्चे और सरल हृदय की तुरंत सुनने के कारण शिव जी भोलेनाथ कहलाते हैं। वे सबको शांति और साहस का आशीर्वाद देते हैं।',
            'Saaf aur simple dil ki baat turant sunte hain isliye woh Bholenath hain. Unka ashirwad hume nayi shuruat aur himmat deta hai.'
          ),
          subtitle: t('A sincere heart is the greatest prayer.', 'सच्चा और सरल मन ही सबसे बड़ी पूजा है।', 'Saaf dil hi sabse badi prarthana hai.'),
          mood: 'devotion',
          visualMotif: 'trishul',
          setting: 'temple',
          action: 'blessing',
          leftChar: 'shiva',
          leftLabel: 'Shiva',
          rightChar: 'devotee',
          rightLabel: 'Devotee',
          speechLine: t('Stay calm, stay blessed!', 'सदा सुखी और शांत रहो!', 'Hamesha khush aur shaant raho!'),
          palette: { primary: '#7dd3fc', secondary: '#fde68a', bg: '#0d1b38' },
          keyTakeaway: t('Kindness and honesty need no fancy display.', 'सच्ची भक्ति सरल और ईमानदार होती है।', 'Sacchi bhakti simple aur dil se hoti hai.'),
          durationSec: 9,
        },
      ],
    };
  },
  ganesha: (lang) => {
    const hi = lang === 'hindi';
    const hl = lang === 'hinglish';
    const t = (en: string, hin: string, hgl: string) => (hi ? hin : hl ? hgl : en);
    return {
      subjectKind: 'deity',
      subjectId: 'ganesha',
      title: 'Ganesha',
      sanskritTitle: 'गणेश',
      tagline: t('The cheerful remover of obstacles and lord of wisdom', 'विघ्नहर्ता और बुद्धि के प्रिय देवता', 'Sabke pyaare Vighnaharta aur budhi ke devta'),
      accentHex: '#F97316',
      openingQuote: 'ॐ गं गणपतये नमः।',
      closingMoral: t('Respecting your parents and staying wise solves every challenge.', 'माता-पिता का सम्मान और बुद्धि हर बाधा को दूर कर देती है।', 'Parents ki izzat aur samajhdari se har mushkil aasaan hoti hai.'),
      isOfflineBuiltIn: true,
      scenes: [
        {
          sceneNumber: 1,
          chapterLabel: t('Scene 1 · Creation', 'दृश्य 1 · जन्म', 'Scene 1 · Ganesh Ji Ka Janm'),
          title: t('Born From Mother’s Love', 'माता पार्वती के प्रेम से जन्म', 'Parvati Ji Ke Pyaar Se Janm'),
          narration: t(
            'On Kailash, Goddess Parvati lovingly shapes little Ganesha to guard her doorway with innocence and total devotion.',
            'कैलाश पर्वत पर माता पार्वती बड़े स्नेह से बाल गणेश को बनाकर उन्हें द्वार की रक्षा का काम सौंपती हैं।',
            'Kailash par Parvati ji bade pyaar se chhote Ganesh ji ko banati hain aur unhe ghar ki raksha ki zimmedari deti hain.'
          ),
          subtitle: t('Small in size, giant in courage and love.', 'रूप छोटा, पर साहस और भक्ति बहुत बड़ी।', 'Chhote roop mein badi himmat aur pyaar.'),
          mood: 'devotion',
          visualMotif: 'lotus',
          setting: 'kailash',
          action: 'creation',
          leftChar: 'devi',
          leftLabel: 'Parvati',
          rightChar: 'ganesha',
          rightLabel: 'Ganesha',
          speechLine: t('Guard our home, dear child!', 'बेटा, द्वार की रक्षा करना!', 'Beta, ghar ki raksha karna!'),
          palette: { primary: '#fb923c', secondary: '#fda4af', bg: '#161b33' },
          keyTakeaway: t('Courage comes from loyalty and love.', 'सच्चा साहस प्रेम और कर्तव्य से आता है।', 'Asli himmat pyaar aur farz se aati hai.'),
          durationSec: 9,
        },
        {
          sceneNumber: 2,
          chapterLabel: t('Scene 2 · Courage', 'दृश्य 2 · अडिग संकल्प', 'Scene 2 · Apni Baat Par Tikna'),
          title: t('Standing Firm at the Gate', 'द्वार पर निडर गणेश', 'Darwaze Par Nidar Khade Rahe'),
          narration: t(
            'When Lord Shiva arrives, young Ganesha politely stands his ground to honor his mother’s instruction.',
            'जब भगवान शिव आते हैं, तो बाल गणेश अपनी माता की आज्ञा मानकर पूरी विनम्रता से मार्ग रोकते हैं।',
            'Jab Shiv ji aate hain, chhote Ganesh ji apni maa ki baat maan kar bina dare gate par khade rehte hain.'
          ),
          subtitle: t('He obeys his mother with fearless respect.', 'माता की आज्ञा का निडर पालन।', 'Apni maa ki baat bina dare maani.'),
          mood: 'storm',
          visualMotif: 'trishul',
          setting: 'kailash',
          action: 'dialogue',
          leftChar: 'ganesha',
          leftLabel: 'Ganesha',
          rightChar: 'shiva',
          rightLabel: 'Shiva',
          speechLine: t('Please wait a moment!', 'कृपया थोड़ी देर रुकिए!', 'Thoda ruk jaiye, please!'),
          palette: { primary: '#fb923c', secondary: '#7dd3fc', bg: '#0d1b38' },
          keyTakeaway: t('Respecting duty makes you brave.', 'कर्तव्य निभाने से इंसान निडर बनता है।', 'Farz nibhana insaan ko bahadur banata hai.'),
          durationSec: 9,
        },
        {
          sceneNumber: 3,
          chapterLabel: t('Scene 3 · Blessing', 'दृश्य 3 · प्रथम पूज्य', 'Scene 3 · Pratham Pujya'),
          title: t('Honored First Everywhere', 'सबसे पहले पूजा का वरदान', 'Har Shuruat Mein Sabse Pehle'),
          narration: t(
            'Shiva restores little Ganesha with the wise head of an elephant and blesses him so that every new journey begins with Ganesha’s name.',
            'शिव जी बाल गणेश को गजमुख प्रदान कर वरदान देते हैं कि हर शुभ काम की शुरुआत उन्हीं की पूजा से होगी।',
            'Shiv ji unhe haathi ka pyaara chehra dete hain aur vardan dete hain ki har acche kaam se pehle Ganesh ji yaad honge.'
          ),
          subtitle: t('Every new beginning starts with Ganesha.', 'हर नई शुरुआत गणेश जी के नाम से होती है।', 'Har nayi shuruat Ganesh ji ke naam se hoti hai.'),
          mood: 'cosmic',
          visualMotif: 'sun',
          setting: 'temple',
          action: 'blessing',
          leftChar: 'shiva',
          leftLabel: 'Shiva',
          rightChar: 'ganesha',
          rightLabel: 'Ganesha',
          speechLine: t('You will be honored first!', 'तुम्हारी पूजा सबसे पहले होगी!', 'Tumhari pooja sabse pehle hogi!'),
          palette: { primary: '#fde047', secondary: '#fb923c', bg: '#1a1c3d' },
          keyTakeaway: t('Every setback can become a greater blessing.', 'हर मुश्किल एक नए आशीर्वाद का रास्ता खोलती है।', 'Har mushkil ek nayi shuruat ban sakti hai.'),
          durationSec: 9,
        },
        {
          sceneNumber: 4,
          chapterLabel: t('Scene 4 · Wisdom', 'दृश्य 4 · सबसे चतुर', 'Scene 4 · Duniya Ki Parikrama'),
          title: t('The Smartest Race Ever', 'बुद्धि से जीती दौड़', 'Samajhdari Se Jeeti Race'),
          narration: t(
            'In a race around the world, Ganesha calmly walks around Shiva and Parvati with folded hands, saying: “My parents are my whole universe!”',
            'दुनिया की परिक्रमा की प्रतियोगिता में गणेश जी माता-पिता के चारों ओर घूमकर कहते हैं — “आप ही मेरा पूरा संसार हैं!”',
            'Duniya ghoomne ki race mein Ganesh ji mummy-papa ke chakkar lagakar bolte hain — “Aap hi meri poori duniya ho!”'
          ),
          subtitle: t('Wisdom wins faster than raw speed.', 'तेजी से भी बड़ी जीत समझदारी और प्रेम है।', 'Tezi se badi jeet samajhdari aur pyaar hai.'),
          mood: 'devotion',
          visualMotif: 'lotus',
          setting: 'kailash',
          action: 'teaching',
          leftChar: 'ganesha',
          leftLabel: 'Ganesha',
          rightChar: 'devi',
          rightLabel: 'Parvati',
          speechLine: t('You are my whole world!', 'आप ही मेरा पूरा संसार हैं!', 'Aap hi meri poori duniya ho!'),
          palette: { primary: '#fcd34d', secondary: '#fb7185', bg: '#1a1d36' },
          keyTakeaway: t('Think with love, not just speed.', 'केवल जल्दी नहीं, प्यार और बुद्धि से सोचो।', 'Sirf fast nahi, pyaar aur dimag se socho.'),
          durationSec: 9,
        },
        {
          sceneNumber: 5,
          chapterLabel: t('Scene 5 · Scribe', 'दृश्य 5 · महाभारत लेखन', 'Scene 5 · Vyasa Ji Ke Saath'),
          title: t('Writing With Joy', 'महाभारत के लेखक', 'Toote Daant Se Likha Mahabharata'),
          narration: t(
            'When Sage Vyasa needed a wise scribe for the Mahabharata, Ganesha cheerfully broke off his tusk to keep writing without stopping.',
            'महर्षि वेदव्यास की महाभारत लिखते समय कलम टूटने पर गणेश जी ने अपना दांत तोड़कर लिखना जारी रखा।',
            'Mahabharata likhte waqt jab kalam toot gayi, Ganesh ji ne bina ruke apna daant tod kar likhna jaari rakha.'
          ),
          subtitle: t('Big ears to listen, calm focus to create.', 'बड़े कान सुनने के लिए, अटूट ध्यान सीखने के लिए।', 'Bade kaan sunne ke liye, pura focus kaam ke liye.'),
          mood: 'wisdom',
          visualMotif: 'yantra',
          setting: 'hermitage',
          action: 'teaching',
          leftChar: 'ganesha',
          leftLabel: 'Ganesha',
          rightChar: 'rishi',
          rightLabel: 'Vyasa',
          speechLine: t('Let’s keep writing!', 'हम बिना रुके लिखेंगे!', 'Chaliye, bina ruke likhte hain!'),
          palette: { primary: '#fb923c', secondary: '#fde68a', bg: '#182b47' },
          keyTakeaway: t('Focus turns big tasks into joyful art.', 'सच्चा ध्यान बड़े काम को भी आसान बना देता है।', 'Focus se bada se bada kaam complete ho jaata hai.'),
          durationSec: 9,
        },
        {
          sceneNumber: 6,
          chapterLabel: t('Scene 6 · Joy', 'दृश्य 6 · उत्सव', 'Scene 6 · Ganpati Bappa Morya'),
          title: t('Celebration of Sweet Beginnings', 'गणपति बप्पा मोरया!', 'Khushiyon Aur Modak Ka Utsav'),
          narration: t(
            'With sweets, music, and warm smiles, families welcome Ganesha every year to clear worries and spread joy.',
            'मोदक, गीत और मुस्कान के साथ हर साल हम गणेश जी का स्वागत करते हैं — नई उमंग और शुभ शुरुआत के लिए।',
            'Modak aur khushiyon ke saath har saal hum Ganpati Bappa ko ghar laate hain — nayi umeed aur shaanti ke liye.'
          ),
          subtitle: t('Ganpati Bappa Morya! Joy to every home.', 'गणपति बप्पा मोरया! हर घर में खुशियां।', 'Ganpati Bappa Morya! Sab ghar khush rahein.'),
          mood: 'devotion',
          visualMotif: 'flame',
          setting: 'temple',
          action: 'celebration',
          leftChar: 'ganesha',
          leftLabel: 'Ganesha',
          rightChar: 'devotee',
          rightLabel: 'Friends',
          speechLine: t('Ganpati Bappa Morya!', 'गणपति बप्पा मोरया!', 'Ganpati Bappa Morya!'),
          palette: { primary: '#f59e0b', secondary: '#fda4af', bg: '#221536' },
          keyTakeaway: t('Start every day with gratitude and a smile.', 'हर दिन की शुरुआत मुस्कान और धन्यवाद से करो।', 'Har din ki shuruat smile aur shukriya se karo.'),
          durationSec: 9,
        },
      ],
    };
  },
  hanuman: (lang) => {
    const hi = lang === 'hindi';
    const hl = lang === 'hinglish';
    const t = (en: string, hin: string, hgl: string) => (hi ? hin : hl ? hgl : en);
    return {
      subjectKind: 'deity',
      subjectId: 'hanuman',
      title: 'Hanuman',
      sanskritTitle: 'हनुमान्',
      tagline: t('Fearless strength powered by humble devotion', 'निडर बल और विनम्र भक्ति के प्रतीक', 'Sacchi bhakti aur be-darr himmat ke hero'),
      accentHex: '#F97316',
      openingQuote: 'जय श्री राम।',
      closingMoral: t('True strength is always humble, kind, and ready to help others.', 'असली शक्ति हमेशा विनम्र होती है और दूसरों के काम आती है।', 'Asli taqat humble hoti hai aur doosron ki madad karti hai.'),
      isOfflineBuiltIn: true,
      scenes: [
        {
          sceneNumber: 1,
          chapterLabel: t('Scene 1 · Childhood', 'दृश्य 1 · बाल हनुमान', 'Scene 1 · Bal Hanuman'),
          title: t('Reaching for the Sun!', 'सूरज को फल समझकर उछलना', 'Sooraj Ko Aam Samajh Kar Chhalaang'),
          narration: t(
            'As a playful child, little Hanuman saw the glowing rising sun and thought it was a juicy mango! He leaped joyfully right into the sky.',
            'बचपन में बाल हनुमान ने उगते सूरज को पका हुआ मीठा फल समझ लिया और खुशी-खुशी आकाश में उछल पड़े!',
            'Bachpan mein Bal Hanuman ne ugte sooraj ko meetha aam samajh liya aur seedha aasmaan mein chhalaang laga di!'
          ),
          subtitle: t('Playful, fearless, and full of wonder.', 'मासूमियत, उमंग और अपार साहस।', 'Masoomiyat aur zabardast himmat!'),
          mood: 'cosmic',
          visualMotif: 'sun',
          setting: 'sky',
          action: 'journey',
          leftChar: 'hanuman',
          leftLabel: 'Bal Hanuman',
          rightChar: 'surya',
          rightLabel: 'Surya',
          speechLine: t('What a bright mango!', 'वाह, कितना मीठा फल है!', 'Wah, kitna tasty aam hai!'),
          palette: { primary: '#fb923c', secondary: '#fde047', bg: '#1b1d54' },
          keyTakeaway: t('Keep your curiosity joyful and fearless.', 'सीखने की उमंग हमेशा निडर रखो।', 'Seekhne aur badhne ki chah hamesha zinda rakho.'),
          durationSec: 9,
        },
        {
          sceneNumber: 2,
          chapterLabel: t('Scene 2 · Learning', 'दृश्य 2 · गुरु सूर्य देव', 'Scene 2 · Surya Dev Se Seekha'),
          title: t('Studying With Total Focus', 'सूर्य देव से शिक्षा', 'Sooraj Ke Saath Chalte Hue Padhai'),
          narration: t(
            'Choosing Surya as his guru, Hanuman flew gracefully across the sky matching the sun’s path to master every scripture with humility.',
            'सूर्य देव को गुरु बनाकर हनुमान जी आकाश में उनके साथ-साथ चलते हुए पूरी विद्या विनम्रता से सीखते हैं।',
            'Hanuman ji ne Surya Dev ko guru banaya aur unke saath aasmaan mein udte hue saari padhai seekhi.'
          ),
          subtitle: t('Respect and dedication unlock every skill.', 'विनम्रता और लगन से हर विद्या आ जाती है।', 'Mehnat aur respect se sab seekh sakte hain.'),
          mood: 'wisdom',
          visualMotif: 'sun',
          setting: 'sky',
          action: 'teaching',
          leftChar: 'surya',
          leftLabel: 'Surya Dev',
          rightChar: 'hanuman',
          rightLabel: 'Hanuman',
          speechLine: t('Teach me everything, Guru!', 'गुरुदेव, मुझे ज्ञान दीजिए!', 'Guru ji, mujhe sab sikhaiye!'),
          palette: { primary: '#fde047', secondary: '#fb923c', bg: '#2c1e45' },
          keyTakeaway: t('Great achievers never stop learning.', 'महान लोग कभी सीखना नहीं छोड़ते।', 'Bade log hamesha seekhte rehte hain.'),
          durationSec: 9,
        },
        {
          sceneNumber: 3,
          chapterLabel: t('Scene 3 · Ocean Leap', 'दृश्य 3 · समुद्र लांघना', 'Scene 3 · Lanka Ki Udaan'),
          title: t('Remembering His Own Power', 'अपनी शक्ति को पहचानना', 'Apni Taqat Yaad Aayi'),
          narration: t(
            'Standing before the giant ocean, Hanuman gently reminds himself of his hidden strength and flies across to Lanka with faith in Rama.',
            'विशाल समुद्र के किनारे खड़े होकर अपनी शक्ति याद आते ही हनुमान जी श्रीराम के नाम के साथ लंका की ओर उड़ चलते हैं।',
            'Samudra dekh kar jab unhe apni taqat yaad aayi, Ram ji ka naam lekar woh seedha Lanka ud chale.'
          ),
          subtitle: t('Believe in the strength already inside you.', 'अपने भीतर की शक्ति पर भरोसा रखो।', 'Apne andar chhupi taqat par bharosa rakho.'),
          mood: 'ocean',
          visualMotif: 'waves',
          setting: 'ocean',
          action: 'miracle',
          leftChar: 'hanuman',
          leftLabel: 'Hanuman',
          rightChar: 'none',
          speechLine: t('Jai Shri Ram!', 'जय श्री राम!', 'Jai Shri Ram!'),
          palette: { primary: '#fb923c', secondary: '#7dd3fc', bg: '#0b1e40' },
          keyTakeaway: t('Often our only obstacle is self-doubt.', 'अक्सर हमारी सबसे बड़ी बाधा अपना संदेह होता है।', 'Zyada tar rukawat hamara apna darr hota hai.'),
          durationSec: 9,
        },
        {
          sceneNumber: 4,
          chapterLabel: t('Scene 4 · Hope', 'दृश्य 4 · आशा का संदेश', 'Scene 4 · Sita Ji Ko Sandesh'),
          title: t('Delivering Courage to Sita', 'माता सीता को हिम्मत देना', 'Sita Ji Ko Himmat Aur Ring Di'),
          narration: t(
            'Finding Sita in Ashoka Vatika, Hanuman bows respectfully, hands her Rama’s ring, and gives her comforting news that help is near.',
            'अशोक वाटिका में माता सीता से मिलकर हनुमान जी उन्हें श्रीराम की अंगूठी देते हैं और भरोसा दिलाते हैं कि सब ठीक होगा।',
            'Hanuman ji Sita ji ko Ram ji ki angoothi dekar bharosa dilate hain ki ab chinta ki baat nahi hai.'
          ),
          subtitle: t('One kind messenger restores immense hope.', 'एक सच्चा संदेश बड़ी उम्मीद जगा देता है।', 'Ek saccha dost badi umeed wapas laata hai.'),
          mood: 'forest',
          visualMotif: 'lotus',
          setting: 'forest',
          action: 'blessing',
          leftChar: 'hanuman',
          leftLabel: 'Hanuman',
          rightChar: 'sita',
          rightLabel: 'Sita',
          speechLine: t('Rama is coming soon!', 'श्रीराम शीघ्र आ रहे हैं!', 'Ram ji jaldi aa rahe hain!'),
          palette: { primary: '#fb923c', secondary: '#86efac', bg: '#0f2936' },
          keyTakeaway: t('Bring hope to friends when they feel alone.', 'जब कोई अकेला महसूस करे, तो उसे उम्मीद दो।', 'Kisi mushkil dost ko himmat dena sabse bada kaam hai.'),
          durationSec: 9,
        },
        {
          sceneNumber: 5,
          chapterLabel: t('Scene 5 · Sanjeevani', 'दृश्य 5 · संजीवनी बूटी', 'Scene 5 · Poora Pahad Utha Laaye'),
          title: t('Carrying the Whole Mountain', 'पूरा पर्वत उठा लाना', 'Sanjeevani Ke Liye Parvat Le Aaye'),
          narration: t(
            'To save Lakshmana before sunrise, Hanuman isn’t sure which herb is Sanjeevani — so he lifts the entire glowing mountain and flies it straight back!',
            'सूर्योदय से पहले लक्ष्मण के प्राण बचाने के लिए जब जड़ी-बूटी समझ नहीं आई, तो हनुमान जी पूरा पर्वत ही उठा लाए!',
            'Lakshman ji ko bachane ke liye jab jadi-booti samajh nahi aayi, Hanuman ji poora chamakta pahad hi utha laaye!'
          ),
          subtitle: t('Dedication never gives up on saving a friend.', 'सच्ची सेवा कभी हार नहीं मानती।', 'Sacchi dosti kabhi haar nahi maanti.'),
          mood: 'cosmic',
          visualMotif: 'stars',
          setting: 'kailash',
          action: 'miracle',
          leftChar: 'hanuman',
          leftLabel: 'Hanuman',
          rightChar: 'rama',
          rightLabel: 'Rama',
          speechLine: t('Here is the mountain!', 'लीजिए पूरा पर्वत!', 'Ye lijiye poora parvat!'),
          palette: { primary: '#86efac', secondary: '#fb923c', bg: '#0d1b38' },
          keyTakeaway: t('Give 100% effort when someone counts on you.', 'जब कोई भरोसा करे, तो पूरी जान लगा दो।', 'Bharosa nibhaane mein apna 100% lagao.'),
          durationSec: 9,
        },
        {
          sceneNumber: 6,
          chapterLabel: t('Scene 6 · Devotion', 'दृश्य 6 · निस्वार्थ भक्ति', 'Scene 6 · Sacchi Seva'),
          title: t('Hero With a Humble Heart', 'विनम्र और निस्वार्थ सेवक', 'Taqatwar Par Sabse Humble'),
          narration: t(
            'After victory, Hanuman asks for no crown or gold — only a quiet seat near Rama, forever reminding us that humility is the highest power.',
            'विजय के बाद भी हनुमान जी न ताज मांगते हैं न धन — केवल निस्वार्थ प्रेम और सेवा चुनते हैं।',
            'Jeet ke baad bhi Hanuman ji koi crown nahi maangte — bas dil se seva aur pyaar chunte hain.'
          ),
          subtitle: t('Real heroes stay kind and humble.', 'असली वीर हमेशा विनम्र रहते हैं।', 'Asli hero hamesha humble rehta hai.'),
          mood: 'devotion',
          visualMotif: 'flame',
          setting: 'ayodhya',
          action: 'celebration',
          leftChar: 'rama',
          leftLabel: 'Rama',
          rightChar: 'hanuman',
          rightLabel: 'Hanuman',
          speechLine: t('You are like my brother!', 'तुम मेरे भाई समान हो!', 'Tum mere bhai jaise ho!'),
          palette: { primary: '#fde68a', secondary: '#fb923c', bg: '#16284d' },
          keyTakeaway: t('Help others without expecting applause.', 'बिन किसी स्वार्थ के मदद करना सबसे बड़ा गुण है।', 'Bina matlab ke madad karna sabse badi taqat hai.'),
          durationSec: 9,
        },
      ],
    };
  },
};

export function buildOfflineCartoonStory(params: {
  subjectKind: 'scripture' | 'deity' | 'compare';
  subjectId: string;
  title: string;
  sanskrit?: string;
  accentHex?: string;
  focusTopic?: string;
  language: LanguageMode;
}): StoryStoryboard {
  const { subjectKind, subjectId, title, sanskrit, accentHex = '#E8B04B', focusTopic, language } = params;
  const key = subjectId.toLowerCase();

  if (!focusTopic?.trim() && HANDCRAFTED[key]) {
    return HANDCRAFTED[key](language);
  }

  const hi = language === 'hindi';
  const hl = language === 'hinglish';
  const t = (en: string, hin: string, hgl: string) => (hi ? hin : hl ? hgl : en);

  const deity = subjectKind === 'deity' ? DEITY_CATALOG.find((d) => d.id === subjectId) : undefined;
  const scripture = subjectKind === 'scripture' ? SCRIPTURE_MAP[subjectId] : undefined;

  const mainChar = deity
    ? pickCharForDeity(`${deity.id} ${deity.name}`)
    : pickCharForDeity(`${subjectId} ${title} ${(scripture?.deitiesOrFigures || []).join(' ')}`);
  const secondaryChar: StoryCharacterArchetype =
    subjectKind === 'deity'
      ? 'devotee'
      : subjectKind === 'compare'
        ? 'rishi'
        : pickCharForDeity(scripture?.deitiesOrFigures?.[1] || 'rishi');
  const baseSetting = pickSetting(subjectId, deity?.group);

  const topicLine = focusTopic?.trim()
    ? focusTopic.trim()
    : deity?.shortSummary || scripture?.primaryFocus || title;

  const actions: StoryAction[] = ['creation', 'journey', 'teaching', 'miracle', 'blessing', 'celebration'];
  const settings: StorySetting[] = [baseSetting, 'hermitage', 'temple', 'sky', baseSetting, 'ayodhya'];

  const scenes: StoryScene[] = [0, 1, 2, 3, 4, 5].map((i) => {
    const ch = deity?.chapters?.[i % (deity.chapters.length || 1)];
    const sceneTitle = ch
      ? ch.title
      : [
          t('The Beginning', 'आरंभ', 'Shuruat'),
          t('The Journey Begins', 'यात्रा का आरंभ', 'Safar Ki Shuruat'),
          t('Core Teaching', 'मुख्य संदेश', 'Mukhya Seekh'),
          t('Turning Point', 'बड़ा मोड़', 'Bada Mod'),
          t('Divine Grace', 'दिव्य कृपा', 'Ashirwad'),
          t('Timeless Lesson', 'अमर सीख', 'Aaj Ki Seekh'),
        ][i];

    const detail = ch?.focus || topicLine;
    const narration =
      i === 0
        ? t(
            `Our animated story of ${title} begins here: ${detail}. Watch closely as light dawns across ${baseSetting}.`,
            `${title} की यह कार्टून कहानी यहां से शुरू होती है: ${detail}। आइए इस सुंदर यात्रा को देखें।`,
            `${title} ki yeh cartoon kahani yahan se shuru hoti hai: ${detail}. Chalo saath milkar poora safar dekhte hain.`
          )
        : i === 5
          ? t(
              `In the end, ${title} leaves us with one lasting gift: stay kind, steady, and true in everyday life.`,
              `अंत में ${title} हमें यही सीख देता है कि जीवन में शांत, दयालु और सत्यनिष्ठ बने रहें।`,
              `Aakhir mein ${title} hume yahi sikhata hai ki zindagi mein shaant, acche aur sacche bane raho.`
            )
          : t(
              `In this chapter of ${title}, ${detail}. Every step teaches courage, clarity, and warm respect for all.`,
              `${title} के इस भाग में ${detail}। हर कदम हमें साहस, शांति और सही रास्ता सिखाता है।`,
              `${title} ke is scene mein ${detail}. Har kadam hume himmat aur accha raasta sikhata hai.`
            );

    return {
      sceneNumber: i + 1,
      chapterLabel: t(`Scene ${i + 1}`, `दृश्य ${i + 1}`, `Scene ${i + 1}`),
      title: sceneTitle,
      narration,
      subtitle: sceneTitle.length > 52 ? `${sceneTitle.slice(0, 49)}...` : sceneTitle,
      mood: i === 3 ? 'cosmic' : i === 5 ? 'devotion' : i === 2 ? 'wisdom' : 'palace',
      visualMotif: i % 2 === 0 ? 'lotus' : 'sun',
      setting: settings[i],
      action: actions[i],
      leftChar: mainChar,
      leftLabel: title.split(' ')[0],
      rightChar: i === 0 ? 'none' : secondaryChar,
      rightLabel: i === 0 ? undefined : secondaryChar === 'rishi' ? 'Sage' : 'Seeker',
      speechLine:
        i === 0
          ? t(`Welcome to ${title}!`, `${title} में स्वागत है!`, `${title} ki kahani!`)
          : i === 5
            ? t('Live with peace & dharma!', 'शांति और धर्म से जियो!', 'Shaant raho, khush raho!')
            : undefined,
      palette: {
        primary: deity?.accentHex || accentHex,
        secondary: i % 2 === 0 ? '#7dd3fc' : '#fde68a',
        bg: '#0d1528',
      },
      keyTakeaway:
        deity?.symbols?.length
          ? `${t('Symbol reminder', 'पवित्र चिह्न', 'Symbol')}: ${deity.symbols[i % deity.symbols.length]}`
          : scripture?.tradition || t('Carry calm wisdom into daily life.', 'शांत ज्ञान को अपने जीवन में अपनाएं।', 'Shaant soch apni life mein lao.'),
      durationSec: 8,
      shlokaSnippet: i === 0 ? deity?.mantraDevanagari : undefined,
    };
  });

  return {
    subjectKind,
    subjectId,
    title,
    sanskritTitle: sanskrit || deity?.sanskrit || scripture?.sanskrit || 'कथा',
    tagline: topicLine,
    accentHex: deity?.accentHex || accentHex,
    openingQuote: deity?.mantraDevanagari || 'ॐ शान्तिः शान्तिः शान्तिः।',
    closingMoral: t(
      `${title} reminds us to live with honesty, kindness, and steady peace.`,
      `${title} हमें सत्य, दया और शांति के साथ जीना सिखाता है।`,
      `${title} hume sacchai, daya aur shanti se jeena sikhata hai.`
    ),
    isOfflineBuiltIn: true,
    scenes,
  };
}

export const HANDCRAFTED_STORY_IDS = Object.keys(HANDCRAFTED);
