# Roadmap — Faction Rewards

## Ziel und Abgrenzung
Renown soll mehr als Kontaktvermittlung oder eine Zahl sein: Die Spieler sollen pro Fraktion konkrete, unterschiedliche Gründe haben, den nächsten Rang zu erreichen. Ausgangspunkt v0.7.1 (vom Nutzer live bestätigt): 67 individuelle Profile, 12 generische Rangpfade, 2.532 Katalogeinträge, Party Dashboard, Character Sheet, Editor, Verbrauchszähler, Einzel-/Gruppen-/Questvergabe, Backup/Restore, Rangaufstieg im Chat. Reale Daten und aktueller Code im GitHub-Checkout sind maßgeblich; ältere README-Abschnitte können überholt sein. Rivalitäten und Fraktionsbeziehungen sind verschoben, nicht Teil dieser Roadmap.

## Belohnungsdesign
Unterscheide Zugang/Privileg (dauerhaft solange Rang), Gefallen (bestehende Verbrauchsregeln), Einmalbelohnung (pro Charakter, nicht bei erneutem Aufstieg), und konkrete Dienstleistungen/Leihen/Rabatte. Prüfe, welche dieser Typen das bestehende Schema bereits abdeckt. Bevorzuge bestehendes Modell mit optionalen Feldern gegenüber parallelen Belohnungssystemen. Bei Bedarf strukturiere Gegenstand/Dienstleistung, Umfang/Menge, Kosten, Begrenzung/Reset, Voraussetzungen und GM-Freigabe. Einmalig, pro Abenteuer, manuell zurücksetzbar oder dauerhaft sind verschiedene Semantiken. Explizite Kosten, maximale Beträge und Verfügbarkeit; kein unspezifizierter Dauerrabatt, keine kumulierenden Rabatte, keine beliebig wiederholbaren Gratisgegenstände. Nicht jede Belohnung muss einen Geldwert haben, aber konkrete Vorteile statt nur "kann Hilfe anfragen". Niedrige Ränge auch für Level-3-Charaktere attraktiv; hohe Ränge keine unkontrollierten Gratis-Ressourcen. Keine offizielle Rangmitgliedschaft durch Renown allein. Alle neuen Mechaniken und Zahlen sind Homebrew-Vorschläge.

### Beispiel-Matrix (Vorschläge, nicht bereits implementiert)
| Fraktion | 3 Renown | 10 Renown | 25 Renown | 50 Renown |
|---|---|---|---|---|
| Waterdeep Adventurers' Guild | Gildenbrief: Zugang zu Auftragsbrett und Hilfskräften | Nichtmagische Leih-Ausrüstung bis 10 GP pro Abenteuer, Rückgabe | einmal pro Abenteuer Unterstützung bei Bergung bis 50 GP | einmalige Gildenförderung für ein genehmigtes Vorhaben bis 250 GP |
| City Watch | Zugang zu öffentlichen Fahndungsinformationen | einmal pro Abenteuer Einsicht in einen freigegebenen Fallbericht | einmal pro Abenteuer Begleitung durch 2 verfügbare Wachen für einen kurzen genehmigten Stadteinsatz | offizielles Empfehlungsschreiben für städtische Stellen, keine Immunität |
| Church of Tymora | ein kostenloser Segen als Rollenspielprivileg (keine Regelwirkung) | einmal pro Abenteuer ein verfügbarer Cure Wounds-Dienst (Grad 1, GM genehmigt) | ein kostenloser Lesser Restoration-Dienst pro Abenteuer, sofern verfügbar | einmaliger Beitrag bis 300 GP zu einer genehmigten Wiederbelebung, nicht automatische Zauberwirkung |
| Watchful Order | ein Identify-Dienst pro Abenteuer bei verfügbarem Magier (ggf. Komponenten nach SL) | Zugriff auf kaufbare Schriftrolle Grad 1, einmal pro Abenteuer | ein beaufsichtigter Labortag pro Abenteuer | einmalige Forschungsförderung bis 250 GP für ein genehmigtes Projekt |
| Jewelers' Guild | eine Begutachtung nichtmagischer Edelsteine pro Abenteuer | ein Werkstatttag pro Abenteuer | einmal pro Abenteuer 10 % auf geeignete nichtmagische Rohstoffe, max. 10 GP Ersparnis | einmalig ein Fachrezeptbuch bis 100 GP Wert, falls vorhanden und vom GM freigegeben; kein automatischer Fabricate-Unlock |
| House Amcathra | bevorzugte Stallreservierung, normale Kosten | einmal pro Abenteuer Leih-Reitpferd für bis zu 3 Tage, Rückgabe | einmal pro Abenteuer Zuschuss bis 50 GP für genehmigte Reisevorbereitung | einmalige Patronage bis 250 GP für Expedition |

