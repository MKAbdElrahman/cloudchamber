import type { ComponentType } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { PaintBrushIcon, UserCircleIcon } from '@heroicons/react/24/outline'

import { useMediaQuery } from '@astryxdesign/core/hooks'
import { Icon } from '@astryxdesign/core/Icon'
import { LayoutPanel, VStack } from '@astryxdesign/core/Layout'
import { List, ListItem } from '@astryxdesign/core/List'
import { Tab, TabList } from '@astryxdesign/core/TabList'
import { AccountPanel, AppearancePanel, isSettingsSectionId, type SettingsSectionId } from '@/features/settings'
import { PageHeader, SETTINGS_CONTENT_WIDTH, SETTINGS_NAV_WIDTH, SHELL_NARROW_QUERY, WORKSPACE_PATHS, WorkspacePage } from '@/shared/layout'

/**
 * Every settings section, in the order the list shows them. A new section is
 * one more entry here and its panel; the page does not change.
 */
const SECTIONS: { id: SettingsSectionId; label: string; icon: typeof PaintBrushIcon; panel: ComponentType }[] = [
  { id: 'appearance', label: 'Appearance', icon: PaintBrushIcon, panel: AppearancePanel },
  { id: 'account', label: 'Account', icon: UserCircleIcon, panel: AccountPanel },
]

/**
 * Settings as the Astryx settings template has it: the sections listed beside
 * the content, one open at a time, each with its own address. On a narrow
 * screen the list becomes tabs above the content.
 */
export function SettingsPanel() {
  const navigate = useNavigate()
  const isNarrow = useMediaQuery(SHELL_NARROW_QUERY)
  const { section } = useParams<{ section: string }>()
  if (!isSettingsSectionId(section)) return <Navigate to={WORKSPACE_PATHS.settingsSection(SECTIONS[0].id)} replace />

  const open = (id: string) => void navigate(WORKSPACE_PATHS.settingsSection(id))
  const Panel = SECTIONS.find((item) => item.id === section)?.panel ?? SECTIONS[0].panel

  return (
    <WorkspacePage
      header={<PageHeader title="Settings" />}
      start={
        isNarrow ? undefined : (
          <LayoutPanel width={SETTINGS_NAV_WIDTH} label="Settings sections" role="navigation">
            <List density="balanced" aria-label="Settings sections">
              {SECTIONS.map((item) => (
                <ListItem
                  key={item.id}
                  label={item.label}
                  startContent={<Icon icon={item.icon} color="secondary" />}
                  isSelected={item.id === section}
                  onClick={() => open(item.id)}
                />
              ))}
            </List>
          </LayoutPanel>
        )
      }
    >
      <VStack gap={6} width="100%" maxWidth={SETTINGS_CONTENT_WIDTH}>
        {isNarrow ? (
          <TabList value={section} onChange={open}>
            {SECTIONS.map((item) => (
              <Tab key={item.id} value={item.id} label={item.label} />
            ))}
          </TabList>
        ) : null}
        <Panel />
      </VStack>
    </WorkspacePage>
  )
}
