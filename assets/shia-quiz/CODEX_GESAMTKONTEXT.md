# SHIA QUIZ by BufiB – Gesamtkontext für Codex

Stand der Zusammenfassung: 01.01.2027. Die Konzepte und der historische Übergabestand stammen überwiegend vom 31.12.2026. Diese Datei ist der gemeinsame Einstieg für spätere Arbeiten am Quiz in `shia-imposter`; sie ersetzt weder die Originalunterlagen noch einen konkreten Entwicklungsauftrag.

## 1. Auftrag und Einordnung

SHIA QUIZ ist ein Wissens- und Lernspiel zum Islam aus Sicht der Zwölfer-Schia. Zwei Personen beantworten in einem Duell dieselben inhaltlichen Fragen. Sachliche Auflösungen, verständliche Erklärungen und nachvollziehbare Quellen sind Teil des Spiels. Eine goldene Lernfrage greift eine bereits gezeigte Erklärung auf. Religiöse Inhalte und die Gestaltung sollen respektvoll, altersgerecht und fachlich geprüft sein.

**Zielumgebung:** bestehende App „bufib games“ mit Expo, React Native, TypeScript, Expo Router und Supabase. `AGENTS.md` und `PROJEKTVERLAUF.md` vor jeder Aufgabe lesen; den tatsächlichen Code, die aktuellen Versionen, die vorhandenen UI-, Sprach-, Katalog- und Supabase-Muster vor Änderungen prüfen. Laut Projektverlauf ist Quizduell bisher ein Platzhalter; dies bei einer neuen Aufgabe erneut verifizieren. Navigation und Anpassungen an bestehende Spiele sollen den Projektregeln folgen. Mobile Nutzbarkeit, iOS, Android, Web, Barrierefreiheit und RTL berücksichtigen.

**Herkunft:** Die Unterlagen beschreiben ein separates, früheres Webspiel V4 sowie eine getrennte lokale Testredaktion und einen Entwicklungsplan V5. Ihr Implementierungs- und Abnahmestand ist nicht der Stand dieser App. Frühere Cloudflare-D1-, Workers- und Python-Aufträge sind historische Projektinformationen und keine Vorgabe, den vorhandenen Stack auszutauschen. Der Ordner `assets/shia-quiz/` enthält nicht die in der Übergabe genannten nummerierten ZIP-Ordner, den V4-Quellcode oder die Fragenexporte. Verweise darauf sind kein Nachweis, dass sie hier verfügbar sind.

**Statusbezeichnungen in dieser Datei:** „V4-Referenz“ beschreibt das dokumentierte frühere Verhalten; „V5-Plan“ die spätere geplante Erweiterung; „langfristig“ eine weitere Produktidee. Keine dieser Bezeichnungen bedeutet, dass die Funktion hier bereits implementiert oder für eine Veröffentlichung freigegeben ist. Für das Verhalten der vorhandenen App ist der aktuelle Code maßgeblich; bei widersprüchlichen Konzepten gelten die neueren dokumentierten Entscheidungen und Nachtrag 1 vor älteren Entwürfen. Entscheidungen, deren vollständiger Wortlaut fehlt, bleiben offen.

### Konkreter Einstieg für Codex in dieses Projekt

Diese Datei ist als vollständiger Kontext für einen konkreten Folgeauftrag gedacht. Entwickle SHIA QUIZ als Bestandteil der **bestehenden React-Native-/Expo-App und ihrer Website** und verwende **Supabase** für die benötigte Datenhaltung und serverseitige Funktionen. Passe die Umsetzung an die zum Arbeitszeitpunkt aktuelle App-Version, ihre Bedienung, ihr Design, ihre unterstützten Plattformen und ihre bestehenden Konventionen an. Die Website ist die Web-Ausgabe des vorhandenen Expo-Projekts; entwickle für das Quiz keine getrennte Website. Übernimm das Spielkonzept und die Designideen aus dieser Datei, ohne den historischen Webprototyp oder dessen Infrastruktur als technische Grundlage vorauszusetzen.

Vor Änderungen `AGENTS.md`, `PROJEKTVERLAUF.md`, `package.json` und den betroffenen Code lesen. Der sichtbare Stand vom 01.01.2027 bietet folgende Einstiegspunkte; sie sind bei jeder Aufgabe erneut zu prüfen:

