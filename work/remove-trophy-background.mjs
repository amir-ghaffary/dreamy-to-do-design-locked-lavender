import fs from 'node:fs'
import zlib from 'node:zlib'

const crcTable = new Uint32Array(256)
for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcTable[n] = c >>> 0 }
const crc32 = (buffer) => { let c = 0xffffffff; for (const b of buffer) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
const chunk = (name, data) => { const type = Buffer.from(name); const out = Buffer.alloc(data.length + 12); out.writeUInt32BE(data.length, 0); type.copy(out, 4); data.copy(out, 8); out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length); return out }
const paeth = (a, b, c) => { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c }

for (const name of fs.readdirSync('public/assets/trophies').filter(name => name.endsWith('.png'))) {
  const path = `public/assets/trophies/${name}`
  const png = fs.readFileSync(path)
  const width = png.readUInt32BE(16), height = png.readUInt32BE(20), depth = png[24], colorType = png[25]
  if (depth !== 8 || colorType !== 2 || png[28] !== 0) throw new Error(`Unsupported PNG format: ${name}`)
  const chunks = []; let offset = 8
  while (offset < png.length) { const length = png.readUInt32BE(offset); const type = png.toString('ascii', offset + 4, offset + 8); if (type === 'IDAT') chunks.push(png.subarray(offset + 8, offset + 8 + length)); offset += length + 12; if (type === 'IEND') break }
  const encoded = zlib.inflateSync(Buffer.concat(chunks)); const stride = width * 3; const rgb = Buffer.alloc(stride * height); let src = 0
  for (let y = 0; y < height; y++) {
    const filter = encoded[src++], row = y * stride, prev = row - stride
    for (let x = 0; x < stride; x++) {
      const raw = encoded[src++], a = x >= 3 ? rgb[row + x - 3] : 0, b = y ? rgb[prev + x] : 0, c = y && x >= 3 ? rgb[prev + x - 3] : 0
      const predict = filter === 0 ? 0 : filter === 1 ? a : filter === 2 ? b : filter === 3 ? Math.floor((a + b) / 2) : filter === 4 ? paeth(a, b, c) : NaN
      if (Number.isNaN(predict)) throw new Error(`Unsupported PNG filter in ${name}`)
      rgb[row + x] = (raw + predict) & 255
    }
  }
  const pixels = width * height, transparent = new Uint8Array(pixels), queue = new Int32Array(pixels); let head = 0, tail = 0
  const add = (i) => { if (i < 0 || i >= pixels || transparent[i]) return; const p = i * 3; if (Math.max(rgb[p], rgb[p + 1], rgb[p + 2]) <= 18) { transparent[i] = 1; queue[tail++] = i } }
  for (let x = 0; x < width; x++) { add(x); add((height - 1) * width + x) }
  for (let y = 0; y < height; y++) { add(y * width); add(y * width + width - 1) }
  while (head < tail) { const i = queue[head++], x = i % width, y = (i / width) | 0; if (x) add(i - 1); if (x + 1 < width) add(i + 1); if (y) add(i - width); if (y + 1 < height) add(i + width) }
  const rgbaStride = width * 4, rawRgba = Buffer.alloc((rgbaStride + 1) * height); let transparentCount = 0
  for (let y = 0; y < height; y++) { const out = y * (rgbaStride + 1), row = y * width; rawRgba[out] = 0; for (let x = 0; x < width; x++) { const i = row + x, from = i * 3, to = out + 1 + x * 4; rawRgba[to] = rgb[from]; rawRgba[to + 1] = rgb[from + 1]; rawRgba[to + 2] = rgb[from + 2]; rawRgba[to + 3] = transparent[i] ? 0 : 255; transparentCount += transparent[i] } }
  const header = Buffer.alloc(13); header.writeUInt32BE(width, 0); header.writeUInt32BE(height, 4); header[8] = 8; header[9] = 6
  const output = Buffer.concat([png.subarray(0, 8), chunk('IHDR', header), chunk('IDAT', zlib.deflateSync(rawRgba, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
  fs.writeFileSync(path, output)
  console.log(`${name}: made ${transparentCount} connected black background pixels transparent`)
}
