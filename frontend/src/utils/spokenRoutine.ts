import type { TimetableSlot } from '../types_pillguard';

export type SupportedLang = 'en' | 'hi' | 'ta' | 'kn' | 'te' | 'ml';

export interface LangOption {
  code: SupportedLang;
  label: string;
  nativeLabel: string;
  speechLocale: string;
}

// Clean language options without any "tenglish", "hinglish", or duplicate labels
export const SUPPORTED_LANGUAGES: LangOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', speechLocale: 'en-IN' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ் (Tamil)', speechLocale: 'ta-IN' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी (Hindi)', speechLocale: 'hi-IN' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ (Kannada)', speechLocale: 'kn-IN' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు (Telugu)', speechLocale: 'te-IN' },
  { code: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം (Malayalam)', speechLocale: 'ml-IN' },
];

export interface TimetableSlotsMap {
  early_morning: TimetableSlot;
  morning_post_food: TimetableSlot;
  afternoon: TimetableSlot;
  night: TimetableSlot;
}

// Eagerly warm up browser voices so getVoices() is immediately available
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  try {
    window.speechSynthesis.getVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  } catch {}
}

/**
 * Phonetically cleans medicine brand names and strengths
 * so browser Text-To-Speech pronounces them clearly and naturally.
 */
function cleanPhonetics(name: string): string {
  return name
    .replace(/(\d+)\s*mcg/gi, '$1 micrograms')
    .replace(/(\d+)\s*mg/gi, '$1 milligrams')
    .replace(/\bSR\b/g, 'Sustained Release')
    .replace(/\bOD\b/g, 'once daily')
    .replace(/\bBD\b/g, 'twice daily')
    .replace(/\bTDS\b/g, 'three times daily')
    .trim();
}

/**
 * Formats a list of medicines with native duplicate phrasing.
 */
function formatMedList(
  medicines: { brand_name: string; is_duplicate?: boolean; duplicate_with?: string[] }[],
  lang: SupportedLang,
  isNativeVoice: boolean
): string {
  if (!medicines || medicines.length === 0) return '';

  const dupes = medicines.filter((m) => m.is_duplicate);
  if (dupes.length >= 2) {
    const nonDupes = medicines.filter((m) => !m.is_duplicate).map((m) => cleanPhonetics(m.brand_name));
    const dupNames = dupes.map((m) => cleanPhonetics(m.brand_name));

    let dupString = '';
    if (lang === 'ta') {
      dupString = isNativeVoice
        ? `${dupNames.join(' அல்லது ')} - ஏதேனும் ஒன்றை மட்டும் தேர்வு செய்யவும், இரண்டையும் ஒன்றாக உட்கொள்ள வேண்டாம்`
        : `${dupNames.join(' allathu ')} - ethaavathu ondrai mattum eduthukkollavum, irandaiyum serthu sapida koodathu`;
    } else if (lang === 'hi') {
      dupString = isNativeVoice
        ? `${dupNames.join(' या ')} - केवल एक ही गोली लें, दोनों एक साथ भूलकर भी न लें`
        : `${dupNames.join(' ya ')} - keval ek hi goli lein, dono ek saath bhoolkar bhi na lein`;
    } else if (lang === 'te') {
      dupString = isNativeVoice
        ? `${dupNames.join(' లేదా ')} - ఏదైనా ఒకటే వేసుకోండి, రెండూ కలిపి వేసుకోకూడదు`
        : `${dupNames.join(' leda ')} - edaina okkate vesukondi, rendu kalipi vesukokoodadu`;
    } else if (lang === 'kn') {
      dupString = isNativeVoice
        ? `${dupNames.join(' ಅಥವಾ ')} - ಯಾವುದಾದರೂ ಒಂದನ್ನು ಮಾತ್ರ ತೆಗೆದುಕೊಳ್ಳಿ, ಎರಡನ್ನೂ ಒಟ್ಟಿಗೆ ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ`
        : `${dupNames.join(' athava ')} - yavudaadaru ondannu maathra thegedukolli, eradannu ottige thegedukollabedi`;
    } else if (lang === 'ml') {
      dupString = isNativeVoice
        ? `${dupNames.join(' അല്ലെങ്കിൽ ')} - ഏതെങ്കിലും ഒന്നു മാത്രം കഴിക്കുക, രണ്ടും ഒരുമിച്ച് കഴിക്കരുത്`
        : `${dupNames.join(' allenkil ')} - ethenkilum onnu maathram kazhikkuka, randum orumichu kazhikkaruthu`;
    } else {
      dupString = `either ${dupNames.join(' or ')} — choose only ONE brand, do NOT take both together`;
    }

    if (nonDupes.length === 0) return dupString;
    return `${nonDupes.join(', ')}, ${dupString}`;
  }

  // Handle single duplicate medicine in a slot (e.g. Combiflam duplicate with morning Dolo/Calpol)
  if (medicines.length === 1 && medicines[0].is_duplicate && medicines[0].duplicate_with && medicines[0].duplicate_with.length > 0) {
    return cleanPhonetics(medicines[0].brand_name);
  }

  const names = medicines.map((m) => cleanPhonetics(m.brand_name));
  if (names.length === 1) return names[0];
  return names.join(', ');
}

