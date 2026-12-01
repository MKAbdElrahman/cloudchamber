import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { HStack, VStack } from '@astryxdesign/core/Layout'
import { useImperativeAlertDialog } from '@astryxdesign/core/AlertDialog'
import { Button } from '@astryxdesign/core/Button'
import { ContextMenu, type ContextMenuOption } from '@astryxdesign/core/ContextMenu'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Link } from '@astryxdesign/core/Link'
import { MoreMenu } from '@astryxdesign/core/MoreMenu'
import { Table, pixel, proportional, useTableSortable, useTableSortableState, type TableColumn } from '@astryxdesign/core/Table'
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden'
import { Text } from '@astryxdesign/core/Text'
import { Timestamp } from '@astryxdesign/core/Timestamp'
import { Icon } from '@astryxdesign/core/Icon'
import { FolderIcon, FolderPlusIcon, PlusIcon } from '@heroicons/react/24/outline'
import { useToast } from '@astryxdesign/core/Toast'
import { usePageCommands } from '@/app/commandPalette'
import {
  createProject,
  deleteProject,
  projectErrorMessage,
  updateProject,
  useProjects,
  type Project,
} from '@/features/projects'
import { NoticeBanner, PageHeader, TableSkeleton, WorkspacePage, WORKSPACE_PATHS } from '@/shared/layout'

import { NameDialog } from './NameDialog'

type ProjectsHomePageProps = {
  token: string
}

type ProjectTileProps = {
  project: Project
  onRename: (project: Project) => void
  onDelete: (project: Project) => void
}

interface ProjectRow extends Record<string, unknown> {
  id: string
  project: Project
  /** Sort keys: the name and when it last changed. */
  name: string
  updated: string
}

function projectActions(
  project: Project,
  onRename: (project: Project) => void,
  onDelete: (project: Project) => void,
): ContextMenuOption[] {
  return [
    { label: 'Rename', onClick: () => onRename(project) },
    { type: 'divider' },
    { label: 'Delete', variant: 'destructive', onClick: () => onDelete(project) },
  ]
}

/** Right-click opens the same actions at the pointer. A long press opens them on touch. */
function ProjectMenu({
  project,
  onRename,
  onDelete,
  role,
  children,
}: ProjectTileProps & { role?: 'presentation'; children: ReactNode }) {
  return (
    <ContextMenu
      presentation="adaptive"
      label={`Manage ${project.name}`}
      role={role}
      items={projectActions(project, onRename, onDelete)}
    >
      {children}
    </ContextMenu>
  )
}

/** Visible overflow. The corner of a tile, or the end of a row. */
function ProjectMoreMenu({
  project,
  onRename,
  onDelete,
}: ProjectTileProps) {
  return (
    <MoreMenu
      label={`Manage ${project.name}`}
      size="sm"
      alignment="end"
      presentation="adaptive"
      items={projectActions(project, onRename, onDelete)}
    />
  )
}