| Bereich | Vorhandener Einstieg |
| --- | --- |
| Spieleübersicht | `src/games/catalog.ts` enthält `quizduell` als Platzhalter ohne eigene Route; `src/app/index.tsx` zeigt die Übersicht. |
| Navigation und Spiele | Expo Router unter `src/app/`, Spielrouten unter `src/app/games/`, zugehörige Logik und Oberflächen außerhalb der Routen unter `src/game/` und `src/games/`. |
| Gestaltung und Einstellungen | `src/constants/palette.ts`, `src/game/ui.tsx`, `src/game/dialogs.tsx`, `src/game/session.tsx`, `src/game/i18n.ts` sowie vorhandene Spiele und ihre Einstellungsansichten. |
| Supabase | `src/lib/supabase.ts` nutzt `@supabase/supabase-js` und öffentliche Expo-Umgebungsvariablen; vorhandene SQL-Dateien unter `supabase/` und Katalogzugriffe als Ausgangspunkt prüfen. |
| Freigabe und Administration | `src/games/status.ts` enthält Statuslogik. Das bestehende App-Admin-Dashboard nutzt laut Projektverlauf lokale Speicherung; das ist keine geschützte Mehrpersonenredaktion für Quizfragen. |

Der aktuelle Supabase-Client schaltet Sitzungsspeicherung und automatisches Token-Refresh ab. Für ein sicheres Online-Duell und eine spätere geschützte Redaktion deshalb Identität, Sitzungen, Zugriffsrechte, Realtime beziehungsweise Synchronisierung und serverseitige Spielbefehle für den beauftragten Umfang bewusst entwerfen und prüfen, statt bestehende Authentifizierung anzunehmen. Öffentliche Client-Schlüssel sind keine Berechtigung für privilegierte Operationen; privilegierte Schlüssel gehören nicht in App oder Website. Nutze migrationsfähige, überprüfbare Supabase-Änderungen und befolge die projektweiten Entwicklungs- und Testregeln.

### Design und Bedienung – Quizkonzept in die App übertragen

Die Datei `design/Leitfaden.md` beschreibt die frühere Quizidentität; `design/` enthält dazu Vorlagen und Studien. Sie sind die Referenz für den Charakter von SHIA QUIZ. Die aktuelle App hat eine eigene visuelle Sprache: `src/constants/palette.ts` verwendet unter anderem Creme `#F3F1E8`, dunkles Grün `#153B36` und Primärgrün `#1C574F`; `src/game/ui.tsx` stellt gemeinsame Buttons, Karten und Nunito-Schriften bereit. Entwickle daraus eine stimmige Quizansicht, die auf der Spieleübersicht und in den bestehenden Einstellungen zur aktuellen App passt und die Quizidentität innerhalb des Spiels erkennbar macht. Eine ungeprüfte Übernahme sämtlicher historischer Farben, Schriftdateien oder HTML-Stile ist nicht erforderlich. Falls der Nutzer später ein bestimmtes Design oder Asset ausdrücklich auswählt, hat diese konkrete Vorgabe Vorrang.

**Quizidentität aus der Vorlage:** vorläufiger Name „SHIA QUIZ by BufiB“; ein Q aus 14 Segmenten mit goldener Kuppel und roter Flagge. Die Designunterlagen nennen D3 für Hauptlogo und App-Symbol, D1 für Start und Werbung und D2 für Turniere. Die historische Farbpalette ist Nachtblau `#03112A`, Türkis `#40EAD3`, Gold `#FFDA74`, Grün `#73F5AB` für richtig und Rosarot `#FF8793` für falsch. Gold markiert besondere Spielmomente, insbesondere die Lernfrage. Diese Werte sind Designreferenzen für das Quiz, keine globalen App-Farben. Eine Auswahl für ein gesamtes App-Symbol ist nicht automatisch beschlossen.

**Vorhandene Designressourcen:**

- `design/Q14/Shia-Quiz-Q14.svg` und `design/Q14/Shia-Quiz-Q14.png`: ausgearbeitetes Q14-Motiv. Bei Verwendung die Darstellung und Lesbarkeit auf hellem und dunklem Grund sowie in kleiner Größe prüfen; keine Transparenz voraussetzen.
- `design/Bildquellen/Hintergrund.png`: nächtliche Szene mit beleuchteter goldener Kuppel; `Themen.png`: Vorlagen für Themenmotive; `Avatare.png`: Vorlage mit Löwe, Fuchs, Falke, Katze, Eule und Panther. Die vorhandenen Dateien sind Bildtafeln beziehungsweise Quellenbilder; bei Bedarf geeignete, einzeln nutzbare Assets für die jeweilige Plattform vorbereiten und ihre Qualität und Nutzungsrechte prüfen.
- `design/Logoentwuerfe/`: vier Tafeln mit eleganten, modernen, verspielten und goldenen Logoentwürfen. Sie dienen als Varianten und belegen keine Freigabe einer konkreten Variante für die bestehende App.
- `design/Designstudien/antworten-test.html` und `farbvergleich-test.html` zeigen Entwürfe für Antworten und Farbvarianten; `proof.png`, `final-check.png` und die `.cjs`-Dateien dokumentieren weitere Studien. Sie sind Anschauungsmaterial, keine React-Native-Komponenten oder produktionsreife App. Die Skripte enthalten historische absolute Dateipfade; vor einer späteren Nutzung an die aktuelle Umgebung anpassen statt erfolgreiche Ausführung vorauszusetzen.

