import { useImperativeAlertDialog } from '@astryxdesign/core/AlertDialog'
import { Button } from '@astryxdesign/core/Button'

import { allowedCommands } from './runState'
import type { Run, RunCommand } from './types'


type RunControlsProps = {
  run: Pick<Run, 'spec' | 'status' | 'settled'>
  onCommand: (command: RunCommand) => void
  /** The command being sent, if any: its button shows as loading. */
  sendingCommand?: RunCommand
  /** Commands this page does not offer, such as running a finished conversion again. */
  hide?: RunCommand[]
  /** What the run is to the person, for the cancel button and its question: "conversion". */
  noun?: string
}

/**
 * The commands a run allows now, as buttons: the first is primary, Cancel asks
 * first. A button shows as loading while its command is sent. Renders buttons
 * only, for a row of actions.
 */
export function RunControls({ run, onCommand, sendingCommand, hide = [], noun = 'run' }: RunControlsProps) {
  const labels: Record<RunCommand, string> = {
    suspend: 'Pause',
    resume: 'Resume',
    cancel: `Cancel ${noun}`,
    retry: 'Retry',
    restart: 'Run again',
  }
  const confirm = useImperativeAlertDialog()
  const commands = allowedCommands(run).filter((command) => !hide.includes(command))

  const send = (command: RunCommand) => {
    if (command !== 'cancel') return onCommand(command)
    confirm.show({
      title: `Cancel this ${noun}?`,
      description: `The ${noun} stops and its unfinished steps do not run. You can retry it afterwards.`,
      actionLabel: `Cancel ${noun}`,
      cancelLabel: 'Keep running',
      onAction: () => {
        confirm.hide()
        onCommand('cancel')
      },
    })
  }

  return (
    <>
      {commands.map((command, index) => (
        <Button
          key={command}
          label={labels[command]}
          variant={index === 0 && command !== 'cancel' ? 'primary' : 'secondary'}
          onClick={() => send(command)}
          isLoading={sendingCommand === command}
          isDisabled={sendingCommand != null && sendingCommand !== command}
        />
      ))}
      {confirm.element}
    </>
  )
}
