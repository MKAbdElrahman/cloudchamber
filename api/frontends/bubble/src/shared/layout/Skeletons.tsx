import { HStack, VStack } from '@astryxdesign/core/Layout'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden'

/** The height of one line of body text, so a skeleton sits where the text will. */
const LINE_HEIGHT = 16

/** How wide each line of a text skeleton is, repeating, so it reads as a paragraph and not a block. */
const LINE_WIDTHS = ['100%', '92%', '97%', '70%'] as const

/** The tables' name, status and date columns, in their 3 : 2 : 1 share of the row. */
const COLUMN_WIDTHS = ['48%', '30%', '14%'] as const

type TableSkeletonProps = {
  rows?: number
  /** What is loading, for a screen reader. */
  label: string
}

/** A table that has not loaded: rows in the tables' own 3 : 2 : 1 columns. */
export function TableSkeleton({ rows = 6, label }: TableSkeletonProps) {
  return (
    <VStack gap={4} role="status">
      <VisuallyHidden>{label}</VisuallyHidden>
      {Array.from({ length: rows }, (_, row) => (
        <HStack key={row} gap={4} vAlign="center">
          {COLUMN_WIDTHS.map((width, column) => (
            <Skeleton key={column} width={width} height={LINE_HEIGHT} index={row * COLUMN_WIDTHS.length + column} />
          ))}
        </HStack>
      ))}
    </VStack>
  )
}

type TextSkeletonProps = {
  lines?: number
  /** What is loading, for a screen reader. */
  label: string
}

/** A page of text that has not loaded: a heading, then lines. */
export function TextSkeleton({ lines = 8, label }: TextSkeletonProps) {
  return (
    <VStack gap={3} role="status">
      <VisuallyHidden>{label}</VisuallyHidden>
      <Skeleton width="40%" height={LINE_HEIGHT * 1.5} />
      {Array.from({ length: lines }, (_, line) => (
        <Skeleton key={line} width={LINE_WIDTHS[line % LINE_WIDTHS.length]} height={LINE_HEIGHT} index={line + 1} />
      ))}
    </VStack>
  )
}
