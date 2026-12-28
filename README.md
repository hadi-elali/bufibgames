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

## Wortlisten über Supabase pflegen

Die App startet mit den eingebauten Wortlisten. Um den vorhandenen Katalog aus Supabase zu laden, die Werte aus dem Dialog **Connect** in `.env` eintragen.

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://<projekt>.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=<publishable-key>
```

Nach Änderungen an `.env` den Entwicklungsserver neu starten oder die Website neu exportieren. Die App liest beim Start die aktiven Kategorien aus `public.categories`, die aktiven Begriffe aus `public.terms` und ihre Übersetzungen aus `public.term_translations`. Fehlt eine Liste oder ist Supabase nicht erreichbar, verwendet das Spiel dafür die eingebauten Begriffe. Spielernamen, eigene Begriffe und der Spielstand bleiben lokal.

Im bestehenden Supabase-Katalog steht der Imposter-Tipp in `public.term_translations.hint`. Pro Begriff und Sprache lässt sich dort ein eigener Tipp eintragen. Die Migration füllt die bisherigen Kategorienamen als Startwerte ein. Bei leerem Tipp oder ohne Supabase-Katalog zeigt das Spiel die Kategorie.
