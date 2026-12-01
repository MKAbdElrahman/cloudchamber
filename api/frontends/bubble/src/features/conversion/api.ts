import { commandRun, createRun, getRun, listRuns, type RunCommand } from '@/shared/runs'
import { apiFetch } from '@/shared/api'

import type { Conversion, ConversionRun } from './types'
import { DEFAULT_WORKFLOW, workflowAdapter } from './workflows'

type NamedFile = { id: string; name: string }

/** A run as a conversion, read by its workflow's adapter. `names` maps a file id to its name in the project. */
export function conversionFromRun(run: ConversionRun, names: Map<string, string> = new Map()): Conversion {
  const adapter = workflowAdapter(run.workflow)
  const fileId = adapter.inputFileId(run)
  return {
    id: run.id,
    run,
    workflow: run.workflow,
    ownerId: run.ownerId,
    projectId: run.projectId,
    fileId,
    fileName: fileId ? names.get(fileId) : undefined,
    steps: run.status.steps ?? [],
    outputs: adapter.outputs(run, names),
    dateCreated: run.dateCreated,
    dateUpdated: run.dateUpdated,
  }
}

/** File names in one project, by file id. A project that cannot be read has none. */
async function fileNames(token: string, projectId: string): Promise<Map<string, string>> {
  try {
    const data = await apiFetch<{ items?: NamedFile[] }>(`/v1/projects/${encodeURIComponent(projectId)}/files`, {
      method: 'GET',
      token,
    })
    return new Map((data.items ?? []).map((file) => [file.id, file.name]))
  } catch {
    return new Map()
  }
}

export async function createConversion(token: string, projectId: string, fileId: string, idempotencyKey?: string): Promise<Conversion> {
  const run = await createRun(token, { workflow: DEFAULT_WORKFLOW, projectId, input: { fileId }, idempotencyKey })
  return conversionFromRun(run)
}

export function readFileURL(token: string, fileId: string) {
  return apiFetch<{ url: string; expiresAt: string }>(`/v1/files/${encodeURIComponent(fileId)}/url`, {
    method: 'GET',
    token,
  })
}

/** The conversions in one project, newest first. */
export async function listConversions(token: string, projectId: string): Promise<Conversion[]> {
  const [runs, names] = await Promise.all([
    listRuns(token, { projectId, workflow: DEFAULT_WORKFLOW }),
    fileNames(token, projectId),
  ])
  return runs.map((run) => conversionFromRun(run, names))
}

export async function getConversion(token: string, conversionId: string): Promise<Conversion> {
  const run = await getRun(token, conversionId)
  return conversionFromRun(run, await fileNames(token, run.projectId))
}

/** Give a conversion a command. It is a run, so it takes the commands every run takes. */
export async function commandConversion(token: string, conversionId: string, command: RunCommand): Promise<Conversion> {
  return conversionFromRun(await commandRun(token, conversionId, command))
}
