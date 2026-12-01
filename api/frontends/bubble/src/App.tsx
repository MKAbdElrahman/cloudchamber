import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import { SignInExperience } from '@/features/auth'
import { AuthenticatedRoutes } from '@/app/AuthenticatedRoutes'
import { CommandPaletteProvider, useCommandPalette } from '@/app/commandPalette'
import { FileOpenerProvider } from '@/app/fileOpener'
import { UploadProvider } from '@/app/uploads'
import { accountDisplayLabel, parseServiceJwt, useSession } from '@/shared/auth'
import { AppChrome, workspaceSectionFromPath, type WorkspaceSection } from '@/shared/layout'

/** The shell and its pages, inside the palette so the nav can open it. */
function Workspace({ section, accountName, onSignOut }: { section: WorkspaceSection; accountName: string; onSignOut: () => void }) {
  const palette = useCommandPalette()
  return (
    <AppChrome section={section} accountName={accountName} onSignOut={onSignOut} onSearch={palette.open}>
      <AuthenticatedRoutes />
    </AppChrome>
  )
}

function AuthenticatedApp() {
  const location = useLocation()
  const { token, displayName, signOut } = useSession()

  if (!token) return null

  const section = workspaceSectionFromPath(location.pathname)
  const claims = parseServiceJwt(token)
  const accountName = accountDisplayLabel(claims, displayName)

  return (
    <FileOpenerProvider token={token}>
      <UploadProvider token={token}>
        <CommandPaletteProvider signOut={signOut}>
          <Workspace section={section} accountName={accountName} onSignOut={signOut} />
        </CommandPaletteProvider>
      </UploadProvider>
    </FileOpenerProvider>
  )
}

export default function App() {
  const { token, setToken } = useSession()
  const location = useLocation()
  const navigate = useNavigate()
  const handedToken = new URLSearchParams(location.search).get('token')
  const handedName = new URLSearchParams(location.search).get('name') ?? undefined

  useEffect(() => {
    if (!handedToken) return
    if (!token) setToken(handedToken, handedName)
    const params = new URLSearchParams(location.search)
    params.delete('token')
    params.delete('name')
    const query = params.toString()
    navigate(query ? `${location.pathname}?${query}` : location.pathname, { replace: true })
  }, [handedName, handedToken, location.pathname, location.search, navigate, setToken, token])

  if (!token) {
    return (
      <SignInExperience />
    )
  }

  return <AuthenticatedApp />
}
