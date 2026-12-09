import type { CaptionSegment, CaptionWord, LanguageMode } from '@/types/caption';

const HINGLISH_WORD_MAP: Record<string, string> = {
  'गाइज़': 'guys',
  'गाइज': 'guys',
  'दोस्तों': 'doston',
  'भाई': 'bhai',
  'आज': 'aaj',
  'मैं': 'main',
  'हम': 'hum',
  'आप': 'aap',
  'आपको': 'aapko',
  'तुम': 'tum',
  'तुम्हें': 'tumhe',
  'यह': 'yeh',
  'ये': 'ye',
  'वह': 'woh',
  'वो': 'wo',
  'एक': 'ek',
  'दो': 'do',
  'तीन': 'teen',
  'और': 'aur',
  'भी': 'bhi',
  'तो': 'toh',
  'ही': 'hi',
  'पर': 'par',
  'में': 'mein',
  'से': 'se',
  'को': 'ko',
  'का': 'ka',
  'की': 'ki',
  'के': 'ke',
  'ने': 'ne',
  'है': 'hai',
  'हैं': 'hain',
  'हूँ': 'hoon',
  'हूं': 'hoon',
  'था': 'tha',
  'थी': 'thi',
  'थे': 'the',
  'हो': 'ho',
  'गया': 'gaya',
  'गयी': 'gayi',
  'गई': 'gayi',
  'गए': 'gaye',
  'कर': 'kar',
  'करना': 'karna',
  'करने': 'karne',
  'करते': 'karte',
  'करता': 'karta',
  'करती': 'karti',
  'रहा': 'raha',
  'रही': 'rahi',
  'रहे': 'rahe',
  'वाला': 'wala',
  'वाली': 'wali',
  'वाले': 'wale',
  'दिखाने': 'dikhane',
  'बताने': 'batane',
  'सीखने': 'seekhne',
  'देखो': 'dekho',
  'देखिए': 'dekhiye',
  'सुनो': 'suno',
  'समझो': 'samjho',
  'क्या': 'kya',
  'कैसे': 'kaise',
  'क्यों': 'kyun',
  'क्योंकि': 'kyunki',
  'कब': 'kab',
  'कहाँ': 'kahan',
  'कहां': 'kahan',
  'कौन': 'kaun',
  'जब': 'jab',
  'तब': 'tab',
  'अगर': 'agar',
  'लेकिन': 'lekin',
  'मगर': 'magar',
  'नहीं': 'nahi',
  'मत': 'mat',
  'हाँ': 'haan',
  'हां': 'haan',
  'बहुत': 'bahut',
  'ज्यादा': 'zyada',
  'ज़्यादा': 'zyada',
  'कम': 'kam',
  'अच्छा': 'accha',
  'बढ़िया': 'badhiya',
  'कमाल': 'kamaal',
  'जबरदस्त': 'zabardast',
  'ज़बरदस्त': 'zabardast',
  'मेरा': 'mera',
  'मेरी': 'meri',
  'मेरे': 'mere',
  'हमारा': 'hamara',
  'हमारी': 'hamari',
  'हमारे': 'hamare',
  'तुम्हारा': 'tumhara',
  'आपका': 'aapka',
  'आपकी': 'aapki',
  'आपके': 'aapke',
  'इसका': 'iska',
  'इसके': 'iske',
  'उसका': 'uska',
  'उसके': 'uske',
  'साथ': 'saath',
  'लिए': 'liye',
  'बारे': 'baare',
  'वीडियो': 'video',
  'चैनल': 'channel',
  'सब्सक्राइब': 'subscribe',
  'लाइक': 'like',
  'शेयर': 'share',
  'कमेंट': 'comment',
  'टूल': 'tool',
  'ऐप': 'app',
  'एआई': 'AI',
  'अमेज़िंग': 'amazing',
  'अमेजिंग': 'amazing',
  'कैप्शन': 'caption',
  'कैप्शंस': 'captions',
};