Die frühere Dokumentation erwähnt `night.webp`, `topics.webp`, `logos.webp`, `avatars.webp` und DM Sans als lokale 400er- und 700er-Schriften. Diese Dateien sind im jetzt vorliegenden `design/`-Ordner nicht unter diesen Namen enthalten. Die App verwendet derzeit Nunito; zusätzliche Schriftdateien nur bei Bedarf und nach Prüfung ihrer Lizenz einführen. Quellen, Lizenzen und Freigabe der tatsächlich genutzten Bilder, Schriften und Übersetzungen vor Veröffentlichung klären.

**Oberflächenablauf:** Start mit Raum erstellen, beitreten und eine bestehende Partie wiederaufnehmen; dann Lobby, Themenwahl, Frage starten, Frage, Auflösung und Duellübersicht; abschließend Ergebnis, Vergleich und Rückblick. Die genauen Spielregeln stehen unten. Die Testredaktion war in der Vorlage bewusst schlicht und getrennt; eine spätere Redaktion muss sich in die bestehende App integrieren und ihre eigenen Berechtigungen erhalten.

**Antworten und Zugänglichkeit:** V4 zeigt vier gleich große, gut lesbare Antwortflächen im 2×2-Raster. Der weitergehende Entwurf C sieht bei langen Texten eine Liste vor. Auf schmalen Geräten und bei längeren Übersetzungen ein geeignetes Layout mit vier gleichwertigen Optionen wählen, ohne Text abzuschneiden. Reihenfolge vor Timerstart festlegen und während der Frage beibehalten; RTL, Schriftvergrößerung, Touch-Flächen und Web-Tastaturbedienung berücksichtigen. Richtige und falsche Antworten zusätzlich zur Farbe mit Text und Symbolen kennzeichnen; die letzten fünf Sekunden visuell verständlich warnen. Kontrast und Lesbarkeit auf Hintergründen prüfen. Für Trauerveranstaltungen gelten die zurückhaltenden Vorgaben in Abschnitt 9.

## 2. V4-Referenz: Ablauf eines Standardduells

