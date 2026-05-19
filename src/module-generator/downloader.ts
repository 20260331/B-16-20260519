export class Downloader {
  downloadAsZip(files: { path: string; content: string }[]) {
    let zipData = ''

    const crc32Table = (() => {
      const table: number[] = []
      for (let n = 0; n < 256; n++) {
        let c = n
        for (let k = 0; k < 8; k++) {
          c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
        }
        table[n] = c >>> 0
      }
      return table
    })()

    const crc32 = (data: string): number => {
      let c = 0xffffffff
      for (let i = 0; i < data.length; i++) {
        c = crc32Table[(c ^ data.charCodeAt(i)) & 0xff] ^ (c >>> 8)
      }
      return (c ^ 0xffffffff) >>> 0
    }

    const writeUint32 = (val: number) => {
      zipData += String.fromCharCode(val & 0xff, (val >> 8) & 0xff, (val >> 16) & 0xff, (val >> 24) & 0xff)
    }
    const writeUint16 = (val: number) => {
      zipData += String.fromCharCode(val & 0xff, (val >> 8) & 0xff)
    }

    let centralOffset = 0
    const centralRecords: string[] = []

    for (const file of files) {
      const nameBytes = unescape(encodeURIComponent(file.path))
      const contentBytes = unescape(encodeURIComponent(file.content))
      const nameLen = nameBytes.length
      const contentLen = contentBytes.length
      const crc = crc32(contentBytes)

      const localHeaderSize = 30
      centralRecords.push(
        String.fromCharCode(0x50, 0x4b, 0x01, 0x02) +
        String.fromCharCode(20, 0, 8, 0, 0, 0, 0, 0, 0, 0) +
        writeUint16(nameLen) +
        writeUint16(0) +
        writeUint16(0) +
        writeUint16(0) +
        writeUint16(0) +
        writeUint32(crc) +
        writeUint32(0) +
        writeUint32(contentLen) +
        nameBytes +
        String.fromCharCode(0x50, 0x4b, 0x05, 0x06) +
        String.fromCharCode(0, 0, 0, 0, 0, 0, 0, 0) +
        writeUint32(localHeaderSize + centralOffset) +
        writeUint16(centralRecords.length)
      )

      zipData += String.fromCharCode(0x50, 0x4b, 0x03, 0x04)
      zipData += String.fromCharCode(20, 0, 8, 0, 0, 0, 0, 0, 0, 0)
      writeUint16(nameLen)
      writeUint16(0)
      writeUint32(crc)
      writeUint32(contentLen)
      writeUint32(contentLen)
      zipData += nameBytes
      zipData += contentBytes

      centralOffset += localHeaderSize + nameLen + contentLen
    }

    const centralStart = centralOffset
    for (const rec of centralRecords) {
      zipData += rec
    }
    const centralEnd = centralOffset + centralRecords.reduce((a, b) => a + b.length, 0)

    zipData += String.fromCharCode(0x50, 0x4b, 0x05, 0x06)
    zipData += String.fromCharCode(0, 0, 0, 0)
    writeUint16(centralRecords.length)
    writeUint16(centralRecords.length)
    writeUint32(centralEnd - centralStart)
    writeUint32(centralStart)
    writeUint16(0)

    const blob = new Blob([new Blob([zipData], { type: 'application/zip' })], { type: 'application/zip' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `module-${Date.now()}.zip`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }
}
