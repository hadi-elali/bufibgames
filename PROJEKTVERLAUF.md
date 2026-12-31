# Projektverlauf und Übergabe

Diese Datei ist das gemeinsame, fortlaufende Arbeitsprotokoll für alle LLMs an diesem Projekt. Vor jeder Aufgabe lesen und nach jeder Aufgabe einen neuen Eintrag ergänzen. Den aktuellen Stand bei Bedarf aktualisieren, frühere Einträge erhalten und keine Zugangsdaten eintragen. Angaben zu früheren Arbeiten beruhen auf dem sichtbaren Repository; unbekannte Details nicht erfinden.

## Aktueller Stand (29.12.2026)

- **Projekt:** „Imposter – Shia Edition“, ein Spiel für 3 bis 16 Personen auf einem gemeinsamen Gerät. Das Repository liegt im Ordner `shia-imposter`; daneben liegt eine eigenständige HTML-Datei.
- Die App verwendet Expo SDK 58, React Native, TypeScript und Expo Router. Die Spielrouten liegen unter `src/app/games/`, die Spiellogik in `src/game/` und `src/games/`.
- Shia Imposter enthält Rollenverteilung, Hinweisrunden, Abstimmung und Timer. Hangmann - Shia Edition bietet vor und während der Runde ein Zahnrad für App-Sprache, Ton, Schwierigkeitsstufe und drei bis zehn erlaubte Fehler. Oberfläche, Wörter und Buchstabentasten folgen der App-Sprache. Ein Sprachwechsel während des Spiels startet eine neue Runde. Die Regeln sind vor und während der Runde abrufbar. Auf der Startansicht lassen sich Ton, Schwierigkeitsstufe und Fehlerlimit auch direkt einstellen. Das Fehlerlimit liegt standardmäßig bei sechs Perlen.
- Shia Imposter, Hangmann und Kreuzworträtsel haben Spielrouten. Quizduell ist ein Platzhalter. Kachel und direkter Aufruf von Hangmann und Kreuzworträtsel richten sich nach `public.games`. Der Expo-Entwicklungsmodus ermöglicht eine lokale Vorschau bei `coming_soon`.
- Die Shia-Imposter-Kachel und das Titelbild im Spiel verwenden `assets/images/shia-imposter-title-image.png`.
- Hangmann zeigt `assets/images/hangman-logo.png` auf der Kachel und vor dem Rundenstart. `assets/game/tasbih-background.jpg` dient als Spielhintergrund.
- Shia Imposter und Hangmann können Supabase-Wortlisten laden und greifen bei fehlenden Listen auf eingebaute Wörter zurück. Hangmann liest bei `published` aktive Einträge auf Deutsch, Englisch, Arabisch oder Farsi. Schwierigkeitsstufe und Fehlerlimit gelten ab der nächsten Runde. Konfiguration erfolgt über lokale Umgebungsvariablen.
- Der Mehrspiele-Katalog definiert Hangmann unter der Spiel-ID `hangman` mit `coming_soon`. `supabase/hangman_seed_shia.sql` enthält 30 Begriffe zum schiitischen Islam in vier Sprachen. `supabase/hangman_seed_de.sql` enthält die allgemeine deutsche Startwortliste. `supabase/hangman_publish.sql` enthält die separate Freigabe. Der Bereitstellungsstand der verbundenen Datenbank ist offen.
- Kreuzworträtsel enthält je sechs Rätsel auf Deutsch, Englisch, Arabisch und Farsi. Die Kachel und der Einstieg nutzen `assets/images/crossword-logo.png`. Die Spieleübersicht rahmt das Logo wie bei Shia Imposter ein. App-Sprache, Ton und Schwierigkeitsfilter sind vor und während des Spiels einstellbar. Bei `published` verwendet die App gültige, aktive Rätsel aus dem Supabase-Katalog, sofern welche in der App-Sprache vorhanden sind. `supabase/crossword_seed.sql` enthält die 24 eingebauten Rätsel für den Import. `supabase/crossword_publish.sql` enthält die separate Freigabe.
- Fünf schnelle Tipps auf das Logo der Spieleübersicht öffnen `/admin` direkt. Das Dashboard speichert bearbeitete Imposter-Kategorien und Hangmann- oder Kreuzworträtsel-Sprachen lokal im Browser oder auf dem Gerät. Die Spiele verwenden für übrige Listen den vorhandenen öffentlichen Katalog oder die eingebauten Startinhalte.
- Der GitHub-Actions-Workflow für Pages startet beim Push auf `main`. Der Push von `12266d6` wurde erfolgreich veröffentlicht. Der lokal korrigierte Workflow übernimmt die öffentliche Supabase-Konfiguration aus GitHub-Secrets oder Repository-Variablen.
- Am 29.12.2026 war `37b670b` („kreuzworträsel“) der sichtbare Commit. Weitere Einstellungsänderungen und der erweiterte Rätselkatalog lagen im Arbeitsverzeichnis.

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

