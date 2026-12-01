import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'

import { AudioPlayer, VideoPlayer } from '@astryxdesign/lab'
import { AspectRatio } from '@astryxdesign/core/AspectRatio'
import { Button } from '@astryxdesign/core/Button'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden'
import { NoticeBanner } from '@/shared/layout'
import type { SourceMediaKind } from '@/shared/media'

import { readFileURL } from './api'

/** About the height of the audio player, for its placeholder. */
const AUDIO_PLAYER_HEIGHT = 128

/** Renew a playback link this long before it expires, so playback never hits a dead link. */
const RENEW_BEFORE_MS = 60_000

type RecordingPlayerProps = {
  token: string
  fileId: string
  /** The recording's name: the player's title and accessible name. */
  name: string
  kind: SourceMediaKind
  /** The audio player's own title, when the name is already shown above it. The name stays its accessible name. */
  title?: string
  /** A supporting line for the audio player, such as when it was recorded. */
  subtitle?: string
  /** Audio only: move to the previous or next recording. The player and the system media controls offer them when set. */
  onPreviousTrack?: () => void
  onNextTrack?: () => void
}

/**
 * A recording played in place, with Astryx's media player: themed controls,
 * the common web-player shortcuts, and for audio the system media controls.
 * The playback link expires, so it is read again shortly before it does, and
 * again whenever the browser cannot play it.
 */
export function RecordingPlayer({ token, fileId, name, kind, title, subtitle, onPreviousTrack, onNextTrack }: RecordingPlayerProps) {
  const link = useQuery({
    queryKey: ['file-url', fileId],
    queryFn: () => readFileURL(token, fileId),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  })
  const url = link.data?.url
  const expiresAt = link.data?.expiresAt
  const renew = link.refetch

  useEffect(() => {
    if (!expiresAt) return
    const wait = Math.max(Date.parse(expiresAt) - Date.now() - RENEW_BEFORE_MS, 0)
    const timer = window.setTimeout(() => void renew(), wait)
    return () => window.clearTimeout(timer)
  }, [expiresAt, renew])

  if (link.isError) {
    return (
      <NoticeBanner
        status="error"
        title={`Could not open ${name}`}
        description={link.error instanceof Error ? link.error.message : undefined}
        endContent={<Button label="Retry" variant="secondary" onClick={() => void renew()} isLoading={link.isFetching} />}
      />
    )
  }
  // The player's own shape while its link is read, so the sheet does not jump when it arrives.
  if (!url) {
    return (
      <>
        <VisuallyHidden>{`Loading ${name}`}</VisuallyHidden>
        {kind === 'audio' ? (
          <Skeleton height={AUDIO_PLAYER_HEIGHT} />
        ) : (
          <AspectRatio ratio={16 / 9}>
            <Skeleton />
          </AspectRatio>
        )}
      </>
    )
  }

  if (kind === 'audio') {
    return (
      <AudioPlayer
        key={fileId}
        src={url}
        title={title ?? name}
        label={name}
        subtitle={subtitle}
        onPreviousTrack={onPreviousTrack}
        onNextTrack={onNextTrack}
        onError={() => void renew()}
      />
    )
  }
  return <VideoPlayer key={fileId} src={url} label={name} onError={() => void renew()} />
}
