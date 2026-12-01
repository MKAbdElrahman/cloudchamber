import type { ReactNode } from 'react'
import { Navigate, Route, Routes, useParams } from 'react-router-dom'

import { Button } from '@astryxdesign/core/Button'

import { projectErrorMessage, useProjects } from '@/features/projects'
import { ConversionPage, ProjectHomePage, ProjectsHomePage, SettingsPanel } from '@/pages'
import { useSession } from '@/shared/auth'
import { NoticeBanner, TableSkeleton, WorkspacePage, WORKSPACE_PATHS } from '@/shared/layout'

/** Conversion pages moved from /jobs/:id; old links still land on them. */
function ConversionRedirect() {
  const { projectId = '', conversionId = '' } = useParams()
  return <Navigate to={WORKSPACE_PATHS.conversion(projectId, conversionId)} replace />
}

function ProjectScreen({ children }: { children: ReactNode }) {
  const { projectId = '' } = useParams()
  const projects = useProjects()
  // Hold the page's frame, header included, so the project page does not jump in.
  if (projects.isPending) {
    return (
      <WorkspacePage>
        <TableSkeleton label="Loading the project" />
      </WorkspacePage>
    )
  }
  // A failed read is not an unknown project: say so instead of sending the person home.
  if (projects.isError) {
    return (
      <WorkspacePage>
        <NoticeBanner
          status="error"
          title="Could not load this project"
          description={projectErrorMessage(projects.error)}
          endContent={<Button label="Retry" variant="secondary" onClick={() => void projects.refetch()} isLoading={projects.isFetching} />}
        />
      </WorkspacePage>
    )
  }
  const known = projects.data?.some((project) => project.id === projectId)
  if (!known) return <Navigate to={WORKSPACE_PATHS.home} replace />
  return children
}

/** Authenticated workspace routes — eager panels to avoid route-level loading chrome. */
export function AuthenticatedRoutes() {
  const { token } = useSession()
  if (!token) return null

  return (
    <Routes>
      <Route path="/" element={<ProjectsHomePage token={token} />} />
      <Route path="/p/:projectId" element={<ProjectScreen><ProjectHomePage token={token} /></ProjectScreen>} />
      <Route path="/p/:projectId/conversions/:conversionId" element={<ProjectScreen><ConversionPage token={token} /></ProjectScreen>} />
      <Route path="/p/:projectId/jobs/:conversionId" element={<ConversionRedirect />} />
      <Route path="/settings" element={<SettingsPanel />} />
      <Route path="/settings/:section" element={<SettingsPanel />} />
      <Route path="*" element={<Navigate to={WORKSPACE_PATHS.home} replace />} />
    </Routes>
  )
}
