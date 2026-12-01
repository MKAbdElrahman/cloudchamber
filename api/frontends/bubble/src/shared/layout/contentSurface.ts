/**
 * The only sizes the app sets, each the value an Astryx template uses for the
 * same surface. Everything else takes Astryx's own defaults.
 */

/** Page Layout padding, as the Astryx page templates set it. */
export const WORKSPACE_CONTENT_PADDING = 4 as const

/** A record's page and its details rail: the detail-page template. */
export const DETAIL_CONTENT_WIDTH = 1000
export const DETAIL_PANEL_WIDTH = 320

/** A column of settings: narrow, so a row's name and its control stay together. */
export const SETTINGS_CONTENT_WIDTH = 640

/** The list of settings sections beside them: the settings template's panel. */
export const SETTINGS_NAV_WIDTH = 260

/** A dialog holding a form: the DialogFormDialog block. */
export const FORM_DIALOG_WIDTH = 480
