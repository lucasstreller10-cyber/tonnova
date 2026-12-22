// Übungen, Muskelgruppen und Planvorlagen
const MUSCLES = {
  brust: 'Brust', ruecken: 'Rücken', schulter: 'Schultern', bizeps: 'Bizeps', trizeps: 'Trizeps',
  quad: 'Quadrizeps', hams: 'Beinbeuger', glutes: 'Gesäß', waden: 'Waden', bauch: 'Bauch'
};
const EQUIP = { lh: 'Langhantel', kh: 'Kurzhantel', ma: 'Maschine', ka: 'Kabelzug', kg: 'Körpergewicht' };

// [id, Name, Hauptmuskel, [Nebenmuskeln], Gerät, Steigerung in kg, Technikhinweis]
const EXERCISES = [
  ['bench', 'Bankdrücken', 'brust', ['trizeps', 'schulter'], 'lh', 2.5, 'Schulterblätter nach hinten unten ziehen, Füße fest am Boden. Stange zur unteren Brust führen, Unterarme bleiben senkrecht.'],
  ['incbench', 'Schrägbankdrücken', 'brust', ['schulter', 'trizeps'], 'lh', 2.5, 'Bank auf etwa 30 Grad. Stange zur oberen Brust ablassen, Handgelenke gerade halten.'],
  ['dbbench', 'Kurzhantel-Bankdrücken', 'brust', ['trizeps', 'schulter'], 'kh', 2, 'Hanteln bis auf Brusthöhe ablassen und oben nicht zusammenschlagen.'],
  ['incdb', 'Schrägbankdrücken Kurzhantel', 'brust', ['schulter', 'trizeps'], 'kh', 2, 'Bank auf 30 Grad, Ellenbogen etwa 45 Grad vom Körper. Tief dehnen, dann kontrolliert drücken.'],
  ['chestpress', 'Brustpresse', 'brust', ['trizeps', 'schulter'], 'ma', 2.5, 'Sitz so einstellen, dass die Griffe auf Brusthöhe liegen. Schultern bleiben hinten.'],
  ['fly', 'Kabel-Fliegende', 'brust', [], 'ka', 2.5, 'Ellenbogen leicht gebeugt fixieren und die Hände in einem weiten Bogen zusammenführen.'],
  ['pecdeck', 'Butterfly-Maschine', 'brust', [], 'ma', 2.5, 'Rücken an die Lehne, vorne kurz halten, langsam öffnen.'],
  ['dips', 'Dips', 'brust', ['trizeps', 'schulter'], 'kg', 2.5, 'Oberkörper leicht nach vorn neigen, bis der Oberarm etwa waagerecht ist.'],
  ['pushup', 'Liegestütze', 'brust', ['trizeps', 'schulter'], 'kg', 0, 'Körper bildet eine Linie. Hände etwas weiter als schulterbreit, Brust bis knapp über den Boden.'],
  ['decpush', 'Liegestütze Füße erhöht', 'brust', ['schulter', 'trizeps'], 'kg', 0, 'Füße auf Stuhl oder Bank. Rumpf anspannen, damit die Hüfte nicht durchhängt.'],

  ['deadlift', 'Kreuzheben', 'ruecken', ['glutes', 'hams'], 'lh', 5, 'Stange dicht am Schienbein, Rücken neutral. Boden wegdrücken, Hüfte und Schultern steigen gleichzeitig.'],
  ['row', 'Langhantelrudern', 'ruecken', ['bizeps'], 'lh', 2.5, 'Oberkörper stabil vorgebeugt, Stange zum Bauchnabel ziehen, ohne Schwung.'],
  ['pullup', 'Klimmzüge', 'ruecken', ['bizeps'], 'kg', 2.5, 'Aus dem vollen Hang starten, Brust Richtung Stange, Ellenbogen nach unten ziehen.'],
  ['chinup', 'Klimmzüge Untergriff', 'ruecken', ['bizeps'], 'kg', 2.5, 'Schulterbreiter Untergriff. Oben kurz halten, langsam ablassen.'],
  ['latpull', 'Latzug', 'ruecken', ['bizeps'], 'ka', 2.5, 'Stange zur oberen Brust ziehen, Oberkörper nur leicht zurücklehnen.'],
  ['cablerow', 'Rudern am Kabel', 'ruecken', ['bizeps'], 'ka', 2.5, 'Aufrecht sitzen, Griff zum Bauch, Schulterblätter am Ende zusammenziehen.'],
  ['dbrow', 'Einarmiges Rudern', 'ruecken', ['bizeps'], 'kh', 2, 'Hand auf der Bank abstützen, Hantel Richtung Hüfte ziehen.'],
  ['machrow', 'Rudermaschine sitzend', 'ruecken', ['bizeps'], 'ma', 2.5, 'Brust am Polster lassen und die Ellenbogen eng nach hinten führen.'],
  ['tbar', 'T-Bar-Rudern', 'ruecken', ['bizeps'], 'ma', 2.5, 'Brust raus, Rücken gerade, Griff zum Bauch ziehen.'],
  ['pullover', 'Überzüge am Kabel', 'ruecken', [], 'ka', 2.5, 'Arme fast gestreckt, Stange in einem Bogen zu den Oberschenkeln führen.'],
  ['invrow', 'Umgekehrtes Rudern', 'ruecken', ['bizeps'], 'kg', 0, 'Unter einer stabilen Stange oder Tischkante, Körper gerade, Brust zur Stange.'],
  ['superman', 'Superman', 'ruecken', ['glutes'], 'kg', 0, 'In Bauchlage Arme und Beine gleichzeitig anheben, zwei Sekunden halten.'],

  ['ohp', 'Schulterdrücken Langhantel', 'schulter', ['trizeps'], 'lh', 2.5, 'Gesäß und Bauch anspannen. Stange am Gesicht vorbei nach oben, Kopf danach leicht nach vorn.'],
  ['dbpress', 'Schulterdrücken Kurzhantel', 'schulter', ['trizeps'], 'kh', 2, 'Hanteln starten auf Ohrhöhe. Rücken nicht ins Hohlkreuz drücken.'],
  ['machpress', 'Schulterpresse Maschine', 'schulter', ['trizeps'], 'ma', 2.5, 'Rücken an die Lehne, Ellenbogen leicht vor dem Körper.'],
  ['lateral', 'Seitheben', 'schulter', [], 'kh', 1, 'Arme leicht gebeugt bis Schulterhöhe anheben, ohne Schwung.'],
  ['cablelat', 'Seitheben am Kabel', 'schulter', [], 'ka', 1.25, 'Kabel hinter oder vor dem Körper, bis Schulterhöhe ziehen.'],
  ['facepull', 'Face Pulls', 'schulter', ['ruecken'], 'ka', 2.5, 'Seil zur Stirn ziehen und die Hände am Ende nach außen drehen.'],
  ['reardelt', 'Reverse Fliegende', 'schulter', ['ruecken'], 'kh', 1, 'Oberkörper vorgebeugt, Arme seitlich öffnen, Schultern tief lassen.'],
  ['pike', 'Pike-Liegestütze', 'schulter', ['trizeps'], 'kg', 0, 'Hüfte hoch, Kopf senkt sich zwischen den Händen Richtung Boden.'],

  ['curl', 'Langhantel-Curls', 'bizeps', [], 'lh', 2.5, 'Ellenbogen bleiben am Körper, Oberkörper schwingt nicht mit.'],
  ['dbcurl', 'Kurzhantel-Curls', 'bizeps', [], 'kh', 1, 'Handfläche beim Hochgehen nach oben drehen, langsam ablassen.'],
  ['hammer', 'Hammercurls', 'bizeps', [], 'kh', 1, 'Daumen zeigen nach oben, Ellenbogen fest.'],
  ['cablecurl', 'Kabel-Curls', 'bizeps', [], 'ka', 2.5, 'Spannung auch unten halten, nicht ganz ablegen.'],
  ['preacher', 'Scott-Curls', 'bizeps', [], 'ma', 2.5, 'Oberarme liegen ganz auf dem Polster, unten nicht einrasten.'],
  ['pushdown', 'Trizepsdrücken am Kabel', 'trizeps', [], 'ka', 2.5, 'Ellenbogen am Körper fixieren, unten kurz strecken.'],
  ['overheadtri', 'Trizepsstrecken über Kopf', 'trizeps', [], 'ka', 2.5, 'Ellenbogen zeigen nach vorn, tief dehnen.'],
  ['skull', 'French Press', 'trizeps', [], 'lh', 2.5, 'Stange zur Stirn oder knapp dahinter ablassen, Oberarme bleiben stehen.'],
  ['dbtri', 'Trizepsstrecken Kurzhantel', 'trizeps', [], 'kh', 1, 'Hantel hinter dem Kopf ablassen, Ellenbogen eng halten.'],
  ['closepush', 'Enge Liegestütze', 'trizeps', ['brust'], 'kg', 0, 'Hände schulterbreit oder enger, Ellenbogen dicht am Körper.'],

  ['squat', 'Kniebeuge', 'quad', ['glutes'], 'lh', 5, 'Füße schulterbreit, Knie folgen den Zehen. Tief gehen, solange der Rücken neutral bleibt.'],
  ['frontsquat', 'Frontkniebeuge', 'quad', ['glutes'], 'lh', 2.5, 'Ellenbogen hoch, Oberkörper aufrecht, Gewicht auf dem ganzen Fuß.'],
  ['legpress', 'Beinpresse', 'quad', ['glutes'], 'ma', 5, 'Tief absenken, ohne dass sich das Becken vom Polster löst. Knie oben nicht durchdrücken.'],
  ['legext', 'Beinstrecker', 'quad', [], 'ma', 2.5, 'Oben eine Sekunde halten, langsam absenken.'],
  ['hack', 'Hackenschmidt-Kniebeuge', 'quad', ['glutes'], 'ma', 5, 'Rücken am Polster, Füße mittig, kontrolliert tief gehen.'],
  ['goblet', 'Goblet Squat', 'quad', ['glutes'], 'kh', 2, 'Hantel vor der Brust, Ellenbogen gehen zwischen die Knie.'],
  ['bss', 'Bulgarische Kniebeuge', 'quad', ['glutes'], 'kh', 2, 'Hinterer Fuß auf der Bank. Senkrecht absenken, Druck auf die vordere Ferse.'],
  ['lunge', 'Ausfallschritte', 'quad', ['glutes'], 'kh', 2, 'Großer Schritt, hinteres Knie Richtung Boden, Oberkörper aufrecht.'],
  ['bwsquat', 'Kniebeuge ohne Gewicht', 'quad', ['glutes'], 'kg', 0, 'Langsam absenken, unten kurz halten, zügig hoch.'],
  ['bwlunge', 'Ausfallschritte ohne Gewicht', 'quad', ['glutes'], 'kg', 0, 'Abwechselnd links und rechts, das vordere Knie bleibt über dem Fuß.'],
  ['rdl', 'Rumänisches Kreuzheben', 'hams', ['glutes', 'ruecken'], 'lh', 2.5, 'Hüfte nach hinten schieben, Knie leicht gebeugt, Stange bleibt an den Beinen.'],
  ['dbrdl', 'Rumänisches Kreuzheben Kurzhantel', 'hams', ['glutes', 'ruecken'], 'kh', 2, 'Hüfte nach hinten schieben, bis du die Dehnung im Beinbeuger spürst.'],
  ['legcurl', 'Beinbeuger sitzend', 'hams', [], 'ma', 2.5, 'Polster knapp über der Ferse, Bewegung langsam zurückführen.'],
  ['lyingcurl', 'Beinbeuger liegend', 'hams', ['waden'], 'ma', 2.5, 'Hüfte bleibt auf dem Polster.'],
  ['slidecurl', 'Beinbeuger mit Handtuch', 'hams', ['glutes'], 'kg', 0, 'In Rückenlage die Hüfte anheben, Fersen auf dem Handtuch heran- und wegschieben.'],
  ['hipthrust', 'Hip Thrust', 'glutes', ['hams'], 'lh', 5, 'Schulterblätter auf der Bank, oben Becken leicht nach hinten kippen und halten.'],
  ['glutebridge', 'Glute Bridge', 'glutes', ['hams'], 'kg', 0, 'Fersen in den Boden drücken, oben zwei Sekunden anspannen.'],
  ['abduct', 'Abduktor-Maschine', 'glutes', [], 'ma', 2.5, 'Knie gleichmäßig nach außen drücken, langsam zurück.'],
  ['calfstand', 'Wadenheben stehend', 'waden', [], 'ma', 5, 'Unten dehnen, oben eine Sekunde halten.'],
  ['calfsit', 'Wadenheben sitzend', 'waden', [], 'ma', 2.5, 'Volle Bewegung, nicht federn.'],
  ['calfbw', 'Wadenheben einbeinig', 'waden', [], 'kg', 0, 'An der Wand abstützen, Ferse unter Stufenhöhe absenken.'],

  ['plank', 'Unterarmstütz (Sekunden)', 'bauch', [], 'kg', 0, 'Körper gerade, Bauch und Gesäß fest. Trage bei den Wiederholungen die Sekunden ein.'],
  ['cablecrunch', 'Crunch am Kabel', 'bauch', [], 'ka', 2.5, 'Wirbelsäule einrollen, nicht nur in der Hüfte beugen.'],
  ['legraise', 'Hängendes Beinheben', 'bauch', [], 'kg', 0, 'Becken am Ende nach vorn kippen, ohne Schwung.'],
  ['crunch', 'Crunches', 'bauch', [], 'kg', 0, 'Unterer Rücken bleibt am Boden, Kinn weg von der Brust.'],
  ['deadbug', 'Dead Bug', 'bauch', [], 'kg', 0, 'Unterer Rücken bleibt am Boden, Arm und Gegenbein langsam strecken.']
].map(([id, name, m, sec, eq, inc, cue]) => ({ id, name, m, sec, eq, inc, cue }));

