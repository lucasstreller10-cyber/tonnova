// Mobility und Cardio: weitere Übungen, Programme nach Zielen, Ausdauerformen und Wochenprogramme
// Übung|Name|Sekunden|je Seite|Bereiche|Hinweis
const MOVE2 = `hund|Herabschauender Hund|40|0|bein schulter|Hüfte nach hinten oben schieben, Rücken lang. Die Knie dürfen gebeugt sein, die Fersen wippen abwechselnd.
kobra|Kobra|35|0|ruecken brust|In Bauchlage die Brust sanft anheben. Das Becken bleibt liegen, die Schultern weg von den Ohren.
taube|Taube|40|1|huefte|Vorderes Schienbein quer ablegen, hinteres Bein lang. Dann den Oberkörper langsam nach vorn sinken lassen.
neunzig|90/90 Hüftwechsel|45|0|huefte|Im Sitzen die Knie gemeinsam von einer Seite zur anderen legen. Die Hände stützen hinten.
frosch|Frosch|40|0|huefte|Im Vierfüßlerstand die Knie weit öffnen und das Gesäß langsam nach hinten schieben.
seitneige|Seitneigung|30|1|ruecken|Einen Arm über den Kopf führen und lang zur Seite neigen. Beide Füße bleiben fest am Boden.
hueftheben|Hüftheben im Liegen|40|0|huefte ruecken|Fersen in den Boden drücken und die Hüfte heben, bis Knie, Hüfte und Schultern eine Linie bilden.
bruecke|Hohe Brücke|25|0|schulter ruecken|Nur für Geübte: Hände neben den Kopf, dann Hüfte und Brust nach oben drücken. Langsam wieder ablegen.
vorbeuge|Vorbeuge im Stehen|40|0|bein ruecken|Wirbel für Wirbel nach unten rollen und die Arme hängen lassen. Mit weichen Knien wieder aufrollen.
sitzvor|Vorbeuge im Sitzen|40|0|bein ruecken|Beine lang nach vorn, aus der Hüfte nach vorn lehnen. Der Rücken bleibt möglichst lang.
graetsche|Grätsche im Sitzen|40|0|bein huefte|Beine öffnen, soweit es bequem ist, und mit langem Rücken nach vorn wandern.
couch|Couch-Dehnung|40|1|huefte bein|Hinteres Knie nah an die Wand, Schienbein nach oben. Gesäß anspannen und langsam aufrichten.
halbspagat|Halber Spagat|40|1|bein|Aus dem Kniestand das vordere Bein strecken und mit langem Rücken nach vorn lehnen.
spagat|Spagat, gestützt|40|1|bein huefte|Mit den Händen am Boden abstützen und die Füße langsam auseinandergleiten lassen. Nie federn.
cossack|Seitliche Hocke|45|0|huefte bein|Breiter Stand. Das Gewicht im Wechsel auf ein Bein verlagern, das andere bleibt lang.
pendelseit|Beinpendel zur Seite|25|1|huefte|An der Wand festhalten und das Bein locker vor dem Körper hin und her schwingen.
hueftkreis|Hüftkreisen|30|0|huefte ruecken|Hände an die Hüfte und große, ruhige Kreise ziehen. Nach der Hälfte die Richtung wechseln.
querarm|Arm quer vor der Brust|30|1|schulter|Den Arm mit der anderen Hand sanft zur Brust ziehen. Die Schulter bleibt tief.
trizeps|Trizeps über Kopf|30|1|schulter|Eine Hand zwischen die Schulterblätter, mit der anderen den Ellbogen sanft nach hinten schieben.
handgelenk|Handgelenke lehnen|35|0|hand|Im Vierfüßlerstand die Hände flach aufsetzen und das Gewicht sanft vor und zurück verlagern.
welpe|Brust zum Boden|40|0|schulter brust|Knie unter der Hüfte, die Hände weit nach vorn wandern und die Brust sinken lassen.
faden|Nadel einfädeln|35|1|ruecken schulter|Im Vierfüßlerstand einen Arm unter dem Körper durchschieben, bis die Schulter den Boden berührt.
brustauf|Brust öffnen|30|0|brust schulter|Hände hinter dem Rücken verschränken, Arme strecken und die Brust heben.
kinn|Kinn zurückziehen|30|0|nacken|Den Kopf waagerecht nach hinten schieben, als würdest du ein Doppelkinn machen. Kurz halten und lösen.
zehen|Zehensitz|35|0|fuss|Auf die Fersen setzen, die Zehen sind aufgestellt. Nur so viel Gewicht, wie es angenehm ist.
wippen|Auf Zehen und Fersen wippen|30|0|fuss|Langsam auf die Zehenspitzen steigen und wieder absenken. Halte dich fest, wenn es wackelt.
einbein|Einbeinstand|30|1|gleich fuss|Auf einem Bein stehen und das andere Knie heben. Schwerer wird es mit geschlossenen Augen.
waage|Standwaage|25|1|gleich bein|Aus dem Stand nach vorn neigen und ein Bein nach hinten heben, bis beides fast waagerecht ist.
vogelhund|Arm und Bein strecken|35|1|gleich ruecken|Im Vierfüßlerstand einen Arm und das andere Bein lang machen. Der Rücken bleibt ruhig.
kaefer|Käfer|40|0|ruecken gleich|In Rückenlage im Wechsel einen Arm und das andere Bein absenken. Der untere Rücken bleibt am Boden.
sumo|Tiefe Sumohocke|40|0|huefte|Breiter Stand, Füße nach außen. Langsam tief gehen und die Knie mit den Händen nach außen schieben.
krokodil|Liegende Drehung|40|0|ruecken|In Rückenlage die gebeugten Knie im Wechsel zu beiden Seiten sinken lassen. Beide Schultern bleiben liegen.
baby|Glückliches Baby|40|0|huefte ruecken|In Rückenlage die Schienbeine greifen, Knie Richtung Achseln ziehen und sanft schaukeln.
rollruecken|Oberen Rücken rollen|45|0|rolle ruecken|Faszienrolle quer unter die Schulterblätter und langsam vor und zurück rollen. Nicht auf dem unteren Rücken rollen.
rollwade|Waden rollen|45|0|rolle bein|Waden auf die Rolle, mit den Händen abstützen und langsam vom Knöchel bis unters Knie rollen.
rollquad|Oberschenkel vorn rollen|45|0|rolle bein|Auf die Unterarme stützen und langsam von der Hüfte bis über das Knie rollen.
anfersen|Anfersen|30|0|bein dyn|Locker auf der Stelle, die Fersen im Wechsel zum Gesäß.
ausstreck|Ausfallschritt mit Strecken|40|0|huefte schulter dyn|Nach hinten in den Ausfallschritt und beide Arme lang nach oben. Danach die Seite wechseln.
atem|Bauchatmung|60|0|ruhe|Hände auf den Bauch. Vier Sekunden durch die Nase ein, sechs Sekunden aus.
beinwand|Beine an die Wand|60|0|ruhe bein|Auf den Rücken legen, die Beine lehnen an der Wand. Ganz loslassen und ruhig atmen.`;
// Programm|Gruppe|Name|Beschreibung|Übungen
const ROUT2 = `morgen|alltag|Guter Morgen|Sanft wach werden, noch vor dem Kaffee|katzekuh kind hund seitneige vorbeuge armkreis hueftkreis hocke
abend|alltag|Runterkommen am Abend|Ruhig dehnen und langsam atmen|kind krokodil baby vier falter beinwand atem
sitzen|alltag|Nach langem Sitzen|Hüfte strecken, Brust öffnen|hueftbeuger brustauf bws taube hueftheben katzekuh couch
sanft|alltag|Sanft im Stehen|Ohne Matte, mit Wand oder Stuhl zum Festhalten|hueftkreis kniehub wippen armkreis seitneige wade einbein tuer
erholung|alltag|Bei Muskelkater|Leicht bewegen, nichts erzwingen|katzekuh hueftkreis krokodil hund baby beinrueck beinwand
reise|alltag|Unterwegs|Im Stehen, passt auch auf den Rastplatz|nacken seitneige brustauf hueftkreis oberschenkel wade vorbeuge
nackens|koerper|Nacken und Schultern|Gegen das verspannte Gefühl nach dem Schreibtisch|kinn nacken armkreis querarm faden wandengel welpe
brust|koerper|Brust und oberer Rücken|Aufrechter stehen, leichter atmen|tuer brustauf bws faden kobra welpe wandengel
bein|koerper|Beinrückseite|Für alle, die beim Bücken ziehen spüren|beinrueck hund halbspagat vorbeuge sitzvor graetsche wade
fuss|koerper|Füße und Sprunggelenke|Sicherer stehen, tiefer hocken|wippen kniewand zehen wade einbein hocke
hand|koerper|Handgelenke und Arme|Vor Liegestützen, Handstand und nach viel Tippen|handgelenk querarm trizeps welpe armkreis
rolle|koerper|Mit der Faszienrolle|Beine und oberer Rücken, langsam rollen|rollwade rollquad rollruecken kind beinrueck
hockeziel|ziel|Tiefe Kniebeuge|Hüfte und Sprunggelenke für eine saubere, tiefe Hocke|kniewand sumo cossack hocke neunzig hueftbeuger frosch
zehenziel|ziel|Mit den Händen zum Boden|Beinrückseite und Rücken Schritt für Schritt länger|vorbeuge beinrueck halbspagat hund sitzvor waage
spagatziel|ziel|Spagat längs|Langer Weg, zwei bis vier Einheiten pro Woche|hueftbeuger halbspagat couch taube spagat beinrueck
graetschziel|ziel|Seitspagat|Leisten und Beininnenseiten öffnen|falter cossack frosch sumo graetsche neunzig
kopfziel|ziel|Arme frei über Kopf|Für Schulterdrücken und Handstand|welpe bws wandengel trizeps faden hund handgelenk
brueckziel|ziel|Die Brücke|Schultern, Hüfte und Rücken gemeinsam. Nur ohne Rückenbeschwerden|kobra hueftheben welpe couch handgelenk bruecke kind
gleich|ziel|Gleichgewicht|Ruhig stehen, sicher landen|einbein wippen waage vogelhund kniehub kaefer
haltung|ziel|Aufrechte Haltung|Beweglich oben, stabil in der Mitte|kinn wandengel brustauf vogelhund kaefer hueftheben bws
vorlauf|sport|Vor dem Laufen|Dynamisch, ohne langes Halten|kniehub anfersen pendel pendelseit ausstreck wippen
nachoben|sport|Nach dem Oberkörpertraining|Brust, Schultern, Arme|tuer querarm trizeps kind faden kobra
nachbein|sport|Nach dem Beintraining|Oberschenkel, Hüfte, Waden|oberschenkel taube beinrueck wade couch krokodil
rad|sport|Nach dem Radfahren|Hüfte strecken, Rücken entlasten|hueftbeuger couch kobra brustauf vier beinrueck nacken
schwimmen|sport|Für Schwimmer|Lange Schultern, bewegliche Füße|armkreis welpe querarm trizeps bws zehen hund
ball|sport|Für Fußball und Ballsport|Leisten, Hüfte und Sprunggelenke|cossack pendelseit ausstreck frosch kniewand waage anfersen
schlag|sport|Für Tennis, Golf und Werfen|Drehung im Rücken, freie Schultern|drehschritt bws faden querarm seitneige krokodil pendelseit
kampf|sport|Für Kampfsport|Hohe Beine, offene Hüfte|pendel pendelseit cossack neunzig spagat graetsche taube
berg|sport|Nach dem Wandern|Waden, Oberschenkel und Füße|wade oberschenkel vier zehen beinrueck knieb beinwand`;
const MGROUP = { koerper: 'Körperbereich', ziel: 'Ziele', alltag: 'Alltag', sport: 'Sport' };
const MAREA = { huefte: 'Hüfte', bein: 'Beine', ruecken: 'Rücken', schulter: 'Schultern', brust: 'Brust', nacken: 'Nacken', fuss: 'Füße', hand: 'Hände', gleich: 'Gleichgewicht', rolle: 'Faszienrolle', ruhe: 'Ruhe', dyn: 'Dynamisch' };
const MAREA1 = { armkreis: 'schulter dyn', katzekuh: 'ruecken', drehschritt: 'huefte ruecken dyn', pendel: 'huefte bein dyn', wandengel: 'schulter ruecken', hocke: 'huefte fuss', raupe: 'bein schulter dyn', kniewand: 'fuss', kniehub: 'huefte dyn', hueftbeuger: 'huefte', vier: 'huefte', beinrueck: 'bein', oberschenkel: 'bein', wade: 'bein fuss', tuer: 'brust schulter', kind: 'ruecken ruhe', bws: 'ruecken brust', nacken: 'nacken', knieb: 'ruecken', falter: 'huefte' };
// Beweglichkeits-Check: Name, Einheit, gut ab, so geht es, Programm, Richtung (1: mehr ist besser)
const MTEST = {
  boden: ['Vorbeuge', 'cm', 0, 'Beine gestreckt nach vorn beugen. Miss den Abstand von den Fingerspitzen zum Boden. Berührst du ihn, trägst du 0 ein.', 'zehenziel', -1],
  wand: ['Sprunggelenk', 'cm', 10, 'Knie berührt die Wand, die Ferse bleibt am Boden. Wie weit ist dein großer Zeh von der Wand weg? Nimm die schlechtere Seite.', 'fuss', 1],
  kratz: ['Schultern', 'cm', 5, 'Eine Hand von oben, eine von unten auf den Rücken. Miss den Abstand der Fingerspitzen. Berühren sie sich, trägst du 0 ein. Nimm die schlechtere Seite.', 'kopfziel', -1],
  hock: ['Tiefe Hocke', 's', 60, 'Wie lange bleibst du ruhig in der tiefen Hocke, mit den Fersen am Boden? Höchstens zwei Minuten.', 'hockeziel', 1],
  bein: ['Einbeinstand', 's', 30, 'Stoppe die Zeit auf einem Bein, Augen offen, höchstens eine Minute. Stell dich neben eine Wand. Nimm die schlechtere Seite.', 'gleich', 1]
};

