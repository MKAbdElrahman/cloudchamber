import { useState } from 'react'

import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { HStack, Layout, LayoutContent, LayoutFooter, VStack } from '@astryxdesign/core/Layout'
import { TextInput } from '@astryxdesign/core/TextInput'
import { FORM_DIALOG_WIDTH } from '@/shared/layout'

type NameDialogProps = {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  title: string
  /** The primary button's word: Create, Save. */
  actionLabel: string
  /** The name the field starts with. Remount (change `key`) to start over. */
  initialName?: string
  /** Why the last try failed, shown above the field. */
  error?: { title: string; description?: string }
  isPending: boolean
  onSubmit: (name: string) => void
}

/** One dialog for naming a thing, new or existing: a field, Cancel, and the action. */
export function NameDialog({ isOpen, onOpenChange, title, actionLabel, initialName = '', error, isPending, onSubmit }: NameDialogProps) {
  const [name, setName] = useState(initialName)
  const canSubmit = name.trim() !== '' && !isPending
  const submit = () => {
    if (canSubmit) onSubmit(name.trim())
  }
  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} purpose="form" width={FORM_DIALOG_WIDTH}>
      <Layout
        header={<DialogHeader title={title} onOpenChange={onOpenChange} />}
        content={
          <LayoutContent>
            <VStack gap={4}>
              {error ? <Banner status="error" title={error.title} description={error.description} /> : null}
              <TextInput label="Name" value={name} onChange={setName} onEnter={submit} />
            </VStack>
          </LayoutContent>
        }
        footer={
          <LayoutFooter>
            <HStack gap={2} hAlign="end">
              <Button label="Cancel" variant="secondary" onClick={() => onOpenChange(false)} />
              <Button label={actionLabel} variant="primary" isDisabled={!name.trim()} isLoading={isPending} onClick={submit} />
            </HStack>
          </LayoutFooter>
        }
      />
    </Dialog>
  )
}