const INDEPENDENT_VOWELS: Record<string, string> = {
  'अ': 'a',
  'आ': 'aa',
  'इ': 'i',
  'ई': 'ee',
  'उ': 'u',
  'ऊ': 'oo',
  'ऋ': 'ri',
  'ए': 'e',
  'ऐ': 'ai',
  'ओ': 'o',
  'औ': 'au',
  'ऑ': 'o',
  'ऍ': 'e',
};

const VOWEL_SIGNS: Record<string, string> = {
  'ा': 'aa',
  'ि': 'i',
  'ी': 'ee',
  'ु': 'u',
  'ू': 'oo',
  'ृ': 'ri',
  'े': 'e',
  'ै': 'ai',
  'ो': 'o',
  'ौ': 'au',
  'ॉ': 'o',
  'ॅ': 'e',
};

const CONSONANTS: Record<string, string> = {
  'क': 'k',
  'ख': 'kh',
  'ग': 'g',
  'घ': 'gh',
  'ङ': 'ng',
  'च': 'ch',
  'छ': 'chh',
  'ज': 'j',
  'झ': 'jh',
  'ञ': 'ny',
  'ट': 't',
  'ठ': 'th',
  'ड': 'd',
  'ढ': 'dh',
  'ण': 'n',
  'त': 't',
  'थ': 'th',
  'द': 'd',
  'ध': 'dh',
  'न': 'n',
  'प': 'p',
  'फ': 'ph',
  'ब': 'b',
  'भ': 'bh',
  'म': 'm',
  'य': 'y',
  'र': 'r',
  'ल': 'l',
  'व': 'v',
  'श': 'sh',
  'ष': 'sh',
  'स': 's',
  'ह': 'h',
  'क्ष': 'ksh',
  'त्र': 'tr',
  'ज्ञ': 'gy',
  'क़': 'q',
  'ख़': 'kh',
  'ग़': 'gh',
  'ज़': 'z',
  'ड़': 'r',
  'ढ़': 'rh',
  'फ़': 'f',
  'य़': 'y',
};

const HALANT = '्';
const NUKTA = '़';
const ANUSVARA = 'ं';
const CHANDRABINDU = 'ँ';
const VISARGA = 'ः';
const DANDA = '।';
const DOUBLE_DANDA = '॥';

const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
};

export function containsDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

/**
 * Transliterates a single Devanagari word into natural conversational Roman Hinglish.
 */
function transliterateDevanagariWord(word: string): string {
  const normalized = word.normalize('NFC');
  if (HINGLISH_WORD_MAP[normalized]) {
    return HINGLISH_WORD_MAP[normalized];
  }

  let out = '';
  const chars = Array.from(normalized);
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];

    if (DEVANAGARI_DIGITS[ch]) {
      out += DEVANAGARI_DIGITS[ch];
      continue;
    }
    if (ch === DANDA || ch === DOUBLE_DANDA) {
      out += '.';
      continue;
    }
    if (INDEPENDENT_VOWELS[ch]) {
      out += INDEPENDENT_VOWELS[ch];
      continue;
    }
    if (ch === ANUSVARA || ch === CHANDRABINDU) {
      out += 'n';
      continue;
    }
    if (ch === VISARGA) {
      out += 'h';
      continue;
    }

    // Check consonant (+ optional nukta)
    let baseConsonant = ch;
    if (chars[i + 1] === NUKTA && CONSONANTS[ch + NUKTA]) {
      baseConsonant = ch + NUKTA;
      i++;
    }

    const mapped = CONSONANTS[baseConsonant];
    if (!mapped) {
      if (!VOWEL_SIGNS[ch] && ch !== HALANT && ch !== NUKTA) {
        out += ch;
      }
      continue;
    }

    out += mapped;
    const next = chars[i + 1];

    if (next === HALANT) {
      // Virama suppresses inherent schwa
      i++;
      continue;
    }

    if (next && VOWEL_SIGNS[next]) {
      out += VOWEL_SIGNS[next];
      i++;
      continue;
    }

    // Inherent 'a' schwa rule: omit trailing schwa at word end unless single-consonant or nasalized
    const isLastChar = i === chars.length - 1;
    if (!isLastChar) {
      out += 'a';
    }
  }

  return out;
}

/**
 * Converts Devanagari tokens in a sentence to Roman Hinglish while preserving English words & punctuation.
 */
