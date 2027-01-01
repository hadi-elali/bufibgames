# Spielkonzept und Regeln

SHIA QUIZ by BufiB · Stand 31.12.2026 · [Start](../00_START_HIER/README.md)

## So läuft ein Duell in V4

Zwei Personen spielen dieselben 15 Fragen. Vier Themenrunden liefern zwölf reguläre Aufgaben. Zwei weitere Themen und eine goldene Lernfrage bilden das Finale.

| Schritt | Tatsächliches Verhalten |
| --- | --- |
| Einstieg | Name mit 3 bis 20 Zeichen und mindestens einem Buchstaben. Sechs Tieravatare. Raum erstellen oder mit einem sechsstelligen Code beitreten. Gleiche Namen sind im selben Raum ausgeschlossen. |
| Themenwahl | Der Start wird ausgelost. Pro Runde gibt es drei zufällige Themen zur Wahl. Beide wählen je zweimal abwechselnd. Gewählte Themen entfallen, abgelehnte bleiben möglich. |
| Runden 1 bis 4 | Je eine leichte, mittlere und schwere Frage. Die Auswahl sichert in jeder Runde mindestens eine Aufgabe mit verknüpfter Lernfrage. Alle vier Antwortmöglichkeiten werden pro Karte gemischt. |
| Fragen 13 und 14 | Zwei verschiedene, bisher nicht gewählte Themen liefern je eine Zufallsfrage. Für diese beiden Karten gibt es keine feste Schwierigkeitsfolge. |
| Frage 15 | Eine Erklärung aus den ersten zwölf Karten ist die Grundlage der goldenen Frage. Sie hat vier eigene Optionen. Die zugehörige reguläre Frage muss vorher nicht richtig beantwortet worden sein. |
| Wertung | Richtig ergibt 1 Punkt, bei Gold 2. Falsch oder Zeitablauf ergibt 0. Es gibt keinen Zeitbonus. Höchststand 16 Punkte. Bei gleichem Ergebnis bleibt das Standardduell unentschieden. |
| Revanche | Beide stimmen zu. Die erste Themenwahl wechselt. Die unmittelbar vorherigen Karten derselben Ausgabe werden bei der Auswahl berücksichtigt. Ältere Partien im Raum bilden keine dauerhafte Lernhistorie. |

> Bei 13 richtigen regulären Antworten und richtigem Gold stehen 15 Punkte aus 14 Treffern. Die Trefferquote zeigt gerundet 93 %.

*Quellen und Zuordnung · V4 · game/engine.ts, game/shared.ts, app/page.tsx, app/useMatch.ts*

## Zeit, Bereitschaft und Rückblick

Wer früher fertig ist, kann den Zwischenstand lesen. Nach einer Themenrunde entscheidet jede Person selbst, wann sie die Übersicht verlässt.

### 25 Sekunden pro Aufgabe

Die Frist hängt an der geöffneten Karte. Die erste Anzeige wird über seen bestätigt. Der Server berücksichtigt höchstens zwei Sekunden Zustellung und danach die 25 Sekunden Antwortzeit. Ein erneuter Aufruf startet keine zweite Uhr. Die Auflösung bleibt ohne laufenden Fragedruck lesbar.

### Zwischenstand ohne Vorgriff

Die Ansicht zeigt die eigenen abgeschlossenen Runden, Trefferquote, aktuelle Serie und stärkste Themen. Der andere Verlauf reicht nur bis zu den gemeinsam beantworteten Positionen. Künftige Fragen, konkrete gegnerische Optionen und nicht gemeinsam bekannte Ergebnisse bleiben verborgen.

| Aktion | Folge |
| --- | --- |
| Weiter | Bei einer offenen Runde wartet das Spiel. Andernfalls geht es zur Wahl, zum Start oder zum Ergebnis. Der Übergang vom Brett allein startet keinen Fragetimer. |
| Bereitschaft | Frühzeitige Bereitschaft lässt sich bis zum Übergang zurücknehmen. Eine bereits laufende Frage kann damit nicht unterbrochen werden. |
| Beide fertig | Die Auswertung vergleicht richtig, falsch, Zeitabläufe, Trefferquote, längste Serie, Rundensiege, stärkste Themen und die doppelte Lernfrage. |
| Rückblick | Eine Runde oder alle Fragen öffnen. Eigene Wahl, Gegenantwort, Lösung, Erklärung und Quelle stehen erst nach gemeinsamem Abschluss vollständig nebeneinander. |

