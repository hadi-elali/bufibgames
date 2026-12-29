# Projektverlauf und Übergabe

Diese Datei ist das gemeinsame, fortlaufende Arbeitsprotokoll für alle LLMs an diesem Projekt. Vor jeder Aufgabe lesen und nach jeder Aufgabe einen neuen Eintrag ergänzen. Den aktuellen Stand bei Bedarf aktualisieren, frühere Einträge erhalten und keine Zugangsdaten eintragen. Angaben zu früheren Arbeiten beruhen auf dem sichtbaren Repository; unbekannte Details nicht erfinden.

## Aktueller Stand (29.12.2026)

- **Projekt:** „Imposter – Shia Edition“, ein Spiel für 3 bis 16 Personen auf einem gemeinsamen Gerät. Das Repository liegt im Ordner `shia-imposter`; daneben liegt eine eigenständige HTML-Datei.
- Die App verwendet Expo SDK 58, React Native, TypeScript und Expo Router. Die Spielrouten liegen unter `src/app/games/`, die Spiellogik in `src/game/` und `src/games/`.
- Shia Imposter enthält Rollenverteilung, Hinweisrunden, Abstimmung und Timer. Hangmann - Shia Edition folgt der zentralen App-Sprache für Oberfläche, Wörter und Buchstabentasten. Auf der Startansicht werden Ton, Schwierigkeitsstufe und drei bis zehn erlaubte Fehler gewählt und beim Spielstart lokal gespeichert. Das Fehlerlimit liegt standardmäßig bei sechs Perlen. Die Regeln sind vor und während der Runde abrufbar.
- Shia Imposter, Hangmann und Kreuzworträtsel haben Spielrouten. Quizduell ist ein Platzhalter. Kachel und direkter Aufruf von Hangmann und Kreuzworträtsel richten sich nach `public.games`. Der Expo-Entwicklungsmodus ermöglicht eine lokale Vorschau bei `coming_soon`.
- Die Shia-Imposter-Kachel und das Titelbild im Spiel verwenden `assets/images/shia-imposter-title-image.png`.
- Hangmann verwendet `assets/game/tasbih-logo.png` auf der Kachel und im Spiel sowie `assets/game/tasbih-background.jpg` als Spielhintergrund.
- Shia Imposter und Hangmann können Supabase-Wortlisten laden und greifen bei fehlenden Listen auf eingebaute Wörter zurück. Hangmann liest bei `published` aktive Einträge auf Deutsch, Englisch, Arabisch oder Farsi. Schwierigkeitsstufe und Fehlerlimit gelten ab der nächsten Runde. Konfiguration erfolgt über lokale Umgebungsvariablen.
- Der Mehrspiele-Katalog definiert Hangmann unter der Spiel-ID `hangman` mit `coming_soon`. `supabase/hangman_seed_shia.sql` enthält 30 Begriffe zum schiitischen Islam in vier Sprachen. `supabase/hangman_seed_de.sql` enthält die allgemeine deutsche Startwortliste. `supabase/hangman_publish.sql` enthält die separate Freigabe. Der Bereitstellungsstand der verbundenen Datenbank ist offen.
- Kreuzworträtsel enthält je zwei Rätsel auf Deutsch, Englisch, Arabisch und Farsi. Bei `published` verwendet es gültige, aktive Rätsel aus dem bestehenden Supabase-Katalog, sofern welche in der App-Sprache vorhanden sind. `supabase/crossword_publish.sql` enthält die separate Freigabe.
- Am 29.12.2026 war `30f93cb` („hangmann“) der sichtbare Commit auf `main`. Weitere Hangman-Änderungen und die Umbenennung des Titelbilds lagen im Arbeitsverzeichnis.

## Nachvollziehbare bisherige Entwicklung