export function devanagariToRomanHinglish(text: string): string {
  if (!containsDevanagari(text)) {
    return cleanSpacing(text);
  }

  const tokens = text.split(/(\s+)/);
  const converted = tokens.map((token) => {
    if (!token || /^\s+$/.test(token) || !containsDevanagari(token)) {
      return token;
    }

    // Separate leading/trailing punctuation around the Devanagari token
    const match = token.match(/^([^\u0900-\u097F\w]*)([\u0900-\u097F]+)([^\u0900-\u097F\w]*)$/);
    if (!match) {
      return token.replace(/[\u0900-\u097F]+/g, (segment) => transliterateDevanagariWord(segment));
    }

    const [, prefix, core, suffix] = match;
    const normalizedSuffix = suffix.replace(/।+/g, '.');
    return `${prefix}${transliterateDevanagariWord(core)}${normalizedSuffix}`;
  });

  return cleanSpacing(converted.join(''));
}

function cleanSpacing(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.!?;:।])/g, '$1')
    .trim();
}

export function formatEnglishCaption(text: string): string {
  const cleaned = cleanSpacing(text).replace(/\bi\b/g, 'I');
  if (!cleaned) return '';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function formatHindiDevanagari(text: string): string {
  return cleanSpacing(text);
}

export function formatTextForLanguage(text: string, language: LanguageMode): string {
  switch (language) {
    case 'hinglish':
      return devanagariToRomanHinglish(text);
    case 'hindi':
      return formatHindiDevanagari(text);
    case 'english':
      return formatEnglishCaption(text);
  }
}

/**
 * Applies language-appropriate script preservation/formatting across segments and words.
 */
export function applyLanguagePostProcessing(
  segments: CaptionSegment[],
  language: LanguageMode,
): CaptionSegment[] {
  return segments.map((seg, segIdx) => {
    const words: CaptionWord[] = seg.words.map((w, wIdx) => ({
      ...w,
      id: w.id || `seg-${segIdx}-w-${wIdx}`,
      text: formatTextForLanguage(w.text, language),
    }));

    const joined =
      words.length > 0
        ? cleanSpacing(words.map((w) => w.text).join(' '))
        : formatTextForLanguage(seg.text, language);

    return {
      ...seg,
      text: joined,
      words,
    };
  });
}

/**
 * Re-chunks existing segments to match wordsPerLine and maxCharsPerLine without losing word timestamps.
 */
export function resegmentCaptions(
  segments: CaptionSegment[],
  wordsPerLine: number,
  maxCharsPerLine: number,
): CaptionSegment[] {
  const maxWords = Math.max(1, wordsPerLine);
  const maxChars = Math.max(8, maxCharsPerLine);
  const nextSegments: CaptionSegment[] = [];

  for (const seg of segments) {
    const sourceWords =
      seg.words.length > 0
        ? seg.words
        : seg.text
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .map((t, idx, arr) => {
              const step = Math.max(0.05, (seg.end - seg.start) / arr.length);
              return {
                id: `${seg.id}-w-${idx}`,
                text: t,
                start: Number((seg.start + idx * step).toFixed(3)),
                end: Number((seg.start + (idx + 1) * step).toFixed(3)),
              };
            });

    if (sourceWords.length === 0) continue;

    let bucket: CaptionWord[] = [];
    let charCount = 0;

    const pushBucket = () => {
      if (bucket.length === 0) return;
      const idx = nextSegments.length;
      nextSegments.push({
        id: `seg-${idx}`,
        start: bucket[0].start,
        end: bucket[bucket.length - 1].end,
        text: bucket.map((w) => w.text).join(' '),
        words: bucket.map((w, wIdx) => ({ ...w, id: `seg-${idx}-w-${wIdx}` })),
      });
      bucket = [];
      charCount = 0;
    };

    for (const word of sourceWords) {
      const addedLen = (bucket.length > 0 ? 1 : 0) + word.text.length;
      if (bucket.length > 0 && (bucket.length >= maxWords || charCount + addedLen > maxChars)) {
        pushBucket();
      }
      bucket.push(word);
      charCount += addedLen;
    }

    pushBucket();
  }

  return nextSegments;
}
