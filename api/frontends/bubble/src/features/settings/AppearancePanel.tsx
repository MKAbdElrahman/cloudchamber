import { ComputerDesktopIcon, MoonIcon, SunIcon } from '@heroicons/react/24/outline'

import { Divider } from '@astryxdesign/core/Divider'
import { Icon } from '@astryxdesign/core/Icon'
import { VStack } from '@astryxdesign/core/Layout'
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl'
import { APP_THEMES, type AppThemeId, type ColorMode, useThemePreference } from '@/shared/theme'

import { SettingsSection } from './SettingsFormLayout'

const COLOR_MODES: { value: ColorMode; label: string; icon: typeof SunIcon }[] = [
  { value: 'light', label: 'Light', icon: SunIcon },
  { value: 'dark', label: 'Dark', icon: MoonIcon },
  { value: 'system', label: 'System', icon: ComputerDesktopIcon },
]

function isThemeId(value: string): value is AppThemeId {
  return value in APP_THEMES
}

function isColorMode(value: string): value is ColorMode {
  return COLOR_MODES.some((mode) => mode.value === value)
}

/** Appearance: the theme and the color mode, each one segmented choice. */
export function AppearancePanel() {
  const { themeId, colorMode, setThemeId, setColorMode } = useThemePreference()

  return (
    <VStack gap={8}>
      <SettingsSection title="Theme">
        <SegmentedControl label="Theme" value={themeId} onChange={(next) => isThemeId(next) && setThemeId(next)}>
          {Object.values(APP_THEMES).map((option) => (
            <SegmentedControlItem key={option.id} value={option.id} label={option.label} />
          ))}
        </SegmentedControl>
      </SettingsSection>
      <Divider />
      <SettingsSection title="Color mode">
        <SegmentedControl label="Color mode" value={colorMode} onChange={(next) => isColorMode(next) && setColorMode(next)}>
          {COLOR_MODES.map((mode) => (
            <SegmentedControlItem key={mode.value} value={mode.value} label={mode.label} icon={<Icon icon={mode.icon} />} />
          ))}
        </SegmentedControl>
      </SettingsSection>
    </VStack>
  )
}