/** Home — each project is a row you open, rename, or delete. */
export function ProjectsHomePage({ token }: ProjectsHomePageProps) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const toast = useToast()
  const projects = useProjects()
  // Which name dialog is up: a new project, or renaming one. The key starts its field over each time.
  const [naming, setNaming] = useState<{ project?: Project; key: number } | null>(null)
  const confirm = useImperativeAlertDialog()

  async function refresh() {
    await queryClient.invalidateQueries({ queryKey: ['projects'] })
  }

  const create = useMutation({
    mutationFn: (name: string) => createProject(token, name),
    onSuccess: async (project) => {
      await refresh()
      setNaming(null)
      toast({ body: `Created ${project.name}` })
      navigate(WORKSPACE_PATHS.project(project.id))
    },
  })

  const rename = useMutation({
    mutationFn: ({ project, name }: { project: Project; name: string }) => updateProject(token, project.id, name),
    onSuccess: async (_done, { name }) => {
      await refresh()
      setNaming(null)
      toast({ body: `Renamed to ${name}` })
    },
  })

  const remove = useMutation({
    mutationFn: (project: Project) => deleteProject(token, project.id),
    onSuccess: async (_removed, project) => {
      await refresh()
      confirm.hide()
      toast({ body: `Deleted ${project.name}` })
    },
    onError: (error, project) => {
      confirm.hide()
      toast({ body: `Could not delete ${project.name}: ${projectErrorMessage(error)}`, type: 'error' })
    },
  })

  function openCreate() {
    create.reset()
    setNaming({ key: Date.now() })
  }

  usePageCommands([{ id: 'new-project', label: 'New project', keys: 'n', run: openCreate }])

  function openRename(project: Project) {
    rename.reset()
    setNaming({ project, key: Date.now() })
  }

  function openDelete(project: Project) {
    remove.reset()
    const options = {
      title: 'Delete project?',
      description: `“${project.name}” will be deleted. This cannot be undone.`,
      actionLabel: 'Delete',
    }
    confirm.show({
      ...options,
      onAction: () => {
        // The dialog stays up, its button busy, until the project is gone.
        confirm.show({ ...options, isActionLoading: true, onAction: () => undefined })
        remove.mutate(project)
      },
    })
  }

  const rows = projects.data ?? []
  const { sortedData, sortConfig } = useTableSortableState<ProjectRow>({
    data: rows.map((project) => ({ id: project.id, project, name: project.name, updated: project.dateUpdated })),
    defaultSort: [{ sortKey: 'updated', direction: 'descending' }],
  })
  const sortable = useTableSortable<ProjectRow>(sortConfig)
  const columns: TableColumn<ProjectRow>[] = [
    {
      key: 'name',
      header: 'Name',
      sortable: true,
      width: proportional(3),
      renderCell: (row) => (
        <ProjectMenu project={row.project} onRename={openRename} onDelete={openDelete}>
          <HStack gap={2} vAlign="center">
            <Icon icon={FolderIcon} color="secondary" />
            <Link href={WORKSPACE_PATHS.project(row.id)}>{row.project.name}</Link>
          </HStack>
        </ProjectMenu>
      ),
    },
    {
      key: 'updated',
      header: 'Modified',
      sortable: true,
      width: proportional(1),
      renderCell: (row) => <Timestamp value={row.project.dateUpdated} format="relative" />,
    },
    {
      key: 'actions',
      header: <VisuallyHidden>Actions</VisuallyHidden>,
      width: pixel(56),
      align: 'end',
      renderCell: (row) => <ProjectMoreMenu project={row.project} onRename={openRename} onDelete={openDelete} />,
    },
  ]

  return (
    <WorkspacePage
      header={
        <PageHeader
          title="Projects"
          meta={projects.data ? [<Text key="count" color="secondary">{rows.length === 1 ? '1 project' : `${rows.length} projects`}</Text>] : []}
          actions={<Button label="New project" variant="primary" tooltip="New project (N)" icon={<Icon icon={PlusIcon} />} onClick={openCreate} />}
        />
      }
    >
      <VStack gap={4}>
        {projects.isError ? (
          <NoticeBanner
            status="error"
            title="Could not load the projects"
            description={projectErrorMessage(projects.error)}
            endContent={<Button label="Retry" variant="secondary" onClick={() => void projects.refetch()} isLoading={projects.isFetching} />}
          />
        ) : null}
        {projects.isPending ? <TableSkeleton label="Loading the projects" /> : null}
        {projects.isSuccess ? (
          <Table<ProjectRow>
            data={sortedData}
            columns={columns}
            idKey="id"
            density="balanced"
            dividers="rows"
            textOverflow="truncate"
            hasHover
            plugins={{ sortable }}
            aria-label="Projects"
            emptyState={
              <EmptyState
                icon={<Icon icon={FolderPlusIcon} size="lg" />}
                title="No projects yet"
                headingLevel={2}
                actions={<Button label="New project" variant="primary" icon={<Icon icon={PlusIcon} />} onClick={openCreate} />}
              />
            }
          />
        ) : null}
      </VStack>

      <NameDialog
        key={naming?.key}
        isOpen={naming != null}
        onOpenChange={(open) => {
          if (!open) setNaming(null)
        }}
        title={naming?.project ? 'Rename project' : 'New project'}
        actionLabel={naming?.project ? 'Save' : 'Create'}
        initialName={naming?.project?.name}
        isPending={create.isPending || rename.isPending}
        error={
          create.isError
            ? { title: 'Could not create the project', description: projectErrorMessage(create.error) }
            : rename.isError
              ? { title: 'Could not rename the project', description: projectErrorMessage(rename.error) }
              : undefined
        }
        onSubmit={(name) => {
          const project = naming?.project
          if (project) rename.mutate({ project, name })
          else create.mutate(name)
        }}
      />

      {confirm.element}
    </WorkspacePage>
  )
}
