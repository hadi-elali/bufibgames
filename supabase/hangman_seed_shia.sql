-- Hangman-Startwortliste zum schiitischen Islam für den Supabase SQL Editor.
-- Voraussetzung ist der Mehrspiele-Katalog aus multi_game_catalog.sql.
-- Schwierigkeit 0 = leicht, 1 = mittel, 2 = schwer.
insert into public.hangman_words (language_code, word, difficulty, active)
select translation.language_code, translation.word, term.difficulty, true
from (values
  (0, 'Ahlulbayt', 'Ahlulbayt', 'أهل البيت', 'اهل بیت'),
  (0, 'Imam Ali', 'Imam Ali', 'الإمام علي', 'امام علی'),
  (0, 'Imam Hasan', 'Imam Hasan', 'الإمام الحسن', 'امام حسن'),
  (0, 'Imam Hussain', 'Imam Hussain', 'الإمام الحسين', 'امام حسین'),
  (0, 'Imam Mahdi', 'Imam Mahdi', 'الإمام المهدي', 'امام مهدی'),
  (0, 'Sayyida Fatima', 'Lady Fatima', 'السيدة فاطمة', 'حضرت فاطمه'),
  (0, 'Sayyida Zainab', 'Lady Zainab', 'السيدة زينب', 'حضرت زینب'),
  (0, 'Karbala', 'Karbala', 'كربلاء', 'کربلا'),
  (0, 'Nadschaf', 'Najaf', 'النجف', 'نجف'),
  (0, 'Qom', 'Qom', 'قم', 'قم'),

  (1, 'Die zwölf Imame', 'The Twelve Imams', 'الأئمة الاثنا عشر', 'دوازده امام'),
  (1, 'Ashura', 'Ashura', 'عاشوراء', 'عاشورا'),
  (1, 'Arbaeen', 'Arbaeen', 'الأربعين', 'اربعین'),
  (1, 'Muharram', 'Muharram', 'محرم', 'محرم'),
  (1, 'Ghadir Khumm', 'Ghadir Khumm', 'غدير خم', 'غدیر خم'),
  (1, 'Eid al-Ghadir', 'Eid al-Ghadir', 'عيد الغدير', 'عید غدیر'),
  (1, 'Mubahala', 'Mubahala', 'المباهلة', 'مباهله'),
  (1, 'Gebetsstein', 'Prayer tablet', 'تربة الصلاة', 'مهر نماز'),
  (1, 'Chums', 'Khums', 'الخمس', 'خمس'),
  (1, 'Maukib', 'Mawkib', 'موكب', 'موکب'),

  (2, 'Hadith al-Kisa', 'Hadith al-Kisa', 'حديث الكساء', 'حدیث کسا'),
  (2, 'Hadith ath-Thaqalain', 'Hadith al-Thaqalayn', 'حديث الثقلين', 'حدیث ثقلین'),
  (2, 'Nahj al-Balagha', 'Nahj al-Balagha', 'نهج البلاغة', 'نهج البلاغه'),
  (2, 'As-Sahifa as-Sajjadiyya', 'Al-Sahifa al-Sajjadiyya', 'الصحيفة السجادية', 'صحیفه سجادیه'),
  (2, 'Dua Kumail', 'Dua Kumayl', 'دعاء كميل', 'دعای کمیل'),
  (2, 'Dua an-Nudba', 'Dua al-Nudba', 'دعاء الندبة', 'دعای ندبه'),
  (2, 'Dua al-Ahd', 'Dua al-Ahd', 'دعاء العهد', 'دعای عهد'),
  (2, 'Ziyarat Ashura', 'Ziyarat Ashura', 'زيارة عاشوراء', 'زیارت عاشورا'),
  (2, 'Ziyarat Arbaeen', 'Ziyarat Arbaeen', 'زيارة الأربعين', 'زیارت اربعین'),
  (2, 'Ayat at-Tathir', 'Verse of Purification', 'آية التطهير', 'آیه تطهیر')
) as term(difficulty, de, en, ar, fa)
cross join lateral (values
  ('de', term.de),
  ('en', term.en),
  ('ar', term.ar),
  ('fa', term.fa)
) as translation(language_code, word)
on conflict (language_code, word) do nothing;
