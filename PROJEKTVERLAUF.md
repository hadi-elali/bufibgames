# Projektverlauf und Übergabe

Diese Datei ist das gemeinsame, fortlaufende Arbeitsprotokoll für alle LLMs an diesem Projekt. Vor jeder Aufgabe lesen und nach jeder Aufgabe einen neuen Eintrag ergänzen. Den aktuellen Stand bei Bedarf aktualisieren, frühere Einträge erhalten und keine Zugangsdaten eintragen. Angaben zu früheren Arbeiten beruhen auf dem sichtbaren Repository; unbekannte Details nicht erfinden.

## Aktueller Stand (02.01.2027)

- **Projekt:** „Imposter – Shia Edition“, ein Spiel für 3 bis 16 Personen auf einem gemeinsamen Gerät. Das Repository liegt im Ordner `shia-imposter`; daneben liegt eine eigenständige HTML-Datei.
- Die Spieleübersicht bietet Gastmodus und Supabase-Spielerkonten mit Anzeigename und Abmeldung. Shia Imposter ist zusätzlich als gewertete Online-Partie für 3 bis 16 Personen verfügbar. Die gemeinsame Rangliste zählt Siege daraus und aus SHIA QUIZ by BufiB. Die neue Migration wurde lokal eingespielt. Der Produktionseinsatz steht aus.
- Die App verwendet Expo SDK 58, React Native, TypeScript und Expo Router. Die Spielrouten liegen unter `src/app/games/`, die Spiellogik in `src/game/` und `src/games/`.
- Die arabischen Mengenformen stehen auch in Laufzeitumgebungen ohne `Intl.PluralRules` zur Verfügung. Die gemeinsame Übersetzungsdatei lässt sich dort beim Start laden.
- In Shia Imposter kann die Gruppe am gemeinsamen Gerät nach der Rollenverteilung einen Imposter-Sieg im Spielmenü bestätigen.
- Shia Imposter enthält Rollenverteilung, Hinweisrunden, Abstimmung und Timer. Hangmann - Shia Edition bietet vor und während der Runde ein Zahnrad für App-Sprache, Ton, Schwierigkeitsstufe und drei bis zehn erlaubte Fehler. Oberfläche, Wörter und Buchstabentasten folgen der App-Sprache. Ein Sprachwechsel während des Spiels startet eine neue Runde. Die Regeln sind vor und während der Runde abrufbar. Auf der Startansicht lassen sich Ton, Schwierigkeitsstufe und Fehlerlimit auch direkt einstellen. Das Fehlerlimit liegt standardmäßig bei sechs Perlen.
- Shia Imposter, Hangmann und Kreuzworträtsel haben Spielrouten. Kachel und direkter Aufruf von Hangmann, Kreuzworträtsel und SHIA QUIZ by BufiB richten sich nach `public.games`. Der Expo-Entwicklungsmodus ermöglicht eine lokale Vorschau bei `coming_soon`.
- SHIA QUIZ by BufiB ist unter `/games/quizduell` als V4-Online-Duell in App und Web integriert. Die isolierte lokale Supabase-Instanz lädt 72 reguläre und 32 goldene Karten aus dem nachgereichten deutschen V4-Export. Auch das verbundene Supabase-Projekt stellt diese 104 Karten für Online-Duelle auf der veröffentlichten Website als V4-Testbestand bereit. Die App kennzeichnet den Bestand und die historischen Quellenangaben als ungeprüft. Menüs und Bedienung unterstützen Deutsch, Englisch, Arabisch und Farsi. Im lokalen Arbeitsstand folgen Gestaltung und Duellpausen der verlinkten V4-Webvorlage. Die neue Duellmigration wurde in der lokalen Testinstanz geprüft.
- Die Shia-Imposter-Kachel und das Titelbild im Spiel verwenden `assets/images/shia-imposter-title-image.png`.
- Die Quizduell-Kachel, der Spieleinstieg und der Duellkopf verwenden `assets/images/shia-quiz-logo.png` im Arcade-Stil der anderen Spiele.
- Hangmann zeigt `assets/images/hangman-logo.png` auf der Kachel und vor dem Rundenstart. `assets/game/tasbih-background.jpg` dient als Spielhintergrund.
- Shia Imposter und Hangmann können Supabase-Wortlisten laden und greifen bei fehlenden Listen auf eingebaute Wörter zurück. Hangmann liest bei `published` aktive Einträge auf Deutsch, Englisch, Arabisch oder Farsi. Schwierigkeitsstufe und Fehlerlimit gelten ab der nächsten Runde. Konfiguration erfolgt über lokale Umgebungsvariablen.
- Der Mehrspiele-Katalog legt Hangmann und Kreuzworträtsel bei der Ersteinrichtung mit `coming_soon` an. Im verbundenen Supabase-Projekt haben beide Spiele den Status `published`. `supabase/hangman_seed_shia.sql` enthält je 30 Begriffe zum schiitischen Islam in vier Sprachen. `supabase/hangman_seed_de.sql` enthält die allgemeine deutsche Startwortliste. `supabase/hangman_publish.sql` enthält die separate Freigabe.
- Kreuzworträtsel enthält je sechs Rätsel auf Deutsch, Englisch, Arabisch und Farsi. Die Kachel und der Einstieg nutzen `assets/images/crossword-logo.png`. Die Spieleübersicht rahmt das Logo wie bei Shia Imposter ein. App-Sprache, Ton und Schwierigkeitsfilter sind vor und während des Spiels einstellbar. Bei `published` verwendet die App gültige, aktive Rätsel aus dem Supabase-Katalog, sofern welche in der App-Sprache vorhanden sind. `supabase/crossword_seed.sql` enthält die 24 eingebauten Rätsel für den Import. `supabase/crossword_publish.sql` enthält die separate Freigabe.
- Ahlul Bayt Memory ist über die Spieleübersicht und `/games/memory` verfügbar. Die eingebaute Vollrunde kombiniert die Namen und Titel des Propheten Muhammad, Fatimas und der zwölf Imame. Die Kurzrunde mischt sieben dieser Paare. Spielregeln, Sprache, Ton und Rundengröße sind in der Spielansicht erreichbar.
- Erklär’s! – Shia Edition ist über die Spieleübersicht und `/games/erklaers` verfügbar. Zwei Teams spielen abwechselnd mit einem gemeinsamen Stapel aus 30 eingebauten Karten. Spieltexte und Karten folgen der App-Sprache. Teamnamen, Zugdauer und Rundenzahl sind vor dem Spiel einstellbar. Standard sind 60 Sekunden und drei Runden.
- Im Admin-Dashboard lassen sich unter Ahlul Bayt Memory eigene Decks mit Textpaaren pro Sprache anlegen, bearbeiten und deaktivieren. Aktive Decks stehen im Spiel neben dem eingebauten Deck zur Auswahl. Die Speicherung erfolgt lokal im Browser oder auf dem Gerät.
- Versregen ist über die Spieleübersicht und `/games/verse-rain` verfügbar. Für die Suren 110 bis 114 stehen Arabisch und lateinische Umschrift gemeinsam auf jeder Verskarte und in der Sammlung. Die Karten fallen 160 Pixel in 9 Sekunden im normalen und in 15 Sekunden im langsamen Tempo. Das Spiel nutzt die App-Sprache und Toneinstellung, speichert das Falltempo separat und verlinkt die Quellen für den arabischen Text und die Rezitationen.
- Fünf schnelle Tipps auf das Logo der Spieleübersicht öffnen `/admin` direkt. Das Dashboard speichert bearbeitete Imposter-Kategorien und Hangmann- oder Kreuzworträtsel-Sprachen lokal im Browser oder auf dem Gerät. Die Spiele verwenden für übrige Listen den vorhandenen öffentlichen Katalog oder die eingebauten Startinhalte.
- Die Website ist unter [bufib games](https://hadi-elali.github.io/bufibgames/) veröffentlicht. Der Pages-Workflow im GitHub-Repository `hadi-elali/bufibgames` startet bei Pushes auf `main` und liest die öffentliche Supabase-Konfiguration aus den Repository-Variablen `EXPO_PUBLIC_SUPABASE_URL` und `EXPO_PUBLIC_SUPABASE_KEY`.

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

### 31.12.2026 – Hangmann und Crossword auf GitHub Pages freigeschaltet

- **Bearbeitung:** Codex (OpenAI, GPT-6).
- **Ergebnis:** Die öffentliche Datenbankabfrage lieferte `published` für beide Spiele. Der Pages-Build hatte keine Supabase-Konfiguration, weil im GitHub-Repository keine passenden Variablen oder Secrets hinterlegt waren. Die Projekt-URL und der öffentliche Publishable Key wurden als Repository-Variablen hinterlegt. Der Pages-Workflow auf `main` veröffentlichte die Website erneut. [Workflow-Lauf](https://github.com/hadi-elali/bufibgames/actions/runs/53006356358)
- **Prüfung:** Das veröffentlichte Bundle enthält die Konfiguration. Beide Spielrouten antworten mit HTTP 200. In Chrome wurden beide Spiele aus der Übersicht geöffnet, gestartet und mit einer Buchstabeneingabe geprüft. Lint und TypeScript waren erfolgreich.

### 31.12.2026 – Ahlul Bayt Memory hinzugefügt

- **Bearbeitung** durch Codex (OpenAI, GPT-6).
- **Ergebnis** ist ein Memory mit 14 Namens- und Titelpaaren gemäß dem zwölfer-schiitischen Verzeichnis in [Al-Mizan, Band 1, Anhang A](https://al-islam.org/al-mizan-exegesis-quran-volume-1-sayyid-muhammad-husayn-tabatabai/appendix-chronological-list-fourteen-infallibles). Die Karte von Imam Ali passt zu Amir al-Mu’minin. Bei Namensgleichheit unterscheidet die Nummer des Imams die Karten. Die Runde behält beim Sprachwechsel ihren Fortschritt. Die Spielinhalte werden mit der App ausgeliefert.
- **Grafiken** aus dem integrierten ImageGen-Werkzeug liegen als `assets/images/memory-logo.png` und `assets/game/memory-background.jpg` im Projekt. Das Hangmann-Logo diente als Stilreferenz für den Schriftzug.
- **Prüfung** mit Lint, TypeScript und Expo-Exporten für Web, Android und iOS. Der Logiktest prüfte beide Rundengrößen, alle Kartengesichter in vier Sprachen, Mischen, passende und unpassende Karten, die Eingabesperre und den Rundengewinn. In Chrome wurden der Einstieg aus der Spieleübersicht, beide Grafiken, das 390-Pixel-Layout, alle 14 Paare, der Neustart, Sprachwechsel in der Runde und das erneute Laden der Einstellungen geprüft.

<details>
<summary>ImageGen-Prompts für Logo und Hintergrund</summary>

```text
Create an original transparent logo for a sibling game in this collection. Use the supplied Hangmann logo as the style reference. The only headline must read exactly MEMORY, spelled M-E-M-O-R-Y. The only other text must read exactly AHLUL BAYT, on a warm gold ribbon below. Match the reference’s playful rounded arcade lettering, icy white-to-blue faces, dark navy outlines, dimensional violet depth, and a few small gold sparkles. Place a small pair of overlapping decorated memory cards beside the word, subordinate to the text. Wide approximately 3:1 composition, everything within frame, crisp at small sizes, genuinely transparent surrounding canvas, no scene or extra text.

Create a landscape background illustration for an Ahlul Bayt educational memory card game. Show a quiet Islamic courtyard at blue hour, with an elegant ivory arched colonnade, deep indigo shadows, subtle turquoise geometric tilework and a few warm brass lanterns around the edges. Use soft painterly lighting and keep the center dark and low-detail so cream cards and text stay legible. No people, portraits, calligraphy, letters, logos, cards or watermarks.
```

</details>

## Vorlage für weitere Einträge

```markdown
### JJJJ-MM-TT – Kurzer Titel

- **Bearbeitung:** Assistent/Modell, soweit bekannt.
- **Ergebnis:** Was wurde geändert und warum?
- **Prüfung:** Ausgeführte Prüfungen und Ergebnisse; nicht ausgeführte Prüfungen mit Grund.
- **Offen:** Bekannte Probleme, nächste Schritte und wichtige Übergabehinweise.
```

### 31.12.2026 – Ideen für weitere Spiele

- Codex (OpenAI, GPT-6) hat den Spielkatalog, vorhandene Themen und lokale Routen geprüft. Ahlul Bayt Memory und Verse Rain sind im Arbeitsverzeichnis als Spielrouten vorhanden. Quizduell ist als Platzhalter eingetragen.
- Vorgeschlagen wurden ein lokales Quizduell, ein Teamspiel zum Erklären von Begriffen, ein Sortierspiel, eine Kartenrunde zu Orten und ein Deduktionsspiel mit gestaffelten Hinweisen. Die Arbeit blieb bei Vorschlägen.
- `npm run lint` und `./node_modules/.bin/tsc --noEmit` waren erfolgreich. Lint meldete Warnungen zur experimentellen Modulunterstützung in Node.

### 31.12.2026 – Versregen hinzugefügt

- **Bearbeitung** durch Codex (OpenAI, GPT-6).
- **Ergebnis** ist ein Spiel mit fallenden Verskarten für An-Nasr, Al-Masad, Al-Ichlās, Al-Falaq und An-Nās. Im Standardtempo erreichen die Karten nach 3,2 Sekunden den unteren Rand und bleiben dort antippbar. Beim Einsammeln und Anhören fallen die übrigen Karten weiter. Nach dem letzten Vers spielt die gesamte Sure mit synchroner Hervorhebung. Das mit ImageGen gestaltete Logo `assets/images/verse-rain-logo.png` übernimmt den Schriftzugstil und das gelbe Band der bestehenden Spiele.
- **Quellen** sind das Tanzil Project für den unverändert gespeicherten arabischen Text und Aaqib Azeez für die CC0-Rezitationen. Die Audiodateien wurden als Mono-MP3 neu kodiert. Alle fünf Aufnahmen sind einzeln im Spiel verlinkt. [Tanzil Project](https://tanzil.net/) · [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Recitations_of_the_Qur%27an_by_Aaqib_Azeez)
- **Prüfung** in Chrome bei 390 Pixel Breite umfasste Spielekachel, sechs Quellenlinks, alle 23 Verse in fünf Runden, Bewegung während der Wiedergabe und nach einem richtigen Tipp, Hörhilfe, ganze Rezitation mit Hervorhebung, Neustart und gespeicherte Einstellungen einschließlich arabischer Oberfläche. Alle Verse wurden mit dem Tanzil-Export verglichen. Lint sowie die Expo-Exporte für Web, Android und iOS liefen erfolgreich.
- **Offen** war beim letzten TypeScript-Lauf die parallel in Arbeit befindliche Route `/games/erklaers`. Der Lauf meldete diesen einen Katalogeintrag.

### 31.12.2026 – Eigene Memory-Decks im Admin-Dashboard

- **Bearbeitung** durch Codex (OpenAI, GPT-6).
- **Ergebnis** ist ein Deck-Editor mit Deckname, Kartenpaaren und Aktivschalter. Die Speicherung nutzt den vorhandenen lokalen Spielkatalog. Eigene Decks sind nach Sprache getrennt und erscheinen im Memory, wenn sie aktiv sind. Die Kurzrunde ist für Decks mit mehr als sieben Paaren verfügbar.
- **Prüfung** in Chrome bei 390 Pixel Breite umfasste den Einstieg über das Logo, Fehler bei leeren und doppelten Kartentexten, Anlegen, Bearbeiten, Deaktivieren, Wiederöffnen, Deutsch und Arabisch, den Gewinn mit eigenen Karten und den Wechsel zum 14-Paare-Deck. Der Logiktest prüfte eigene Decks mit 1 bis 22 Paaren und beide Rundengrößen. Lint, TypeScript und die Expo-Exporte für Web, Android und iOS waren erfolgreich.

### 31.12.2026 – Erklär’s! – Shia Edition hinzugefügt

- Bearbeitet von Codex (OpenAI, GPT-6).
- Die Spielroute `/games/erklaers` bietet Teamübergabe, Countdown, Kartenaktionen, Zwischenstand und Endstand mit Sieg oder Gleichstand. Die Teams greifen über alle Züge auf denselben gemischten Stapel zu. Die 30 Begriffe stammen aus den Imposter-Wortlisten und haben je drei verbotene Wörter auf Deutsch, Englisch, Arabisch und Farsi. Die App speichert Einstellungen für Zugdauer und Rundenzahl lokal.
- Das integrierte ImageGen-Werkzeug erzeugte `assets/images/erklaers-logo.png` nach Vorlage der Logos von Hangmann und Memory. Das transparente Logo erscheint auf der Kachel und der Startansicht.
- Lint, TypeScript und der Webexport waren erfolgreich. In Chrome wurde die Route aus der Kachel geöffnet. Der weitere Browserdurchlauf wurde im Freigabedialog abgelehnt. Ein lokaler Komponententest prüfte den Ablauf mit simulierter Zeit bis zum Endstand, einschließlich Zeitablauf, Kartenwechsel, Teamwechsel, schneller Doppeltipps, abgelaufener Eingaben, Gleichstand, Sieg und Neustart.

<details>
<summary>ImageGen-Prompt für das Logo</summary>

```text
Create one original game logo for this same family of games, for the game about describing and guessing words. Reference image 1 (Hangmann) guides the lettering, shades, and Shia Edition ribbon. Reference image 2 (Memory) guides the scale and placement of a small game-specific emblem. The one main headline reads exactly ERKLÄR’S! (E R K L Ä R apostrophe S exclamation, keep both distinct umlaut dots above the Ä, and keep the apostrophe distinct). The only other lettering reads exactly SHIA EDITION centered on the gold ribbon. Match the sibling logos: large rounded, gently arched icy white-to-blue arcade lettering, strong nearly black navy outlines, dimensional deep violet extrusion, a wide warm yellow curled ribbon with orange tails beneath, and a few small four-point gold sparkles. Place a small compact emblem of two overlapping speech bubbles, in gold and light turquoise with navy outlines, at the end of the headline like the cards beside MEMORY. The bubbles contain no letters. Keep the emblem smaller than the main word, and keep the headline legible at mobile card scale. Wide 3:1 artboard with snug transparent margins all around, everything within frame, genuine empty alpha outside the logo, no rectangular background, cast shadow, extra text, watermark, or scene.
```

</details>

### 31.12.2026 – Metro-Webserver nach Modulfehler neu gestartet

- Bearbeitet von Codex (OpenAI, GPT-6).
- Der bisherige Metro-Prozess auf Port 8081 lief mit Node.js 23.3.0. Die installierte Expo-Version schließt diese Node-Version aus. Metro wurde mit Node.js 24.19.0, leerem Bundler-Cache und aktivierter Dateiüberwachung neu gestartet. Die README beschreibt die Node-Version und den Neustart bei einem Modulfehler.
- Lint und TypeScript waren erfolgreich. In einer separaten Chrome-Sitzung wurden die Spieleübersicht, der Aufruf von Memory, Versregen und Erklär’s! aus der Übersicht sowie ein erneutes Laden mit umgangenem Browsercache geprüft. Alle angeforderten Metro-Bundles antworteten mit HTTP 200. Der gemeldete Fehler ließ sich in dieser Sitzung nicht reproduzieren.

### 31.12.2026 – Lokale Projektports freigegeben

- Bearbeitet von Codex (OpenAI, GPT-6).
- Auf Wunsch wurden Metro auf Port 8081, der lokale Python-Server auf Port 8396 und die Chrome-Testsitzung auf Port 9346 beendet. Die anschließende Listener-Prüfung bestätigte, dass diese Ports und der angebotene Ausweichport 8082 frei waren. Lint und TypeScript waren erfolgreich.

### 01.01.2027 – SHIA-QUIZ-Unterlagen für einen Codex-Prompt zusammengefasst

- **Bearbeitung:** Codex (OpenAI, GPT-6).
- **Ergebnis:** Die vorliegenden Quiz-Unterlagen hinsichtlich V4-Duellregeln, geplanten V5-Erweiterungen, Fragenbestand und offenen Entscheidungen für einen Kontextprompt ausgewertet. Das übergebene Verzeichnis enthält nicht die in der Dokumentation referenzierten nummerierten Ordner mit Quellcode und Fragenexporten.
- **Prüfung:** Markdown-Unterlagen, Einstieg, ausgewählte Seiten der Gesamtdokumentation und Blattnamen der Entwicklungsübersicht geprüft. `npm run lint` und `./node_modules/.bin/tsc --noEmit` waren erfolgreich; Lint meldete experimentelle Node-Modulwarnungen.

### 01.01.2027 – Zentralen SHIA-QUIZ-Kontext erstellt

- **Bearbeitung:** Codex (OpenAI, GPT-6).
- **Ergebnis:** `assets/shia-quiz/CODEX_GESAMTKONTEXT.md` bündelt den Duellablauf, den V5-Plan, die redaktionellen Qualitätsvorgaben, technische Leitlinien, Zukunftsideen und offene Entscheidungen für spätere Aufträge. Der neu hinzugefügte Gesamtleitfaden ist bytegleich mit dem vorhandenen `Leitfaden.md`; die übrigen Originaldateien blieben erhalten.
- **Prüfung:** Leitfäden und ausgewählte zusätzliche PDF-Kapitel mit der Zusammenfassung abgeglichen. `npm run lint` und `./node_modules/.bin/tsc --noEmit` waren erfolgreich; Lint meldete experimentelle Node-Modulwarnungen.
- **Offen:** Der vollständige Fragenexport und die in der Übergabe referenzierten nummerierten Ordner liegen im vorhandenen Quiz-Ordner nicht vor. Die neue Datei fasst die Unterlagen zusammen und ersetzt sie für Detailprüfungen nicht.

### 01.01.2027 – Design und App-Anbindung im SHIA-QUIZ-Kontext ergänzt

- **Bearbeitung:** Codex (OpenAI, GPT-6).
- **Ergebnis:** `assets/shia-quiz/CODEX_GESAMTKONTEXT.md` um die Designvorgaben, vorhandene Q14-, Bild- und Studienressourcen sowie die Einbindung in die bestehende Expo-/React-Native-App mit Supabase ergänzt. Die dokumentierten historischen Quizfarben und die tatsächliche Palette und Typografie der App sind getrennt eingeordnet.
- **Prüfung:** Designleitfaden, Ressourcendateien, ausgewählte Grafiken und Studienskripte sowie aktuelle Projektdateien für Katalog, UI, Palette, Navigation und Supabase gelesen. `npm run lint` und `./node_modules/.bin/tsc --noEmit` liefen erfolgreich; Lint meldete experimentelle Node-Modulwarnungen.
- **Offen:** Nutzungsrechte und Auswahl der tatsächlich verwendeten Gestaltung sowie die nicht im Designordner vorhandenen historischen WebP- und DM-Sans-Dateien vor einer etwaigen Verwendung klären.


### 01.01.2027 – SHIA QUIZ by BufiB als V4-Duell integriert

- **Bearbeitung** durch Codex (OpenAI, GPT-6).
- **Ergebnis** ist ein privates Online-Duell mit eingeladenen Gastsitzungen, sechs Tieravataren, alternierender Themenwahl, vier regulären Themenrunden und Finale. Die goldene Frage verweist auf eine Erklärung aus den ersten zwölf Karten. Dazu kommen persönliche Zeitmessung, Auflösung und Erklärung, Bereitschaft zwischen Runden, Zwischenstand, Ergebnisvergleich, Rückblick und beidseitige Revanche. Ein Raum gilt 24 Stunden ab Anlage oder letzter Spielaktion. Beim Fortsetzen derselben Gastsitzung bleiben Position und Frist erhalten.
- **Integration.** Die Route und die Kachel verwenden das bereitgestellte Q14-Motiv, die Quizfarben und die bestehenden App-Komponenten für Ton und Sprache. Menüs liegen in vier Sprachen vor. Die deutsche Fragensprache ist pro Duell fest. Die GitHub-Pages-Webversion verwendet dieselbe Expo-Route.
- **Daten und Zugriff.** Die Migration `20270101000000_create_shia_quiz.sql` legt private Tabellen für Inhalte, Fassungen, Quellen, Prüfprotokoll und Partien an. Supabase serialisiert Aktionen je Raum und prüft Mitgliedschaft, Fristen, Antworten, Wertung und Übergänge. Das Duell speichert die konkreten Kartenfassungen und ihre Optionen. Die Lösung wird nach der eigenen Auflösung sichtbar. Konkrete Gegenantworten erscheinen im gemeinsamen Rückblick. Die Auswahl der Revanche bevorzugt Karten außerhalb der unmittelbar vorherigen Partie.
- **Testbestand.** Die nachgereichten Fassungen `V4_Fragen_104.csv` und `V4_Fragen_104.json` stimmen überein. Alle Karten ließen sich den 59 Angaben in `V4_Quellenverweise.csv` zuordnen. Die lokale Fixture übernimmt die historischen Angaben und enthält keine fachlichen Freigaben. `V5_SQL_Objekte.csv` wurde als Objektverzeichnis gelesen.
- **Prüfung.** `npx expo lint`, `npx tsc --noEmit` und Expo-Exporte für Web, iOS und Android waren erfolgreich. Zwei vollständige API-Duelle deckten einen 16:16-Gleichstand, ein entschiedenes Ergebnis, falsche und verspätete Antworten, wiederholte und gleichzeitige Aufrufe, getrennte Spieleransichten, Fortsetzen und Revanche ab. Ein rückrollbarer PostgreSQL-Test prüfte Katalogwechsel, zu wenig spielbare Fragen, Raumablauf und die Freigabesperre. In zwei getrennten Chrome-Sitzungen bei 390 und 1100 Pixeln lief ein Duell von der Kachel und dem Einladungslink über Neuladen während der Frage bis zu Ergebnis, Rückblick und Revanche. Alle vier Menüsprachen und RTL für Arabisch und Farsi wurden im Browser geprüft. Native Geräte wurden im Rahmen dieser Aufgabe nicht interaktiv geprüft.
- **Offen.** Für eine Freigabe fehlen fachliche und rechtliche Prüfung von Fragen, Quellen und verwendetem Motiv, freigegebene Sprachfassungen sowie die Betriebsentscheidungen zu Gastanmeldung, zusätzlichem Missbrauchsschutz, Löschung abgelaufener Räume und Sicherung. V5-Joker und Redaktionsworkflow bleiben Planung. Die Testanleitung steht in der README. Die Ausführungen liefen ausschließlich lokal.

### 01.01.2027 – Startfehler bei fehlendem `Intl.PluralRules` behoben

- **Bearbeitung** durch Codex (OpenAI, GPT-6).
- **Ergebnis.** Die gemeinsame Übersetzungsdatei prüft die Verfügbarkeit von `Intl.PluralRules`. Fehlt der Konstruktor, wählt eine integrierte Regel die arabische Mengenform. Der gemeldete Importfehler verhinderte, dass Expo Router die vorhandenen Standardexporte laden konnte. [Arabische Mengenformen in Unicode CLDR](https://www.unicode.org/cldr/charts/49/supplemental/language_plural_rules.html#ar)
- **Prüfung.** Der Test reproduzierte den ursprünglichen Fehler und renderte das Root-Layout mit simuliertem React Native bei verfügbarem und fehlendem `Intl.PluralRules` sowie ohne `Intl`. 2.012 geprüfte Zahlen ergaben dieselbe arabische Pluralkategorie wie die native Implementierung. Die Mengentexte wurden in allen vier App-Sprachen verglichen. Lint, TypeScript und die Expo-Exporte für Web, iOS und Android waren erfolgreich. Der statische Webexport lief auch mit deaktiviertem `Intl.PluralRules` erfolgreich.
- **Offen.** Der Start auf einem nativen Gerät wurde nicht interaktiv geprüft.

### 01.01.2027 – Gastanmeldungen für SHIA QUIZ freigeschaltet

- **Bearbeitung** durch Codex (OpenAI, GPT-6).
- **Ergebnis.** Auf Wunsch anonyme Gastanmeldungen im verbundenen Supabase-Projekt über die Auth-Verwaltung aktiviert. Die lokale Testinstanz hatte die Einstellung bereits aktiv.
- **Prüfung.** Die öffentliche Auth-API bestätigt die aktivierte Gastanmeldung. Die mitgeprüften Auth-Einstellungen für reguläre Anmeldungen, CAPTCHA, Rate-Limit und Website-URL behielten ihre Werte. `npx expo lint` und `npx tsc --noEmit` waren erfolgreich.
- **Offen.** Der verbundene Katalog führt `quizduell` als `published`, aber die lesende Datenbankprüfung fand die Duellfunktion und das private Quiz-Schema noch nicht. Für spielbare Online-Duelle fehlen dort die Quiz-Migration und ein freigegebener Fragenbestand. Der Eingriff betraf die Auth-Einstellung.

### 01.01.2027 – V4-Testbestand für Online-Duelle übernommen

- **Bearbeitung** durch Codex (OpenAI, GPT-6).
- **Ergebnis.** Die JSON- und CSV-Exporte in `assets/shia-quiz/datenbank/` stimmen überein. Das bereits eingerichtete private Supabase-Quizschema erhielt alle 104 gelieferten deutschen Karten in acht Themen, darunter 32 Goldfragen mit Basisbezug. Die 59 historischen Quellenangaben wurden unverändert übernommen. Gastduelle nutzen den V4-Testmodus. Die Website kennzeichnet den Bestand und die Quellen als fachlich ungeprüft.
- **Prüfung.** Den leeren Zielbestand und die betroffenen Katalogdaten vor dem Import lesend gesichert. Eine rückrollbare Transaktion verglich alle Kartenfelder und Lernbezüge mit dem gelieferten JSON und stellte den leeren Ausgangszustand wieder her. Nach dem Import bestätigte Supabase die Kartenzahlen und das aktive Testkennzeichen. Auf der veröffentlichten Website lief ein vollständiges Duell in zwei getrennten Chrome-Sitzungen über Raumcode, Einladungslink, Wiederaufnahme und Goldfrage bis zu Ergebnis, Rückblick und Revanche.
- **Projektchecks.** Expo-Lint war erfolgreich. Der lokale TypeScript-Check meldete Fehler in parallelen, noch in Arbeit befindlichen Quiz-Oberflächendateien. Der Import erforderte keine Änderung an diesen Dateien und keinen Web-Deploy.

### 02.01.2027 – Design und Spielablauf von SHIA QUIZ an die Webvorlage angepasst

- Bearbeitet von Codex (OpenAI, GPT-6).
- Unter `/games/quizduell` verwenden Einstieg, Lobby, Kategorien, Fragen und Auswertung das Nachtmotiv, den Schriftzug und die illustrierten Avatare und Themenbilder der BufiB-Webvorlage. Das Layout ist für schmale und breite Ansichten ausgelegt. Die Runde beginnt erst über die Startkarte. Kategorien werden ausgewählt und bestätigt. Die Frage zeigt einen 25-Sekunden-Timer mit Ring und Leiste.
- Nach einer Themenrunde meldet sich jeder Spieler für den eigenen Übergang bereit. Die Kategorienwahl wird verfügbar, sobald beide die letzte Erklärung verlassen haben und die Person am Zug bereit ist. Die zweite Person kann später in die freigeschaltete Runde einsteigen. Die Auswertung vergleicht Runden und Statistiken, die aufklappbare Rückschau zeigt Lösungen und Quellen. Über das Duellmenü lässt sich die Sitzung später wieder öffnen oder für beide beenden.
- Lint, TypeScript und die Expo-Exporte für Web, Android und iOS waren erfolgreich. Zwei Browser-Sitzungen bei 390 und 1100 Pixeln spielten ein vollständiges Duell einschließlich Beitritt per Einladungslink, Wiederaufnahme bei laufender Frage, Goldfrage, Rückblick, Revanche und Beenden. Der lokale API-Test spielte zwei weitere Duelle und prüfte unabhängige Bereitschaft, Zeitablauf, Zugriff auf Antworten und das Beenden während einer Frage.
- Die neue SQL-Migration wurde in der isolierten lokalen Supabase-Instanz geprüft. Produktionsmigration und Veröffentlichung des App-Arbeitsstands stehen aus. Die Referenzseite diente als Vorlage. Native Laufzeitprüfungen auf Geräten wurden nicht durchgeführt.

### 02.01.2027 – Technischen Ablauf des SHIA-QUIZ-Duells nachvollzogen

- Bearbeitet von Codex (OpenAI, GPT-6).
- Im lokalen Arbeitsstand wurden Supabase-Sitzungen, Raumcode, HTTP-Abfragen im Abstand von 1,4 Sekunden sowie serverseitige Zustandsübergänge, Zeitlimit und Wertung anhand des Clients und der SQL-Migrationen nachvollzogen.
- Expo-Lint und TypeScript waren erfolgreich. Anwendungscode und Produktionsdatenbank wurden für diese Auskunft nicht geändert.

### 02.01.2027 – Spielerkonten und gemeinsame Rangliste ergänzt

- **Bearbeitung** durch Codex (OpenAI, GPT-6).
- **Ergebnis** sind Registrierung, Anmeldung, Abmeldung und Gastmodus sowie die Rangliste mit Punkten, gemeinsamen Rängen bei Gleichstand und eigener Platzierung. Im Imposter-Onlineraum verteilt Supabase die Rollen, erfasst geheime Stimmen und entscheidet den Sieg. Quizduelle nutzen die vorhandene Antwortprüfung. Das Backend erfasst die berechtigten Konten beim Start und verbucht je Sieg 10 Punkte pro berechtigtem Gewinnerkonto. Eine eindeutige Datenbankregel begrenzt die Gutschrift auf einmal pro Partie und Konto.
- **Prüfung** über die lokale Supabase-API mit Gästen, registrierten Gewinnern und Verlierern, Teamsiegen einschließlich ausgeschiedener Mitglieder, geheimer Abstimmung, Abbruch, späterer Registrierung, Wiederholung und Ranggleichstand. Der Quizduell-Test prüfte Gleichstand, Sieg, Niederlage, Revanche und Abbruch. In drei Chrome-Sitzungen wurden Registrierung, Gastzugang, Raumaufbau und Beitritt geprüft. Die Einstiegspfade bis zur Rangliste wurden über die API vollständig durchlaufen. Lint, TypeScript und die Expo-Exporte für Web, Android und iOS waren erfolgreich.
- **Offen** sind die Migration und Bereitstellung im Zielprojekt sowie dort die Auth-Konfiguration und gegebenenfalls der Versand der Bestätigungs-E-Mails. Die README beschreibt die Einrichtung.

### 02.01.2027 – Quizduell-Logo an die anderen Spiele angepasst

- Bearbeitet von Codex (OpenAI, GPT-6).
- Das integrierte ImageGen-Werkzeug erstellte anhand von Hangmann und Memory den neuen Schriftzug „SHIA QUIZ“ mit dem goldenen Band „by BufiB“. Das transparente PNG im Format 1320 × 440 Pixel erscheint auf der Kachel, im Einstieg und im Duellkopf. Das Q14-Emblem dient als kleine Grafik in Fragekarten und als Ersatzmotiv für fehlende Themenbilder im Rundeneinstieg.
- Lint, TypeScript und die Expo-Exporte für Web, iOS und Android waren erfolgreich. In Chrome wurde die Darstellung in der Spieleübersicht und im Quiz-Einstieg bei 390 und 1100 Pixeln geprüft. Die Änderung liegt im lokalen Arbeitsstand.

<details>
<summary>ImageGen-Prompt für das Quizduell-Logo</summary>

```text
Create one original wide transparent arcade game wordmark for the same game collection as images 1 and 2, the Hangmann and Memory style references. Image 3 supplies the current quiz title and attribution only. The new logo must read exactly “SHIA QUIZ” on a SINGLE line, in eight clean regular letters with a visible gap between the two words, and exactly “by BufiB” centered on the ribbon below. Match the first two logos closely: bold chunky rounded letters across a gentle shallow arch, icy white-to-light-blue gradient on every letter, heavy almost-black navy outline, simple deep violet arcade extrusion, and a golden-yellow curled banner with orange tails beneath the center. Set the ribbon text in bold dark navy. Put a small four-point gold sparkle and a tiny companion sparkle at each outer end, like Hangmann. The initials and all eight letters should be equally clear, especially Q. Keep the low, wide silhouette of the first reference, aiming for an approximately 3:1 tightly framed logo so it is readable at 160 pixels wide. Use a single centered graphic with enough empty space to crop to that wide ratio. Genuine empty transparency around the silhouette. No dome, flag, separate badge, cast shadow, mockup, background or other lettering.
```

</details>

### 02.01.2027 – Siegbedingungen von Shia Imposter nachgesehen

- Bearbeitet von Codex (OpenAI, GPT-6).
- Die App zeigt den Sieg des Imposters automatisch an, sobald nach einer Abstimmung mindestens so viele Imposter wie andere Personen übrig sind. Bei aktivierter „Letzter Chance“ genügt nach der Enttarnung ein richtiger Tipp. „Runde auflösen“ zeigt Begriff und Rollen ohne Siegerwertung.
- Lokale Rundenlogik, Ergebnisanzeige und Online-Wertung im Quellcode geprüft. Expo-Lint und TypeScript waren erfolgreich.

### 02.01.2027 – Versregen verlangsamt und Umschrift ergänzt

- Bearbeitet von Codex (OpenAI, GPT-6).
- Die Fallstrecke wurde von 86 auf 160 Pixel verlängert. Im normalen Tempo dauert der Fall 9 Sekunden, im langsamen Tempo 15 Sekunden. Alle 23 Karten sowie die gesammelten Verse zeigen die lateinische Umschrift unter dem arabischen Text. Die Umschrift orientiert sich an der Aussprache bei einer Pause am Versende. [Koran-Transliteration der Universität Duisburg-Essen](https://www.uni-due.de/imperia/md/content/katheol/koran_transliter.pdf#page=296)
- Lint, TypeScript und der Expo-Webexport waren erfolgreich. In Chrome bei 320 und 390 Pixel Breite wurden alle fünf Suren, Kartentexte mit und ohne Lautsprecher, die Sammlung, Deutsch und Arabisch, der Halt am unteren Rand, beide Falltempi, Pause und Fortsetzen sowie die Anzeige ohne Bewegung geprüft. Der Vergleich mit dem vorherigen Stand bestätigte alle 23 arabischen Originaltexte und die Zeitmarken der Rezitation.

### 02.01.2027 – Brevo-Versand für Supabase Auth vorbereitet

- Bearbeitet von Codex (OpenAI, GPT-6).
- Die README beschreibt die Einrichtung von Brevo als SMTP-Relay für die Bestätigungsmails der Spielerkonten und den Zustelltest. Die App verwendet E-Mail und Passwort, die Registrierung löst die Bestätigung aus.
- Die öffentliche Auth-API des verbundenen Projekts bestätigte, dass E-Mail-Registrierungen möglich sind und eine Bestätigung erfordern. Die Konto-Route auf GitHub Pages lieferte HTTP 404. Lint und TypeScript waren erfolgreich.
- Offen sind der authentifizierte Absender und SMTP-Schlüssel aus Brevo, die Einrichtung im Supabase-Dashboard und der Zustelltest. Die Supabase CLI meldete einen fehlenden Management-Zugang.
