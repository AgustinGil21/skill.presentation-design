// Prepares a temporary copy of a deck, beside the original so that its images and fonts still load, without the viewer
// and without hidden slides, and measures it inside Chrome.
import { randomBytes } from 'node:crypto';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export function canvasOf(html) {
  const read = (name) => html.match(new RegExp(`--canvas-${name}:\\s*([\\d.]+)(px|in|mm)`));
  const [w, h] = [read('w'), read('h')];
  if (!w || !h) throw new Error('No --canvas-w and --canvas-h: this file was not made with this skill.');
  const px = ([, value, unit]) => Math.round(Number(value) * { px: 1, in: 96, mm: 96 / 25.4 }[unit]);
  return { w: px(w), h: px(h), unit: w[2], written: `${w[1]}${w[2]} ${h[1]}${h[2]}` };
}

const stripViewer = (html) => html.replace(/<script id="viewer">[\s\S]*?<\/script>/, '');
const PREPARE = `for (const s of document.querySelectorAll('.slide[data-hidden]')) s.remove(); for (const i of document.images) i.loading = 'eager';`;

export async function withPage(file, work) {
  const source = readFileSync(file, 'utf8');
  const temporary = [];
  const write = ({ css = '', script = '' } = {}) => {
    const path = join(dirname(file), `.deck-${randomBytes(4).toString('hex')}.html`);
    temporary.push(path);
    const html = stripViewer(source);
    const end = html.lastIndexOf('</body>');
    writeFileSync(path, `${html.slice(0, end)}<style>${css}</style><script>${PREPARE}${script}</script>${html.slice(end)}`);
    return path;
  };
  try {
    return await work({ source, canvas: canvasOf(source), write });
  } finally {
    for (const path of temporary) rmSync(path, { force: true });
  }
}

export const onlySlide = (n) => `.slide:not(:nth-child(${n} of .slide)) { visibility: hidden !important; position: absolute !important; } .slide:nth-child(${n} of .slide) { position: absolute !important; inset: 0 auto auto 0; } body { overflow: hidden; } .slide * { animation: none !important; transition: none !important; }`;

// Runs `probe` (source of a function that returns JSON) in the page and gives back its result.
export async function measure(chrome, page, canvas, probe) {
  const path = page.write({ script: `document.fonts.ready.then(() => new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r)))).then(() => { const s = document.createElement('script'); s.type = 'application/json'; s.id = 'deck-probe'; s.textContent = JSON.stringify((${probe})()).replace(/</g, '\\\\u003c'); document.body.append(s); });` });
  const found = /<script type="application\/json" id="deck-probe">([\s\S]*?)<\/script>/;
  return JSON.parse((await chrome.dom(path, [canvas.w, canvas.h + 200], (text) => text.match(found)))[1]);
}