const CARDIO = ['Laufen', 'Radfahren', 'Gehen', 'Rudern', 'Crosstrainer', 'Schwimmen', 'Treppensteiger', 'Seilspringen', 'Laufband', 'Ergometer', 'Air Bike', 'SkiErg', 'Wandern', 'Nordic Walking', 'Boxen', 'Tanzen', 'Inlineskaten', 'Langlauf', 'Aqua-Jogging'];

// Trainingstage je Ausstattung: [Übung, Sätze, Wdh. von, Wdh. bis, Pause in Sekunden]
const DAYS = {
  gym: {
    push: ['Push', [['bench', 4, 6, 8, 150], ['incdb', 3, 8, 12, 120], ['dbpress', 3, 8, 12, 120], ['lateral', 3, 12, 15, 75], ['pushdown', 3, 10, 15, 75]]],
    pull: ['Pull', [['latpull', 4, 8, 12, 120], ['row', 3, 8, 10, 120], ['cablerow', 3, 10, 12, 90], ['facepull', 3, 12, 15, 75], ['dbcurl', 3, 10, 12, 75]]],
    legs: ['Beine', [['squat', 4, 6, 8, 180], ['rdl', 3, 8, 10, 150], ['legpress', 3, 10, 12, 120], ['legcurl', 4, 10, 12, 90], ['calfstand', 4, 10, 15, 60], ['cablecrunch', 3, 10, 15, 60]]],
    upA: ['Oberkörper A', [['bench', 4, 6, 8, 150], ['row', 4, 6, 10, 150], ['dbpress', 3, 8, 12, 120], ['latpull', 3, 8, 12, 120], ['pushdown', 3, 10, 15, 75], ['dbcurl', 3, 10, 12, 75]]],
    loA: ['Unterkörper A', [['squat', 4, 6, 8, 180], ['rdl', 3, 8, 10, 150], ['legext', 3, 10, 15, 90], ['calfstand', 4, 10, 15, 60], ['legraise', 3, 8, 15, 60]]],
    upB: ['Oberkörper B', [['incdb', 4, 8, 10, 120], ['pullup', 4, 5, 10, 150], ['machpress', 3, 8, 12, 120], ['cablerow', 3, 10, 12, 90], ['fly', 3, 12, 15, 75], ['lateral', 3, 12, 15, 75], ['hammer', 3, 10, 12, 75]]],
    loB: ['Unterkörper B', [['deadlift', 3, 4, 6, 180], ['legpress', 4, 8, 12, 120], ['legcurl', 4, 10, 12, 90], ['hipthrust', 3, 8, 12, 120], ['calfsit', 4, 12, 15, 60], ['cablecrunch', 3, 10, 15, 60]]],
    fullA: ['Ganzkörper A', [['squat', 3, 6, 8, 180], ['bench', 3, 6, 8, 150], ['cablerow', 3, 8, 12, 120], ['legcurl', 3, 10, 12, 90], ['lateral', 3, 12, 15, 75], ['plank', 3, 30, 60, 60]]],
    fullB: ['Ganzkörper B', [['rdl', 3, 8, 10, 150], ['incdb', 3, 8, 12, 120], ['latpull', 3, 8, 12, 120], ['legpress', 3, 10, 12, 120], ['dbcurl', 2, 10, 12, 75], ['pushdown', 2, 10, 15, 75]]],
    fullC: ['Ganzkörper C', [['legpress', 3, 8, 12, 150], ['chestpress', 3, 8, 12, 120], ['row', 3, 8, 10, 120], ['hipthrust', 3, 8, 12, 120], ['calfstand', 3, 10, 15, 60], ['cablecrunch', 3, 10, 15, 60]]]
  },
  kh: {
    upA: ['Oberkörper A', [['dbbench', 4, 8, 12, 120], ['dbrow', 4, 8, 12, 120], ['dbpress', 3, 8, 12, 120], ['reardelt', 3, 12, 15, 75], ['dbtri', 3, 10, 15, 75], ['dbcurl', 3, 10, 12, 75]]],
    loA: ['Unterkörper A', [['goblet', 4, 8, 12, 120], ['dbrdl', 4, 8, 12, 120], ['lunge', 3, 10, 12, 90], ['calfbw', 4, 12, 20, 60], ['deadbug', 3, 8, 12, 60]]],
    upB: ['Oberkörper B', [['incdb', 4, 8, 12, 120], ['dbrow', 4, 10, 15, 120], ['lateral', 4, 12, 15, 75], ['hammer', 3, 10, 12, 75], ['closepush', 3, 8, 15, 75]]],
    loB: ['Unterkörper B', [['bss', 4, 8, 12, 120], ['dbrdl', 3, 10, 12, 120], ['glutebridge', 3, 12, 20, 75], ['calfbw', 4, 12, 20, 60], ['plank', 3, 30, 60, 60]]],
    fullA: ['Ganzkörper A', [['goblet', 3, 8, 12, 120], ['dbbench', 3, 8, 12, 120], ['dbrow', 3, 8, 12, 120], ['dbrdl', 3, 10, 12, 120], ['lateral', 3, 12, 15, 75], ['plank', 3, 30, 60, 60]]],
    fullB: ['Ganzkörper B', [['dbrdl', 3, 8, 12, 120], ['incdb', 3, 8, 12, 120], ['dbrow', 3, 10, 12, 120], ['bss', 3, 8, 12, 120], ['dbtri', 2, 10, 15, 75], ['calfbw', 3, 12, 20, 60]]]
  },
  kg: {
    upA: ['Oberkörper A', [['pushup', 4, 8, 20, 90], ['invrow', 4, 6, 15, 90], ['pike', 3, 6, 12, 90], ['closepush', 3, 6, 15, 75], ['superman', 3, 10, 15, 60]]],
    loA: ['Unterkörper A', [['bwsquat', 4, 15, 25, 75], ['slidecurl', 3, 8, 15, 75], ['bwlunge', 3, 10, 20, 75], ['calfbw', 4, 12, 20, 60], ['plank', 3, 30, 60, 60]]],
    upB: ['Oberkörper B', [['decpush', 4, 6, 15, 90], ['pullup', 4, 3, 10, 120], ['pike', 3, 6, 12, 90], ['closepush', 3, 6, 15, 75], ['deadbug', 3, 8, 12, 60]]],
    loB: ['Unterkörper B', [['bwlunge', 4, 10, 20, 75], ['slidecurl', 4, 8, 15, 75], ['glutebridge', 3, 12, 25, 60], ['calfbw', 4, 12, 20, 60], ['crunch', 3, 12, 20, 60]]],
    fullA: ['Ganzkörper A', [['pushup', 3, 8, 20, 90], ['bwsquat', 3, 15, 25, 75], ['invrow', 3, 6, 15, 90], ['pike', 3, 6, 12, 90], ['glutebridge', 3, 12, 25, 60], ['plank', 3, 30, 60, 60]]],
    fullB: ['Ganzkörper B', [['decpush', 3, 6, 15, 90], ['bwlunge', 3, 10, 20, 75], ['pullup', 3, 3, 10, 120], ['slidecurl', 3, 8, 15, 75], ['deadbug', 3, 8, 12, 60]]]
  }
};

