import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'

import { Button } from '@astryxdesign/core/Button'
import { HStack, StackItem } from '@astryxdesign/core/Layout'
import { Link } from '@astryxdesign/core/Link'
import { Text } from '@astryxdesign/core/Text'
import { useToast, type ToastOptions } from '@astryxdesign/core/Toast'
import { CircularProgress } from '@astryxdesign/lab'
import { createConversion } from '@/features/conversion'
import { createUploadStore, startTusUpload, type UploadStore } from '@/features/upload'
import { errorMessage } from '@/shared/api'
import { WORKSPACE_PATHS } from '@/shared/layout'

import { UploadsContext, type UploadsApi } from './uploadsContext'

/** How long the notice of a finished or canceled upload stays, in milliseconds. */
const NOTICE_DURATION = 5000

function toastId(id: string) {
  return `upload-${id}`
}

/** An upload under way, in its toast: its name beside a ring that fills as it sends. */
function UploadingBody({ store, id }: { store: UploadStore; id: string }) {
  const entry = useSyncExternalStore(store.subscribe, () => store.get(id))
  if (!entry) return null
  return (
    <HStack gap={3} vAlign="center">
      <CircularProgress size="sm" value={Math.round(entry.progress)} label={`Uploading ${entry.name}`} />
      <StackItem size="fill">
        <Text maxLines={1}>{`Uploading ${entry.name}`}</Text>
      </StackItem>
    </HStack>
  )
}

/**
 * Uploads that outlive their dialog, as Drive has them: Add closes the dialog
 * at once, and a toast carries the upload's progress wherever the person goes.
 * The browser asks before the tab closes on one still sending.
 */
export function UploadProvider({ token, children }: { token: string; children: ReactNode }) {
  const toast = useToast()
  const queryClient = useQueryClient()
  const [store] = useState(createUploadStore)
  const isActive = useSyncExternalStore(store.subscribe, store.hasActive)
  // The browser asks before the tab closes on an upload still under way.
  useEffect(() => {
    if (!isActive) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [isActive])

  /** Each upload still under way, by its id: how to stop it, and how to take its toast down. */
  const live = useRef(new Map<string, { abort: () => void; dismiss: () => void }>())

  // Signing out ends the session the uploads were sent under: they stop, and their toasts go with them.
  useEffect(() => {
    const uploads = live.current
    return () => {
      for (const upload of uploads.values()) {
        upload.abort()
        upload.dismiss()
      }
      uploads.clear()
    }
  }, [])

  const start = useCallback<UploadsApi['start']>(
    ({ file, projectId, convert }) => {
      const id = crypto.randomUUID()
      const forget = () => store.remove(id)
      const refresh = () => {
        void queryClient.invalidateQueries({ queryKey: ['project-files', projectId] })
        void queryClient.invalidateQueries({ queryKey: ['conversions', projectId] })
      }
      /** The upload's last toast: it replaces the one showing progress, and the entry goes when it does. */
      const conclude = (state: 'done' | 'failed' | 'canceled', options: Pick<ToastOptions, 'body' | 'type' | 'endContent'>) => {
        live.current.delete(id)
        store.finish(id, state)
        toast({ uniqueID: toastId(id), onHide: forget, ...(state === 'failed' ? {} : { autoHideDuration: NOTICE_DURATION }), ...options })
      }

      store.add({ id, name: file.name, projectId })
      const transfer = startTusUpload({ token, projectId, file, onProgress: (percent) => store.progress(id, percent) })
      const body = <UploadingBody store={store} id={id} />
      const dismiss = toast({
        uniqueID: toastId(id),
        isAutoHide: false,
        body,
        endContent: (
          <Button
            label="Cancel"
            variant="ghost"
            onClick={() => {
              transfer.abort()
              conclude('canceled', { body: `Canceled ${file.name}` })
            }}
          />
        ),
      })
      live.current.set(id, { abort: transfer.abort, dismiss })

      transfer.done
        .then(async (fileId) => {
          // The file is in the project from here, whatever was pressed as it landed.
          refresh()
          if (!live.current.has(id)) return
          // Nothing is left to cancel, so the toast stops offering it while the conversion starts.
          const dismissSaving = toast({ uniqueID: toastId(id), isAutoHide: false, body })
          live.current.set(id, { abort: transfer.abort, dismiss: dismissSaving })
          if (convert) await createConversion(token, projectId, fileId, `ui-${crypto.randomUUID()}`)
          if (!live.current.has(id)) return
          refresh()
          conclude('done', { body: `Added ${file.name}`, endContent: <Link href={WORKSPACE_PATHS.project(projectId)}>Open project</Link> })
        })
        .catch((error: unknown) => {
          if (!live.current.has(id)) return
          refresh()
          conclude('failed', { type: 'error', body: `Could not add ${file.name}: ${errorMessage(error)}` })
        })
    },
    [queryClient, store, toast, token],
  )

  const api = useMemo<UploadsApi>(() => ({ start }), [start])
  return <UploadsContext value={api}>{children}</UploadsContext>
}
