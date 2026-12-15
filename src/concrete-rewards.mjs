// Homebrew. Keep usage explicit so editorial changes cannot reset the policy.
const reward = (mode, type, cadence) => (title, text) =>
  [title, `${text} ${cadence} · Nur mit SL-Freigabe und bei Verfügbarkeit.`, type, mode];

const permanent = reward('permanent', 'Privileg', 'Ab diesem Rang');
const adventure = reward('adventure', 'Gefallen', 'Einmal pro Abenteuer');
const manual = reward('manual', 'Reisegefallen', 'Einmal pro Reise');
const once = reward('once', 'Einmalbelohnung', 'Einmal pro Charakter');
// Homebrew workshop reservations preserve the former open-ended guild privilege.
const priority = (title, place) => permanent(title,
  `Vorrang bei der Buchung für ${place} zum Normaltarif. Höchstens eine offene Reservierung pro Charakter.`);
const discount = (goods, cap) => adventure('Rohstoffrabatt',
  `10 % auf einen Einkauf nichtmagischer Rohstoffe aus dieser Auswahl: ${goods}. Höchstens ${cap} GP Ersparnis. Nicht mit anderen Rabatten kombinierbar.`);
const loan = (item, value) => adventure('Werkzeugleihe',
  `Für bis zu drei Tage ${item} im Wert von höchstens ${value} GP kostenlos leihen. Danach zurückgeben, Schäden und Verlust ersetzen. Keine Werkzeugübung.`);
const mentor = (subject, hours) => adventure('Meisterberatung',
  `Eine Meisterkraft prüft ${subject} für bis zu ${hours === 1 ? 'eine Stunde' : hours+' Stunden'} kostenlos. Keine Zeitverkürzung oder automatische Erfolgszusage.`);
const book = (topic, value) => once('Rezeptbuch · '+topic,
  `Ein verfügbares Fachbuch zum Thema „${topic}“ bis ${value} GP kostenlos. Fabricate/KCTG erfordert weiterhin Buchstudium, Ausbildung, Werkzeug, Material und Zeit.`);
const grant = (project, cap) => once('Meisterprojekt',
  `Bis ${cap} GP für belegte Materialkosten für ${project}. Die SL genehmigt das Vorhaben vor dem Einkauf. Nur Eigenkosten nach Rabatten zählen.`);


