const textDecoder = new TextDecoder('utf-8')

const syncSafe = bytes => ((bytes[0] & 0x7f) << 21) | ((bytes[1] & 0x7f) << 14) | ((bytes[2] & 0x7f) << 7) | (bytes[3] & 0x7f)
const readText = bytes => {
  if (!bytes?.length) return ''
  const encoding = bytes[0]
  const body = bytes.slice(1)
  if (encoding === 1 || encoding === 2) {
    const view = new Uint16Array(body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength))
    return String.fromCharCode(...view).replace(/\0/g, '').trim()
  }
  return textDecoder.decode(body).replace(/\0/g, '').trim()
}

export async function readAudioMetadata(file) {
  const fallback = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim()
  const result = { title: fallback || 'آهنگ ناشناس', artist: 'هنرمند ناشناس', cover: '' }
  const buffer = await file.slice(0, 1024 * 1024).arrayBuffer()
  const bytes = new Uint8Array(buffer)
  if (textDecoder.decode(bytes.slice(0, 3)) !== 'ID3') return result
  const version = bytes[3]
  const end = Math.min(bytes.length, 10 + syncSafe(bytes.slice(6, 10)))
  let position = 10
  while (position + 10 <= end) {
    const id = textDecoder.decode(bytes.slice(position, position + 4))
    if (!/^[A-Z0-9]{4}$/.test(id)) break
    const size = version === 4 ? syncSafe(bytes.slice(position + 4, position + 8)) : new DataView(buffer).getUint32(position + 4)
    const start = position + 10
    const frame = bytes.slice(start, Math.min(start + size, end))
    if (id === 'TIT2') result.title = readText(frame) || result.title
    if (id === 'TPE1') result.artist = readText(frame) || result.artist
    if (id === 'APIC' && frame.length > 8) {
      const mimeEnd = frame.indexOf(0, 1)
      const mime = textDecoder.decode(frame.slice(1, mimeEnd)) || 'image/jpeg'
      let imageStart = mimeEnd + 2
      while (imageStart < frame.length && frame[imageStart] !== 0) imageStart += 1
      imageStart += 1
      if (imageStart < frame.length) {
        const blob = new Blob([frame.slice(imageStart)], { type: mime })
        result.cover = await blobToDataUrl(blob)
      }
    }
    position = start + size
  }
  return result
}

export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}
