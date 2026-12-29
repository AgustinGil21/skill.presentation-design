// The shape of a sentence that sounds like a slogan and not like a person: what a list of forbidden words cannot see.
// Works on form only, in any of the five languages. It suspects, it does not prove: people also write these sometimes.

// Words that say nothing about the subject, so repeating them is not an echo.
const COMMON = new Set(('your with that this have from when what more less they them their there than then into over para como cada todo toda todos todas cuando donde pero porque sobre entre hasta desde esta este esto ' +
  'esse essa isso quando onde mais menos pour dans avec vous nous plus moins quand votre notre sans oder und nicht eine einen dein deine ihre wenn mehr weniger').split(' '));
// Openers that repeat in ordinary speech: "de lunes a viernes, de 9 a 18", "the lights, the sound and the room".
const LIGHT = new Set('the a an of to in on at for and or el la los las un una de del al a en y o que se lo por con su sus tu tus o os as um uma do da dos das no na e em le les des du et ou der die das den dem ein eine im am zu mit'.split(' '));
const NEGATION = /^(?:no|not|never|without|nunca|sin|não|nunca|sem|pas|jamais|sans|nicht|kein[e]?|nie|ohne|it doesn'?t|it isn'?t)(?![\p{L}])/iu;
// A subordinate clause before the comma is ordinary grammar: "Si tenés uno de estos bancos, ya lo usás".
const SUBORDINATE = /^(?:if|when|while|before|after|once|since|because|although|with|in|si|cuando|mientras|antes|después|apenas|como|aunque|para|al|con|en|se|quando|enquanto|depois|embora|ao|com|em|quand|lorsque|avant|après|pour|avec|dans|wenn|während|bevor|nachdem|weil|mit|bei)(?![\p{L}])/iu;
const RANGE = /(?:^|, )(?:from .+ to |desde .+ hasta |desde .+ até |de .+ até |depuis .+ jusqu|du .+ au |von .+ bis |vom .+ bis )/iu;

const wordsOf = (text) => text.toLowerCase().match(/[\p{L}\d’']+/gu) ?? [];
const sentencesOf = (text) => text.split(/(?<=[.!?…])\s+/u).filter(Boolean);

function echo(text) {
  const halves = text.replace(/[.!?…]+$/u, '').split(', ');
  if (halves.length !== 2 || wordsOf(text).length > 14 || SUBORDINATE.test(text)) return null;
  const first = new Set(wordsOf(halves[0]).filter((w) => w.length > 3 && !COMMON.has(w)));
  return wordsOf(halves[1]).find((w) => first.has(w)) ?? null;
}

export function titleShapes(text) {
  const out = [];
  const again = echo(text);
  if (again) out.push(['echo', `"${again}" on both sides of the comma: a slogan. Say who does what`]);
  if (RANGE.test(text)) out.push(['range', 'From here to there: it sounds complete and tells nothing. Say what can be done']);
  const sentences = sentencesOf(text);
  if (sentences.length === 2 && NEGATION.test(sentences[1])) out.push(['contrast', 'One sentence, and another that denies: join them with "but", or keep the one that matters']);
  else if (sentences.length > 1 && sentences.every((s) => /[.]$/.test(s) && wordsOf(s).length <= 5)) out.push(['beats', 'Short beats with full stops: a slogan. Say it in one sentence']);
  else if (!out.length && sentences.length === 1 && /[^.]\.$/.test(text) && text.split(', ').length === 2 && !/ (?:y|e|and|or|et|ou|und|oder) /iu.test(text.split(', ')[1]) && wordsOf(text).length <= 12 && !SUBORDINATE.test(text)) out.push(['cadence', 'Two halves, a comma and a final full stop: the rhythm of an advertisement']);
  return out;
}

export function bodyShapes(text) {
  const out = [];
  for (const sentence of sentencesOf(text)) {
    const parts = sentence.split(/, (?:y |e |and |or |o |et |ou |und |oder )?| (?:y|e|and|or|et|ou|und|oder) /iu).map(wordsOf).filter((p) => p.length);
    for (let i = 1; i + 1 < parts.length; i++) {
      const opener = parts[i][0];
      if (LIGHT.has(opener) || opener !== parts[i + 1][0] || !parts[i - 1].includes(opener)) continue;
      out.push(['triad', `"${opener}…" three times in a row: say only the one that matters, or join them`, sentence]);
      break;
    }
  }
  const sentences = sentencesOf(text);
  for (let i = 0; i + 2 < sentences.length; i++) {
    if (!sentences.slice(i, i + 3).every((s) => /\.$/.test(s) && wordsOf(s).length <= 5 && wordsOf(s).length)) continue;
    out.push(['beats', 'Three very short sentences in a row: join them with "so", "because", "when"', sentences.slice(i, i + 3).join(' ')]);
    break;
  }
  return out;
}

// Shapes that are fine once and a tic when they repeat along the deck.
export function repeatedShape(text) {
  if (/^(?:\S+\. ){1,}\S+\.$/.test(text)) return 'short words with a full stop';
  if (/^(?:more|less|más|menos|mais|plus|mehr) .+, (?:more|less|más|menos|mais|moins|weniger) /i.test(text)) return 'more of this, less of that';
  if (/^[^:]{2,30}: /.test(text)) return 'label, colon, sentence';
  if (sentencesOf(text).length === 1 && text.split(', ').length === 2 && !SUBORDINATE.test(text)) return 'two halves with a comma';
  return null;
}
