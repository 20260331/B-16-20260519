import type { ModuleDef, GeneratedModule } from './types'
import { generateModule as generate } from './generator'
import { writeFile, mkdir } from './file-utils'
import { Downloader } from './downloader'

export async function generateAndSave(def: ModuleDef): Promise<GeneratedModule> {
  const result = generate(def)
  return result
}

export async function saveToFiles(files: { path: string; content: string }[], baseDir: string): Promise<string[]> {
  const created: string[] = []
  for (const file of files) {
    const fullPath = `${baseDir}/${file.path}`
    await mkdir(fullPath.substring(0, fullPath.lastIndexOf('/')))
    await writeFile(fullPath, file.content)
    created.push(fullPath)
  }
  return created
}

export function downloadModule(files: { path: string; content: string }[]) {
  const downloader = new Downloader()
  downloader.downloadAsZip(files)
}
