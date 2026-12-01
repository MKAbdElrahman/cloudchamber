import type { ReactNode, Ref } from 'react'

import { Layout, LayoutContent, LayoutHeader } from '@astryxdesign/core/Layout'

import { WORKSPACE_CONTENT_PADDING } from './contentSurface'

type WorkspacePageProps = {
  /** Header body, usually a PageHeader. Wrapped in the single page header. */
  header?: ReactNode
  /** Optional start panel (settings nav). */
  start?: ReactNode
  /** Optional end panel: a record's details beside it. */
  end?: ReactNode
  /**
   * Aligned measure for text and forms (640). Lists and tables leave it out:
   * data takes the full width of its region.
   */
  contentWidth?: number
  /** The scrolling content region, for pages that track scroll position. */
  contentRef?: Ref<HTMLDivElement>
  children: ReactNode
}

/**
 * Every signed-in page's frame: one padding, one header, and the same regions,
 * so the title and the content line stay put from page to page.
 */
export function WorkspacePage({ header, start, end, contentWidth, contentRef, children }: WorkspacePageProps) {
  return (
    <Layout
      height="fill"
      padding={WORKSPACE_CONTENT_PADDING}
      contentWidth={contentWidth}
      start={start}
      end={end}
      header={header ? <LayoutHeader>{header}</LayoutHeader> : undefined}
      content={<LayoutContent ref={contentRef}>{children}</LayoutContent>}
    />
  )
}
