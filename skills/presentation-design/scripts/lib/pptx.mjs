// Builds a .pptx: each slide is a picture of its drawing with the text on top as real, editable text boxes, plus the
// notes. Shapes, charts and tables stay in the picture: they are changed in the HTML and exported again.
import { zip } from './zip.mjs';

const NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const xml = (text) => String(text).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rels = (list) => `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.map(([id, type, target]) => `<Relationship Id="${id}" Type="${REL}/${type}" Target="${target}"/>`).join('')}</Relationships>`;
const GROUP = '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
const MAP = '<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>';

export function hex(color) {
  const m = String(color).match(/rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[,/ ]+([\d.]+))?/);
  if (!m) return { rgb: '000000', alpha: 1 };
  return { rgb: [m[1], m[2], m[3]].map((v) => Math.round(Number(v)).toString(16).padStart(2, '0')).join('').toUpperCase(), alpha: m[4] === undefined ? 1 : Number(m[4]) };
}

function theme({ fonts, colors }) {
  const pick = (i, other) => colors[i] ?? other;
  const names = ['dk1', 'lt1', 'dk2', 'lt2', 'accent1', 'accent2', 'accent3', 'accent4', 'accent5', 'accent6', 'hlink', 'folHlink'];
  const values = [pick(1, '1A1A1A'), pick(0, 'FFFFFF'), pick(1, '1A1A1A'), pick(0, 'FFFFFF'), ...Array.from({ length: 6 }, (_, i) => pick(i + 2, pick(2, '555555'))), pick(2, '555555'), pick(2, '555555')];
  const fill = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>';
  return `${HEAD}<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Deck"><a:themeElements><a:clrScheme name="Deck">${names.map((n, i) => `<a:${n}><a:srgbClr val="${values[i]}"/></a:${n}>`).join('')}</a:clrScheme><a:fontScheme name="Deck"><a:majorFont><a:latin typeface="${xml(fonts[0])}"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="${xml(fonts[1])}"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="Deck"><a:fillStyleLst>${fill.repeat(3)}</a:fillStyleLst><a:lnStyleLst>${`<a:ln w="9525">${fill}</a:ln>`.repeat(3)}</a:lnStyleLst><a:effectStyleLst>${'<a:effectStyle><a:effectLst/></a:effectStyle>'.repeat(3)}</a:effectStyleLst><a:bgFillStyleLst>${fill.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`;
}

