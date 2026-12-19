import { parseArgs } from 'node:util'
import { resolve } from 'node:path'
import { csvToJson } from './commands/csvToJson.js'
import { jsonToCsv } from './commands/jsonToCsv.js'
import { hash } from './commands/hash.js'
import { hashCompare } from './commands/hashCompare.js'

const [command, ...args] = process.argv.slice(2)

try {
  const { values: { input, output, hash: file, save } } = parseArgs({
    args,
    options: {
      input: { type: 'string' },
      output: { type: 'string' },
      hash: { type: 'string' },
      save: { type: 'boolean' }
    }
  })
  if (!input) throw Error()
  switch (command) {
    case 'hash':
      await hash(input, save)
      break
    case 'hash-compare':
      if (!file) throw Error()
      await hashCompare(input, file)
      break
    case 'csv-to-json':
    case 'json-to-csv':
      if (!output || resolve(input).toLowerCase() === resolve(output).toLowerCase()) throw Error()
      await (command === 'csv-to-json' ? csvToJson : jsonToCsv)(input, output)
      break
    default:
      throw Error()
  }
} catch {
  console.error('Operation failed')
  process.exitCode = 1
}
