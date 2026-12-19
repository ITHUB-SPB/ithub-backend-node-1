import { createReadStream } from 'node:fs'
import { createHash } from 'node:crypto'
import { pipeline } from 'node:stream/promises'
import { buffer } from 'node:stream/consumers'
import { writeFile } from 'node:fs/promises'

export async function checksum(path = '') {
  const bytes = await pipeline(createReadStream(path), createHash('sha256'), buffer)
  return bytes.toString('hex')
}

export async function hash(path = '', save = false) {
  const sum = await checksum(path)
  if (save) await writeFile(`${path}.sha256`, sum)
  console.log(`sha256: ${sum}`)
}
