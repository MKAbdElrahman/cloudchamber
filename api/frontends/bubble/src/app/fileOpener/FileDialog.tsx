import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowsPointingInIcon, ArrowsPointingOutIcon } from '@heroicons/react/24/outline'

import { Button } from '@astryxdesign/core/Button'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { IconButton } from '@astryxdesign/core/IconButton'
import { HStack, Layout, LayoutContent, LayoutPanel, VStack } from '@astryxdesign/core/Layout'
import { Markdown } from '@astryxdesign/core/Markdown'
import { createMarkdownHeadingLinks } from '@astryxdesign/core/Markdown/plugins'
import { Outline, useOutlineFromMarkdown } from '@astryxdesign/core/Outline'
import { Text } from '@astryxdesign/core/Text'
import { Timestamp } from '@astryxdesign/core/Timestamp'
import { documentOf, fileKindLabel, loadDocumentBody, RecordingPlayer, type PreviewFile } from '@/features/conversion'
import { errorMessage } from '@/shared/api'
import { DETAIL_CONTENT_WIDTH, NoticeBanner, TextSkeleton } from '@/shared/layout'

import { openerKind } from './fileOpenerContext'

/**
 * Every viewer is the same sheet over the app. What is read or watched, a
 * document or a video, takes a detail page's width; an audio player has
 * nothing to look at, so its sheet is as narrow as the player.
 */
const DIALOG_WIDTH = { document: DETAIL_CONTENT_WIDTH, video: DETAIL_CONTENT_WIDTH, audio: 560 } as const

/** A viewer's sheet is tall enough to read or watch in, with the app still showing around it. */
const SHEET_MAX_HEIGHT = '88dvh'

/** The article's measure: Astryx's own width for prose. */
const ARTICLE_WIDTH = 680

/** The outline beside a document: narrow, so the article keeps the room. */
const OUTLINE_WIDTH = 240

/** A document as Astryx presents a long read: the Markdown article, with its Outline beside it. */
function DocumentBody({ token, file, isExpanded }: { token: string; file: PreviewFile; isExpanded: boolean }) {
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
        headings.length > 1 ? (
          <LayoutPanel isScrollable label="On this page" role="complementary" width={OUTLINE_WIDTH}>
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
            // Expanded, the article sits in the middle of the screen, as a page being read does.
            <VStack hAlign={isExpanded ? 'center' : 'start'}>
              <VStack width={ARTICLE_WIDTH} maxWidth="100%">
                <Markdown id={documentId} plugins={plugins} contentWidth="100%" headingLevelStart={2}>
                  {markdown}
                </Markdown>
              </VStack>
            </VStack>
          ) : null}
        </LayoutContent>
      }
    />
  )
}

/** A file's kind and when it last changed, on one quiet line under its name. The same for every viewer. */
function FileFacts({ file }: { file: PreviewFile }) {
  return (
    <HStack gap={1} vAlign="center">
      <Text type="supporting" color="secondary">
        {fileKindLabel(file)}
      </Text>
      {file.date ? (
        <>
          <Text type="supporting" color="secondary">
            ·
          </Text>
          <Text type="supporting" color="secondary">
            <Timestamp value={file.date} format="relative" />
          </Text>
        </>
      ) : null}
    </HStack>
  )
}

/** When a recording was added, in the person's own date format: the audio player's title, as the name is already above it. */
function recordedOn(date: string): string {
  return new Intl.DateTimeFormat(navigator.language || 'en', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(date))
}

type FileDialogProps = {
  token: string
  file: PreviewFile | null
  onClose: () => void
}

/**
 * Every file opens in the same Astryx Dialog with the same DialogHeader: the
 * name, its kind, full screen for a document, Get info and close. Only what fills it differs: the article, or the player.
 */
export function FileDialog({ token, file, onClose }: FileDialogProps) {
  const navigate = useNavigate()
  const kind = file ? openerKind(file) : 'document'
  // A document can take the whole screen to be read; the video player has its own full screen.
  // Each file starts as the sheet over the app.
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const canExpand = kind === 'document'
  const isExpanded = canExpand && file != null && expandedId === file.id
  const close = (isOpen: boolean) => {
    if (!isOpen) onClose()
  }

  return (
    <Dialog
      isOpen={file != null}
      onOpenChange={close}
      variant={isExpanded ? 'fullscreen' : 'standard'}
      width={DIALOG_WIDTH[kind]}
      maxHeight={SHEET_MAX_HEIGHT}
    >
      {file ? (
        <Layout
          height="fill"
          header={
            <DialogHeader
              title={file.name}
              subtitle={<FileFacts file={file} />}
              onOpenChange={close}
              endContent={
                <HStack gap={1} vAlign="center">
                  {canExpand ? (
                    <IconButton
                      label={isExpanded ? 'Exit full screen' : 'Full screen'}
                      tooltip={isExpanded ? 'Exit full screen' : 'Full screen'}
                      variant="ghost"
                      icon={<Icon icon={isExpanded ? ArrowsPointingInIcon : ArrowsPointingOutIcon} />}
                      onClick={() => setExpandedId(isExpanded ? null : file.id)}
                    />
                  ) : null}
                  {file.infoHref ? (
                    <IconButton
                      label="Conversion details"
                      tooltip="Conversion details"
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
              <DocumentBody token={token} file={file} isExpanded={isExpanded} />
            ) : (
              <LayoutContent>
                  {file.fileId ? (
                    <RecordingPlayer
                      key={file.fileId}
                      token={token}
                      fileId={file.fileId}
                      name={file.name}
                      kind={kind}
                      title={file.date ? recordedOn(file.date) : undefined}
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