1. Zwei Personen spielen auf getrennten Geräten. Eine erstellt einen privaten Raum, die andere tritt mit einem sechsstelligen Code oder Link bei. V4 verwendet Namen mit 3–20 Zeichen und mindestens einem Buchstaben; innerhalb eines Raums sind gleiche Namen ausgeschlossen. Es gibt sechs Tieravatare: Löwe, Fuchs, Falke, Katze, Eule und Panther.
2. Gespielt werden 15 Fragen: vier Themenrunden mit je drei regulären Fragen und ein Finale mit drei Fragen. Beide Personen erhalten dieselben Inhalte.
3. Die erste Themenwahl wird ausgelost. In jeder der vier Runden stehen drei zufällige Themen zur Wahl; beide Personen wählen abwechselnd je zweimal. Bereits gewählte Themen entfallen, abgelehnte dürfen wieder angeboten werden.
4. Jede Themenrunde enthält je eine leichte, mittlere und schwere Frage. Die Auswahl sichert in jeder Runde mindestens eine Frage mit verknüpfter Lernfrage. Jede Karte hat vier gemischte Antwortoptionen.
5. Fragen 13 und 14 stammen aus zwei verschiedenen, bisher nicht gewählten Themen. Die Schwierigkeit wird ohne feste Reihenfolge gewählt.
6. Frage 15 ist die goldene Lernfrage mit vier eigenen Optionen. Sie basiert auf einer Erklärung der ersten zwölf Fragen und muss aus dieser Erklärung lösbar sein. Die Basisfrage muss zuvor nicht richtig beantwortet worden sein.
7. Richtige reguläre Antwort: 1 Punkt; richtige goldene Antwort: 2 Punkte; falsch oder Zeitablauf: 0 Punkte. Kein Zeitbonus. Maximal 16 Punkte. Bei gleichem Ergebnis endet das Standardduell unentschieden. Eine goldene Antwort ist für die Trefferzahl eine Frage, auch wenn sie zwei Punkte bringt.
8. Eine Frage hat 25 Sekunden Antwortzeit. In V4 bestätigt der Client die erste Anzeige; der Server berücksichtigt höchstens zwei Sekunden Zustellung und danach die 25 Sekunden. Erneutes Öffnen startet keine zweite Uhr. Die Auflösung kann ohne Fragedruck gelesen werden.
9. Nach einer Auflösung kann „Weiter“ innerhalb der Runde die nächste reguläre Frage öffnen. Nach der dritten Antwort folgt die Übersicht beziehungsweise der Abschluss; vor Gold gibt es einen eigenen Start. Nach einer Themenrunde entscheidet jede Person selbst, wann sie die Übersicht verlässt. Frühzeitige Bereitschaft kann bis zum Übergang zurückgenommen werden; sie unterbricht keine laufende Frage. Der bloße Wechsel zum Brett startet keinen Fragetimer.
10. Der Zwischenstand zeigt eigene abgeschlossene Runden, Trefferquote, aktuelle Serie und stärkste Themen. Der gegnerische Verlauf reicht nur bis zu gemeinsam beantworteten Positionen. Keine künftigen Fragen, konkreten gegnerischen Optionen oder nicht gemeinsam bekannten Ergebnisse preisgeben. Nach gemeinsamem Abschluss zeigt der Rückblick eigene und gegnerische Antwort, Lösung, Erklärung und Quelle; das Ergebnis vergleicht unter anderem Treffer, Fehler, Zeitabläufe, Serien und Rundensiege.
11. Eine direkte Revanche erfordert die Zustimmung beider Personen. Die erste Themenwahl wechselt. Unmittelbar vorherige Karten derselben Ausgabe werden bei der Auswahl berücksichtigt; V4 hat kein dauerhaftes Lerngedächtnis. Der spätere V5-Plan schließt identische Inhalts-IDs innerhalb derselben Partie und der direkten Revanche auch über Sprachgrenzen aus.

Die V4-Raumfrist wird mit 24 Stunden ab Anlage beziehungsweise Zustandsänderung beschrieben. Ein älterer Vorschlag für zeitversetzte Spiele nennt 48 Stunden je Zug; nicht beide Regeln gleichsetzen. Ein späterer Produktauftrag muss entscheiden, welche Raum- und Zugfristen in dieser App gelten.

## 3. V5-Plan: Joker

V4 hat noch keine Joker. Im V5-Plan erhält jede Person pro Duell je einen Hinweis, einen 50:50-Joker und einen Zeitjoker. Höchstens eine Hilfe pro Frage, nur während der laufenden Frage vor Abgabe und vor Fristende. Die 14 regulären Fragen einschließlich der ersten beiden Finalkarten erlauben Hilfen; Gold ist jokerfrei. Richtige Antworten behalten den vollen Punktwert.

- **Hinweis:** geprüfter Satz, auf Deutsch höchstens 80 Zeichen, ohne die Lösung zu verraten; die Zeit läuft weiter. Sprachfassungen müssen inhaltlich gleichwertig sein.
- **50:50:** zwei falsche Antworten entfallen. Nutzen beide Personen den Joker bei derselben Frage, bleiben dieselbe richtige und dieselbe falsche Option bestehen; die jeweilige Anordnung bleibt erhalten. Die Zeit läuft weiter.
- **Zeitjoker:** persönliche Frist einmalig von 25 auf insgesamt 35 Sekunden erhöhen. Nach 20 Sekunden bleiben somit 15 Sekunden. Doppelte Aufrufe dürfen keine zusätzliche Zeit geben.

Bei Wiederverbindung verbrauchte Joker und Fristen erhalten; den Einsatz der anderen Person erst nach gemeinsamem Ende offenlegen. Eine Revanche erhält ein neues Kontingent. Der ältere Vorschlag mit fünf wählbaren Jokern und 40 Sekunden ist überholt.

## 4. V5-Plan: problematische Inhalte im laufenden Spiel

Eine Meldung oder KI-Markierung allein ändert keinen Spielstand. Berechtigte Administration oder Fachprüfung kann eine betroffene Fassung sperren. Formfehler ohne Bedeutungsänderung werden korrigiert, ohne automatisch laufende Ergebnisse zu ändern. Unklare Aussagen prüfen und bei Zweifel für neue Auswahl sperren; falsche Lösungen, mehrere richtige Antworten und besonders religiös kritische Fehler haben höhere Priorität.

