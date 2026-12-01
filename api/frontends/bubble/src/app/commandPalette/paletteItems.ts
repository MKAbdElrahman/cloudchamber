import { WORKSPACE_PATHS } from '@/shared/layout'
import { APP_THEMES, type AppThemeId, type ColorMode } from '@/shared/theme'

/** Something the open page offers: the palette lists it, and its key runs it. */
export type PageCommand = {
  id: string
  label: string
  /** The key that runs it from anywhere on the page, as useHotkeys reads it: "n". */
  keys?: string
  run: () => void
}

export type PaletteGroup = 'Actions' | 'Projects' | 'Files' | 'Appearance' | 'Account'

/** One row of the palette. The palette groups rows by `auxiliaryData.group`. */
export type PaletteItem = {
  id: string
  label: string
  keys?: string
  auxiliaryData: { group: PaletteGroup }
  run: () => void
}

export type PaletteFile = { id: string; name: string; open: () => void }

/** Everything the palette can reach, gathered by its provider. */
export type PaletteContext = {
  pageCommands: PageCommand[]
  projects: { id: string; name: string }[]
  /** The open project's files. Empty anywhere else. */
  files: PaletteFile[]
  navigate: (path: string) => void
  setColorMode: (mode: ColorMode) => void
  setThemeId: (id: AppThemeId) => void
  signOut: () => void
}

const COLOR_MODES: { mode: ColorMode; label: string }[] = [
  { mode: 'light', label: 'Light mode' },
  { mode: 'dark', label: 'Dark mode' },
  { mode: 'system', label: 'Match the system' },
]

/** The palette's rows: what this page offers first, then where to go, then appearance and the account. */
export function buildPaletteItems(context: PaletteContext): PaletteItem[] {
  const { pageCommands, projects, files, navigate, setColorMode, setThemeId, signOut } = context
  return [
    ...pageCommands.map((command): PaletteItem => ({ ...command, auxiliaryData: { group: 'Actions' } })),
    { id: 'go-projects', label: 'Go to Projects', auxiliaryData: { group: 'Actions' }, run: () => navigate(WORKSPACE_PATHS.home) },
    { id: 'go-settings', label: 'Go to Settings', auxiliaryData: { group: 'Actions' }, run: () => navigate(WORKSPACE_PATHS.settings) },
    ...projects.map((project): PaletteItem => ({
      id: `project-${project.id}`,
      label: project.name,
      auxiliaryData: { group: 'Projects' },
      run: () => navigate(WORKSPACE_PATHS.project(project.id)),
    })),
    ...files.map((file): PaletteItem => ({
      id: `file-${file.id}`,
      label: file.name,
      auxiliaryData: { group: 'Files' },
      run: file.open,
    })),
    ...COLOR_MODES.map(({ mode, label }): PaletteItem => ({
      id: `mode-${mode}`,
      label,
      auxiliaryData: { group: 'Appearance' },
      run: () => setColorMode(mode),
    })),
    ...Object.values(APP_THEMES).map((theme): PaletteItem => ({
      id: `theme-${theme.id}`,
      label: `${theme.label} theme`,
      auxiliaryData: { group: 'Appearance' },
      run: () => setThemeId(theme.id),
    })),
    { id: 'sign-out', label: 'Sign out', auxiliaryData: { group: 'Account' }, run: signOut },
  ]
}
