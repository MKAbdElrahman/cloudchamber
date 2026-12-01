import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'

import { Avatar } from '@astryxdesign/core/Avatar'
import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import { List } from '@astryxdesign/core/List'
import { Spinner } from '@astryxdesign/core/Spinner'
import { Text } from '@astryxdesign/core/Text'
import { Timestamp } from '@astryxdesign/core/Timestamp'

import { accountDisplayLabel, isUserUuid, parseServiceJwt, roleLabel, useSession } from '@/shared/auth'

import { fetchAccount } from './accountApi'
import { SettingsRow, SettingsSection } from './SettingsFormLayout'

function rolesLine(roles: string[]): string {
  if (roles.length === 0) return 'Member'
  return roles.map(roleLabel).join(', ')
}

/** A placeholder the size of one line of supporting text. */
function PendingValue() {
  return <Spinner size="sm" aria-label="Loading" />
}

/** Account identity: the person, then the record the API holds for them. */
export function AccountPanel() {
  const { token, displayName } = useSession()
  const claims = useMemo(() => (token ? parseServiceJwt(token) : null), [token])
  const userId = claims && isUserUuid(claims.sub) ? claims.sub : null
  const accountQuery = useQuery({
    queryKey: ['account', userId],
    queryFn: () => fetchAccount(token!, userId!),
    enabled: Boolean(token && userId),
  })
  const account = accountQuery.data ?? null
  const loading = userId != null && accountQuery.isPending

  const name = account?.name?.trim() || accountDisplayLabel(claims, displayName)
  const roles = account?.roles ?? claims?.roles ?? []
  const email = account?.email ?? (loading ? <PendingValue /> : accountQuery.isError ? 'Not available.' : 'No account.')
  const memberSince = account ? (
    <Timestamp value={account.dateCreated} format="relative" />
  ) : loading ? <PendingValue /> : 'Not available.'

  return (
    <VStack gap={8}>
      {accountQuery.isError ? (
        <Banner
          status="error"
          title="Could not load the account"
          endContent={<Button label="Retry" variant="secondary" onClick={() => void accountQuery.refetch()} isLoading={accountQuery.isFetching} />}
        />
      ) : null}
      {account && !account.enabled ? <Banner status="warning" title="This account is disabled" /> : null}
      <SettingsSection title="Profile">
        <HStack gap={3} vAlign="center">
          <Avatar name={name} size="lg" />
          <VStack gap={0}>
            <Text weight="semibold">{name}</Text>
            <Text type="supporting" color="secondary">
              {rolesLine(roles)}
            </Text>
          </VStack>
        </HStack>
        <List density="balanced" hasDividers aria-label="Account details">
          <SettingsRow title="Email" description={email} />
          {userId ? <SettingsRow title="Member since" description={memberSince} /> : null}
        </List>
      </SettingsSection>
    </VStack>
  )
}