- **Noch niemand hat die Karte gesehen:** Für beide dieselbe geprüfte, noch nicht verbrauchte Ersatzfrage wählen; Kategorie, Schwierigkeit, Sprache und Lernbezug erhalten. Falls kein zulässiger Ersatz existiert, die Karte neutralisieren. Gesperrte Fassungen dürfen auch nach einem Katalogwechsel nicht wieder spielbar werden.
- **Mindestens eine Person hat sie gesehen:** Betroffenen Timer stoppen, Karte für beide neutralisieren, Punkte korrigieren und dafür eingesetzte Joker erstatten. Kein Fehler und kein Zeitablauf; beide sehen „Aus der Wertung genommen“. Bei einer neutralisierten regulären Karte sind noch 15 Punkte möglich, bei Gold allein 14, bei beiden 13.
- **Gold:** Ungesehenes Gold nur durch eine gültige Lernfrage zu einer beiden gezeigten Erklärung der ersten zwölf Fragen ersetzen. Bei isoliertem Goldfehler die Basisfrage weiter werten.
- **Bereits abgeschlossene Standardduelle:** Ergebnis beibehalten, falsche Inhalte ausblenden und freigegebene Berichtigung im Rückblick anzeigen. Turniere benötigen eine eigene Entscheidung.

Grund, Zeitpunkt, verantwortliche Person, Fassung, Ersatz, Punkteänderung, Jokererstattung und Freigabe protokollieren.

## 5. Fragen, Kategorien und Qualitätsprüfung

Der historische V4-Testbestand umfasst laut Übergabe 104 deutsche Fragen: 72 reguläre und 32 goldene, verteilt auf acht Themen (Koran, Propheten, Ahlulbayt, Karbala, Akhlaq, Bittgebete, heilige Orte und Glaubenspraxis). Der Katalog wird in den Unterlagen beschrieben, liegt im aktuellen Ordner aber nicht als vollständiger Fragenexport vor. Seine Quellen wurden für die Übergabe nicht erneut auf Erreichbarkeit oder religiöse Richtigkeit geprüft. Inhalte, Quellen, Übersetzungen und Nutzungsrechte sind vor einer Übernahme gesondert zu prüfen; keine Quellen oder Freigaben erfinden.

**16 geplante Zielkategorien:** Quran; die Propheten; Prophet Muhammad (s.); Ahlulbayt (a.); Karbala und Aschura; Aqaid; Fiqh; Akhlaq; Duaa und Ziyara; islamische Geschichte; heilige Orte; islamischer Kalender; Hadithe und Weisheiten; islamische Begriffe; Persönlichkeiten; Imam Mahdi (aj.). Die acht alten Themen werden auf Ebene einzelner Fragen zugeordnet; zusätzliche Schlagwörter erhöhen die Anzahl eigenständiger Inhalte nicht.

**Daten einer Frage:** stabile Inhalts-ID, Typ, Kategorie, Schwierigkeit, Status, Fassung und Sprachfassung; vier unterscheidbare Optionen mit stabilen IDs und genau einer richtigen Antwort; Hinweis, Kurzerklärung, optional Vertiefung und Lernziel; konkrete Quelle mit Werk, Ausgabe, Fundstelle und tatsächlich gestützter Aussage; Herkunft und Prüfverlauf. Gold ist eine eigene Frage und an die genaue Fassung der gezeigten Kurzerklärung gebunden. Schreibweisen und Ehrentitel konsistent halten. Quellenlinks allein sind keine Lizenz- oder Qualitätsnachweise.

**Redaktionelle Qualitätsregeln:** Frage höchstens 180 Zeichen, Option höchstens 80 Zeichen. Verständlich, altersgerecht, ohne Fangfragen; plausible falsche Optionen und genau eine eindeutige Lösung. Hinweis ohne direkte Lösung; Kurzerklärung ein bis zwei Sätze, optionale Vertiefung drei bis fünf Sätze. Wenn relevant arabisches Original und deutsche Übersetzung beifügen. Mindestens eine konkrete Fundstelle je Frage; Gold muss aus der Kurzerklärung lösbar sein. Quellen und Übersetzungen vor Veröffentlichung prüfen.

**Strengere deutsche Spielausgabe:** Frage höchstens 100 Zeichen; jede Option höchstens 30 Zeichen; Frage und vier Optionen zusammen höchstens 30 Wörter; längste und kürzeste Option unterscheiden sich um höchstens 10 Zeichen; Hinweis ein Satz mit höchstens 80 Zeichen. Ein darüberliegender redaktioneller Entwurf darf erhalten bleiben, ist aber für die deutsche Spielausgabe bis zur Korrektur und erneuten Prüfung gesperrt. Eigene Lese- und Längentests für Englisch und Arabisch vorsehen.