function textBox(box, id, emu, lang) {
  const pt = (px) => Math.max(100, Math.round((px * emu) / 127));
  const e = (px) => Math.round(px * emu);
  const single = box.lines <= 1;
  // The box is as wide as its longest line, so that lines break where they do in the drawing. Letters measure a little
  // differently in each program: some room avoids a break that should not be there.
  const slack = box.w * (single ? 0.12 : 0.02);
  const align = { center: 'ctr', right: 'r', end: 'r', justify: 'just' }[box.align] ?? 'l';
  const shift = { ctr: slack / 2, r: slack }[align] ?? 0;
  const indent = box.bullet ? box.size : 0;
  const paragraphs = box.paragraphs.map((runs) => `<a:p><a:pPr algn="${align}"${box.rtl ? ' rtl="1"' : ''}${indent ? ` marL="${e(indent)}" indent="-${e(indent)}"` : ' marL="0" indent="0"'}><a:lnSpc><a:spcPts val="${pt(box.leading)}"/></a:lnSpc><a:spcBef><a:spcPts val="0"/></a:spcBef>${box.bullet ? (box.bullet === 'number' ? `<a:buFont typeface="+mj-lt"/><a:buAutoNum type="arabicPeriod" startAt="${box.order}"/>` : '<a:buFont typeface="Arial"/><a:buChar char="•"/>') : '<a:buNone/>'}</a:pPr>${runs.map((r) => {
    const { rgb, alpha } = hex(r.color);
    return `<a:r><a:rPr lang="${xml(lang)}" sz="${pt(r.size)}" b="${r.weight >= 600 ? 1 : 0}" i="${r.italic ? 1 : 0}"${r.underline ? ' u="sng"' : ''}${r.strike ? ' strike="sngStrike"' : ''}${r.spacing ? ` spc="${Math.round((r.spacing * emu) / 127)}"` : ''} dirty="0"><a:solidFill><a:srgbClr val="${rgb}">${alpha < 1 ? `<a:alpha val="${Math.round(alpha * 100000)}"/>` : ''}</a:srgbClr></a:solidFill><a:latin typeface="${xml(r.font)}"/><a:cs typeface="${xml(r.font)}"/></a:rPr><a:t>${xml(r.text)}</a:t></a:r>`;
  }).join('')}</a:p>`).join('');
  return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${box.title ? 'Title' : `Text ${id}`}"/><p:cNvSpPr${box.title ? '><a:spLocks noGrp="1"/></p:cNvSpPr>' : ' txBox="1"/>'}<p:nvPr>${box.title ? '<p:ph type="title"/>' : ''}</p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="${e(box.x - indent - shift)}" y="${e(box.y)}"/><a:ext cx="${e(box.w + slack + indent)}" cy="${e(box.h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="${single ? 'none' : 'square'}" lIns="0" tIns="0" rIns="0" bIns="0" anchor="t"><a:noAutofit/></a:bodyPr><a:lstStyle/>${paragraphs}</p:txBody></p:sp>`;
}

// slides: [{ title, notes, boxes, image }] · canvas: { w, h, unit } in CSS pixels
export function buildPptx({ slides, canvas, title, lang = 'en', fonts = ['Arial', 'Arial'], colors = [] }) {
  // Screen canvases are written at two thirds, so that 1920 × 1080 becomes the usual 13.33 × 7.5 in.
  const emu = canvas.unit === 'px' ? 6350 : 9525;
  const [cx, cy] = [Math.round(canvas.w * emu), Math.round(canvas.h * emu)];
  const n = slides.map((_, i) => i + 1);
  const out = [];
  const put = (name, text) => out.push([name, text]);
  const type = (part, kind) => `<Override PartName="${part}" ContentType="application/vnd.openxmlformats-officedocument.${kind}+xml"/>`;
  put('[Content_Types].xml', `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>${type('/ppt/presentation.xml', 'presentationml.presentation.main')}${type('/ppt/slideMasters/slideMaster1.xml', 'presentationml.slideMaster')}${type('/ppt/slideLayouts/slideLayout1.xml', 'presentationml.slideLayout')}${type('/ppt/notesMasters/notesMaster1.xml', 'presentationml.notesMaster')}${type('/ppt/theme/theme1.xml', 'theme')}${type('/ppt/theme/theme2.xml', 'theme')}${n.map((i) => type(`/ppt/slides/slide${i}.xml`, 'presentationml.slide') + type(`/ppt/notesSlides/notesSlide${i}.xml`, 'presentationml.notesSlide')).join('')}<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`);
  put('_rels/.rels', `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="ppt/presentation.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`);
  put('docProps/core.xml', `${HEAD}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${xml(title)}</dc:title><dc:language>${xml(lang)}</dc:language></cp:coreProperties>`);
  put('ppt/presentation.xml', `${HEAD}<p:presentation ${NS}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:notesMasterIdLst><p:notesMasterId r:id="rId2"/></p:notesMasterIdLst><p:sldIdLst>${n.map((i) => `<p:sldId id="${255 + i}" r:id="rId${i + 3}"/>`).join('')}</p:sldIdLst><p:sldSz cx="${cx}" cy="${cy}"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`);
  put('ppt/_rels/presentation.xml.rels', rels([['rId1', 'slideMaster', 'slideMasters/slideMaster1.xml'], ['rId2', 'notesMaster', 'notesMasters/notesMaster1.xml'], ['rId3', 'theme', 'theme/theme1.xml'], ...n.map((i) => [`rId${i + 3}`, 'slide', `slides/slide${i}.xml`])]));
  const look = theme({ fonts, colors });
  put('ppt/theme/theme1.xml', look);
  put('ppt/theme/theme2.xml', look);
  const holder = `<p:sp><p:nvSpPr><p:cNvPr id="2" name="Title"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="${Math.round(cx * 0.05)}" y="${Math.round(cy * 0.06)}"/><a:ext cx="${Math.round(cx * 0.9)}" cy="${Math.round(cy * 0.2)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="${xml(lang)}"/></a:p></p:txBody></p:sp>`;
  put('ppt/slideMasters/slideMaster1.xml', `${HEAD}<p:sldMaster ${NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:schemeClr val="bg1"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree>${GROUP}${holder}</p:spTree></p:cSld>${MAP}<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle/><p:bodyStyle/><p:otherStyle/></p:txStyles></p:sldMaster>`);
  put('ppt/slideMasters/_rels/slideMaster1.xml.rels', rels([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId2', 'theme', '../theme/theme1.xml']]));
  put('ppt/slideLayouts/slideLayout1.xml', `${HEAD}<p:sldLayout ${NS} type="titleOnly"><p:cSld name="Title only"><p:spTree>${GROUP}${holder}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`);
  put('ppt/slideLayouts/_rels/slideLayout1.xml.rels', rels([['rId1', 'slideMaster', '../slideMasters/slideMaster1.xml']]));
  const area = (id, kind, y, h, body) => `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${kind}"/><p:cNvSpPr><a:spLocks noGrp="1"${kind === 'sldImg' ? ' noRot="1" noChangeAspect="1"' : ''}/></p:cNvSpPr><p:nvPr><p:ph type="${kind}"${kind === 'body' ? ' idx="1"' : ''}/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="685800" y="${y}"/><a:ext cx="5486400" cy="${h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>${body === null ? '' : `<p:txBody><a:bodyPr/><a:lstStyle/>${body}</p:txBody>`}</p:sp>`;
  put('ppt/notesMasters/notesMaster1.xml', `${HEAD}<p:notesMaster ${NS}><p:cSld><p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg><p:spTree>${GROUP}${area(2, 'sldImg', 685800, 3429000, null)}${area(3, 'body', 4343400, 4114800, '<a:p><a:endParaRPr/></a:p>')}</p:spTree></p:cSld>${MAP}</p:notesMaster>`);
  put('ppt/notesMasters/_rels/notesMaster1.xml.rels', rels([['rId1', 'theme', '../theme/theme2.xml']]));
  slides.forEach((s, i) => {
    put(`ppt/media/slide${i + 1}.png`, s.image);
    put(`ppt/slides/slide${i + 1}.xml`, `${HEAD}<p:sld ${NS}><p:cSld><p:spTree>${GROUP}<p:pic><p:nvPicPr><p:cNvPr id="2" name="Drawing" descr="${xml(s.describe)}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>${s.boxes.map((b, k) => textBox(b, k + 3, emu, lang)).join('')}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`);
    put(`ppt/slides/_rels/slide${i + 1}.xml.rels`, rels([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId2', 'image', `../media/slide${i + 1}.png`], ['rId3', 'notesSlide', `../notesSlides/notesSlide${i + 1}.xml`]]));
    put(`ppt/notesSlides/notesSlide${i + 1}.xml`, `${HEAD}<p:notes ${NS}><p:cSld><p:spTree>${GROUP}${area(2, 'sldImg', 685800, 3429000, null)}${area(3, 'body', 4343400, 4114800, (s.notes || '').split('\n').map((l) => `<a:p><a:r><a:rPr lang="${xml(lang)}"/><a:t>${xml(l.trim())}</a:t></a:r></a:p>`).join(''))}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:notes>`);
    put(`ppt/notesSlides/_rels/notesSlide${i + 1}.xml.rels`, rels([['rId1', 'notesMaster', '../notesMasters/notesMaster1.xml'], ['rId2', 'slide', `../slides/slide${i + 1}.xml`]]));
  });
  return zip(out);
}
