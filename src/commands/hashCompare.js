import { readFile } from 'node:fs/promises'
import { checksum } from './hash.js'

export async function hashCompare(path = '', file = '') {
  const [actual, saved] = await Promise.all([checksum(path), readFile(file, 'utf8')])
  const expected = saved.trim().toLowerCase()
  console.log(expected === actual ? 'OK' : 'MISMATCH')
}
