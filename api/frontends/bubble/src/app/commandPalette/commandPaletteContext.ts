import { createContext, useContext, useEffect, useRef } from 'react'

import type { PageCommand, PaletteFile } from './paletteItems'

export type CommandPaletteApi = {
  open: () => void
  /** Sets what the open page offers. Returns the call that takes it back. */
  setPageCommands: (commands: PageCommand[]) => () => void
  /** Sets the open project's files. Returns the call that takes them back. */
  setFiles: (files: PaletteFile[]) => () => void
}

export const CommandPaletteContext = createContext<CommandPaletteApi | null>(null)

function useApi(): CommandPaletteApi {
  const api = useContext(CommandPaletteContext)
  if (!api) throw new Error('The command palette is used outside CommandPaletteProvider')
  return api
}

/** Opens the palette, for a control that offers search. */
export function useCommandPalette(): { open: () => void } {
  return useApi()
}

/**
 * Offers this page's commands in the palette, and on their keys, while the page
 * is shown. A command runs the function the page last rendered with.
 */
export function usePageCommands(commands: PageCommand[]): void {
  const { setPageCommands } = useApi()
  const latest = useRef(commands)
  useEffect(() => {
    latest.current = commands
  })
  // Registered again only when what the palette shows changes, not on every render.
  const shape = commands.map((command) => `${command.id}\n${command.label}\n${command.keys ?? ''}`).join('\n\n')
  useEffect(
    () =>
      setPageCommands(
        latest.current.map((command, index) => ({ ...command, run: () => latest.current[index]?.run() })),
      ),
    [shape, setPageCommands],
  )
}

/** Offers the open project's files in the palette while its page is shown. */
export function usePaletteFiles(files: PaletteFile[]): void {
  const { setFiles } = useApi()
  const latest = useRef(files)
  useEffect(() => {
    latest.current = files
  })
  const shape = files.map((file) => `${file.id}\n${file.name}`).join('\n\n')
  useEffect(
    () => setFiles(latest.current.map((file, index) => ({ ...file, open: () => latest.current[index]?.open() }))),
    [shape, setFiles],
  )
}