### 29.12.2026 – Einstellungen für Hangmann wie in Shia Imposter

- **Bearbeitung:** Codex (OpenAI, GPT-6).
- **Ergebnis:** Das Zahnrad öffnet den Einstellungsdialog schon auf der Startansicht. Beide Spiele verwenden dieselbe Auswahl für Deutsch, Englisch, Arabisch und Farsi. „Übernehmen“ speichert die App-Sprache, den Ton, die Schwierigkeit und das Fehlerlimit. Ein Sprachwechsel im Spiel startet eine neue Runde mit passendem Wort und Alphabet. Änderungen an Schwierigkeit und Fehlerlimit greifen ab der nächsten Runde.
- **Prüfung:** Lint, TypeScript und die Expo-Exporte für Web, iOS und Android waren erfolgreich. Komponententests prüften den Dialog vor und während des Spiels, das Verwerfen und Speichern, den Wiederaufruf, alle vier Sprachen, das Anwenden der Rundeneinstellungen und die Sprachauswahl in Shia Imposter.

### 29.12.2026 – Titelbild, neue Rätsel und Einstellungen für Kreuzworträtsel

- **Bearbeitung:** Codex (OpenAI, GPT-6).
- **Ergebnis:** Das generierte Titelbild erscheint in der Spieleübersicht und auf der Spielstartseite. Vier neue Themen je Sprache bringen 16 weitere Rätsel mit 128 neuen Hinweisen. Der SQL-Import umfasst alle 24 Rätsel mit 188 Hinweisen. Die Sprache wird im gemeinsamen Auswahlfeld der Spiele gewählt. Ton und Schwierigkeitsfilter werden lokal gespeichert. Ein Sprachwechsel führt zurück zur Rätselauswahl.
- **Prüfung:** Lint, TypeScript und die Expo-Exporte für Web, Android und iOS waren erfolgreich. Komponententests lösten alle 24 Gitter, verglichen App-Daten und SQL-Import und prüften die vier Sprachen, das Speichern und Verwerfen von Einstellungen sowie die Tastatursperre im Dialog. In PGlite waren der wiederholte Import, der Erhalt bestehender Einträge und die öffentliche Sichtbarkeit nach Freigabe erfolgreich.
- **Offen:** Der Import in die verbundene Supabase-Datenbank erfordert einen Schreibzugang. Lokal war ein öffentlicher App-Schlüssel vorhanden.

### 29.12.2026 – Kreuzworträtsel-Logo an Shia Imposter angelehnt

- **Bearbeitung:** Codex (OpenAI, GPT-6).
- **Ergebnis:** ImageGen hat anhand des vorhandenen Shia-Imposter-Logos einen transparenten Schriftzug „Crossword – Shia Edition“ mit kleinem Rätselgitter erzeugt. Die Kachel verwendet denselben gestapelten Kartenrahmen wie Shia Imposter. Auch die Spielstartseite zeigt das neue Logo.
- **Prüfung:** PNG mit Alphakanal geprüft. Komponententests bestätigen den gemeinsamen Kartenrahmen, die proportionale Darstellung und den Einsatz auf der Spielstartseite in allen vier Sprachen. Lint, TypeScript und die Expo-Exporte für Web, Android und iOS waren erfolgreich.

### 29.12.2026 – Hangmann-Logo passend zu Crossword und Imposter