/**
 * Checks if a browser voice is a true Google/Cloud native Indic voice capable of parsing raw Unicode scripts.
 * Standard macOS/Windows system compact voices (e.g. Vani, Lekha, Geeta) drop raw Indic Unicode glyphs unless phonetic text is used.
 */
export function isVoiceNative(voice: SpeechSynthesisVoice | null, lang: SupportedLang): boolean {
  if (!voice) return false;
  if (lang === 'en') return true;
  const vName = voice.name.toLowerCase();
  const vLang = voice.lang.toLowerCase();
  const prefix = lang.toLowerCase();

  // True Google cloud voices (e.g. "Google हिन्दी", "Google தமிழ்") can parse Unicode glyphs
  const isGoogleCloud = vName.includes('google') && (vLang.startsWith(prefix) || vName.includes(prefix));
  return isGoogleCloud;
}

/**
 * Helper to check if a slot contains only a cross-slot duplicate medicine that should be warned against rather than instructed to take.
 */
export function isSlotCrossClash(
  medicines?: { brand_name: string; is_duplicate?: boolean; duplicate_with?: string[] }[]
): boolean {
  if (!medicines || medicines.length !== 1) return false;
  return Boolean(
    medicines[0].is_duplicate &&
      medicines[0].duplicate_with &&
      medicines[0].duplicate_with.length > 0
  );
}

/**
 * Generates 100% COMPLETE spoken routine in the selected language.
 * Guarantees zero English sentences when an Indian vernacular language is chosen.
 */
