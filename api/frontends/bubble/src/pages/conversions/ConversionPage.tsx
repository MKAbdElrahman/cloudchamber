import { useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { FilmIcon, MusicalNoteIcon } from '@heroicons/react/24/outline'

import { Button } from '@astryxdesign/core/Button'
import { useAnnounce, useMediaQuery } from '@astryxdesign/core/hooks'
import { Icon } from '@astryxdesign/core/Icon'
import { HStack, LayoutPanel, VStack } from '@astryxdesign/core/Layout'
import { ProgressBar } from '@astryxdesign/core/ProgressBar'
import { Section } from '@astryxdesign/core/Section'
import { Heading, Text } from '@astryxdesign/core/Text'
import { Timer } from '@astryxdesign/core/Timer'
import { useToast } from '@astryxdesign/core/Toast'
import { useFileOpener } from '@/app/fileOpener'
import {
  ConversionDetails,
  ConversionFiles,
  ConversionSteps,
  commandConversion,
  conversionNotice,
  documentOf,
  useConversion,
  useConversionProgress,
  workflowAdapter,
  type Conversion,
  type PreviewFile,
} from '@/features/conversion'
import { useProject } from '@/features/projects'
import { errorMessage } from '@/shared/api'
import { DETAIL_CONTENT_WIDTH, DETAIL_PANEL_WIDTH, NoticeBanner, PageHeader, SHELL_NARROW_QUERY, TextSkeleton, WORKSPACE_PATHS, WorkspacePage } from '@/shared/layout'
import { mediaKindOf, mediaLabel } from '@/shared/media'
import { RUN_STATE_LABEL, RunControls, RunStatusLabel, isClosedPhase, runState, useWorkflow, type RunCommand } from '@/shared/runs'

/** What the person is told once a command is sent. */
const COMMAND_DONE: Record<RunCommand, string> = {
  suspend: 'Paused the conversion',
  resume: 'Resumed the conversion',
  cancel: 'Canceled the conversion',
  retry: 'Retrying the conversion',
  restart: 'Started the conversion again',
}

/** The source file a conversion read, as the file dialog opens it. */
function recordingOf(conversion: Conversion): PreviewFile | undefined {
  if (!conversion.fileId) return undefined
  return { id: conversion.fileId, type: 'recording', name: conversion.fileName ?? 'Source file', kind: mediaKindOf(conversion.fileName), fileId: conversion.fileId }
}

/** The document a conversion wrote, as the file dialog opens it. */
function documentFileOf(conversion: Conversion): PreviewFile | undefined {
  const document = documentOf(conversion)
  if (!document) return undefined
  return { id: conversion.id, type: 'document', name: document.name, kind: mediaKindOf(conversion.fileName), conversion }
}

/**
 * One conversion, as the Astryx detail page: its steps and files in the main
 * column, its details in the rail, and the run's commands in the header.
 */
export function ConversionPage({ token }: { token: string }) {
  const { projectId = '', conversionId = '' } = useParams()
  const queryClient = useQueryClient()
  const toast = useToast()
  const opener = useFileOpener()
  const project = useProject(projectId)
  const isNarrow = useMediaQuery(SHELL_NARROW_QUERY)
  const query = useConversion(token, conversionId)
  const conversion = query.data
  const progress = useConversionProgress(token, conversion)

  const command = useMutation({
    mutationFn: (name: RunCommand) => commandConversion(token, conversionId, name),
    onSuccess: async (_done, name) => {
      await queryClient.invalidateQueries({ queryKey: ['conversion', conversionId] })
      await queryClient.invalidateQueries({ queryKey: ['conversions'] })
      toast({ body: COMMAND_DONE[name] })
    },
    onError: (error) => toast({ body: `Could not change the conversion: ${errorMessage(error)}`, type: 'error' }),
  })

  // Say a run's new state aloud when it changes while the page is open, not on first load.
  const state = conversion ? runState(conversion.run.status.phase) : undefined
  const announce = useAnnounce({ hasReplace: true })
  const lastState = useRef(state)
  useEffect(() => {
    if (state && lastState.current && state !== lastState.current) announce(`Conversion ${RUN_STATE_LABEL[state].toLowerCase()}`)
    lastState.current = state
  }, [state, announce])

  const workflow = useWorkflow(token, conversion?.workflow ?? '')
  const trail = [
    { label: 'Projects', href: WORKSPACE_PATHS.home },
    { label: project?.name ?? 'Project', href: WORKSPACE_PATHS.project(projectId) },
  ]
  if (!conversion) {
    return (
      <WorkspacePage contentWidth={DETAIL_CONTENT_WIDTH} header={<PageHeader trail={trail} title="Conversion" />}>
        {query.isError ? (
          <NoticeBanner
            status="error"
            title="Could not load the conversion"
            description={errorMessage(query.error)}
            endContent={<Button label="Retry" variant="secondary" onClick={() => void query.refetch()} isLoading={query.isFetching} />}
          />
        ) : (
          <TextSkeleton label="Loading the conversion" />
        )}
      </WorkspacePage>
    )
  }

  const kind = mediaKindOf(conversion.fileName)
  const isRunning = !isClosedPhase(conversion.run.status.phase)
  const startedAt = conversion.run.dateCreated ?? conversion.dateCreated
  const notice = progress ? conversionNotice(progress.phase, progress.stages, progress.reason) : null
  const overall = progress && progress.stages.length > 0 ? Math.round((progress.completedCount / progress.stages.length) * 100) : 0
  const recording = recordingOf(conversion)
  const document = documentFileOf(conversion)
  // The source file, and every file its workflow makes.
  const fileCount = 1 + workflowAdapter(conversion.workflow).outputRoles.length
  const details = <ConversionDetails conversion={conversion} recordingName={conversion.fileName} kind={kind} />

  return (
    <WorkspacePage
      contentWidth={DETAIL_CONTENT_WIDTH}
      header={
        <PageHeader
          trail={trail}
          title={workflow?.title ?? 'Conversion'}
          meta={[
            <HStack key="file" gap={1} vAlign="center">
              <Icon icon={kind === 'audio' ? MusicalNoteIcon : FilmIcon} size="sm" color="secondary" />
              <Text color="secondary">{conversion.fileName ?? mediaLabel(kind)}</Text>
            </HStack>,
            state ? <RunStatusLabel key="state" state={state} /> : null,
            isRunning && startedAt ? <Timer key="took" startTime={Date.parse(startedAt)} type="body" color="secondary" /> : null,
          ]}
          actions={
            <RunControls
              run={conversion.run}
              onCommand={(name) => command.mutate(name)}
              sendingCommand={command.isPending ? command.variables : undefined}
              hide={['restart']}
              noun="conversion"
            />
          }
        />
      }
      end={
        isNarrow ? undefined : (
          <LayoutPanel width={DETAIL_PANEL_WIDTH} role="complementary" label="Details" isScrollable>
            <VStack gap={3}>
              <Heading level={2}>Details</Heading>
              {details}
            </VStack>
          </LayoutPanel>
        )
      }
    >
      <VStack gap={4}>
        {notice ? (
          <NoticeBanner
            status={notice.status}
            title={notice.title}
            description={notice.description}
          />
        ) : null}
        {progress ? (
          <Section>
            <VStack gap={4}>
              <ConversionSteps progress={progress} />
              {isRunning ? <ProgressBar label="Conversion progress" isLabelHidden value={overall} /> : null}
            </VStack>
          </Section>
        ) : null}
        <Section>
          <VStack gap={4}>
            <HStack gap={2} vAlign="center">
              <Heading level={2}>Files</Heading>
              <Text color="secondary">{`${fileCount} files`}</Text>
            </HStack>
            <ConversionFiles
              conversion={conversion}
              recording={{ name: conversion.fileName || 'Source file', kind }}
              stages={progress?.stages}
              onOpenRecording={recording ? () => opener.openFile([recording], 0) : undefined}
              onOpenDocument={document ? () => opener.openFile([document], 0) : undefined}
            />
          </VStack>
        </Section>
        {/* Narrow screens: the details follow the main column, as the Astryx detail template does. */}
        {isNarrow ? (
          <VStack gap={3}>
            <Heading level={2}>Details</Heading>
            {details}
          </VStack>
        ) : null}
      </VStack>
    </WorkspacePage>
  )
}
