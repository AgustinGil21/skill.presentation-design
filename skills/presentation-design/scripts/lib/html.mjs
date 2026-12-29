// A small, forgiving HTML reader for email markup. It keeps source positions and understands the comments that matter
// in email: <!--[if mso]> … <![endif]--> (hidden from everyone but Outlook) and <!--[if !mso]><!--> … <!--<![endif]-->.

export const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const RAW = new Set(['style', 'script', 'title', 'textarea']);

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', zwnj: '\u200c', zwj: '\u200d', shy: '\u00ad', emsp: ' ', ensp: ' ', thinsp: ' ', middot: '·', mdash: '—', ndash: '–', hellip: '…', copy: '©', reg: '®', trade: '™', rarr: '→', larr: '←', times: '×', euro: '€', pound: '£', bull: '•', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };

export function decode(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, body) => {
    if (/^#x/i.test(body)) return String.fromCodePoint(parseInt(body.slice(2), 16));
    if (body[0] === '#') return String.fromCodePoint(Number(body.slice(1)));
    return ENTITIES[body.toLowerCase()] ?? whole;
  });
}

function parseAttributes(source) {
  const attrs = {};
  const pattern = /([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  for (const m of source.matchAll(pattern)) attrs[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? '');
  return attrs;
}

export function parseStyle(style = '') {
  const out = {};
  // Splits on semicolons that are not inside parentheses or quotes: url("data:…;base64") and font names stay whole.
  for (const part of style.match(/(?:[^;"'(]|"[^"]*"|'[^']*'|\((?:[^)"']|"[^"]*"|'[^']*')*\))+/g) ?? []) {
    const colon = part.indexOf(':');
    if (colon > 0) out[part.slice(0, colon).trim().toLowerCase()] = part.slice(colon + 1).trim();
  }
  return out;
}

export function tokenize(html) {
  const tokens = [];
  let i = 0;
  while (i < html.length) {
    if (html.startsWith('<!--', i)) {
      const end = html.indexOf('-->', i + 4);
      const stop = end === -1 ? html.length : end + 3;
      const text = html.slice(i, stop);
      const mso = /^<!--\[if\s+(?!!mso)[^\]]*\]>(?!<!)/i.test(text) && !/^<!--\[if[^\]]*\]><!-->$/i.test(text);
      tokens.push({ type: 'comment', index: i, end: stop, text, mso, closed: end !== -1 });
      i = stop;
      continue;
    }
    if (/^<[!?]/.test(html.slice(i, i + 2))) {
      const end = html.indexOf('>', i);
      const stop = end === -1 ? html.length : end + 1;
      tokens.push({ type: 'declaration', index: i, end: stop, text: html.slice(i, stop) });
      i = stop;
      continue;
    }
    const tag = /^<(\/?)([a-z][\w:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/i.exec(html.slice(i, i + 20000));
    if (tag) {
      const name = tag[2].toLowerCase();
      const stop = i + tag[0].length;
      if (tag[1]) tokens.push({ type: 'close', name, index: i, end: stop });
      else {
        tokens.push({ type: 'open', name, attrs: parseAttributes(tag[3].replace(/\/\s*$/, '')), index: i, end: stop, selfClosing: /\/\s*$/.test(tag[3]) });
        if (RAW.has(name)) {
          const close = html.toLowerCase().indexOf(`</${name}`, stop);
          const textEnd = close === -1 ? html.length : close;
          tokens.push({ type: 'text', raw: true, index: stop, end: textEnd, text: html.slice(stop, textEnd) });
          i = textEnd;
          continue;
        }
      }
      i = stop;
      continue;
    }
    let next = html.indexOf('<', i + 1);
    if (next === -1) next = html.length;
    tokens.push({ type: 'text', index: i, end: next, text: html.slice(i, next) });
    i = next;
  }
  return tokens;
}

// Builds a tree. `errors` lists tags that were never closed or closed without opening: Outlook and webmail handle
// those differently, so they matter more here than in a browser.
export function parse(html) {
  const root = { name: '#root', attrs: {}, style: {}, children: [], index: 0, end: html.length };
  const stack = [root];
  const errors = [];
  const comments = [];
  let doctype = null;
  for (const token of tokenize(html)) {
    const parent = stack.at(-1);
    if (token.type === 'comment') comments.push(token);
    else if (token.type === 'declaration') {
      if (/^<!doctype/i.test(token.text)) doctype = token.text;
    } else if (token.type === 'text') parent.children.push({ name: '#text', text: token.text, raw: token.raw, index: token.index, end: token.end, parent });
    else if (token.type === 'open') {
      const node = { name: token.name, attrs: token.attrs, style: parseStyle(token.attrs.style), children: [], index: token.index, openEnd: token.end, end: token.end, parent };
      parent.children.push(node);
      if (!VOID.has(token.name) && !token.selfClosing) stack.push(node);
    } else {
      const at = stack.findLastIndex((n) => n.name === token.name);
      if (at <= 0) errors.push({ index: token.index, message: `</${token.name}> closes nothing` });
      else {
        for (const open of stack.splice(at)) {
          open.end = token.end;
          if (open.name !== token.name) errors.push({ index: open.index, message: `<${open.name}> is not closed before </${token.name}>` });
        }
      }
    }
  }
  for (const open of stack.slice(1)) errors.push({ index: open.index, message: `<${open.name}> is never closed` });
  return { root, errors, comments, doctype };
}

export function* walk(node) {
  yield node;
  for (const child of node.children ?? []) yield* walk(child);
}

export function textOf(node) {
  if (node.name === '#text') return node.raw ? '' : decode(node.text);
  if (node.name === 'img') return node.attrs.alt ?? '';
  return (node.children ?? []).map(textOf).join('');
}

// True when the node or an ancestor is hidden inline (preheaders, mobile-only blocks).
export function isHidden(node) {
  for (let n = node; n; n = n.parent) if (/^none\b/.test(n.style?.display ?? '')) return true;
  return false;
}
