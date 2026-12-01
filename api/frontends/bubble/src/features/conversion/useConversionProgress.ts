import { useWorkflow } from '@/shared/runs'

import { progressFromConversion, type ConversionProgress } from './conversionProgress'
import type { Conversion } from './types'
import { workflowAdapter } from './workflows'

/** One conversion's progress: its workflow's steps, in the state the run recorded for each. */
export function useConversionProgress(token: string, job: Conversion | undefined): ConversionProgress | null {
  const workflow = useWorkflow(token, job?.workflow ?? '')
  if (!job) return null
  return progressFromConversion(
    {
      phase: job.run.status.phase,
      message: job.run.status.message,
      steps: job.steps,
      outputs: job.outputs,
    },
    workflow,
    workflowAdapter(job.workflow),
  )
}
