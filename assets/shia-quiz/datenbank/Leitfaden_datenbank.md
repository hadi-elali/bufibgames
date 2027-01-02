# Datenbank und Fragen

SHIA QUIZ by BufiB · Stand 31.12.2026 · [Start](../00_START_HIER/README.md)

## 104 Fragen und ihre Fundstellen

V4 liest die Inhalte aus dem versionierten Servercode. Die drei Spieltabellen speichern Betriebszustand und Zähler. Ein leerer lokaler Datenbankstand entfernt den eingebauten Katalog nicht.

| Thema | Leicht | Mittel | Schwer | Gold | Gesamt |
| --- | --- | --- | --- | --- | --- |
| Koran | 3 | 3 | 3 | 4 | 13 |
| Propheten | 3 | 3 | 3 | 4 | 13 |
| Ahlulbayt | 3 | 3 | 3 | 4 | 13 |
| Karbala | 3 | 3 | 3 | 4 | 13 |
| Akhlaq | 3 | 3 | 3 | 4 | 13 |
| Bittgebete | 3 | 3 | 3 | 4 | 13 |
| Heilige Orte | 3 | 3 | 3 | 4 | 13 |
| Glaubenspraxis | 3 | 3 | 3 | 4 | 13 |
| Summe | 24 | 24 | 24 | 32 | 104 |

### Die Daten richtig lesen

Die CSV- und JSON-Ausgaben in Ordner 06 enthalten dieselben Karten einschließlich Erklärung, vier Optionen, Lösung und Quellenziel. Im Quelltext steht die Lösung an erster Stelle. Im Spiel bestimmt die gespeicherte Mischreihenfolge ihre Position. Ein Gold-Datensatz verweist über Basis_ID auf seine Ursprungsfrage.

### Die Quellen sind Hinweise aus dem Prototyp

59 verschiedene Quellenbezeichnungen führen zu 57 unterschiedlichen URLs. Mehrere Stellen können dieselbe Webseite nutzen. Bei einem Versbereich verweist der Link auf den Anfang. Die Bezeichnung enthält den Bereich. Weder Erreichbarkeit noch religiöse Richtigkeit wurden für die Übergabe neu geprüft.

### Übernahme in P09

Die Statistik-ID de-v3/0/0/regular beschreibt Ausgabe, Kategorie, Index und Typ. Sie ist eine Herkunftsangabe. Erst P09 ordnet sie der stabilen Inhalts-ID und den geprüften Fassungen zu. Der frühere Bestand in legacy-v2.ts bleibt für historische Karten erhalten.

> Den Lösungskatalog ausschließlich intern verwenden. Die 104 V4-Karten sind jetzt auswertbar. Die getrennte Übernahme als geprüfte V5-Fragen steht aus.

*Quellen und Zuordnung · V4 · game/content.ts, game/legacy-v2.ts, game/metrics.ts • Ordner 06*

## Wann eine laufende Partie kippt

Die Versionsnummer der Website, die Ausgabe der Karten und die Schreibversion eines Duells haben unterschiedliche Aufgaben. Nur der letzte Wert schützt vor konkurrierenden Schreibvorgängen.

| Kennung | Konkrete Bedeutung |
| --- | --- |
| V4 | Vierte Veröffentlichung der Website. Ihr Quellstand ist mit einem Commit verknüpft. |
| edition = 3 | Aktueller Fragenkatalog. Karten referenzieren Positionen im Bestand. itemAt nimmt für die aktuelle Ausgabe den aktiven Bestand und für andere Ausgaben den älteren Bestand. |
| rooms.version | Ändert sich beim erfolgreichen Speichern der Partie. Sie identifiziert keine Inhaltsfassung. |
| Fragen-ID in V5 | Geplante stabile Identität eines Inhalts. Zusätzlich gehören Fassung, Sprachfassung, Antwort-IDs, Lernbezug und tatsächliche Anzeige zum Nachweis einer Partie. |

### Warum ein Hochzählen gefährlich ist

Wird nur die aktuelle Ausgabe von 3 auf 4 erhöht, würde eine vorherige Partie der Ausgabe 3 in den alten Zweig geraten. P01 fand an 62 von 64 vergleichbaren Positionen einen anderen Fragetext. Abweichende Texte und fehlende Karten können auch Rückblick und Lernbezug betreffen. Das war eine Quellprüfung. Ein Schaden im laufenden Spiel wurde damit nicht festgestellt.

### Abnahmetest F04

Die erste Person liest eine Erklärung. Danach wechselt der Bestand in der Testumgebung. Die zweite Person spielt weiter. Texte, Anordnung, korrekte Antwort, Lösung, Quelle und Verknüpfung zu Gold müssen erhalten bleiben. Revanche und ein neues Duell separat prüfen. Alte und neue Zähler dürfen sich nicht vermischen.

> Vor einer Übernahme eine unveränderliche Zuordnung pro Partie nachweisen. Die Datensätze in Ordner 06 sind Lesefassungen des Testbestands. Sie erteilen keine fachliche Freigabe.

*Quellen und Zuordnung · P01 S. 2–5 • V4 · game/content.ts, game/legacy-v2.ts, game/engine.ts, game/metrics.ts*
