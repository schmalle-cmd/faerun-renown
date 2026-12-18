// Homebrew. Keep usage explicit so editorial changes cannot reset the policy.
const reward = (mode, type, cadence) => (title, text) =>
  [title, `${text} ${cadence} · Nur mit SL-Freigabe und bei Verfügbarkeit.`, type, mode];

export const permanent = reward('permanent', 'Privileg', 'Ab diesem Rang');
export const adventure = reward('adventure', 'Gefallen', 'Einmal pro Abenteuer');
const manual = reward('manual', 'Reisegefallen', 'Einmal pro Reise');
const once = reward('once', 'Einmalbelohnung', 'Einmal pro Charakter');

export const CONCRETE_PERKS = {
  // Allianz der Lords
  'lords-alliance': [
    permanent("Siegel der Städte", "Am Gesandtentisch erfährst du, welche Mitgliedsstadt ein konkretes Hilfsgesuch bearbeiten kann und wo ihre Zuständigkeit endet."),
    adventure("Zwei Städte, ein Anliegen", "Ein Gesandter schickt dieselbe Anfrage an zwei Stadtkanzleien. Innerhalb der üblichen Postlaufzeit erhältst du beide Stellungnahmen oder einen Hinweis auf ausbleibende Antworten."),
    adventure("Streit an der Grenze", "Für eine konkrete Streitfrage moderiert eine neutrale Gesandte zwei Stunden zwischen Vertretern zweier Städte. Das Protokoll geht an beide Seiten."),
    permanent("Stimme ohne Stimmrecht", "Zu jeder offenen Ratssitzung darfst du einen Tagesordnungspunkt mit einem Sprecher aus einer betroffenen Gemeinde einbringen. Du erhältst die begründete Antwort der Delegierten."),
  ],
  // Bakers' Guild
  'faction-bakers-guild': [
    permanent("Mehlbörse", "Tagespreise und Liefertermine regionaler Mühlen kostenlos einsehen. Abholung vor dem Morgenläuten möglich."),
    adventure("Ofenschicht", "Einen Backofen für bis zu acht Stunden zur regulären Gebühr reservieren. Ein Bäcker berechnet die Haltbarkeit eurer Reiseportionen."),
    adventure("Brot für den langen Weg", "10 % auf einen Einkauf nichtmagischer Rohstoffe aus dieser Auswahl: Mehl und Trockenobst. Höchstens 5 GP Ersparnis. Nicht mit anderen Rabatten kombinierbar. Für den Einkauf gibt es eine Packliste nach Reisetagen."),
    once("Rezeptbuch · Reisegebäck", "Ein verfügbares Fachbuch zum Thema „Reisegebäck“ bis 60 GP kostenlos. Fabricate/KCTG erfordert weiterhin Buchstudium, Ausbildung, Werkzeug, Material und Zeit. Eine Randnotiz erklärt die Aufbewahrung bei Seegang."),
  ],
  // Bregan D’aerthe
  'bregan-daerthe': [
    permanent("Die dritte Maske", "Ein Schausteller hält einen Gastnamen im Ensemble für dich frei. Damit kannst du an Proben teilnehmen und erfährst, welche Gäste nach dir gefragt haben."),
    adventure("Zwei Gesichter", "Ein Darsteller spielt bei einer Probe für eine Stunde die Rolle deines Verhandlungspartners. Die SL nennt einen Einwand, den die Truppe aus seinen öffentlichen Auftritten kennt."),
    adventure("Applaus für den Falschen", "Bei einer Vorstellung übernehmen zwei Darsteller eine verabredete Szene. Eine eingeladene Person kann unter vier Augen mit dir sprechen. Ihre Zustimmung bleibt erforderlich."),
    once("Spiel auf zwei Bühnen", "Zwei Unterhändler tragen dasselbe Angebot getrennt an zwei rivalisierende Parteien. Beide Antworten gehen versiegelt an dich. Eine Einigung ist nicht garantiert."),
  ],
  // Carpenters', Roofers', and Plaisterers' Guild
  'faction-carpenters-roofers-and-plaisterers-guild': [
    permanent("Holzlager", "Kostenlos das Verzeichnis verfügbarer Bauhölzer mit Lieferfristen einsehen. Auch verfügbare Restlängen sind verzeichnet."),
    adventure("Abbundplatz", "Einen überdachten Arbeitsplatz für acht Stunden zur regulären Gebühr buchen. Ein Zimmermann überträgt einen Balkenplan auf eure Hölzer."),
    adventure("Sturmholz", "10 % auf einen Einkauf nichtmagischer Rohstoffe aus dieser Auswahl: Bauholz und Dachschindeln. Höchstens 15 GP Ersparnis. Nicht mit anderen Rabatten kombinierbar. Die Lieferung wird nach Dachabschnitten sortiert."),
    once("Gildendach", "Bis 250 GP für belegte Materialkosten für den Ausbau eines Gildenquartiers. Die SL genehmigt das Vorhaben vor dem Einkauf. Nur Eigenkosten nach Rabatten zählen. Ein Meister nimmt das Tragwerk vor dem Einzug ab."),
  ],
  // Cassalanter
  'wiki-2dcfcedd338fa3': [
    permanent("Kontorzugang", "Öffentliche Wechselkurse und Musterverträge kostenlos im Kontor einsehen. Im Kontor kannst du einen Vertrag auf versteckte Folgekosten prüfen."),
    adventure("Finanzgespräch", "Eine kostenlose Vorstellung bei einem Geldgeber mit 30 Minuten Gesprächszeit. Keine Kreditzusage. Der Geldgeber nennt die Sicherheit, die er für seine Zusage erwartet."),
    adventure("Kleingedrucktes", "Ein Buchhalter prüft einen Projektetat bis zu zwei Stunden kostenlos auf fehlende Kostenposten. Der Prüfer markiert auch eine Verpflichtung, die nach Bauende bestehen bliebe."),
    once("Projektpatronage", "Bis 250 GP für belegte Baukosten eines genehmigten Gemeinschaftsprojekts. Bedingungen vorab mit der SL vereinbaren. Ein Stifter verlangt eine öffentliche Widmung, über deren Wortlaut du verhandelst."),
  ],
  // City Guard (Waterdeep)
  'faction-city-guard-waterdeep': [
    permanent("Torplan", "Öffentliche Sperrzeiten und Umleitungen am Tor kostenlos einsehen. Der Plan zeigt auch die letzte sichere Ankunftszeit für einen langsamen Wagen."),
    adventure("Patrouillenschutz", "Eine Gruppe von bis zu sechs Reisenden darf sich für zwei Stunden kostenlos einer regulären Patrouille anschließen. Die Patrouille bestätigt am Tor eure Ankunft."),
    adventure("Wagen hinter der Mauer", "Ein Wagen darf für eine Nacht kostenlos im bewachten Vorhof stehen. Keine Gefahrgüter. Ein beschädigter Wagen darf bis zur Öffnung der Werkstätten bleiben."),
    permanent("Signalstation", "Zugang zum Meldeschalter für dringende Grenzberichte rund um die Uhr. Übermittlung zum Normaltarif. Eine Rückmeldung bestätigt, welcher Posten die Meldung angenommen hat."),
  ],
  // City Watch (Waterdeep)
  'faction-city-watch-waterdeep': [
    permanent("Fahndungsbrett", "Öffentliche Steckbriefe im Wachhaus kostenlos einsehen. Du kannst erfragen, ob zwei Steckbriefe dieselbe Person betreffen."),
    adventure("Fallakte", "30 Minuten kostenlose Einsicht in einen freigegebenen Fallbericht ohne Zeugendaten. Ein Ermittler benennt die wichtigste ungeklärte Lücke."),
    adventure("Zeugenweg", "Zwei Wachen begleiten einen genehmigten Transport innerhalb der Stadt bis zu einer Stunde gebührenfrei. Die Wachen können stattdessen einen freiwilligen Zeugen bis zur Anhörung begleiten."),
    permanent("Wiederaufnahme einer Ermittlung", "Kostenlose Teilnahme an der wöchentlichen Bürgersprechstunde ohne Warteliste. Keine Immunität. Du darfst einen ungelösten Fall zur erneuten Prüfung auf die Tagesordnung setzen."),
  ],
  // Eigene Abenteurergilde von Waterdeep
  'adventurer-guild-waterdeep': [
    permanent("Wer fehlt am Brett?", "Am Auftragsbrett kannst du nach vermissten Gruppen und dem letzten gemeldeten Rastplatz eines Expeditionsteams fragen."),
    adventure("Kiste der Rückkehrer", "Ein nichtmagisches Ausrüstungsstück bis 10 GP aus dem Rückkehrerbestand kostenlos leihen. Der Vorbesitzer hinterlässt einen Hinweis zu dessen Einsatzort. Nach dem Einsatz zurückgeben, Verlust ersetzen."),
    adventure("Letztes Lebenszeichen", "Bis 50 GP der belegten Bergungskosten für ein vermisstes Mitglied oder dessen Expeditionstagebuch. Die Gilde händigt dazu den letzten Routenvermerk aus."),
    once("Expedition unter Gildenbanner", "Bis 250 GP direkt an Ausrüster für eine genehmigte Expedition zu einem weißen Fleck auf der Gildenkarte. Die Gruppe hinterlegt danach einen Reisebericht."),
  ],
  // Fellowship of Bowyers and Fletchers
  'faction-fellowship-of-bowyers-and-fletchers': [
    permanent("Holzmuster", "Kostenlos die Mustersammlung heimischer Hölzer vor Ort vergleichen. Ein Vergleich zeigt, welches Holz sich auf See verzieht."),
    adventure("Trockenraum", "Ein Fach im Trockenraum für einen Tag zur regulären Gebühr reservieren. Der Raumwart misst das Holz vor und nach der Lagerung."),
    adventure("Feuchte im Schaft", "Für bis zu drei Tage eine Holzfeuchtelehre im Wert von höchstens 10 GP kostenlos leihen. Danach zurückgeben, Schäden und Verlust ersetzen. Keine Werkzeugübung. Ein Prüfbogen hilft beim Vergleich dreier Hölzer."),
    once("Rezeptbuch · Holzpflege und Oberflächen", "Ein verfügbares Fachbuch zum Thema „Holzpflege und Oberflächen“ bis 80 GP kostenlos. Fabricate/KCTG erfordert weiterhin Buchstudium, Ausbildung, Werkzeug, Material und Zeit. Ein Kapitel behandelt das Reisen durch feuchte Küstenwälder."),
  ],
  // Fellowship of Innkeepers
  'faction-fellowship-of-innkeepers': [
    permanent("Zimmerbörse", "Freie Zimmer und Tagespreise teilnehmender Gasthäuser kostenlos abfragen. An der Tafel findest du auch Herbergen mit Platz für ungewöhnliche Reittiere."),
    adventure("Reservierung", "Zwei freie Doppelzimmer für 24 Stunden bevorzugt reservieren. Übernachtung zum Normaltarif. Ein Wirt hält eine Nachricht für verspätete Gefährten zurück."),
    adventure("Stammgäste auf der Durchreise", "Eine Nacht im Schlafsaal für bis zu vier Personen kostenlos. Mahlzeiten kosten extra. Der Wirt nennt den letzten gesicherten Aufenthaltsort einer gesuchten Reisegruppe, soweit öffentlich bekannt."),
    once("Gästetreffen", "Bis 180 GP für belegte Übernachtungskosten einer genehmigten Veranstaltung in mehreren Gasthäusern. Eine gemeinsame Ankunftsliste führt verstreute Gäste wieder zusammen."),
  ],
  // Flammende Faust
  'flaming-fist': [
    permanent("Anlaufstelle", "Öffentliche Zuständigkeiten und Sprechzeiten kostenlos einsehen. Du kannst die Vertragszuständigkeit für einen Stadtbezirk klären."),
    adventure("Einsatzabsprache", "Ein kostenloses Gespräch von 30 Minuten mit einem zuständigen Offizier über eine genehmigte Hilfsaktion. Der Offizier nennt die Grenze seines Auftrags und die nötige Anschlussgenehmigung."),
    adventure("Gesicherter Sammelpunkt", "Ein genehmigter Treffpunkt für bis zu zwölf Helfer steht vier Stunden kostenlos bereit. Ein Feldwebel nimmt eine Liste vermisster Helfer entgegen."),
    once("Rücktransport", "Bis 200 GP für belegte Beförderungskosten einer genehmigten Rückreise gestrandeter Zivilisten. Ein Rückkehrvermerk bestätigt die Zahl der Angekommenen."),
  ],
  // Gralhund
  'wiki-af220d3eba95d0': [
    permanent("Gästepforte", "Vorrang bei der Buchung eines privaten Gesprächszimmers zum regulären Preis. Für den Termin darfst du einen neutralen Gastgeber wählen."),
    adventure("Vertrauliche Vorstellung", "Eine kostenlose persönliche Einführung bei einem Auftraggeber, sofern beide Seiten zustimmen. Beide Seiten können vorab ein Thema ausschließen."),
    adventure("Hinter verschlossenen Türen", "Ein Besprechungsraum für vier Gäste steht zwei Stunden kostenlos bereit. Bewirtung kostet extra. Der Gastgeber nimmt keine Namen in die Gästeliste auf."),
    once("Vermittlungsrunde", "Ein Gastgeber moderiert zwei private Vertragsgespräche von je zwei Stunden ohne Honorar. Keine Einigung garantiert. Zwischen den Gesprächen überbringt der Gastgeber ein versiegeltes Gegenangebot."),
  ],
  // Griffon Cavalry
  'faction-griffon-cavalry': [
    permanent("Flugwetter", "Den freigegebenen Wetterbericht des Tages kostenlos einsehen. Der Bericht vermerkt auch gesperrte Flugkorridore."),
    adventure("Wetterauskunft", "Eine kostenlose Einschätzung der Wetterrisiken für einen konkreten Reisetag in der Umgebung. Der Reiter benennt eine vom Boden aus unsichtbare Gefahrenstelle."),
    adventure("Mit der nächsten Schwinge", "Ein Brief bis zu einer Seite wird kostenlos bei einem ohnehin geplanten Flug an eine reguläre Station mitgenommen. Der Empfänger darf auf derselben Seite eine Antwort zurücksenden."),
    once("Suchflug", "Ein Reiter sucht bei geeignetem Wetter bis zu zwei Stunden kostenlos nach vermissten Reisenden. Kein Mitflug oder garantierter Fund. Die Reiter markieren bereits abgesuchte Flächen auf deiner Karte."),
  ],
  // Guild of Apothecaries and Physicians
  'faction-guild-of-apothecaries-and-physicians': [
    permanent("Kräuterregister", "Kostenlos Bezugsquellen für zugelassene Heilkräuter nachschlagen. Ein Apotheker nennt die letzte bestätigte Erntezeit einer Zutat."),
    adventure("Apothekenbestellung", "Eine verfügbare Arznei zum normalen Preis für 48 Stunden zurücklegen lassen. Ein Beipackzettel nennt Lagerbedingungen und Verfallsdatum."),
    adventure("Ein Quäntchen zu viel", "Für bis zu drei Tage eine Feinwaage im Wert von höchstens 20 GP kostenlos leihen. Danach zurückgeben, Schäden und Verlust ersetzen. Keine Werkzeugübung. Die Waage kommt mit einem Satz Prüfgewichte."),
    once("Rezeptbuch · Pflanzliche Heilmittel", "Ein verfügbares Fachbuch zum Thema „Pflanzliche Heilmittel“ bis 125 GP kostenlos. Fabricate/KCTG erfordert weiterhin Buchstudium, Ausbildung, Werkzeug, Material und Zeit. Ein Register führt von regionalen Pflanzennamen zu den Buchkapiteln."),
  ],
  // Guild of Fine Carvers
  'faction-guild-of-fine-carvers': [
    permanent("Motivarchiv", "Vor Ort kostenlos aus Ornamentvorlagen abzeichnen. Du kannst ein Hausornament seiner Werkstatt zuordnen."),
    permanent("Schnitzbank", "Vorrang bei der Buchung für eine Schnitzbank mit Spannvorrichtung zum Normaltarif. Höchstens eine offene Reservierung pro Charakter. Ein Altgeselle demonstriert die Übertragung eines Motivs auf Restholz."),
    adventure("Negativ des verlorenen Reliefs", "Für bis zu drei Tage einen Satz Formschablonen im Wert von höchstens 15 GP kostenlos leihen. Danach zurückgeben, Schäden und Verlust ersetzen. Keine Werkzeugübung. Eine Schablone lässt sich mit einem beschädigten Relief vergleichen."),
    once("Rezeptbuch · Reliefs und Intarsien", "Ein verfügbares Fachbuch zum Thema „Reliefs und Intarsien“ bis 100 GP kostenlos. Fabricate/KCTG erfordert weiterhin Buchstudium, Ausbildung, Werkzeug, Material und Zeit. Eine Tafel zeigt passende Ergänzungen zu beschädigten Intarsien."),
  ],
  // Guild of Glassblowers, Glaziers, and Spectacle-makers
  'faction-guild-of-glassblowers-glaziers-and-spectacle-makers': [
    permanent("Farblicht", "Die Glasfarbtafeln im Tageslichtsaal kostenlos nutzen. Die Tafel zeigt auch die Wirkung bei Kerzenlicht."),
    adventure("Glasatelier", "Einen Arbeitsplatz im Glasatelier für acht Stunden zur regulären Gebühr reservieren. Du darfst eine eigene Linse im Prüfstand testen."),
    adventure("Das Bild bei Sonnenaufgang", "Eine Meisterkraft prüft den Entwurf einer Buntglasscheibe für bis zu 2 Stunden kostenlos. Keine Zeitverkürzung oder automatische Erfolgszusage. Der Meister markiert, wie sich das Fensterbild bei Tagesanbruch auf dem Boden abzeichnet."),
    once("Morgenfenster", "Bis 180 GP für belegte Materialkosten für ein öffentliches Glasfenster. Die SL genehmigt das Vorhaben vor dem Einkauf. Nur Eigenkosten nach Rabatten zählen. Die Widmung erscheint erst im Licht einer bestimmten Tageszeit."),
  ],
  // Guild of Stonecutters, Masons, Potters, and Tile-makers
  'faction-guild-of-stonecutters-masons-potters-and-tile-makers': [
    permanent("Glasurwand", "Gebrannte Farbproben und Fliesenmuster kostenlos vergleichen. Zu jeder Probe ist die Brenntemperatur vermerkt."),
    permanent("Brennplatz", "Vorrang bei der Buchung für einen Stellplatz im Gemeinschaftsofen zum Normaltarif. Höchstens eine offene Reservierung pro Charakter. Die Brennmeisterin protokolliert den Farbwechsel einer eigenen Testfliese."),
    adventure("Farben des Stadtviertels", "10 % auf einen Einkauf nichtmagischer Rohstoffe aus dieser Auswahl: Ton und Glasurrohstoffe. Höchstens 10 GP Ersparnis. Nicht mit anderen Rabatten kombinierbar. Ein Musterplan ordnet jeder Farbe eine Fläche zu."),
    once("Karte unter den Füßen", "Bis 200 GP für belegte Materialkosten für ein Bodenmosaik. Die SL genehmigt das Vorhaben vor dem Einkauf. Nur Eigenkosten nach Rabatten zählen. Das Mosaik kann einen früheren Straßenverlauf sichtbar machen."),
  ],
  // Guild of Trusted Pewterers and Casters
  'faction-guild-of-trusted-pewterers-and-casters': [
    permanent("Formenkatalog", "Verfügbare Gussformen für Tafelgeschirr kostenlos im Katalog prüfen. Alte Zinnzeichen helfen bei der Zuordnung von Geschirr."),
    permanent("Gießerei", "Vorrang bei der Buchung für einen beaufsichtigten Gießplatz zum Normaltarif. Höchstens eine offene Reservierung pro Charakter. Du kannst eine eigene Form vor dem Guss auf Risse prüfen lassen."),
    adventure("Becher des Gastrechts", "Eine Meisterkraft prüft das Modell eines Zinnbechers für bis zu 2 Stunden kostenlos. Keine Zeitverkürzung oder automatische Erfolgszusage. Der Meister plant ein ineinandergreifendes Becherpaar für zwei Vertragspartner."),
    once("Tafel der Versöhnung", "Bis 120 GP für belegte Materialkosten für ein Festservice. Die SL genehmigt das Vorhaben vor dem Einkauf. Nur Eigenkosten nach Rabatten zählen. Die Gäste beider Seiten können ihre Hauszeichen im Service vereinen."),
  ],
  // Guild of Watermen
  'faction-guild-of-watermen': [
    permanent("Fährtafel", "Aktuelle Anleger, Abfahrten und Fährpreise kostenlos am Schalter einsehen. Die Fährleute nennen auch den nächsten bei Niedrigwasser nutzbaren Steg."),
    adventure("Bootsplatz", "Einen Arbeitsplatz für Bootsarbeiten bis zu acht Stunden zum Normaltarif reservieren. Werkzeug, Material und Ausbildung bleiben erforderlich. Ein Fährmann beurteilt den Tiefgang des Boots."),
    adventure("Über die letzte Flut", "Eine kostenlose Überfahrt für bis zu sechs Personen zwischen zwei regulären Anlegern im Hafen. Der Fährmann holt die Gruppe auf Wunsch an zwei benachbarten Stegen ab."),
    once("Fährverband", "Bis 150 GP für belegte Bootsmieten eines genehmigten Gruppentransports im Hafen. Die Fährmeister stimmen die Abfahrten für eine gemeinsame Ankunft ab."),
  ],
  // Harfner
  'harpers': [
    permanent("Lied mit zweitem Sinn", "Bei {name} kannst du eine Warnung in einer Liedzeile für einen bestimmten Kontakt hinterlassen. Die Antwort hörst du bei der nächsten Probe."),
    adventure("Verdeckte Recherche", "Zwei voneinander unabhängige Quellen prüfen ein Gerücht über Machtmissbrauch binnen zwei Tagen. Du erhältst eine Übereinstimmung oder einen Widerspruch, ohne die Namen der Quellen zu erfahren."),
    adventure("Stille Zuflucht", "Ein gefährdeter Zeuge und bis zu drei Begleiter erhalten zwei Nächte Schutz. Ein Barde nimmt die Aussage mit Zustimmung auf und verwahrt eine Abschrift getrennt vom Zeugen."),
    permanent("Die Ballade geht um", "Du darfst eine belegte Geschichte über Machtmissbrauch in den Kreis der fahrenden Sänger geben. Pro Reise der Sänger wird ein Beitrag öffentlich vorgetragen, Namen gefährdeter Zeugen bleiben verborgen."),
  ],
  // Jewelers' Guild
  'faction-jewelers-guild': [
    adventure("Prüftisch", "Eine mündliche Schätzung für einen nichtmagischen Edelstein kostenlos. Die Schätzung umfasst die Frage, ob zwei Splitter zum selben Stein passen."),
    adventure("Werkstatttermin", "Einen Arbeitsplatz für acht Stunden zur regulären Gebühr reservieren. Eigene Werkzeuge, Materialien, Ausbildung und Buchrezepte erforderlich. Die Gilde bewahrt eine Zeichnung der Fassung für spätere Vergleiche auf."),
    adventure("Steine aus einer Partie", "10 % Rabatt auf einen Einkauf nichtmagischer Schmuckrohstoffe, höchstens 10 GP Ersparnis. Nicht kombinierbar. Der Einkauf umfasst eine Sortierung nach zusammenpassenden Farbtönen."),
    once("Meisterband", "Ein verfügbares Rezeptbuch zur Schmuckherstellung bis 100 GP kostenlos. Fabricate/KCTG erfordert weiterhin Buchstudium, Werkzeuge und Material. Eine Meisterin kennzeichnet das Kapitel zu einer mitgebrachten Fassung."),
  ],
  // Kerzenburg
  'candlekeep': [
    permanent("Katalogzugang", "Nach regulärem Einlass freigegebene Bestandsverzeichnisse kostenlos einsehen. Die Einlassbedingungen bleiben bestehen. Du kannst frühere Signaturen eines umgestellten Werkes verfolgen."),
    adventure("Gelehrtenfrage", "Eine Stunde kostenlose Recherche zu einer eng begrenzten Frage mit bis zu drei Literaturhinweisen. Die Quellenliste weist auf Abschriften mit abweichenden Aussagen hin."),
    adventure("Die verbotene Fußnote", "Ein Leseraum für drei Personen und bis zu fünf freigegebene Bände für acht Stunden kostenlos. Keine Ausleihe. Ein Schreiber prüft, ob eine Randbemerkung aus einer früheren Ausgabe stammt."),
    once("Forschungsdossier", "Zwei Gelehrte untersuchen eine Frage je einen Arbeitstag kostenlos und liefern eine gemeinsame Zusammenfassung. Keine Rezeptfreischaltung. Das Dossier trennt Augenzeugenberichte von späteren Abschriften."),
  ],
  // Kirche der Eilistraee
  'church-eilistraee': [
    permanent("Lied der Zuflucht", "Kostenloser Zugang zu den abendlichen Treffen mit ortskundigen Reisenden. Keine Mitgliedschaft. Ein Lied kündigt an, welcher Zufluchtsort heute offensteht."),
    adventure("Freier Pfad", "Eine ortskundige Person begleitet bis zu fünf Reisende vier Stunden kostenlos zu einem vereinbarten Zufluchtsort. Die Begleitung nimmt auf Wunsch einen Weg unter freiem Mondlicht."),
    adventure("Tanzkreis der Heimkehr", "Eine Nacht Unterkunft und eine Mahlzeit für bis zu sechs Schutzsuchende kostenlos. Kein garantierter Schutz vor Verfolgung. Wer die Zuflucht verlässt, kann eine Nachricht für Nachkommende hinterlassen."),
    once("Ruf der Freiheit", "Bis 150 GP für belegte Überfahrtskosten einer genehmigten Evakuierung. Die Evakuierten bestimmen selbst, wer ihren Zielort erfahren darf."),
  ],
  // Kirche der Mystra
  'church-mystra': [
    permanent("Lesepult des Gewebes", "Kostenlose Einsicht in das Verzeichnis arkaner Symbole während der Bibliothekszeiten. Das Verzeichnis warnt vor zwei leicht verwechselbaren Glyphen."),
    adventure("Magische Untersuchung", "Ein Identify für einen Gegenstand ohne Dienstgebühr. Alle erforderlichen Komponenten stellt der Charakter. Die Magierin beschreibt, wie sich der Gegenstand im Gewebe bemerkbar macht."),
    adventure("Ein Platz im Skriptorium", "Eine verfügbare Zauberschriftrolle des 2. Grades zum regulären Preis reservieren. Abholung binnen sieben Tagen. Eine Schreiberin vergleicht das angebotene Exemplar mit der hinterlegten Fassung."),
    once("Studienstipendium", "Bis 150 GP für belegte Abschreibkosten arkaner Texte. Keine automatische Übernahme von Zaubern. Die abgeschriebene Forschung erhält eine zitierfähige Signatur."),
  ],
  // Kirche der Selûne
  'church-selune': [
    permanent("Mondkalender", "Kostenlose Einsicht in Mondphasen und örtliche Gezeitentafeln. Die Tafeln zeigen auch Nächte ohne nutzbares Mondlicht."),
    adventure("Sternenrat", "Eine kostenlose Routenberatung von 30 Minuten mit Markierungen auf der eigenen Karte. Ein Sternbild dient als Orientierung, falls die Karte verloren geht."),
    adventure("Unter der Mondsichel", "Kostenlose Überfahrt für vier Personen auf einer bestehenden nächtlichen Hafenroute. Eine Pilgerin benennt den am besten beleuchteten Rückweg."),
    permanent("Nachtwarte", "Kostenloser Zugang zur Sternwarte während der Nachtöffnungszeiten. Instrumente nur unter Aufsicht. Du kannst eine eigene Himmelsbeobachtung mit früheren Mondnächten vergleichen."),
  ],
  // Kirche des Lathander
  'church-lathander': [
    permanent("Morgensegen", "Kostenlose Teilnahme am Sonnenaufgangsritual im inneren Hof. Keine Regelwirkung. Du darfst beim Ritual ein neues Vorhaben unter Zeugen ausrufen."),
    adventure("Licht der Heilung", "Ein Cure Wounds auf Grad 2 für eine Person ohne Dienstgebühr. Komponenten stellt der Charakter. Der Geheilte kann am nächsten Morgen ein Zeichen des Neubeginns stiften."),
    adventure("Erster Morgen", "Zwei Personen erhalten für zwei Nächte kostenlos Unterkunft und Frühstück zur Genesung. Keine zusätzliche Heilwirkung. Am letzten Morgen vermittelt der Tempel einen freiwilligen Begleiter für den Heimweg."),
    once("Neue Morgenröte", "Bis 250 GP für Komponenten eines genehmigten Raise Dead. Restbetrag und Dienstgebühr trägt die Gruppe. Keine Erfolgsgarantie. Ein Tempelzeuge hält fest, welchen Neuanfang die zurückgekehrte Person selbst wünscht."),
  ],
  // Kriegsmagier von Cormyr
  'war-wizards': [
    permanent("Brüche im Schutzkreis", "Im Melderegister darfst du für einen Ort nach dem letzten Ausfall eines Schutzzaubers und der damals zuständigen Stelle fragen."),
    adventure("Spur am Siegel", "Ein Kriegsmagier vergleicht eine zurückgebliebene magische Signatur mit einem registrierten Schutzsiegel. Du erhältst eine Übereinstimmung, Abweichung oder einen offenen Befund."),
    adventure("Befund für die Krone", "Zwei Stunden lang prüft ein Sachverständiger einen arkanen Zwischenfall und versieht den Befund mit einem Amtssiegel für eine Anhörung in Cormyr."),
    once("Geschlossener Kreis", "Drei Kriegsmagier beraten einen halben Tag über eine gemeldete Gefahr. Sie liefern einen Evakuierungsplan und benennen ein Warnzeichen. Zauber kosten extra."),
  ],
  // League of Skinners and Tanners
  'faction-league-of-skinners-and-tanners': [
    permanent("Lederbörse", "Kostenlos die Lieferlisten für legal gehandelte Häute einsehen. Jede Lieferung nennt Herkunft und Gerbverfahren."),
    permanent("Spannrahmen", "Vorrang bei der Buchung für einen Rahmen zum Trocknen von Leder zum Normaltarif. Höchstens eine offene Reservierung pro Charakter. Ein Gerber untersucht die Haut auf verdeckte Fehlstellen."),
    adventure("Salz und Regen", "10 % auf einen Einkauf nichtmagischer Rohstoffe aus dieser Auswahl: Leder und Gerbstoffe. Höchstens 12 GP Ersparnis. Nicht mit anderen Rabatten kombinierbar. Passende Zuschnitte werden vorab auf Wasserschäden geprüft."),
    once("Rezeptbuch · Wetterfestes Reiseleder", "Ein verfügbares Fachbuch zum Thema „Wetterfestes Reiseleder“ bis 100 GP kostenlos. Fabricate/KCTG erfordert weiterhin Buchstudium, Ausbildung, Werkzeug, Material und Zeit. Eine Tafel vergleicht Pflegemittel für Wüste und Küste."),
  ],
  // Master Mariners' Guild
  'faction-master-mariners-guild': [
    permanent("Fahrplan", "Reguläre Seewege und freie Passagierplätze kostenlos im Gildenhaus einsehen. Der Fahrplan zeigt Häfen ohne Landgang."),
    adventure("Passagevermittlung", "Bis zu vier Plätze auf einer verfügbaren Seereise für 48 Stunden reservieren. Regulärer Fahrpreis. Der Zahlmeister nennt den letzten Zeitpunkt zum Einschiffen."),
    adventure("Unter Deck", "Eine Truhe bis 50 Pfund fährt auf einer gebuchten Passage ohne Frachtzuschlag mit. Ein Zahlmeister bestätigt die unversehrte Übergabe am Ziel."),
    once("Expeditionspassage", "Bis 250 GP für belegte Passagen einer genehmigten Seeexpedition. Ein Navigator trägt die geplanten Zwischenstopps in eure Karte ein."),
  ],
  // Most Careful Order of Skilled Smiths and Metalforgers
  'faction-most-careful-order-of-skilled-smiths-and-metalforgers': [
    permanent("Metallbörse", "Tagespreise und Liefertermine für Barren kostenlos einsehen. Die Liste unterscheidet recyceltes Metall und frische Barren."),
    adventure("Schmiedetag", "Eine Esse mit Amboss für acht Stunden zur regulären Gebühr reservieren. Ein Schmied beurteilt das Bruchbild eines mitgebrachten Metallteils."),
    adventure("Aus derselben Schmelze", "10 % auf einen Einkauf nichtmagischer Rohstoffe aus dieser Auswahl: Eisen- und Kupferbarren. Höchstens 15 GP Ersparnis. Nicht mit anderen Rabatten kombinierbar. Eine Probe bestätigt die gemeinsame Herkunft der Barren."),
    once("Tor der Meisterzeichen", "Bis 200 GP für belegte Materialkosten für ein schmiedeeisernes Gildentor. Die SL genehmigt das Vorhaben vor dem Einkauf. Nur Eigenkosten nach Rabatten zählen. Die beteiligten Gesellen verewigen ihre Marken im Torbogen."),
  ],
  // Most Excellent Order of Weavers and Dyers
  'faction-most-excellent-order-of-weavers-and-dyers': [
    permanent("Farbkarten", "Das Archiv der Stoffproben kostenlos vor Ort nutzen. Das Archiv vergleicht die Farben vor und nach dem Waschen."),
    permanent("Websaal", "Vorrang bei der Buchung für einen Webstuhl zum Normaltarif. Höchstens eine offene Reservierung pro Charakter. Die Weberin richtet den Webstuhl nach einer mitgebrachten Musterskizze ein."),
    adventure("Farbbad", "10 % auf einen Einkauf nichtmagischer Rohstoffe aus dieser Auswahl: Garn und Pflanzenfarben. Höchstens 10 GP Ersparnis. Nicht mit anderen Rabatten kombinierbar. Die Ware wird aus derselben Farbpartie zusammengestellt."),
    once("Rezeptbuch · Musterweberei", "Ein verfügbares Fachbuch zum Thema „Musterweberei“ bis 100 GP kostenlos. Fabricate/KCTG erfordert weiterhin Buchstudium, Ausbildung, Werkzeug, Material und Zeit. Eine Musterseite zeigt ein Motiv, das nur auf der Rückseite sichtbar wird."),
  ],
  // Orden des Panzerhandschuhs
  'order-gauntlet': [
    permanent("Schwur am eisernen Handschuh", "Bei der Morgenwache kannst du einen Verdacht auf übernatürliche Bedrohung vortragen. Ein Ordensmitglied nennt eine weltliche Erklärung, die zuerst geprüft werden sollte."),
    adventure("Wache gegen die Finsternis", "Ein Ordensheiler untersucht eine Person auf Anzeichen eines Fluchs und bietet eine Behandlung mit Cure Wounds auf Grad 1 ohne Honorar an. Komponenten selbst stellen."),
    adventure("Bis zum ersten Licht", "Zwei Ordensleute stehen eine Nacht an einem bedrohten Schrein Wache und bringen Schutzsuchende zum nächsten Zufluchtsort. Keine Gefolgschaft für weitere Kämpfe."),
    once("Letzter Schild", "Bis 200 GP für belegte Behandlungskosten derer, die du bei einer vom Orden anerkannten Rettung aus der Gewalt untoter oder teuflischer Gegner befreit hast."),
  ],
  // Order of Cobblers and Corvisers
  'faction-order-of-cobblers-and-corvisers': [
    permanent("Leistenregister", "Kostenlos Größen und verfügbare Schuhleisten im Register nachschlagen. Die Liste vermerkt auch unterschiedlich große Leistenpaare."),
    permanent("Schusterbank", "Vorrang bei der Buchung für einen Platz an der Sohlenpresse zum Normaltarif. Höchstens eine offene Reservierung pro Charakter. Ein Schuster prüft das Abriebmuster eines getragenen Stiefels."),
    adventure("Zweiter Abdruck", "Für bis zu drei Tage ein Paar Schuhleisten im Wert von höchstens 10 GP kostenlos leihen. Danach zurückgeben, Schäden und Verlust ersetzen. Keine Werkzeugübung. Die Leisten können für unterschiedlich geformte Füße gewählt werden."),
    once("Rezeptbuch · Wanderstiefel", "Ein verfügbares Fachbuch zum Thema „Wanderstiefel“ bis 80 GP kostenlos. Fabricate/KCTG erfordert weiterhin Buchstudium, Ausbildung, Werkzeug, Material und Zeit. Ein Einlegeblatt zeigt verschiedene Sohlen für Geröll und Sumpf."),
  ],
  // Order of Master Shipwrights
  'faction-order-of-master-shipwrights': [
    permanent("Werftplan", "Freie Liegeplätze und Wartungsfenster kostenlos einsehen. Der Plan zeigt, welche Docks bei Ebbe trockenfallen."),
    permanent("Modellwerft", "Vorrang bei der Buchung für einen Arbeitsplatz im Modellsaal zum Normaltarif. Höchstens eine offene Reservierung pro Charakter. Du kannst die Ladungsverteilung mit Gewichten am Modell prüfen."),
    adventure("Probe im Wasserbecken", "Eine Meisterkraft prüft den Ausbauplan eines Lastkahns für bis zu 3 Stunden kostenlos. Keine Zeitverkürzung oder automatische Erfolgszusage. Der Meister demonstriert eine kritische Beladung am Modell."),
    once("Die letzte Fähre", "Bis 250 GP für belegte Materialkosten für die Instandsetzung einer Fähre. Die SL genehmigt das Vorhaben vor dem Einkauf. Nur Eigenkosten nach Rabatten zählen. Die Werft richtet eine Probefahrt mit den betroffenen Ufergemeinden aus."),
  ],
  // Order of Master Taylors, Glovers, and Mercers
  'faction-order-of-master-taylors-glovers-and-mercers': [
    permanent("Schnittarchiv", "Den Katalog käuflicher Schnittbücher kostenlos einsehen. Der Katalog weist auf versteckte Innentaschen für Briefe hin."),
    permanent("Anprobe", "Vorrang bei der Buchung für einen Anproberaum mit Schneiderpuppe zum Normaltarif. Höchstens eine offene Reservierung pro Charakter. Eine Anprobe ist auch in voller Reiseausrüstung möglich."),
    adventure("Mantel für zwei Anlässe", "Eine Meisterkraft prüft den Schnitt eines Reisemantels für bis zu 2 Stunden kostenlos. Keine Zeitverkürzung oder automatische Erfolgszusage. Eine abnehmbare Lage verwandelt den Reiseentwurf in Festkleidung."),
    once("Farben der Gilde", "Bis 150 GP für belegte Materialkosten für eine Serie von Gildenroben. Die SL genehmigt das Vorhaben vor dem Einkauf. Nur Eigenkosten nach Rabatten zählen. Die Schneiderin entwirft ein gemeinsames Erkennungszeichen im Saum."),
  ],
  // Purpurdrachen
  'purple-dragons': [
    permanent("Versorgungsliste", "Öffentliche Ausgabestellen und Preise für Reiseproviant kostenlos einsehen. Die Liste zeigt auch die nächste Ausgabestelle vor der Grenze."),
    adventure("Nachschubabsprache", "Bis zu 20 Tagesrationen für 48 Stunden zur Abholung reservieren. Regulärer Kaufpreis. Der Quartiermeister teilt die Rationen nach Tagesetappen auf."),
    adventure("Schutz unter dem Drachenbanner", "Sechs Reisende erhalten für eine Nacht kostenlos einen genehmigten Lagerplatz mit Wasser. Der Posten bestätigt der nächsten Station die erwartete Ankunft."),
    once("Hilfskonvoi", "Zwei Fuhrleute übernehmen für zwei Tage kostenlos den Transport einer genehmigten Hilfslieferung. Wagen und Tiere stellt die Gruppe. Ein Quartiermeister bestätigt die Ablieferung an die betroffene Gemeinde."),
  ],
  // Saddlers' and Harness-makers' Guild
  'faction-saddlers-and-harness-makers-guild': [
    permanent("Packmuster", "Kostenlos Modelle verschiedener Packtaschen vergleichen. Du kannst zwei Packmodelle am selben Tier vergleichen."),
    permanent("Sattelbock", "Vorrang bei der Buchung für einen Sattelbock im Anpassungsraum zum Normaltarif. Höchstens eine offene Reservierung pro Charakter. Der Sattler markiert Druckstellen am mitgebrachten Geschirr."),
    adventure("Gleichgewicht am Saumweg", "Eine Meisterkraft prüft die Passform eines Packsattels für bis zu eine Stunde kostenlos. Keine Zeitverkürzung oder automatische Erfolgszusage. Der Meister zeichnet eine Lastverteilung für zwei unterschiedlich schwere Taschen."),
    once("Geschirr der Karawane", "Bis 150 GP für belegte Materialkosten für Packgeschirr für eine Karawane. Die SL genehmigt das Vorhaben vor dem Einkauf. Nur Eigenkosten nach Rabatten zählen. Jedes Gespann erhält eine eigene Anpassung."),
  ],
  // Scrivners', Scribes', and Clerks' Guild
  'faction-scrivners-scribes-and-clerks-guild': [
    permanent("Schriftproben", "Das Verzeichnis historischer Schriftstile kostenlos vor Ort nutzen. Du kannst eine Hand mit einer historischen Schriftprobe vergleichen."),
    permanent("Kopierstube", "Vorrang bei der Buchung für ein Schreibpult mit Vorlagenhalter zum Normaltarif. Höchstens eine offene Reservierung pro Charakter. Ein Kopist markiert unleserliche Stellen getrennt von Ergänzungen."),
    adventure("Tinte für die Chronik", "10 % auf einen Einkauf nichtmagischer Rohstoffe aus dieser Auswahl: Tinte und Schreibfedern. Höchstens 5 GP Ersparnis. Nicht mit anderen Rabatten kombinierbar. Die Gilde testet die Tinte auf einem eigenen Papierrest."),
    once("Rezeptbuch · Kalligrafie und Buchmalerei", "Ein verfügbares Fachbuch zum Thema „Kalligrafie und Buchmalerei“ bis 75 GP kostenlos. Fabricate/KCTG erfordert weiterhin Buchstudium, Ausbildung, Werkzeug, Material und Zeit. Das Buch enthält eine Vergleichstafel für schwer lesbare Initialen."),
  ],
  // Smaragdenklave
  'emerald-enclave': [
    permanent("Zeichen am Weg", "Auf deiner Karte markiert ein Hüter den zuletzt bestätigten Wildwechsel und die nächste störungsfreie Raststelle. Die Auskunft verfällt mit dem Jahreszeitenwechsel."),
    manual("Pfad ohne Spuren", "Ein Wildhüter zeigt der Gruppe einen Tag lang einen Umweg um ein empfindliches Brutgebiet. Ihr stellt Proviant. Nach der Reise setzt die SL die Nutzung zurück."),
    adventure("Wenn der Wald verstummt", "Zwei Hüter untersuchen einen Tag lang eine gestörte Wasserstelle. Die SL markiert den letzten unauffälligen und den ersten betroffenen Ort auf eurer Karte."),
    permanent("Hüter eines Landstrichs", "Du darfst ein Schutzgebiet benennen. Zu jedem Jahreszeitenwechsel melden die Hüter eine Veränderung bei Wild, Wasser oder Pflanzen und einen konkreten Handlungsbedarf."),
  ],
  // Splendid Order of Armorers, Locksmiths, and Finesmiths
  'faction-splendid-order-of-armorers-locksmiths-and-finesmiths': [
    permanent("Ziermuster", "Kostenlos das Archiv für Zierbeschläge vor Ort nutzen. Die Formen lassen sich nach Werkstattzeichen durchsuchen."),
    permanent("Feinwerkbank", "Vorrang bei der Buchung für eine beleuchtete Feinwerkbank zum Normaltarif. Höchstens eine offene Reservierung pro Charakter. Ein Meister zeigt die beschädigte Stelle eines eigenen Scharniers."),
    adventure("Das stumme Scharnier", "Eine Meisterkraft prüft den Entwurf einer Schmuckschatulle für bis zu 2 Stunden kostenlos. Keine Zeitverkürzung oder automatische Erfolgszusage. Der Entwurf berücksichtigt auch eine beim Öffnen sichtbare Widmung."),
    once("Rezeptbuch · Zierbeschläge", "Ein verfügbares Fachbuch zum Thema „Zierbeschläge“ bis 120 GP kostenlos. Fabricate/KCTG erfordert weiterhin Buchstudium, Ausbildung, Werkzeug, Material und Zeit. Ein Kapitel behandelt bewegliche Zierstücke."),
  ],
  // Stablemasters' and Farriers' Guild
  'faction-stablemasters-and-farriers-guild': [
    permanent("Stallregister", "Freie Gastboxen und Futterpreise kostenlos einsehen. Die Liste meldet auch freie Plätze für lahmende Tiere."),
    permanent("Beschlagplatz", "Vorrang bei der Buchung für einen überdachten Beschlagplatz zum Normaltarif. Höchstens eine offene Reservierung pro Charakter. Ein Hufschmied prüft das letzte Hufeisen auf schiefen Abrieb."),
    adventure("Spur im Eisen", "Für bis zu drei Tage einen Satz Hufmesslehren im Wert von höchstens 15 GP kostenlos leihen. Danach zurückgeben, Schäden und Verlust ersetzen. Keine Werkzeugübung. Die Lehren helfen, zwei Hufabdrücke miteinander zu vergleichen."),
    once("Rezeptbuch · Hufpflege und Beschlag", "Ein verfügbares Fachbuch zum Thema „Hufpflege und Beschlag“ bis 90 GP kostenlos. Fabricate/KCTG erfordert weiterhin Buchstudium, Ausbildung, Werkzeug, Material und Zeit. Eine Bildfolge erklärt die Beurteilung abgenutzter Beschläge."),
  ],
  // Stationers' Guild
  'faction-stationers-guild': [
    permanent("Papierproben", "Das Musterbuch für Papier und Einbände kostenlos vor Ort nutzen. Wasserzeichen lassen sich einem Papiermacher zuordnen."),
    adventure("Bindepresse", "Eine Buchpresse für acht Stunden zur regulären Gebühr buchen. Lose Seiten können vor dem Pressen in die ursprüngliche Reihenfolge gebracht werden."),
    adventure("Papier aus einer Bütte", "10 % auf einen Einkauf nichtmagischer Rohstoffe aus dieser Auswahl: Papier, Pergament und Buchleinen. Höchstens 8 GP Ersparnis. Nicht mit anderen Rabatten kombinierbar. Die Bögen tragen auf Wunsch ein einheitliches Wasserzeichen der Werkstatt."),
    once("Rezeptbuch · Buchbinderei", "Ein verfügbares Fachbuch zum Thema „Buchbinderei“ bis 90 GP kostenlos. Fabricate/KCTG erfordert weiterhin Buchstudium, Ausbildung, Werkzeug, Material und Zeit. Ein Beispiel zeigt, wie Karten gefaltet eingebunden werden."),
  ],
  // Surveyors', Map-, and Chart-makers' Guild
  'faction-surveyors-map-and-chart-makers-guild': [
    permanent("Blattschnitt", "Das öffentliche Kartenverzeichnis samt Stand der letzten Vermessung kostenlos einsehen. Überholte Blätter werden für den Vergleich mit früheren Grenzverläufen angezeigt."),
    adventure("Kartentisch", "Einen beleuchteten Zeichentisch für acht Stunden zur regulären Gebühr reservieren. Eine Kartografin legt zwei Fassungen deckungsgleich übereinander."),
    adventure("Der fehlende Messpunkt", "Für bis zu drei Tage ein Vermessungsstativ im Wert von höchstens 25 GP kostenlos leihen. Danach zurückgeben, Schäden und Verlust ersetzen. Keine Werkzeugübung. Ein Peilprotokoll nennt den nächsten bekannten Festpunkt."),
    once("Weißer Fleck", "Bis 150 GP für belegte Materialkosten für eine neue Expeditionskarte. Die SL genehmigt das Vorhaben vor dem Einkauf. Nur Eigenkosten nach Rabatten zählen. Auf der fertigen Karte darf die Gruppe einen selbst erkundeten Weg benennen."),
  ],
  // Vintners', Distillers', and Brewers' Guild
  'faction-vintners-distillers-and-brewers-guild': [
    permanent("Erntekalender", "Erntetermine und Lieferlisten der angeschlossenen Höfe kostenlos einsehen. Der Kalender nennt auch die erste Möglichkeit zur Fassprobe."),
    adventure("Kellerplatz", "Einen Stellplatz für ein Fass für einen Tag zur regulären Gebühr buchen. Ein Kellermeister zeichnet die Temperatur während der Lagerung auf."),
    adventure("Probe vor dem Fest", "Für bis zu drei Tage eine Mostwaage im Wert von höchstens 15 GP kostenlos leihen. Danach zurückgeben, Schäden und Verlust ersetzen. Keine Werkzeugübung. Die Anzeige wird mit einer Vergleichsprobe aus dem Keller abgeglichen."),
    once("Rezeptbuch · Festtagsgetränke", "Ein verfügbares Fachbuch zum Thema „Festtagsgetränke“ bis 75 GP kostenlos. Fabricate/KCTG erfordert weiterhin Buchstudium, Ausbildung, Werkzeug, Material und Zeit. Ein Anhang stimmt Getränke auf die örtlichen Festtage ab."),
  ],
  // Wachsamer Orden der Magisten und Beschützer
  'watchful-order': [
    adventure("Zauber im Stadtgebiet", "Ein Mitglied bewertet einen Gegenstand mit Identify für 10 GP und nennt mögliche Auflagen für seinen Gebrauch in der Stadt. Komponenten stellst du selbst."),
    adventure("Registrierte Abschrift", "Eine verfügbare Schriftrolle des 1. Grades zum regulären Preis kaufen und ihre Herkunft für eine spätere Prüfung im Ordensbuch vermerken lassen."),
    adventure("Versuch unter Aufsicht", "Acht Stunden Laborzeit ohne Platzgebühr. Eine Aufsicht protokolliert einen Fehlversuch für spätere Nachfragen. Eigene Werkzeuge, Materialien und Buchrezepte erforderlich."),
    once("Stadtzauber", "Bis 250 GP für belegte Verbrauchsmaterialien eines genehmigten Experiments zur magischen Sicherheit eines Stadtviertels. Ergebnisse im Orden hinterlegen."),
  ],
  // Xanathar-Gilde
  'xanathar-guild': [
    permanent("Augen in den Gängen", "Am Treffpunkt der Gilde kannst du den letzten Bericht eines Spähers über einen benannten Tunnel einsehen. Die SL nennt Alter und Lücken des Berichts."),
    adventure("Was der Gaffer sah", "Ein Aufpasser gibt die letzte Beobachtung eines kleinen Augenkundschafters zu einer Person oder einem Gegenstand wieder. Ein Blickwinkel, keine lückenlose Verfolgung."),
    adventure("Waffenruhe im Untergrund", "Eine Zelle vermittelt ein einstündiges Treffen mit einem Unterweltkontakt auf neutralem Boden. Der Schutz endet beim Verlassen des Treffpunkts."),
    once("Eine Laune des Augenfürsten", "Ein Vertrauter trägt dem Gildenchef persönlich eine Bitte vor. Die SL bietet eine konkrete Gegenforderung für die Freigabe eines Gefangenen, Fundstücks oder Durchgangs an. Du kannst ablehnen."),
  ],
  // Zhentarim
  'zhentarim': [
    permanent("Der Name hinter der Schlange", "Ein Mittelsmann des Schwarzen Netzwerks nimmt unter deinem Decknamen eine versiegelte Nachricht entgegen. Nur ein laufender Kontakt, kein Klarnamenverzeichnis."),
    adventure("Wer zieht die Fäden?", "Ein Informant prüft binnen zwei Nächten, wem ein benannter Auftraggeber etwas schuldet. Die SL nennt eine belastbare Spur oder erklärt, an welcher Stelle die Spur abreißt."),
    adventure("Aus der Schusslinie", "Eine gefährdete Kontaktperson erhält für drei Nächte ein Versteck und eine neue Ansprechperson in einer anderen Zelle. Du erfährst über ein vereinbartes Zeichen, ob sie angekommen ist."),
    permanent("Schwarze Bürgschaft", "Du darfst für einen Außenseiter beim Schwarzen Netzwerk bürgen. Solange du für ihn einstehst, nimmt eine Zelle seine vertraulichen Gesuche an. Nur ein Schützling zugleich. Bei Verrat entscheidet die SL über die Folgen für deinen Ruf."),
  ],
  // Adarbrent
  'wiki-ddb5fcdf59d84e': [
    permanent("Handelskalender", "Öffentliche Abfahrtstermine und Frachttarife im Kontor kostenlos einsehen. Der Fahrplan zeigt den letzten Hafen mit einer Nachricht des Kapitäns."),
    adventure("Kapitänsbrief", "Ein kostenloses Empfehlungsschreiben an einen Kapitän für eine Handelsreise. Passage zum Normaltarif. Der Brief erlaubt eine Frage zur letzten Fahrt unter vier Augen."),
    adventure("Die verschwundene Kiste", "Ein Verwalter prüft eine Stunde kostenlos eine Ladeliste und markiert fehlende Lieferangaben. Bei einer Lücke wird der letzte quittierende Hafen genannt."),
    once("Handelsreise", "Bis 200 GP für belegte Frachtkosten einer genehmigten Handelsreise. Ein Handelspartner am Ziel bestätigt das Eintreffen der Fracht."),
  ],
  // Amcathra
  'wiki-a1b5d2ca947463': [
    permanent("Stallvorrecht", "Bevorzugte Reservierung einer Box zum regulären Preis. Auf Wunsch liegt die Box neben einem vertrauten Tier."),
    adventure("Reisepferd", "Ein Reitpferd für bis zu drei Tage kostenlos leihen, dann zurückgeben. Futter und Schäden trägt der Reiter. Ein Stallmeister wählt ein Pferd für das Gelände deiner Reise."),
    adventure("Etappenstall", "Bis 50 GP direkt an einen Stall für Futter und Unterbringung einer genehmigten Reise. Die Stallmeister koordinieren eine Rast vor dem schwierigsten Pass."),
    once("Patronage", "Bis 250 GP für belegte Transportkosten einer genehmigten Überlandexpedition. Die Expedition erhält einen festen Ansprechpartner für erschöpfte Tiere."),
  ],
  // Ammakyl
  'wiki-eb320d86852090': [
    permanent("Erntetafel", "Kostenlos die Liste lieferbarer Feldfrüchte und Abholtermine einsehen. Du kannst ein Feld einem Pächter zuordnen."),
    adventure("Hofkontakt", "Eine kostenlose Vorstellung bei einem landwirtschaftlichen Betrieb. Einkauf zum Hofpreis. Der Hof nennt den frühesten Termin für eine frische Lieferung."),
    adventure("Korn für schlechte Tage", "Für sieben Tage bis zu fünf Säcke Lebensmittel trocken und kostenlos einlagern. Ein Lagerhalter meldet erste Anzeichen von Verderb."),
    once("Hilfslieferung", "Bis 180 GP für belegte Lebensmittelkosten einer genehmigten Versorgungsaktion. Eine Dorfvertretung bestätigt, welche Höfe noch unversorgt sind."),
  ],
  // Belabranta
  'wiki-efc7d2b8ec23c5': [
    permanent("Tierregister", "Kostenlos die Sprechzeiten und Fachgebiete der Tierpfleger einsehen. Auch Pflegestellen für ungewöhnliche Reittiere sind erfasst."),
    adventure("Pflegerkontakt", "Eine kostenlose Vorstellung bei einem Tierpfleger samt 30 Minuten Beratung für ein Tier. Ein Pfleger benennt eine erkennbare Stressreaktion des Tiers."),
    adventure("Genesung im Gestüt", "Ein verletztes Reittier erhält zwei Nächte kostenlos Stall und Futter. Behandlung kostet extra. Ein Tierpfleger protokolliert Futteraufnahme und Verhalten."),
    once("Tierrettung", "Eine Fachkraft begleitet eine genehmigte Tierrettung bis zu drei Tage ohne Honorar. Reise und Unterkunft zahlt die Gruppe. Die Fachkraft bestimmt mit euch einen geeigneten Auswilderungsort."),
  ],
  // Church of Helm
  'faction-church-of-helm': [
    permanent("Wachkontakt", "Kostenloser Zugang zur Liste geprüfter Wachleute. Reguläre Löhne gelten. Jede Wache nennt ihre letzte abgeschlossene Schicht."),
    adventure("Schildwacht", "Eine Stunde kostenlose Beratung vor Ort mit schriftlicher Checkliste für eine Unterkunft. Der Berater bezeichnet die Stelle mit der längsten unbeobachteten Zeit."),
    adventure("Ungebrochene Siegel", "Ein versiegeltes Gepäckstück bis 50 Pfund für drei Tage kostenlos unter Aufsicht hinterlegen. Die Wache dokumentiert bei Rückgabe jede Veränderung am Siegel."),
    once("Gemeinsame Wacht", "Zwei Wachleute übernehmen für eine Nacht bis zu acht Stunden kostenlos die Aufsicht über ein genehmigtes Quartier. Der letzte Wachwechsel endet mit einem persönlichen Bericht an den Schutzbefohlenen."),
  ],
  // Church of Ilmater
  'faction-church-of-ilmater': [
    permanent("Sprechstunde", "Vorrang bei der Terminvergabe für ambulante Versorgung zum regulären Preis. Notfälle gehen vor. Du darfst deinen Termin einer mittellosen Person überlassen."),
    adventure("Barmherzige Hand", "Eine kostenlose Wundversorgung für bis zu drei Personen einschließlich Verbandsmaterial. Keine zusätzlichen Trefferpunkte. Die Versorgten bekommen auf Wunsch die Namen örtlicher Pflegefamilien."),
    adventure("Last eines anderen", "Ein Lesser Restoration für eine Person ohne Dienstgebühr. Komponenten stellt der Charakter. Ein Tempeldiener übernimmt die Begleitung bis zum nächsten Rastplatz."),
    once("Gemeinsame Hilfe", "Bis 200 GP für belegte Pflegekosten einer genehmigten Hilfsaktion zugunsten Verletzter. Die Versorgung kann auf mehrere Verletzte ohne eigenes Einkommen verteilt werden."),
  ],
  // Church of Tempus
  'faction-church-of-tempus': [
    permanent("Veteranenrunde", "Kostenlose Teilnahme an den wöchentlichen Erfahrungsberichten der Veteranen. Zwei Veteranen können denselben Feldzug aus gegensätzlichen Perspektiven erzählen."),
    adventure("Vor dem Einsatz", "Zwei Stunden angeleitetes Gruppentraining für bis zu sechs Personen kostenlos. Eigene Ausrüstung, keine neuen Fertigkeiten. Der Ausbilder lässt die Gruppe den Rückzug mit einem Verwundeten üben."),
    adventure("Nach dem letzten Horn", "Ein Veteran wertet eine Stunde lang kostenlos den Bericht einer gescheiterten Expedition aus und erstellt eine Liste offener Fragen. Der Veteran trennt Pech von Fehlentscheidungen anhand eures Berichts."),
    once("Ruf der Banner", "Bis 200 GP für belegte Transportkosten einer genehmigten Bergung von Verwundeten. Die Bergung darf ausdrücklich Verwundete beider Seiten einschließen."),
  ],
  // Church of Tymora
  'faction-church-of-tymora': [
    permanent("Glückssegen", "Kostenlose Teilnahme am morgendlichen Glücksritual ohne Regelwirkung. Ein Münzwurf bestimmt, welcher Pilger von einer überstandenen Gefahr erzählt."),
    adventure("Tempelhilfe", "Ein kostenloser Cure Wounds auf Grad 1 für eine Person. Komponenten stellt der Charakter. Ein Pilger erzählt von einem ähnlichen Wagnis und seinem Ausgang."),
    adventure("Das Glück kehrt zurück", "Ein kostenloser Lesser Restoration für eine Person. Komponenten stellt der Charakter. Der Genesene darf die nächste Mutprobe im Tempel bestimmen, Teilnahme freiwillig."),
    once("Großes Wagnis", "Bis 300 GP für Komponenten einer genehmigten Wiederbelebung. Restkosten und Zauberdienst trägt die Gruppe. Keine Erfolgsgarantie. Ein Priester sammelt vorab die Zusagen weiterer freiwilliger Spender, ohne Erfolgsgarantie."),
  ],
  // Church of Tyr
  'faction-church-of-tyr': [
    permanent("Rechtslesesaal", "Örtliche Verordnungen und Musterverträge kostenlos vor Ort einsehen. Verweise zeigen, welche ältere Regel durch einen neuen Erlass ersetzt wurde."),
    adventure("Die Gegenrede der Waage", "Eine kostenlose einstündige Beratung zur Vorbereitung einer Anhörung. Keine Immunität. Ein Rechtskundiger spielt die Gegenposition durch."),
    adventure("Aussage unter der Waage", "Ein neutraler Raum mit einem Schreiber für zwei Stunden inklusive einer kostenlosen Protokollabschrift. Die Zeugen erhalten Gelegenheit, eine falsch verstandene Aussage im Protokoll zu berichtigen."),
    once("Gewicht der Waage", "Ein Rechtsbeistand begleitet eine genehmigte Anhörung für höchstens einen Tag ohne Honorar. Gerichtsgebühren trägt der Charakter. Der Beistand legt nach dem Termin die verbleibenden Rechtswege dar."),
  ],
  // Church of Waukeen
  'faction-church-of-waukeen': [
    permanent("Marktkenntnis", "Kostenlose Einsicht in die aktuellen Preislisten für örtliche Handelswaren. Zwei Kaufpreise lassen sich einschließlich Transportkosten vergleichen."),
    adventure("Handelsfürsprache", "Eine persönliche Vorstellung bei einem passenden Großhändler ohne Vermittlungsgebühr. Reguläre Warenpreise. Der Händler nennt eine günstigere Bezugsquelle bei größerer Abnahme."),
    adventure("Gemeinsame Fracht", "5 % Rabatt auf einen Einkauf nichtmagischer Handelswaren, höchstens 15 GP Ersparnis. Nicht mit anderen Rabatten kombinierbar. Die Gilde schlüsselt den Einkauf auf Wunsch nach beteiligten Käufern auf."),
    once("Goldene Patronage", "Bis 250 GP für belegte Standgebühren und Frachtkosten eines genehmigten Handelsprojekts. Der Tempel vermittelt einen Standplatz neben einem ergänzenden Gewerbe."),
  ],
  // Crownsilver
  'faction-crownsilver': [
    permanent("Hofkalender", "Termine öffentlicher Audienzen in Cormyr kostenlos im Haus einsehen. Der Hof nennt die Stelle, an der Petitionen entgegengenommen werden."),
    adventure("Hofempfehlung", "Ein kostenloser Vorstellungsbrief an einen Hofkontakt in Cormyr. Keine Audienzgarantie. Ein Zeremonienmeister prüft die Anrede der Eingabe."),
    adventure("Vor dem ersten Hofgang", "Zwei Gäste übernachten zwei Nächte kostenlos im Gästequartier in Cormyr. Verpflegung zum Normaltarif. Ein Diener kündigt Änderungen der Audienzzeit am Gästezimmer an."),
    once("Schirmherrschaft", "Bis 250 GP für belegte Materialkosten eines genehmigten öffentlichen Vorhabens in Cormyr. Die Begünstigten können das Vorhaben bei der nächsten offenen Hofrunde vorstellen."),
  ],
  // Hhune
  'faction-hhune': [
    permanent("Salonsitz", "Vorrang bei der Anmeldung zu offenen Gesprächsrunden des Hauses. Reguläre Eintrittskosten. Der Salon veröffentlicht die Streitfrage vor dem Gespräch."),
    adventure("Gesandtenbrief", "Eine kostenlose Vorstellung bei einem verfügbaren Gesandten. Keine amtliche Stellung. Der Gesandte darf vorab eine vertrauliche Bedingung für das Treffen nennen."),
    adventure("Zwei Seiten eines Vertrags", "Ein neutraler Raum für sechs Personen mit zwei Stunden kostenloser Gesprächsleitung. Die Moderation hält eine gemeinsame und eine strittige Klausel fest."),
    once("Diplomatische Mission", "Bis 200 GP für belegte Reise- und Übernachtungskosten einer genehmigten Delegation. Ein neutraler Schreiber hinterlegt das Ergebnis für spätere Nachfragen."),
  ],
  // Phylund
  'wiki-a7da751ee6352a': [
    permanent("Feldnotizen", "Freigegebene Beobachtungsberichte über Wildtiere kostenlos vor Ort lesen. Sichtungen sind auch nach dem letzten bekannten Aufenthaltsort geordnet."),
    adventure("Naturkundiger Kontakt", "Eine kostenlose Vorstellung bei einem Wildniskundigen samt Auskunft zu einer Tierart. Der Naturkundige unterscheidet Paarungsverhalten von Warnsignalen."),
    adventure("Lager am Wildwechsel", "Zwei Zelte für höchstens sechs Personen sieben Tage kostenlos leihen. Danach zurückgeben, Verlust ersetzen. Ein Wildhüter schlägt einen Platz außerhalb der Zugroute vor."),
    once("Feldexpedition", "Bis 200 GP für belegte Reise- und Lagerkosten einer genehmigten Naturkundereise. Beobachtungen werden unter eurem Namen ins Feldbuch übernommen."),
  ],
  // Rosznar
  'wiki-d4b9503b3a8c70': [
    permanent("Gesellschaftskalender", "Termine öffentlicher Empfänge und deren Kleiderordnung kostenlos einsehen. Du kannst erfragen, welcher Gastgeber eine Empfehlung erwartet."),
    adventure("Geschäftsbrief", "Ein kostenloser Vorstellungsbrief an einen Handelspartner des Hauses. Der Brief nennt eine gemeinsame Verbindung als Gesprächseinstieg."),
    adventure("Fehltritt vor Publikum", "Eine Stunde kostenlose Vorbereitung für zwei Personen auf einen bestimmten Empfang. Die Probe enthält eine absichtliche Provokation, deren Auflösung anschließend besprochen wird."),
    once("Öffentliche Fürsprache", "Ein Vertreter stellt ein genehmigtes Anliegen bei einem Empfang bis zu zehn Minuten kostenlos vor. Keine Unterstützung der Gäste garantiert. Der Sprecher bittet öffentlich um einen Bürgen für das Anliegen."),
  ],
  // Thann
  'wiki-461d33b990106c': [
    permanent("Gasttafel", "Bevorzugte Tischreservierung für bis zu sechs Gäste zum regulären Preis. Der Wirt nennt einen Tisch abseits der großen Gesellschaft."),
    adventure("Gastgeberbrief", "Eine kostenlose Vorstellung bei einem Gastgeber für ein Handelsessen. Das Haus vermittelt einen Gast mit einem ergänzenden Handelsinteresse."),
    adventure("Blinde Probe", "Eine kostenlose Probe von drei verfügbaren Getränken für vier Gäste. Keine Flaschen zur Mitnahme. Eine verhüllte Flasche kann mit einer eigenen Probe verglichen werden."),
    once("Festbankett", "Bis 200 GP für belegte Bewirtungskosten eines genehmigten Handelsbanketts. Der Gastgeber plant die Tischordnung für eine Begegnung zweier Handelspartner."),
  ],
  // Truesilver
  'faction-truesilver': [
    permanent("Protokollarchiv", "Muster für diplomatische Korrespondenz kostenlos vor Ort einsehen. Das Archiv führt mehrere Übersetzungen derselben diplomatischen Wendung."),
    adventure("Delegationskontakt", "Eine kostenlose Vorstellung bei einem Mitglied einer Gastdelegation. Der Kontakt erklärt eine für Fremde missverständliche Geste."),
    adventure("Zwischen den Zeilen", "Zwei Stunden kostenloses Dolmetschen für ein Gespräch in einem verfügbaren Sprachenpaar. Der Dolmetscher notiert eine Formulierung, die in beiden Sprachen unterschiedlich verstanden wurde."),
    once("Gesandtschaft", "Ein Protokollführer begleitet eine genehmigte Delegation bis zu fünf Tage ohne Honorar. Reisekosten trägt die Gruppe. Das Protokoll kennzeichnet wörtliche Zusagen getrennt von Höflichkeitsformeln."),
  ],
  // Wands
  'wiki-a340aa1a788ee6': [
    permanent("Magierverzeichnis", "Die Liste verfügbarer Fachmagier samt Honoraren kostenlos im Haus einsehen. Die Liste nennt auch bekannte fachliche Streitpunkte der Lehrmeister."),
    adventure("Arkaner Kontakt", "Eine kostenlose Vorstellung bei einem Fachmagier mit 30 Minuten Beratung. Zauberdienste kosten extra. Der Magier benennt einen möglichen Gegenbeweis für eure These."),
    adventure("Zweite Lehrmeinung", "Zwei Gelehrte begutachten gemeinsam eine Stunde kostenlos einen Forschungsentwurf. Keine Zauberwirkung. Die beiden Gutachter halten getrennt fest, worin sie uneinig sind."),
    once("Gastforschung", "Bis 250 GP für belegte Honorare arkaner Fachleute eines genehmigten Projekts. Komponenten zahlt die Gruppe. Die Abschlussrunde findet mit einem von euch benannten Kritiker statt."),
  ],

  'faction-house-baenre': [
    permanent('Gastprotokoll', 'Die geltenden Besuchsformalitäten kostenlos bei einem Hauskontakt erfragen.'),
    adventure('Mittelsmann', 'Eine kostenlose Vorstellung bei einem gesprächsbereiten Unterhändler. Keine Zusage für einen Vertrag.'),
    adventure('Verhandlungssaal', 'Ein privater Raum für drei Parteien steht drei Stunden ohne Raummiete bereit. Keine Schutzgarantie.'),
    once('Hausgespräch', 'Ein bevollmächtigter Vertreter hört ein genehmigtes Anliegen eine Stunde ohne Gebühr an. Etwaige Gegenleistungen vorab mit der SL klären.'),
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
};
