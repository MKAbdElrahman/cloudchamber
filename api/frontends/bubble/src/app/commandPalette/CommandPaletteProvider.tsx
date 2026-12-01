import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'

import { CommandPalette } from '@astryxdesign/core/CommandPalette'
import { useHotkeys } from '@astryxdesign/core/hooks'
import { Kbd } from '@astryxdesign/core/Kbd'
import { HStack, StackItem } from '@astryxdesign/core/Layout'
import { Text } from '@astryxdesign/core/Text'
import { createStaticSource } from '@astryxdesign/core/Typeahead'
import { useProjects } from '@/features/projects'
import { useThemePreference } from '@/shared/theme'

import { CommandPaletteContext, type CommandPaletteApi } from './commandPaletteContext'
import { buildPaletteItems, type PageCommand, type PaletteFile, type PaletteItem } from './paletteItems'

/** The key that opens the palette, as useHotkeys and Kbd both read it. */
export const PALETTE_KEYS = 'mod+k'

function renderItem(item: PaletteItem) {
  if (!item.keys) return item.label
  return (
    <HStack gap={2} vAlign="center">
      <StackItem size="fill">
        <Text>{item.label}</Text>
      </StackItem>
      <Kbd keys={item.keys} />
    </HStack>
  )
}

/**
 * The command palette, as Astryx has it: one searchable list of where to go and
 * what to do, opened with Ctrl or ⌘ + K. Pages add their own commands to it.
 */
export function CommandPaletteProvider({ signOut, children }: { signOut: () => void; children: ReactNode }) {
  const navigate = useNavigate()
  const projects = useProjects()
  const { setColorMode, setThemeId } = useThemePreference()
  const [isOpen, setOpen] = useState(false)
  const [pageCommands, setCommands] = useState<PageCommand[]>([])
  const [files, setFileList] = useState<PaletteFile[]>([])

  const open = useCallback(() => setOpen(true), [])
  const setPageCommands = useCallback((commands: PageCommand[]) => {
    setCommands(commands)
    // Taken back only if a later page has not already replaced them.
    return () => setCommands((current) => (current === commands ? [] : current))
  }, [])
  const setFiles = useCallback((list: PaletteFile[]) => {
    setFileList(list)
    return () => setFileList((current) => (current === list ? [] : current))
  }, [])
  const api = useMemo<CommandPaletteApi>(() => ({ open, setPageCommands, setFiles }), [open, setPageCommands, setFiles])

  const items = useMemo(
    () =>
      buildPaletteItems({
        pageCommands,
        projects: projects.data ?? [],
        files,
        navigate: (path) => void navigate(path),
        setColorMode,
        setThemeId,
        signOut,
      }),
    [pageCommands, projects.data, files, navigate, setColorMode, setThemeId, signOut],
  )
  const source = useMemo(() => createStaticSource(items), [items])

  useHotkeys([
    { keys: PALETTE_KEYS, onPress: open, allowInInputs: true },
    // A page's own keys rest while the palette has the keyboard.
    ...pageCommands.flatMap((command) => (command.keys ? [{ keys: command.keys, onPress: command.run, isDisabled: isOpen }] : [])),
  ])

  return (
    <CommandPaletteContext value={api}>
      {children}
      <CommandPalette<PaletteItem>
        isOpen={isOpen}
        onOpenChange={setOpen}
        searchSource={source}
        renderItem={renderItem}
        label="Search and commands"
        emptySearchText="Nothing matches"
        onValueChange={(id) => items.find((item) => item.id === id)?.run()}
      />
    </CommandPaletteContext>
  )
}