**Quellen und Fachprüfung:** Werkzulassung, korrekte Fundstelle und tatsächliche Stützung der konkreten Aussage getrennt prüfen. Sensible Aussagen benötigen vertieften Primärabgleich und gegebenenfalls eine weitere unabhängige Fachmeinung. Rechtsauskünfte dem benannten Marjaʿ, der offiziellen Stelle und dem Stand zuordnen. Original, Übersetzung und sinngemäße Wiedergabe kennzeichnen. KI-Vorschläge, Suchtreffer und soziale Medien sind keine fachliche Freigabe.

## 6. Redaktion und Freigabe – V5-Plan

Fassungen unabhängig verwalten: Entwurf, Vorprüfung, prüfbereit, eingereicht, in Prüfung, Korrektur erforderlich, Klärungsbedarf, erneute Prüfung, freigegeben, veröffentlicht, gesperrt oder archiviert. Eine freigegebene alte Fassung darf bestehen bleiben, während eine neue geprüft wird. Freigabe und Veröffentlichung sind getrennte Entscheidungen.

Vorgesehene Rollen sind Administration, Redaktionsleitung, Autor und qualifizierte Fachprüfung; Handlungen hängen zusätzlich von tatsächlicher Berechtigung und Beteiligung an der jeweiligen Fassung ab. Niemand nimmt eine selbst verfasste oder inhaltlich selbst geänderte Fassung fachlich abschließend ab. Rollenwechsel, Kopien oder KI-Vorarbeit dürfen Beteiligung nicht verdecken. Eine inhaltlich beteiligte Fachperson benötigt eine andere qualifizierte prüfende Person; fehlt diese, bleibt die Fassung offen. Spieleranmeldung verleiht keine Redaktionsrechte. Umfang von Eigentümer- und Adminrechten sowie Delegation realer KI-Kosten sind noch zu entscheiden.

Eine spätere Redaktion soll Entwürfe, Quellen, Lernbezüge, Übersetzungen, Freigaben, Meldungen, Aufgaben, Verlauf und Kataloge verwalten. Geplant sind zuerst Einzelbearbeitung und unabhängige Prüfung, dann Testkopien und ein echtes Testduell; Import JSON vor XLSX und CSV. KI-Unterstützung ist optional, fachliche Entscheidungen bleiben bei Menschen; kostenpflichtige Aufträge brauchen eine gesonderte Entscheidung. Das aktuelle lokale App-Admin-Dashboard darf nicht automatisch als solche geschützte Mehrpersonenredaktion betrachtet werden.

## 7. Sprachen und Statistik – V5-Plan

Die geplante Reihenfolge ist Deutsch, Englisch, Arabisch. Jeder Spieler kann eine eigene Menüsprache und Fragensprache haben; die Fragensprache wird je Duell festgehalten. Vor dem Start gemeinsame freigegebene Inhalte für alle Runden, Gold und direkte Revanche prüfen. Alternativen benötigen die Zustimmung beider. Gleiche Inhalts- und Antwort-IDs über Sprachfassungen hinweg erhalten; keine ungeprüfte Live-Übersetzung. Während einer laufenden Karte Menüwechsel sperren; außerhalb davon darf die Menüsprache wechseln, ohne Joker, Timer oder Frageninhalt zu verändern. Wiederverbindung stellt Fassung, Sprache, Restzeit, Punktzahl, Bereitschaft und Hilfen wieder her. Berichtigungen kennzeichnen. Arabisches Original unverändert und RTL darstellen. Die App hat laut Projektverlauf auch Farsi: vorhandene Sprach- und RTL-Muster berücksichtigen, aber keine fachliche Freigabe von Quizinhalten daraus ableiten.

V5 unterscheidet Trefferquote = richtige / abgegebene Antworten, Erfolgsquote = richtige / alle gewerteten Versuche und Zeitablaufquote = Zeitabläufe / alle gewerteten Versuche. Ohne abgegebene Antwort ist die Trefferquote undefiniert. V4 zählt dagegen correct / played einschließlich Zeitabläufen; Werte nicht als identische Kennzahlen vergleichen. V5-Schwierigkeitsempfehlungen erst ab 30 Antworten: unter 45 % schwer, ab 45 % mittel, ab 75 % leicht; unter 20 % und ab 95 % besonders prüfen. Redaktion entscheidet. Testbetrieb, Versionen, Sprachen, Joker und Neutralisierungen getrennt erfassen; Gold einmal zählen und mit der Basis verknüpfen.

