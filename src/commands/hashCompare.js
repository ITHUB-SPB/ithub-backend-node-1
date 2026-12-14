import { readFile } from "node:fs/promises"
import { hash } from "./hash.js"

export async function hashCompare(input = "", path = "") {
    const expected = await readFile(path, "utf8")
    return await hash(input) === expected.trim().toLowerCase().replace(/^sha256:\s*/, "")
}