Die Matrix ist ein Startpunkt für Balancing, nicht verpflichtende Preise oder kanonische Rechte. Bestehende Vorteils-IDs und Verbrauchsregeln haben Vorrang bei der Anpassung. Überarbeite Vorschläge, wenn sie nicht kompatibel sind. Kein Anspruch auf sämtliche in der Tabelle genannten Leistungen bei fehlender Verfügbarkeit. Bei Zauberdiensten keine automatische Zauberanwendung; Komponenten und Kosten ausdrücklich definieren, keine implizite kostenlose Wiederbelebung.

## Meilensteine

### v0.8.0 — Concrete Faction Rewards (erste Aufgabe)
1. Bestandsaufnahme: Profile, Rang-/Perk-IDs, usage-Schema, Editor-Validierung, Backup-Schema, Anzeige, Tests. Baseline prüfen. Liste vorhandene konkrete Leistungen vs. rein narrative Vorteile; identifiziere sichere Erweiterungsmöglichkeiten.
2. Implementiere eine erste Serie von ca. 12–20 priorisierten Waterdeep- und großen Fraktionen (Gilde, City Watch/Guard, Harpers, Lords' Alliance, Zhentarim, Emerald Enclave, Order of the Gauntlet, ausgewählte Kirchen, Watchful Order, Handwerker, Adelshäuser). Verwende tatsächlich vorhandene IDs, nicht erfundene Aliase. Konkrete Kosten/Anzahl/Dauer/Reset/Verfügbarkeit, weiterhin als ursprünglicher Homebrew-Text. Pro Rang thematisch passende Belohnungen, nicht alle dieselbe Rabattlogik. Bereits limitierte Vorteile und ihre Verbrauchssemantik nicht still ändern.
3. Stelle die konkreten Vorteile in der vorhandenen Fraktionsansicht und Gruppenübersicht verständlich dar, auf Character Sheets mindestens aktueller Rang und freigeschaltete Belohnung(en) ohne geheime Daten anderer Charaktere. Verwende bestehende Mechanik, wenn möglich. Bestehende GM-Overrides bleiben maßgeblich.
4. Kein automatischer Item-/Gold-/Spell-Grant, keine neue Mechanik für Beziehungen, kein neues Pflichtmodul. Wenn ein strukturierter Schemawechsel nötig ist, nur additive rückwärtskompatible Felder mit Tests für Altprofile/Altbackups. Einmalige Belohnungen nur mit verlässlichem persistentem Redemption-Status; andernfalls als explizit manuell zu protokollierende Leistung beschreiben und nicht automatisches Tracking vortäuschen.
5. Teste alle bisherigen Funktionen, Profile, klassische Rangstufen, stabilen IDs, Anzeigen, Editor und Backup. Prüfe vollständigen echten Katalog aus Checkout. Dokumentiere konkrete neue Belohnungen, Teststand und manuelle Prüfungen. Stoppe vor Veröffentlichung, Nutzer prüft in Foundry.

### v0.8.1 — Reward Redemption & Tracking
GM-Workflow zum Einlösen, Anzeigen der Verfügbarkeit, Nutzungshistorie, Einmalbelohnung pro Actor/Faction/Reward-ID, Schutz gegen doppelte Einlösung und erneut erreichten Rang. Bestehende Zähler verwenden/erweitern, Rangverlust nicht als Rücksetzung; explizite Rücknahme nur durch GM mit Audit. Backup/Restore inkl. Zuordnung auf andere Actor-IDs, alte Sicherungen sicher behandeln. Keine Inventar-/Währungsänderung im ersten Schritt. Teste Fehlerszenarien, Rangabstieg/-aufstieg, GM-Berechtigung, Abbruch, Datenpersistenz, Mehrfachklick, mehrere Teilnehmer. Multi-GM-Race-Einschränkungen offen dokumentieren.

### v0.8.2 — Profile Expansion
Mehr individuelle Belohnungen, zuerst Waterdeep und aktive/angenommen aktive Organisationen mit hoher Kampagnenrelevanz, dann Regionen außerhalb Waterdeep. Typbezogene Fallbacks sinnvoll, nicht 2.532 vermeintlich individuell geprüfte Profile versprechen. Rangtitel und bestehende Privilegien/IDs erhalten. Kleine Batches und Review, keine unbelegten Canon-Behauptungen.

### v0.9.0 — Usability & QA
Filtern nach freigeschaltet/verfügbar/verbraucht, bessere Charakter-/Gruppenansicht, klare Einlösebestätigung, Barrierefreiheit, Performance im großen Katalog, aktuelle Doku. Ende-zu-Ende-Check in Foundry-V14-Testwelt. Falls reale Instanz nicht verfügbar, manuelle Checkliste und ehrliche Testgrenzen.

### v1.0.0 — Stable Release
Regressions- und Wiederherstellungstests, Kompatibilität, Versions-/Manifest-Abgleich, Release Notes, manuelle Nutzerfreigabe. Keine Veröffentlichung aus Agentenlauf ohne Zustimmung.
