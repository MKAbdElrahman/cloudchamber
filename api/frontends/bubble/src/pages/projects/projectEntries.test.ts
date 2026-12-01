import { describe, expect, it } from 'vitest'

import { conversionFromRun, type ConversionRun } from '@/features/conversion'
import type { ProjectFile } from '@/features/projects'

import { projectEntries, withoutDeleted } from './projectEntries'

function source(id: string, name: string, dateCreated = '2026-11-01T10:00:00Z'): ProjectFile {
  return { id, projectId: 'p', name, kind: 'source', contentType: 'video/mp4', dateCreated }
}

function conversion(id: string, fileId: string, result: Record<string, string> = {}, names = new Map<string, string>()) {
  const run = {
    id,
    workflow: 'media2doc',
    ownerId: 'o',
    projectId: 'p',
    generation: 1,
    settled: true,
    spec: { input: { fileId }, suspend: false, cancel: false, attempt: 1, resumeFrom: 'start' },
    status: { phase: 'succeeded', observedGeneration: 1, attempt: 1, steps: [], result },
    dateCreated: '2026-11-02T10:00:00Z',
    dateUpdated: '2026-11-02T11:00:00Z',
  } satisfies ConversionRun
  return conversionFromRun(run, names)
}

describe('projectEntries', () => {
  it('lists a recording and the document made from it as two files, side by side', () => {
    const entries = projectEntries(
      'p',
      [conversion('c1', 'f1', { documentFileId: 'd1' }, new Map([['f1', 'lesson.mp4'], ['d1', 'lesson.md']]))],
      [source('f1', 'lesson.mp4')],
    )
    expect(entries.map((entry) => [entry.type, entry.name, entry.id])).toEqual([
      ['document', 'lesson.md', 'c1'],
      ['recording', 'lesson.mp4', 'f1'],
    ])
    expect(entries.every((entry) => entry.href === '/p/p/conversions/c1')).toBe(true)
  })

  it('lists a recording with no conversion, with its own Info page', () => {
    const [entry] = projectEntries('p', [], [source('f1', 'talk.m4a')])
    expect(entry).toMatchObject({ type: 'recording', name: 'talk.m4a', href: undefined })
    expect(entry.job).toBeUndefined()
  })

  it('has no document row until the conversion has written one', () => {
    const entries = projectEntries('p', [conversion('c1', 'f1')], [source('f1', 'lesson.mp4')])
    expect(entries.map((entry) => entry.type)).toEqual(['recording'])
  })

  it('keeps the recording of a conversion whose file the project no longer lists', () => {
    const entries = projectEntries('p', [conversion('c1', 'gone', {}, new Map([['gone', 'old.mp4']]))], [])
    expect(entries).toEqual([expect.objectContaining({ type: 'recording', id: 'gone', name: 'old.mp4' })])
  })
})

describe('withoutDeleted', () => {
  const entries = projectEntries(
    'p',
    [conversion('c1', 'f1', { documentFileId: 'd1' }, new Map([['f1', 'lesson.mp4'], ['d1', 'lesson.md']]))],
    [source('f1', 'lesson.mp4'), source('f2', 'talk.m4a')],
  )

  it('hides a deleted recording and the document made from it', () => {
    expect(withoutDeleted(entries, new Set(['f1'])).map((entry) => entry.id)).toEqual(['f2'])
  })

  it('leaves other files alone', () => {
    expect(withoutDeleted(entries, new Set(['f2'])).map((entry) => entry.id)).toEqual(['c1', 'f1'])
  })

  it('returns the same list when nothing is deleted', () => {
    expect(withoutDeleted(entries, new Set())).toBe(entries)
  })
})
