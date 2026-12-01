import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'

import { Avatar } from '@astryxdesign/core/Avatar'
import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { VStack } from '@astryxdesign/core/Layout'
import { Spinner } from '@astryxdesign/core/Spinner'
import { Timestamp } from '@astryxdesign/core/Timestamp'

import { accountDisplayLabel, isUserUuid, parseServiceJwt, roleLabel, useSession } from '@/shared/auth'

import { fetchAccount } from './accountApi'
import { SettingsGroup, SettingsRow } from './SettingsFormLayout'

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
    <VStack gap={4}>
      {accountQuery.isError ? (
        <Banner
          status="error"
          title="Could not load the account"
          endContent={<Button label="Retry" variant="secondary" onClick={() => void accountQuery.refetch()} isLoading={accountQuery.isFetching} />}
        />
      ) : null}
      {account && !account.enabled ? <Banner status="warning" title="This account is disabled" /> : null}
      <SettingsGroup title="Profile">
        <SettingsRow title={name} description={rolesLine(roles)} start={<Avatar name={name} size="lg" />} />
        <SettingsRow title="Email" end={email} />
        {userId ? <SettingsRow title="Member since" end={memberSince} /> : null}
      </SettingsGroup>
    </VStack>
  )
}
