import { useQuery } from '@tanstack/react-query'

import { listWorkflows } from './api'
import type { Workflow } from './types'

/** How often a run that is moving is read again. */
export const LIVE_RUN_INTERVAL_MS = 1000

/** The workflows the service can start. They change only when the service is deployed. */
export function useWorkflows(token: string) {
  return useQuery({
    queryKey: ['workflows'],
    queryFn: () => listWorkflows(token),
    enabled: Boolean(token),
    staleTime: 10 * 60_000,
  })
}

/** One workflow by name, once the workflows have loaded. */
export function useWorkflow(token: string, name: string): Workflow | undefined {
  return useWorkflows(token).data?.find((workflow) => workflow.name === name)
}
