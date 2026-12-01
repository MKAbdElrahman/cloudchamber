import { beforeEach, describe, expect, it } from 'vitest'

import { APPEARANCE_STORAGE_KEY, readAppearance, writeAppearance } from './appearanceStorage'

// The tests run without a browser: a Map stands in for localStorage.
const storage = new Map<string, string>()
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  },
})

describe('appearance storage', () => {
  beforeEach(() => storage.clear())

  it('defaults to the CloudChamber theme and the system mode', () => {
    expect(readAppearance()).toEqual({ themeId: 'cloudchamber', colorMode: 'system' })
  })

  it('reads back what it wrote', () => {
    writeAppearance({ themeId: 'stone', colorMode: 'dark' })
    expect(readAppearance()).toEqual({ themeId: 'stone', colorMode: 'dark' })
  })

  it('ignores values it does not know', () => {
    localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify({ themeId: 'nope', colorMode: 'sepia' }))
    expect(readAppearance()).toEqual({ themeId: 'cloudchamber', colorMode: 'system' })
  })
})
