import { open } from 'node:fs/promises'
import { createWriteStream } from 'node:fs'
import { pipeline } from 'node:stream/promises'

export async function csvToJson(input = '', output = '') {
  const file = await open(input)
  async function* readLines() {
    let tail = ''
    for await (const part of file.createReadStream({ encoding: 'utf8' })) {
      const lines = (tail + part).split('\n')
      tail = lines.pop() ?? ''
      yield* lines
    }
    if (tail) yield tail
  }

  await pipeline(readLines(), async function* (lines) {
    let columns, pending = '', separator = ''
    yield '['
    for await (const line of lines) {
      if (!pending && (!line || line === '\r')) continue
      pending += columns ? line : line.replace(/^\uFEFF/, '')
      if (pending.split('"').length % 2 === 0) {
        pending += '\n'
        continue
      }
      const fields = Array.from((pending.replace(/\r$/, '') + ',').matchAll(/(?:"((?:[^"]|"")*)"|([^,]*)),/g),
        ([, quoted, plain]) => quoted?.replaceAll('""', '"') ?? plain ?? '')
      pending = ''
      if (!columns) {
        columns = fields
        continue
      }
      const item = Object.create(null)
      columns.forEach((key, index) => item[key] = fields[index] ?? '')
      yield separator + JSON.stringify(item)
      separator = ','
    }
    if (pending) throw Error()
    yield ']'
  }, createWriteStream(output))
}
