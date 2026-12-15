# Faerûn Renown v0.2.1 – Faction Database

Erster Katalog-Ausbau (Version 0.2.1, weil der Tag v0.2.0 bereits in der Release-Historie verwendet wurde).

- 182 kuratierte Einträge: 23 unveränderte IDs aus dem Starterkatalog und 159 neue Einträge.
- 63 als aktiv für die Kampagne gesetzt; 118 ungeprüft; 1 historisch. Keine vollständige historische Prüfung.
- Neue Filter nach Region, Typ, Herkunft und zeitlichem Status, kombinierbar mit der Suche. 100 Treffer pro Seite, alle Seiten erreichbar.
- Originale englische Bezeichnungen der bisherigen übersetzten Fraktionen sind als Suchalias hinterlegt.
- Bestehende World-Settings, Rangschwellen, GM-Dashboard und Character Sheet Integration bleiben unverändert. Neu vergebene Renown-Werte verwenden die bestehenden Schlüssel.
- Alle Rangprivilegien sind nach wie vor Homebrew-Vorschläge, nicht offizielle Fraktionsregeln. Die Typzuordnung dient der Kampagnenverwaltung und ist teilweise vorläufig.

## Update

ZIP im Wurzelverzeichnis des bestehenden Git-Repositories entpacken; die enthaltenen Dateien ersetzen die entsprechenden Dateien aus v0.1.3. Das Archiv enthält **keine** leere `data/wiki-organizations.json`, damit bereits lokal importierte Daten nicht überschrieben werden.

## Optionaler Import weiterer Wiki-Titel

`python3 tools/import_forgotten_realms_wiki.py --out data/wiki-organizations.json`

Dieser lokale Import ist optional. Er ruft öffentlich zugängliche Kategorien über die MediaWiki-API ab. Neue Einträge sind ungeprüft, Typ allgemein, Region unbekannt; es wird kein Artikeltext übernommen. Der Import überspringt bereits bekannte Titel (einschließlich Suchaliasen) und behält vorherige Datensätze/IDs. Abweichende Schreibweisen und semantische Dubletten können trotzdem verbleiben. Bei einem Fehler wird die bisherige Datei nicht überschrieben. API-Verfügbarkeit nicht live getestet. Ein großer Wiki-Import ist kein vollständig kuratierter Katalog für 1492 DR.

## Tests

`node tests/test_core.mjs`, `node tests/test_sheet.mjs`, `node tests/test_catalog.mjs`, `node tests/test_foundry_mock.mjs`.

Quellen sind pro Eintrag in der Datenbank verlinkt. Neue Einträge enthalten Organisationsnamen, Quelllinks und eigene kurze Statusvermerke, keine Wiki-Artikeltexte oder Bilder. Die 1492-Einstufung der Waterdeep-Gilden basiert auf der Gildenliste in Dragon Heist. Die Einstufung der Durthan beruht auf dem Wiki-Eintrag, laut dem die Organisation 1479 DR nicht mehr bestand. Andere neue Organisationen sind ausdrücklich ungeprüft.

### v0.6.0
22 Einordnungen mit URL und eigener Kurzbegründung, getrennt als Overlay. Keine Änderung der beiden Katalogdateien. Weitere Einträge bleiben ungeprüft, wenn kein Beleg vorliegt. Lokaler CSV-Prüfer mit optionalen API-Hinweisen und expliziter Freigabe. Vollständiger lokaler Wiki-Katalog nicht verfügbar; keine Behauptung einer abgeschlossenen historischen Prüfung.


## v0.6.2 – Historical cleanup, batch 1

