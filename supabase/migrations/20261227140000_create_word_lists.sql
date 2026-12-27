create table public.shia_imposter_word_lists (
  theme text not null,
  difficulty smallint not null check (difficulty between 0 and 2),
  words text[] not null check (
    cardinality(words) > 0 and array_ndims(words) = 1 and array_position(words, null) is null
  ),
  primary key (theme, difficulty)
);

comment on column public.shia_imposter_word_lists.difficulty is '0 = Leicht, 1 = Mittel, 2 = Schwer';

alter table public.shia_imposter_word_lists enable row level security;
revoke all on table public.shia_imposter_word_lists from public, anon, authenticated;
grant select on table public.shia_imposter_word_lists to anon, authenticated;

create policy "Players can read built-in word lists"
  on public.shia_imposter_word_lists for select to anon, authenticated using (true);

insert into public.shia_imposter_word_lists (theme, difficulty, words) values
  ('ahlulbayt', 0, array['Prophet Muhammad (s.)', 'Imam Ali (a.)', 'Sayyida Fatima (a.)', 'Imam Hasan (a.)', 'Imam Hussain (a.)', 'Sayyida Zainab (a.)', 'Imam Mahdi (a.)', 'Die zwölf Imame']),
  ('ahlulbayt', 1, array['Imam Zain al-Abidin (a.)', 'Imam Muhammad al-Baqir (a.)', 'Imam Jaʿfar as-Sadiq (a.)', 'Imam Musa al-Kazim (a.)', 'Imam Ali ar-Rida (a.)', 'Imam Muhammad al-Jawad (a.)', 'Imam Ali al-Hadi (a.)', 'Imam Hasan al-Askari (a.)']),
  ('ahlulbayt', 2, array['Ahl al-Kisa', 'Hadith al-Kisa', 'Nahj al-Balagha', 'As-Sahifa as-Sajjadiyya', 'Hadith ath-Thaqalain', 'Zulfiqar', 'Amir al-Muʾminin', 'Tasbih von Fatima (a.)']),
  ('orte-schreine', 0, array['Mekka', 'Medina', 'Kaaba', 'Karbala', 'Nadschaf', 'Moschee', 'Minarett', 'Goldene Kuppel']),
  ('orte-schreine', 1, array['Kufa', 'Maschhad', 'Samarra', 'Qom', 'Prophetenmoschee', 'Berg Arafat', 'Zamzam-Brunnen', 'Friedhof al-Baqiʿ']),
  ('orte-schreine', 2, array['Wadi as-Salam', 'Moschee von Kufa', 'Masjid as-Sahla', 'Kadhimiyya', 'Schrein von Sayyida Masuma (a.)', 'Höhle Hira', 'Ghadir Khumm', 'Höhle Thaur']),
  ('karbala-arbain', 0, array['Rote Fahne', 'Wasser', 'Zelt', 'Pilgerweg', 'Schrein', 'Wüste', 'Schwarze Kleidung', 'Pferd']),
  ('karbala-arbain', 1, array['Ashura', 'Arbaʿin', 'Muharram', 'Euphrat', 'Abu Fadl al-Abbas (a.)', 'Wasserschlauch', 'Trauerversammlung', 'Standarte']),
  ('karbala-arbain', 2, array['Ziyarat Ashura', 'Ziyarat Arbaʿin', 'Bain al-Haramain', 'Maukib', 'Hurr ibn Yazid', 'Habib ibn Mazahir', 'Ali al-Akbar (a.)', 'Qasim ibn Hasan (a.)']),
  ('gebet-dua', 0, array['Gebetsteppich', 'Gebetsstein (Turba)', 'Gebetskette', 'Morgengebet', 'Gebetswaschung', 'Bittgebet', 'Gebetsruf', 'Freitagsgebet']),
  ('gebet-dua', 1, array['Qibla', 'Sujud', 'Rukuʿ', 'Qunut', 'Salawat', 'Tayammum', 'Duʿa Kumail', 'Nachtgebet']),
  ('gebet-dua', 2, array['Duʿa al-Iftitah', 'Duʿa an-Nudba', 'Duʿa al-Ahd', 'Duʿa Abu Hamza ath-Thumali', 'Duʿa al-Jawshan al-Kabir', 'Taschahhud', 'Iqama', 'Salat al-Ayat']),
  ('koran-propheten', 0, array['Koran', 'Sure', 'Vers', 'Prophet Nuh (a.)', 'Prophet Musa (a.)', 'Prophet Ibrahim (a.)', 'Prophet Isa (a.)', 'Arche']),
  ('koran-propheten', 1, array['Sure al-Fatiha', 'Sure al-Ikhlas', 'Engel Dschibril', 'Prophet Yusuf (a.)', 'Prophet Yunus (a.)', 'Sayyida Maryam (a.)', 'Sure al-Baqara', 'Offenbarung']),
  ('koran-propheten', 2, array['Ayat al-Kursi', 'Sure al-Insan', 'Sure al-Kauthar', 'Ayat at-Tathir', 'Sure al-Qadr', 'Die Gefährten der Höhle', 'Luqman', 'Dhul-Qarnain']),
  ('feste-alltag', 0, array['Ramadan', 'Fasten', 'Datteln', 'Halbmond', 'Fest des Fastenbrechens', 'Opferfest', 'Spende', 'Pilgerreise']),
  ('feste-alltag', 1, array['Iftar', 'Suhur', 'Eid al-Ghadir', 'Laylat al-Qadr', 'Hadsch', 'Umra', 'Radschab', 'Schaʿban']),
  ('feste-alltag', 2, array['Mubahala', 'Mabʿath', 'Zakat al-Fitra', 'Chums', 'Iʿtikaf', 'Tag von Arafat', 'Dhul-Hidscha', 'Mitte des Schaʿban']);
