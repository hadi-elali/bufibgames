import type { Language } from '@/game/i18n';

import { buildPuzzle } from './round';

type Entry = readonly [row: number, column: number, direction: 'across' | 'down', solution: string, clue: string];
type Puzzle = { title: string; difficulty: number; entries: readonly Entry[] };

const layouts: Record<Language, readonly Puzzle[]> = {
  de: [
    { title: 'Wallfahrtsorte', difficulty: 0, entries: [
      [1, 1, 'across', 'NADSCHAF', 'In dieser irakischen Stadt liegt der Schrein von Imam Ali.'],
      [1, 4, 'down', 'SAMARRA', 'Hier steht der Schrein von Imam al-Hadi und Imam al-Askari.'],
      [3, 2, 'across', 'QOM', 'In dieser iranischen Stadt liegt der Schrein von Fatima Masuma.'],
      [4, 8, 'down', 'BAGDAD', 'Hauptstadt des Irak, zu der das Viertel al-Kazimiyya gehört.'],
      [5, 2, 'across', 'KARBALA', 'Irakische Stadt mit dem Schrein von Imam Husain.'],
      [7, 1, 'across', 'KUFA', 'Imam Ali wurde in der großen Moschee dieser Stadt angegriffen.'],
      [9, 1, 'across', 'MASCHHAD', 'Iranische Stadt mit dem Schrein von Imam Reza.'],
    ] },
    { title: 'Rund um Aschura', difficulty: 1, entries: [
      [1, 3, 'across', 'ARBAEEN', 'Gedenktag am 20. Safar, vierzig Tage nach dem Martyrium von Imam Husain.'],
      [1, 7, 'down', 'EUPHRAT', 'Fluss in der Nähe von Karbala, auf Arabisch al-Furat.'],
      [2, 1, 'down', 'SAFAR', 'Monat im islamischen Kalender, der auf Muharram folgt.'],
      [3, 1, 'across', 'ABBAS', 'Halbbruder und Fahnenträger von Imam Husain.'],
      [3, 4, 'down', 'ASCHURA', 'Gedenktag am zehnten Tag des islamischen Monats Muharram.'],
      [3, 9, 'down', 'ZAINAB', 'Schwester von Imam Husain, die Karbala überlebte.'],
      [6, 4, 'across', 'HUSAIN', 'Vorname des dritten Imams der Zwölfer-Schia.'],
      [9, 1, 'across', 'MUHARRAM', 'Erster Monat des islamischen Kalenders.'],
    ] },
  ],
  en: [
    { title: 'Pilgrimage cities', difficulty: 0, entries: [
      [1, 2, 'across', 'QOM', 'Iranian city home to the shrine of Fatima Masuma.'],
      [1, 4, 'down', 'MASHHAD', 'Iranian city where the shrine of Imam Reza stands.'],
      [1, 6, 'down', 'KUFA', 'Imam Ali was attacked in the Great Mosque of this city.'],
      [3, 2, 'down', 'SAMARRA', 'City home to the shrine of Imam al-Hadi and Imam al-Askari.'],
      [4, 1, 'across', 'BAGHDAD', 'Capital of Iraq, which includes the district of al-Kadhimiya.'],
      [6, 1, 'across', 'NAJAF', 'Iraqi city where Imam Ali’s shrine is located.'],
      [9, 1, 'across', 'KARBALA', 'Iraqi city where the shrine of Imam Husayn stands.'],
    ] },
    { title: 'Remembering Ashura', difficulty: 1, entries: [
      [1, 3, 'across', 'ARBAEEN', 'Commemoration on 20 Safar, forty days after Imam Husayn’s martyrdom.'],
      [1, 6, 'down', 'ABBAS', 'Half-brother and standard-bearer of Imam Husayn.'],
      [3, 2, 'down', 'MUHARRAM', 'First month of the Islamic calendar.'],
      [4, 1, 'across', 'EUPHRATES', 'River near Karbala, known in Arabic as al-Furat.'],
      [4, 4, 'down', 'HUSAYN', 'Given name of the third Imam in Twelver Shia Islam.'],
      [4, 9, 'down', 'SAFAR', 'Month of the Islamic calendar immediately after Muharram.'],
      [7, 4, 'across', 'ASHURA', 'Day of remembrance on the tenth of Muharram.'],
      [9, 1, 'across', 'ZAYNAB', 'Sister of Imam Husayn who survived Karbala.'],
    ] },
  ],
  ar: [
    { title: 'مدن الزيارة', difficulty: 0, entries: [
      [1, 3, 'across', 'قم', 'مدينة إيرانية فيها مرقد السيدة فاطمة المعصومة.'],
      [1, 4, 'down', 'مشهد', 'مدينة إيرانية يقع فيها مرقد الإمام الرضا.'],
      [2, 2, 'down', 'كربلاء', 'مدينة عراقية يقع فيها مرقد الإمام الحسين.'],
      [4, 2, 'across', 'بغداد', 'عاصمة العراق، وتضم منطقة الكاظمية.'],
      [6, 1, 'across', 'سامراء', 'مدينة عراقية فيها مرقد الإمامين الهادي والعسكري.'],
      [6, 5, 'down', 'النجف', 'المدينة العراقية التي يقع فيها مرقد الإمام علي.'],
      [10, 1, 'across', 'الكوفة', 'ضُرب الإمام علي في المسجد الكبير في هذه المدينة.'],
    ] },
    { title: 'ذكرى عاشوراء', difficulty: 1, entries: [
      [1, 1, 'down', 'عاشوراء', 'اسم اليوم العاشر من شهر محرّم.'],
      [1, 3, 'down', 'صفر', 'الشهر الهجري الذي يلي محرّم.'],
      [2, 1, 'across', 'الفرات', 'نهر يمر بالقرب من كربلاء.'],
      [2, 5, 'down', 'الأربعين', 'ذكرى تُحيى في العشرين من شهر صفر بعد أربعين يوماً على استشهاد الإمام الحسين.'],
      [4, 8, 'down', 'الحسين', 'الإمام الثالث عند الشيعة الاثني عشرية.'],
      [5, 3, 'across', 'محرم', 'أول شهر في التقويم الهجري.'],
      [7, 3, 'across', 'العباس', 'أخو الإمام الحسين لأبيه وحامل لوائه.'],
      [9, 3, 'across', 'زينب', 'أخت الإمام الحسين التي بقيت على قيد الحياة بعد واقعة كربلاء.'],
    ] },
  ],
  fa: [
    { title: 'شهرهای زیارتی', difficulty: 0, entries: [
      [1, 6, 'down', 'کاظمین', 'منطقه‌ای در بغداد که حرم امام موسی کاظم و امام جواد در آن است.'],
      [2, 2, 'across', 'کربلا', 'شهری در عراق که حرم امام حسین در آن قرار دارد.'],
      [2, 4, 'down', 'بغداد', 'پایتخت عراق که منطقهٔ کاظمین در آن قرار دارد.'],
      [4, 1, 'down', 'سامرا', 'شهری در عراق که حرم امام هادی و امام حسن عسکری در آن است.'],
      [4, 8, 'down', 'کوفه', 'امام علی در مسجد بزرگ این شهر ضربت خورد.'],
      [6, 1, 'across', 'مشهد', 'شهری در ایران که حرم امام رضا در آن قرار دارد.'],
      [6, 6, 'across', 'نجف', 'شهر زیارتی عراق که آرامگاه امام علی در آن است.'],
    ] },
    { title: 'یاد عاشورا', difficulty: 1, entries: [
      [1, 1, 'down', 'عاشورا', 'نام دهمین روز ماه محرم.'],
      [1, 7, 'down', 'صفر', 'ماه قمری پس از محرم.'],
      [3, 3, 'down', 'زینب', 'خواهر امام حسین که پس از واقعهٔ کربلا زنده ماند.'],
      [3, 5, 'across', 'محرم', 'نخستین ماه تقویم هجری قمری.'],
      [3, 6, 'down', 'حسین', 'نام امام سوم شیعیان دوازده‌امامی.'],
      [6, 1, 'across', 'اربعین', 'مراسم چهلم شهادت امام حسین در بیستم ماه صفر.'],
      [6, 4, 'down', 'عباس', 'برادر ناتنی و پرچم‌دار امام حسین.'],
      [8, 2, 'across', 'فرات', 'رودی که از نزدیکی کربلا می‌گذرد.'],
    ] },
  ],
};

export const bundledPuzzles = {
  de: forLanguage('de'),
  en: forLanguage('en'),
  ar: forLanguage('ar'),
  fa: forLanguage('fa'),
};

function forLanguage(language: Language) {
  return layouts[language].flatMap(({ title, difficulty, entries }, index) => {
    const puzzle = buildPuzzle(language, `bundled-${language}-${index}`, title, difficulty,
      entries.map(([row, column, direction, solution, clue]) => ({ row, column, direction, solution, clue })));
    return puzzle ? [puzzle] : [];
  });
}