- Basis: übermittelter CSV-Prüfbericht mit 2.532 eindeutigen IDs und 197 Einträgen mit Datumshinweisen. 33 zusätzliche quellenbezogene Einordnungen (12 aktiv, 21 historisch) und regionale/typbezogene Zuordnungen. Quellen sind öffentlich indexierte Wiki-Auszüge plus die lokal extrahierten Infobox-Datumsangaben; keine vollständige Primärquellenprüfung. Historische Dynastien beziehen sich auf die politische Organisation, nicht auf alle Nachfahren. Bei Abenteuern bedeutet aktiv: für einen Zeitpunkt in 1492 belegt, nicht zwingend am Jahresende.
- Keine Änderung von `seed-factions.json`, `wiki-organizations.json`, `history-reviewed.json` oder Welteinstellungen. Die alten 22 ausgelieferten Belege bleiben erhalten. Lokale geprüfte Einträge und Welt-Overrides haben weiterhin Vorrang.
- Keine automatische Freigabe der restlichen Hinweise, keine Löschung oder Zusammenführung von IDs. Insbesondere Wiedergründungen, Weiterleitungen und Auflösungen im selben Kampagnenjahr müssen einzeln geprüft werden.

### v0.6.3
Separate, nachvollziehbare Metadaten-Inferenz und Adels-Fortbestandsannahme für 1492 DR. Keine neue kanonische Einordnung ohne Quellenprüfung. Region und Typ nur bei eindeutigen Kandidaten, keine Überschreibung kuratierter Daten. Lokaler erweiterter Online-Scanner mit Cache, CSV-Vorschau und expliziter Veröffentlichung als `data/history-inferred.json`.

### v0.6.4 – Katalogmetadaten und Scanner-Korrektur
1.144 Overlay-Einträge aus dem übermittelten CSV-Bericht, davon 1.069 Typ- und 258 Regionszuordnungen sowie 7 als Kampagnenannahme gekennzeichnete Adels-Fortbestände. 55 bisherige explizite Quellenbelege bleiben unverändert. Mehrdeutige Regionen sperren die Adelsannahme nicht mehr. Leere Endfelder und Feldnamen werden nicht als Untergangshinweise gewertet. Neue Cache-Version und gezielter Adelsscan (Vorschau). Die restlichen 398 neu erkannten Adelshäuser sind weiter ungeprüft; Datumshinweise sind kein automatischer kanonischer Beleg. Kein Austausch des Seed-/Wiki-Katalogs und keine Änderung gespeicherter Renown-Daten.

## v0.6.5
315 Fortbestandsannahmen aus dem gezielten Adelsscan (davon 308 neu). 90 gescannte Familien mit Konflikten bleiben ungeprüft. 1.156 Metadaten-Overlay-Einträge insgesamt; sämtliche bisherigen Felder erhalten. Quell-CSV und lokale Prüfliste sind nicht Teil des Modulpakets. Keine neuen historischen Quellenbelege, keine Änderung von IDs, Basiskatalogen oder Weltdaten.

## v0.6.6 – Geographic Hierarchy

Initial geography graph (281 nodes), 2,284 faction-specific category hint records from the supplied CSV reports. Derived region labels and ancestor filters, no rewrite of raw region fields or historical overlays. Multiple parents permitted; conflicting candidates remain visible without silently assigning a new location. Local edits and custom factions are not refined automatically. See README for examples, references and limitations.

## 0.6.7 – Institutioneller Fortbestand

- Separate, nicht als Kanonbeleg deklarierte Annahmen für Church of Auril, Church of Bane und Tarmalune Trade House.
- 575 Kandidaten für die gezielte erneute Prüfung im Offline-Lauf ermittelt; keine automatische Freigabe aus bloßer Typzuordnung.
- Aktiv* und historische Statistik umfassen Adels- und institutionelle Annahmen; keine Änderung der bisherigen IDs oder Welt-Daten.
- Alle 15 JS-Testskripte und 9 Python-Unit-Tests bestanden. Live-Test und Wiki-Abfrage noch offen.

## 0.6.8 – Institutionelle Katalogbereinigung

- 53 zusätzliche Institutionen in `data/history-institutions.json`, insgesamt 56.
- 522 Kandidaten bleiben zur Einzelprüfung offen; keine automatischen historischen Ausschlüsse.
- Vollständige 0.6.7-Funktionalität im kumulativen Patch enthalten. Die importierte Datei `data/wiki-organizations.json` bleibt unangetastet.
