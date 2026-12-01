import { Banner, type BannerProps } from '@astryxdesign/core/Banner'
import { useEntryAnimation } from '@astryxdesign/core/hooks'

/**
 * A Banner that arrives: one that appears after the page is up slides in on
 * Astryx's motion tokens, so a failure or a change of state is seen to happen.
 * One that is there when the page first paints does not move.
 */
export function NoticeBanner(props: BannerProps) {
  const entryStyle = useEntryAnimation('slideDown')
  return <Banner {...props} xstyle={[entryStyle, props.xstyle]} />
}