- 27.12.2026: Initiales Expo-Projekt eingecheckt (`1f00c7c`).
- 27.12.2026: Shia-Imposter-Spiel mit Spiellogik, Oberflächen, Übersetzungen, Wortlisten und Supabase-Anbindung eingecheckt (`039122c`).
- 27.12.2026: Startseite und Spielroute für „bufib games“ sowie Markenassets und Spielkatalog eingecheckt (`59aac39`).
- Danach bzw. noch uncommittet: Weitere Änderungen an Spiel und Startseite sowie SQL für übersetzte Tipps und einen Mehrspiele-Katalog; genaue Urheberschaft und Zeitpunkt sind aus dem Arbeitsverzeichnis nicht sicher bestimmbar.

## Arbeitsprotokoll

### 29.12.2026 – Projektdokumentation eingerichtet

- **Bearbeitung:** Codex (OpenAI; genaue Modellbezeichnung nicht separat bestätigt).
- **Ergebnis:** Dieses Protokoll aus Repository, README, Git-Historie und sichtbaren Änderungen erstellt. `AGENTS.md` verpflichtet künftige Assistenten, es zu lesen und nach jeder Aufgabe fortzuschreiben; `CLAUDE.md` verweist bereits auf diese Anweisungen.
- **Prüfung:** Repository und Git-Status gelesen; `npm run lint` und `npx tsc --noEmit` erfolgreich ausgeführt. Beide meldeten Node-Warnungen zu experimenteller Modulunterstützung.
- **Offen:** Bestehende uncommitete Änderungen und tatsächlichen Supabase-Bereitstellungsstand bei weiterer Arbeit berücksichtigen.

### 29.12.2026 – Umbenennung des Titelbilds geprüft

- **Bearbeitung:** Codex (OpenAI).
- **Ergebnis:** Das JPEG liegt unter `assets/images/shia-imposter-title-image.png`. Die Suche nach Verweisen auf seinen alten Dateinamen ergab keine Treffer. Spieleübersicht und Spielansicht laden `assets/game/logo.webp`.
- **Prüfung:** Alter und neuer Dateistand haben denselben SHA-256-Hash. `npm run lint` und `./node_modules/.bin/tsc --noEmit` waren erfolgreich. Beim Lint-Lauf erschienen Node-Warnungen zur experimentellen Modulunterstützung.

### 29.12.2026 – Hangman eingebaut

- Bearbeitet von Codex (OpenAI).
- Die Kachel führt zur Expo-Router-Route `/games/hangman`. Das Spiel verwendet die vorhandenen Buttons, Nunito und die App-Palette sowie eine eingebaute Wortliste für lokale Tests. Die zwölf deutschen Startwörter und die öffentliche Freigabe stehen in getrennten SQL-Dateien.
- React-Komponententests deckten Gewinn, Niederlage, Neustart, sechs Zeichenschritte, gemischte Tastatur- und Buttoneingaben, Umlaute und ß ab. Der Supabase-Client wurde mit simulierten Antworten geprüft. Beide SQL-Dateien und die Zugriffspolicies wurden in einer lokalen PostgreSQL-Instanz mit PGlite geprüft. Lint, TypeScript, serverseitiger Routenaufruf sowie Expo-Exporte für Web, Android und iOS waren erfolgreich.
- Der Chrome-Durchlauf entfiel nach abgelehnter Freigabe. Die Startwörter und die Veröffentlichung können bei Bedarf im Supabase SQL Editor ausgeführt werden.

### 29.12.2026 – JPEG als Shia-Imposter-Titelbild eingebunden

- **Bearbeitung:** Codex (OpenAI).
- **Ergebnis:** Die Bildquelle im Spielkatalog und in der Spielansicht auf `assets/images/shia-imposter-title-image.png` umgestellt.
- **Prüfung:** Lint, TypeScript und der Expo-Webexport waren erfolgreich. Das exportierte JPEG stimmt bytegenau mit der Quelldatei überein.

### 29.12.2026 – Viersprachige Hangman-Wortliste zum schiitischen Islam

