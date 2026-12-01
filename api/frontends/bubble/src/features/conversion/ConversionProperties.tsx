import { Button } from '@astryxdesign/core/Button'
import { Icon } from '@astryxdesign/core/Icon'
import { List, ListItem } from '@astryxdesign/core/List'
import { DocumentIcon, DocumentTextIcon, FilmIcon, MusicalNoteIcon } from '@heroicons/react/24/outline'
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList'
import { Text } from '@astryxdesign/core/Text'
import { Timestamp } from '@astryxdesign/core/Timestamp'
import { mediaLabel, type SourceMediaKind } from '@/shared/media'
import { formatDuration, isClosedPhase, spanMs, type StepView } from '@/shared/runs'
import { StatusLabel } from '@/shared/layout'

import type { Conversion } from './types'
import { workflowAdapter } from './workflows'

type OutputState = 'ready' | 'pending' | 'none'

function outputState(fileId: string | null | undefined, madeByStep: boolean, closed: boolean): OutputState {
  if (fileId || madeByStep) return 'ready'
  return closed ? 'none' : 'pending'
}

function Output({ state }: { state: OutputState }) {
  switch (state) {
    case 'ready':
      return <StatusLabel variant="success" label="Ready" />
    case 'pending':
      return <StatusLabel variant="neutral" label="Not yet" />
    case 'none':
      return <Text color="secondary">Not produced</Text>
  }
}

type ConversionDetailsProps = {
  /** The conversion, once there is one. A recording without a conversion shows only its own facts. */
  conversion?: Conversion
  recordingName?: string
  kind: SourceMediaKind
  /** When the recording was added, for a recording without a conversion. */
  addedAt?: string
}

/** The facts about a recording and its conversion: what it is, when it ran, and how long it took. */
export function ConversionDetails({ conversion, recordingName, kind, addedAt }: ConversionDetailsProps) {
  const run = conversion?.run
  const started = run?.dateCreated ?? conversion?.dateCreated
  const ended = run?.status.dateClosed
  const took = spanMs(started, ended)

  return (
    <MetadataList>
      <MetadataListItem label="Source file">{recordingName ?? '—'}</MetadataListItem>
      <MetadataListItem label="Type">{mediaLabel(kind)}</MetadataListItem>
      {!conversion && addedAt ? (
        <MetadataListItem label="Added">
          <Timestamp value={addedAt} format="auto" type="body" color="primary" />
        </MetadataListItem>
      ) : null}
      {started ? (
        <MetadataListItem label="Started">
          <Timestamp value={started} format="auto" type="body" color="primary" />
        </MetadataListItem>
      ) : null}
      {ended ? (
        <MetadataListItem label="Ended">
          <Timestamp value={ended} format="auto" type="body" color="primary" />
        </MetadataListItem>
      ) : null}
      {took != null ? <MetadataListItem label="Duration">{formatDuration(took)}</MetadataListItem> : null}
      {run && run.status.attempt > 0 ? <MetadataListItem label="Attempt">{String(run.status.attempt)}</MetadataListItem> : null}
    </MetadataList>
  )
}

type ConversionFilesProps = {
  /** The conversion, once there is one. Without it only the recording shows. */
  conversion?: Conversion
  recording: { name: string; kind: SourceMediaKind }
  stages?: StepView[]
  /** Open the recording in its player; left out while it is still uploading. */
  onOpenRecording?: () => void
  /** Open the document the conversion wrote, once it has. */
  onOpenDocument?: () => void
}

/**
 * The files of a conversion, as the Astryx detail page lists a record's items:
 * the recording that went in, then every file its workflow makes, each with
 * whether it is ready, and Open on the ones a person reads or plays.
 */
export function ConversionFiles({ conversion, recording, stages = [], onOpenRecording, onOpenDocument }: ConversionFilesProps) {
  const closed = conversion ? isClosedPhase(conversion.run.status.phase) : false
  const adapter = conversion ? workflowAdapter(conversion.workflow) : undefined
  // The run names its files when it closes; while it runs, a finished step means its file is made.
  const isStepDone = (step: string | undefined) =>
    step != null && stages.some((stage) => stage.state === 'done' && stage.key.slice(stage.key.lastIndexOf('.') + 1) === step)

  return (
    <List aria-label="Files" density="balanced">
      <ListItem
        startContent={<Icon icon={recording.kind === 'audio' ? MusicalNoteIcon : FilmIcon} color="secondary" />}
        label={recording.name}
        description="Source file"
        endContent={onOpenRecording ? <Button label="Open" variant="secondary" size="sm" onClick={onOpenRecording} /> : undefined}
      />
      {conversion && adapter
        ? adapter.outputRoles.map(({ role, label, step }) => {
            const state = outputState(conversion.outputs.find((output) => output.role === role)?.fileId, isStepDone(step), closed)
            const isReadable = role === adapter.readableRole && state === 'ready'
            return (
              <ListItem
                key={role}
                startContent={<Icon icon={role === adapter.readableRole ? DocumentTextIcon : DocumentIcon} color="secondary" />}
                label={label}
                description={state === 'ready' ? undefined : <Output state={state} />}
                endContent={isReadable && onOpenDocument ? <Button label="Open" variant="secondary" size="sm" onClick={onOpenDocument} /> : undefined}
              />
            )
          })
        : null}
    </List>
  )
}