### Bedienung innerhalb einer Runde

Nach der Auflösung kann „Weiter“ die nächste reguläre Karte derselben Runde öffnen. Vor Gold steht erneut ein eigener Start. Die dritte Antwort einer Runde führt zur Übersicht beziehungsweise zum Abschluss.

> Die frühe Idee eines automatischen Bildschirmwechsels wurde für V4 geändert. Bei der Übernahme die aktive Entscheidung und das freiwillige frühe Bereitmelden erhalten.

*Quellen und Zuordnung · V4 · game/overview.ts, game/engine.ts, app/DuelBoard.tsx, app/Recap.tsx*

## Spielarten und persönliches Lernen

Die frühen Spielbeschlüsse beschreiben die langfristige App. Der aktuelle Entwicklungsplan konzentriert sich zunächst auf die Redaktion und die Anbindung des bestehenden Duells.

| Spielart | Vorgesehener Umfang |
| --- | --- |
| Klassisches Duell | Ein Spieler tritt gegen einen anderen an. V4 unterstützt bereits den privaten Zugang über Code und Link. Freundesliste, Rangwertung und automatische Gegnervermittlung sind eigene Erweiterungen. |
| Live | Gemeinsames Spiel zur selben Zeit. Die Zeit einer Frage bleibt von der Dauer einer Themenwahl und vom Lesen der Erklärung getrennt. |
| Zeitversetzt | Im frühen Entwurf 48 Stunden je Zug und parallele Duelle. Die 25 Sekunden gelten erst für die gestartete Aufgabe. In V4 ist die gewöhnliche Raumfrist nur 24 Stunden ab Anlage bzw. Zustandsänderung. |
| Training | Umfang 5, 10, 15, 20, 25 oder 50 Fragen sowie unbegrenzt. Schwierigkeit wählbar. Timer außerhalb des Zeittrainings abschaltbar. Kein Einfluss auf Ranglistenpunkte. |
| Fehlertraining | Falsche und unbeantwortete Aufgaben am Ende erneut anbieten. Lernerfolg nach dem Wiederholen separat ausweisen. Die Abstände sollen mit dem späteren Lerngedächtnis wachsen. |
| Lernmodus | Ohne Zeitdruck mit ausführlichen Erklärungen arbeiten. Die spätere Personalisierung soll Wissenslücken erkennen und bekannte Fragen seltener auswählen. |
| Veranstaltungen | Live-Quiz und weitere Turnierformen sind für Gruppen vorgesehen. Die Teilnahme an einem solchen Format ersetzt keine persönliche Wertung im Standardduell. |

### Aufgaben außerhalb eines Duells

Als Beispiele wurden fünf richtige Antworten, eine goldene Antwort oder drei Fehlerfragen am Tag und 50 Treffer, zehn Fehlerfragen oder fünf Lernfragen pro Woche genannt. Die Auswahl von einer aus drei bzw. drei aus fünf Aufgaben ist ein Vorschlag.

> Regeln aus der ursprünglichen Recherche zur App Quizduell sind keine SHIA-QUIZ-Spezifikation. Insbesondere gelten für V4 fünf Runden mit insgesamt 15 Karten.

*Quellen und Zuordnung · Gesprächsentscheidungen 27.–28.12.2026 • Späterer Spielausbau, in V4 nicht umgesetzt*

## Wettbewerb und Erfahrung

Künftige Ranglistenpunkte (RP) messen den Wettbewerb. Erfahrungspunkte (XP) wachsen dauerhaft an. Die Punkte eines einzelnen V4-Duells bleiben davon unabhängig.

| Gegenüber | Abstand vor dem Spiel | Sieg | Niederlage |
| --- | --- | --- | --- |
| Stärker | mindestens 100 RP mehr | +15 | −5 |
| Ähnlich stark | weniger als 100 RP Abstand | +10 | −10 |
| Schwächer | mindestens 100 RP weniger | +5 | −15 |

### Ranglisten

Start mit 1.000 RP. Nach fünf gewerteten Duellen erfolgt die Platzierung. Minimum null, keine Obergrenze. Höhe des Siegs ohne Einfluss. Aufgabe im Wertungsentwurf als Niederlage. Vorgesehen sind Freundes-, Gesamt-, Liga-, Monats- und private Gruppenranglisten. Minderjährige standardmäßig nicht öffentlich anzeigen.

