# Faerûn Renown · 1492 DR — v0.9.3

Ein **GM-only** Fraktions- und Renown-Modul für **Foundry VTT 14**, mit einer optionalen großen Wiki-Titelliste, zwölf Homebrew-Belohnungsarchetypen und Schwellen **3 / 10 / 25 / 50**. Die Ersteinrichtung ist auf **1492 DR** abgestimmt.

> **Wichtig:** Das ist ein entwickelter Prototyp. JavaScript und Daten wurden offline geprüft, **nicht** in einer laufenden Foundry-V14-Instanz getestet. Vor Benutzung in einer echten Kampagnenwelt zuerst in einer Testwelt ausprobieren.

## Installation über Manifest (empfohlen)

Im Foundry-Setup unter **Add-on Modules → Install Module** folgende Manifest-URL einfügen:

```text
https://github.com/schmalle-cmd/faerun-renown/releases/latest/download/module.json
```

Nach Installation in der Testwelt aktivieren. Zugriff auf das Foundry-Setup ist erforderlich.

## Manuelle Installation

1. Foundry beenden oder sicherstellen, dass die Testwelt geschlossen ist.
2. Den Ordner `faerun-renown` vollständig nach **`<Foundry-UserData>/Data/modules/faerun-renown/`** kopieren. Die Datei `module.json` muss direkt im Ordner liegen.
3. Foundry starten, eine D&D-5e-Testwelt öffnen und in **Module verwalten** „Faerûn Renown · 1492 DR“ aktivieren.
4. **Als GM** im **Actors-/Charaktere-Reiter** auf „Faerûn Renown“ klicken. Wenn dein Foundry-Thema den Button nicht zeigt, nutze ein **Script-Makro**:

   ```js
   game.modules.get('faerun-renown').api.open();
   ```

5. In der Oberfläche eine Fraktion und einen Charakter wählen, Renown ändern (z. B. `+2` mit Begründung). Der Stand und ein Änderungsprotokoll werden als World-Settings gespeichert.

**Keine externe API oder Konten benötigt.** Der erweiterte Startkatalog enthält 182 Organisationen und Kampagneneinträge. Siehe CATALOG-UPDATE.md für Details. Weitere lassen sich im UI hinzufügen.

## Ganzen Wiki-Katalog importieren

