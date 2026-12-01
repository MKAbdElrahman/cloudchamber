import type { Conversion, ConversionOutput, WorkflowAdapter } from '../types'

import { media2doc } from './media2doc'

export { documentFormat } from './media2doc'

const ADAPTERS: Record<string, WorkflowAdapter> = {
  [media2doc.name]: media2doc,
}

/** The workflow a new conversion runs, and the one the pages list, until people choose among several. */
export const DEFAULT_WORKFLOW = media2doc.name

/**
 * The adapter for a workflow. A workflow without one still shows as a run with
 * its steps and states; only its input and outputs are not read.
 */
export function workflowAdapter(name: string): WorkflowAdapter {
  return (
    ADAPTERS[name] ?? {
      name,
      outputRoles: [],
      inputFileId: () => undefined,
      outputs: () => [],
    }
  )
}

/** The output a person opens to read a conversion's result, once the run has written it. */
export function readableOutput(conversion: Pick<Conversion, 'workflow' | 'outputs'>): ConversionOutput | undefined {
  const role = workflowAdapter(conversion.workflow).readableRole
  return role ? conversion.outputs.find((output) => output.role === role) : undefined
}