- **Bearbeitung:** Codex (OpenAI, GPT-6).
- **Ergebnis:** Das integrierte ImageGen-Werkzeug hat den Schriftzug „Hangmann – Shia Edition“ mit einer kleinen Tasbih-Gebetskette erstellt. Die Spieleübersicht und die Startansicht nutzen dasselbe transparente PNG im Format 1500 × 500 Pixel. Beim Rundenstart blendet die Spielansicht das Logo aus, damit der Buchstabentastatur mehr Platz bleibt.
- **Prüfung:** PNG mit Alphakanal geprüft. Komponententests bestätigen den gemeinsamen Kartenrahmen, das Logo auf der Startansicht und den Übergang in die Runde für alle vier App-Sprachen. Lint, TypeScript und die Expo-Exporte für Web, Android und iOS waren erfolgreich.

<details>
<summary>ImageGen-Prompt mit Crossword und Imposter als Bildreferenzen</summary>

```text
Create one new original transparent game logo for the third title in this exact game series. Use the two supplied project images as sibling style and layout references (image 1 CROSSWORD; image 2 IMPOSTER). Text: the single headline must read exactly HANGMANN, spelled H-A-N-G-M-A-N-N, eight letters, with both final N letters visibly distinct. The only other text is exactly SHIA EDITION on the gold ribbon. Match the references' proportions, typesetting and stacked composition very closely: chunky playful rounded arcade lettering across a shallow arch, white-to-icy-blue letter faces, thick nearly black navy outlines, dimensional deep violet extrusion, and a golden-yellow curled ribbon with orange tails beneath the middle of the title. One small group of four-point golden sparkles at each far end. Subtly adapt the ribbon's existing dark diamond accents by using a single small golden tasbih prayer-bead loop with a short tassel as a compact emblem on the ribbon's right folded tail, clear of the subtitle and the main letters. The emblem should be secondary, and the ribbon should stay proportional to the reference. Strong legibility at mobile game-card scale. Target a wide 3:1 artboard with snug transparent margins all around, everything within frame. Genuine empty alpha surrounding the logo, no rectangular background, no drop shadow on the canvas, no scene, no extra words or letters. Keep all eight headline letters plain and equally readable.
```

</details>

### 29.12.2026 – Veröffentlichung auf GitHub Pages geprüft

- **Bearbeitung:** Codex (OpenAI, GPT-6).
- **Ergebnis:** Für das bestehende Repository `hadi-elali/shia-imposter` ist ein statischer Expo-Export mit `experiments.baseUrl` auf `/shia-imposter` und Veröffentlichung vom Branch `gh-pages` möglich.
- **Prüfung:** Lint und TypeScript waren erfolgreich. In einer temporären Kopie erzeugte der statische Export die Startseite und die drei Spielseiten. Die lokalen Ressourcen in den vier HTML-Dateien verweisen über den Repository-Pfad auf vorhandene Dateien.
- **Offen:** Die Pages-Einstellungen und die Veröffentlichung auf GitHub stehen aus. Die Freigabe von Hangmann und Kreuzworträtsel hängt weiterhin vom Supabase-Katalog ab.

### 29.12.2026 – Admin-Dashboard für Spieleinhalte

- Bearbeitet von Codex (OpenAI, GPT-6).
- Fünf Tipps in Folge auf das Logo öffnen das Dashboard. Nach dem Login lassen sich Imposter-Begriffe, Übersetzungen und Tipps, Hangmann-Wörter sowie Kreuzworträtsel mit Rastervorschau anlegen und bearbeiten. Supabase prüft die Admin-Freigabe serverseitig. Änderungen an einem Rätsel mit seinen Hinweisen werden gemeinsam gespeichert.
- Lint, TypeScript und Expo-Exporte für Web, iOS und Android waren erfolgreich. Komponententests prüften den Logo-Einstieg, Anmeldung und Zugriff, Eingabeprüfung und Speicherung für alle drei Spiele. PGlite prüfte den Import, die Zugriffsrechte, veraltete Bearbeitungsstände, das Zurückrollen fehlgeschlagener Rätseländerungen und den Lesezugriff aus dem öffentlichen Spielekatalog.
- Die Migration und die Freischaltung des ersten Kontos im verbundenen Supabase-Projekt sind in der README beschrieben. Die Datenbankprüfung lief lokal.