Die Kategorie [Organizations in Faerûn](https://forgottenrealms.fandom.com/wiki/Category:Organizations_in_Faer%C3%BBn) enthält zahlreiche Organisationsseiten und Unterkategorien. Das Modul **enthält noch keinen vollständigen Wiki-Abruf**. Die Datei `data/wiki-organizations.json` kann optional lokal erweitert werden.

Das mitgelieferte Skript lädt auf **deinem eigenen Rechner mit Internetzugang** öffentlich zugängliche **Seitentitel und Links**, auch rekursiv aus Unterkategorien. Es kopiert bewusst **keine Wiki-Artikeltexte oder Bilder** und behauptet nicht, alle diese Gruppen seien 1492 DR aktiv.

Im Ordner `faerun-renown` ausführen:

```bash
python3 tools/import_forgotten_realms_wiki.py --out data/wiki-organizations.json
```

Falls die Fandom-API abrufbar ist, zeigt das Skript den Fortschritt an. **Bei API-Blockade, Rate Limit oder Fehler wird die bisherige Datei nicht überschrieben.** Es gibt keinen Umgehungsmechanismus für Zugriffsbeschränkungen. Nach erfolgreichem Import Moduldatei aktualisieren und Foundry neu starten. Mit `--help` erhältst du weitere Optionen. Rekursion kann sehr viele Seiten sammeln und umfasst möglicherweise auch übergeordnete Organisationen außerhalb der gesuchten Epoche. Dubletten oder historische Ungenauigkeiten müssen wir schrittweise bereinigen.

Der Eintrag `status1492: "unverified"` ist bei allen importierten Artikeln absichtlich gesetzt. Für eine Veröffentlichung mit besserem Katalog brauchen wir anschließend eine überprüfte historische Datierung, korrekte Kategorien, Schreibweisen und Quellen.

## Datenspeicherung / Datenschutz

- **Eigene Fraktionen:** World-Setting `customFactions`.
- **Renown je Actor/Fraktion:** World-Setting `ledger`.
- **Letzte 600 Änderungen:** World-Setting `history`.
- **Wiki und Starterfraktionen:** Statische Moduldateien.
- Nur der **GM** kann das Verwaltungsfenster über die vorgesehenen Bedienelemente öffnen und Werte verändern. World-Settings sind **keine Vertraulichkeitsgrenze**: Technisch versierte Mitspieler könnten möglicherweise Daten einsehen. Für wirklich geheime GM-Daten wäre eine spätere GM-only-Persistenzlösung erforderlich.
- Der **JSON-Export** sichert eigene Fraktionen, Werte und Historie. **Import dieser Sicherungsdatei** ist in 0.1.0 noch nicht implementiert; sie bleibt als Datensicherung und Austauschformat hilfreich.

## Ränge und Belohnungen

| Renown | Vorschlag für die Rangstufe |
|---:|---|
| 0 | Außenstehend |
| 3 | Bekannt |
| 10 | Bewährt |
| 25 | Einflussreich |
| 50 | Führungsrang |

Die Schwellen orientieren sich am Renown-System für D&D 5e. **Rangtitel und sämtliche vom Modul generierten Vorteile sind eigene, nichtkanonische Vorschläge.** Je nach Fraktion können zusätzliche Voraussetzungen (Stufe, Missionen, Mitgliedschaft) erforderlich sein; diese werden noch nicht automatisiert. Ein angezeigter Vorteil vergibt keinen magischen Gegenstand und verändert keine Actor-Daten oder Charakterwerte. Belohnungen erscheinen zunächst als anwendbare DM-Vorschläge.

Archetypen: `general`, `intrigue`, `military`, `magic`, `nature`, `faith`, `trade`, `criminal`, `noble`, `scholarly`, `mercenary`, `cult`.

## Tests

```bash
node --check src/main.mjs
node tests/test_core.mjs
```

Optionaler Offline-Importtest:

```bash
printf 'Harpers\nZhentarim\n' >/tmp/frn-titles.txt
python3 tools/import_forgotten_realms_wiki.py --titles-file /tmp/frn-titles.txt --out /tmp/frn-test.json
```

## Nächste Ausbaustufen

- **0.2:** 182 kuratierte Einträge, kombinierte Filter, Pagination und optionaler Wiki-Titelimport; weitere Datenreinigung und Statusprüfungen für 1492 DR ausstehend.
- **0.3:** Individuell editierbare Fraktionsränge und Belohnungen, mehrere Belohnungen pro Stufe, Voraussetzungen, Rang-vs.-Renown-Trennung.
- **0.4:** Mehrfachvergabe an eine Gruppe, zurücknehmbare Einträge, Suche in Historie, Import/Restore.
- **0.5:** Quest-Integrationen, Berechtigungsmodell für Spieler. Actor-Sheet-Panel und Party Dashboard wurden bereits in 0.1.2/0.1.3 ergänzt.
- **1.0:** Dokumentierte Fraktionsdaten und geprüfte Foundry-Kompatibilität für Veröffentlichung.

## Quellen und Lizenzvorbehalt

- Foundry-Modulentwicklung: https://foundryvtt.com/article/module-development/
- Foundry-V14-API: https://foundryvtt.com/api/v14/
- Renown-Regelbeispiele: https://roll20.net/compendium/dnd5e/Rules:Renown
- Forgotten Realms Wiki, Kategorie: https://forgottenrealms.fandom.com/wiki/Category:Organizations_in_Faer%C3%BBn

Organisationsnamen und Weblinks werden zur Referenzierung der Quellen genutzt. **Keine Texte oder Grafiken aus dem Wiki werden in den Katalog übertragen.** Eigene Beschreibungen und sämtliche Belohnungstexte sind neu formuliert. Vor einer öffentlichen Veröffentlichung muss die konkrete Nutzung von geschützten Eigennamen, Marken und ggf. lizenziertem Inhalt noch separat bewertet werden. Es ist kein offizielles D&D-Produkt.

Zusätzlicher Starttest ohne echte Foundry-Installation:

```bash
node tests/test_foundry_mock.mjs
```

## Releases erstellen

Version in `module.json` aktualisieren (inklusive `download`-URL mit passendem Tag), committen und auf `main` pushen. Anschließend den passenden Tag `vX.Y.Z` pushen. GitHub Actions prüft das Modul und veröffentlicht `module.json` und `faerun-renown.zip` als Release-Assets. Der Tag muss exakt zur Version passen.

## v0.3.0 – Faction Profiles & Renown Rules

18 individuelle Fraktionsprofile (siehe `src/profiles.mjs`), 72 Homebrew-Privilegien, 12 Archetyp-Fallbacks. Die fünf klassischen Fraktionen verwenden die Rangnamen und Schwellen aus dem DMG 2014 (1/3/10/25/50), die übrigen Profile Homebrew-Rangtitel (3/10/25/50). Ein Rangtitel bedeutet nur, dass die Renown-Schwelle erreicht wurde, nicht tatsächliche Mitgliedschaft, militärischen Dienstgrad oder Beförderung. Vorteile werden wie bisher ab 3/10/25/50 kumulativ angezeigt und bedürfen der DM-Freigabe. Die konkreten Beispiele und Privilegien sind eigene Kampagnenregeln, keine offiziell veröffentlichten Belohnungen.

Die Fraktionsverwaltung zeigt Vorschläge für +1, +2, +3 und +4 (DMG 2024) sowie -2 und -5 (Homebrew), und ab einem Renown-Punkt die Downtime-Option (10 × aktueller Renown in Tagen für +1; DM prüft die Voraussetzungen manuell). Ein Klick übernimmt Betrag und Begründung; erst „Anwenden“ schreibt Ledger und Historie. Kein automatischer Zeitablauf, keine wiederholte Vergabe für dieselbe Leistung, keine Active Effects. Die individuelle historische Prüfung und Profilbearbeitung im UI sowie das Tracking verbrauchter Gefallen folgen später.

Quellen: Dungeon Master's Guide 2024, Renown (https://roll20.net/compendium/dnd5e/Rules:Renown?expansion=33359); Dungeon Master's Guide 2014, Examples of Faction Ranks (https://runerollers.com/apps/platform/library/tables/examples-of-faction-ranks-dmg).

Das Update-Archiv enthält ausschließlich geänderte Dateien, weder `data/wiki-organizations.json` noch `data/seed-factions.json`. Es setzt den installierten Repository-Stand 0.2.2 voraus. Die 2350 lokal importierten Namen und die Foundry-Welteinstellungen bleiben unverändert. Vor Aktualisierung JSON-Sicherung über den Werkzeugkasten exportieren. Das Testen mit 2350 synthetischen Wiki-Einträgen ersetzt keine Prüfung des tatsächlich importierten Katalogs oder einen Live-Test in Foundry.

Zusatztests: `node tests/test_profiles.mjs`.

## Version 0.3.1 – Fraktionseditor

In der Fraktionsverwaltung eine beliebige Fraktion wählen und **Fraktionsprofil bearbeiten** öffnen. Der Editor erlaubt lokale Änderungen an Name, Region, Typ, Status, Datierung, Aliasnamen, Quellen und Notizen sowie Rängen, Rangvorteilen und Renown-Regeln. Rangschwellen sind eindeutige ganze Zahlen (0–10000); Schwelle 0 ist Pflicht. Vorteile müssen einer positiven Rangschwelle entsprechen. Eigene Regeln gelten als Homebrew; der dynamische Downtime-Vorschlag kann abgeschaltet werden.

Änderungen werden separat im World-Setting `factionOverrides` gespeichert. Fraktions-IDs, Katalogdateien, Ledger und Historie werden nicht verändert. Bestehende Scores werden anhand der neuen Rangschwellen neu interpretiert; auch bereits freigeschaltete Privilegien können sich daher ändern. Die ursprüngliche Fraktion kann nach Bestätigung wiederhergestellt werden. Änderungen gelten nur in der jeweiligen Welt; sie werden nicht automatisch auf GitHub veröffentlicht. Der JSON-Export (Schema 2) enthält auch die Overrides. Ein Backup-Import ist weiterhin nicht implementiert. World-Settings sind keine Vertraulichkeitsgrenze.

Update-Archiv enthält ausschließlich geänderte Dateien, insbesondere keine Dateien unter `data/`. Ausgehend von 0.3.0 in das Git-Repository entpacken und Version v0.3.1 veröffentlichen. Offline-Tests umfassen Profilvalidierung, 2532 synthetische Katalogeinträge, Ansichten, Speichern und Zurücksetzen im Foundry-Mock. Live-Test in Foundry V14 noch ausstehend; der Mock prüft nicht das echte HTML-Rendering.

## Version 0.4.0 – Privilegien & Verbrauch

Im Party Dashboard und in der Fraktionsverwaltung zeigt jeder begrenzte Vorteil die noch verfügbaren Nutzungen. Als GM **Verbrauchen** anklicken, wenn der Gefallen tatsächlich gewährt wurde. **+1 Nutzung** korrigiert eine verbrauchte Nutzung, auch bei einmaligen Vorteilen. Im Fraktionseditor für jeden Vorteil den Verbrauchstyp wählen: ohne Zähler, pro Abenteuer, manueller Reset oder einmalig (eine Nutzung). Abenteuer- und manuelle Kontingente erlauben 1–100 Nutzungen. Bestehende Beschreibungen mit „einmal pro/je Abenteuer“ erhalten automatisch ein Kontingent von 1; „einmal pro/je Reise“ einen manuellen Reset. Sonstige Vorteile bleiben ohne Zähler, bis der GM sie entsprechend konfiguriert. Das sind Homebrew-Verwaltungsregeln, keine automatische Gewährung von Ressourcen.

**Neues Abenteuer** setzt nach Bestätigung nur Abenteuer-Kontingente der aktuell angezeigten Charaktere zurück (auch offline). Alternativ pro Charakter zurücksetzen, etwa bei wechselnder West-Marches-Gruppe. Manuelle und einmalige Vorteile bleiben erhalten. Rangverlust sperrt Vorteile, löscht aber keine Verbrauchsdaten. Ein Abenteuer-Reset berücksichtigt auch aktuell gesperrte Vorteile, sofern deren Profil weiterhin existiert. Gelöschte Vorteile behalten ihre historischen Datensätze. Die Grenzen können im Editor verändert werden; bereits verbrauchte Nutzungen zählen weiterhin für dieselbe Vorteil-ID. Ändert man ein Profil auf „ohne Zähler“, bleiben alte Verbrauchsdaten gespeichert, sind aber inaktiv.

Das separate World-Setting `benefitUsage` enthält Zähler und bis zu 1000 Nutzungsereignisse. JSON-Export Schema 3 enthält es; kein automatischer Restore. Nur der GM verwaltet Nutzungen. Keine Änderungen an Actor-Werten, Inventaren, Renown-Scores, bestehender Historie oder Katalogdateien. Charakterbogen zeigt weiterhin Renown und Rang, nicht die neuen Verbrauchszähler. Bei parallelen Änderungen mehrerer GMs kann es wie bei den bisherigen World-Settings zu konkurrierenden Schreibvorgängen kommen; daher jeweils einen GM verwalten lassen.

Update setzt v0.3.1 voraus. Vorher JSON-Backup exportieren. Offline: `node tests/test_usage.mjs` und bestehende Tests. Live-Rendering und dauerhafte Speicherung in einer echten Foundry-Instanz sind noch zu testen.

## v0.4.1 – Gruppenvergabe

- Neuer Tab „Gruppenvergabe“ und Einstieg aus der Fraktionsverwaltung. Suche zeigt bis zu 100 Treffer plus die gewählte Fraktion; Suchbegriff eingeben und Suchen klicken.
- Charaktere werden zunächst nicht ausgewählt. Standardmäßig Spieler-Eigentümerschaft (auch offline), optional alle Character-Actors. Teilnehmer einzeln wählen oder alle angezeigten auswählen.
- Fraktionsregel (ohne individuelle Downtime) übernehmen oder ganze Änderung -20 bis +20 eingeben; gemeinsame Begründung ist Pflicht. Live-Vorschau zeigt tatsächliche Änderung, inkl. Rangwechsel und Grenzen 0/10000.
- Bestätigungsdialog mit Fraktion, Begründung und Charakterwerten. Speichert einmal den Ledger und einmal die bestehende Historie (bis 600 Einträge); je geänderten Charakter ein Eintrag mit gemeinsamem batchId. Kein automatischer Abenteuerreset, keine Verbrauchsänderungen. Nach Erfolg Auswahl und Begründung geleert.
- Keine Datenmigration. Update-ZIP enthält keine Katalogdateien. Gleichzeitige Schreibzugriffe mehrerer GM-Clients sind nicht transaktional; Gruppenvergabe am besten durch einen GM durchführen.
- Tests: node tests/test_group_award.mjs und bestehende Foundry-Mock-/Regressionstests. Live-DOM in Foundry nicht getestet.

## v0.4.2 – Sicherung & Wiederherstellung

Die Schaltfläche **Sicherung** in der Hauptnavigation öffnet ein GM-Fenster für JSON-Export und -Import. Ein Backup der Version 0.4.2 (Schema 4) enthält zusätzlich zur bisherigen Sicherung die Quellwelt, Actor-IDs und Namen sowie die Einstellung zur Spielersichtbarkeit. Die Daten bleiben auf World-Settings beschränkt: keine Actor-Dokumente, Inventare, Szenen oder Katalogdateien.

1. In der Quellwelt die Schaltfläche **Aktuelle Welt als JSON sichern** verwenden.
2. In der Zielwelt dieselbe Modul-/Katalogversion installieren und die gewünschten Charaktere anlegen bzw. über Foundry importieren. Auch die Zielwelt vor dem Restore sichern.
3. JSON auswählen, **Datei prüfen**. Schema 1–4 wird unterstützt, Dateien bis 20 MiB. Bei identischer Welt wird eine übereinstimmende Actor-ID vorgeschlagen, bei unterschiedlichen Welten nur ein eindeutiger Namensmatch. Alte Backups ohne Weltinformationen/Namen schlagen passende IDs vor; manuell kontrollieren. Fehlende Charaktere können explizit übersprungen werden, inklusive ihrer historischen Daten. Keine Mehrfachzuordnung zum selben Zielcharakter.
4. **Import-Vorschau erstellen**. Fehlende Fraktions-IDs oder kollidierende eigene Fraktions-IDs blockieren den Import. Verbrauchsschlüssel, Ledger und beide Historien werden auf die gewählten Actor-IDs umgeschrieben. Historische Bezeichnungen bleiben erhalten.
5. Aktuelle Sicherung herunterladen, Zuordnungen bestätigen und **Backup wiederherstellen**. Im Bestätigungsdialog erneut prüfen. Import ersetzt die Renown-Welteinstellungen vollständig, kein Merge und kein automatisches Zusammenrechnen von Scores. Schema 1–2 enthalten keine Verbrauchsdaten, Schema 1 keine Overrides: diese Daten werden beim Restore geleert. Bei Schema 1–3 bleibt die aktuelle Spielersichtbarkeit erhalten. Dateien unter `data/` werden nicht geändert.

Die Importvalidierung überprüft Schema, Datentypen, IDs, Referenzen, Ränge, Regelprofile, Renown-Grenzen, Nutzungszähler und Historieneinträge. Eine Änderung der Ziel-Welteinstellungen nach der Vorschau verhindert das Speichern. Bei Schreibfehlern wird versucht, alle bereits versuchten Änderungen zurückzunehmen; Foundry bietet keine gemeinsame Transaktion über die einzelnen World-Settings, ein Rollback kann ebenfalls fehlschlagen. Deshalb die JSON-Sicherung aufbewahren. Während des Restore nur einen GM schreiben lassen. Die Oberflächen reagieren auf die bestehenden Setting-Änderungen. Kein automatischer Import von Actor-Dokumenten, kein Veröffentlichen von Spielerdaten auf GitHub.

Update setzt v0.4.1 voraus. Enthält keine Katalogdateien. Offline: `node tests/test_backup.mjs`, acht bisherige Testskripte inklusive erweitertem Foundry-Mock. Live-Rendering, Browser-Dateiauswahl und Restore in echter Foundry-Welt noch zu testen.


## v0.5.0 – Gildenaufträge

Aufträge im neuen Fenster vorbereiten, Fraktionsänderungen (+/−) hinzufügen, speichern, Teilnehmer auswählen, Vorschau prüfen und Abschluss bestätigen. Abgeschlossene und abgebrochene Aufträge bleiben archiviert. Kein automatischer Abenteuer-Reset. Nur ein GM sollte gleichzeitig schreiben; bei Schreibfehlern wird ein Rollback versucht. Backup-Schema 5 enthält Aufträge; ältere Sicherungen löschen Aufträge bei vollständiger Wiederherstellung. Keine Journal- oder externe Questmodul-Anbindung.

## v0.6.0 – Historische Katalogprüfung

- `data/history-evidence.json`: 22 quellenbezogene Einordnungen. Wirkt nur bei passenden bestehenden IDs. Kein neuer Eintrag wird automatisch erzeugt. Die 1492-Datierung von Dragon Heist folgt der Wiki-Chronologie.
- `data/history-reviewed.json`: separat freigegebene Prüfungen (Vorrang vor mitgelieferten Belegen). Weltbezogene Änderungen im Fraktionseditor haben weiterhin Vorrang. Katalogdateien, Ledger, Quests und Historien werden nicht geändert.
- Die Fraktionsverwaltung zeigt Statuszahlen und Quellenbelege. „Aktiv (1492 / Setzung)“ umfasst sowohl zuvor gesetzte als auch belegte Fraktionen. Eine belegte Aktivität für 1492 wird nicht pauschal auf andere Jahre übertragen. Ein historischer Endtermin wird nur für die Zeit danach verwendet; Jahresgrenzen innerhalb von 1492 bedürfen der DM-Entscheidung.
- `tools/review_history.py` erzeugt einen lokalen Prüfbericht; standardmäßig offline, optional Wiki-API. Automatische Datums- und Wiedergründungshinweise sind **keine** abgeschlossene historische Einordnung. Kein Artikeltext wird gespeichert. Netzwerkfehler unterbrechen die Abfrage, bereits gewonnene Hinweise bleiben im Cache. Ein neuer Bericht benötigt einen neuen Dateinamen, um manuelle Änderungen nicht zu überschreiben.

```bash
python3 tools/review_history.py scan --online --limit 100 --out history-review-01.csv
# später alle noch nicht abgefragten Wiki-Einträge
python3 tools/review_history.py scan --online --out history-review-full.csv
```

CSV in LibreOffice Calc (UTF-8, Komma als Trennzeichen) öffnen. Für geprüfte Zeilen `approved=ja`, `status1492=active|historical|unverified`, eine eigene `evidence_note` (max. 400 Zeichen), `source_url` (HTTPS) setzen. Optionale Felder `startDR`, `endDR`, `region`, `archetype` können ergänzt werden; `CLEAR` entfernt ein Datum. Zukünftige Fraktionen: `status1492=unverified` und belegtes `startDR` nach 1492. Die Spalten `founding_hint` und `ending_hint` werden **nicht** automatisch übernommen. Vor allem Wiedergründungen und ungefähre Datierungen sind manuell zu prüfen. Bei unveränderten Datumsfeldern gelten die früheren Werte. Nicht freigegebene Zeilen werden ignoriert. Keine unbearbeiteten Wiki-Artikeltexte veröffentlichen.

```bash
python3 tools/review_history.py apply history-review-full.csv
python3 tools/review_history.py apply history-review-full.csv --write
```

Das schreibt ausschließlich die separate Overlay-Datei und sichert den alten Stand als `.bak`. Prüfberichte und Cache sind in `.gitignore` eingetragen. Beim nächsten Release `data/history-reviewed.json` committen und Manifest-Version/Tag gemeinsam erhöhen. Die Overlay-Datei ist Bestandteil des Moduls, nicht des Welt-Backups. Ein eigenes Weltprofil überlagert die mitgelieferte Einordnung. Beim erstmaligen Update ist die mitgelieferte lokale Overlay-Datei leer; nach manuellen Prüfungen nicht mit einer leeren Datei überschreiben.

Der echte importierte Katalog war beim Bau nicht verfügbar. Die Online-Abfragen und Darstellung in Foundry wurden nicht live getestet. Die Quellenhinweise wurden anhand öffentlich indexierter Wiki-Angaben erstellt, keine vollständige Primärquellenprüfung aller Einträge.


## v0.6.2 – Historical cleanup, batch 1

- Basis: übermittelter CSV-Prüfbericht mit 2.532 eindeutigen IDs und 197 Einträgen mit Datumshinweisen. 33 zusätzliche quellenbezogene Einordnungen (12 aktiv, 21 historisch) und regionale/typbezogene Zuordnungen. Quellen sind öffentlich indexierte Wiki-Auszüge plus die lokal extrahierten Infobox-Datumsangaben; keine vollständige Primärquellenprüfung. Historische Dynastien beziehen sich auf die politische Organisation, nicht auf alle Nachfahren. Bei Abenteuern bedeutet aktiv: für einen Zeitpunkt in 1492 belegt, nicht zwingend am Jahresende.
- Keine Änderung von `seed-factions.json`, `wiki-organizations.json`, `history-reviewed.json` oder Welteinstellungen. Die alten 22 ausgelieferten Belege bleiben erhalten. Lokale geprüfte Einträge und Welt-Overrides haben weiterhin Vorrang.
- Keine automatische Freigabe der restlichen Hinweise, keine Löschung oder Zusammenführung von IDs. Insbesondere Wiedergründungen, Weiterleitungen und Auflösungen im selben Kampagnenjahr müssen einzeln geprüft werden.

## v0.6.3: Metadatenprüfung und Adelsannahme (1492 DR)

`tools/review_catalog_metadata.py` liest lokal Wiki-Kategorien, ausgewählte Infoboxfelder und Warnsignale im Artikel. Es speichert keine Artikelprosa. Jahreszahlen im Text sind lediglich Datumserwähnungen, keine Belege für Aktivität. Ein eigener Cache vermeidet erneute Abfragen. Bestehende Quellenbelege, explizite historische Einordnungen und lokale GM-Änderungen haben Vorrang. Unbekannte Region/Typ können über eindeutige Metadaten ergänzt werden. Adelshäuser werden nur bei ausdrücklich erkennbarer Familien-/Adelshaus-Klassifikation und erfolgreicher Artikelabfrage ohne erkannte Konflikte als fortbestehend angenommen. Räte, Gebäude und bloße Namensähnlichkeit reichen nicht. Die Annahme gilt nur für 1492 DR und erscheint als „Aktiv*“, getrennt von Quellenbelegen; bei Hinweisen auf Untergang, Entmachtung, Wiedergründung, Zukunft oder Weiterleitungen bleibt eine Prüfung nötig. Kein automatischer historischer Ausschluss oder ID-Wechsel.

```sh
python3 tools/review_catalog_metadata.py --online --limit 100 --previous-report history-review-full.csv --out catalog-metadata-01.csv
python3 tools/review_catalog_metadata.py --online --previous-report history-review-full.csv --out catalog-metadata-full.csv
python3 tools/review_catalog_metadata.py --previous-report history-review-full.csv --out catalog-metadata-publish.csv --write
```

Falls der frühere Bericht nicht lokal vorliegt, kann `--previous-report history-review-full.csv` weggelassen werden. Die letzte Anweisung erzeugt `data/history-inferred.json` ausschließlich aus dem Cache, ohne erneuten Internetzugriff. Erst nach Sichtung der Vorschau ausführen. Unvollständige Scans bleiben im Bericht sichtbar; ein Netzfehler überschreibt kein veröffentlichtes Overlay. Bei Wiederholungen neue Berichtsnamen verwenden. Seed/Wiki-Kataloge bleiben unverändert. Nur das Overlay veröffentlichen, nicht Cache, Berichte oder Backups. Soll nach einem bereits publizierten Release ein weiteres Overlay veröffentlicht werden, die Modulversion und den Tag vorher erhöhen.

## v0.6.4 – Metadaten aus dem tatsächlichen Prüfbericht

Der übermittelte `catalog-metadata-full.csv` (2.532 eindeutige Fraktions-IDs) liefert 1.069 eindeutige Typ- und 258 eindeutige Regionsvorschläge, verteilt auf 1.144 Fraktionen. `data/history-inferred.json` enthält diese Vorschläge samt Quell-URL. 7 der 405 im Bericht als Adelsfamilie erkannten, bislang ungeprüften Einträge erhalten zusätzlich die Fortbestandsannahme für 1492 DR: Ambershield, Dauntinghorn, Dracohorn, Greatgaunt, House Norjah, Malveen und Toroth. Ihre einzige Warnung war eine mehrdeutige Region. Kein neuer kanonischer Aktivitätsbeleg; bestehende 55 Quellenbelege und individuelle GM-Einstellungen haben Vorrang. Die verbleibenden 398 Adelshinweise erfordern eine erneute Prüfung, nicht die automatische Übernahme einer historischen Einstufung.

Der Scanner ignoriert leere, auch kommentierte Infobox-Endfelder, berücksichtigt Feldnamen nicht als Untergangsbelege und erlaubt mehrere Regionskandidaten bei der Adelsannahme. Eindeutige ältere End-/Zukunftshinweise und Hinweise auf Wiedergründung bleiben Sperrgründe. Das alte mehrdeutige Datumsflag wird anhand neuer Abfragen erneut bewertet. Cache-Schema 2 mit separatem Dateinamen verhindert die Wiederverwendung alter Analyseergebnisse. Der gezielte Adelsscan ist nur eine Vorschau, damit ein Teilscan das vollständige Overlay nicht überschreibt:

```sh
python3 tools/review_catalog_metadata.py --online --noble-report catalog-metadata-full.csv --previous-report history-review-full.csv --out catalog-metadata-nobles-v2.csv
```

Die optionale `--previous-report`-Datei darf weggelassen werden, falls sie fehlt; alte Hinweise gehen dann aber nicht in den Vergleich ein. Die neue CSV enthält wieder den gesamten Katalog, aber neue Scandaten nur für die gewählte Teilmenge. Keine Freigabe mit `--write` beim gezielten Scan. Die neue Cache-Datei und die Berichte bleiben lokal. Kein erneuter Vollscan erforderlich, um das mitgelieferte Overlay zu installieren. Änderungen am Typ verändern die daraus abgeleiteten Standardprivilegien, nicht die gespeicherten Renown-Punkte. Lokale Profile und explizite historische Belege behalten Vorrang.

Prüfung: 13 JavaScript-Testskripte, 5 Python-Unit-Tests und Overlay-Abgleich mit allen 2.532 IDs und Namen aus der lokal rekonstruierten Katalogbasis bestanden. Erwartete Statusverteilung: 91 aktiv (davon 7 angenommener Fortbestand), 25 historisch, 2.416 ungeprüft. Keine Prüfung der neuen Online-Abfragen oder des Live-Renderings.

## v0.6.5 – Noble House Continuity

Das gezielte Scan-CSV `catalog-metadata-nobles-v2.csv` enthält 2.532 eindeutige IDs, davon 405 neu gescannte Adelsfamilien. 315 erfüllen die Fortbestandsregel für 1492 DR (308 neue Annahmen, 7 bereits enthalten). 90 bleiben zur manuellen Prüfung. Alle bestehenden 1.144 Overlay-Einträge und deren Felder bleiben erhalten; 12 weitere Einträge werden ergänzt. Die 55 expliziten Quellenbelege, lokale historische Freigaben und GM-Overrides behalten Vorrang. Die Annahmen sind keine kanonischen Bestätigungen. Keine Änderungen an Seed/Wiki-Katalogen oder der Spiellogik. Kein erneuter Scan nötig. Die tatsächliche Statusverteilung hängt von der Zielwelt und ihrem Katalog ab.

## v0.6.6 – Geographic Hierarchy

The region filter now includes descendant locations and supports overlapping geographic regions. For example, Suzail and Marsember are included in Cormyr and the Eastern Heartlands; Waterdeep is included in Sword Coast North and the Western Heartlands. The select list displays a primary path and per-region counts, while filtering also follows secondary parents. The search includes ancestor locations. The original region field is preserved; inferred location labels carry an asterisk. Ambiguous hints remain visible in the detail view. A manually edited or custom faction is not automatically refined by the report. Geographic labels indicate location associations, not proof of political borders, a faction's operating territory or activity in 1492 DR.

`data/geography.json` defines an initial curated geography graph; `data/geography-hints.json` contains category-derived location hints from the two supplied metadata CSVs, matched by ID and name. The graph is intentionally incomplete and includes historical locations. No change to faction IDs, the existing catalog files, historical status, renown or world settings. No new scan is needed. Example geographic references: https://forgottenrealms.fandom.com/wiki/Cormyr , https://forgottenrealms.fandom.com/wiki/Eastern_Heartlands , https://forgottenrealms.fandom.com/wiki/Waterdeep , https://forgottenrealms.fandom.com/wiki/Sword_Coast_North , https://forgottenrealms.fandom.com/wiki/Geographical_index_of_Toril .

Local reconstructed catalog: 2,532 factions; 1,831 associated with known geography nodes, including 1,430 category-based refinements; 530 with unresolved or conflicting hints (may overlap with already located factions). 206 populated filter options. Actual counts may differ with local edits and catalog differences. All 14 JavaScript test scripts and five Python unit tests passed, including counts for every geography option and preservation of IDs, raw regions and historical statuses. No live Foundry test or exhaustive historical geographic source verification.

## v0.6.7: Institutioneller Fortbestand

Die bisherige Adelsregel gilt unverändert. Eine gesonderte Datei `data/history-institutions.json` ermöglicht für 1492 DR zusätzlich Fortbestandsannahmen für Kirchen, Handwerks-/Handelsgilden und langlebige Handelsorganisationen. Das Modul kennzeichnet sie als Aktiv*, nicht als historisch belegte Aktivität. Explizite historische Belege, Datumsgrenzen, abweichende Typen und lokale GM-Änderungen haben Vorrang. Drei erste Einträge sind enthalten (Church of Auril, Church of Bane, Tarmalune Trade House); die Quelle beschreibt die jeweilige Institution, nicht zwingend ihre Aktivität im Kampagnenjahr. Der separate Overlay bleibt bei einer erneuten Metadatenprüfung erhalten.

Der gezielte Online-Scanner `tools/review_institution_continuity.py` ist ausschließlich eine Vorschau. Er identifiziert Kandidaten anhand des vorhandenen Metadatenberichts und eindeutiger Namenssignale und verwendet beim erneuten Abruf Wiki-Kategorien, korrigierte Datumsprüfung und Warnhinweise. Priesterarten, Kulte, einzelne Gebäude/Tempel, kurzfristige Gruppen und widersprüchliche Einträge werden nicht automatisch freigegeben. Die Cache-Datei ist getrennt von früheren Scans. Es wird keine Wiki-Prosa gespeichert. Auf Basis der rekonstruierten 2.532 Katalogeinträge wurden 575 Kandidaten für den nächsten Scan ausgewählt. Die tatsächlichen Online-Abfragen und die Bewertung dieser Kandidaten stehen noch aus.

```sh
python3 tools/review_institution_continuity.py --online --metadata-report catalog-metadata-full.csv --previous-report history-review-full.csv --out catalog-institutions-full.csv
```

Alle 15 JS-Testskripte und neun Python-Unit-Tests erfolgreich, einschließlich des Foundry-Mocks. In der rekonstruierten Katalogbasis: 402 aktiv (davon 318 angenommen), 25 historisch, 2.105 ungeprüft; 55 historische Quellenbelege unverändert. Live-Test und Online-Scan ausstehend.

## v0.6.8: Institutionelle Katalogbereinigung

Auswertung des vollständigen Institutionsberichts mit 575 Kandidaten: 53 zusätzliche Fortbestandsannahmen (41 Kirchen, 3 Gilden, 9 Handelsorganisationen). Drei vorgeschlagene Kirchen (Mystryl, Ibrandul, Eshowdow) bleiben wegen historischer Identitätsfragen ungeprüft. Alle 56 institutionellen Annahmen einschließlich der drei aus v0.6.7 sind getrennt von historischen Belegen gespeichert. Auf rekonstruierter Katalogbasis: 455 aktive Fraktionen (371 Annahmen), 25 historische, 2052 ungeprüfte. Keine Änderung der Welt-Daten oder Katalog-IDs. Keine erneute Online-Abfrage erforderlich. Der kumulative Patch kann direkt auf v0.6.6 installiert werden.


## v0.7.0 – Rangtitel und individuelle Fraktionsprofile

Alle zwölf Fraktionstypen besitzen nun eigene Homebrew-Rangtitel bei 0/3/10/25/50 Renown. Identifizierte Adelshäuser können ihren Namen in den generierten Titeln tragen; politische Gremien erhalten neutrale Titel. Bei nicht typisierten Organisationen greift das allgemeine Profil. Die 18 bisherigen Einzelprofile einschließlich der fünf klassischen Rangreihen (0/1/3/10/25/50) bleiben unverändert. 27 neue Einzelprofile ergänzen Kirchen (12), Handwerkergilden (8), Adelshäuser (4) und militärisch/arkane Fraktionen (3). Damit gibt es insgesamt 45 Einzelprofile. Die neu entworfenen Titel, Vergabebeispiele und Privilegien sind Kampagnen-Homebrew, keine historischen Amtsbezeichnungen oder offiziellen D&D-Regeln.

Dashboard und Character Sheet (im bisherigen Biografie-Bereich) zeigen den aktuellen Titel deutlich an, darunter den nächsten Titel und seine Renown-Schwelle oder das Erreichen der höchsten Stufe. Die Fraktionsverwaltung zeigt die vollständige Rangreihe und markiert die aktuelle Stufe. Auch eigene Profile funktionieren unverändert und haben Vorrang. Ränge bedeuten Ruf und Beziehungen, keine automatische Mitgliedschaft, Weihe, Erhebung in den Adel oder Befehlsgewalt. Vorteile sind Anfragen oder Zugänge nach DM-Entscheidung; kein automatischer Item-Grant, Rabatt, Zauber oder Crafting-Recipe-Unlock.

Die Schwellen, Fraktions-IDs, Renown-Werte, Historien und bestehenden Vorteils-IDs bleiben unverändert. Neu entworfene Privilegien können sich gegenüber dem bisherigen generischen Profil unterscheiden; einige neue Gefallen sind einmal pro Abenteuer nutzbar. Bereits begrenzte Vorteile behalten ihre bisherige Nutzungsregel. Es findet keine Migration oder Rücksetzung der Verbrauchszähler statt. Der vorhandene Editor kann Titel, Schwellen, Privilegien und Regeln individuell ändern; eine bereits gespeicherte Welt-Überschreibung wird nicht durch neue Standardprofile ersetzt. Kein erneuter Scan nötig. Der Patch enthält keine Katalogdateien.

Getestet: 16 JavaScript-Testskripte, neun Python-Unit-Tests, Rangpfad/Editorvalidierung und Dashboard-/Sheet-Projektion über alle 2.532 Einträge der rekonstruierten Katalogbasis; Mock-Kontext der Fraktionsverwaltung. Kein Live-Rendering in Foundry und keine vollständige Prüfung der generierten Titel gegen kanonische Rangbezeichnungen.

## v0.7.1 – Waterdeep-Profile und Rangaufstiegsnachrichten

22 weitere Homebrew-Einzelprofile (12 Handwerksgilden, 10 Adelshäuser), insgesamt 67. Die Themen der neuen Privilegien sind Kampagnenvorschläge, keine belegten offiziellen Ämter, Besitzstände oder kanonischen Privilegien. Eigene Profile haben unverändert Vorrang. Schwellen und IDs der vorhandenen Vorteile bleiben gleich; die neuen Texte und Möglichkeiten können bisher generische Privilegien ersetzen.

Die Welteinstellung **Rangaufstiege im Chat** bietet Aus, nur Spielleitung, Spielleitung und Charakterbesitzer (Standard), öffentlich. Bei ausgeschalteter Spieleranzeige sind Nachrichten unabhängig vom Modus nur für die SL sichtbar (oder ganz aus). Ein Aufstieg wird erst nach erfolgreicher Speicherung einer Einzel-, Gruppen- oder Questvergabe gesendet. Pro Charakter und Fraktion eine Nachricht, einschließlich sämtlicher neu freigeschalteter Privilegien. Kein Chat bei unverändertem Rang, Abstiegen, Vorschau, Abbruch, Profiländerung oder Backup-Import. Ein Chatfehler lässt gespeicherte Renown-Daten unangetastet. Chatnachrichten sind nicht Teil des Renown-Backups; die neue Chat-Einstellung bleibt eine lokale Welteinstellung.

## v0.8.0 – Concrete Faction Rewards

Die folgenden 13 der 67 Einzelprofile enthalten je vier konkrete Homebrew-Vorteile. Alle Beträge und Rechte sind Kampagnenvorschläge. Renown verleiht kein Amt und keine Mitgliedschaft. Die fünf klassischen Fraktionen behalten ihren Titel bei 1 Renown. Die erste Leistung beginnt bei 3.

| Fraktion | 3 | 10 | 25 | 50 |
|---|---|---|---|---|
| Waterdeep Adventurers’ Guild | Gildenbrief | Ausrüstungskiste | Bergungstrupp | Expeditionsfonds |
| City Watch | Fahndungsbrett | Fallakte | Wachbegleitung | Fürsprache |
| City Guard | Torplan | Patrouillenschutz | Wagenplatz | Signalstation |
| Harpers | Toter Briefkasten | Verdeckte Recherche | Sicheres Haus | Kuriernetz |
| Lords’ Alliance | Amtsweg | Empfehlungsschreiben | Diplomatenpost | Beobachterplatz |
| Zhentarim | Handelsregister | Diskrete Beschaffung | Zwischenlager | Frachtkontingent |
| Emerald Enclave | Pfadkarte | Wegkundiger | Naturrefugium | Wanderstationen |
| Order of the Gauntlet | Übungsplatz | Heilkundige Hilfe | Ordensbegleitung | Feldhospital |
| Watchful Order | Arkanes Gutachten | Schriftrollenservice | Laborzugang | Forschungsfonds |
| Church of Tymora | Glückssegen | Tempelhilfe | Zweite Chance | Großes Wagnis |
| Church of Selûne | Mondkalender | Sternenrat | Nachtfähre | Nachtwarte |
| Jewelers’ Guild | Prüftisch | Werkstatttermin | Rohstoffeinkauf | Meisterband |
| House Amcathra | Stallvorrecht | Reisepferd | Reisebeihilfe | Patronage |

Bisher waren etwa die Leihgrenze der Abenteurergilde (10 GP), die Schriftrolle Grad 1 und der Werkstatttag bereits konkret. Wachkontakte, Fürsprache und Patronage ließen den Umfang häufig offen. Jetzt zeigt die Fraktionsansicht die Konditionen, die Gruppenübersicht die freigeschalteten Leistungen samt Zählern und der Charakterbogen die freigeschalteten Texte mit Verbrauchsstatus ab v0.8.1. Eigene Profiltexte werden damit bei aktivierter Spieleranzeige auch für Besitzer sichtbar. SL-Notizen gehören nicht in diese Texte.

- **Privilegien** gelten ab dem nötigen Rang ohne Zähler. Die SL entscheidet stets über Verfügbarkeit und Einlösung.
- **Gefallen** gelten einmal pro Abenteuer, etwa 10 % auf einen Schmuckrohstoffeinkauf mit höchstens 10 GP Ersparnis ohne Kombination. Den Wegkundigen der Emerald Enclave setzt die SL separat nach jeder Reise zurück.
- **Einmalig je Charakter** sind Expeditionsfonds, Feldhospital, Forschungsfonds, Großes Wagnis, Meisterband und Patronage. Die SL bucht die Nutzung im bestehenden Verbrauchssystem. Abenteuerwechsel und erneuter Aufstieg setzen sie nicht zurück. Eine irrtümliche Buchung kann die SL zurücknehmen.
- Keine automatische Auszahlung, Zauberwirkung oder Inventaränderung. Zuschüsse decken nur belegte Kosten bis zur Obergrenze. Reguläre Preise gelten außerhalb ausdrücklich genannter Vergünstigungen. Für Fabricate/KCTG bleiben Rezeptbücher, Werkzeuge, Ausbildung, Zeit und Material erforderlich.

Keine Migration. Eigene Profile haben Vorrang. Bestehende Verbrauchseinträge bleiben an Charakter, Fraktion und Vorteil-ID gebunden. Früher ungezählte Leistungen werden nicht rückwirkend erfasst. Gleichzeitige Buchungen mehrerer SL sind nicht transaktional. Eine SL sollte die Buchung abschließen und den gespeicherten Stand prüfen, bevor die Leistung ausgegeben wird.

### Prüfung in einer Foundry-14-Testwelt mit D&D5e 6.1.2

1. Welt und Modul sichern. Im Foundry-Setup unter Zusatzmodule aktualisieren und die installierte Version prüfen.
2. Harpers bei 1, 3, 10, 25 und 50 prüfen. Rangtitel, Chat-Sichtbarkeit und Freischaltungen in Einzelansicht, Gruppe und Biografie vergleichen. Mit Besitzer, fremdem Spieler und deaktivierter Spieleranzeige gegenprüfen.
3. Gildenleihe und Reisebegleitung verbrauchen. Abenteuer zurücksetzen. Nur die Leihe sollte wieder verfügbar sein. Reise manuell zurücksetzen.
4. Expeditionsfonds buchen, Rang senken, wieder aufsteigen und Backup exportieren und in der Testwelt zurückspielen. Fonds bleibt verbraucht. Keine Änderung an Inventar oder Geld.
5. Eigenes Profil im Editor speichern und erneut öffnen. Texte und Limits müssen in allen Ansichten Vorrang haben.

Offline geprüft mit Node 22 und Python 3 einschließlich Katalog, Editor, Backup und Foundry-Mock. Live-Rendering und Mehrbenutzerbetrieb stehen aus.

## v0.8.1 – Einlösungen und Verbrauchsprotokoll

1. In der Fraktionsansicht oder Gruppenübersicht **Einlösen** wählen. Charakter, Fraktion, Rang, Leistung und Restkontingent prüfen. Bei Bedarf die tatsächlich gewährte Leistung in der Notiz festhalten (maximal 500 Zeichen). In Welt-Einstellungen und Backups keine Geheimnisse hinterlegen.
2. Für die sieben Zuschüsse der unveränderten Standardprofile den gewährten Betrag in GP eintragen (bis zu zwei Nachkommastellen). Es gelten die jeweiligen Obergrenzen von 50 bis 300 GP. Auch eine Teilförderung verbraucht eine ganze Nutzung. Bei eigenen Profilen gilt der eigene Text, Beträge dort in der Notiz erfassen.
3. Erst nach bestätigter Speicherung die Leistung am Spieltisch gewähren. Gold, Inventar, Effekte und Rezepte bleiben unverändert. **+1 Nutzung bestätigen** erfordert einen Grund und erzeugt eine Gegenbuchung. Bei manuellen Reisegefallen etwa „Neue Reise“ eintragen.
4. Die Gruppenübersicht zeigt die letzten 100 Vorgänge mit Datum, SL und Details. Die Historie behält bis zu 1.000 Vorgänge. Verbrauchszähler bleiben unabhängig davon erhalten. Auf dem Charakterbogen erscheinen ausschließlich freigeschaltete Vorteile mit Restkontingent, ohne Notizen, Beträge aus dem Protokoll oder Bedienelemente.

Keine Migration. Backup-Schema 5 enthält optionale Felder für Betrag und Notiz. Alte Sicherungen bleiben lesbar. Ein Restore ersetzt den Stand vollständig. Schema 1 und 2 enthalten keine Verbrauchszähler. Vor einem Import den aktuellen Stand sichern.

Mehrere SL sollten Buchungen abstimmen. Änderungen während des Dialogs führen nach lokaler Synchronisation zum Abbruch. Der lokale Stand wird nach dem Schreiben kontrolliert. Gleichzeitige Schreibzugriffe verschiedener Clients sind nicht atomar.

### Live-Prüfung in einer Testwelt

- Gilde bei 50 Renown öffnen, Expeditionsfonds abbrechen, 251 GP ablehnen lassen, danach 180 GP mit Notiz bestätigen. Verlauf und Spielerbogen nach Neuladen vergleichen.
- Abenteuerwechsel und Rangverlust mit Wiederaufstieg testen. Der Fonds bleibt verbraucht. Fehlbuchung mit Grund zurücknehmen und den Gegenposten prüfen.
- Zwei SL öffnen denselben Dialog. Die erste bucht, die zweite bestätigt nach der Synchronisation. Die zweite Buchung muss abgewiesen werden.
- Sicherung exportieren und in der Testwelt zurückspielen. Betrag, Notiz, Zähler und Zuordnung prüfen.

Automatische Prüfungen laufen unter Node 22 und Python 3 mit Foundry-Mocks. Live-Prüfung von v0.8.1 steht aus.

## v0.8.2 – Kirchen und Glaubensgemeinschaften

40 neue Homebrew-Leistungen ergänzen die bisherigen 52 konkreten Vorteile. Damit haben 23 der 67 Einzelprofile konkrete Belohnungen. Die folgenden zehn Kirchen behalten ihre Titel und IDs. Selûne und Tymora bleiben unverändert.

| Kirche | 3 · Privileg | 10 · pro Abenteuer | 25 · pro Abenteuer | 50 · einmal pro Charakter |
|---|---|---|---|---|
| Mystra | Lesepult des Gewebes | Magische Untersuchung | Schriftrollenpult | Studienstipendium |
| Lathander | Morgensegen | Licht der Heilung | Haus der Hoffnung | Neue Morgenröte |
| Eilistraee | Lied der Zuflucht | Freier Pfad | Sicherer Kreis | Ruf der Freiheit |
| Tyr | Rechtslesesaal | Fürsprache | Schutz der Zeugen | Gewicht der Waage |
| Helm | Wachkontakt | Schildwacht | Sicherer Posten | Gemeinsame Wacht |
| Ilmater | Sprechstunde | Barmherzige Hand | Krankenbett | Gemeinsame Hilfe |
| Tempus | Veteranenrunde | Vor dem Einsatz | Kriegsrat | Ruf der Banner |
| Waukeen | Marktkenntnis | Handelsfürsprache | Sammelbestellung | Goldene Patronage |
| Gond | Erfinderkabinett | Werkbank | Konstruktionsarchiv | Großes Werk |
| Oghma | Schreiberkontakt | Gelehrtenrat | Spezialarchiv | Große Sammlung |

Sechs weitere Zuschüsse nutzen die Betragsprüfung aus v0.8.1. Die SL erfasst bei Mystra und Eilistraee bis 150 GP, bei Ilmater und Tempus bis 200 GP, bei Lathander und Waukeen bis 250 GP. Auch Teilbeträge verbrauchen die einmalige Leistung. Die übrigen Einmalbelohnungen werden als Dienst oder Buch protokolliert. Keine automatische Vergabe oder Zauberwirkung.

Keine Migration. Bereits verbrauchte Gefallen bei 10 Renown bleiben verbraucht. Die bisher ungezählten Stufen 25 und 50 erhalten bei diesen Kirchen eigene Kontingente. Eigene Profile haben weiterhin Vorrang.

Live-Test nach dem Update auf Foundry 14 mit D&D5e 6.1.2

1. Einen vor dem Update verbrauchten Gefallen bei 10 Renown prüfen. Bei 25 einen zweiten Gefallen nutzen und beide mit dem Abenteuerwechsel zurücksetzen.
2. Bei Waukeen 251 GP ablehnen lassen und 180 GP buchen. Nach Abenteuerwechsel und erneutem Aufstieg bleibt die Patronage verbraucht.
3. Bei Gond das Buch ohne Betragsfeld einlösen. Inventar und Fabricate-Rezepte müssen unverändert bleiben. Spielerbogen, Verlauf und Backup kontrollieren.

Offline-Tests mit Node 22 und Python 3 einschließlich Foundry-Mocks. Live-Prüfung steht aus.

## v0.8.3 – Handwerksgilden und Crafting

21 zusätzliche Gilden mit 84 konkreten Homebrew-Vorteilen bringen die Gesamtzahl auf 44 Profile mit 176 Leistungen. Die Jewelers’ Guild behält ihr Profil. Watermen, Master Mariners und Innkeepers bleiben unverändert.

Alle Leistungen erfordern SL-Freigabe und Verfügbarkeit. Bei 3 Renown gilt ein dauerhaftes Privileg. Bei 10 bleibt der bisherige Modus erhalten (A = einmal pro Abenteuer, P = dauerhafter Buchungsvorrang). Bei 25 gilt eine Nutzung pro Abenteuer und bei 50 eine pro Charakter. Die bisherigen Titel der Ränge, Vorteil-IDs, gespeicherten Zähler und eigenen Profile bleiben erhalten. Keine Migration.

| Gewerk | 3 | 10 | 25 | 50 · Höchstwert |
|---|---|---|---|---|
| Bäcker | Mehlbörse | Ofenschicht (A) | Rohstoffrabatt · Mehl und Trockenobst | Rezeptbuch · Reisegebäck (60 GP) |
| Bogenmacher und Befiederer | Holzmuster | Trockenraum (A) | Werkzeugleihe · eine Holzfeuchtelehre | Rezeptbuch · Holzpflege und Oberflächen (80 GP) |
| Glaser | Farblicht | Glasatelier (A) | Meisterberatung · den Entwurf einer Buntglasscheibe | Förderung · ein öffentliches Glasfenster (180 GP) |
| Brauer und Winzer | Erntekalender | Kellerplatz (A) | Werkzeugleihe · eine Mostwaage | Rezeptbuch · Festtagsgetränke (75 GP) |
| Papierhändler | Papierproben | Bindepresse (A) | Rohstoffrabatt · Papier, Pergament und Buchleinen | Rezeptbuch · Buchbinderei (90 GP) |
| Kartografen | Blattschnitt | Kartentisch (A) | Werkzeugleihe · ein Vermessungsstativ | Förderung · eine neue Expeditionskarte (150 GP) |
| Feinschmiede | Ziermuster | Feinwerkbank (P) | Meisterberatung · den Entwurf einer Schmuckschatulle | Rezeptbuch · Zierbeschläge (120 GP) |
| Steinmetze und Töpfer | Glasurwand | Brennplatz (P) | Rohstoffrabatt · Ton und Glasurrohstoffe | Förderung · ein Bodenmosaik (200 GP) |
| Schnitzer | Motivarchiv | Schnitzbank (P) | Werkzeugleihe · einen Satz Formschablonen | Rezeptbuch · Reliefs und Intarsien (100 GP) |
| Zinngießer | Formenkatalog | Gießerei (P) | Meisterberatung · das Modell eines Zinnbechers | Förderung · ein Festservice (120 GP) |
| Weber und Färber | Farbkarten | Websaal (P) | Rohstoffrabatt · Garn und Pflanzenfarben | Rezeptbuch · Musterweberei (100 GP) |
| Gerber | Lederbörse | Spannrahmen (P) | Rohstoffrabatt · Leder und Gerbstoffe | Rezeptbuch · Wetterfestes Reiseleder (100 GP) |
| Schneider | Schnittarchiv | Anprobe (P) | Meisterberatung · den Schnitt eines Reisemantels | Förderung · eine Serie von Gildenroben (150 GP) |
| Schuster | Leistenregister | Schusterbank (P) | Werkzeugleihe · ein Paar Schuhleisten | Rezeptbuch · Wanderstiefel (80 GP) |
| Sattler | Packmuster | Sattelbock (P) | Meisterberatung · die Passform eines Packsattels | Förderung · Packgeschirr für eine Karawane (150 GP) |
| Schiffbauer | Werftplan | Modellwerft (P) | Meisterberatung · den Ausbauplan eines Lastkahns | Förderung · die Instandsetzung einer Fähre (250 GP) |
| Stallmeister und Hufschmiede | Stallregister | Beschlagplatz (P) | Werkzeugleihe · einen Satz Hufmesslehren | Rezeptbuch · Hufpflege und Beschlag (90 GP) |
| Schreiber | Schriftproben | Kopierstube (P) | Rohstoffrabatt · Tinte und Schreibfedern | Rezeptbuch · Kalligrafie und Buchmalerei (75 GP) |
| Schmiede | Metallbörse | Schmiedetag (A) | Rohstoffrabatt · Eisen- und Kupferbarren | Förderung · ein schmiedeeisernes Gildentor (200 GP) |
| Apotheker | Kräuterregister | Apothekenbestellung (A) | Werkzeugleihe · eine Feinwaage | Rezeptbuch · Pflanzliche Heilmittel (125 GP) |
| Zimmerleute | Holzlager | Abbundplatz (A) | Rohstoffrabatt · Bauholz und Dachschindeln | Förderung · den Ausbau eines Gildenquartiers (250 GP) |

Fabricate/KCTG bleibt ein manueller Kampagnenablauf. Die Themen der Bücher sind Vorschläge. Die SL wählt ein verfügbares Buch aus dem eigenen Bestand aus. Reguläre Preise, Werkzeuge, Ausbildung, Material, Zeit und Rezeptkenntnis aus Büchern bleiben erforderlich, soweit die Leistung keine konkreten Kosten übernimmt. Keine automatische Vergabe, Rezeptfreischaltung oder neue Modulabhängigkeit.

- Rabatte gelten einmalig auf einen Einkauf. Die SL berechnet 10 % bis zum angezeigten Limit ohne Kombination mit weiteren Rabatten.
- Bei Leihen Gegenstand und Rückgabedatum in der Einlösenotiz festhalten. Rückgabe und offene Reservierungen verwaltet die SL manuell. Der Abenteuerwechsel ersetzt keine Rückgabe.
- Förderungen decken höchstens die tatsächlich getragenen Materialkosten. Der Dialog prüft die jeweilige Obergrenze. Auch ein Teilbetrag verbraucht die gesamte Einmalbelohnung.

Live-Prüfung in Foundry 14 mit D&D5e 6.1.2

1. Einen vor dem Update verbrauchten Ofentermin prüfen. Der Abenteuerwechsel setzt ihn zurück. Beim Webstuhl bleibt der Buchungsvorrang ohne Zähler.
2. Beim Schmied für 200 GP Barren höchstens 15 GP Rabatt ansetzen. Für das Gildentor 201 GP ablehnen lassen, 180 GP buchen und nach Rangverlust und Wiederaufstieg die Sperre prüfen.
3. Bei den Apothekern die Feinwaage mit Rückgabedatum ausleihen und ein Buch einlösen. Spielerbogen, Inventar, Rezeptliste und Sicherung kontrollieren. Die Notiz gehört nur ins SL-Protokoll.

Offline unter Node 22 und Python 3 mit Foundry-Mocks geprüft. Live-Test steht aus.

## v0.8.4 – Adelshäuser und weitere Organisationen

13 Adelshäuser und zehn weitere Organisationen erhalten 92 konkrete Homebrew-Vorteile. Alle 67 individuellen Profile haben damit vier Leistungen, insgesamt 268. Die übrigen Katalogeinträge nutzen weiterhin ihre bisherigen Rangpfade. Die Vorschläge begründen keine kanonischen Rechte, Ämter, Mitgliedschaften oder Adelstitel.

Für die folgenden Profile gilt das Privileg ab 3 Renown ohne Zähler. Die Gefallen bei 10 und 25 haben getrennte Kontingente pro Abenteuer. Bei 50 gilt eine Nutzung pro Charakter. Alle Leistungen erfordern SL-Freigabe und Verfügbarkeit.

| Haus oder Organisation | 3 | 10 | 25 | 50 |
|---|---|---|---|---|
| Adarbrent | Handelskalender | Kapitänsbrief | Frachtprüfung | Handelsreise (200 GP) |
| Ammakyl | Erntetafel | Hofkontakt | Vorratskammer | Hilfslieferung (180 GP) |
| Belabranta | Tierregister | Pflegerkontakt | Ruhebox | Tierrettung |
| Cassalanter | Kontorzugang | Finanzgespräch | Kostenprüfung | Projektpatronage (250 GP) |
| Gralhund | Gästepforte | Vertrauliche Vorstellung | Privater Salon | Vermittlungsrunde |
| Phylund | Feldnotizen | Naturkundiger Kontakt | Feldlager | Feldexpedition (200 GP) |
| Rosznar | Gesellschaftskalender | Geschäftsbrief | Etiketteprobe | Öffentliche Fürsprache |
| Thann | Gasttafel | Gastgeberbrief | Verkostung | Festbankett (200 GP) |
| Wands | Magierverzeichnis | Arkaner Kontakt | Kollegium | Gastforschung (250 GP) |
| Hhune | Salonsitz | Gesandtenbrief | Runder Tisch | Diplomatische Mission (200 GP) |
| Crownsilver | Hofkalender | Hofempfehlung | Gästequartier | Schirmherrschaft (250 GP) |
| Truesilver | Protokollarchiv | Delegationskontakt | Sprachmittlung | Gesandtschaft |
| House Baenre | Gastprotokoll | Mittelsmann | Verhandlungssaal | Hausgespräch |
| Guild of Watermen | Fährtafel | Bootsplatz | Hafenquerung | Fährverband (150 GP) |
| Fellowship of Innkeepers | Zimmerbörse | Reservierung | Wanderstube | Gästetreffen (180 GP) |
| Master Mariners’ Guild | Fahrplan | Passagevermittlung | Seetruhe | Expeditionspassage (250 GP) |
| Purple Dragons | Versorgungsliste | Nachschubabsprache | Raststation | Hilfskonvoi |
| War Wizards | Arkane Meldestelle | Magische Untersuchung | Sachverständigengutachten | Fachkommission |
| Griffon Cavalry | Flugwetter | Wetterauskunft | Eilpost | Suchflug |
| Flaming Fist | Anlaufstelle | Einsatzabsprache | Sammelplatz | Rücktransport (200 GP) |
| Candlekeep | Katalogzugang | Gelehrtenfrage | Lesekabinett | Forschungsdossier |
| Xanathar Guild | Warenbörse | Geschäftskontakt | Schätzrunde | Handelsauktion |
| Bregan D’aerthe | Sprachregister | Übersetzung | Vertragsgespräch | Reisedelegation |

Für Zuschüsse prüft der Einlösedialog die Obergrenze. Nur tatsächlich belegte Kosten eintragen. Auch Teilbeträge verbrauchen die einmalige Patronage. Bei Dienstleistungen Umfang und Termin in der Notiz festhalten. Rückgaben und Termine verwaltet die SL manuell. Keine automatische Auszahlung, Inventaränderung oder Zauberwirkung.

Keine Migration. Vorhandene Titel, Schwellen, IDs, Zähler und eigene Profile bleiben erhalten. Bei den 23 Profilen werden die bisher ungezählten Stufen 25 und 50 künftig erfasst. Frühere Leistungen werden nicht nachträglich gebucht.

### Live-Prüfung in Foundry 14 mit D&D5e 6.1.2

1. Einen vor dem Update verbrauchten Gefallen bei 10 prüfen. Bei Phylund das Feldlager separat verbrauchen und beim Abenteuerwechsel beide Kontingente kontrollieren.
2. Bei Adarbrent 201 GP ablehnen lassen und 180 GP buchen. Nach Abenteuerwechsel, Abstieg und Wiederaufstieg bleibt die Handelsreise verbraucht.
3. Bei Candlekeep das Forschungsdossier ohne Betragsfeld einlösen. Spielerbogen, Gruppenübersicht und Protokoll nach Neuladen und Backup-Import vergleichen.

Offline unter Node 22 und Python 3 mit Foundry-Mocks geprüft. Live-Test steht aus.

## v0.9.0 – Zentrale Belohnungsübersicht

Die SL öffnet **Belohnungen** in der Hauptnavigation.

- **Gruppe** zeigt für jede positive Renown-Beziehung Rang, aktuelle Leistungen und gesperrte Vorteile mit fehlenden Punkten. Standardmäßig erscheinen Spielercharaktere einschließlich offline geführter Figuren. „Alle Charaktere anzeigen“ gilt nur hier und ändert den Umfang des Abenteuer-Resets in der Gruppenübersicht nicht.
- **Katalog** zeigt alle 268 Leistungen der 67 individuellen Standardprofile sowie eigene Profile. Lokale Profile ersetzen die jeweiligen Standards. Die Vorschau funktioniert ohne Charakter und Ruf. Generische Rangpfade erscheinen in der Gruppe, sobald Ruf vorhanden ist.
- **Suche** mit Enter oder „Suchen“ auslösen. Mehrere Wörter müssen gemeinsam vorkommen. Name, Fraktion, Alias, Rang, Vorteil und Beschreibung werden berücksichtigt. Filter für Charakter, Fraktion, Vorteilsart, Nutzung und Status lassen sich kombinieren. Die drei Statuszahlen zählen vor dem Statusfilter. Pro Seite erscheinen höchstens 20 Treffer.
- **Verfügbar** schließt dauerhafte Privilegien ein. „Einlösen“ und „+1 Nutzung“ verwenden bei begrenzten, freigeschalteten Leistungen die bestehenden SL-Dialoge samt Betragsprüfung und Protokoll. „Verwalten“ führt direkt zum passenden Charakter und zur Fraktion. Bei Rangverlust hat „Gesperrt“ Vorrang. Ein erneuter Aufstieg setzt den Verbrauch nicht zurück.
- **Charakterbogen** zeigt die Titel der nächsten Belohnungsstufe und den fehlenden Ruf. Aufgeklappte Vorteile bleiben bei einer Aktualisierung des Modulpaneels offen. Die bisherige Sichtbarkeit und der Schreibschutz bleiben erhalten. Keine Migration oder neuen Welt-Einstellungen.

### Live-Prüfung in Foundry 14 mit D&D5e 6.1.2

1. Zwei Charaktere mit 1 und 10 Renown bei Harpers vergleichen. Nach „Recherche“ suchen und Status wechseln. Bei 1 Renown fehlen 9 Punkte zur Recherche und 2 zum ersten Vorteil.
2. Bei 10 Renown die Recherche einlösen. Gruppenübersicht und Besitzerbogen kontrollieren. Unter „Verbraucht“ mit Begründung zurücknehmen. Eine abgebrochene Buchung darf nichts ändern.
3. Im Katalog ohne Filter blättern und eigenes Profil kontrollieren. Die Vorschau enthält keine Buchungsschaltflächen. Im schmalen Fenster die Tastaturnavigation prüfen.
4. Spieleranzeige deaktivieren und mit einem zweiten Nutzer prüfen. Gesperrte Titel gehören zur Vorschau, Buchungsnotizen bleiben aus dem Bogen ausgeblendet.

Offline-Prüfung mit Node 22, Python 3, Foundry-Mocks und gerendertem Handlebars-Template. Live-Test steht aus.

## v0.9.1 – Zugewiesene Spielerfiguren

Gruppenübersicht, Belohnungsgruppe, Gruppenvergabe und Auftragsteilnehmer verwenden standardmäßig die in den Foundry-Benutzerprofilen gewählten Charaktere. Die Zuweisung eines Spielers zählt auch offline. Dieselbe Figur erscheint nur einmal. SL-Zuweisungen und bloße Besitzrechte reichen nicht. Ohne Zuweisung gibt es keine automatische Ersatzauswahl.

„Alle Charaktere anzeigen“ nimmt auch Testfiguren in die jeweilige Liste auf. Der gemeinsame Abenteuer-Reset gilt für die in der Gruppenübersicht angezeigten Charaktere. Bei einer geänderten Auswahl während der Bestätigung bricht er ab. In der Einzelverwaltung bleiben alle Figuren erreichbar. Renown, Zähler, Berechtigungen und Backups bleiben erhalten.

Live-Prüfung mit zwei eigenen Sheets: Eine Figur im Benutzerprofil zuweisen, Gruppenliste und Auftragsauswahl prüfen, dann Zuweisung wechseln. Den Verbrauch des nicht zugewiesenen Sheets vor und nach einem Abenteuer-Reset vergleichen.

## v0.9.2 – Fraktionsspezifische Leistungen

Für den mitgelieferten Stand 1492 DR sind alle 84 ausdrücklich aktiven und 371 als Aktiv* angenommenen Organisationen mit je vier konkreten Leistungen ausgestattet. Aktiv* bleibt eine Annahme. Das Update ändert keine historische Einstufung. Die Zuordnung ist an die Fraktions-ID gebunden. Änderungen des Weltjahrs oder einzelner Statuswerte erzeugen keine neuen Belohnungen. Eigene Profile haben weiterhin Vorrang.

- 64 bestehende aktive Einzelprofile wurden überarbeitet. Bei den Zhentarim führen die Stufen von einem Kontakt unter Decknamen über die Aufklärung von Abhängigkeiten und den Schutz einer Quelle bis zur eigenen Bürgschaft im Schwarzen Netzwerk. Der thematische Bezug der fünf klassischen Fraktionen orientiert sich an den [D&D Basic Rules](https://www.dndbeyond.com/sources/dnd/basic-rules-2014/appendix-c-the-five-factions).
- 391 Organisationen erhalten über src/regional-rewards.mjs konkrete Leistungen bei unveränderten Rangtiteln und Vergaberegeln. Davon sind 304 bisher generisch behandelte Adelshäuser. Ihre Einrichtungen, Fachleute und Vorhaben sind eigens gewählte Kampagnenideen. Gemeinsame Formulierungen für Gastrecht, Beratung und Kosten halten die Regeln vergleichbar. Die Vorschläge belegen weder ein tatsächliches Hausgeschäft noch einen kanonischen Anspruch.
- House Baenre, Church of Gond und Church of Oghma behalten als ungeprüfte Profile ihre zwölf bisherigen Leistungen. Die Katalogvorschau enthält ohne lokale Anpassungen damit 1.832 Einträge. Sonstige inaktive, zukünftige und ungeprüfte Einträge bleiben unverändert.

### Wirkung auf laufende Kampagnen

Bisherige Vorteil-IDs, Schwellen, Verbrauchsgrenzen bereits gezählter Leistungen und Verläufe bleiben erhalten. Ein bereits verbrauchter Vorteil bleibt auch bei einer inhaltlichen Neufassung verbraucht. Alte Protokolle enthalten weiter die damaligen Bezeichnungen. 82 bisher ungezählte Leistungen bei 10 und 87 bei 25 werden erstmals einmal pro Abenteuer gezählt. Frühere Nutzungen werden nicht nachgetragen. Keine Datenmigration. Fristen, Bürgschaften und offene Vorhaben verwaltet die SL manuell. Keine automatischen Änderungen an Inventar, Geld, Zaubern oder anderen Fraktionen.

### Manuelle Prüfung in einer Testwelt

1. Einen verbrauchten Zhentarim-Gefallen bei 10 übernehmen. Der neue Gefallen bleibt bis zum Abenteuerwechsel verbraucht. Bei 50 gilt die Bürgschaft ohne Zähler.
2. Harfner, Bregan D’aerthe und Xanathar-Gilde im Katalog vergleichen. Ein eigenes Profil darf nicht überschrieben werden.
3. Bei Force Grey die neuen Abenteuerzähler und bei Agundar die Hausprivilegien prüfen. Bei Gond bleibt der bisherige Pfad sichtbar. Testweise sichern und wiederherstellen.

## v0.9.3 – Fokus in der Fraktionssuche

Beim Tippen aktualisiert die Fraktionsverwaltung nur die Trefferliste, die Anzahl und die Seitennavigation. Das Suchfeld und die übrigen Eingaben bleiben bestehen. Die Suche beginnt auf Seite eins und berücksichtigt die gesetzten Filter.

Live-Prüfung in Foundry: Auf der zweiten Katalogseite „Zhentarim“ mit Pausen eintippen, in der Wortmitte korrigieren, den Treffer öffnen und danach die Suche leeren. Mit Tab muss der Wechsel zum nächsten Filter möglich bleiben.
