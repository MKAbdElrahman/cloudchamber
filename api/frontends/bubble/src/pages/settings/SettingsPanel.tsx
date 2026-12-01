import { Navigate, useNavigate, useParams } from 'react-router-dom'

import { VStack } from '@astryxdesign/core/Layout'
import { Tab, TabList } from '@astryxdesign/core/TabList'
import { AccountPanel, AppearancePanel, isSettingsSectionId, type SettingsSectionId } from '@/features/settings'
import { PageHeader, WorkspacePage, WORKSPACE_PATHS } from '@/shared/layout'

const SECTIONS: { id: SettingsSectionId; label: string }[] = [
  { id: 'appearance', label: 'Appearance' },
  { id: 'account', label: 'Account' },
]

/** Settings as the Astryx settings template has it: the title, tabs for its sections, and each section's settings below. */
export function SettingsPanel() {
  const navigate = useNavigate()
  const { section } = useParams<{ section: string }>()
  if (!isSettingsSectionId(section)) return <Navigate to={WORKSPACE_PATHS.settingsSection('appearance')} replace />

  return (
    <WorkspacePage
      header={
        <VStack gap={3}>
          <PageHeader title="Settings" />
          <TabList value={section} onChange={(next) => navigate(WORKSPACE_PATHS.settingsSection(next))}>
            {SECTIONS.map((item) => (
              <Tab key={item.id} value={item.id} label={item.label} />
            ))}
          </TabList>
        </VStack>
      }
    >
      {section === 'appearance' ? <AppearancePanel /> : <AccountPanel />}
    </WorkspacePage>
  )
}
