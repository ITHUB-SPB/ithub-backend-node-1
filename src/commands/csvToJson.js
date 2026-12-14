import { createReadStream, createWriteStream } from "node:fs"
import { rename, rm } from "node:fs/promises"
import { randomUUID } from "node:crypto"
import { pipeline } from "node:stream/promises"

async function* chunks(input = "") {
    yield* createReadStream(input, { encoding: "utf8" })
    yield "\n"
}

async function* rows(input = "") {
    let headers, field = "", quoted = false, first = true
    const fields = []
    yield "["
    for await (const chunk of chunks(input)) {
        for (const char of chunk) {
            if (!headers && !fields.length && !field && char === "\uFEFF") continue
            if (char === '"') quoted = !quoted
            if (quoted || !",\r\n".includes(char)) {
                field += char
                continue
            }
            if (!field && !fields.length && char !== ",") continue
            fields.push(field.startsWith('"') ? field.slice(1, -1).replaceAll('""', '"') : field)
            field = ""
            if (char === ",") continue
            const values = fields.splice(0)
            if (!headers) headers = values
            else {
                const row = Object.fromEntries(headers.map((key, i) => [key, values[i] ?? ""]))
                yield (first ? "" : ",") + JSON.stringify(row)
                first = false
            }
        }
    }
    if (quoted) throw new Error()
    yield "]"
}

export async function csvToJson(input = "", output = "") {
    const temp = output + "." + randomUUID()
    try {
        await pipeline(rows(input), createWriteStream(temp))
        await rename(temp, output)
    } finally {
        await rm(temp, { force: true })
    }
}
