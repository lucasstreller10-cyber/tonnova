// Tipp des Tages. Felder: Bereich | Bedingungen | Überschrift | Text | Aktion
// Bedingungen: t Trainingstag, r Ruhetag, m Muskelaufbau, k Kraft, a Abnehmen, f Fit, e Essen (bei ausgeblendetem Essen weglassen), w Winter, s Sommer, n Einsteiger
const DTIPS = `Training|t|Zwei im Tank lassen|Hör bei den meisten Sätzen auf, wenn noch ein bis zwei saubere Wiederholungen gingen. So wächst du und erholst dich schneller.
Training|t|Aufwärmsätze zählen|Mach vor der ersten schweren Übung zwei bis drei leichtere Sätze derselben Bewegung. Das bereitet genau die Muskeln vor, die du brauchst.
Training|t|Langsam ablassen|Lass das Gewicht etwa zwei Sekunden kontrolliert herunter. Der Muskel arbeitet auch auf dem Rückweg.
Training|t k|Pausen ernst nehmen|Bei schweren Sätzen sind drei Minuten Pause keine Faulheit. Du schaffst danach mehr Gewicht oder mehr Wiederholungen.
Training|t m|Voller Weg|Beweg das Gewicht über den ganzen Weg, den du sauber schaffst. Die gedehnte Position bringt beim Muskelaufbau viel.
Training|n|Technik vor Gewicht|Film einen Satz von der Seite. Du siehst sofort, ob Rücken und Knie so arbeiten, wie es sich anfühlt.
Training||Schreib es auf|Wer weiß, was letztes Mal ging, schafft heute eher etwas mehr. Tonnova zeigt dir den letzten Wert neben jedem Satz.
Training|t|Handy weg in der Pause|Nutz den Pausentimer statt Social Media. Das Training wird oft spürbar kürzer.
Training||Lieber kurz als gar nicht|Zwanzig Minuten an einem vollen Tag halten die Gewohnheit am Leben. Dafür gibt es den Knopf für andere Tage.|anders|Tag umbauen
Training|a|Kraft auch beim Abnehmen|Schwere Gewichte zeigen deinem Körper, dass er die Muskeln noch braucht. Ersetz sie nicht komplett durch Cardio.
Training|k|Eine Übung im Fokus|Wähl eine Grundübung, die du wirklich steigern willst, und mach sie frisch am Anfang der Einheit.
Cardio||Der Sprechtest|Bei lockerem Cardio solltest du ganze Sätze sprechen können. Klappt das nicht, bist du zu schnell.|cardio|Einheit starten
Cardio|f|Treppe statt Aufzug|Ein paar Stockwerke am Tag bringen deinen Puls hoch, ganz ohne Termin.
Cardio|r|Zehn Minuten nach dem Essen|Ein kurzer Spaziergang nach einer großen Mahlzeit hilft, den Blutzuckeranstieg zu dämpfen.
Cardio||Schritte sammeln|Telefoniere im Gehen. Ein langes Gespräch bringt schnell zwei- bis dreitausend Schritte.
Cardio|a|Bewegung im Alltag|Wer weniger isst, bewegt sich oft unbewusst weniger. Behalte deine Schritte im Blick, nicht nur das Training.
Erholung|r|Ruhetag heißt nicht Sofa|Lockeres Gehen oder zehn Minuten Mobility fühlen sich am nächsten Trainingstag gut an.|mob|Mobility starten
Erholung||Gleiche Zeit ins Bett|Eine regelmäßige Schlafenszeit hilft oft mehr als am Wochenende auszuschlafen.
Erholung||Kaffee mit Abstand|Koffein wirkt viele Stunden nach. Schläfst du schlecht ein, lass ihn nach dem Mittag weg.
Erholung|t|Muskelkater ist kein Maßstab|Ein gutes Training muss nicht wehtun. Steigerst du dich über Wochen, passt es.
Erholung||Kühl und dunkel schlafen|Ein kühles, dunkles Schlafzimmer macht das Einschlafen leichter. Probier etwa 18 Grad.
Erholung||Stress zählt mit|In harten Wochen darf das Training leichter sein. Dein Körper unterscheidet nicht zwischen Büro und Hantelbank.|anders|Tag umbauen
Mobility||Hüfte nach dem Sitzen|Nach einem langen Bürotag tut dem Hüftbeuger eine Minute Dehnung je Seite gut.|mob|Mobility starten
Mobility|t|Knöchel vor der Kniebeuge|Kommst du nicht tief? Oft bremst das Sprunggelenk. „Knie zur Wand“ zeigt es dir und hilft.
Mobility||Regelmäßig schlägt lang|Fünf Minuten an den meisten Tagen bringen mehr als eine Stunde alle paar Wochen.
Essen|e|Eiweiß verteilen|Iss bei jeder Hauptmahlzeit eine ordentliche Eiweißquelle. Das ist einfacher als abends alles aufzuholen.
Essen|e a|Erst Gemüse, dann der Rest|Füll den halben Teller mit Gemüse. Du isst mehr Menge bei weniger Kalorien und bleibst länger satt.
Essen|e a|Kalorien nicht trinken|Saft, Limo und süßer Kaffee machen kaum satt. Wasser, Tee und ungesüßter Kaffee sparen am leichtesten.
Essen|e m|Satt, aber zu wenig?|Nüsse, Olivenöl und Trockenfrüchte bringen beim Aufbau viel Energie auf kleinem Raum.
Essen|e t|Vor dem Training leicht|Eine Banane oder ein Brot mit Honig etwa eine Stunde vorher liegt nicht schwer im Magen.
Essen|e|Hülsenfrüchte zweimal pro Woche|Linsen, Bohnen und Kichererbsen liefern Eiweiß und Ballaststoffe und kosten wenig.|recipes|Rezepte ansehen
Essen|e|Vorkochen lohnt sich|Koch heute die doppelte Menge und stell die Hälfte schnell abgekühlt kalt. Morgen ist das Mittagessen fertig.
Essen|e|Tiefkühlgemüse ist gut|Es wird kurz nach der Ernte eingefroren und enthält viele Vitamine. Ideal für volle Wochen.
Essen|e|Öl abmessen|Ein Esslöffel Öl hat rund 90 kcal. Mit einem Löffel statt aus der Flasche behältst du den Überblick.
Essen|e|Was ist noch da?|Schau vor dem Einkauf in den Kühlschrank. Tonnova findet Rezepte zu dem, was du hast.|fridge|Kühlschrank öffnen
Essen|e a|Ein Tag macht nichts kaputt|Gestern mehr gegessen? Mach heute einfach normal weiter. Auf die Woche kommt es an.
Trinken||Ein Glas direkt nach dem Aufstehen|Stell dir abends Wasser ans Bett. So startest du mit dem ersten Glas in den Tag.
Trinken|t|Flasche ins Training|Trink über die Einheit verteilt. Bei einer normalen Stunde reicht Wasser völlig.
Trinken|s|Bei Hitze mehr|Schwitzt du viel, trink mehr und iss etwas Salziges dazu.
Dranbleiben||Feste Zeit, feste Tage|Plane Training wie einen Termin. Wer sich nicht jeden Tag neu entscheiden muss, geht öfter.|tagset|Trainingszeiten festlegen
Dranbleiben||Tasche am Abend packen|Liegt alles bereit, ist der schwerste Schritt schon geschafft.
Dranbleiben||Zusammen fällt es leichter|Verabrede dich oder gründe ein Team. Absagen fällt schwerer, wenn jemand mitzählt.|team|Trainingspartner
Dranbleiben|a|Woche statt Tag|Das Gewicht schwankt leicht um ein bis zwei Kilo, vor allem durch Wasser. Schau auf den Schnitt der Woche.
Dranbleiben||Nie zweimal auslassen|Ein verpasstes Training ist normal. Mach das nächste, dann bleibt es bei einer Ausnahme.
Training|sbb|Den Muskel spüren|Bei Isolationsübungen zählt Kontrolle mehr als Gewicht. Halte die stärkste Stelle kurz.
Training|sbb|Schwächen zuerst|Trainiere den Muskel, der zurückliegt, am Anfang der Einheit, solange du frisch bist.
Training|shy|Reihenfolge beim Hybrid|Erst Sprünge und Sprints, dann schwer, dann Volumen. Ausdauer am besten an einem anderen Tag oder danach.
Training|scal|Lieber sauber als viele|Fünf saubere Klimmzüge bringen dich weiter als zehn mit Schwung.
Training|scal|Skills frisch üben|Handstand und Krähe gehören an den Anfang. Müde lernt der Körper die Bewegung schlechter.
Training|sspr|Schnell heißt ausgeruht|Bei Sprüngen und Sprints ist lange Pause Pflicht. Wirst du langsamer, ist die Serie vorbei.
Training|sfus|Nordics schützen|Nordic Curls senken nachweislich das Risiko für Verletzungen am hinteren Oberschenkel. Bleib das ganze Jahr dran.
Cardio|shx|Gleichmäßig anlaufen|Beim Hyrox verlieren viele am Anfang Zeit, die sie nie wiederbekommen. Übe dein Tempo in den Intervallen.
Cardio|saus|Langsam wird schnell|Der größte Teil deiner Kilometer darf locker sein. Harte Einheiten wirken nur, wenn der Rest ruhig bleibt.
Essen|e saus|Verpflegung üben|Teste Gels, Riegel und Getränke in langen Einheiten. Am Wettkampftag kommt nichts Neues in den Magen.
Trinken|saus|Nach Durst trinken|Trink bei langen Einheiten regelmäßig kleine Schlucke. Zu viel reines Wasser über Stunden ist auch nicht gut.
Training|salt|Aufstehen ohne Hände|Steh ein paarmal am Tag ohne Hilfe der Arme vom Stuhl auf. Das hält die Beine alltagstauglich.
Mobility|salt|Zähneputzen auf einem Bein|Zweimal täglich zwei Minuten Gleichgewicht, mit dem Waschbecken in Reichweite.
Dranbleiben|sakt|An Gewohntes hängen|Verbinde Bewegung mit etwas Festem: nach dem Kaffee zehn Kniebeugen, nach dem Essen eine Runde um den Block.
Dranbleiben|srue|Position wechseln|Die beste Haltung ist die nächste. Steh im Büro alle 30 bis 45 Minuten kurz auf.
Dranbleiben|w|Tageslicht holen|Geh im Winter mittags kurz raus. Licht am Tag hilft deinem Schlafrhythmus.`.split('\n').map((l, i) => { const [k, c, t, b, a, al] = l.split('|'); return { i, k, c: c.split(' ').filter(Boolean), t, b, a, al }; });
// Reihenfolge fest gemischt: jeden Tag ein anderer, erst nach allen passenden beginnt es von vorn
const tipOk = (x, c) => x.c.every(k => c[k]);
function tipOf(date, c, skip = 0) { const l = DTIPS.filter(x => tipOk(x, c)).sort((a, b) => (a.i * 29 + 7) % 67 - (b.i * 29 + 7) % 67), n = Math.floor(Date.parse(date) / 864e5) + skip; return l[(n % l.length + l.length) % l.length]; }
function tipCtx() { const p = prof(), m = +today().slice(5, 7), tr = !!forecast(today()); return { t: tr, r: !tr && !!plan(), m: p.goal === 'muskel', k: p.goal === 'kraft', a: !p.quiet && (p.goal === 'abnehmen' || (p.aim && p.aim.kg < p.kg)), f: p.goal === 'fit', ...(k => ({ sbb: ['bodybuilding', 'hybrid'].includes(k), shy: k === 'hybrid', scal: k === 'calisthenics', sspr: ['athletik', 'fussball', 'ballsport', 'kampfsport', 'hybrid'].includes(k), sfus: ['fussball', 'ballsport'].includes(k), shx: k === 'hyrox', saus: ['marathon', 'laufen', 'triathlon', 'rad', 'hyrox'].includes(k), salt: k === 'alter', sakt: k === 'aktiv', srue: k === 'ruecken' }))(styKey(p)), e: !p.quiet, w: m > 10 || m < 3, s: m > 5 && m < 9, n: (D.main.trainopt?.lvl || plan()?.lvl || 1) === 1 }; }
const TIPA = { anders: () => A.anders({}), cardio: () => { S.tab = 'training'; S.train = 'cardio'; render(); }, mob: () => { S.tab = 'training'; S.train = 'mob'; render(); }, recipes: () => { S.tab = 'rezepte'; S.rec = 'rezepte'; render(); }, fridge: () => A.fridge(), tagset: () => A.tagset(), team: () => A.team() };
const tipMine = () => D.main.tips?.fav || [];
function tipCard() { const x = tipOf(today(), tipCtx(), S.tipn || 0), f = tipMine().includes(x.t); return `<section><div class="hd"><h2>Tipp des Tages</h2><button class="t" data-a="tipnext">Noch einer</button></div><div class="panel dtip"><div class="hd"><span class="s">${x.k}</span><button class="icb" style="margin:-12px" data-a="tipfav" data-t="${esc(x.t)}" aria-pressed="${f}" aria-label="Tipp merken">${ic('heart')}</button></div><h3>${x.t}</h3><p>${x.b}</p>${x.a && !(prof().quiet && ['fridge', 'recipes', 'team'].includes(x.a)) ? `<button class="t" style="min-height:36px" data-a="tipact" data-v="${x.a}">${x.al}</button>` : ''}${tipMine().length ? `<button class="t" style="min-height:36px" data-a="tiplist">Gemerkte Tipps (${tipMine().length})</button>` : ''}</div></section>`; }
A.tipnext = () => { S.tipn = (S.tipn || 0) + 1; render(1); }; A.tipact = d => TIPA[d.v]?.();
A.tipfav = d => { const l = [...tipMine()], i = l.indexOf(d.t); i < 0 ? l.unshift(d.t) : l.splice(i, 1); Store.put('main', 'tips', { fav: l }); render(1); if (sheet.open) l.length ? A.tiplist() : closeSheet(); };
A.tiplist = () => openSheet('Gemerkte Tipps', DTIPS.filter(x => tipMine().includes(x.t) && (!prof().quiet || !x.c.includes('e'))).map(x => `<div class="panel"><div class="hd"><h3>${x.t}</h3><button class="icb" data-a="tipfav" data-t="${esc(x.t)}" aria-pressed="true" aria-label="Nicht mehr merken">${ic('heart')}</button></div><p>${x.b}</p></div>`).join('') || '<p>Noch nichts gemerkt.</p>');
