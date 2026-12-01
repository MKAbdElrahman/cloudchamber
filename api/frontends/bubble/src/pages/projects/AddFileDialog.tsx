import { useState } from 'react'

import { Button } from '@astryxdesign/core/Button'
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { FileInput } from '@astryxdesign/core/FileInput'
import { HStack, Layout, LayoutContent, LayoutFooter, VStack } from '@astryxdesign/core/Layout'
import { useUploads } from '@/app/uploads'
import { FORM_DIALOG_WIDTH } from '@/shared/layout'

type AddFileDialogProps = {
  projectId: string
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  /** The workflow a new file can be converted with, by its title: "Recording to document". */
  convertLabel?: string
}

/**
 * Add a file, as the Astryx form dialog: pick or drop a file, choose whether
 * to convert it, and Add. The dialog closes at once; the upload carries on in
 * its own toast (see UploadProvider), so the person is not held here.
 */
export function AddFileDialog({ projectId, isOpen, onOpenChange, convertLabel = 'Convert' }: AddFileDialogProps) {
  const uploads = useUploads()
  const [file, setFile] = useState<File | null>(null)
  const [convert, setConvert] = useState(true)

  function close() {
    setFile(null)
    onOpenChange(false)
  }

  const dismiss = (open: boolean) => {
    if (!open) close()
  }

  function add() {
    if (!file) return
    uploads.start({ file, projectId, convert })
    close()
  }

  return (
    <Dialog isOpen={isOpen} onOpenChange={dismiss} purpose="form" width={FORM_DIALOG_WIDTH}>
      <Layout
        header={<DialogHeader title="Add file" onOpenChange={dismiss} />}
        content={
          <LayoutContent>
            <VStack gap={4}>
              <FileInput
                label="File"
                accept="video/*,audio/*"
                mode="dropzone"
                value={file}
                onChange={(files) => setFile(Array.isArray(files) ? (files[0] ?? null) : files)}
              />
              <CheckboxInput label={`Convert after upload: ${convertLabel}`} value={convert} onChange={setConvert} />
            </VStack>
          </LayoutContent>
        }
        footer={
          <LayoutFooter>
            <HStack gap={2} hAlign="end">
              <Button label="Cancel" variant="secondary" onClick={close} />
              <Button label="Add" variant="primary" isDisabled={file == null} onClick={add} />
            </HStack>
          </LayoutFooter>
        }
      />
    </Dialog>
  )
}
