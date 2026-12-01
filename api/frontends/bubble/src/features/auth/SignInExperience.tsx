import { AppShell } from '@astryxdesign/core/AppShell'
import { Center } from '@astryxdesign/core/Center'

import { WORKSPACE_CONTENT_PADDING } from '@/shared/layout'

import { LoginPanel } from './LoginPanel'

/**
 * Sign-in fills the viewport with one column: the Google action.
 * AppShell owns the page color and the viewport height.
 */
export function SignInExperience() {
  return (
    <AppShell height="fill" contentPadding={WORKSPACE_CONTENT_PADDING} variant="surface">
      <Center axis="both" height="100%">
        <LoginPanel />
      </Center>
    </AppShell>
  )
}
