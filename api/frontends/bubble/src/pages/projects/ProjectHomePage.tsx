import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'

import { Button } from '@astryxdesign/core/Button'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { VStack } from '@astryxdesign/core/Layout'
import { Text } from '@astryxdesign/core/Text'
import { useToast } from '@astryxdesign/core/Toast'
import { usePageCommands, usePaletteFiles } from '@/app/commandPalette'
import { useFileOpener } from '@/app/fileOpener'
import { DEFAULT_WORKFLOW, useCreateConversion } from '@/features/conversion'
import { deleteFile, useProject } from '@/features/projects'
import { useWorkflow } from '@/shared/runs'
import { errorMessage } from '@/shared/api'
import { usePendingDeletes } from '@/shared/undo'
import { NoticeBanner, PageHeader, TableSkeleton, WORKSPACE_PATHS, WorkspacePage } from '@/shared/layout'

import { AddFileDialog } from './AddFileDialog'
import { FilesTable } from './FilesTable'
import { projectEntries, toPreview, withoutDeleted, type FileEntry } from './projectEntries'
import { useProjectConversions } from './useProjectConversions'
import { useProjectFiles } from './useProjectFiles'

/** How long a deleted file can be taken back, in milliseconds. */
const UNDO_WINDOW = 6000

/** One project: its files in a table, opened in place, and Add file. */
export function ProjectHomePage({ token }: { token: string }) {
  const { projectId = '' } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const project = useProject(projectId)
  const conversions = useProjectConversions(token, projectId)
  const files = useProjectFiles(token, projectId)
  const opener = useFileOpener()
  const queryClient = useQueryClient()
  const deletes = usePendingDeletes(UNDO_WINDOW)
  const [isAdding, setAdding] = useState(false)
  const workflow = useWorkflow(token, DEFAULT_WORKFLOW)
  const convert = useCreateConversion(token, projectId, {
    onSuccess: (created) => {
      toast({ body: `Started converting ${created.fileName ?? 'the file'}` })
      navigate(WORKSPACE_PATHS.conversion(projectId, created.id))
    },
  })
  /**
   * Deletes as Gmail and Drive do: the file leaves the list at once, and the
   * request goes when the undo window closes. Undo before then and nothing was
   * sent. The toast leaves when the request goes, so Undo is never offered late.
   */
  function deleteWithUndo(entry: FileEntry) {
    const fileId = entry.fileId
    if (!fileId) return
    const dismiss = toast({
      body: `Deleted ${entry.name}`,
      uniqueID: `delete-${fileId}`,
      autoHideDuration: UNDO_WINDOW,
      endContent: (
        <Button
          label="Undo"
          variant="ghost"
          onClick={() => {
            deletes.undo(fileId)
            dismiss()
          }}
        />
      ),
    })
    deletes.schedule(fileId, {
      send: async () => {
        await deleteFile(token, fileId)
        // Read again before the file is shown again, so it does not flash back.
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['project-files', projectId] }),
          queryClient.invalidateQueries({ queryKey: ['conversions', projectId] }),
        ])
      },
      onSent: dismiss,
      onError: (error) => toast({ body: `Could not delete ${entry.name}: ${errorMessage(error)}`, type: 'error' }),
    })
  }

  const entries = withoutDeleted(projectEntries(projectId, conversions.data ?? [], files.data ?? []), deletes.hidden)
  const pending = conversions.isPending || files.isPending
  const loadError = conversions.error ?? files.error

  const open = (entry: FileEntry) => opener.openFile(entries.map(toPreview), entries.indexOf(entry))
  usePageCommands([{ id: 'add-file', label: 'Add file', keys: 'n', run: () => setAdding(true) }])
  usePaletteFiles(entries.map((entry) => ({ id: `${entry.type}-${entry.id}`, name: entry.name, open: () => open(entry) })))
  const addButton = <Button label="Add file" variant="primary" tooltip="Add file (N)" icon={<Icon icon="upload" />} onClick={() => setAdding(true)} />

  return (
    <WorkspacePage
      header={
        <PageHeader
          trail={[{ label: 'Projects', href: WORKSPACE_PATHS.home }]}
          title={project?.name ?? 'Project'}
          meta={pending ? [] : [<Text key="count" color="secondary">{entries.length === 1 ? '1 file' : `${entries.length} files`}</Text>]}
          actions={addButton}
        />
      }
    >
      <VStack gap={4}>
        {loadError ? (
          <NoticeBanner
            status="error"
            title="Could not load the files"
            description={errorMessage(loadError)}
            endContent={
              <Button
                label="Retry"
                variant="secondary"
                onClick={() => {
                  void conversions.refetch()
                  void files.refetch()
                }}
                isLoading={conversions.isFetching || files.isFetching}
              />
            }
          />
        ) : null}
        {pending ? <TableSkeleton label="Loading the files" /> : null}
        {!pending && !loadError ? (
          <FilesTable
            token={token}
            entries={entries}
            isOpen={opener.isOpen}
            onOpen={open}
            onOpenInfo={(href) => navigate(href)}
            convertLabel={`Convert: ${workflow?.title ?? 'Convert'}`}
            onConvert={(entry) => {
              if (!entry.fileId) return
              convert.mutate(entry.fileId, {
                onError: (error) => toast({ body: `Could not start the conversion: ${errorMessage(error)}`, type: 'error' }),
              })
            }}
            onDelete={deleteWithUndo}
            emptyState={
              <EmptyState
                icon={<Icon icon="upload" size="lg" />}
                title="No files yet"
                headingLevel={2}
                actions={addButton}
              />
            }
          />
        ) : null}
      </VStack>
      <AddFileDialog projectId={projectId} isOpen={isAdding} onOpenChange={setAdding} convertLabel={workflow?.title} />
    </WorkspacePage>
  )
}
