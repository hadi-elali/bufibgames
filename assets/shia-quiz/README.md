# SHIA QUIZ by BufiB

**Übergabe an die Entwicklung · Stand 31. Dezember 2026**

SHIA QUIZ ist ein Wissensduell mit Lernfragen aus der Zwölfer-Schia. Zwei Personen spielen mit einem Code. Die jüngste veröffentlichte Website ist V4. Das Team plant eine Redaktion, die geprüfte, mehrsprachige Inhalte für spätere Spielversionen bereitstellt. Derzeit laufen beide Projekte getrennt.

## In zehn Minuten orientieren

1. [Gesamtdokumentation](Gesamtdokumentation.pdf) auf Seite 3 und Seite 46 lesen. Die Inhaltsseite und die Fußzeilen sind verlinkt.
2. [Projektstand](../01_Projektuebersicht/Projektstatus.md) mit der [Excel-Übersicht](Entwicklungsuebersicht.xlsx) abgleichen. Nur die beiden konkret als abgenommen ausgewiesenen Umfänge werden so gezählt. Für die spätere Fortschreibung eine Kopie verwenden.
3. [Code und Startbefehle](../04_Quellcode_Version_4/Einrichtung.md) und [lokale Redaktion](../11_Bisherige_Entwicklungspakete/Labor.md) getrennt lesen. Der öffentliche Link steht in `04/ZUM_EXPORT.txt`. Es ist kein Aufruf für die Einrichtung nötig.
4. [Technische Dokumentation](../09_Technische_Architektur/Technische_Dokumentation.md) als bearbeitbare Gesamtfassung öffnen. Der Entwicklungsplan und der [Nachtrag](../10_Entwicklungsplaene/Nachtrag_1.md) ergänzen sich.
5. [Lücken](../16_Offene_Aufgaben/Fehlende_Bestandteile.md), [Zugriffe](../14_Sicherheit_und_Sicherung/Zugriffsuebergabe.md) und [Übernahmecheckliste](Checkliste.md) vor einer Aufwandsschätzung abgleichen.

**Der nächste vorbereitete Auftrag ist P03a-1.** Er verlangt einen lokalen Kompatibilitätsnachweis für D1 und Workers. Eine technische Freigabe und ein Ergebnis liegen dafür nicht vor. Die neue Anmeldung und der Wunsch nach umfassenden Adminrechten sind getrennte Folgeaufgaben.

## Alle 20 Ordner

Die Kurzangaben im Handbuch wie „04“ oder „13/P03“ beziehen sich immer auf die nummerierten Ordner dieser ZIP-Datei.

| Ordner | Schwerpunkt |
| --- | --- |
| 00_START_HIER | Einstieg, bearbeitbare Projektübersicht, Gesamtdokumentation, Checkliste |
| [01_Projektuebersicht](../01_Projektuebersicht/) | Einordnung der zwei Arbeitsstände und Status mit Nachweis |
| [02_Spielkonzept_und_Regeln](../02_Spielkonzept_und_Regeln/) | Duellregeln V4 und langfristiger Spielausbau |
| [03_Design_und_Assets](../03_Design_und_Assets/) | Q14, Logos, Bildvorlagen, Designstudien und Nutzungsfragen |
| [04_Quellcode_Version_4](../04_Quellcode_Version_4/) | V4-Entwicklerexport, entpackter Quellcode, Installation |
| [05_Fruehere_Versionen](../05_Fruehere_Versionen/) | V1, V2, V3, Dateivergleich und Versionsgeschichte |
| [06_Datenbank_und_Fragen](../06_Datenbank_und_Fragen/) | 104 Fragen, Belege und Verzeichnisse der SQL-Objekte |
| [07_Version_5_Gesamtkonzept](../07_Version_5_Gesamtkonzept/) | Regeln der Version 5, Sprachen und Veröffentlichung |
| [08_Redaktionssystem](../08_Redaktionssystem/) | Arbeitsabläufe, Fachwörterbuch, Zugänge und Team |
| [09_Technische_Architektur](../09_Technische_Architektur/) | Vollständiges bearbeitbares Handbuch und technische Details |
| [10_Entwicklungsplaene](../10_Entwicklungsplaene/) | Plan und Prüfregister II, Nachtrag, 206 Ausgangs- und 140 Zusatzregeln |
| [11_Bisherige_Entwicklungspakete](../11_Bisherige_Entwicklungspakete/) | P01, P02a, P02a-2, P02b bis Schema 7, P03 mit Originalcode |
| [12_Claude_Entwicklungen](../12_Claude_Entwicklungen/) | Gutachten, Aufträge, Rückmeldung und P03a-1 |
| [13_Tests_und_Abnahmen](../13_Tests_und_Abnahmen/) | Nachweispakete und Gegenprüfungen, F01–F18, Windows-Test |
| [14_Sicherheit_und_Sicherung](../14_Sicherheit_und_Sicherung/) | Zugänge, Wiederherstellung und Abgrenzung der Datenklassen |
| [15_Hosting_und_Betrieb](../15_Hosting_und_Betrieb/) | Quellstände der Veröffentlichungen, Kosten und Betriebsgrenzen |
| [16_Offene_Aufgaben](../16_Offene_Aufgaben/) | Fehlende Bestandteile, Risiken und Widersprüche |
| [17_Entwickler_Fahrplan](../17_Entwickler_Fahrplan/) | Empfohlene Reihenfolge, Voraussetzungen und Übergabepunkte |
| [18_Originaldokumente](../18_Originaldokumente/) | Unveränderte frühere Pläne, Buildarchive und V4-Git-Quellarchiv |
| [19_Dateiverzeichnis_und_Pruefsummen](../19_Dateiverzeichnis_und_Pruefsummen/) | Herkunft, Ausnahmen, Dateibestand, Prüfsummen und Schlusskontrolle |

## Umgang mit Originalen

Das unveränderte ZIP getrennt aufbewahren. Originale bleiben auch dann im jeweiligen Fachordner, wenn sie überholt sind. Die Herkunftstabelle gibt die Ablage an. Die Verzeichnisse 04, 05 und 11 enthalten zusätzlich entpackte Arbeitsstände. Archive unter 13 enthalten weitere Testskripte. Alle neu verfassten Kapitel sind deutsch. Technische Bezeichner, das ursprüngliche Starterprojekt, fremdsprachige Lerninhalte, Lizenztexte und Quellen sind im Original belassen.

Das Archiv enthält keine Berechtigung zur Ausführung historischer Aufträge oder zur Weitergabe an Dritte. Keine Testdaten mit echten personenbezogenen Angaben ergänzen. Das Prüfsummenverfahren steht in [Ordner 19](../19_Dateiverzeichnis_und_Pruefsummen/Abschlusskontrolle.md).
