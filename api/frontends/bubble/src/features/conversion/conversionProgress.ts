import { activeStepIndex, runState, stepViews, type RunPhase, type RunState, type Workflow, type RunStep, type StepView } from '@/shared/runs'

import type { ConversionOutput, WorkflowAdapter } from './types'

/**
 * A conversion's steps. The order and the names come from the workflow, and the
 * state of each step comes from the run. Anything only one workflow shows
 * differently comes from that workflow's adapter.
 */

export type ConversionProgress = {
  phase: RunState
  /** Index of the live step, or the step count when every step is done. */
  activeStep: number
  completedCount: number
  stages: StepView[]
  headline: string
  /** Server failure text, when the run recorded one. */
  reason?: string
}

export type ConversionProgressInput = {
  /** The run's phase, as the platform reports it. */
  phase: RunPhase
  /** The files the run has produced so far. */
  outputs?: ConversionOutput[]
  /** The run's message. It is the failure's reason when the run failed. */
  message?: string | null
  steps?: RunStep[] | null
}

export type ConversionNotice = {
  status: 'error' | 'warning'
  title: string
  description: string
}

/** The persistent message for a job that stopped. A running job has none. */
export function conversionNotice(
  phase: RunState,
  stages: StepView[],
  failureMessage?: string | null,
): ConversionNotice | null {
  const stopped = stages.find((stage) => stage.state === 'failed' || stage.state === 'canceled')
  const name = stopped?.label ?? 'This step'
  switch (phase) {
    case 'failed': {
      const reason = failureMessage?.trim() ?? ''
      return {
        status: 'error',
        title: 'Failed',
        description: reason ? `${name} failed. ${reason}` : `${name} failed.`,
      }
    }
    case 'canceled':
      if (!stopped) {
        const finished = stages.filter((stage) => stage.state === 'done')
        const after = finished[finished.length - 1]?.label
        return {
          status: 'warning',
          title: 'Canceled',
          description: after ? `Canceled after ${after}.` : 'Canceled.',
        }
      }
      return {
        status: 'warning',
        title: 'Canceled',
        description: `Canceled during ${name}.`,
      }
    case 'waiting':
    case 'running':
    case 'paused':
    case 'finished':
      return null
  }
}

function headlineFor(phase: RunState, stages: StepView[], failureMessage?: string | null): string {
  const notice = conversionNotice(phase, stages, failureMessage)
  if (notice) return notice.description
  const live = stages.find((stage) => stage.state === 'current' || stage.state === 'paused')
  switch (phase) {
    case 'finished':
      return stages[stages.length - 1]?.detail ?? ''
    case 'running':
      return live ? live.detail : 'Starting.'
    case 'paused':
      return live ? `Paused during ${live.label}.` : 'Paused.'
    case 'waiting':
      return 'Waiting.'
    case 'failed':
    case 'canceled':
      return ''
  }
}

/**
 * `workflow` names and orders the steps; until it has loaded, the steps the run
 * reported are shown under their keys. `adapter` adds what only that workflow knows.
 */
export function progressFromConversion(
  job: ConversionProgressInput,
  workflow?: Pick<Workflow, 'steps'>,
  adapter?: Pick<WorkflowAdapter, 'adjustStages'>,
): ConversionProgress {
  const phase = runState(job.phase)

  const views = stepViews(job.steps, workflow)
  const stages = adapter?.adjustStages ? adapter.adjustStages(views, { state: phase, outputs: job.outputs ?? [] }) : views

  const reason = phase === 'failed' ? job.message?.trim() || undefined : undefined

  return {
    phase,
    activeStep: activeStepIndex(stages, phase === 'finished'),
    completedCount: stages.filter((stage) => stage.state === 'done').length,
    stages,
    headline: headlineFor(phase, stages, reason),
    reason,
  }
}
