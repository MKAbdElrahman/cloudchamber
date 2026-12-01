import { APP_THEMES, DEFAULT_THEME_ID, type AppThemeId } from './themes'

/** The one place the theme and color mode are kept. index.html reads it too, before first paint. */
// v2: the CloudChamber theme became the default, so a choice saved before it starts over.
export const APPEARANCE_STORAGE_KEY = 'bubble.appearance.v2'

export type ColorMode = 'light' | 'dark' | 'system'

export type Appearance = { themeId: AppThemeId; colorMode: ColorMode }

const DEFAULT_APPEARANCE: Appearance = { themeId: DEFAULT_THEME_ID, colorMode: 'system' }

export function readAppearance(): Appearance {
  try {
    const saved = JSON.parse(localStorage.getItem(APPEARANCE_STORAGE_KEY) ?? 'null') as Partial<Appearance> | null
    return {
      themeId: saved?.themeId && saved.themeId in APP_THEMES ? saved.themeId : DEFAULT_APPEARANCE.themeId,
      colorMode: saved?.colorMode === 'light' || saved?.colorMode === 'dark' ? saved.colorMode : 'system',
    }
  } catch {
    return DEFAULT_APPEARANCE
  }
}

export function writeAppearance(appearance: Appearance) {
  try {
    localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(appearance))
  } catch {
    // Storage can be off (private mode); the choice then lasts for this visit only.
  }
}
