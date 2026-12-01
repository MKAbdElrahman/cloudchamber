import { ProgressBar } from '@astryxdesign/core/ProgressBar'
import { Spinner } from '@astryxdesign/core/Spinner'
import { Step, Stepper } from '@astryxdesign/core/Stepper'
import { Text } from '@astryxdesign/core/Text'

import { formatDuration } from './duration'
import type { StepState, StepView } from './runState'

/** A stopped step's color: Astryx's semantic status. Steps that ran or wait keep the Stepper's own. */
const STATUS: Partial<Record<StepState, 'error' | 'warning'>> = {
  failed: 'error',
  canceled: 'warning',
}

/** On the label row's end: a live step's percent, or how long an ended step took. */
function stepEnd(step: StepView): string | undefined {
  if ((step.state === 'current' || step.state === 'paused') && step.progress != null) return `${Math.round(step.progress * 100)}%`
  if (step.durationMs != null) return formatDuration(step.durationMs)
  return undefined
}

/**
 * The steps of a run of any workflow, in Astryx's vertical Stepper: done steps
 * carry its check, the step the run is on is the active one (a spinner while
 * it works, its progress beneath), and a step that failed or was canceled
 * takes the error or warning status.
 */
export function RunSteps({ steps, label }: { steps: StepView[]; label: string }) {
  const firstOpen = steps.findIndex((step) => step.state !== 'done')
  const activeStep = firstOpen === -1 ? steps.length : firstOpen

  return (
    <Stepper activeStep={activeStep} orientation="vertical" label={label}>
      {steps.map((step, index) => {
        const end = stepEnd(step)
        const isLive = step.state === 'current' || step.state === 'paused'
        return (
          <Step
            key={step.key}
            step={index}
            label={step.label}
            description={step.detail || undefined}
            status={STATUS[step.state]}
            indicator={step.state === 'current' ? <Spinner size="sm" aria-label="Running" /> : 'auto'}
            endContent={end ? <Text type="supporting">{end}</Text> : undefined}
          >
            {isLive ? (
              <ProgressBar
                label={step.detail || step.label}
                isLabelHidden
                value={Math.round((step.progress ?? 0) * 100)}
                isIndeterminate={step.progress == null}
                variant={step.state === 'paused' ? 'neutral' : 'accent'}
              />
            ) : undefined}
          </Step>
        )
      })}
    </Stepper>
  )
}
