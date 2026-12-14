import { readFile, writeFile } from "node:fs/promises"

function escapeField(value = "") {
    const text = String(value ?? "")
    return /[,"\r\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text
}

export async function jsonToCsv(input = "", output = "") {
    const rows = JSON.parse(await readFile(input, "utf8"))
    if (!Array.isArray(rows) || rows.some(row => !row || typeof row !== "object" || Array.isArray(row)))
        throw new Error()

    const keys = [...new Set(rows.flatMap(row => Object.keys(row)))]
    const lines = rows.map(row => keys.map(key => escapeField(row[key])).join(",") || '""')
    await writeFile(output, [keys.map(escapeField).join(","), ...lines].join("\n"))
}