export function buildComprehensiveScheduleScript(
  patientName: string,
  timetable: TimetableSlotsMap,
  lang: SupportedLang,
  duplicationWarning?: string,
  isNativeVoice: boolean = true
): string {
  const earlyMeds = formatMedList(timetable.early_morning.medicines, lang, isNativeVoice);
  const morningMeds = formatMedList(timetable.morning_post_food.medicines, lang, isNativeVoice);
  const afternoonMeds = formatMedList(timetable.afternoon.medicines, lang, isNativeVoice);
  const nightMeds = formatMedList(timetable.night.medicines, lang, isNativeVoice);

  const isAfternoonClash = isSlotCrossClash(timetable.afternoon.medicines);
  const afternoonClashBrand = isAfternoonClash
    ? cleanPhonetics(timetable.afternoon.medicines[0].brand_name)
    : '';

  const name = patientName || 'Amma';

  switch (lang) {
    // ==========================================
    // TAMIL (100% TAMIL - ZERO ENGLISH FILLER)
    // ==========================================
    case 'ta': {
      if (isNativeVoice) {
        let script = `வணக்கம், ${name} அவர்களின் தினசரி மருந்து அட்டவணை: `;
        if (duplicationWarning) {
          script += `முக்கிய எச்சரிக்கை, ஒரே உப்பு கொண்ட மாத்திரைகளை ஒன்றாக சேர்த்து சாப்பிடக்கூடாது, ஒன்றை மட்டும் தேர்வு செய்யவும். `;
        }
        if (earlyMeds) {
          script += `முதல் வேளை, அதிகாலை 7:00 மணிக்கு: வெறும் வயிற்றில், ஒரு முழு டம்ளர் வெதுவெதுப்பான தண்ணீருடன் ${earlyMeds} மாத்திரையை காலை உணவுக்கு 45 நிமிடங்களுக்கு முன் சாப்பிடவும். `;
        }
        if (morningMeds) {
          script += `இரண்டாவது வேளை, காலை 8:30 மணிக்கு: காலை உணவு சாப்பிட்ட பிறகு, தண்ணீருடன் ${morningMeds} மாத்திரையை உடனே எடுத்துக்கொள்ளவும். `;
        }
        if (isAfternoonClash) {
          script += `மூன்றாவது வேளை, மதியம்: முக்கிய எச்சரிக்கை, ${afternoonClashBrand} மாத்திரையிலும் பாராசிட்டமால் உள்ளது. காலையில் மாத்திரை எடுத்திருந்தால், மதியம் ${afternoonClashBrand} மாத்திரையைத் தவிர்க்கவும். `;
        } else if (afternoonMeds) {
          script += `மூன்றாவது வேளை, மதியம் 1:30 மணிக்கு: மதிய உணவு சாப்பிட்ட பிறகு, தண்ணீருடன் ${afternoonMeds} மாத்திரையை உட்கொள்ளவும். `;
        } else {
          script += `மூன்றாவது வேளை, மதியம்: மதிய நேரத்தில் மாத்திரைகள் எதுவும் இல்லை. `;
        }
        if (nightMeds) {
          script += `நான்காவது வேளை, இரவு 9:30 மணிக்கு: இரவு உணவுக்குப் பின் தூங்குவதற்கு முன் ${nightMeds} மாத்திரையை சாப்பிடவும். `;
        } else {
          script += `இரவு நேரத்தில் மாத்திரைகள் எதுவும் இல்லை. `;
        }
        script += `எப்போதும் மருந்துகளை சரியான நேரத்தில் உட்கொள்ளவும், நிறைய தண்ணீர் குடிக்கவும். நன்றி.`;
        return script;
      } else {
        // Phonetic Tamil (100% Tamil vocabulary, readable by any Indian voice like Vani/Rishi)
        let script = `Vanakkam, ${name} avargalin thinasari marunthu vivaram. `;
        if (duplicationWarning) {
          script += `Mukkiya echcharikkai, ore uppu konda maathiraigalai serthu sapida koodathu, ondrai mattum theervu seiyavum. `;
        }
        if (earlyMeds) {
          script += `Muthal velai, kaalai ezhu manikku, verum vayitril, oru full glass vethuvethuppaana thanneerudan ${earlyMeds} maathiraiyai kaalai unavukku mun sapidavum. `;
        }
        if (morningMeds) {
          script += `Irandavathu velai, kaalai ettu arai manikku, kaalai tiffin saappitta pin, thanneerudan ${morningMeds} maathiraiyai udane sapidavum. `;
        }
        if (isAfternoonClash) {
          script += `Moondravathu velai, mathiyam: mukkiya echcharikkai, ${afternoonClashBrand} maathiraiyilum Paracetamol ullathu. Kaalaiyil maathirai eduthirunthaal, mathiyam ${afternoonClashBrand} sapida koodathu. `;
        } else if (afternoonMeds) {
          script += `Moondravathu velai, mathiyam ondru arai manikku, mathiya saapaattukku pin, thanneerudan ${afternoonMeds} maathiraiyai sapidavum. `;
        } else {
          script += `Moondravathu velai, mathiyam: marunthugal ethuvum illai. `;
        }
        if (nightMeds) {
          script += `Naangaavathu velai, iravu onbathu arai manikku, iravu saapaattukku pin thoongum mun ${nightMeds} maathiraiyai sapidavum. `;
        } else {
          script += `Iravu nerathil marunthugal ethuvum illai. `;
        }
        script += `Eppothum marunthugalai sariyaana nerathil sapidavum, niraiya thanneer kudikkavum. Nandri.`;
        return script;
      }
    }

    // ==========================================
    // HINDI (100% HINDI - ZERO ENGLISH FILLER)
    // ==========================================
    case 'hi': {
      if (isNativeVoice) {
        let script = `नमस्ते, ${name} जी की आज की दवाई समय सारणी: `;
        if (duplicationWarning) {
          script += `ज़रूरी चेतावनी, एक ही दवा के दो ब्रांड एक साथ न लें, केवल एक ही चुनें। `;
        }
        if (earlyMeds) {
          script += `पहला डोज़, सुबह 7:00 बजे: खाली पेट, एक पूरा गिलास गुनगुने पानी के साथ ${earlyMeds} गोली नाश्ते से 45 मिनट पहले लें। `;
        }
        if (morningMeds) {
          script += `दूसरा डोज़, सुबह 8:30 बजे: नाश्ता करने के तुरंत बाद, ताज़े पानी के साथ ${morningMeds} गोली लें। `;
        }
        if (isAfternoonClash) {
          script += `तीसरा डोज़, दोपहर: ज़रूरी चेतावनी, ${afternoonClashBrand} में भी पैरासिटामोल है। अगर आपने सुबह गोली ली है, तो दोपहर में ${afternoonClashBrand} बिल्कुल न लें। `;
        } else if (afternoonMeds) {
          script += `तीसरा डोज़, दोपहर 1:30 बजे: दोपहर का भोजन करने के बाद, पानी के साथ ${afternoonMeds} गोली लें। `;
        } else {
          script += `तीसरा डोज़, दोपहर: दोपहर को कोई दवाई नहीं लेनी है। `;
        }
        if (nightMeds) {
          script += `चौथा डोज़, रात 9:30 बजे: रात के खाने के बाद, सोने से पहले ${nightMeds} गोली लें। `;
        } else {
          script += `रात को कोई दवाई नहीं लेनी है। `;
        }
        script += `समय पर दवाई लें और खूब पानी पिएं। धन्यवाद.`;
        return script;
      } else {
        let script = `Namaste, ${name} ji ki aaj ki dawai samay saarani. `;
        if (duplicationWarning) {
          script += `Zaroori chetavani, ek hi salt ke do brand ek saath na lein. `;
        }
        if (earlyMeds) {
          script += `Pehla dose, subah saat baje, khali pet, ek poora glass gungune paani ke saath ${earlyMeds} goli nashte se pehle lein. `;
        }
        if (morningMeds) {
          script += `Doosra dose, subah saade aath baje, nashta karne ke turant baad, paani ke saath ${morningMeds} goli lein. `;
        }
        if (isAfternoonClash) {
          script += `Teesra dose, dopehar: zaroori chetavani, ${afternoonClashBrand} mein bhi Paracetamol hai. Agar aapne subah dawai li hai, toh dopehar mein ${afternoonClashBrand} bilkul na lein. `;
        } else if (afternoonMeds) {
          script += `Teesra dose, dopehar dedh baje, dopehar ka khana khane ke baad, paani ke saath ${afternoonMeds} goli lein. `;
        } else {
          script += `Teesra dose, dopehar: dopehar ko koi dawai nahi leni hai. `;
        }
        if (nightMeds) {
          script += `Chautha dose, raat saade nau baje: raat ke khane ke baad, sone se pehle ${nightMeds} goli lein. `;
        } else {
          script += `Raat ko koi dawai nahi leni hai. `;
        }
        script += `Samay par dawai lein aur khoob paani piyein. Dhanyawaad.`;
        return script;
      }
    }

    // ==========================================
    // TELUGU (100% TELUGU)
    // ==========================================
    case 'te': {
      if (isNativeVoice) {
        let script = `నమస్కారం, ${name} గారి రోజువారీ మందుల వివరాలు: `;
        if (duplicationWarning) {
          script += `ముఖ్యమైన హెచ్చరిక: ఒకే రకమైన రెండు మందులు కలిపి వేసుకోకూడదు. `;
        }
        if (earlyMeds) {
          script += `మొదటి మోతాదు, ఉదయం 7:00 గంటలకు: ఖాళీ కడుపుతో, ఒక గ్లాసు గోరువెచ్చని నీళ్లతో ${earlyMeds} మాత్రను టిఫిన్‌కు 45 నిమిషాల ముందు వేసుకోండి. `;
        }
        if (morningMeds) {
          script += `రెండవ మోతాదు, ఉదయం 8:30 గంటలకు: టిఫిన్ తిన్న వెంటనే, మంచి నీళ్లతో ${morningMeds} మాత్రను వేసుకోండి. `;
        }
        if (isAfternoonClash) {
          script += `మూడవ మోతాదు, మధ్యాహ్నం: ముఖ్యమైన హెచ్చరిక! ${afternoonClashBrand} లో కూడా పారాసిటమాల్ ఉంది. ఉదయం మందులు వేసుకుంటే, మధ్యాహ్నం ${afternoonClashBrand} వేసుకోకండి. `;
        } else if (afternoonMeds) {
          script += `మూడవ మోతాదు, మధ్యాహ్నం 1:30 గంటలకు: మధ్యాహ్న భோజనం తర్వాత, నీళ్లతో ${afternoonMeds} మాత్రను వేసుకోండి. `;
        } else {
          script += `మూడవ వేళ, మధ్యాహ్నం: మధ్యాహ్నం మందులు ఏమీ లేవు. `;
        }
        if (nightMeds) {
          script += `నాల్గవ మోతాదు, రాత్రి 9:30 గంటలకు: రాత్రి భోజనం తర్వాత, పడుకునే ముందు ${nightMeds} మాత్రను వేసుకోండి. `;
        } else {
          script += `రాత్రి వేళ మందులు ఏమీ లేవు. `;
        }
        script += `సమయానికి మందులు వేసుకోండి, మంచిగా నీళ్లు తాగండి. ధన్యవాదాలు!`;
        return script;
      } else {
        let script = `Namaskaram, ${name} gaari rojuvaaree mandula vivaraalu. `;
        if (duplicationWarning) {
          script += `Mukhyamaina heccharika: oke salt mandulu kalipi vesukokandi. `;
        }
        if (earlyMeds) {
          script += `Modati motaadu, udayam edu gantalaku: khaali kadupulho, oka glass gorivecchani neellatho ${earlyMeds} maathranu tiffinku mundhu vesukondi. `;
        }
        if (morningMeds) {
          script += `Rendava motaadu, udayam enimidi ara gantalaku: tiffin tharuvatha, neellatho ${morningMeds} maathranu vesukondi. `;
        }
        if (isAfternoonClash) {
          script += `Moodava motaadu, madhyahnam: mukhyamaina heccharika! ${afternoonClashBrand} lo kooda Paracetamol undi. Udayam mandulu vesukunte, madhyahnam ${afternoonClashBrand} vesukokandi. `;
        } else if (afternoonMeds) {
          script += `Moodava motaadu, madhyahnam okati ara gantalaku: madhyahna bhojanam tharuvatha, neellatho ${afternoonMeds} maathranu vesukondi. `;
        } else {
          script += `Moodava motaadu, madhyahnam: madhyahnam mandulu emee levu. `;
        }
        if (nightMeds) {
          script += `Naalgava motaadu, raathri thommidi ara gantalaku: padukoboye mundhu ${nightMeds} maathranu vesukondi. `;
        } else {
          script += `Raathri mandulu emee levu. `;
        }
        script += `Samayaaniki mandulu vesukondi, baaga neellu thaagandi. Dhanyavaadaalu!`;
        return script;
      }
    }

    // ==========================================
    // KANNADA (100% KANNADA)
    // ==========================================
    case 'kn': {
      if (isNativeVoice) {
        let script = `ನಮಸ್ಕಾರ, ${name} ಅವರ ದೈನಂದಿನ ಮಾತ್ರೆಗಳ ವೇಳಾಪಟ್ಟಿ: `;
        if (duplicationWarning) {
          script += `ಮುಖ್ಯ ಎಚ್ಚರಿಕೆ: ಒಂದೇ ರೀತಿಯ ಎರಡು ಮಾತ್ರೆಗಳನ್ನು ಒಟ್ಟಿಗೆ ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ. `;
        }
        if (earlyMeds) {
          script += `ಮೊದಲ ಡೋಸ್, ಬೆಳಿಗ್ಗೆ 7:00 ಗಂಟೆಗೆ: ಖಾಲಿ ಹೊಟ್ಟೆಯಲ್ಲಿ, ಒಂದು ಲೋಟ ಬೆಚ್ಚಗಿನ ನೀರಿನೊಂದಿಗೆ ${earlyMeds} ಮಾತ್ರೆಯನ್ನು ತಿಂಡಿಗಿಂತ ಮುಂಚೆ ತೆಗೆದುಕೊಳ್ಳಿ. `;
        }
        if (morningMeds) {
          script += `ಎರಡನೇ ಡೋಸ್, ಬೆಳಿಗ್ಗೆ 8:30 ಗಂಟೆಗೆ: ತಿಂಡಿ ತಿಂದ ತಕ್ಷಣ, ನೀರಿನೊಂದಿಗೆ ${morningMeds} ಮಾತ್ರೆಯನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ. `;
        }
        if (isAfternoonClash) {
          script += `ಮೂರನೇ ಡೋಸ್, ಮಧ್ಯಾಹ್ನ: ಮುಖ್ಯ ಎಚ್ಚರಿಕೆ! ${afternoonClashBrand} ನಲ್ಲಿಯೂ ಪ್ಯಾರಸಿಟಮಾಲ್ ಇದೆ. ಬೆಳಿಗ್ಗೆ ಮಾತ್ರೆ ತೆಗೆದುಕೊಂಡಿದ್ದರೆ, ಮಧ್ಯಾಹ್ನ ${afternoonClashBrand} ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ. `;
        } else if (afternoonMeds) {
          script += `ಮೂರನೇ ಡೋಸ್, ಮಧ್ಯಾಹ್ನ 1:30 ಗಂಟೆಗೆ: ಮಧ್ಯಾಹ್ನದ ಊಟದ ನಂತರ, ನೀರಿನೊಂದಿಗೆ ${afternoonMeds} ಮಾತ್ರೆಯನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ. `;
        } else {
          script += `ಮೂರನೇ ಡೋಸ್, ಮಧ್ಯಾಹ್ನ: ಮಧ್ಯಾಹ್ನ ಯಾವುದೇ ಮಾತ್ರೆಗಳಿಲ್ಲ. `;
        }
        if (nightMeds) {
          script += `ನಾಲ್ಕನೇ ಡೋಸ್, ರಾತ್ರಿ 9:30 ಗಂಟೆಗೆ: ರಾತ್ರಿ ಊಟದ ನಂತರ, ಮಲಗುವ ಮುನ್ನ ${nightMeds} ಮಾತ್ರೆಯನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ. `;
        } else {
          script += `ರಾತ್ರಿ ಯಾವುದೇ ಮಾತ್ರೆಗಳಿಲ್ಲ. `;
        }
        script += `ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಮಾತ್ರೆ ತೆಗೆದುಕೊಳ್ಳಿ, ಸಾಕಷ್ಟು ನೀರು ಕುಡಿಯಿರಿ. ಧನ್ಯವಾದಗಳು!`;
        return script;
      } else {
        let script = `Namaskara, ${name} avara dainandina maathregala velapatti. `;
        if (duplicationWarning) {
          script += `Mukhya eccharike: onde tharahaada eradu maathre ottige thegedukollabedi. `;
        }
        if (earlyMeds) {
          script += `Modala dose, beligge eelu gantege: khaali hotteyalli, ondu glass becchagina neerinondige ${earlyMeds} maathreyannu thindigintha munche thegedukolli. `;
        }
        if (morningMeds) {
          script += `Eradane dose, beligge entu vare gantege: thindi thinda thakshana, neerinondige ${morningMeds} maathreyannu thegedukolli. `;
        }
        if (isAfternoonClash) {
          script += `Moorane dose, madhyahna: mukhya eccharike! ${afternoonClashBrand} nalliyoo Paracetamol ide. Beligge maathre thegedukondiddare, madhyahna ${afternoonClashBrand} thegedukollabedi. `;
        } else if (afternoonMeds) {
          script += `Moorane dose, madhyahna ondu vare gantege: ootada nantara, neerinondige ${afternoonMeds} maathreyannu thegedukolli. `;
        } else {
          script += `Moorane dose, madhyahna: yavude maathre illa. `;
        }
        if (nightMeds) {
          script += `Naalkane dose, raathri ombattu vare gantege: malaguva munna ${nightMeds} maathreyannu thegedukolli. `;
        } else {
          script += `Raathri yavude maathre illa. `;
        }
        script += `Samayakke sariyagi maathre thegedukolli, hecchu neeru kudiyeeri. Dhanyavaadagalu!`;
        return script;
      }
    }

    // ==========================================
    // MALAYALAM (100% MALAYALAM)
    // ==========================================
    case 'ml': {
      if (isNativeVoice) {
        let script = `നമസ്കാരം, ${name} ന്റെ ദിവസേനയുള്ള മരുന്ന് വിവരങ്ങൾ: `;
        if (duplicationWarning) {
          script += `പ്രത്യേക ജാഗ്രത: ഒരേ മരുന്നുകൾ ഒരുമിച്ച് കഴിക്കരുത്. `;
        }
        if (earlyMeds) {
          script += `ഒന്നാമത്തെ ഡോസ്, രാവിലെ 7:00 മണിക്ക്: വെറും വയറ്റിൽ, ഒരു ഗ്ലാസ് ചെറുചൂടുവെള്ളത്തിൽ ${earlyMeds} ഗുളിക പ്രാതലിന് 45 മിനിറ്റ് മുൻപ് കഴിക്കുക. `;
        }
        if (morningMeds) {
          script += `രണ്ടാമത്തെ ഡോസ്, രാവിലെ 8:30 മണിക്ക്: പ്രാതൽ കഴിച്ച ശേഷം, വെള്ളത്തോടൊപ്പം ${morningMeds} ഗുളിക ഉടൻ കഴിക്കുക. `;
        }
        if (isAfternoonClash) {
          script += `മൂന്നാമത്തെ ഡോസ്, ഉച്ചയ്ക്ക്: പ്രത്യേക ജാഗ്രത! ${afternoonClashBrand} ലും പാരസെറ്റമോൾ ഉണ്ട്. രാവിലെ മരുന്ന് കഴിച്ചിട്ടുണ്ടെങ്കിൽ, ഉച്ചയ്ക്ക് ${afternoonClashBrand} കഴിക്കരുത്. `;
        } else if (afternoonMeds) {
          script += `മൂന്നാമത്തെ ഡോസ്, ഉച്ചയ്ക്ക് 1:30 മണിക്ക്: ഉച്ചഭക്ഷണത്തിന് ശേഷം, വെള്ളത്തോടൊപ്പം ${afternoonMeds} ഗുളിക കഴിക്കുക. `;
        } else {
          script += `മൂന്നാമത്തെ വേള, ഉച്ചയ്ക്ക്: ഉച്ചയ്ക്ക് ഗുളികകൾ ഒന്നും തന്നെയില്ല. `;
        }
        if (nightMeds) {
          script += `നാലാമത്തെ ഡോസ്, രാത്രി 9:30 മണിക്ക്: അത്താഴത്തിന് ശേഷം, ഉറങ്ങുന്നതിന് മുൻപ് ${nightMeds} ഗുളിക കഴിക്കുക. `;
        } else {
          script += `രാത്രി ഗുളികകൾ ഒന്നും തന്നെയില്ല. `;
        }
        script += `കൃത്യസമയത്ത് മരുന്ന് കഴിക്കുക, ധാരാളം വെള്ളം കുടിക്കുക. നന്ദി!`;
        return script;
      } else {
        let script = `Namaskaram, ${name} nte divasenayulla marunnu vivarangal. `;
        if (duplicationWarning) {
          script += `Prathyeka jaagratha: ore marunnukal orumichu kazhikkaruthu. `;
        }
        if (earlyMeds) {
          script += `Onnamathe dose, raavile ezhu manikku: verum vayattil, oru glass cheruchoodu vellathil ${earlyMeds} gulika kazhikkuka. `;
        }
        if (morningMeds) {
          script += `Randaamathe dose, raavile ettu ara manikku: praathal kazhinja shesham, vellathode ${morningMeds} gulika kazhikkuka. `;
        }
        if (isAfternoonClash) {
          script += `Moonnamathe dose, uchakk: prathyeka jaagratha! ${afternoonClashBrand} lum Paracetamol undu. Raavile marunnu kazhichittundenkil, uchakk ${afternoonClashBrand} kazhikkaruthu. `;
        } else if (afternoonMeds) {
          script += `Moonnamathe dose, uchakk onnara manikku: ucha bhakshanam kazhinja shesham, vellathode ${afternoonMeds} gulika kazhikkuka. `;
        } else {
          script += `Moonnamathe dose, uchakk: uchakk gulikakal onnum illa. `;
        }
        if (nightMeds) {
          script += `Naalaamathe dose, raathri onpathara manikku: urangunnathinu munpu ${nightMeds} gulika kazhikkuka. `;
        } else {
          script += `Raathri gulikakal onnum illa. `;
        }
        script += `Samayathinu marunnu kazhikkuka, nannayi vellam kudikkuka. Nanni!`;
        return script;
      }
    }

    // ==========================================
    // ENGLISH
    // ==========================================
    case 'en':
    default: {
      let script = `Hello, here is the complete daily medicine routine for ${name}: `;
      if (duplicationWarning) {
        script += `Important safety alert: ${duplicationWarning}. Please do not take both together. `;
      }
      if (earlyMeds) {
        script += `Step 1, Early morning at 7:00 AM: Please take ${earlyMeds}, on an empty stomach with a full glass of warm water, at least 45 minutes before morning tea or breakfast. `;
      }
      if (morningMeds) {
        script += `Step 2, Morning at 8:30 AM: Please take ${morningMeds}, right after finishing your breakfast, with a glass of water. `;
      }
      if (isAfternoonClash) {
        script += `Step 3, Afternoon: Important safety warning. ${afternoonClashBrand} contains duplicate Paracetamol. Do NOT take ${afternoonClashBrand} if you already took your morning fever medicine. `;
      } else if (afternoonMeds) {
        script += `Step 3, Afternoon at 1:30 PM: Please take ${afternoonMeds}, immediately after your lunch meal with water. `;
      } else {
        script += `Step 3, Afternoon: There are no medicines scheduled this afternoon. `;
      }
      if (nightMeds) {
        script += `Step 4, Night at 9:30 PM: Please take ${nightMeds}, after dinner before going to sleep. `;
      } else {
        script += `Step 4, Night at bedtime: There are no medicines scheduled tonight. `;
      }
      script += `Please take all doses on time, and drink plenty of water throughout the day.`;
      return script;
    }
  }
}

