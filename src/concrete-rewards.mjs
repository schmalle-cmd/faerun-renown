// Homebrew. Keep usage explicit so editorial changes cannot reset the policy.
const reward = (mode, type, cadence) => (title, text) =>
  [title, `${text} ${cadence} · Nur mit SL-Freigabe und bei Verfügbarkeit.`, type, mode];

const permanent = reward('permanent', 'Privileg', 'Ab diesem Rang');
const adventure = reward('adventure', 'Gefallen', 'Einmal pro Abenteuer');
const manual = reward('manual', 'Reisegefallen', 'Einmal pro Reise');
const once = reward('once', 'Einmalbelohnung', 'Einmal pro Charakter');

export const CONCRETE_PERKS = {
  'church-mystra': [
    permanent('Lesepult des Gewebes', 'Kostenlose Einsicht in das Verzeichnis arkaner Symbole während der Bibliothekszeiten.'),
    adventure('Magische Untersuchung', 'Ein Identify für einen Gegenstand ohne Dienstgebühr. Alle erforderlichen Komponenten stellt der Charakter.'),
    adventure('Schriftrollenpult', 'Eine verfügbare Zauberschriftrolle des 2. Grades zum regulären Preis reservieren. Abholung binnen sieben Tagen.'),
    once('Studienstipendium', 'Bis 150 GP für belegte Abschreibkosten arkaner Texte. Keine automatische Übernahme von Zaubern.'),
  ],
  'church-lathander': [
    permanent('Morgensegen', 'Kostenlose Teilnahme am Sonnenaufgangsritual im inneren Hof. Keine Regelwirkung.'),
    adventure('Licht der Heilung', 'Ein Cure Wounds auf Grad 2 für eine Person ohne Dienstgebühr. Komponenten stellt der Charakter.'),
    adventure('Haus der Hoffnung', 'Zwei Personen erhalten für zwei Nächte kostenlos Unterkunft und Frühstück zur Genesung. Keine zusätzliche Heilwirkung.'),
    once('Neue Morgenröte', 'Bis 250 GP für Komponenten eines genehmigten Raise Dead. Restbetrag und Dienstgebühr trägt die Gruppe. Keine Erfolgsgarantie.'),
  ],
  'church-eilistraee': [
    permanent('Lied der Zuflucht', 'Kostenloser Zugang zu den abendlichen Treffen mit ortskundigen Reisenden. Keine Mitgliedschaft.'),
    adventure('Freier Pfad', 'Eine ortskundige Person begleitet bis zu fünf Reisende vier Stunden kostenlos zu einem vereinbarten Zufluchtsort.'),
    adventure('Sicherer Kreis', 'Eine Nacht Unterkunft und eine Mahlzeit für bis zu sechs Schutzsuchende kostenlos. Kein garantierter Schutz vor Verfolgung.'),
    once('Ruf der Freiheit', 'Bis 150 GP für belegte Überfahrtskosten einer genehmigten Evakuierung.'),
  ],
  'faction-church-of-tyr': [
    permanent('Rechtslesesaal', 'Örtliche Verordnungen und Musterverträge kostenlos vor Ort einsehen.'),
    adventure('Fürsprache', 'Eine kostenlose einstündige Beratung zur Vorbereitung einer Anhörung. Keine Immunität.'),
    adventure('Schutz der Zeugen', 'Ein neutraler Raum mit einem Schreiber für zwei Stunden inklusive einer kostenlosen Protokollabschrift.'),
    once('Gewicht der Waage', 'Ein Rechtsbeistand begleitet eine genehmigte Anhörung für höchstens einen Tag ohne Honorar. Gerichtsgebühren trägt der Charakter.'),
  ],
  'faction-church-of-helm': [
    permanent('Wachkontakt', 'Kostenloser Zugang zur Liste geprüfter Wachleute. Reguläre Löhne gelten.'),
    adventure('Schildwacht', 'Eine Stunde kostenlose Beratung vor Ort mit schriftlicher Checkliste für eine Unterkunft.'),
    adventure('Sicherer Posten', 'Ein versiegeltes Gepäckstück bis 50 Pfund für drei Tage kostenlos unter Aufsicht hinterlegen.'),
    once('Gemeinsame Wacht', 'Zwei Wachleute übernehmen für eine Nacht bis zu acht Stunden kostenlos die Aufsicht über ein genehmigtes Quartier.'),
  ],
  'faction-church-of-ilmater': [
    permanent('Sprechstunde', 'Vorrang bei der Terminvergabe für ambulante Versorgung zum regulären Preis. Notfälle gehen vor.'),
    adventure('Barmherzige Hand', 'Eine kostenlose Wundversorgung für bis zu drei Personen einschließlich Verbandsmaterial. Keine zusätzlichen Trefferpunkte.'),
    adventure('Krankenbett', 'Ein Lesser Restoration für eine Person ohne Dienstgebühr. Komponenten stellt der Charakter.'),
    once('Gemeinsame Hilfe', 'Bis 200 GP für belegte Pflegekosten einer genehmigten Hilfsaktion zugunsten Verletzter.'),
  ],
  'faction-church-of-tempus': [
    permanent('Veteranenrunde', 'Kostenlose Teilnahme an den wöchentlichen Erfahrungsberichten der Veteranen.'),
    adventure('Vor dem Einsatz', 'Zwei Stunden angeleitetes Gruppentraining für bis zu sechs Personen kostenlos. Eigene Ausrüstung, keine neuen Fertigkeiten.'),
    adventure('Kriegsrat', 'Ein Veteran wertet eine Stunde lang kostenlos den Bericht einer gescheiterten Expedition aus und erstellt eine Liste offener Fragen.'),
    once('Ruf der Banner', 'Bis 200 GP für belegte Transportkosten einer genehmigten Bergung von Verwundeten.'),
  ],
  'faction-church-of-waukeen': [
    permanent('Marktkenntnis', 'Kostenlose Einsicht in die aktuellen Preislisten für örtliche Handelswaren.'),
    adventure('Handelsfürsprache', 'Eine persönliche Vorstellung bei einem passenden Großhändler ohne Vermittlungsgebühr. Reguläre Warenpreise.'),
    adventure('Sammelbestellung', '5 % Rabatt auf einen Einkauf nichtmagischer Handelswaren, höchstens 15 GP Ersparnis. Nicht mit anderen Rabatten kombinierbar.'),
    once('Goldene Patronage', 'Bis 250 GP für belegte Standgebühren und Frachtkosten eines genehmigten Handelsprojekts.'),
  ],
  'faction-church-of-gond': [
    permanent('Erfinderkabinett', 'Kostenloser Zugang zur Modellsammlung und zum Katalog kaufbarer Fachbücher. Kein Rezeptzugang durch Einsicht.'),
    adventure('Werkbank', 'Vier Stunden beaufsichtigte Werkstattzeit ohne Platzgebühr. Eigene Werkzeuge, Materialien und Buchrezepte erforderlich.'),
    adventure('Konstruktionsarchiv', 'Ein Fachkundiger prüft einen eigenen Bauplan zwei Stunden kostenlos auf fehlende Teile. Keine Verkürzung der Herstellungszeit.'),
    once('Großes Werk', 'Ein verfügbares technisches Rezeptbuch bis 150 GP kostenlos. Fabricate/KCTG erfordert weiterhin Buchstudium, Ausbildung, Werkzeug und Material.'),
  ],
  'faction-church-of-oghma': [
    permanent('Schreiberkontakt', 'Kostenloser Zugang zum Schlagwortregister und zu den öffentlichen Lesepulten.'),
    adventure('Gelehrtenrat', 'Kostenlose Übersetzung von bis zu 500 Wörtern aus einer dem Schreiber bekannten Sprache. Keine Entschlüsselung.'),
    adventure('Spezialarchiv', 'Ein Tag beaufsichtigte Einsicht in eine freigegebene Handschrift einschließlich fünf kostenloser Seiten Abschrift. Keine magischen Kopien.'),
    once('Große Sammlung', 'Eine gebundene Abschrift eines freigegebenen nichtmagischen Sachbuchs bis 100 GP kostenlos. Keine Zauber oder Rezeptfreischaltung.'),
  ],
  'adventurer-guild-waterdeep': [
    permanent('Gildenbrief', 'Kostenloser Zugang zum Auftragsbrett und zur Liste verfügbarer Träger. Regulärer Lohn.'),
    adventure('Ausrüstungskiste', 'Ein nichtmagisches Ausrüstungsstück bis 10 GP kostenlos leihen. Nach dem Einsatz zurückgeben, Verlust ersetzen.'),
    adventure('Bergungstrupp', 'Die Gilde übernimmt bis 50 GP der belegten Kosten einer Bergung im Stadtgebiet.'),
    once('Expeditionsfonds', 'Bis 250 GP direkt an Lieferanten eines genehmigten Gildenprojekts.'),
  ],
  'faction-city-watch-waterdeep': [
    permanent('Fahndungsbrett', 'Öffentliche Steckbriefe im Wachhaus kostenlos einsehen.'),
    adventure('Fallakte', '30 Minuten kostenlose Einsicht in einen freigegebenen Fallbericht ohne Zeugendaten.'),
    adventure('Wachbegleitung', 'Zwei Wachen begleiten einen genehmigten Transport innerhalb der Stadt bis zu einer Stunde gebührenfrei.'),
    permanent('Fürsprache', 'Kostenlose Teilnahme an der wöchentlichen Bürgersprechstunde ohne Warteliste. Keine Immunität.'),
  ],
  'faction-city-guard-waterdeep': [
    permanent('Torplan', 'Öffentliche Sperrzeiten und Umleitungen am Tor kostenlos einsehen.'),
    adventure('Patrouillenschutz', 'Eine Gruppe von bis zu sechs Reisenden darf sich für zwei Stunden kostenlos einer regulären Patrouille anschließen.'),
    adventure('Wagenplatz', 'Ein Wagen darf für eine Nacht kostenlos im bewachten Vorhof stehen. Keine Gefahrgüter.'),
    permanent('Signalstation', 'Zugang zum Meldeschalter für dringende Grenzberichte rund um die Uhr. Übermittlung zum Normaltarif.'),
  ],
  'harpers': [
    permanent('Toter Briefkasten', 'Bei {name} kostenlos ein Fach für eine versiegelte Nachricht nutzen.'),
    adventure('Verdeckte Recherche', 'Ein Informant prüft binnen zwei Tagen kostenlos ein Gerücht und meldet auch ergebnislose Nachforschungen.'),
    adventure('Sicheres Haus', 'Eine Nacht für bis zu vier Personen im Versteck, kostenlos und ohne Verpflegung.'),
    permanent('Kuriernetz', 'Vorrang für versiegelte Briefe auf bestehenden Kurierwegen zum regulären Porto.'),
  ],
  'lords-alliance': [
    permanent('Amtsweg', 'Kostenlose Einsicht ins Verzeichnis der Gesandten und ihrer Sprechzeiten.'),
    adventure('Empfehlungsschreiben', 'Ein kostenloser Vorstellungsbrief an ein städtisches Amt. Keine Sonderrechte.'),
    adventure('Diplomatenpost', 'Eine Dokumentenmappe bis 1 Pfund reist kostenlos mit dem nächsten Delegationszug.'),
    permanent('Beobachterplatz', 'Ein kostenloser Gastplatz bei öffentlichen Ratssitzungen ohne Stimmrecht.'),
  ],
  'zhentarim': [
    permanent('Handelsregister', 'Kostenlos die Liste verfügbarer Frachtplätze einsehen. Buchung zum Marktpreis.'),
    adventure('Diskrete Beschaffung', 'Ein Makler sucht drei Tage provisionsfrei nach einer legalen Ware bis 100 GP. Regulärer Kaufpreis.'),
    adventure('Zwischenlager', 'Eine verschlossene Kiste bis 100 Pfund für drei Tage kostenlos einlagern.'),
    permanent('Frachtkontingent', 'Vorrangige Buchung eines Wagenplatzes auf Handelszügen zum Normaltarif.'),
  ],
  'emerald-enclave': [
    permanent('Pfadkarte', 'Kostenlose Einsicht in örtliche Karten mit Wasserstellen und Schongebieten.'),
    manual('Wegkundiger', 'Ein Ortskundiger führt die Gruppe einen Reisetag kostenlos. Verpflegung stellt die Gruppe. SL setzt nach der Reise zurück.'),
    adventure('Naturrefugium', 'Für eine Nacht kostenloser Lagerplatz mit Trinkwasser für sechs Personen. Kein Schutz vor Begegnungen.'),
    permanent('Wanderstationen', 'Zugang zu den regionalen Saatgutarchiven zur kostenlosen Einsicht vor Ort. Keine Entnahme.'),
  ],
  'order-gauntlet': [
    permanent('Übungsplatz', 'Kostenloser Zugang zum Übungshof mit eigener Ausrüstung. Kein Fertigkeitsgewinn.'),
    adventure('Heilkundige Hilfe', 'Eine Behandlung mit Cure Wounds auf Grad 1 kostenlos. Etwaige Komponenten stellt der Charakter.'),
    adventure('Ordensbegleitung', 'Ein Ordensmitglied bewacht vier Stunden kostenlos ein Lager und schlägt bei Gefahr Alarm.'),
    once('Feldhospital', 'Bis 200 GP für belegte Behandlungskosten einer genehmigten Rettungsmission direkt an das Hospital.'),
  ],
  'watchful-order': [
    adventure('Arkanes Gutachten', 'Ein Identify auf einen Gegenstand für 10 GP. Komponenten stellt der Charakter.'),
    adventure('Schriftrollenservice', 'Eine verfügbare Zauberschriftrolle des 1. Grades zum regulären Preis kaufen.'),
    adventure('Laborzugang', 'Acht Stunden beaufsichtigte Laborzeit ohne Platzgebühr. Eigene Werkzeuge, Rezepte und Materialien erforderlich.'),
    once('Forschungsfonds', 'Bis 250 GP für Verbrauchsmaterial eines genehmigten Forschungsprojekts direkt an den Händler.'),
  ],
  'faction-church-of-tymora': [
    permanent('Glückssegen', 'Kostenlose Teilnahme am morgendlichen Glücksritual ohne Regelwirkung.'),
    adventure('Tempelhilfe', 'Ein kostenloser Cure Wounds auf Grad 1 für eine Person. Komponenten stellt der Charakter.'),
    adventure('Zweite Chance', 'Ein kostenloser Lesser Restoration für eine Person. Komponenten stellt der Charakter.'),
    once('Großes Wagnis', 'Bis 300 GP für Komponenten einer genehmigten Wiederbelebung. Restkosten und Zauberdienst trägt die Gruppe. Keine Erfolgsgarantie.'),
  ],
  'church-selune': [
    permanent('Mondkalender', 'Kostenlose Einsicht in Mondphasen und örtliche Gezeitentafeln.'),
    adventure('Sternenrat', 'Eine kostenlose Routenberatung von 30 Minuten mit Markierungen auf der eigenen Karte.'),
    adventure('Nachtfähre', 'Kostenlose Überfahrt für vier Personen auf einer bestehenden nächtlichen Hafenroute.'),
    permanent('Nachtwarte', 'Kostenloser Zugang zur Sternwarte während der Nachtöffnungszeiten. Instrumente nur unter Aufsicht.'),
  ],
  'faction-jewelers-guild': [
    adventure('Prüftisch', 'Eine mündliche Schätzung für einen nichtmagischen Edelstein kostenlos.'),
    adventure('Werkstatttermin', 'Einen Arbeitsplatz für acht Stunden zur regulären Gebühr reservieren. Eigene Werkzeuge, Materialien, Ausbildung und Buchrezepte erforderlich.'),
    adventure('Rohstoffeinkauf', '10 % Rabatt auf einen Einkauf nichtmagischer Schmuckrohstoffe, höchstens 10 GP Ersparnis. Nicht kombinierbar.'),
    once('Meisterband', 'Ein verfügbares Rezeptbuch zur Schmuckherstellung bis 100 GP kostenlos. Fabricate/KCTG erfordert weiterhin Buchstudium, Werkzeuge und Material.'),
  ],
  'wiki-a1b5d2ca947463': [
    permanent('Stallvorrecht', 'Bevorzugte Reservierung einer Box zum regulären Preis.'),
    adventure('Reisepferd', 'Ein Reitpferd für bis zu drei Tage kostenlos leihen, dann zurückgeben. Futter und Schäden trägt der Reiter.'),
    adventure('Reisebeihilfe', 'Bis 50 GP direkt an einen Stall für Futter und Unterbringung einer genehmigten Reise.'),
    once('Patronage', 'Bis 250 GP für belegte Transportkosten einer genehmigten Überlandexpedition.'),
  ],
};
