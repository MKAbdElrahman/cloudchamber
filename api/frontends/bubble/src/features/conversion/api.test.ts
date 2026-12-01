import { describe, expect, it } from 'vitest'

import { conversionFromRun } from './api'
import type { ConversionRun } from './types'

function run(partial: Partial<ConversionRun['status']>, spec: Partial<ConversionRun['spec']> = {}): ConversionRun {
  return {
    id: 'run-1',
    workflow: 'media2doc',
    ownerId: 'owner-1',
    projectId: 'project-1',
    generation: 1,
    settled: false,
    spec: { input: { fileId: 'file-1' }, suspend: false, cancel: false, attempt: 1, resumeFrom: 'start', ...spec },
    status: { phase: 'running', observedGeneration: 1, attempt: 1, steps: [], ...partial },
    dateCreated: '2026-11-28T10:00:00Z',
    dateUpdated: '2026-11-28T10:00:05Z',
  }
}

describe('conversionFromRun', () => {
  it('reads the recording from the input and its name from the project files', () => {
    const job = conversionFromRun(run({}), new Map([['file-1', 'week-03.mp4']]))
    expect(job).toMatchObject({ id: 'run-1', projectId: 'project-1', fileId: 'file-1', fileName: 'week-03.mp4' })
    expect(job.outputs).toEqual([])
  })

  it('reads the produced files from the result of a finished run', () => {
    const job = conversionFromRun(
      run({ phase: 'succeeded', result: { sourceFileId: 'file-1', audioFileId: 'audio-1', transcriptFileId: 'transcript-1', documentFileId: 'doc-1' } }),
      new Map([['doc-1', 'week-03.md']]),
    )
    expect(job.outputs).toEqual([
      { role: 'audio', label: 'Audio', fileId: 'audio-1', name: undefined },
      { role: 'transcript', label: 'Transcript', fileId: 'transcript-1', name: undefined },
      { role: 'document', label: 'Document', fileId: 'doc-1', name: 'week-03.md' },
    ])
  })

  it('carries the run itself, for the parts of a page that work on any run', () => {
    const source = run({}, { suspend: true })
    expect(conversionFromRun(source).run).toBe(source)
  })
})
