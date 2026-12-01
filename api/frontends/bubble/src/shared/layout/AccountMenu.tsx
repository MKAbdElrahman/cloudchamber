import { ArrowRightStartOnRectangleIcon, Cog6ToothIcon } from '@heroicons/react/24/outline'

import { Avatar } from '@astryxdesign/core/Avatar'
import { Button } from '@astryxdesign/core/Button'
import { DropdownMenu } from '@astryxdesign/core/DropdownMenu'
import { Icon } from '@astryxdesign/core/Icon'

import { WORKSPACE_PATHS } from './workspacePaths'

/**
 * The account at the foot of the sidebar, as most apps place it: the person's
 * avatar and name, which open a menu with Settings and Sign out.
 */
export function AccountMenu({ accountName, onSignOut }: { accountName: string; onSignOut: () => void }) {
  return (
    <DropdownMenu
      placement="above"
      renderTrigger={(trigger) => (
        <Button {...trigger} aria-label={`Account: ${accountName}`} variant="ghost" width="100%" label={accountName} icon={<Avatar name={accountName} size="sm" tooltip={false} />} />
      )}
      items={[
        { label: 'Settings', icon: <Icon icon={Cog6ToothIcon} />, href: WORKSPACE_PATHS.settingsSection('appearance') },
        { type: 'divider' },
        { label: 'Sign out', icon: <Icon icon={ArrowRightStartOnRectangleIcon} />, onClick: onSignOut },
      ]}
    />
  )
}