### Erfahrung pro Duell

30 XP für den Abschluss und je 2 XP pro richtig beantworteter Frage, höchstens 60 ohne Boni. Eine richtig beantwortete Lernfrage zählt hier einmal. Auch die unterlegene Person sammelt Erfahrung. Aufgabe bringt keine XP. XP weder abziehen noch verkaufen.

| Vorgesehener Bonus | XP | Vorgesehener Bonus | XP |
| --- | --- | --- | --- |
| Erstes Tagesduell | 15 | Tagesfrage richtig | 10 |
| Fehlerfrage im Training | 5 | Tägliche Herausforderung | 20 |
| Wöchentliche Herausforderung | 100 | Sieben Tage in Folge | 50 |

### Ein Rechenbeispiel

Wer mit 1.000 RP gegen 1.120 RP gewinnt und zwölf Fragen richtig hat, erhält 15 RP und 54 XP vor Boni. Die gegnerische Person verliert 15 RP. Eine reguläre Ranglistenwertung findet im Prototyp noch nicht statt.

> Offen bleibt die Rangwertung eines Unentschiedens nach der neueren Standardregel. Keine stillschweigende Berechnung einsetzen. Die frühere Stichfragenregel ist separat archiviert.

*Quellen und Zuordnung · Gesprächsentscheidungen 27.–28.12.2026 • Späterer Spielausbau, in V4 nicht umgesetzt*

## Ligen und 100 Spielerlevel

Ein Ligaaufstieg greift sofort. Beim Abstieg gilt ein Puffer von 20 RP. Der persönliche Rangtitel folgt dagegen dem Level und wechselt alle fünf Level.

| Liga | Aufstieg ab | Abstieg unter | Liga | Aufstieg ab | Abstieg unter |
| --- | --- | --- | --- | --- | --- |
| Kupfer | 0 | – | Saphir | 1.200 | 1.180 |
| Bronze | 850 | 830 | Smaragd | 1.350 | 1.330 |
| Silber | 950 | 930 | Diamant | 1.500 | 1.480 |
| Gold | 1.050 | 1.030 | Meisterliga | 1.700 | 1.680 |

### XP bis zum jeweils nächsten Level

Start bei Level 1 mit 0 XP. In den Bereichen 1–25, 26–50, 51–75 und 76–99 kostet der Aufstieg 100, 200, 300 bzw. 400 XP. Der Überschuss bleibt erhalten. Bei 24.600 XP ist Level 100 erreicht. Danach laufen die XP weiter.

| Level | Rangtitel | Level | Rangtitel |
| --- | --- | --- | --- |
| 1–5 | Neuling | 51–55 | Forscher |
| 6–10 | Fragender | 56–60 | Übersetzer |
| 11–15 | Reisender | 61–65 | Historiker |
| 16–20 | Entdecker | 66–70 | Analytiker |
| 21–25 | Leser | 71–75 | Denker |
| 26–30 | Wissenssuchender | 76–80 | Erzähler |
| 31–35 | Büchersammler | 81–85 | Autor |
| 36–40 | Handschriftenkopist | 86–90 | Lehrer |
| 41–45 | Kalligraf | 91–95 | Wissensvermittler |
| 46–50 | Bibliothekar | 96–100 | Botschafter des Wissens |

### Kategorieabzeichen

Je Kategorie zählen unterschiedliche richtig beantwortete Fragen. Bronze ab 10, Silber ab 25, Gold ab 50 und Diamant ab 100. Damit entstehen 64 Stufen für 16 Kategorien. Die Veröffentlichungsschwellen begrenzen, wann die höchsten Stufen erreichbar sind.

> Die 20 automatischen Rangtitel unterscheiden sich von den frei auswählbaren Profil-Titeln. Die früheren arabischen Rangbezeichnungen stehen in der Ergänzung in Ordner 02.

*Quellen und Zuordnung · Gesprächsentscheidungen 27.–28.12.2026 • Späterer Spielausbau, in V4 nicht umgesetzt*

## Die 24 besonderen Erfolge

Jeder Erfolg bleibt nach der ersten Freischaltung erhalten. Mehrere können gleichzeitig erreicht werden. Der frühere Entwurf sieht insgesamt 1.125 zusätzliche XP vor.

