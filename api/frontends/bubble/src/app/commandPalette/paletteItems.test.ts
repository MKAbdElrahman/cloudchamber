import { describe, expect, it, vi } from 'vitest'

import { WORKSPACE_PATHS } from '@/shared/layout'
import { APP_THEMES } from '@/shared/theme'

import { buildPaletteItems, type PaletteContext } from './paletteItems'

function context(overrides: Partial<PaletteContext> = {}): PaletteContext {
  return {
    pageCommands: [],
    projects: [],
    files: [],
    navigate: vi.fn(),
    setColorMode: vi.fn(),
    setThemeId: vi.fn(),
    signOut: vi.fn(),
    ...overrides,
  }
}

describe('buildPaletteItems', () => {
  it('lists navigation and settings with nothing else loaded', () => {
    const ids = buildPaletteItems(context()).map((item) => item.id)
    expect(ids).toEqual(expect.arrayContaining(['go-projects', 'go-settings', 'sign-out', 'mode-light', 'mode-dark', 'mode-system']))
    for (const themeId of Object.keys(APP_THEMES)) expect(ids).toContain(`theme-${themeId}`)
  })

  it('puts page commands first, with their keys', () => {
    const run = vi.fn()
    const [first] = buildPaletteItems(context({ pageCommands: [{ id: 'new-project', label: 'New project', keys: 'n', run }] }))
    expect(first).toMatchObject({ id: 'new-project', label: 'New project', keys: 'n', auxiliaryData: { group: 'Actions' } })
    first.run()
    expect(run).toHaveBeenCalledOnce()
  })

  it('a project item navigates to its page', () => {
    const navigate = vi.fn()
    const items = buildPaletteItems(context({ navigate, projects: [{ id: 'p1', name: 'Lecture notes' }] }))
    const item = items.find((candidate) => candidate.label === 'Lecture notes')
    expect(item?.auxiliaryData.group).toBe('Projects')
    item?.run()
    expect(navigate).toHaveBeenCalledWith(WORKSPACE_PATHS.project('p1'))
  })

  it('a file item opens the file', () => {
    const open = vi.fn()
    const items = buildPaletteItems(context({ files: [{ id: 'f1', name: 'week-03.mp4', open }] }))
    const item = items.find((candidate) => candidate.label === 'week-03.mp4')
    expect(item?.auxiliaryData.group).toBe('Files')
    item?.run()
    expect(open).toHaveBeenCalledOnce()
  })

  it('gives every item its own id, so two files with one name are both listed', () => {
    const items = buildPaletteItems(
      context({ projects: [{ id: 'x', name: 'Same' }], files: [{ id: 'x', name: 'Same', open: vi.fn() }] }),
    )
    const ids = items.map((item) => item.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('applies the appearance a person picks', () => {
    const setColorMode = vi.fn()
    const setThemeId = vi.fn()
    const items = buildPaletteItems(context({ setColorMode, setThemeId }))
    items.find((item) => item.id === 'mode-dark')?.run()
    items.find((item) => item.id === 'theme-stone')?.run()
    expect(setColorMode).toHaveBeenCalledWith('dark')
    expect(setThemeId).toHaveBeenCalledWith('stone')
  })
})