- Bearbeitet von Codex (OpenAI).
- `supabase/hangman_seed_shia.sql` bereitet 120 Einträge für `public.hangman_words` vor, je 30 auf Deutsch, Englisch, Arabisch und Farsi. Die aktuelle Spiellogik liest deutsche Einträge.
- In PGlite gegen das Mehrspiele-Schema geprüft. Ein erneuter Import erzeugt keine Wortduplikate und behält individuelle Änderungen und den Freigabestatus bei. Beide Wortlisten lassen sich gemeinsam einspielen. Lint und TypeScript waren erfolgreich.

### 29.12.2026 – Spiel in Shia-man umbenannt

- Bearbeitet von Codex (OpenAI).
- Kachel, Spielüberschrift, Ladehinweise und Browser-Titel verwenden „Shia-man“. Der SQL-Katalog aktualisiert die Titel bei erneutem Einspielen. Die Spielroute ist `/games/hangman`.
- Lint und TypeScript waren erfolgreich. Die Texte wurden in allen vier App-Sprachen geprüft. In PGlite wurden Ersteinrichtung, Aktualisierung und erneutes Einspielen der Katalogtitel geprüft.

### 29.12.2026 – Tasbih als Anzeige für Fehlversuche eingebaut

- Bearbeitet von Codex (OpenAI).
- Die sechs Tasbih-Perlen wechseln bei Fehlversuchen von Gold zu Grau. Die Spielkachel beschreibt dies in allen vier App-Sprachen.
- Der React-Komponententest prüfte die Perlenfarben bei null bis sechs Fehlversuchen sowie Gewinn, Niederlage und Neustart. Lint, TypeScript und die Expo-Exporte für Web, iOS und Android waren erfolgreich.

### 29.12.2026 – Tasbih gestaltet und Spielmenüs ergänzt

- Bearbeitet von Codex (OpenAI).
- Kachel, Spielüberschrift, Browser-Titel und SQL-Katalog verwenden „Tasbih – Shia Edition“. Ein generiertes Perlenlogo und ein stimmungsvoller Innenhof wurden als App-Assets eingebunden.
- Tasbih und Shia Imposter verwenden dieselbe Dialogkomponente und dieselben Spieltöne. Die Regeln sowie die Einstellungen für App-Sprache, Ton und Schwierigkeit sind aus der Spielansicht erreichbar. Die Schwierigkeit gilt ab der nächsten Runde und wird lokal gespeichert. Die Wörter sind deutsch, die Oberfläche ist in vier Sprachen verfügbar.
- Der React-Komponententest prüfte Spielregeln, Tastatursperre im Dialog, Annehmen und Verwerfen von Einstellungen sowie die Auswahl ab der nächsten Runde und das erneute Laden der Einstellungen. Lint, TypeScript und die Expo-Exporte für Web, Android und iOS waren erfolgreich. In PGlite wurden Ersteinrichtung, Aktualisierung des Titels und der Status `coming_soon` geprüft.

### 29.12.2026 – Web-Bundling von Shia Imposter geprüft

- Bearbeitet von Codex (OpenAI, GPT-6).
- Der gemeldete Metro-Fehler trat laut Stacktrace beim inkrementellen Aktualisieren des Modulgraphen auf. Bei der Prüfung lieferte der laufende Entwicklungsserver für `/games/shia-imposter`, das Expo-Router-Einstiegsbundle und zwei Abrufe des separaten Spielbundles jeweils HTTP 200. Der laufende Server wurde dafür weiterverwendet.
- `npm run lint`, `./node_modules/.bin/tsc --noEmit` und der Expo-Webexport in ein temporäres Verzeichnis waren erfolgreich. Änderungen am Anwendungscode waren für diese Prüfung nicht erforderlich.

### 29.12.2026 – Tasbih mit einstellbaren Fehlversuchen und viersprachigen Wörtern