| Nr. | Erfolg | Bedingung aus dem Spielentwurf | XP |
| --- | --- | --- | --- |
| 1 | Der erste Schritt | Erstes Duell abschließen. | 10 |
| 2 | Der erste Sieg | Erstes Duell gewinnen. | 10 |
| 3 | Volltreffer | Alle drei Fragen einer Themenrunde richtig beantworten. | 10 |
| 4 | Gut aufgepasst | Erste Lernfrage richtig beantworten. | 10 |
| 5 | Unter Freunden | Erstes Duell gegen einen Freund spielen. | 10 |
| 6 | Aus eigener Kraft | Ohne Joker gewinnen. | 25 |
| 7 | Nervenstark | Erstes Stechen gewinnen. Regelkonflikt offen. | 25 |
| 8 | Revanche | Direkte Revanche nach einer Niederlage gewinnen. | 25 |
| 9 | Vielseitig | In jeder der 16 Kategorien eine richtige Antwort geben. | 25 |
| 10 | Siegesserie | Fünf Duelle in Folge gewinnen. | 25 |
| 11 | Aus Fehlern gelernt | 25 verschiedene Fehlerfragen im Training meistern. | 25 |
| 12 | Tag für Tag | 30 Tage hintereinander spielen. | 25 |
| 13 | Makellos | 16 von 16 Punkten erreichen. | 50 |
| 14 | Aufholjagd | Mit mindestens vier Punkten Rückstand noch gewinnen. | 50 |
| 15 | Unaufhaltsam | Zehn Duelle hintereinander gewinnen. | 50 |
| 16 | Unerschütterlich | Nach mindestens fünf Stichfragen gewinnen. Regelkonflikt offen. | 50 |
| 17 | Außenseitersieg | Gegen mindestens 300 RP Vorsprung gewinnen. | 50 |
| 18 | Die vier Städte | Alle vier islamischen Profilstile freischalten. | 50 |
| 19 | Diamantensammler | Alle 16 Kategorieabzeichen auf Diamant bringen. | 100 |
| 20 | Botschafter des Wissens | Level 100 erreichen. | 100 |
| 21 | Unbesiegt | 20 Duelle in Folge gewinnen. | 100 |
| 22 | Tausend Antworten | 1.000 verschiedene Fragen richtig beantworten. | 100 |
| 23 | Doppeltes Meisterstück | Zwei perfekte Duelle in Folge abschließen. | 100 |
| 24 | Die Sammlung ist komplett | Alle übrigen 23 besonderen Erfolge freischalten. | 100 |

### Belohnungen

Einfach 10, selten 25, episch 50, legendär 100 XP. Jeder Erfolg hat ein Abzeichen. Epische und legendäre Abzeichen sind animiert. Gesperrte Erfolge zeigen Fortschritt. Keine RP und keine leistungsbezogenen Erfolge aus aufgegebenen Partien.

> Nr. 7 und 16 setzen ein Stechen voraus. Damit hängt auch Nr. 24 von der Klärung ab. Das gespeicherte V4-Ergebnis bleibt bei Gleichstand ein Unentschieden.

*Quellen und Zuordnung · Gesprächsentscheidungen 27.–28.12.2026 • Späterer Spielausbau, in V4 nicht umgesetzt*

## Zwölf Hauptevents

Die Redaktion soll Beginn und Ende anhand des islamischen Kalenders festlegen können. Die Themen werden unabhängig von kurzfristigen Änderungen am regulären Fragenbestand vorbereitet.

| Anlass | Inhaltlicher Schwerpunkt |
| --- | --- |
| Muharram und Aschura | Imam Hussain und Karbala |
| Arba’in | Ziyara und Gedenken |
| Mawlid | Prophet Muhammad und Imam as-Sadiq |
| Fatimiyya | Sayyida Fatima |
| Rajab | Imam Ali |
| Scha’ban | Geburtstage der Ahlulbayt |
| 15. Scha’ban | Imam Mahdi |
| Ramadan | Fasten, Quran und Spiritualität |
| Laylat al-Qadr | Offenbarung, Duaa und Gottesdienst |
| Eid al-Fitr | Fest und Zakat al-Fitra |
| Hadsch und Eid al-Adha | Ibrahim und Pilgerfahrt |
| Eid al-Ghadir | Ghadir und Wilayah |

### Teilnahme und Belohnungen

