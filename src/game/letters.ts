import type { Language } from './i18n';

const latinAlphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const alphabets: Record<Language, readonly string[]> = {
  de: [...latinAlphabet, ...'ÄÖÜß'],
  en: [...latinAlphabet],
  ar: [...'ابتثجحخدذرزسشصضطظعغفقكلمنهويءة'],
  fa: [...'اآبپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیء'],
};

const arabicKeys: Record<string, string> = { آ: 'ا', أ: 'ا', إ: 'ا', ٱ: 'ا', ؤ: 'و', ئ: 'ي', ى: 'ي', ی: 'ي', ک: 'ك' };
const persianKeys: Record<string, string> = { أ: 'ا', إ: 'ا', ٱ: 'ا', ؤ: 'و', ئ: 'ی', ى: 'ی', ي: 'ی', ك: 'ک', ة: 'ه', ۀ: 'ه' };

export function letterKey(value: string, language: Language) {
  const letter = value.normalize('NFC');
  if (letter.length !== 1) return null;

  const key = language === 'ar' ? arabicKeys[letter] ?? letter
    : language === 'fa' ? persianKeys[letter] ?? letter
    : letter === 'ß' || letter === 'ẞ' ? 'ß' : letter.toUpperCase();
  return alphabets[language].includes(key) ? key : null;
}
