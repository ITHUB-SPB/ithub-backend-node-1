import { createHash } from "node:crypto"
import { createReadStream } from "node:fs"
import { writeFile } from "node:fs/promises"
import { pipeline } from "node:stream/promises"

export async function hash(input = "", save = false) {
    const digest = createHash("sha256")
    await pipeline(createReadStream(input), digest)
    const result = digest.digest("hex")
    if (save) await writeFile(input + ".sha256", result)
    return result
}
