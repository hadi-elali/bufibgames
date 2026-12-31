import type { Language } from '@/game/i18n';
import { localizedBundledWord } from '@/game/locales/words';
import type { sets } from '@/game/words';

type ForbiddenWords = readonly [string, string, string];
type ImposterTerm = (typeof sets)[number]['rows'][number][number];

// The keys are terms from the built-in Imposter word lists.
const cards = {
  'Prophet Muhammad (s.)': {
    de: ['Koran', 'Mekka', 'Offenbarung'],
    en: ['Qur’an', 'Mecca', 'Revelation'],
    ar: ['القرآن', 'مكة', 'الوحي'],
    fa: ['قرآن', 'مکه', 'وحی'],
  },
  'Imam Ali (a.)': {
    de: ['Nadschaf', 'Zulfiqar', 'Erster Imam'],
    en: ['Najaf', 'Zulfiqar', 'First Imam'],
    ar: ['النجف', 'ذو الفقار', 'الإمام الأول'],
    fa: ['نجف', 'ذوالفقار', 'امام اول'],
  },
  'Sayyida Fatima (a.)': {
    de: ['Tochter', 'Zahra', 'Tasbih'],
    en: ['Daughter', 'Zahra', 'Tasbih'],
    ar: ['ابنة', 'الزهراء', 'التسبيح'],
    fa: ['دختر', 'زهرا', 'تسبیحات'],
  },
  'Imam Hussain (a.)': {
    de: ['Karbala', 'Ashura', 'Märtyrer'],
    en: ['Karbala', 'Ashura', 'Martyr'],
    ar: ['كربلاء', 'عاشوراء', 'شهيد'],
    fa: ['کربلا', 'عاشورا', 'شهید'],
  },
  'Sayyida Zainab (a.)': {
    de: ['Schwester', 'Karbala', 'Rede'],
    en: ['Sister', 'Karbala', 'Speech'],
    ar: ['أخت', 'كربلاء', 'خطبة'],
    fa: ['خواهر', 'کربلا', 'خطبه'],
  },
  'Imam Mahdi (a.)': {
    de: ['Zwölfter Imam', 'Verborgenheit', 'Wiederkehr'],
    en: ['Twelfth Imam', 'Occultation', 'Return'],
    ar: ['الإمام الثاني عشر', 'الغيبة', 'الظهور'],
    fa: ['امام دوازدهم', 'غیبت', 'ظهور'],
  },
  Mekka: {
    de: ['Kaaba', 'Hadsch', 'Saudi-Arabien'],
    en: ['Kaaba', 'Hajj', 'Saudi Arabia'],
    ar: ['الكعبة', 'الحج', 'السعودية'],
    fa: ['کعبه', 'حج', 'عربستان سعودی'],
  },
  Medina: {
    de: ['Auswanderung', 'Prophetenmoschee', 'Grab'],
    en: ['Hijra', 'Prophet’s Mosque', 'Tomb'],
    ar: ['الهجرة', 'المسجد النبوي', 'قبر'],
    fa: ['هجرت', 'مسجدالنبی', 'آرامگاه'],
  },
  Kaaba: {
    de: ['Mekka', 'Würfel', 'Qibla'],
    en: ['Mecca', 'Cube', 'Qibla'],
    ar: ['مكة', 'مكعّب', 'القبلة'],
    fa: ['مکه', 'مکعب', 'قبله'],
  },
  Karbala: {
    de: ['Hussain', 'Ashura', 'Irak'],
    en: ['Hussain', 'Ashura', 'Iraq'],
    ar: ['الحسين', 'عاشوراء', 'العراق'],
    fa: ['حسین', 'عاشورا', 'عراق'],
  },
  Nadschaf: {
    de: ['Imam Ali', 'Irak', 'Schrein'],
    en: ['Imam Ali', 'Iraq', 'Shrine'],
    ar: ['الإمام علي', 'العراق', 'مرقد'],
    fa: ['امام علی', 'عراق', 'حرم'],
  },
  Moschee: {
    de: ['Gebet', 'Minarett', 'Gemeinde'],
    en: ['Prayer', 'Minaret', 'Congregation'],
    ar: ['الصلاة', 'مئذنة', 'جماعة'],
    fa: ['نماز', 'گلدسته', 'جماعت'],
  },
  Ashura: {
    de: ['Muharram', 'Karbala', 'Zehn'],
    en: ['Muharram', 'Karbala', 'Ten'],
    ar: ['محرّم', 'كربلاء', 'عشرة'],
    fa: ['محرم', 'کربلا', 'ده'],
  },
  'Arbaʿin': {
    de: ['Vierzig', 'Pilgerweg', 'Karbala'],
    en: ['Forty', 'Pilgrimage route', 'Karbala'],
    ar: ['أربعون', 'طريق الزيارة', 'كربلاء'],
    fa: ['چهل', 'مسیر زیارت', 'کربلا'],
  },
  Gebetsteppich: {
    de: ['Boden', 'Ausrollen', 'Sujud'],
    en: ['Floor', 'Unroll', 'Prostration'],
    ar: ['أرض', 'فرش', 'سجود'],
    fa: ['زمین', 'پهن کردن', 'سجده'],
  },
  'Gebetsstein (Turba)': {
    de: ['Erde', 'Stirn', 'Karbala'],
    en: ['Earth', 'Forehead', 'Karbala'],
    ar: ['تراب', 'جبهة', 'كربلاء'],
    fa: ['خاک', 'پیشانی', 'کربلا'],
  },
  Gebetskette: {
    de: ['Perlen', 'Zählen', 'Dhikr'],
    en: ['Beads', 'Counting', 'Dhikr'],
    ar: ['خرز', 'عدّ', 'ذكر'],
    fa: ['دانه', 'شمردن', 'ذکر'],
  },
  Gebetswaschung: {
    de: ['Wasser', 'Gesicht', 'Reinigung'],
    en: ['Water', 'Face', 'Purification'],
    ar: ['ماء', 'وجه', 'طهارة'],
    fa: ['آب', 'صورت', 'طهارت'],
  },
  Gebetsruf: {
    de: ['Minarett', 'Muezzin', 'Gebetszeit'],
    en: ['Minaret', 'Muezzin', 'Prayer time'],
    ar: ['مئذنة', 'مؤذن', 'وقت الصلاة'],
    fa: ['گلدسته', 'مؤذن', 'وقت نماز'],
  },
  Qibla: {
    de: ['Richtung', 'Kaaba', 'Kompass'],
    en: ['Direction', 'Kaaba', 'Compass'],
    ar: ['اتجاه', 'الكعبة', 'بوصلة'],
    fa: ['جهت', 'کعبه', 'قطب‌نما'],
  },
  Sujud: {
    de: ['Stirn', 'Gebetsstein', 'Boden'],
    en: ['Forehead', 'Prayer tablet', 'Floor'],
    ar: ['جبهة', 'تربة الصلاة', 'أرض'],
    fa: ['پیشانی', 'مهر نماز', 'زمین'],
  },
  Koran: {
    de: ['Sure', 'Offenbarung', 'Buch'],
    en: ['Surah', 'Revelation', 'Book'],
    ar: ['سورة', 'وحي', 'كتاب'],
    fa: ['سوره', 'وحی', 'کتاب'],
  },
  'Sure al-Fatiha': {
    de: ['Eröffnung', 'Sieben', 'Gebet'],
    en: ['Opening', 'Seven', 'Prayer'],
    ar: ['افتتاح', 'سبعة', 'الصلاة'],
    fa: ['آغاز', 'هفت', 'نماز'],
  },
  Ramadan: {
    de: ['Fasten', 'Iftar', 'Monat'],
    en: ['Fasting', 'Iftar', 'Month'],
    ar: ['الصيام', 'الإفطار', 'شهر'],
    fa: ['روزه', 'افطار', 'ماه'],
  },
  Iftar: {
    de: ['Fastenbrechen', 'Datteln', 'Abend'],
    en: ['Breaking the fast', 'Dates', 'Evening'],
    ar: ['صيام', 'تمر', 'مساء'],
    fa: ['روزه', 'خرما', 'شب'],
  },
  'Fest des Fastenbrechens': {
    de: ['Ramadan', 'Ende', 'Festgebet'],
    en: ['Ramadan', 'End', 'Eid prayer'],
    ar: ['رمضان', 'نهاية', 'صلاة العيد'],
    fa: ['رمضان', 'پایان', 'نماز عید'],
  },
  Opferfest: {
    de: ['Ibrahim', 'Opfer', 'Hadsch'],
    en: ['Ibrahim', 'Sacrifice', 'Hajj'],
    ar: ['إبراهيم', 'أضحية', 'الحج'],
    fa: ['ابراهیم', 'قربانی', 'حج'],
  },
  'Eid al-Ghadir': {
    de: ['Imam Ali', 'Khumm', 'Nachfolge'],
    en: ['Imam Ali', 'Khumm', 'Succession'],
    ar: ['الإمام علي', 'خم', 'خلافة'],
    fa: ['امام علی', 'خم', 'جانشینی'],
  },
  'Laylat al-Qadr': {
    de: ['Ramadan', 'Koran', 'Tausend Monate'],
    en: ['Ramadan', 'Qur’an', 'A thousand months'],
    ar: ['رمضان', 'القرآن', 'ألف شهر'],
    fa: ['رمضان', 'قرآن', 'هزار ماه'],
  },
  Hadsch: {
    de: ['Pilgerreise', 'Mekka', 'Ihram'],
    en: ['Pilgrimage', 'Mecca', 'Ihram'],
    ar: ['رحلة', 'مكة', 'إحرام'],
    fa: ['زیارت', 'مکه', 'احرام'],
  },
} as const satisfies Partial<Record<ImposterTerm, Record<Language, ForbiddenWords>>>;

type CardId = keyof typeof cards;
export const cardIds = Object.keys(cards) as CardId[];

export function cardFace(id: CardId, language: Language) {
  return { term: localizedBundledWord(id, language), forbidden: cards[id][language] };
}
