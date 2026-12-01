import type { WorkspaceSection } from './workspace'

function projectPrefix(projectId: string): string {
  return `/p/${encodeURIComponent(projectId)}`
}

export const WORKSPACE_PATHS = {
  home: '/',
  project: (projectId: string) => projectPrefix(projectId),
  conversion: (projectId: string, conversionId: string) =>
    `${projectPrefix(projectId)}/conversions/${encodeURIComponent(conversionId)}`,
  settings: '/settings',
  settingsSection: (section: string) => `/settings/${section}`,
} as const


export function workspaceSectionFromPath(pathname: string): WorkspaceSection {
  if (pathname.startsWith('/settings')) return 'settings'
  return 'projects'
}
