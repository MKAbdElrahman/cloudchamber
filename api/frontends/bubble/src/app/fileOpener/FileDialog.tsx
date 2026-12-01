import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'

import { Button } from '@astryxdesign/core/Button'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { IconButton } from '@astryxdesign/core/IconButton'
import { HStack, Layout, LayoutContent, LayoutPanel } from '@astryxdesign/core/Layout'
import { Markdown } from '@astryxdesign/core/Markdown'
import { createMarkdownHeadingLinks } from '@astryxdesign/core/Markdown/plugins'
import { Outline, useOutlineFromMarkdown } from '@astryxdesign/core/Outline'
import { Text } from '@astryxdesign/core/Text'
import { documentOf, fileKindLabel, loadDocumentBody, RecordingPlayer, type PreviewFile } from '@/features/conversion'
import { errorMessage } from '@/shared/api'
import { NoticeBanner, TextSkeleton } from '@/shared/layout'

import { openerKind, type OpenSet } from './fileOpenerContext'

/**
 * A player's dialog is as wide as the Astryx showcase shows that player:
 * VideoPlayer at 640, AudioPlayer at 560. A document takes the fullscreen
 * dialog, which sizes itself.
 */
const DIALOG_WIDTH = { document: undefined, video: 640, audio: 560 } as const

/** A document as Astryx presents a long read: the Markdown article, with its Outline beside it. */
function DocumentBody({ token, file }: { token: string; file: PreviewFile }) {
  const [scrollRoot, setScrollRoot] = useState<HTMLDivElement | null>(null)
  const document = file.conversion ? documentOf(file.conversion) : undefined
  const body = useQuery({
    queryKey: ['document-body', document?.fileId],
    queryFn: () => loadDocumentBody(token, document!),
    enabled: document != null,
  })
  const markdown = body.data?.markdown ?? ''
  const documentId = document?.id ?? 'document'
  const plugins = useMemo(() => [createMarkdownHeadingLinks({ headingIdPrefix: documentId })], [documentId])
  const headings = useOutlineFromMarkdown(markdown, { plugins })
  const scrollContainerRef = useMemo(() => ({ current: scrollRoot }), [scrollRoot])

  return (
    <Layout
      height="fill"
      end={
        headings.length > 0 ? (
          <LayoutPanel isScrollable label="On this page" role="complementary">
            <Outline items={headings} label="On this page" scrollContainerRef={scrollContainerRef} />
          </LayoutPanel>
        ) : undefined
      }
      content={
        <LayoutContent ref={setScrollRoot} label={file.name}>
          {!document ? (
            <EmptyState
              icon={<Icon icon="search" size="lg" />}
              title="This document is not available"
              headingLevel={2}
            />
          ) : null}
          {document && body.isPending ? <TextSkeleton label="Loading the document" /> : null}
          {body.isError ? (
            <NoticeBanner
              status="error"
              title="Could not load the document"
              description={errorMessage(body.error)}
              endContent={<Button label="Retry" variant="secondary" onClick={() => void body.refetch()} isLoading={body.isFetching} />}
            />
          ) : null}
          {body.data ? (
            <Markdown id={documentId} plugins={plugins}>
              {markdown}
            </Markdown>
          ) : null}
        </LayoutContent>
      }
    />
  )
}

type FileDialogProps = {
  token: string
  set: OpenSet | null
  onShow: (index: number) => void
  onClose: () => void
}

/**
 * Every file opens in an Astryx Dialog with its DialogHeader: the name, where
 * it sits among its kind with previous and next, and Get info. A document
 * takes the fullscreen dialog; a video or audio takes a standard one, its
 * player filling it.
 */
export function FileDialog({ token, set, onShow, onClose }: FileDialogProps) {
  const navigate = useNavigate()
  const file = set ? set.items[set.index] : null
  const kind = file ? openerKind(file) : 'document'
  const close = (isOpen: boolean) => {
    if (!isOpen) onClose()
  }

  return (
    <Dialog
      isOpen={file != null}
      onOpenChange={close}
      variant={kind === 'document' ? 'fullscreen' : 'standard'}
      width={DIALOG_WIDTH[kind]}
    >
      {file && set ? (
        <Layout
          height="fill"
          header={
            <DialogHeader
              title={file.name}
              subtitle={fileKindLabel(file)}
              onOpenChange={close}
              endContent={
                <HStack gap={1} vAlign="center">
                  {set.items.length > 1 ? (
                    <>
                      <Text type="supporting">{`${set.index + 1} of ${set.items.length}`}</Text>
                      <IconButton
                        label="Previous file"
                        tooltip="Previous file"
                        variant="ghost"
                        icon={<Icon icon="chevronLeft" />}
                        onClick={() => onShow(set.index - 1)}
                        isDisabled={set.index === 0}
                      />
                      <IconButton
                        label="Next file"
                        tooltip="Next file"
                        variant="ghost"
                        icon={<Icon icon="chevronRight" />}
                        onClick={() => onShow(set.index + 1)}
                        isDisabled={set.index === set.items.length - 1}
                      />
                    </>
                  ) : null}
                  {file.infoHref ? (
                    <IconButton
                      label="Get info"
                      tooltip="Get info"
                      variant="ghost"
                      icon={<Icon icon="info" />}
                      onClick={() => {
                        onClose()
                        navigate(file.infoHref!)
                      }}
                    />
                  ) : null}
                </HStack>
              }
            />
          }
          content={
            kind === 'document' ? (
              <DocumentBody token={token} file={file} />
            ) : (
              <LayoutContent>
                  {file.fileId ? (
                    <RecordingPlayer
                      key={file.fileId}
                      token={token}
                      fileId={file.fileId}
                      name={file.name}
                      kind={kind}
                      onPreviousTrack={kind === 'audio' && set.index > 0 ? () => onShow(set.index - 1) : undefined}
                      onNextTrack={kind === 'audio' && set.index < set.items.length - 1 ? () => onShow(set.index + 1) : undefined}
                    />
                  ) : null}
              </LayoutContent>
            )
          }
        />
      ) : null}
    </Dialog>
  )
}
