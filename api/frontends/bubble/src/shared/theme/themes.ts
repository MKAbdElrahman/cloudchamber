import type { DefinedTheme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'
import { stoneTheme } from '@astryxdesign/theme-stone/built'
import { matchaTheme } from '@astryxdesign/theme-matcha/built'
import { cloudchamberTheme } from '@/themes/cloudchamber/cloudchamberTheme'

export type AppThemeId = 'cloudchamber' | 'neutral' | 'stone' | 'matcha'

export type AppThemeOption = {
  id: AppThemeId
  label: string
  theme: DefinedTheme
}

export const APP_THEMES: Record<AppThemeId, AppThemeOption> = {
  cloudchamber: {
    id: 'cloudchamber',
    label: 'CloudChamber',
    theme: cloudchamberTheme,
  },
  neutral: {
    id: 'neutral',
    label: 'Neutral',
    theme: neutralTheme,
  },
  stone: {
    id: 'stone',
    label: 'Stone',
    theme: stoneTheme,
  },
  matcha: {
    id: 'matcha',
    label: 'Matcha',
    theme: matchaTheme,
  },
}

export const DEFAULT_THEME_ID: AppThemeId = 'cloudchamber'
