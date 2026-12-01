import { useState } from 'react'

import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { VStack } from '@astryxdesign/core/Layout'
import { Text } from '@astryxdesign/core/Text'

import { authDefaults } from './api'

function continueWithGoogle() {
  const base = authDefaults.authBase.replace(/\/$/, '')
  window.location.assign(`${base}/api/auth/google`)
}

/** Sign-in: the product's name and the single way in. */
export function LoginPanel() {
  const [error] = useState<string | null>(() => {
    const message = new URLSearchParams(window.location.search).get('error')
    return message || null
  })

  return (
    <VStack gap={8} hAlign="center">
      <Text type="display-1" as="h1">
        CloudChamber
      </Text>

      {error ? <Banner status="error" title="Could not sign in" description={error} /> : null}

      <Button type="button" label="Continue with Google" variant="primary" size="lg" onClick={continueWithGoogle} />
    </VStack>
  )
}