## 8. Mengenziele und Veröffentlichung – Planung

Nur unterschiedliche, geprüfte und tatsächlich spielbare Inhalts-IDs zählen; Revisionen, Übersetzungen und Schlagwörter sind keine zusätzlichen Fragen. Je Kategorie müssen die vorgesehenen Schwellen erfüllt sein, ein hoher Gesamtbestand gleicht Lücken nicht aus.

| Stufe | Regulär | Gold | Gesamt | Je Kategorie |
| --- | ---: | ---: | ---: | ---: |
| Historischer V4-Testbestand, 8 Kategorien | 72 | 32 | 104 | 13 |
| Redaktionstest, 16 Zielkategorien | 240 | 80 | 320 | 20 |
| Geschlossene Alpha | 480 | 160 | 640 | 40 |
| Öffentliche Beta | 960 | 320 | 1.280 | 80 |
| Offizieller Start | 1.920 | 640 | 2.560 | 160 |
| Langfristiges Ziel | 9.600 | 3.200 | 12.800 | 800 |

Ein 40er-Paket umfasst je zehn leichte, mittlere, schwere und goldene Aufgaben. Eine Reserve von 10 % ist als Warnschwelle geplant, kein erhöhtes Pflichtminimum. Vor einer Freigabe zusätzlich Belege, Hinweise, Erklärungen, Lernbezüge, verfügbare Sprachpaare, faire Revanche und kritische Fehler prüfen. Testkopien, offene, gesperrte und archivierte Inhalte herausfiltern. Veröffentlichungsentscheidungen bleiben eigenständig.

## 9. Langfristige Spielideen

Diese Ideen sind nicht der automatisch beauftragte Erstumfang:

- **Training:** freies, persönliches, Fehler-, Favoriten-, Zeit- und Zufallstraining sowie Lernmodus. Als Fragemengen sind 5, 10, 15, 20, 25, 50 oder unbegrenzt vorgesehen; Timer außerhalb des Zeittrainings abschaltbar. Training verändert keine Ranglistenpunkte. Das dauerhafte persönliche Lerngedächtnis ist später geplant.
- **Wettbewerb:** getrennte Ranglistenpunkte (RP) und Erfahrungspunkte (XP). Geplant sind 1.000 Start-RP, Platzierung nach fünf gewerteten Duellen und je nach Abstand ±5/10/15 RP für Sieg oder Niederlage; die konkrete Behandlung eines Unentschiedens ist offen. 30 XP pro abgeschlossenem Duell plus 2 pro richtiger Frage, bis 60 ohne Boni; Gold zählt dabei einmal. Aufgabe bringt laut Entwurf keine XP und gilt für RP als Niederlage.
- **Level und Abzeichen:** 100 Level, Level 100 bei 24.600 XP; XP bleiben darüber hinaus bestehen. Kategorieabzeichen zählen unterschiedliche gemeisterte Fragen: Bronze 10, Silber 25, Gold 50, Diamant 100; Trainingsfortschritt getrennt führen. Drei Lieblingsabzeichen zeigbar. Geplante Ligen und Rangtitel stehen in `Leitfaden_spielkonzept.md`; sie sind von frei wählbaren Profiltiteln zu unterscheiden.
- **Profil und soziale Funktionen:** vier erspielbare Stilwelten Nadschaf, Karbala, Maschhad und Kufa; zunächst eine frei. Weitere über Level 26, 51 und 76 oder je 50 unterschiedliche passende richtige Antworten. Avatare, Rahmen, Hintergründe, Titel, Freunde und kontrollierte Sichtbarkeit sind geplant. Keine Darstellung von Propheten oder den 14 Unfehlbaren, keine eigenen Fotos, religiösen Ehrentitel als Spielerränge oder spielerischen Vorteile durch Gestaltung. Genaue Datenschutz-Zuordnung je Profilfeld ist offen. Bei Minderjährigen oder unklarem Alter nur vorgegebene Nachrichten; freie Texte sind später nur für erwachsene bestätigte Freunde und standardmäßig ausgeschaltet vorgesehen.
- **Events und Gruppen:** zwölf religiöse Hauptanlässe, Gruppen, Turniere und moderierte Veranstaltungen sind geplant. Für Aschura und Fatimiyya zurückhaltende Gestaltung ohne Konfetti, Siegesfanfaren oder öffentliche Event-Ranglisten. Bei Live-Quiz sind 25 Sekunden Standard, 10–90 einstellbar; Moderation, automatische und halbautomatische Steuerung sowie Gebetspause sind vorgesehen. Die Punktevariante für Live-Events und Gleichstand in K.-o.-Turnieren sind offen. Keine regulären globalen RP aus Turnieren voraussetzen.
- **Erfolge:** 24 geplante besondere Erfolge, darunter einige mit Stechen. Diese und der Gesamterfolg hängen von einer späteren Klärung ab, da das aktuelle Standardduell bei Gleichstand unentschieden endet.

