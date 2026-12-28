# Projektverlauf und Übergabe

Diese Datei ist das gemeinsame, fortlaufende Arbeitsprotokoll für alle LLMs an diesem Projekt. Vor jeder Aufgabe lesen und nach jeder Aufgabe einen neuen Eintrag ergänzen. Den aktuellen Stand bei Bedarf aktualisieren, frühere Einträge erhalten und keine Zugangsdaten eintragen. Angaben zu früheren Arbeiten beruhen auf dem sichtbaren Repository; unbekannte Details nicht erfinden.

## Aktueller Stand (29.12.2026)

- **Projekt:** „Imposter – Shia Edition“, ein Spiel für 3 bis 16 Personen auf einem gemeinsamen Gerät. Das Repository liegt im Ordner `shia-imposter`; daneben liegt eine eigenständige HTML-Datei.
- **Technik:** Expo SDK 58, React Native, TypeScript und Expo Router. Startseite und Spielroute liegen unter `src/app/`, die Spiellogik und Oberfläche unter `src/game/`.
- **Spiel:** Konfiguration, Rollenverteilung, Hinweisrunden, Abstimmung, Timer und Spielende sind im Code vorhanden. Es gibt eingebaute Wortlisten, eigene Begriffe und Lokalisierungen für Deutsch, Englisch, Arabisch und Farsi.
- **Katalog:** Die Startseite enthält Shia Imposter sowie Einträge für Hangman, Quizduell und Kreuzworträtsel. Nur Shia Imposter hat im Spielkatalog eine Route; die anderen Einträge sind Platzhalter.
- **Daten:** Wortlisten können laut README aus Supabase geladen werden; sonst kommen eingebaute Listen zum Einsatz. Namen, eigene Begriffe und Spielstand bleiben lokal. Konfiguration erfolgt über lokale Umgebungsvariablen; Werte nicht dokumentieren.
- **Datenbankdateien:** Es gibt eine Migration für Wortlisten, eine weitere für übersetzte Imposter-Tipps und das zusätzliche Skript `supabase/multi_game_catalog.sql` für einen Mehrspiele-Katalog. Ob diese Dateien auf einer Datenbank ausgeführt wurden, ist nicht geprüft.
- **Git:** Letzter sichtbarer Commit bei Erstellung dieses Protokolls: `59aac39` („bufib games“, 27.12.2026). Bereits vorher vorhandene, nicht commitete Änderungen betreffen README, Startseite, Spieloberfläche und -logik, Übersetzungen, Speicherung und Wortkatalog; die Tipp-Migration und das Mehrspiele-SQL waren unversioniert. Diese Änderungen stammen nicht aus der Erstellung dieses Protokolls und dürfen nicht ungefragt verworfen werden.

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

## Vorlage für weitere Einträge

```markdown
### JJJJ-MM-TT – Kurzer Titel

- **Bearbeitung:** Assistent/Modell, soweit bekannt.
- **Ergebnis:** Was wurde geändert und warum?
- **Prüfung:** Ausgeführte Prüfungen und Ergebnisse; nicht ausgeführte Prüfungen mit Grund.
- **Offen:** Bekannte Probleme, nächste Schritte und wichtige Übergabehinweise.
```
