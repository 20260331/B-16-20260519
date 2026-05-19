const fs = {
  writeFile: async (path: string, content: string): Promise<void> => {
    const w = window as unknown as {
      fs?: {
        writeFile: (path: string, content: string) => Promise<void>
      }
    }
    if (w.fs?.writeFile) {
      await w.fs.writeFile(path, content)
    }
  },
  mkdir: async (path: string): Promise<void> => {
    const w = window as unknown as {
      fs?: {
        mkdir: (path: string) => Promise<void>
      }
    }
    if (w.fs?.mkdir) {
      await w.fs.mkdir(path)
    }
  },
}

export const writeFile = fs.writeFile
export const mkdir = fs.mkdir
