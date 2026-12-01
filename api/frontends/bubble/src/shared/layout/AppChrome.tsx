import type { ReactNode } from 'react'

import { AppShell } from '@astryxdesign/core/AppShell'
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav'
import { Cog6ToothIcon, FolderIcon } from '@heroicons/react/24/outline'
import { Cog6ToothIcon as CogSolid, FolderIcon as FolderSolid } from '@heroicons/react/24/solid'

import { AccountMenu } from './AccountMenu'
import type { WorkspaceSection } from './workspace'
import { WORKSPACE_PATHS } from './workspacePaths'

type AppChromeProps = {
  children: ReactNode
  section: WorkspaceSection
  accountName: string
  onSignOut: () => void
  /** Opens search. The nav offers it when the app has one. */
  onSearch?: () => void
}

/**
 * One bar. The product name lives in the side nav; there is no top bar.
 * The account sits at the foot: its menu holds Settings and Sign out.
 *   >= md (768)   SideNav, resizable as the shell-side-nav template sets it
 *   < md          that nav becomes the mobile bar and drawer
 * Settings drops its own start panel at lg (1024); see SHELL_NARROW_QUERY.
 */
export function AppChrome({ children, section, accountName, onSignOut, onSearch }: AppChromeProps) {
  return (
    <AppShell
      height="fill"
      contentPadding={0}
      variant="elevated"
      mobileNav={{ breakpoint: 'md' }}
      sideNav={
        <SideNav
          aria-label="Workspace navigation"
          collapsible
          resizable={{
            defaultWidth: 300,
            minWidth: 220,
            maxWidth: 420,
            autoSaveId: 'bubble.shell-sidenav',
          }}
          header={<SideNavHeading heading="CloudChamber" headingHref={WORKSPACE_PATHS.home} />}
          footer={<AccountMenu accountName={accountName} onSignOut={onSignOut} />}
        >
          <SideNavSection title="Workspace">
            {onSearch ? <SideNavItem label="Search" icon="search" onClick={onSearch} /> : null}
            <SideNavItem
              label="Projects"
              icon={FolderIcon}
              selectedIcon={FolderSolid}
              isSelected={section === 'projects'}
              href={WORKSPACE_PATHS.home}
            />
            <SideNavItem
              label="Settings"
              icon={Cog6ToothIcon}
              selectedIcon={CogSolid}
              isSelected={section === 'settings'}
              href={WORKSPACE_PATHS.settings}
            />
          </SideNavSection>
        </SideNav>
      }
    >
      {children}
    </AppShell>
  )
}