const TEMPLATES = [
  { id: 'gym-full2', name: 'Ganzkörper 2×', eq: 'gym', days: ['fullA', 'fullB'], why: 'Jeder Muskel zweimal pro Woche mit wenig Zeitaufwand.' },
  { id: 'gym-full3', name: 'Ganzkörper 3×', eq: 'gym', days: ['fullA', 'fullB', 'fullC'], why: 'Jeder Muskel mehrmals pro Woche, ideal zum Einstieg.' },
  { id: 'gym-ppl3', name: 'Push Pull Beine 3×', eq: 'gym', days: ['push', 'pull', 'legs'], why: 'Klare Aufteilung mit kurzen Einheiten.' },
  { id: 'gym-ul4', name: 'Ober- und Unterkörper 4×', eq: 'gym', days: ['upA', 'loA', 'upB', 'loB'], why: 'Jeder Muskel zweimal pro Woche mit genug Erholung.' },
  { id: 'gym-5', name: 'Ober-/Unterkörper plus Push Pull Beine 5×', eq: 'gym', days: ['upA', 'loA', 'push', 'pull', 'legs'], why: 'Viel Volumen, gut verteilt auf fünf Tage.' },
  { id: 'gym-ppl6', name: 'Push Pull Beine 6×', eq: 'gym', days: ['push', 'pull', 'legs', 'push', 'pull', 'legs'], why: 'Hohes Volumen für Erfahrene, ein Ruhetag pro Woche.' },
  { id: 'kh-full', name: 'Kurzhanteln Ganzkörper', eq: 'kh', days: ['fullA', 'fullB'], why: 'Alles mit Kurzhanteln und einer Bank.' },
  { id: 'kh-ul4', name: 'Kurzhanteln Ober- und Unterkörper', eq: 'kh', days: ['upA', 'loA', 'upB', 'loB'], why: 'Mehr Volumen pro Muskel, nur mit Kurzhanteln.' },
  { id: 'kg-full', name: 'Ohne Geräte Ganzkörper', eq: 'kg', days: ['fullA', 'fullB'], why: 'Überall machbar, nur mit deinem Körpergewicht.' },
  { id: 'kg-ul4', name: 'Ohne Geräte Ober- und Unterkörper', eq: 'kg', days: ['upA', 'loA', 'upB', 'loB'], why: 'Mehr Übungen pro Bereich, ohne Studio.' }
];