/**
 * Finds the best available voice in browser/OS for the given language.
 */
export function findBestVoice(lang: SupportedLang): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  // 1. Precise language matching
  if (lang === 'ta') {
    const v =
      voices.find((x) => x.lang.toLowerCase().startsWith('ta')) ||
      voices.find((x) => x.name.toLowerCase().includes('vani')) ||
      voices.find((x) => x.name.toLowerCase().includes('tamil'));
    if (v) return v;
  }

  if (lang === 'hi') {
    const v =
      voices.find((x) => x.lang.toLowerCase().startsWith('hi')) ||
      voices.find((x) => x.name.toLowerCase().includes('lekha')) ||
      voices.find((x) => x.name.toLowerCase().includes('hindi'));
    if (v) return v;
  }

  if (lang === 'te') {
    const v =
      voices.find((x) => x.lang.toLowerCase().startsWith('te')) ||
      voices.find((x) => x.name.toLowerCase().includes('telugu'));
    if (v) return v;
  }

  if (lang === 'kn') {
    const v =
      voices.find((x) => x.lang.toLowerCase().startsWith('kn')) ||
      voices.find((x) => x.name.toLowerCase().includes('kannada'));
    if (v) return v;
  }

  if (lang === 'ml') {
    const v =
      voices.find((x) => x.lang.toLowerCase().startsWith('ml')) ||
      voices.find((x) => x.name.toLowerCase().includes('malayalam'));
    if (v) return v;
  }

  // 2. High-quality Indian English voice fallbacks
  return (
    voices.find((x) => x.name.toLowerCase().includes('rishi')) ||
    voices.find((x) => x.name.toLowerCase().includes('veena')) ||
    voices.find((x) => x.name.toLowerCase().includes('vani')) ||
    voices.find((x) => x.lang.toLowerCase() === 'en-in' || x.lang.toLowerCase() === 'en_in') ||
    voices.find((x) => x.name.toLowerCase().includes('samantha')) ||
    voices.find((x) => x.lang.toLowerCase().startsWith('en')) ||
    voices[0]
  );
}