### 29.12.2026 – Automatische Veröffentlichung auf GitHub Pages eingerichtet

- **Bearbeitung:** Codex (OpenAI, GPT-6).
- **Ergebnis:** `.github/workflows/pages.yml` exportiert die Expo-Website bei Pushes auf `main` und veröffentlicht das Build-Artefakt über GitHub Pages. Der Workflow ist auch manuell für `main` startbar und liest die öffentliche Supabase-Konfiguration aus GitHub-Repository-Variablen.
- **Prüfung:** Workflow-YAML, Lint, TypeScript und der statische Webexport nach `npm ci` mit Node 24 waren lokal erfolgreich. Startseite, Admin-Seite und die drei Spielseiten wurden mit ihren Ressourcen unter `/shia-imposter` geprüft. Der Export mit Testwerten bestätigte die Übergabe der Supabase-Variablen an das Bundle.
- **Offen:** Die Pages-Quelle im GitHub-Repository auf **GitHub Actions** stellen, die Supabase-Variablen für den Webbuild hinterlegen und den Workflow im ersten Push auf `main` ausführen.

### 29.12.2026 – Admin-Dashboard ohne Anmeldung

- Bearbeitet von Codex (OpenAI, GPT-6).
- Fünf Tipps auf das Logo öffnen den Editor direkt. Speichern verwendet die lokale App- oder Browserablage, getrennt nach Imposter-Kategorie und Sprache der beiden anderen Spiele. Die drei Spiele laden gespeicherte Inhalte beim Öffnen. Die noch ausstehende Admin-Migration und die Anmeldung wurden aus dem Arbeitsverzeichnis entfernt.
- Lint, TypeScript und die Expo-Exporte für Web, iOS und Android waren erfolgreich. Komponententests prüften den Logo-Einstieg, die Bearbeitung und das erneute Laden für alle drei Spiele, inaktive Inhalte, isolierte Sprachlisten und öffentliche Supabase-Lesezugriffe.

### 30.12.2026 – Freigabe der Spiele geprüft

- Codex (OpenAI, GPT-6) hat die Freigabe für Hangmann und Kreuzworträtsel anhand des Supabase-Katalogs und der Spielrouten nachvollzogen. Beide Spiele werden bei `published` in der öffentlichen App spielbar. Quizduell hat nur eine Platzhalter-Kachel. Der Schalter im Admin-Editor gilt für einzelne Inhalte im aktuellen Browser oder auf dem Gerät.
- Lint und TypeScript waren erfolgreich. Der Status im verbundenen Supabase-Projekt wurde weder abgefragt noch geändert.

### 31.12.2026 – Supabase-Konfiguration für den Pages-Build korrigiert

- **Bearbeitung:** Codex (OpenAI, GPT-6).
- **Ergebnis:** Der GitHub-Workflow liest `EXPO_PUBLIC_SUPABASE_URL` und `EXPO_PUBLIC_SUPABASE_KEY` zuerst aus Repository-Secrets und ersatzweise aus Variablen. Er prüft vor dem Webexport den Schlüsseltyp und meldet fehlende Werte im Build-Protokoll. Die README beschreibt beide Konfigurationswege.
- **Prüfung:** Der veröffentlichte Pages-Build enthielt keine Supabase-Projekt-URL. Die öffentliche REST-Abfrage am verbundenen Supabase-Projekt lieferte `published` für Hangmann und Kreuzworträtsel. Workflow-Prüfung, Lint, TypeScript und lokaler Webexport mit eingebetteter Supabase-Konfiguration waren erfolgreich.
- **Offen:** Der nächste Push auf `main` muss die korrigierte Workflow-Datei enthalten, damit GitHub den Fix veröffentlicht.

## Vorlage für weitere Einträge

```markdown
### JJJJ-MM-TT – Kurzer Titel

- **Bearbeitung:** Assistent/Modell, soweit bekannt.
- **Ergebnis:** Was wurde geändert und warum?
- **Prüfung:** Ausgeführte Prüfungen und Ergebnisse; nicht ausgeführte Prüfungen mit Grund.
- **Offen:** Bekannte Probleme, nächste Schritte und wichtige Übergabehinweise.
```