## 10. Technische Umsetzung und Prüfungen bei einem späteren Auftrag

Den vorhandenen Supabase-Client, Authentifizierung, Datenmodell und Spielkatalog zuerst untersuchen; keine vertraulichen Schlüssel im Client ablegen. Autoritative Prüfung von Raumzugehörigkeit, Phasen, Fragenwahl, Frist, Antwortannahme, Wertung und Übergängen serverseitig vorsehen. Spielerkennung und Raumcode getrennt behandeln; Rate-Limits, geeignete Rechte und datensparsame Ansichten vorsehen. Die Lösung darf vor der eigenen Auflösung nicht aus öffentlichen Antworten oder Datenbankabfragen auslesbar sein; spätere Fragen und fremde Antworten bis zum zulässigen Zeitpunkt schützen.

Bei jeder Partie stabile Inhalts- und Options-IDs, konkrete unveränderliche Fassungen, Optionenanordnung, Sprache und Lernbezug nachvollziehbar sichern. Datenbankänderungen müssen konkurrierende Aktionen, wiederholte Requests, Antwort und Frist konsistent behandeln; Wiederverbindung darf keine Zeit oder Joker zurücksetzen. Bestehende veröffentlichte Inhalte, laufende Partien und Statistiken bei Katalogwechseln schützen. Vor produktiven Datenübernahmen vollständige Sicherung und Wiederherstellung im passenden Umfang nachweisen. Historisch ist der Rückweg der früheren Live-Daten nicht vollständig belegt; daraus nichts über unsere aktuelle Supabase-Sicherung ableiten.

Für einen konkreten Implementierungsumfang mindestens passende Prüfungen für vollständiges Zwei-Personen-Duell, richtige/falsche/verspätete Antworten, 16-Punkte-Maximum, Gleichstand, Gold-Bezug, versteckte Informationen, gleichzeitige Aktionen, Wiederverbindung, wiederholte Befehle, Katalogwechsel und Revanche einplanen. Bei späteren Jokern und Sperren auch Erstattung, Neutralisierung und beide Spieleransichten prüfen. Tests, tatsächliche Ergebnisse und verbleibende Grenzen im Projektverlauf dokumentieren.

## 11. Offene Punkte und Quellen

Vor davon abhängigen Arbeiten klären: Verfügbarkeit und Rechte des ursprünglichen Fragenbestands; konkrete erste Ausbaustufe und Fristen; Authentifizierung und Rollenmodell; fachliche Prüfer und redaktionelle Freigabe; Umgang mit zu kleinem gemeinsamem Fragenbestand; Datenschutz und Moderation; Unentschieden in der Rangwertung, Stechen und betroffene Erfolge; Live-Quiz-Wertung; reale Sicherungs- und Betriebsverantwortung. Keine unbelegten Einzelheiten als beschlossene Regeln ausgeben. Diese Zusammenfassung selbst beauftragt keine Implementierung oder Veröffentlichung; ein späterer ausdrücklicher Auftrag bestimmt den jeweiligen Umfang.

**Unterlagen im selben Ordner:** `Leitfaden_spielkonzept.md`, `Leitfaden_gesammtkonzept.md`, `Leitfaden.md`, `Leitfaden_datenbank.md`, `Leitfaden_projektübersicht.md`, `Ergaenzungen.md`, `Projektstatus.md`, `Checkliste.md`, `Gesamtdokumentation.pdf`, `Entwicklungsuebersicht.xlsx` und der Ordner `design/`. Der neu hinzugefügte `Leitfaden_gesammtkonzept.md` war bei dieser Zusammenfassung bytegleich mit `Leitfaden.md`. Die PDF wurde für die ergänzenden Redaktions-, Design- und Qualitätsangaben herangezogen; die Arbeitsmappe enthält die Blätter Stand, Arbeitspakete, Prüffelder, Testfälle und Zielmengen. Für Einzelfälle und Prüfregister bei Bedarf die vollständigen Originalunterlagen nachziehen; in der Übergabe erwähnte, hier fehlende Dateien nicht voraussetzen.
