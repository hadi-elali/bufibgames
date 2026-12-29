-- Setzt den Mehrspiele-Katalog aus multi_game_catalog.sql voraus.
insert into public.hangman_words (language_code, word, difficulty, active) values
  ('de', 'Apfelsaft', 0, true),
  ('de', 'Bücherei', 0, true),
  ('de', 'Frühstück', 1, true),
  ('de', 'Grüner Tee', 1, true),
  ('de', 'Regenbogen', 0, true),
  ('de', 'Schlüssel', 1, true),
  ('de', 'Straße', 0, true),
  ('de', 'U-Bahn', 0, true),
  ('de', 'Vögel', 0, true),
  ('de', 'Äpfel', 0, true),
  ('de', 'Schmetterling', 2, true),
  ('de', 'Weißstorch', 2, true)
on conflict (language_code, word) do nothing;