/* Ausdauer: [Name, Zusatz im Titel, Beschreibung] */
const CMODE2 = {
  regen: ['Erholung', 'ganz leicht', 'Sehr ruhig, damit du dich nach harten Tagen erholst.'],
  steiger: ['Steigerung', 'gesteigert', 'Ruhig beginnen, in der Mitte zügiger, am Ende schnell.'],
  fartlek: ['Fahrtspiel', 'Fahrtspiel', 'Tempo spielerisch wechseln, mal kurz, mal länger.'],
  pyramide: ['Pyramide', 'Pyramide', 'Die zügigen Abschnitte werden erst länger, dann wieder kürzer.'],
  schwelle: ['Schwelle', 'Schwelle', 'Lange zügige Blöcke mit kurzer Pause. So hältst du ein hohes Tempo länger durch.'],
  berg: ['Berge', 'am Berg', 'Kurze, kräftige Anstiege, locker zurück. Drinnen stellst du Steigung oder Widerstand höher.'],
  vier: ['4 × 4 Minuten', '4 × 4', 'Vier Minuten hart, drei Minuten locker, viermal. Gut erforscht, um die maximale Sauerstoffaufnahme zu steigern.'],
  dreissig: ['30/30', '30/30', '30 Sekunden schnell, 30 Sekunden locker, in zwei Blöcken.'],
  zwanzig: ['10-20-30', '10-20-30', '30 Sekunden locker, 20 zügig, 10 schnell. Fünfmal am Stück, dann Pause.'],
  tabata: ['Tabata', 'Tabata', '20 Sekunden alles geben, 10 Sekunden Pause, achtmal. Kurz und sehr hart.'],
  zirkel: ['Cardio ohne Geräte', 'Zirkel', 'Bewegungen mit dem eigenen Körper im Wechsel, im Wohnzimmer machbar.'],
  test: ['12-Minuten-Test', '12-Minuten-Test', 'So weit wie möglich in zwölf Minuten. Aus der Strecke schätzt Tonnova deine Ausdauer.']
};
const CGOAL = {
  start: ['Einstieg', 'gehlauf locker regen zirkel'], basis: ['Mehr Ausdauer', 'locker lang steiger fartlek tempo'], tempo: ['Schneller werden', 'schwelle pyramide intervall berg sprint fartlek test'], herz: ['Herz und Lunge', 'vier dreissig intervall schwelle stationen'], kurz: ['Wenig Zeit', 'zwanzig dreissig tabata zirkel sprint'], ruhe: ['Erholen', 'regen locker'], eigen: ['Selbst einstellen', 'eigen']
};
// Welche Sportart passt nicht zu welcher Form
const CNOT = { Schwimmen: 'gehlauf berg tabata zirkel test stationen sprint zwanzig', Gehen: 'gehlauf sprint tabata zwanzig dreissig test stationen', Wandern: 'gehlauf sprint tabata zwanzig dreissig test stationen vier', 'Nordic Walking': 'gehlauf sprint tabata zwanzig dreissig test stationen', Laufband: 'fartlek stationen', Seilspringen: 'gehlauf berg test lang schwelle stationen', Tanzen: 'gehlauf berg test stationen sprint', 'Aqua-Jogging': 'gehlauf berg test stationen sprint' };
const CTIP = {
  Laufen: 'Kurze, schnelle Schritte schonen die Knie.', Laufband: 'Ein Prozent Steigung kommt dem Laufen draußen nahe. Bei schnellen Wechseln hilft der Griff zur Pausentaste.', Radfahren: 'Tritt leicht und schnell, etwa 80 bis 95 Umdrehungen pro Minute.', Ergometer: 'Sattel so hoch, dass das Knie unten leicht gebeugt bleibt.', Gehen: 'Arme mitnehmen und so zügig gehen, dass du etwas tiefer atmest.', Wandern: 'Bergab kleine Schritte. Nimm Wasser und eine Jacke mit.', 'Nordic Walking': 'Stöcke schräg nach hinten einsetzen und kräftig abdrücken.', Rudern: 'Erst die Beine, dann der Rücken, dann die Arme. 20 bis 26 Züge pro Minute reichen meistens.', Crosstrainer: 'Aufrecht bleiben und an den Griffen auch ziehen und drücken.', Schwimmen: 'Merk dir den Ablauf vorher, das Handy bleibt am Beckenrand.', Treppensteiger: 'Den ganzen Fuß aufsetzen und dich nicht auf die Griffe stützen.', Seilspringen: 'Nur wenige Zentimeter hoch springen, das Seil kommt aus dem Handgelenk.', SkiErg: 'Mit dem ganzen Oberkörper ziehen, nicht nur mit den Armen.', 'Air Bike': 'Arme und Beine teilen sich die Arbeit. Langsam steigern, es wird schnell hart.', Inlineskaten: 'Schoner und Helm tragen. Harte Abschnitte nur auf freier Strecke.', Langlauf: 'Ganz in den Schritt gleiten lassen, bevor der nächste kommt.', Tanzen: 'Such dir Musik im passenden Tempo.', Boxen: 'Hände oben, nach jedem Schlag zurück zum Kinn.', 'Aqua-Jogging': 'Mit Auftriebsgurt im tiefen Wasser, der Oberkörper bleibt aufrecht.'
};
const ZIRKEL = [['Hampelmann', 'Leise landen. Ohne Springen gehst du zur Seite.'], ['Kniehub im Laufen', 'Knie bis Hüfthöhe, Arme mitnehmen.'], ['Bergsteiger', 'Hände unter den Schultern, Knie im Wechsel nach vorn.'], ['Schattenboxen', 'Locker auf den Füßen bleiben, schnelle gerade Schläge.'], ['Skater-Sprünge', 'Seitlich von Bein zu Bein, weich landen.'], ['Schnelle Kniebeugen', 'Fersen am Boden, Brust aufrecht.'], ['Anfersen im Laufen', 'Fersen zum Gesäß, kurze schnelle Schritte.'], ['Burpees ohne Sprung', 'Mit den Füßen nach hinten gehen, wieder vor und aufrichten.']];
// Wochenprogramme. ses(Woche ab 0, Einheit ab 0) liefert die Einheit
const R5 = [[60, 90, 8], [90, 120, 6], [120, 120, 6], [180, 120, 5], [300, 150, 4], [480, 150, 3], [720, 120, 2], [1500, 0, 1], [1800, 0, 1]], SES = (mode, min, x = {}) => ({ mode, min, ...x });
const CPROG = {
  null5: { n: 'Von null auf 5 Kilometer', d: 'Gehen und Laufen im Wechsel, bis du 30 Minuten am Stück läufst. Das sind für viele vier bis fünf Kilometer', wk: 9, per: 3, sport: 'Laufen', goal: 'Einstieg', ses: w => { const [on, off, rounds] = R5[w]; return SES('gehlauf', 30, { on, off, rounds }); } },
  wieder: { n: 'Zurück nach der Pause', d: 'Vier ruhige Wochen, um wieder reinzukommen', wk: 4, per: 3, goal: 'Einstieg', any: 1, ses: (w, i) => SES(i === 1 && w > 1 ? 'steiger' : 'locker', [20, 25, 30, 35][w]) },
  gehen: { n: '150 Minuten pro Woche', d: 'Zügig gehen, bis du die empfohlene Wochenmenge der WHO erreichst', wk: 6, per: 5, sport: 'Gehen', goal: 'Einstieg', ses: w => SES('locker', [15, 20, 20, 25, 25, 30][w]) },
  basis: { n: 'Ausdauer von Grund auf', d: 'Viel Ruhiges, jede Woche etwas mehr, jede vierte leichter', wk: 8, per: 3, goal: 'Ausdauer', any: 1, ses: (w, i) => SES(i === 1 ? 'steiger' : 'locker', Math.round([30, 30, 40][i] * [1, 1.1, 1.2, .9, 1.25, 1.35, 1.5, 1][w] / 5) * 5) },
  zehn: { n: 'Von 5 auf 10 Kilometer', d: 'Ein langer, ein zügiger und ein lockerer Lauf pro Woche', wk: 8, per: 3, sport: 'Laufen', goal: 'Ausdauer', ses: (w, i) => i === 0 ? SES('locker', 35) : i === 1 ? SES(w % 2 ? 'schwelle' : 'fartlek', w > 3 ? 45 : 35) : SES('locker', [40, 45, 50, 40, 55, 60, 65, 40][w], { name: 'Langer Lauf' }) },
  fuenf: { n: '5 Kilometer schneller', d: 'Für alle, die 5 km schon schaffen und eine neue Zeit wollen', wk: 8, per: 3, sport: 'Laufen', goal: 'Tempo', ses: (w, i) => i === 0 ? SES(['pyramide', 'vier', 'intervall', 'fartlek'][w % 4], 38) : i === 1 ? (w === 7 ? SES('regen', 25) : SES(w % 2 ? 'schwelle' : 'tempo', 40)) : SES('locker', [45, 50, 55, 40, 55, 60, 50, 30][w], { name: 'Langer Lauf' }) },
  puste: { n: 'Mehr Puste in 8 Wochen', d: 'Zwei harte und eine ruhige Einheit pro Woche für Herz und Lunge', wk: 8, per: 3, goal: 'Tempo', any: 1, ses: (w, i) => i === 1 ? SES('locker', 40) : i === 0 ? SES(w < 2 ? 'dreissig' : 'vier', 30) : SES(w % 4 === 3 ? 'steiger' : 'dreissig', 30) },
  rad: { n: 'Zwei Stunden auf dem Rad', d: 'Deine lange Ausfahrt wächst von 50 auf 120 Minuten', wk: 8, per: 3, sport: 'Radfahren', goal: 'Ausdauer', ses: (w, i) => i === 0 ? SES('locker', 45) : i === 1 ? SES(w % 2 ? 'schwelle' : 'berg', 45) : SES('locker', [50, 60, 70, 55, 80, 95, 105, 120][w], { name: 'Lange Ausfahrt' }) },
  schwimm: { n: '30 Minuten am Stück schwimmen', d: 'Die Abschnitte werden länger, die Pausen kürzer', wk: 6, per: 2, sport: 'Schwimmen', goal: 'Ausdauer', ses: w => { const [on, off, rounds] = [[60, 60, 10], [120, 60, 7], [240, 60, 5], [420, 60, 3], [720, 90, 2], [1800, 0, 1]][w]; return SES('eigen', 30, { on, off, rounds, name: 'Schwimmen', easy: 1 }); } },
  seil: { n: 'Zehn Minuten Seilspringen', d: 'Vom Stolpern zum Durchhalten', wk: 6, per: 3, sport: 'Seilspringen', goal: 'Einstieg', ses: w => { const [on, off, rounds] = [[20, 40, 10], [30, 30, 12], [60, 45, 8], [120, 60, 5], [240, 60, 3], [600, 0, 1]][w]; return SES('eigen', 20, { on, off, rounds, name: 'Seilspringen', easy: 1 }); } },
  zuhause: { n: 'Fit ohne Geräte', d: 'Kurze Zirkel im Wohnzimmer, sechs Wochen lang', wk: 6, per: 3, sport: 'Zu Hause', goal: 'Einstieg', ses: (w, i) => SES('zirkel', [12, 15, 15, 18, 20, 24][w] - (i === 1 ? 2 : 0)) }
};
