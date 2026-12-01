import type { ReactNode } from 'react'
import { DocumentIcon, DocumentTextIcon, FilmIcon, MusicalNoteIcon } from '@heroicons/react/24/outline'

import { ContextMenu, type ContextMenuOption } from '@astryxdesign/core/ContextMenu'
import { Icon } from '@astryxdesign/core/Icon'
import { HStack } from '@astryxdesign/core/Layout'
import { Link } from '@astryxdesign/core/Link'
import { MoreMenu } from '@astryxdesign/core/MoreMenu'
import { Table, pixel, proportional, useTableSortable, useTableSortableState, type TableColumn } from '@astryxdesign/core/Table'
import { Text } from '@astryxdesign/core/Text'
import { Timestamp } from '@astryxdesign/core/Timestamp'
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden'
import { ConversionRowProgress } from '@/features/conversion'
import { StatusLabel } from '@/shared/layout'
import { RunStatusLabel, isClosedPhase, runState } from '@/shared/runs'

import type { FileEntry } from './projectEntries'

/** A file's status on one line: a document is ready; a recording says where its conversion is. */
function EntryStatus({ entry, token }: { entry: FileEntry; token: string }) {
  if (entry.type === 'document') return <StatusLabel variant="success" label="Ready" />
  const conversion = entry.conversion
  if (!conversion) return <StatusLabel variant="neutral" label="Not converted" />
  if (!isClosedPhase(conversion.run.status.phase)) return <ConversionRowProgress token={token} conversion={conversion} />
  return <RunStatusLabel state={runState(conversion.run.status.phase)} />
}

/** A file's kind at a glance, as a file manager shows it: a document, or the recording's medium. */
function entryIcon(entry: FileEntry) {
  if (entry.type === 'document') return DocumentTextIcon
  switch (entry.kind) {
    case 'audio':
      return MusicalNoteIcon
    case 'video':
      return FilmIcon
    case 'unknown':
      return DocumentIcon
  }
}

type RowActions = {
  onOpen: (entry: FileEntry) => void
  onOpenInfo: (href: string) => void
  onConvert: (entry: FileEntry) => void
  /** The action that starts a conversion, named after its workflow: "Convert: Recording to document". */
  convertLabel: string
  onDelete: (entry: FileEntry) => void
}

/** The same actions from the row's menu and from a right-click. */
function entryActions(entry: FileEntry, actions: RowActions): ContextMenuOption[] {
  const items: ContextMenuOption[] = [{ label: 'Open', onClick: () => actions.onOpen(entry) }]
  if (entry.href) items.push({ label: 'Get info', onClick: () => actions.onOpenInfo(entry.href!) })
  if (entry.type === 'recording' && !entry.conversion) items.push({ label: actions.convertLabel, onClick: () => actions.onConvert(entry) })
  // A file someone added can be deleted; a file a conversion made goes with its conversion.
  if (entry.type === 'recording') items.push({ type: 'divider' }, { label: 'Delete', variant: 'destructive', onClick: () => actions.onDelete(entry) })
  return items
}

function EntryName({ entry, isOpen, actions }: { entry: FileEntry; isOpen: boolean; actions: RowActions }) {
  const name = (
    <HStack gap={2} vAlign="center">
      <Icon icon={entryIcon(entry)} color="secondary" />
      {/* A Link with no address is a button: pressing the name opens the file. */}
      <Link onClick={() => actions.onOpen(entry)} aria-current={isOpen ? 'true' : undefined}>
        {entry.name}
      </Link>
    </HStack>
  )
  const items = entryActions(entry, actions)
  return (
    <ContextMenu presentation="adaptive" label={`Actions for ${entry.name}`} items={items}>
      {name}
    </ContextMenu>
  )
}

type FilesTableProps = {
  token: string
  entries: FileEntry[]
  /** Whether a file is the one open. */
  isOpen: (entryId: string) => boolean
  onOpen: (entry: FileEntry) => void
  onOpenInfo: (href: string) => void
  onConvert: (entry: FileEntry) => void
  convertLabel: string
  onDelete: (entry: FileEntry) => void
  /** What the table shows when the folder has no files, under its column headers. */
  emptyState: ReactNode
}

/**
 * A project's files as a file manager lists them: name with its kind, status,
 * when it changed, and a menu, with the same menu on a right-click. Name and
 * date sort from their headers.
 */
export function FilesTable({ token, entries, isOpen, onOpen, onOpenInfo, onConvert, convertLabel, onDelete, emptyState }: FilesTableProps) {
  const actions: RowActions = { onOpen, onOpenInfo, onConvert, convertLabel, onDelete }
  const { sortedData, sortConfig } = useTableSortableState<FileEntry>({
    data: entries,
    defaultSort: [{ sortKey: 'name', direction: 'ascending' }],
  })
  const sortable = useTableSortable<FileEntry>(sortConfig)

  const columns: TableColumn<FileEntry>[] = [
    {
      key: 'name',
      header: 'Name',
      sortable: true,
      width: proportional(3),
      renderCell: (entry) => <EntryName entry={entry} isOpen={isOpen(entry.id)} actions={actions} />,
    },
    { key: 'status', header: 'Status', width: proportional(2), renderCell: (entry) => <EntryStatus entry={entry} token={token} /> },
    {
      key: 'date',
      header: 'Modified',
      sortable: true,
      width: proportional(1),
      renderCell: (entry) => (entry.date ? <Timestamp value={entry.date} format="relative" /> : <Text color="secondary">—</Text>),
    },
    {
      key: 'actions',
      header: <VisuallyHidden>Actions</VisuallyHidden>,
      width: pixel(56),
      align: 'end',
      renderCell: (entry) => (
        <MoreMenu label={`Actions for ${entry.name}`} size="sm" alignment="end" presentation="adaptive" items={entryActions(entry, actions)} />
      ),
    },
  ]

  return (
    <Table<FileEntry>
      data={sortedData}
      columns={columns}
      idKey="id"
      density="balanced"
      dividers="rows"
      textOverflow="truncate"
      hasHover
      plugins={{ sortable }}
      aria-label="Files"
      emptyState={emptyState}
    />
  )
}