Die Variante D verbindet Themenquiz und Duelle mit täglichen Aufgaben, Community-Zielen, Tagesfragen, Rahmen und Hintergründen. Zugang kostenlos. Saisonaufgaben verändern keine regulären Ranglistenpunkte. Abzeichen bleiben erhalten und können im Folgejahr nachgeholt werden. Die jährliche Teilnahme wird im Profil festgehalten.

### Gedenken respektvoll gestalten

Für Aschura und Fatimiyya gilt eine zurückhaltende Gestaltung ohne Konfetti, Siegesfanfaren oder öffentliche Event-Ranglisten. Auch eine gemeinsam genutzte Veranstaltungsansicht soll die gewählte Stimmung respektieren.

### Bestand

Saisonfragen werden zusätzlich geplant. Für jeden aktivierten Profilstil sind mindestens 50 geeignete Fragen vorzusehen. Ein Erreichen der allgemeinen Beta-Schwelle deckt diese Zusatzbedingung nicht automatisch ab.

> Die Liste beschreibt Themen, keine verbindlichen gregorianischen Termine. Die Redaktion prüft die konkreten Zeiträume und die inhaltliche Eignung vor einer Aktivierung.

*Quellen und Zuordnung · Gesprächsentscheidungen 27.–28.12.2026 • Späterer Spielausbau, in V4 nicht umgesetzt*

## Profile und Kommunikation

Das langfristige Spielerprofil soll Fortschritt, persönliche Gestaltung und kontrollierte Sichtbarkeit kombinieren. Die in V4 gespeicherte Kombination aus Name und Tierbild ist dafür nur ein Ausgangspunkt.

| Baustein | Geplante Funktion |
| --- | --- |
| Profildaten | Avatar, Name, ID, Level, XP-Balken, Rang, Titel, Rahmen, Hintergrund und Statistiken. Bis zu drei Lieblingsabzeichen und ein QR-Code. Öffentliche und eigene Ansicht trennen. |
| Sichtbarkeit | Je Bereich alle Spieler, nur Freunde oder nur ich. Die Wahl der Voreinstellung B ist belegt. Ihre vollständige Feldzuordnung bleibt offen. |
| Avatare | 100 Motive und ein Editor. Je 20 männliche und weibliche Motive, je 12 heilige Stätten und schiitische Symbole, je 8 Wissen, islamische Motive sowie Tiere und Natur, 12 exklusive Motive. |
| Ausstattung | 60 Rahmen, 48 Hintergründe und 60 optionale Spielertitel. Je sechs Kategorien und fünf Seltenheiten. Ein Titel gleichzeitig. Kein Freitexttitel, religiöser Ehrentitel oder Frömmigkeitsrang. |
| Vier Stilwelten | Nadschaf, Karbala, Maschhad und Kufa. Eine Welt anfangs frei. Weitere über Level oder 50 unterschiedliche passende richtige Antworten. Keine Darstellung von Propheten oder den 14 Unfehlbaren, keine eigenen Uploads oder Spielvorteile. |
| Freunde | Freundescode, QR, Nutzersuche, Einladungslink, letzte Gegner, Favoriten, Online-Status, Herausforderungen, gemeinsame Statistik und Rangliste. Eindeutige Namen. Anfragen bestätigen oder deaktivieren. Einmaleinladungen, Blockieren und Melden. |
| Nachrichten | Zuerst einstellbare Vorlagen und Emojis. Freier Text später nur für erwachsene bestätigte Freunde und standardmäßig aus. Bei minderjährigen Personen oder unklarem Alter nur Vorlagen. Filter, Meldung, Stummschalten und Blockierung. Keine Medien, Links oder Gruppenchats. |

> Die spätere Spieleranmeldung darf keine redaktionellen Rollen verleihen. Altersprüfung, Datenschutz, Moderation und die fehlenden Sichtbarkeitswerte vor einer Veröffentlichung klären.

*Quellen und Zuordnung · Gesprächsentscheidungen 27.–28.12.2026 • Späterer Spielausbau, in V4 nicht umgesetzt*

## Gruppen und Turniere

Die vier Gruppengrößen sind Planungsvorgaben. Sie stellen keine gemessenen Kapazitäten des aktuellen Servers dar.

| Gruppentyp | Geplante Größe | Zugang oder Verwaltung |
| --- | --- | --- |
| Privatgruppe | bis 50 | Für registrierte Personen. |
| Gemeindegruppe | bis 1.000 | BufiB prüft und kennzeichnet Gemeinden. |
| Veranstaltungsgruppe | bis 500 | Nach dem Ereignis archivierbar. |
| Offizielle BufiB-Veranstaltung | über 1.000 möglich | Kapazität gesondert nachweisen. |

