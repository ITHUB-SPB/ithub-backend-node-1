import fs from "node:fs/promises"
import path from "node:path";

const restore = async () => {
  const __dirname = import.meta.dirname
  const restoredDir = path.join(__dirname, "workspace_restored")
  const snapPath = path.join(__dirname, 'snapshot.json')

  try{
    await fs.access(snapPath)
  }catch{
    throw new Error("FS operation failed")
  }

  let restoredStats
  try {
    restoredStats = await fs.stat(restoredDir)
  } catch (err: any) {
    if (err.code !== 'ENOENT') throw err
  }

  if (restoredStats) {
    throw new Error('FS operation failed')
  }

  await fs.mkdir(path.join(__dirname, "workspace_restored"))

  const entries = JSON.parse(await fs.readFile(snapPath, 'utf-8')).entries
  for (let entry of entries) {
      if (entry.type === "directory"){
        await fs.mkdir(path.join(restoredDir, entry.path))
      } else if (entry.type === "file") {
        let data = Buffer.from(entry.content, 'base64')
        await fs.writeFile(path.join(restoredDir ,entry.path), data, 'utf-8')
      }
    }
  
};

await restore();