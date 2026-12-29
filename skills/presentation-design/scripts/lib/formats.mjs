// The canvases. `unit` is how the size is written, `w` and `h` its value; `px` is the canvas in CSS pixels.
// `min` is the smallest type, in CSS pixels: `text` for what must be read, `note` for sources and legal lines.
const page = (unit, w, h) => ({ unit, w, h, px: [w, h].map((v) => Math.round(v * { px: 1, in: 96, mm: 96 / 25.4 }[unit])) });
const SCREEN = { text: 36, note: 24 };
const PHONE = { text: 40, note: 28 };
const PAPER = { text: 14, note: 11 };

export const FORMATS = {
  wide: { ...page('px', 1920, 1080), min: SCREEN, use: 'projector, video call, most screens (16:9)' },
  'wide-16-10': { ...page('px', 1920, 1200), min: SCREEN, use: 'laptops and some projectors (16:10)' },
  classic: { ...page('px', 1440, 1080), min: SCREEN, use: 'old projectors and tablets (4:3)' },
  letter: { ...page('in', 8.5, 11), min: PAPER, use: 'page to read or print, United States and part of Latin America' },
  'letter-landscape': { ...page('in', 11, 8.5), min: PAPER, use: 'deck to read or print, landscape' },
  a4: { ...page('mm', 210, 297), min: PAPER, use: 'page to read or print, most of the world' },
  'a4-landscape': { ...page('mm', 297, 210), min: PAPER, use: 'deck to read or print, landscape' },
  portrait: { ...page('px', 1080, 1350), min: PHONE, use: 'carousel for Instagram and LinkedIn (4:5)' },
  square: { ...page('px', 1080, 1080), min: PHONE, use: 'carousel or single post (1:1)' },
  story: { ...page('px', 1080, 1920), min: PHONE, use: 'phone, vertical: stories, reels, status (9:16)' },
};

// "wide", or a size such as 1600x900, 210x210mm, 13.333x7.5in.
export function readFormat(name) {
  if (FORMATS[name]) return { name, ...FORMATS[name] };
  const m = String(name).match(/^(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?)(px|in|mm)?$/);
  if (!m) return null;
  const size = page(m[3] ?? 'px', Number(m[1]), Number(m[2]));
  const min = size.unit !== 'px' ? PAPER : size.px[1] > size.px[0] ? PHONE : { text: Math.round((size.px[1] / 1080) * 36), note: Math.round((size.px[1] / 1080) * 24) };
  return { name: 'custom', ...size, min, use: 'custom' };
}

export const formatCss = (f) => `:root { --canvas-w: ${f.w}${f.unit}; --canvas-h: ${f.h}${f.unit}; }
@page { size: ${f.w}${f.unit} ${f.h}${f.unit}; margin: 0; }`;
