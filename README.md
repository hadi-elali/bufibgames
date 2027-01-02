# Imposter – Shia Edition

Ein Spiel für 3 bis 16 Personen auf einem gemeinsamen Gerät. Gebt Hinweise zum geheimen Begriff und findet heraus, wer ihn nicht kennt.

## Website lokal starten

Für die lokale Entwicklung Node.js 24 LTS (ab 24.3) verwenden. Der GitHub-Pages-Build läuft ebenfalls mit Node.js 24.

```sh
npm ci
npm run web
```

Bei einem Metro-Fehler wie `Requiring unknown module` den laufenden Server mit `Ctrl+C` beenden, den Cache beim Neustart leeren und anschließend die Seite im Browser mit `Cmd+Shift+R` (macOS) oder `Ctrl+Shift+R` (Windows/Linux) neu laden.

```sh
npm run web -- --clear
```

## Produktionsbuild prüfen

```sh
npm run lint
npx tsc --noEmit
npx expo export --platform web
npx expo serve
```

## Automatisch auf GitHub Pages veröffentlichen

Im Repository unter **Settings → Pages → Build and deployment → Source** einmal **GitHub Actions** auswählen. Danach startet jeder Push auf `main` den Webexport und veröffentlicht ihn nach erfolgreichem Build auf [GitHub Pages](https://hadi-elali.github.io/shia-imposter/). Unter **Actions → Deploy website to GitHub Pages** steht der Status. Dort lässt sich der Workflow bei Bedarf auch über **Run workflow** für `main` starten.

Für die Supabase-Anbindung unter **Settings → Secrets and variables → Actions** `EXPO_PUBLIC_SUPABASE_URL` und `EXPO_PUBLIC_SUPABASE_KEY` als **Repository secrets** oder **Repository variables** anlegen. Der Workflow verwendet vorhandene Secrets zuerst. Trage die Projekt-URL und den öffentlichen Publishable Key aus der lokalen `.env` ein. Die Werte werden beim Webexport in die Website eingebaut. Wenn du sie auf GitHub änderst, starte den Workflow erneut oder pushe den nächsten Commit auf `main`.

## Spielerkonten und Rangliste

Auf der Startseite stehen Gastmodus, Registrierung mit Anzeigename und E-Mail-Adresse, Anmeldung und Rangliste zur Auswahl. Unter **Shia Imposter → Online mit Rangliste** erstellt eine Person einen Raum. Die anderen treten mit dem Raumcode bei. Jede Person nutzt ein eigenes Gerät oder Browserprofil. Die Gruppe spricht ihre Hinweise laut aus und stimmt geheim in der App ab. Supabase lost die Rollen aus, erfasst die Stimmen und prüft bei aktivierter letzter Chance den eingegebenen deutschen Begriff. Der Ein-Gerät-Modus und die übrigen lokalen Spiele sind ohne Ranglistenwertung spielbar.

Die gemeinsame Rangliste zählt gewertete Siege aus Shia Imposter und SHIA QUIZ by BufiB. Jedes Mitglied des Gewinnerteams, das beim Start mit einem bestätigten Konto teilgenommen hat, erhält 10 Punkte. Gäste, Niederlagen, abgebrochene Partien und Gleichstände im Quizduell bringen 0 Punkte. Bei Punktegleichstand teilen sich die Konten denselben Rang. Laufende Quizduelle aus der Zeit vor der Migration werden ab ihrer nächsten Partie gewertet.

### Supabase einrichten

1. Im verbundenen Projekt die Imposter-Wortlisten und beide Quizduell-Migrationen entsprechend ihrer Versionsreihenfolge einspielen, soweit sie noch fehlen. Danach `supabase/migrations/20270102100000_add_game_accounts_and_rankings.sql` einspielen. Der Imposter-Onlinemodus verwendet `public.shia_imposter_word_lists` aus `20261227140000_create_word_lists.sql`.
2. Unter **Authentication** E-Mail/Passwort und anonyme Anmeldungen zulassen. Bei verpflichtender E-Mail-Bestätigung die öffentliche Website als **Site URL** hinterlegen und den Versand von Bestätigungsmails im Zielprojekt prüfen. Nach dem Klick auf den Bestätigungslink kann sich die Person in der App anmelden.
3. Die Website oder App mit der öffentlichen Supabase-URL und dem öffentlichen Schlüssel bauen. Beide Werte werden bereits vom vorhandenen Deployment-Workflow verwendet.

Lokal richtet `sh scripts/shia-quiz-local.sh start` die Testinstanz auch für Konten und Rangliste ein. Läuft die Instanz schon, spielt `sh scripts/shia-quiz-local.sh migrate` fehlende Migrationen ein. Mit dem öffentlichen Schlüssel aus `sh scripts/shia-quiz-local.sh status` können die API-Tests wiederholt werden. Die lokale Testinstanz erlaubt Registrierungen ohne Bestätigungsmail.

```sh
export SHIA_QUIZ_LOCAL_KEY='<lokaler öffentlicher Schlüssel>'
node scripts/test-ranked-imposter.mjs
SHIA_QUIZ_TEST_ACCOUNTS=1 node scripts/test-shia-quiz.mjs
```

### Bestätigungsmails über Brevo versenden

1. In Brevo die Absenderdomain authentifizieren und einen Absender einrichten. Unter [SMTP-Schlüssel](https://app.brevo.com/settings/keys/smtp) den SMTP-Login nachsehen und einen Schlüssel für Supabase erstellen. [Brevo-Anleitung](https://help.brevo.com/hc/de/articles/7924908994450-Transaktions-E-Mails-mit-Brevo-SMTP-senden)
2. Im Supabase-Projekt unter **Authentication → Emails → SMTP Settings** die Option **Enable custom SMTP** aktivieren und diese Werte speichern. Den Schlüssel direkt im Dashboard eingeben. [Supabase-Anleitung](https://supabase.com/docs/guides/auth/auth-smtp)

   | Feld | Wert |
   | --- | --- |
   | Sender email address | Absenderadresse der in Brevo authentifizierten Domain |
   | Sender name | `bufib games` |
   | Host | `smtp-relay.brevo.com` |
   | Port | `587` |
   | Username | SMTP-Login aus Brevo |
   | Password | SMTP-Schlüssel aus Brevo |

3. Für den Versandtest im App-Build mit der Konfiguration des gehosteten Projekts ein neues Konto mit einer eigenen Testadresse registrieren. Die Mail unter **Transactional → Logs** in Brevo bis zum Status **Delivered** verfolgen, den Link im Postfach bestätigen und sich mit E-Mail-Adresse und Passwort anmelden. [Brevo-Versandprotokoll](https://help.brevo.com/hc/en-us/articles/360021533839-Manage-your-transactional-logs-and-email-previews)

## Hangmann - Shia Edition

Im Expo-Entwicklungsmodus ist Hangmann über die Kachel in der Spieleübersicht oder unter `/games/hangman` erreichbar. Für einen Web-Test mit der eingebauten Wortliste den Server mit `EXPO_NO_DOTENV=1 npm run web` starten. Der Befehl überspringt das Laden der `.env`. Über das Zahnrad lassen sich vor und während des Spiels App-Sprache, Ton, Schwierigkeit und drei bis zehn erlaubte Fehler einstellen. Die App-Sprache bestimmt die Oberfläche, die Wörter und die Buchstabentasten. Ein Sprachwechsel während des Spiels startet eine neue Runde. Änderungen an Schwierigkeit und Fehlerlimit gelten ab der nächsten Runde.

Für die öffentliche Freigabe muss der Mehrspiele-Katalog aus `supabase/multi_game_catalog.sql` in Supabase eingerichtet sein. `supabase/hangman_seed_shia.sql` fügt im SQL Editor Begriffe zum schiitischen Islam auf Deutsch, Englisch, Arabisch und Farsi hinzu. Die allgemeine deutsche Startwortliste lässt sich zusätzlich mit `supabase/hangman_seed_de.sql` importieren. Sobald Hangmann öffentlich spielbar sein soll, `supabase/hangman_publish.sql` separat ausführen. Die App liest bei `published` aktive Einträge für die gewählte Sprache und verwendet die eingebauten Begriffe, wenn für die Sprache oder Stufe keine passenden Einträge verfügbar sind.

## Kreuzworträtsel

Im Expo-Entwicklungsmodus ist das Kreuzworträtsel über die Spieleübersicht oder unter `/games/crossword` erreichbar. Mit `EXPO_NO_DOTENV=1 npm run web` lassen sich die eingebauten Rätsel lokal ausprobieren. Es gibt je sechs Rätsel auf Deutsch, Englisch, Arabisch und Farsi. Im Einstellungsmenü lassen sich App-Sprache, Ton und Schwierigkeitsstufe wählen. Die Stufe filtert die Rätselauswahl. Ein Sprachwechsel führt zurück zur Auswahl. Auf dem Handy kommen die Buchstaben vom Bildschirm, im Browser geht auch die physische Tastatur.

Für die Datenbank zuerst den Mehrspiele-Katalog aus `supabase/multi_game_catalog.sql` einrichten und dann `supabase/crossword_seed.sql` ausführen. Der Import ergänzt 24 Rätsel mit 188 Hinweisen. Bereits vorhandene Rätsel mit demselben Titel in derselben Sprache werden übersprungen. Für die öffentliche Freigabe dient `supabase/crossword_publish.sql`. Eigene Rätsel können in `public.crossword_puzzles` und `public.crossword_entries` gepflegt werden. Zeilen und Spalten beginnen bei 1. Bei arabischen und persischen Rätseln liegt Spalte 1 rechts. Die Begriffe müssen ein zusammenhängendes Gitter aus höchstens 15 Zeilen und 15 Spalten ergeben. Lösungen werden ohne Leerzeichen eingegeben. Die App verwendet aktive Rätsel für die gewählte Sprache und greift bei fehlenden oder ungültigen Rätseln auf die eingebauten zurück.

## SHIA QUIZ by BufiB lokal testen

Im Expo-Entwicklungsmodus läuft das V4-Duell über die Kachel in **bufib games** oder unter `/games/quizduell`. Es braucht zwei getrennte Sitzungen und eine Supabase-Instanz. Die Oberfläche unterstützt Deutsch, Englisch, Arabisch und Farsi. Beide Personen spielen mit derselben deutschen Fragenfassung. Der Testbestand enthält die 104 gelieferten historischen V4-Karten und deren ungeprüfte Quellenangaben.

1. Docker starten. Mit installierter Supabase CLI im Projektordner `sh scripts/shia-quiz-local.sh start` ausführen. Das Skript richtet eine eigene lokale Instanz auf den Ports 55421 (API) und 55422 (Datenbank) ein. Es lädt die Quiz-Migration und den V4-Testbestand. `sh scripts/shia-quiz-local.sh status` zeigt die lokale URL und den öffentlichen Schlüssel.
2. Expo mit Node.js 24 und der lokalen Konfiguration starten. Als Schlüssel den angezeigten **anon key** oder **Publishable Key** einsetzen.

   ```sh
   EXPO_NO_DOTENV=1 \
     EXPO_PUBLIC_SUPABASE_URL=http://127.0.0.1:55421 \
     EXPO_PUBLIC_SUPABASE_KEY='<lokaler öffentlicher Schlüssel>' \
     npm run web -- --localhost
   ```

3. In einem normalen Browserfenster einen Raum erstellen. In einem privaten Fenster oder einem zweiten Browser per Code oder Einladungslink beitreten. Nach dem Neuladen führt **Duell fortsetzen** zur letzten aktiven Partie derselben Gastsitzung zurück. Für zwei Geräte im gleichen Netz die LAN-IP des Entwicklungsrechners als Supabase-Host verwenden und Expo mit `--lan` starten. Beide Geräte müssen den Expo-Port und Port 55421 erreichen.

Den API-Test mit `SHIA_QUIZ_LOCAL_KEY='<lokaler öffentlicher Schlüssel>' node scripts/test-shia-quiz.mjs` ausführen. Er spielt zwei vollständige Duelle und wartet einmal auf die tatsächliche Antwortfrist. Für den zusätzlichen Datenbanktest lässt sich das Skript in einer rückrollbaren Transaktion ausführen.

```sh
docker exec -i supabase_db_shia-quiz-local psql -U postgres -X -v ON_ERROR_STOP=1 \
  < scripts/test-shia-quiz-catalog.sql
```

Die lokale Testinstanz lässt sich mit `sh scripts/shia-quiz-local.sh stop` anhalten. `sh scripts/shia-quiz-local.sh reset` setzt ihre Daten zurück und lädt den Testbestand erneut.

Die veröffentlichte App verwendet den Katalogstatus von `quizduell`. Eine Freigabe erfordert einen geprüften Fragenbestand mit konkreten Quellen, eine Entscheidung zu Gastkonten und Missbrauchsschutz, eine Aufbewahrungsregel für abgelaufene Räume sowie geklärte Nutzungsrechte. Die Datei `supabase/fixtures/shia_quiz_v4.sql` aktiviert den lokalen Testmodus und gehört ausschließlich in Testinstanzen.

## Wortlisten über Supabase pflegen

Die App startet mit den eingebauten Wortlisten. Um den vorhandenen Katalog aus Supabase zu laden, die Werte aus dem Dialog **Connect** in `.env` eintragen.

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://<projekt>.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=<publishable-key>
```

Nach Änderungen an `.env` den Entwicklungsserver neu starten oder die Website neu exportieren. Die App liest beim Start die aktiven Kategorien aus `public.categories`, die aktiven Begriffe aus `public.terms` und ihre Übersetzungen aus `public.term_translations`. Fehlt eine Liste oder ist Supabase nicht erreichbar, verwendet das Spiel dafür die eingebauten Begriffe. Spielernamen, eigene Begriffe und der Spielstand bleiben lokal.

Im bestehenden Supabase-Katalog steht der Imposter-Tipp in `public.term_translations.hint`. Pro Begriff und Sprache lässt sich dort ein eigener Tipp eintragen. Die Migration füllt die bisherigen Kategorienamen als Startwerte ein. Bei leerem Tipp oder ohne Supabase-Katalog zeigt das Spiel die Kategorie.

## Admin-Dashboard

Fünf schnelle Tipps auf das Logo in der Spieleübersicht öffnen direkt den Editor. Dort lassen sich Shia-Imposter-Begriffe mit Übersetzungen und Tipps, Hangmann-Wörter sowie Kreuzworträtsel mit Hinweisen und Lösungen pflegen.

Die App speichert bearbeitete Imposter-Kategorien und Hangmann- oder Kreuzworträtsel-Sprachen lokal im aktuellen Browser oder auf dem Gerät. Beim nächsten Öffnen des Spiels verwendet sie die gespeicherte Liste für diese Auswahl. Für übrige Listen lädt sie die verfügbaren Supabase-Inhalte oder die eingebauten Startinhalte. Die Freigabeskripte für Hangmann und das Kreuzworträtsel gelten weiterhin.
