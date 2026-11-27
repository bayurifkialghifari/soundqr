export function crc16(input: string): string {
  let crc = 0xffff

  for (let index = 0; index < input.length; index += 1) {
    crc ^= (input.charCodeAt(index) & 0xff) << 8
    for (let bit = 0; bit < 8; bit += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff
      } else {
        crc = (crc << 1) & 0xffff
      }
    }
  }

  return crc.toString(16).toUpperCase().padStart(4, '0')
}
