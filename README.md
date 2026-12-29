# Imposter – Shia Edition

Ein Spiel für 3 bis 16 Personen auf einem gemeinsamen Gerät. Gebt Hinweise zum geheimen Begriff und findet heraus, wer ihn nicht kennt.

## Website lokal starten

```sh
npm ci
npm run web
```

## Produktionsbuild prüfen

```sh
npm run lint
npx tsc --noEmit
npx expo export --platform web
npx expo serve
```

## Hangmann - Shia Edition

Im Expo-Entwicklungsmodus ist Hangmann über die Kachel in der Spieleübersicht oder unter `/games/hangman` erreichbar. Für einen Web-Test mit der eingebauten Wortliste den Server mit `EXPO_NO_DOTENV=1 npm run web` starten. Der Befehl überspringt das Laden der `.env`. Die Sprache in der Spieleübersicht bestimmt die Oberfläche, die Wörter und die Buchstabentasten. Vor „Spiel starten“ lassen sich Ton, Schwierigkeit und drei bis zehn erlaubte Fehler einstellen. Während des Spiels sind die Optionen über das Zahnrad erreichbar. Änderungen an Schwierigkeit und Fehlerlimit gelten dann ab der nächsten Runde.

Für die öffentliche Freigabe muss der Mehrspiele-Katalog aus `supabase/multi_game_catalog.sql` in Supabase eingerichtet sein. `supabase/hangman_seed_shia.sql` fügt im SQL Editor Begriffe zum schiitischen Islam auf Deutsch, Englisch, Arabisch und Farsi hinzu. Die allgemeine deutsche Startwortliste lässt sich zusätzlich mit `supabase/hangman_seed_de.sql` importieren. Sobald Hangmann öffentlich spielbar sein soll, `supabase/hangman_publish.sql` separat ausführen. Die App liest bei `published` aktive Einträge für die gewählte Sprache und verwendet die eingebauten Begriffe, wenn für die Sprache oder Stufe keine passenden Einträge verfügbar sind.

## Kreuzworträtsel

Im Expo-Entwicklungsmodus ist das Kreuzworträtsel über die Spieleübersicht oder unter `/games/crossword` erreichbar. Mit `EXPO_NO_DOTENV=1 npm run web` lassen sich die eingebauten Rätsel lokal ausprobieren. Die App-Sprache bestimmt die Hinweise und Buchstabentasten. Auf dem Handy kommen die Buchstaben vom Bildschirm, im Browser geht auch die physische Tastatur.

Für die öffentliche Freigabe den Mehrspiele-Katalog aus `supabase/multi_game_catalog.sql` einrichten und danach `supabase/crossword_publish.sql` ausführen. Eigene Rätsel können in `public.crossword_puzzles` und `public.crossword_entries` gepflegt werden. Zeilen und Spalten beginnen bei 1. Bei arabischen und persischen Rätseln liegt Spalte 1 rechts. Die Begriffe müssen ein zusammenhängendes Gitter aus höchstens 15 Zeilen und 15 Spalten ergeben. Lösungen werden ohne Leerzeichen eingegeben. Die App verwendet aktive Rätsel für die gewählte Sprache und greift bei fehlenden oder ungültigen Rätseln auf die eingebauten zurück.

## Wortlisten über Supabase pflegen

Die App startet mit den eingebauten Wortlisten. Um den vorhandenen Katalog aus Supabase zu laden, die Werte aus dem Dialog **Connect** in `.env` eintragen.

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://<projekt>.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=<publishable-key>
```

Nach Änderungen an `.env` den Entwicklungsserver neu starten oder die Website neu exportieren. Die App liest beim Start die aktiven Kategorien aus `public.categories`, die aktiven Begriffe aus `public.terms` und ihre Übersetzungen aus `public.term_translations`. Fehlt eine Liste oder ist Supabase nicht erreichbar, verwendet das Spiel dafür die eingebauten Begriffe. Spielernamen, eigene Begriffe und der Spielstand bleiben lokal.

Im bestehenden Supabase-Katalog steht der Imposter-Tipp in `public.term_translations.hint`. Pro Begriff und Sprache lässt sich dort ein eigener Tipp eintragen. Die Migration füllt die bisherigen Kategorienamen als Startwerte ein. Bei leerem Tipp oder ohne Supabase-Katalog zeigt das Spiel die Kategorie.