### Mitgliedschaft und Schutz

Direkter oder genehmigungspflichtiger Beitritt, erneuerbare Codes, mehrere Admins und Mehrfachmitgliedschaften. Admins dürfen entfernen und sperren. Nur Admins kündigen an. Keine öffentlichen Gruppenchats, kein Einblick in individuelle Lernschwächen. Gruppen grundsätzlich kostenlos. Turniere beeinflussen keine globalen RP oder Saisonpunkte.

| Turnierform | Ablauf |
| --- | --- |
| Jeder gegen jeden | Spielplan aus dem Teilnehmerfeld bilden und Tabelle fortschreiben. |
| K.-o. | Automatischer Turnierbaum, optional Spiel um Platz drei. |
| Gruppen und K.-o. | Beispiel mit acht Vierergruppen und anschließender Runde der letzten 16. |
| Schweizer System | Feste Rundenzahl. Ähnliche Ergebnisse paaren, Wiederholungen möglichst vermeiden. Kein vorzeitiges Ausscheiden. |
| Live-Quiz | Gemeinsame Aufgaben für ein größeres Publikum. Bei der Planung wurden 200 Teilnehmende als Beispiel genannt. |

### Veranstaltung vorbereiten

Teilnehmerzahl, Anmeldefrist, Warteliste, Auslosung, Tabellenberechnung, Live- oder zeitversetzte Durchführung, Medaillen, Speicherung, Export und Beameransicht berücksichtigen.

> Ausscheidungsduelle benötigen eine eigene Regel für Gleichstand und nachträgliche Berichtigung. Die Standardregel für abgeschlossene Duelle ist darauf nicht ungeprüft übertragbar.

*Quellen und Zuordnung · Gesprächsentscheidungen 27.–28.12.2026 • Späterer Spielausbau, in V4 nicht umgesetzt*

## Live-Quiz und Gebetspause

Die Veranstaltungsleitung bekommt eine eigene Ansicht. Auf der Leinwand erscheinen nur die für das Publikum bestimmten Informationen.

| Steuerung | Konzept |
| --- | --- |
| Vollständig moderiert | Die Leitung steuert Start, Auflösung und Übergänge. |
| Vollautomatisch | Der Ablauf folgt den eingestellten Zeiten. |
| Halbautomatisch | Automatische und manuelle Schritte kombinieren. Zwischen den drei Steuerungen soll flexibel gewechselt werden können. |

### Acht Bereiche für die Spielleitung

Bildschirmvorschau, Fragenübersicht, Moderationsinformationen, Teilnehmerverwaltung, Live-Statistiken, Rangliste, Spielsteuerung und Veranstaltungseinstellungen. Die Moderationsansicht bleibt für Gäste verborgen.

### Acht Bedienelemente

Starten oder fortsetzen, pausieren, Auflösung zeigen, Erklärung einblenden, Rangliste zeigen, nächste Frage aufrufen, Pausenbildschirm öffnen und Veranstaltung beenden. Nur befugte Personen steuern das Spiel.

### Handy und Großbildschirm

Gastzugang über QR oder sechsstelligen Raumcode. Synchronisierte Fragen mit 2×2-Antworten. Standard 25 Sekunden, für Veranstaltungen zwischen 10 und 90 Sekunden einstellbar. Keine nachträgliche Änderung einer Abgabe. Verteilung und Lösung erst nach Fristende oder moderiertem Abschluss. Gäste sehen ihren Rang. Leinwand ohne private Daten.

### Pausen

Gebet, Iftar, Erholung, Programm, Technik und individuelle Pause. Zeitvorschläge 5, 10, 15, 20, 30 oder 60 Minuten. Die Uhr hält an. Geplante Fortsetzungszeit anzeigen. Nur die Leitung gibt das Weiterspielen mit gemeinsamem Fünf-Sekunden-Countdown frei.

> Weitere Wünsche sind Wiederverbindung, Teammodus, Logo und Titel, drei Podestplätze, Effekte, Trauermodus und wiederverwendbare Veranstaltungen. Erweiterte Moderation und Teilnahme ohne Smartphone sind zurückgestellt.

*Quellen und Zuordnung · Gesprächsentscheidungen 27.–28.12.2026 • Späterer Spielausbau, in V4 nicht umgesetzt*
