import type { Run, RunState, RunStep, StepView } from '@/shared/runs'

/** A run of any conversion workflow. Its input and result belong to the workflow; its adapter reads them. */
export type ConversionRun = Run

/** One file a conversion produced, in the role its workflow gives it. */
export type ConversionOutput = {
  role: string
  /** The role's name for a person, such as "Key frames". */
  label: string
  fileId: string
  /** The file's name in the project, when the project lists it. */
  name?: string
}

/** One role a workflow can produce a file in, so a page can show the ones it did not. */
export type OutputRole = {
  role: string
  label: string
  /**
   * The step that makes it, by its name without the workflow in front. The run
   * names its output files only when it closes; until then a finished step
   * says the file is made.
   */
  step?: string
}

/**
 * What only a workflow knows, kept in one place per workflow: where its input
 * file and its outputs sit in the run, which output a person reads, and any
 * step it shows differently. The pages read conversions only through this.
 */
export type WorkflowAdapter = {
  name: string
  outputRoles: OutputRole[]
  /** The role of the output a person opens to read the result, if there is one. */
  readableRole?: string
  inputFileId(run: ConversionRun): string | undefined
  outputs(run: ConversionRun, names: Map<string, string>): ConversionOutput[]
  adjustStages?(stages: StepView[], context: { state: RunState; outputs: ConversionOutput[] }): StepView[]
}

/**
 * One conversion, as the pages read it: a run of a conversion workflow, with its
 * input file and its outputs read by the workflow's adapter and named from the
 * project. `run` is the run itself, for the parts of a page that work on any run.
 */
export type Conversion = {
  id: string
  run: ConversionRun
  /** The workflow it is a run of. */
  workflow: string
  ownerId?: string
  projectId?: string
  fileId?: string
  fileName?: string
  /** The steps the workers reported, in the order they started. */
  steps?: RunStep[]
  /** The files it produced, in their roles. Empty until a step writes one. */
  outputs: ConversionOutput[]
  dateCreated?: string
  dateUpdated?: string
}