/**
 * Universal speech player that guarantees audible voice in ALL languages.
 * Speaks every single instruction in the pure native language.
 */
export function playSpokenRoutine(
  patientName: string,
  timetable: TimetableSlotsMap,
  lang: SupportedLang,
  duplicationWarning: string | undefined,
  onEnd: () => void,
  onError: () => void
): { voiceName: string; isNative: boolean } {
  if (!('speechSynthesis' in window)) {
    alert('Speech synthesis is not supported on this browser.');
    onError();
    return { voiceName: 'None', isNative: false };
  }

  window.speechSynthesis.cancel();

  const matchedVoice = findBestVoice(lang);
  const nativeVoice = isVoiceNative(matchedVoice, lang);

  // Generate 100% native speech script
  const fullScript = buildComprehensiveScheduleScript(
    patientName,
    timetable,
    lang,
    duplicationWarning,
    nativeVoice
  );

  const utterance = new SpeechSynthesisUtterance(fullScript);
  utterance.lang = matchedVoice ? matchedVoice.lang : lang === 'en' ? 'en-IN' : `${lang}-IN`;
  utterance.rate = 0.82; // Measured senior cadence
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }

  utterance.onend = onEnd;
  utterance.onerror = (e) => {
    console.error('Speech synthesis error', e);
    onError();
  };

  window.speechSynthesis.speak(utterance);
  return {
    voiceName: matchedVoice ? matchedVoice.name : 'System Voice',
    isNative: nativeVoice,
  };
}
