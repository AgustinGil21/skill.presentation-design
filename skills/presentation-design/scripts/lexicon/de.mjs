export default [
  ['revolution(?:ieren|iert|[aä]re?[nrs]?)', 'Großspurig'], ['wegweisend(?:e[nrs]?)?|erstklassig(?:e[nrs]?)?|der n[aä]chsten generation', 'Lob ohne Beleg'], ['ganzheitliche[nrs]?|ma[sß]geschneiderte l[oö]sung(?:en)?|innovative l[oö]sung(?:en)?', 'Leere Kategorie: sagen, was es tut'],
  ['innovativ(?:e[nrs]?)?', 'Zeigen, was neu ist'], ['die zukunft (?:der|des)', 'Leerer Titel'], ['in der heutigen .{0,20}(?:welt|zeit)', 'Füllsatz'], ['auf (?:das|ein|die) n[aä]chste[ns]? (?:level|stufe)', 'Floskel'],
  ['(?:es ist )?nicht nur .{1,45}, sondern', 'Generierte Rhetorik'], ['vielen dank[!.]?(?= *$)|fragen[?](?= *$)', 'Ein Schluss, der nichts sagt'], ['synergien?|disruptiv(?:e[nrs]?)?', 'Jargon'],
];
export const basics = [['intuitiv(?:e[nrs]?)?|benutzerfreundlich(?:e[nrs]?)?|moderne[sr]? (?:oberfl[aä]che|design)', 'Sagen alle: an einer echten Aufgabe zeigen'], ['dark mode|dunkelmodus|auf jedem ger[aä]t', 'Bei jedem Produkt erwartet'], ['cloudbasiert(?:e[nrs]?)?|rund um die uhr', 'Erwartet: nur mit der Wirkung nennen']];
