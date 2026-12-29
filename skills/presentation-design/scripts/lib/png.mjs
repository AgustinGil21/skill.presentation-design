// Cuts the bottom of a PNG. Rows are stored from top to bottom and each one only looks at the row above, so the first
// ones can be kept as they are.
import { deflateSync, inflateSync } from 'node:zlib';
import { crc32 } from './zip.mjs';

const CHANNELS = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };

export function cropHeight(png, height) {
  const width = png.readUInt32BE(16);
  if (height >= png.readUInt32BE(20)) return png;
  if (png[28]) throw new Error('Interlaced PNG');
  const row = 1 + Math.ceil((width * CHANNELS[png[25]] * png[24]) / 8);
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
    const [size, sum] = [Buffer.alloc(4), Buffer.alloc(4)];
    size.writeUInt32BE(data.length);
    sum.writeUInt32BE(crc32(body));
    return Buffer.concat([size, body, sum]);
  };
  const out = [png.subarray(0, 8)];
  const pixels = [];
  for (let at = 8; at < png.length; ) {
    const size = png.readUInt32BE(at);
    const type = png.toString('latin1', at + 4, at + 8);
    const data = Buffer.from(png.subarray(at + 8, at + 8 + size));
    if (type === 'IHDR') data.writeUInt32BE(height, 4);
    if (type === 'IDAT') pixels.push(data);
    else if (type === 'IEND') out.push(chunk('IDAT', deflateSync(inflateSync(Buffer.concat(pixels)).subarray(0, row * height))), chunk('IEND', data));
    else out.push(chunk(type, data));
    at += size + 12;
  }
  return Buffer.concat(out);
}
