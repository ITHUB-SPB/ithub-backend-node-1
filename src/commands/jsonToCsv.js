import { readFile, writeFile } from 'node:fs/promises'

export async function jsonToCsv(input = '', output = '') {
  const records = JSON.parse(await readFile(input, 'utf8'))
  if (!Array.isArray(records)) throw Error()

  const columns = new Set()
  for (const record of records) {
    if (!record || typeof record !== 'object' || Array.isArray(record)) throw Error()
    for (const name of Object.keys(record)) columns.add(name)
  }

  const names = [...columns]
  function format(text = '') {
    if (!text && names.length === 1) return '""'
    return /[\r\n",]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
  }

  function* lines() {
    yield names.map(format).join(',')
    for (const record of records) {
      const cells = names.map(name => Object.hasOwn(record, name) ? record[name] : '')
      yield '\n' + cells.map(value => format(String(value ?? ''))).join(',')
    }
  }
  await writeFile(output, lines())
}
