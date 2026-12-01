import type { DocumentFormat } from '../documentBody'
import type { StepView } from '@/shared/runs'

import type { ConversionOutput, ConversionRun, WorkflowAdapter } from '../types'

/** The input of the media2doc workflow: the recording to convert. */
type Media2docInput = { fileId?: string }

/** The result of the media2doc workflow: the file each step produced. */
type Media2docResult = {
  sourceFileId?: string
  audioFileId?: string
  transcriptFileId?: string
  keyFramesFileId?: string
  documentFileId?: string
}

/** Each output, the result field it is read from, and its name for a person. */
const OUTPUTS: { role: string; label: string; field: keyof Media2docResult; step: string }[] = [
  { role: 'audio', label: 'Audio', field: 'audioFileId', step: 'ExtractAudio' },
  { role: 'transcript', label: 'Transcript', field: 'transcriptFileId', step: 'Transcribe' },
  { role: 'frames', label: 'Key frames', field: 'keyFramesFileId', step: 'ExtractKeyFrames' },
  { role: 'document', label: 'Document', field: 'documentFileId', step: 'ComposeDocument' },
]

/** The step keys this workflow shows differently. They are the activity type names. */
const KEY_FRAMES_STEP = 'media2doc.ExtractKeyFrames'
const DOCUMENT_STEP = 'media2doc.ComposeDocument'

function input(run: ConversionRun): Media2docInput {
  return (run.spec.input ?? {}) as Media2docInput
}

function result(run: ConversionRun): Media2docResult {
  return (run.status.result ?? {}) as Media2docResult
}

/** The format a document is in, read from its name. */
export function documentFormat(name: string | null | undefined): DocumentFormat {
  return name?.trim().toLowerCase().endsWith('.pdf') ? 'pdf' : 'markdown'
}

/** The media2doc workflow: one recording in; its audio, transcript, key frames and one document out. */
export const media2doc: WorkflowAdapter = {
  name: 'media2doc',
  outputRoles: OUTPUTS.map(({ role, label, step }) => ({ role, label, step })),
  readableRole: 'document',

  inputFileId(run) {
    return input(run).fileId ?? result(run).sourceFileId
  },

  outputs(run, names) {
    const produced = result(run)
    return OUTPUTS.flatMap(({ role, label, field }): ConversionOutput[] => {
      const fileId = produced[field]?.trim()
      if (!fileId) return []
      return [{ role, label, fileId, name: names.get(fileId) }]
    })
  },

  adjustStages(stages, { state, outputs }) {
    const document = outputs.find((output) => output.role === 'document')
    return stages.map((stage): StepView => {
      // A recording with no picture has no frames to choose, so the run never schedules that step.
      if (stage.key === KEY_FRAMES_STEP && stage.state === 'upcoming' && state === 'finished') {
        return { ...stage, state: 'done', detail: 'No frames.' }
      }
      // The last step says what the document is.
      if (stage.key === DOCUMENT_STEP && stage.state === 'done' && document) {
        return { ...stage, detail: documentFormat(document.name) === 'pdf' ? 'PDF' : 'Markdown' }
      }
      return stage
    })
  },
}