export const CONCRETE_PERKS = {
  'wiki-ddb5fcdf59d84e': [
    permanent('Handelskalender', 'Öffentliche Abfahrtstermine und Frachttarife im Kontor kostenlos einsehen.'),
    adventure('Kapitänsbrief', 'Ein kostenloses Empfehlungsschreiben an einen Kapitän für eine Handelsreise. Passage zum Normaltarif.'),
    adventure('Frachtprüfung', 'Ein Verwalter prüft eine Stunde kostenlos eine Ladeliste und markiert fehlende Lieferangaben.'),
    once('Handelsreise', 'Bis 200 GP für belegte Frachtkosten einer genehmigten Handelsreise.'),
  ],
  'wiki-eb320d86852090': [
    permanent('Erntetafel', 'Kostenlos die Liste lieferbarer Feldfrüchte und Abholtermine einsehen.'),
    adventure('Hofkontakt', 'Eine kostenlose Vorstellung bei einem landwirtschaftlichen Betrieb. Einkauf zum Hofpreis.'),
    adventure('Vorratskammer', 'Für sieben Tage bis zu fünf Säcke Lebensmittel trocken und kostenlos einlagern.'),
    once('Hilfslieferung', 'Bis 180 GP für belegte Lebensmittelkosten einer genehmigten Versorgungsaktion.'),
  ],
  'wiki-efc7d2b8ec23c5': [
    permanent('Tierregister', 'Kostenlos die Sprechzeiten und Fachgebiete der Tierpfleger einsehen.'),
    adventure('Pflegerkontakt', 'Eine kostenlose Vorstellung bei einem Tierpfleger samt 30 Minuten Beratung für ein Tier.'),
    adventure('Ruhebox', 'Ein verletztes Reittier erhält zwei Nächte kostenlos Stall und Futter. Behandlung kostet extra.'),
    once('Tierrettung', 'Eine Fachkraft begleitet eine genehmigte Tierrettung bis zu drei Tage ohne Honorar. Reise und Unterkunft zahlt die Gruppe.'),
  ],
  'wiki-2dcfcedd338fa3': [
    permanent('Kontorzugang', 'Öffentliche Wechselkurse und Musterverträge kostenlos im Kontor einsehen.'),
    adventure('Finanzgespräch', 'Eine kostenlose Vorstellung bei einem Geldgeber mit 30 Minuten Gesprächszeit. Keine Kreditzusage.'),
    adventure('Kostenprüfung', 'Ein Buchhalter prüft einen Projektetat bis zu zwei Stunden kostenlos auf fehlende Kostenposten.'),
    once('Projektpatronage', 'Bis 250 GP für belegte Baukosten eines genehmigten Gemeinschaftsprojekts. Bedingungen vorab mit der SL vereinbaren.'),
  ],
  'wiki-af220d3eba95d0': [
    permanent('Gästepforte', 'Vorrang bei der Buchung eines privaten Gesprächszimmers zum regulären Preis.'),
    adventure('Vertrauliche Vorstellung', 'Eine kostenlose persönliche Einführung bei einem Auftraggeber, sofern beide Seiten zustimmen.'),
    adventure('Privater Salon', 'Ein Besprechungsraum für vier Gäste steht zwei Stunden kostenlos bereit. Bewirtung kostet extra.'),
    once('Vermittlungsrunde', 'Ein Gastgeber moderiert zwei private Vertragsgespräche von je zwei Stunden ohne Honorar. Keine Einigung garantiert.'),
  ],
  'wiki-a7da751ee6352a': [
    permanent('Feldnotizen', 'Freigegebene Beobachtungsberichte über Wildtiere kostenlos vor Ort lesen.'),
    adventure('Naturkundiger Kontakt', 'Eine kostenlose Vorstellung bei einem Wildniskundigen samt Auskunft zu einer Tierart.'),
    adventure('Feldlager', 'Zwei Zelte für höchstens sechs Personen sieben Tage kostenlos leihen. Danach zurückgeben, Verlust ersetzen.'),
    once('Feldexpedition', 'Bis 200 GP für belegte Reise- und Lagerkosten einer genehmigten Naturkundereise.'),
  ],
  'wiki-d4b9503b3a8c70': [
    permanent('Gesellschaftskalender', 'Termine öffentlicher Empfänge und deren Kleiderordnung kostenlos einsehen.'),
    adventure('Geschäftsbrief', 'Ein kostenloser Vorstellungsbrief an einen Handelspartner des Hauses.'),
    adventure('Etiketteprobe', 'Eine Stunde kostenlose Vorbereitung für zwei Personen auf einen bestimmten Empfang.'),
    once('Öffentliche Fürsprache', 'Ein Vertreter stellt ein genehmigtes Anliegen bei einem Empfang bis zu zehn Minuten kostenlos vor. Keine Unterstützung der Gäste garantiert.'),
  ],
  'wiki-461d33b990106c': [
    permanent('Gasttafel', 'Bevorzugte Tischreservierung für bis zu sechs Gäste zum regulären Preis.'),
    adventure('Gastgeberbrief', 'Eine kostenlose Vorstellung bei einem Gastgeber für ein Handelsessen.'),
    adventure('Verkostung', 'Eine kostenlose Probe von drei verfügbaren Getränken für vier Gäste. Keine Flaschen zur Mitnahme.'),
    once('Festbankett', 'Bis 200 GP für belegte Bewirtungskosten eines genehmigten Handelsbanketts.'),
  ],
  'wiki-a340aa1a788ee6': [
    permanent('Magierverzeichnis', 'Die Liste verfügbarer Fachmagier samt Honoraren kostenlos im Haus einsehen.'),
    adventure('Arkaner Kontakt', 'Eine kostenlose Vorstellung bei einem Fachmagier mit 30 Minuten Beratung. Zauberdienste kosten extra.'),
    adventure('Kollegium', 'Zwei Gelehrte begutachten gemeinsam eine Stunde kostenlos einen Forschungsentwurf. Keine Zauberwirkung.'),
    once('Gastforschung', 'Bis 250 GP für belegte Honorare arkaner Fachleute eines genehmigten Projekts. Komponenten zahlt die Gruppe.'),
  ],
  'faction-hhune': [
    permanent('Salonsitz', 'Vorrang bei der Anmeldung zu offenen Gesprächsrunden des Hauses. Reguläre Eintrittskosten.'),
    adventure('Gesandtenbrief', 'Eine kostenlose Vorstellung bei einem verfügbaren Gesandten. Keine amtliche Stellung.'),
    adventure('Runder Tisch', 'Ein neutraler Raum für sechs Personen mit zwei Stunden kostenloser Gesprächsleitung.'),
    once('Diplomatische Mission', 'Bis 200 GP für belegte Reise- und Übernachtungskosten einer genehmigten Delegation.'),
  ],
  'faction-crownsilver': [
    permanent('Hofkalender', 'Termine öffentlicher Audienzen in Cormyr kostenlos im Haus einsehen.'),
    adventure('Hofempfehlung', 'Ein kostenloser Vorstellungsbrief an einen Hofkontakt in Cormyr. Keine Audienzgarantie.'),
    adventure('Gästequartier', 'Zwei Gäste übernachten zwei Nächte kostenlos im Gästequartier in Cormyr. Verpflegung zum Normaltarif.'),
    once('Schirmherrschaft', 'Bis 250 GP für belegte Materialkosten eines genehmigten öffentlichen Vorhabens in Cormyr.'),
  ],
  'faction-truesilver': [
    permanent('Protokollarchiv', 'Muster für diplomatische Korrespondenz kostenlos vor Ort einsehen.'),
    adventure('Delegationskontakt', 'Eine kostenlose Vorstellung bei einem Mitglied einer Gastdelegation.'),
    adventure('Sprachmittlung', 'Zwei Stunden kostenloses Dolmetschen für ein Gespräch in einem verfügbaren Sprachenpaar.'),
    once('Gesandtschaft', 'Ein Protokollführer begleitet eine genehmigte Delegation bis zu fünf Tage ohne Honorar. Reisekosten trägt die Gruppe.'),
  ],
  'faction-house-baenre': [
    permanent('Gastprotokoll', 'Die geltenden Besuchsformalitäten kostenlos bei einem Hauskontakt erfragen.'),
    adventure('Mittelsmann', 'Eine kostenlose Vorstellung bei einem gesprächsbereiten Unterhändler. Keine Zusage für einen Vertrag.'),
    adventure('Verhandlungssaal', 'Ein privater Raum für drei Parteien steht drei Stunden ohne Raummiete bereit. Keine Schutzgarantie.'),
    once('Hausgespräch', 'Ein bevollmächtigter Vertreter hört ein genehmigtes Anliegen eine Stunde ohne Gebühr an. Etwaige Gegenleistungen vorab mit der SL klären.'),
  ],
  'faction-guild-of-watermen': [
    permanent('Fährtafel', 'Aktuelle Anleger, Abfahrten und Fährpreise kostenlos am Schalter einsehen.'),
    adventure('Bootsplatz', 'Einen Arbeitsplatz für Bootsarbeiten bis zu acht Stunden zum Normaltarif reservieren. Werkzeug, Material und Ausbildung bleiben erforderlich.'),
    adventure('Hafenquerung', 'Eine kostenlose Überfahrt für bis zu sechs Personen zwischen zwei regulären Anlegern im Hafen.'),
    once('Fährverband', 'Bis 150 GP für belegte Bootsmieten eines genehmigten Gruppentransports im Hafen.'),
  ],
  'faction-fellowship-of-innkeepers': [
    permanent('Zimmerbörse', 'Freie Zimmer und Tagespreise teilnehmender Gasthäuser kostenlos abfragen.'),
    adventure('Reservierung', 'Zwei freie Doppelzimmer für 24 Stunden bevorzugt reservieren. Übernachtung zum Normaltarif.'),
    adventure('Wanderstube', 'Eine Nacht im Schlafsaal für bis zu vier Personen kostenlos. Mahlzeiten kosten extra.'),
    once('Gästetreffen', 'Bis 180 GP für belegte Übernachtungskosten einer genehmigten Veranstaltung in mehreren Gasthäusern.'),
  ],
  'faction-master-mariners-guild': [
    permanent('Fahrplan', 'Reguläre Seewege und freie Passagierplätze kostenlos im Gildenhaus einsehen.'),
    adventure('Passagevermittlung', 'Bis zu vier Plätze auf einer verfügbaren Seereise für 48 Stunden reservieren. Regulärer Fahrpreis.'),
    adventure('Seetruhe', 'Eine Truhe bis 50 Pfund fährt auf einer gebuchten Passage ohne Frachtzuschlag mit.'),
    once('Expeditionspassage', 'Bis 250 GP für belegte Passagen einer genehmigten Seeexpedition.'),
  ],
  'purple-dragons': [
    permanent('Versorgungsliste', 'Öffentliche Ausgabestellen und Preise für Reiseproviant kostenlos einsehen.'),
    adventure('Nachschubabsprache', 'Bis zu 20 Tagesrationen für 48 Stunden zur Abholung reservieren. Regulärer Kaufpreis.'),
    adventure('Raststation', 'Sechs Reisende erhalten für eine Nacht kostenlos einen genehmigten Lagerplatz mit Wasser.'),
    once('Hilfskonvoi', 'Zwei Fuhrleute übernehmen für zwei Tage kostenlos den Transport einer genehmigten Hilfslieferung. Wagen und Tiere stellt die Gruppe.'),
  ],
  'war-wizards': [
    permanent('Arkane Meldestelle', 'Freigegebene Hinweise zu örtlichen magischen Phänomenen kostenlos einsehen.'),
    adventure('Magische Untersuchung', 'Ein Identify auf einen Gegenstand für 10 GP. Alle erforderlichen Komponenten stellt der Charakter.'),
    adventure('Sachverständigengutachten', 'Ein Fachmagier bewertet einen vorgelegten magischen Befund zwei Stunden kostenlos und verfasst eine Seite Einschätzung.'),
    once('Fachkommission', 'Drei Fachleute beraten einen halben Tag kostenlos über ein genehmigtes arkanes Phänomen. Zauberdienste und Komponenten kosten extra.'),
  ],
  'faction-griffon-cavalry': [
    permanent('Flugwetter', 'Den freigegebenen Wetterbericht des Tages kostenlos einsehen.'),
    adventure('Wetterauskunft', 'Eine kostenlose Einschätzung der Wetterrisiken für einen konkreten Reisetag in der Umgebung.'),
    adventure('Eilpost', 'Ein Brief bis zu einer Seite wird kostenlos bei einem ohnehin geplanten Flug an eine reguläre Station mitgenommen.'),
    once('Suchflug', 'Ein Reiter sucht bei geeignetem Wetter bis zu zwei Stunden kostenlos nach vermissten Reisenden. Kein Mitflug oder garantierter Fund.'),
  ],
  'flaming-fist': [
    permanent('Anlaufstelle', 'Öffentliche Zuständigkeiten und Sprechzeiten kostenlos einsehen.'),
    adventure('Einsatzabsprache', 'Ein kostenloses Gespräch von 30 Minuten mit einem zuständigen Offizier über eine genehmigte Hilfsaktion.'),
    adventure('Sammelplatz', 'Ein genehmigter Treffpunkt für bis zu zwölf Helfer steht vier Stunden kostenlos bereit.'),
    once('Rücktransport', 'Bis 200 GP für belegte Beförderungskosten einer genehmigten Rückreise gestrandeter Zivilisten.'),
  ],
  'candlekeep': [
    permanent('Katalogzugang', 'Nach regulärem Einlass freigegebene Bestandsverzeichnisse kostenlos einsehen. Die Einlassbedingungen bleiben bestehen.'),
    adventure('Gelehrtenfrage', 'Eine Stunde kostenlose Recherche zu einer eng begrenzten Frage mit bis zu drei Literaturhinweisen.'),
    adventure('Lesekabinett', 'Ein Leseraum für drei Personen und bis zu fünf freigegebene Bände für acht Stunden kostenlos. Keine Ausleihe.'),
    once('Forschungsdossier', 'Zwei Gelehrte untersuchen eine Frage je einen Arbeitstag kostenlos und liefern eine gemeinsame Zusammenfassung. Keine Rezeptfreischaltung.'),
  ],
  'xanathar-guild': [
    permanent('Warenbörse', 'Angebotslisten für gewöhnliche Handelswaren kostenlos beim Kontakt einsehen.'),
    adventure('Geschäftskontakt', 'Eine provisionsfreie Vorstellung bei einem Interessenten für einen legalen Warenposten. Kein Verkauf garantiert.'),
    adventure('Schätzrunde', 'Zwei Händler bewerten einen nichtmagischen Handelsgegenstand kostenlos und unabhängig voneinander.'),
    once('Handelsauktion', 'Ein legaler Warenposten wird ohne Einlieferungsgebühr oder Provision bei einer Auktion angeboten. Keine Absatzgarantie.'),
  ],
  'bregan-daerthe': [
    permanent('Sprachregister', 'Verfügbare Sprachpaare und Honorare der Vermittler kostenlos einsehen.'),
    adventure('Übersetzung', 'Ein Vermittler übersetzt bis zu 300 Wörter in einem verfügbaren Sprachenpaar kostenlos.'),
    adventure('Vertragsgespräch', 'Ein Dolmetscher begleitet eine Verhandlung für bis zu drei Stunden ohne Honorar.'),
    once('Reisedelegation', 'Zwei Vermittler begleiten eine genehmigte Handelsreise für drei Tage ohne Honorar. Reise und Unterkunft zahlt die Gruppe.'),
  ],
  'faction-bakers-guild': [
    permanent('Mehlbörse', 'Tagespreise und Liefertermine regionaler Mühlen kostenlos einsehen.'),
    adventure('Ofenschicht', 'Einen Backofen für bis zu acht Stunden zur regulären Gebühr reservieren.'),
    discount('Mehl und Trockenobst', 5),
    book('Reisegebäck', 60),
  ],
  'faction-fellowship-of-bowyers-and-fletchers': [
    permanent('Holzmuster', 'Kostenlos die Mustersammlung heimischer Hölzer vor Ort vergleichen.'),
    adventure('Trockenraum', 'Ein Fach im Trockenraum für einen Tag zur regulären Gebühr reservieren.'),
    loan('eine Holzfeuchtelehre', 10),
    book('Holzpflege und Oberflächen', 80),
  ],
  'faction-guild-of-glassblowers-glaziers-and-spectacle-makers': [
    permanent('Farblicht', 'Die Glasfarbtafeln im Tageslichtsaal kostenlos nutzen.'),
    adventure('Glasatelier', 'Einen Arbeitsplatz im Glasatelier für acht Stunden zur regulären Gebühr reservieren.'),
    mentor('den Entwurf einer Buntglasscheibe', 2),
    grant('ein öffentliches Glasfenster', 180),
  ],
  'faction-vintners-distillers-and-brewers-guild': [
    permanent('Erntekalender', 'Erntetermine und Lieferlisten der angeschlossenen Höfe kostenlos einsehen.'),
    adventure('Kellerplatz', 'Einen Stellplatz für ein Fass für einen Tag zur regulären Gebühr buchen.'),
    loan('eine Mostwaage', 15),
    book('Festtagsgetränke', 75),
  ],
  'faction-stationers-guild': [
    permanent('Papierproben', 'Das Musterbuch für Papier und Einbände kostenlos vor Ort nutzen.'),
    adventure('Bindepresse', 'Eine Buchpresse für acht Stunden zur regulären Gebühr buchen.'),
    discount('Papier, Pergament und Buchleinen', 8),
    book('Buchbinderei', 90),
  ],
  'faction-surveyors-map-and-chart-makers-guild': [
    permanent('Blattschnitt', 'Das öffentliche Kartenverzeichnis samt Stand der letzten Vermessung kostenlos einsehen.'),
    adventure('Kartentisch', 'Einen beleuchteten Zeichentisch für acht Stunden zur regulären Gebühr reservieren.'),
    loan('ein Vermessungsstativ', 25),
    grant('eine neue Expeditionskarte', 150),
  ],
  'faction-splendid-order-of-armorers-locksmiths-and-finesmiths': [
    permanent('Ziermuster', 'Kostenlos das Archiv für Zierbeschläge vor Ort nutzen.'),
    priority('Feinwerkbank', 'eine beleuchtete Feinwerkbank'),
    mentor('den Entwurf einer Schmuckschatulle', 2),
    book('Zierbeschläge', 120),
  ],
  'faction-guild-of-stonecutters-masons-potters-and-tile-makers': [
    permanent('Glasurwand', 'Gebrannte Farbproben und Fliesenmuster kostenlos vergleichen.'),
    priority('Brennplatz', 'einen Stellplatz im Gemeinschaftsofen'),
    discount('Ton und Glasurrohstoffe', 10),
    grant('ein Bodenmosaik', 200),
  ],
  'faction-guild-of-fine-carvers': [
    permanent('Motivarchiv', 'Vor Ort kostenlos aus Ornamentvorlagen abzeichnen.'),
    priority('Schnitzbank', 'eine Schnitzbank mit Spannvorrichtung'),
    loan('einen Satz Formschablonen', 15),
    book('Reliefs und Intarsien', 100),
  ],
  'faction-guild-of-trusted-pewterers-and-casters': [
    permanent('Formenkatalog', 'Verfügbare Gussformen für Tafelgeschirr kostenlos im Katalog prüfen.'),
    priority('Gießerei', 'einen beaufsichtigten Gießplatz'),
    mentor('das Modell eines Zinnbechers', 2),
    grant('ein Festservice', 120),
  ],
  'faction-most-excellent-order-of-weavers-and-dyers': [
    permanent('Farbkarten', 'Das Archiv der Stoffproben kostenlos vor Ort nutzen.'),
    priority('Websaal', 'einen Webstuhl'),
    discount('Garn und Pflanzenfarben', 10),
    book('Musterweberei', 100),
  ],
  'faction-league-of-skinners-and-tanners': [
    permanent('Lederbörse', 'Kostenlos die Lieferlisten für legal gehandelte Häute einsehen.'),
    priority('Spannrahmen', 'einen Rahmen zum Trocknen von Leder'),
    discount('Leder und Gerbstoffe', 12),
    book('Wetterfestes Reiseleder', 100),
  ],
  'faction-order-of-master-taylors-glovers-and-mercers': [
    permanent('Schnittarchiv', 'Den Katalog käuflicher Schnittbücher kostenlos einsehen.'),
    priority('Anprobe', 'einen Anproberaum mit Schneiderpuppe'),
    mentor('den Schnitt eines Reisemantels', 2),
    grant('eine Serie von Gildenroben', 150),
  ],
  'faction-order-of-cobblers-and-corvisers': [
    permanent('Leistenregister', 'Kostenlos Größen und verfügbare Schuhleisten im Register nachschlagen.'),
    priority('Schusterbank', 'einen Platz an der Sohlenpresse'),
    loan('ein Paar Schuhleisten', 10),
    book('Wanderstiefel', 80),
  ],
  'faction-saddlers-and-harness-makers-guild': [
    permanent('Packmuster', 'Kostenlos Modelle verschiedener Packtaschen vergleichen.'),
    priority('Sattelbock', 'einen Sattelbock im Anpassungsraum'),
    mentor('die Passform eines Packsattels', 1),
    grant('Packgeschirr für eine Karawane', 150),
  ],
  'faction-order-of-master-shipwrights': [
    permanent('Werftplan', 'Freie Liegeplätze und Wartungsfenster kostenlos einsehen.'),
    priority('Modellwerft', 'einen Arbeitsplatz im Modellsaal'),
    mentor('den Ausbauplan eines Lastkahns', 3),
    grant('die Instandsetzung einer Fähre', 250),
  ],
  'faction-stablemasters-and-farriers-guild': [
    permanent('Stallregister', 'Freie Gastboxen und Futterpreise kostenlos einsehen.'),
    priority('Beschlagplatz', 'einen überdachten Beschlagplatz'),
    loan('einen Satz Hufmesslehren', 15),
    book('Hufpflege und Beschlag', 90),
  ],
  'faction-scrivners-scribes-and-clerks-guild': [
    permanent('Schriftproben', 'Das Verzeichnis historischer Schriftstile kostenlos vor Ort nutzen.'),
    priority('Kopierstube', 'ein Schreibpult mit Vorlagenhalter'),
    discount('Tinte und Schreibfedern', 5),
    book('Kalligrafie und Buchmalerei', 75),
  ],
  'faction-most-careful-order-of-skilled-smiths-and-metalforgers': [
    permanent('Metallbörse', 'Tagespreise und Liefertermine für Barren kostenlos einsehen.'),
    adventure('Schmiedetag', 'Eine Esse mit Amboss für acht Stunden zur regulären Gebühr reservieren.'),
    discount('Eisen- und Kupferbarren', 15),
    grant('ein schmiedeeisernes Gildentor', 200),
  ],
  'faction-guild-of-apothecaries-and-physicians': [
    permanent('Kräuterregister', 'Kostenlos Bezugsquellen für zugelassene Heilkräuter nachschlagen.'),
    adventure('Apothekenbestellung', 'Eine verfügbare Arznei zum normalen Preis für 48 Stunden zurücklegen lassen.'),
    loan('eine Feinwaage', 20),
    book('Pflanzliche Heilmittel', 125),
  ],
  'faction-carpenters-roofers-and-plaisterers-guild': [
    permanent('Holzlager', 'Kostenlos das Verzeichnis verfügbarer Bauhölzer mit Lieferfristen einsehen.'),
    adventure('Abbundplatz', 'Einen überdachten Arbeitsplatz für acht Stunden zur regulären Gebühr buchen.'),
    discount('Bauholz und Dachschindeln', 15),
    grant('den Ausbau eines Gildenquartiers', 250),
  ],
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
