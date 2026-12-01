import type { ReactNode } from 'react'

import { InternationalizationProvider } from '@astryxdesign/core/i18n'
import { LayerProvider } from '@astryxdesign/core/Layer'
import { Theme } from '@astryxdesign/core/theme'

import { ThemeDocumentSync } from './ThemeDocumentSync'
import { ThemePreferenceProvider, useThemePreference } from '@/shared/theme'

export function AstryxProviders({ children }: { children: ReactNode }) {
  return (
    // The person's own locale: dates and numbers read as their region writes them. The
    // product copy is English, and Astryx's own strings fall back to English with it.
    <InternationalizationProvider locale={navigator.language || 'en'}>
      <ThemePreferenceProvider>
        <ThemedLayerRoot>{children}</ThemedLayerRoot>
      </ThemePreferenceProvider>
    </InternationalizationProvider>
  )
}

function ThemedLayerRoot({ children }: { children: ReactNode }) {
  const { option, colorMode } = useThemePreference()

  return (
    <Theme theme={option.theme} mode={colorMode}>
      <ThemeDocumentSync />
      <LayerProvider toast={{ position: 'bottomEnd', maxVisible: 4 }}>{children}</LayerProvider>
    </Theme>
  )
}