- Bearbeitet von Codex (OpenAI).
- Die Tasbih-Kachel wurde von der Spielerzahl befreit. Die zentrale Sprachauswahl bestimmt Wortliste, Alphabet und Schreibrichtung. Die Einstellungen bieten drei bis zehn erlaubte Fehler. Pro Versuch wird eine Perle angezeigt. Änderungen am Fehlerlimit werden beim nächsten Spiel wirksam.
- Komponententests prüften Sprachwechsel, Buchstabentasten und Schreibrichtung in allen vier Sprachen, die eingebauten Wörter, das Fehlerlimit sowie das Speichern und Verwerfen von Einstellungen. Beide SQL-Startlisten wurden in PGlite eingespielt. Alle 132 Begriffe waren mit ihrem jeweiligen Alphabet lösbar. Lint, TypeScript und die Expo-Exporte für Web, Android und iOS waren erfolgreich.

### 29.12.2026 – Einstellungen vor der ersten Tasbih-Runde

- Bearbeitet von Codex (OpenAI).
- Tasbih zeigt beim Öffnen die Einstellungen und den Button „Spiel starten“. Erst nach dem Start werden das Spielwort und die Buchstabentastatur eingerichtet. Startansicht und Einstellungsdialog verwenden dieselben Bedienelemente.
- Komponententests prüften den Start nach verzögertem Laden der Wortliste, die Übernahme der Einstellungen in die erste Runde, den Wiedereinstieg, den Start in allen vier Sprachen und den Freigabestatus. Lint, TypeScript und die Expo-Exporte für Web, Android und iOS waren erfolgreich.

### 29.12.2026 – Spiel in Hangmann - Shia Edition umbenannt

- Bearbeitet von Codex (OpenAI).
- Die Kachel, Spielüberschrift, Ladehinweise, der Browser-Titel und der SQL-Katalog verwenden den neuen Namen. Die Route lautet `/games/hangman`.
- Lint, TypeScript, Startablauf in allen vier Sprachen, Expo-Webexport und serverseitige Ausgabe des Titels geprüft. Die Titelaktualisierung und den Status `coming_soon` lokal in PGlite geprüft.

### 29.12.2026 – Kreuzworträtsel eingebaut

- **Bearbeitung:** Codex (OpenAI, GPT-6).
- **Ergebnis:** Die Kachel führt zu `/games/crossword`. Acht eingebaute Rätsel zum schiitischen Islam unterstützen Touch-Eingabe, Browser-Tastatur, Hinweiswahl und Lösungsprüfung. Das Raster folgt der App-Sprache und verläuft auf Arabisch und Farsi von rechts nach links. App-Sprache, Ton, Spielregeln und Freigabe folgen den vorhandenen Spielabläufen. Eigene Rätsel können über die bestehenden Supabase-Tabellen geladen werden.
- **Prüfung:** Lint, TypeScript und die Expo-Exporte für Web, iOS und Android waren erfolgreich. Logik- und Komponententests prüften alle acht Lösungen, die vier Sprachen, das Wechseln von Hinweisen, Fehleingaben, Löschen, die Erfolgsanzeige, Supabase-Ersatzdaten und den Freigabestatus. Die Route antwortete im lokalen Expo-Server mit HTTP 200. Die Freigabe und die Sichtbarkeit von veröffentlichten und ausgeblendeten Einträgen wurden in PGlite geprüft.
- **Offen:** Die Freigabe in der verbundenen Supabase-Datenbank steht aus. Die Ausführung des interaktiven Chrome-Tests wurde im Freigabedialog abgelehnt.

## Vorlage für weitere Einträge

```markdown
### JJJJ-MM-TT – Kurzer Titel

- **Bearbeitung:** Assistent/Modell, soweit bekannt.
- **Ergebnis:** Was wurde geändert und warum?
- **Prüfung:** Ausgeführte Prüfungen und Ergebnisse; nicht ausgeführte Prüfungen mit Grund.
- **Offen:** Bekannte Probleme, nächste Schritte und wichtige Übergabehinweise.
```
