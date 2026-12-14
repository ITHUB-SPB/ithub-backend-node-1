import { parseArgs } from "node:util"
import { resolve } from "node:path"
import { csvToJson } from "./commands/csvToJson.js"
import { jsonToCsv } from "./commands/jsonToCsv.js"
import { hash } from "./commands/hash.js"
import { hashCompare } from "./commands/hashCompare.js"

try {
    const { values, positionals } = parseArgs({
        allowPositionals: true,
        options: {
            input: { type: "string" },
            output: { type: "string" },
            hash: { type: "string" },
            save: { type: "boolean" },
        },
    })
    const [command] = positionals
    const { input, output, save } = values
    if (!input || positionals.length !== 1) throw new Error()

    if (command === "hash") console.log("sha256:", await hash(input, save))
    else if (command === "hash-compare" && values.hash)
        console.log(await hashCompare(input, values.hash) ? "OK" : "MISMATCH")
    else if (output && resolve(input) !== resolve(output)) {
        if (command === "csv-to-json") await csvToJson(input, output)
        else if (command === "json-to-csv") await jsonToCsv(input, output)
        else throw new Error()
    } else throw new Error()
} catch {
    console.error("Operation failed")
    process.exitCode = 1
}
